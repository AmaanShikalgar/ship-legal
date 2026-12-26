import { Resend } from 'resend';
const resend = new Resend(process.env.RESEND_API_KEY);
const from = 'LingoDesk <hello@lingodesk.example>';
const when = (d) => new Date(d).toLocaleString('en-GB', { timeZone: 'Europe/London' });

export const sendCancelled = (to, lesson) =>
  resend.emails.send({ from, to, subject: 'Your lesson was cancelled', text: `The lesson on ${when(lesson.starts_at)} was cancelled.` });

export const sendMoved = (to, lesson) =>
  resend.emails.send({ from, to, subject: 'Lesson moved', text: `The lesson is now on ${when(lesson.starts_at)}.` });

export const sendNews = (to, subject, text, unsubscribeUrl) =>
  resend.emails.send({ from, to, subject, text: `${text}\n\nUnsubscribe: ${unsubscribeUrl}`, headers: { 'List-Unsubscribe': `<${unsubscribeUrl}>` } });
