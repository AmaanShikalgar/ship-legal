import express from 'express';
import cookieParser from 'cookie-parser';
import { auth } from './routes/auth.js';
import { lessons } from './routes/lessons.js';
import { tutors } from './routes/tutors.js';
import { billing, webhook } from './routes/billing.js';
import { account } from './routes/account.js';
import './lib/jobs.js';

const app = express();
app.post('/webhooks/stripe', express.raw({ type: 'application/json' }), webhook);
app.use(express.json(), express.urlencoded({ extended: false }), cookieParser());
app.use(express.static('public'));
app.use('/legal', express.static('legal'));
app.use('/api', auth, lessons, tutors, billing, account);
app.listen(process.env.PORT || 3000);
