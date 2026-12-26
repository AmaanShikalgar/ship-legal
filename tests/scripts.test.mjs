import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { scan } from '../skills/legal-docs/scripts/scan.mjs';
import { check } from '../skills/legal-docs/scripts/check.mjs';
import { SERVICES } from '../skills/legal-docs/scripts/services.mjs';
import { PLACES, TAGS } from '../skills/legal-docs/scripts/laws.mjs';
import { rules, parseRule, featuresFromScan } from '../skills/legal-docs/scripts/rules.mjs';

function app(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'legal-'));
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), text);
  }
  return root;
}
const status = (r) => Object.fromEntries(r.services.map((s) => [s.id, s.status]));
const run = (files, facts) => {
  const root = app(files);
  if (facts) fs.writeFileSync(path.join(root, 'facts.json'), JSON.stringify(facts));
  return check({ root, docs: path.join(root, 'legal'), facts: facts && path.join(root, 'facts.json') });
};

test('tells used, installed and env-only services apart, and skips dev-only ones', () => {
  const r = scan(app({
    'package.json': JSON.stringify({ dependencies: { stripe: '1', resend: '1' }, devDependencies: { twilio: '1' } }),
    'src/pay.ts': "import Stripe from 'stripe'",
    '.env': 'OPENAI_API_KEY=sk-secret',
  }));
  assert.deepEqual(status(r), { stripe: 'used', resend: 'installed', openai: 'hint' });
});

test('never outputs secret values or line contents', () => {
  const r = scan(app({ '.env': 'STRIPE_SECRET_KEY=sk_live_abc123', 'a.js': "const email = 'jo@private.test'; localStorage.x = 'hunter2'" }));
  assert.doesNotMatch(JSON.stringify(r), /sk_live|hunter2|jo@private/);
});

test('reads other ecosystems', () => {
  const r = scan(app({
    'requirements.txt': 'openai==1.2\nsentry-sdk[flask]>=2\n# twilio',
    'main.py': 'from openai import OpenAI\nimport sentry_sdk',
    'mobile/pubspec.yaml': 'dependencies:\n  google_mobile_ads: ^5.0.0\n  supabase_flutter: ^2.0.0',
    'mobile/lib/main.dart': "import 'package:supabase_flutter/supabase_flutter.dart';",
    'android/app/build.gradle': 'implementation "com.google.firebase:firebase-analytics:22.0.0"',
    'ios/Podfile': "pod 'RevenueCat'",
  }));
  const s = status(r);
  assert.equal(s.openai, 'used');
  assert.equal(s.sentry, 'installed');
  assert.equal(s.supabase, 'used');
  assert.equal(s.admob, 'installed');
  assert.equal(s['firebase-analytics'], 'installed');
  assert.equal(s.revenuecat, 'installed');
  assert.equal(s.twilio, undefined);
});

test('finds services loaded by a script tag, and unknown addresses', () => {
  const r = scan(app({ 'index.html': '<script src="https://www.googletagmanager.com/gtag/js"></script>\n<form action="https://api.mystery.io/x">\n<a href="https://plausible.io/privacy">x</a>' }));
  assert.deepEqual(status(r), { 'google-analytics': 'used' });
  assert.deepEqual(r.otherHosts.map((h) => h.host), ['api.mystery.io']);
});

test('ignores dependencies, comments, tests and installed skills', () => {
  const r = scan(app({
    'node_modules/x/index.js': "import 'posthog-js'",
    '.claude/skills/legal-docs/a.mjs': "import 'posthog-js'",
    'src/__tests__/a.ts': "import 'posthog-js'",
    'src/b.ts': "// import 'posthog-js'",
  }));
  assert.deepEqual(r.services, []);
});

test('wording of legal pages is not evidence, but their imports are', () => {
  const r = scan(app({ 'app/privacy/page.tsx': "import posthog from 'posthog-js'\n<p>You can delete your account</p>" }));
  assert.equal(status(r).posthog, 'used');
  assert.equal(r.signals['account-deletion'].where.length, 0);
});

test('event listeners and URL paths are not billing or email features', () => {
  const r = scan(app({ 'a.ts': "sub.unsubscribe();\nthis.unsubscribe = x;\nsubscription.cancel();\nfetch('/api/month');" }));
  for (const id of ['unsubscribe', 'subscriptions', 'cancel-subscription']) assert.deepEqual(r.signals[id].where, [], id);
  const real = scan(app({ 'b.ts': "<p>$4/month</p>\n<a>Unsubscribe</a>\nstripe.subscriptions.cancel(id)" }));
  for (const id of ['unsubscribe', 'subscriptions', 'cancel-subscription']) assert.equal(real.signals[id].where.length, 1, id);
});

