import { Router } from 'express';
import { q } from '../lib/db.js';
import { requireUser } from '../lib/session.js';

export const tutors = Router();

tutors.get('/tutor/students', requireUser, async (req, res) => {
  if (req.user.role !== 'tutor') return res.status(403).json({ error: 'Tutors only' });
  res.json(await q(
    'select distinct u.id, u.first_name, u.last_name, u.email, u.level from users u join lessons l on l.student_id = u.id where l.tutor_id = $1',
    [req.user.id],
  ));
});
