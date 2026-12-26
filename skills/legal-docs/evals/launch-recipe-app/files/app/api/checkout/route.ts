import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  const { email } = await req.json();
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer_email: email,
    line_items: [{ price: 'price_plus_monthly', quantity: 1 }],
    subscription_data: { trial_period_days: 7 },
    success_url: 'https://crumbnote.example/welcome',
  });
  return Response.json({ url: session.url });
}