test('reports device permissions', () => {
  const r = scan(app({ 'ios/Info.plist': '<key>NSCameraUsageDescription</key>', 'android/AndroidManifest.xml': '<uses-permission android:name="android.permission.READ_CONTACTS"/>' }));
  assert.deepEqual(r.permissions.map((p) => p.name).sort(), ['NSCameraUsageDescription', 'android.permission.READ_CONTACTS']);
});

test('check fails on an undisclosed service and passes once it is named', () => {
  const code = { 'a.js': "import OpenAI from 'openai'" };
  assert.match(run({ ...code, 'legal/privacy-policy.md': 'Hi.' }).errors[0], /OpenAI is not named/);
  assert.deepEqual(run({ ...code, 'legal/privacy-policy.md': 'We use OpenAI.' }).errors, []);
});

test('naming a service only in the terms is not enough', () => {
  const r = run({ 'a.js': "import Stripe from 'stripe'", 'legal/terms.md': 'Stripe', 'legal/privacy-policy.md': 'Hi.' });
  assert.equal(r.errors.length, 1);
});

test('an everyday word does not count as naming a service', () => {
  const r = run({ 'a.js': "import { Resend } from 'resend'", 'legal/privacy-policy.md': 'We may resend the email.' });
  assert.equal(r.errors.length, 1);
});

test('ignored services are skipped', () => {
  const r = run({ 'a.js': "import OpenAI from 'openai'", 'legal/privacy-policy.md': 'Hi.' }, { ignoredServices: { openai: 'internal tool only' } });
  assert.deepEqual(r.errors, []);
});

test('check catches placeholders and risky promises, but not normal links or careful wording', () => {
  const r = run({ 'legal/privacy-policy.md': [
    'Run by [[TODO: legal name]].', 'Contact [Your Email].', 'Your data is 100% secure.', 'We never share your data.',
    'See [company site](https://x.y).', 'We do not share your data except with the providers below.', 'No system is completely safe from attack.', 'Address: [ADD YOUR POSTAL ADDRESS]',
  ].join('\n') });
  assert.equal(r.errors.length, 3);
  assert.deepEqual(r.warnings.map((w) => w.match(/:(\d+)/)?.[1]), ['3', '4']);
});

test('the review file is not treated as a published document', () => {
  assert.deepEqual(run({ 'legal/privacy-policy.md': 'Hi.', 'legal/LEGAL-REVIEW.md': '[[TODO: x]]' }).errors, []);
});

test('missing docs or folders give a clear error', () => {
  assert.throws(() => run({ 'a.js': '' }), /Docs not found/);
  assert.throws(() => scan('/no/such/folder'), /Not a folder/);
});

