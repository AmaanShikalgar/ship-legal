import { Router, raw } from 'express';
import { q } from '../lib/db.js';
import { requireUser } from '../lib/session.js';
import { stripe } from '../lib/stripe.js';
import { putRecording } from '../lib/storage.js';
import { sendCancelled, sendMoved } from '../lib/mail.js';

export const lessons = Router();
const emailOf = async (id) => (await q('select email from users where id = $1', [id]))[0]?.email;

lessons.get('/lessons', requireUser, async (req, res) => {
  res.json(await q('select id, starts_at, status, recording_key is not null as recorded from lessons where student_id = $1 order by starts_at', [req.user.id]));
});

lessons.post('/lessons/:id/move', requireUser, async (req, res) => {
  const [lesson] = await q("update lessons set starts_at = $1 where id = $2 and (student_id = $3 or tutor_id = $3) and status = 'booked' returning *", [req.body.starts_at, req.params.id, req.user.id]);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
  await sendMoved(await emailOf(lesson.tutor_id), lesson);
  res.json({ ok: true });
});

lessons.post('/lessons/:id/cancel', requireUser, async (req, res) => {
  const [lesson] = await q("update lessons set status = 'cancelled' where id = $1 and tutor_id = $2 and status = 'booked' returning *", [req.params.id, req.user.id]);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
  if (lesson.payment_intent) await stripe.refunds.create({ payment_intent: lesson.payment_intent });
  await sendCancelled(await emailOf(lesson.student_id), lesson);
  res.json({ ok: true });
});

lessons.post('/lessons/:id/recording', requireUser, raw({ type: 'video/webm', limit: '500mb' }), async (req, res) => {
  const [lesson] = await q('select id from lessons where id = $1 and tutor_id = $2', [req.params.id, req.user.id]);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
  const key = `lessons/${lesson.id}.webm`;
  await putRecording(key, req.body);
  await q('update lessons set recording_key = $1 where id = $2', [key, lesson.id]);
  res.json({ ok: true });
});

lessons.post('/lessons/:id/messages', requireUser, async (req, res) => {
  const [lesson] = await q('select id from lessons where id = $1 and (student_id = $2 or tutor_id = $2)', [req.params.id, req.user.id]);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
  await q('insert into messages (lesson_id, sender_id, body) values ($1, $2, $3)', [lesson.id, req.user.id, req.body.body]);
  res.json({ ok: true });
});
