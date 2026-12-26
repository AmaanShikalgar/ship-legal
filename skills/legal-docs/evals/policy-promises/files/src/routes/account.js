import { Router } from 'express';
import { q } from '../lib/db.js';
import { requireUser } from '../lib/session.js';

export const account = Router();

account.get('/me', requireUser, (req, res) => {
  const { first_name, last_name, email, level } = req.user;
  res.json({ first_name, last_name, email, level });
});

account.post('/account/delete', requireUser, async (req, res) => {
  await q('delete from users where id = $1', [req.user.id]);
  res.clearCookie('ld_session');
  res.redirect('/');
});