test('service list is well formed', () => {
  assert.equal(new Set(SERVICES.map((s) => s.id)).size, SERVICES.length);
  for (const s of SERVICES) {
    assert.match(s.policy, /^https:\/\//, s.id);
    assert.ok(s.pkgs.length + s.env.length + s.hosts.length + s.files.length, s.id);
    for (const p of s.pkgs) assert.equal(p, p.toLowerCase(), s.id);
  }
});

test('law data is well formed', () => {
  const codes = PLACES.map((p) => p.code);
  assert.equal(new Set(codes).size, codes.length);
  const used = new Set();
  for (const p of PLACES) {
    assert.match(p.site, /^https:\/\//, p.code);
    if (p.group) assert.ok(codes.includes(p.group), p.code);
    assert.ok(p.group || p.laws.length, `${p.code} names no law`);
    for (const text of [...p.say, ...p.act, p.child, p.breach].filter(Boolean)) {
      const r = parseRule(text);
      assert.ok(r.text && !/^[?[]/.test(r.text), `${p.code}: ${text}`);
      for (const t of r.tags) { assert.ok(t in TAGS, `${p.code}: unknown feature ${t}`); used.add(t); }
    }
    for (const [date, what] of p.dates) { assert.ok(!Number.isNaN(Date.parse(date)) && what, p.code); }
  }
  assert.deepEqual(Object.keys(TAGS).filter((t) => !used.has(t)), []);
});

test('rules: a state brings in its parent, features filter, and unverified rules are marked', () => {
  const r = rules({ users: ['Portugal', 'gb'], features: new Set(['cookies']), today: '2026-12-26' });
  assert.deepEqual(r.places.map((p) => p.code), ['EU', 'PT', 'UK']);
  const eu = r.places[0].act.map((a) => a.text).join('\n');
  assert.match(eu, /non-essential cookies/);
  assert.doesNotMatch(eu, /accessible/);
  assert.equal(parseRule('[ai] ? Do it').confirmed, false);
  assert.deepEqual(parseRule('[ai,kids] Do it'), { text: 'Do it', tags: ['ai', 'kids'], confirmed: true });
  assert.ok(r.places[2].dates.find((d) => d.date === '2027-01-01').upcoming);
});

test('rules: refuses unknown places and features, and warns when the data is old', () => {
  assert.throws(() => rules({ users: ['Narnia'] }), /does not mean it has no law/);
  assert.throws(() => rules({ users: ['EU'], features: new Set(['nope']) }), /Unknown feature/);
  assert.equal(rules({ users: ['EU'], today: '2026-12-27' }).stale, false);
  assert.equal(rules({ users: ['EU'], today: '2027-12-01' }).stale, true);
});

test('rules: finds features in code', () => {
  const f = featuresFromScan(scan(app({
    'package.json': JSON.stringify({ dependencies: { stripe: '1', openai: '1', 'posthog-js': '1' } }),
    'a.ts': "import Stripe from 'stripe'; import OpenAI from 'openai'; import posthog from 'posthog-js'",
  })));
  for (const t of ['sells', 'ai', 'cookies']) assert.ok(f.has(t), t);
  assert.ok(!f.has('kids'));
});

test('check fails when the policy denies advertising but an ad pixel loads', () => {
  const files = (line) => ({ 'index.html': "<script>s.src='https://connect.facebook.net/en_US/fbevents.js'</script>", 'legal/privacy-policy.md': `Meta Pixel sends your IP address to Meta. ${line}` });
  const says = (line) => run(files(line)).errors.filter((e) => /advertising or tracking/.test(e)).length;
  assert.equal(says('We do not use your data for advertising.'), 1);
  assert.equal(says('We do not use the email from your booking for advertising.'), 0);
  assert.equal(run({ 'legal/privacy-policy.md': 'We do not use your data for advertising.' }).errors.length, 0);
});

test('scan finds plain form fields and promises made in the app', () => {
  const r = scan(app({ 'index.html': '<p>we never share your data with anyone</p>\n<input name="full_name"><input name="email" type="email">' }));
  assert.deepEqual(r.personalData.map((d) => d.type).sort(), ['email', 'name']);
  assert.equal(r.claims[0].text, 'never share your data with anyone');
});

test('check finds docs from any folder and accepts a missing facts file', () => {
  const root = app({ 'legal/privacy-policy.md': 'We collect your email.' });
  const script = fileURLToPath(new URL('../skills/legal-docs/scripts/check.mjs', import.meta.url));
  const r = spawnSync(process.execPath, [script, root, '--docs', 'legal', '--facts', 'legal/legal-facts.json'], { cwd: os.tmpdir(), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /No facts file/);
});

// The cases below come from running the scripts on real public apps.
test('reads URL and Python submodule imports', () => {
  const s = status(scan(app({
    'supabase/functions/pay/index.ts': "import Stripe from \"https://esm.sh/stripe@18.5.0\";\nimport { createClient } from 'npm:@supabase/supabase-js@2';",
    'ai.py': 'from google import genai',
    'chat.ts': "import { streamText, gateway } from 'ai';",
  })));
  assert.deepEqual(s, { stripe: 'used', supabase: 'used', 'google-ai': 'used', 'vercel-ai-gateway': 'used' });
});

test('mobile privacy screens are documents, not evidence', () => {
  const files = { 'lib/screens/privacy_policy_screen.dart': "Text('We do not aim this app at anyone under 13. Not for children. Contact: [insert email]')" };
  const r = scan(app(files));
  assert.deepEqual(r.existingLegalDocs, Object.keys(files));
  assert.equal(r.signals.children.where.length, 0);
  const root = app(files);
  assert.match(check({ root, docs: path.join(root, 'lib/screens/privacy_policy_screen.dart') }).errors[0], /placeholder/);
});

test('R2 through the S3 library is Cloudflare, and rival host configs are only hints', () => {
  const s = status(scan(app({
    'store.ts': "import { S3Client } from '@aws-sdk/client-s3'", '.env.example': 'R2_BUCKET=', 'render.yaml': '', 'railway.json': '{}',
  })));
  assert.deepEqual(s, { aws: 'installed', cloudflare: 'used', render: 'hint', railway: 'hint' });
  assert.equal(status(scan(app({ 'vercel.json': '{}' }))).vercel, 'used');
});

test('a disclaimer split over lines is not a promise, and AI messages are not user posts', () => {
  const warn = (t) => run({ 'legal/privacy-policy.md': t }).warnings.filter((w) => /level of security/.test(w)).length;
  assert.equal(warn('However, no data transmission\nover the internet is completely secure, so we cannot promise it.'), 0);
  assert.equal(warn('We care.\nYour data is completely secure with us.'), 1);
  const r = scan(app({ 'a.ts': 'const r = await client.messages.create({})\nif (post.created) replay(x)' }));
  assert.equal(r.signals['user-content'].where.length + r.signals['session-recording'].where.length, 0);
});

test('reports browser extension permissions and hosts kept in constants', () => {
  const r = scan(app({
    'manifest.json': JSON.stringify({ manifest_version: 3, permissions: ['storage'], content_scripts: [{ matches: ['<all_urls>'] }] }),
    'mod.dart': "static const String _baseUrl = 'https://api.unknown-host.ai';",
  }));
  assert.deepEqual(r.permissions.map((p) => p.name), ['storage', '<all_urls>']);
  assert.equal(r.otherHosts[0].host, 'api.unknown-host.ai');
});

test('voice cloning is biometric, and a public news feed is not Firebase', () => {
  const r = scan(app({ 'a.ts': "await fetch('https://api.elevenlabs.io/v1/voices/add')", 'b.py': "get('https://hacker-news.firebaseio.com/v0/item')" }));
  assert.equal(r.signals.biometrics.where.length, 1);
  assert.deepEqual(status(r), { elevenlabs: 'used' });
});

test('skips second build folders and folders git ignores, but still reads .env and native folders', () => {
  const pay = "import Stripe from 'stripe'";
  const r = scan(app({
    '.gitignore': '# x\n.env\n/notes/\ntmp-*\nandroid/\ngen/*\n!gen/keep\n', '.git/info/exclude': '.tool/\n',
    '.next-e2e/a.js': pay, 'notes/a.js': pay, 'src/tmp-1/a.js': pay, '.tool/a.js': pay, 'gen/other/a.js': pay,
    'src/notes/a.js': "import { Resend } from 'resend'", 'gen/keep/a.js': "import OpenAI from 'openai'",
    'android/app/AndroidManifest.xml': 'android.permission.CAMERA', '.env': 'TWILIO_SID=x',
  }));
  assert.deepEqual(status(r), { openai: 'used', resend: 'used', twilio: 'hint' });
  assert.deepEqual(r.ignoredFolders.sort(), ['.tool', 'gen/other', 'notes', 'src/tmp-1']);
  assert.equal(r.permissions.length, 1);
});

test('a database driver is unclear, not proof of the vendor, and ZeptoMail is known', () => {
  const r = scan(app({ 'package.json': '{"dependencies":{"mongodb":"7"}}', 'db.js': "import { MongoClient } from 'mongodb'", 'mail.js': "fetch('https://api.zeptomail.in/v1.1/email')" }));
  assert.deepEqual(status(r), { 'mongodb-atlas': 'installed', zeptomail: 'used' });
  assert.equal(r.otherHosts.length, 0);
  assert.equal(status(scan(app({ 'db.js': "connect('mongodb+srv://x.mongodb.net')" })))['mongodb-atlas'], 'used');
});

test('S3 library with its own storage address may not be Amazon', () => {
  const s3 = "import { S3Client } from '@aws-sdk/client-s3'\n";
  const own = scan(app({ 'b.js': s3 + 'new S3Client({\n  endpoint: url })' }));
  assert.equal(status(own).aws, 'installed');
  assert.match(own.services[0].note, /b\.js:3/);
  assert.equal(status(scan(app({ 'b.js': s3 + 'new S3Client({})' }))).aws, 'used');
  assert.equal(status(scan(app({ 'b.js': s3 + 'new S3Client({ endpoint: url })', 'c.js': "import { SESClient } from '@aws-sdk/client-ses'" }))).aws, 'used');
});

test('orders and payment links are one-off payments, sorting is not', () => {
  const found = (t) => scan(app({ 'a.js': t })).signals['one-off-payments'].where.length;
  for (const t of ['await createOrder({ amount })', 'razorpay.orders.create({})', 'stripe.paymentLinks.create({})', 'createOrder: (data, actions) => x']) assert.equal(found(t), 1, t);
  for (const t of ['const sortOrder = 1', 'subscriptions.create({})', 'const { createOrderBy } = q']) assert.equal(found(t), 0, t);
});
