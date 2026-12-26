import crypto from 'node:crypto';
import { q } from './db.js';
const DAYS = 14;

export async function startSession(res, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + DAYS * 86400_000);
  await q('insert into sessions (token, user_id, expires_at) values ($1, $2, $3)', [token, userId, expires]);
  res.cookie('ld_session', token, { httpOnly: true, secure: true, sameSite: 'lax', expires });
}

export async function requireUser(req, res, next) {
  const [user] = await q('select u.* from sessions s join users u on u.id = s.user_id where s.token = $1 and s.expires_at > now()', [req.cookies.ld_session ?? '']);
  if (!user) return res.status(401).json({ error: 'Please sign in' });
  req.user = user;
  next();
}
