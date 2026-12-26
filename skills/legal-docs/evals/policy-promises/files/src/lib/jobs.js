import cron from 'node-cron';
import { q } from './db.js';
import { removeRecording } from './storage.js';
import { sendNews } from './mail.js';

export async function removeOldRecordings() {
  const old = await q("select id, recording_key from lessons where recording_key is not null and starts_at < now() - interval '30 days'");
  for (const l of old) {
    await removeRecording(l.recording_key);
    await q('update lessons set recording_key = null where id = $1', [l.id]);
  }
}

export async function removeOldSessions() {
  await q('delete from sessions where expires_at < now()');
}

export async function monthlyNews() {
  const [issue] = await q('select subject, body from news order by id desc limit 1');
  if (!issue) return;
  for (const u of await q('select id, email from users where marketing_opt_in')) {
    await sendNews(u.email, issue.subject, issue.body, `${process.env.APP_URL}/api/unsubscribe?u=${u.id}`);
  }
}

cron.schedule('0 3 * * *', removeOldSessions);
cron.schedule('0 9 1 * *', monthlyNews);
