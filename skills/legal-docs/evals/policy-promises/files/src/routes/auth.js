import { Router } from 'express';
import bcrypt from 'bcrypt';
import { q } from '../lib/db.js';
import { startSession } from '../lib/session.js';

export const auth = Router();

auth.post('/register', async (req, res) => {
  const { first_name, last_name, email, password, level, news } = req.body;
  const hash = await bcrypt.hash(password, 12);
  const [user] = await q(
    'insert into users (first_name, last_name, email, password_hash, level, marketing_opt_in) values ($1,$2,$3,$4,$5,$6) returning id',
    [first_name, last_name, email.toLowerCase(), hash, level, news === 'on'],
  );
  await startSession(res, user.id);
  res.redirect('/settings.html');
});

auth.post('/login', async (req, res) => {
  const [user] = await q('select * from users where email = $1', [String(req.body.email).toLowerCase()]);
  if (!user || !(await bcrypt.compare(req.body.password, user.password_hash))) return res.status(401).json({ error: 'Wrong email or password' });
  await startSession(res, user.id);
  res.redirect('/settings.html');
});

auth.get('/unsubscribe', async (req, res) => {
  await q('update users set marketing_opt_in = false where id = $1', [req.query.u]);
  res.send('You will not get our newsletter any more.');
});
