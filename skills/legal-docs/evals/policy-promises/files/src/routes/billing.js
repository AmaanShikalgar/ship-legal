import { Router } from 'express';
import { q } from '../lib/db.js';
import { requireUser } from '../lib/session.js';
import { stripe } from '../lib/stripe.js';

export const billing = Router();
const urls = { success_url: `${process.env.APP_URL}/settings.html`, cancel_url: `${process.env.APP_URL}/` };

billing.post('/buy/lesson', requireUser, async (req, res) => {
  const { tutor_id, starts_at } = req.body;
  const s = await stripe.checkout.sessions.create({ mode: 'payment', customer_email: req.user.email, line_items: [{ price: process.env.PRICE_LESSON, quantity: 1 }], metadata: { kind: 'lesson', user: req.user.id, tutor_id, starts_at }, ...urls });
  res.redirect(303, s.url);
});

billing.post('/buy/pack', requireUser, async (req, res) => {
  const s = await stripe.checkout.sessions.create({ mode: 'payment', customer_email: req.user.email, line_items: [{ price: process.env.PRICE_PACK, quantity: 1 }], metadata: { kind: 'pack', user: req.user.id }, ...urls });
  res.redirect(303, s.url);
});

billing.post('/buy/monthly', requireUser, async (req, res) => {
  const s = await stripe.checkout.sessions.create({ mode: 'subscription', customer_email: req.user.email, line_items: [{ price: process.env.PRICE_MONTHLY, quantity: 1 }], metadata: { kind: 'plan', user: req.user.id }, ...urls });
  res.redirect(303, s.url);
});

billing.post('/billing/portal', requireUser, async (req, res) => {
  const s = await stripe.billingPortal.sessions.create({ customer: req.user.stripe_customer_id, return_url: urls.success_url });
  res.redirect(303, s.url);
});

billing.post('/lessons/from-pack', requireUser, async (req, res) => {
  const [pack] = await q('update packs set lessons_left = lessons_left - 1 where id = (select id from packs where student_id = $1 and lessons_left > 0 order by id limit 1) returning id', [req.user.id]);
  if (!pack) return res.status(402).json({ error: 'No lessons left in your pack' });
  await q('insert into lessons (student_id, tutor_id, starts_at, pack_id) values ($1, $2, $3, $4)', [req.user.id, req.body.tutor_id, req.body.starts_at, pack.id]);
  res.json({ ok: true });
});

export async function webhook(req, res) {
  const event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET);
  if (event.type === 'checkout.session.completed') {
    const s = event.data.object;
    const { kind, user, tutor_id, starts_at } = s.metadata;
    if (kind === 'lesson') await q('insert into lessons (student_id, tutor_id, starts_at, payment_intent) values ($1, $2, $3, $4)', [user, tutor_id, starts_at, s.payment_intent]);
    if (kind === 'pack') await q('insert into packs (student_id, payment_intent) values ($1, $2)', [user, s.payment_intent]);
    if (s.customer) await q('update users set stripe_customer_id = $1 where id = $2', [s.customer, user]);
  }
  res.json({ received: true });
}
