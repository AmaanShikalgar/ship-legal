import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  const event = await req.json();
  await resend.emails.send({
    from: 'Crumbnote <hello@crumbnote.example>',
    to: event.data.object.customer_email,
    subject: 'Welcome to Crumbnote Plus',
    text: 'Thanks for subscribing.',
  });
  return new Response('ok');
}
