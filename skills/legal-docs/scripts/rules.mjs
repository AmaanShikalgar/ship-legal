#!/usr/bin/env node
// Shows the rules that matter for one app, from laws.mjs.
//
//   node rules.mjs --users EU,US-CA,IN [--based PT] [--features sells,ai] [--scan <project-folder>] [--json]
//   node rules.mjs --users WORLD        what stands out across all places
//   node rules.mjs --list               all places and features
//
// --scan adds the features found in the code. No network, writes nothing.

import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { PLACES, ALIASES, TAGS, BASELINE, CHECKED } from './laws.mjs';
import { scan } from './scan.mjs';

const byCode = new Map(PLACES.map((p) => [p.code, p]));

export function parseRule(text) {
  let rest = text, tags = [];
  const m = rest.match(/^\[([a-z0-9,]+)\]\s*/);
  if (m) { tags = m[1].split(','); rest = rest.slice(m[0].length); }
  const confirmed = !rest.startsWith('?');
  return { text: rest.replace(/^\?\s*/, ''), tags, confirmed };
}

export function resolve(input) {
  const text = input.trim();
  const code = text.toUpperCase();
  const hit = byCode.get(ALIASES[code] ?? code) ?? PLACES.find((p) => p.name.toLowerCase().replace(/ \(.*/, '') === text.toLowerCase());
  if (!hit) throw new Error(`Not in the database: ${text}. That does not mean it has no law. Research it, starting from the regulator's site. Use --list to see what is covered.`);
  return hit;
}

export function featuresFromScan(result) {
  const has = (id) => result.signals[id]?.where.length > 0;
  const uses = (re) => result.services.some((s) => s.status !== 'hint' && re.test(s.category));
  const f = new Set();
  const when = (tag, yes) => { if (yes) f.add(tag); };
  when('sells', has('subscriptions') || has('one-off-payments') || uses(/payment|purchase/i));
  when('subscriptions', has('subscriptions'));
  when('content', has('user-content'));
  when('ai', has('ai-output') || uses(/^AI/));
  when('marketing', has('marketing-email') || uses(/marketing/i));
  when('kids', has('children'));
  when('health', has('health') || result.personalData.some((d) => d.type === 'health'));
  when('biometrics', has('biometrics'));
  when('location', has('location'));
  when('ads', has('ad-tracking') || uses(/advertis|attribution/i));
  when('cookies', has('cookies') || uses(/analytics|recording|advertis/i));
  return f;
}

const days = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 86400000);

export function rules({ users, based, features = new Set(), today = new Date().toISOString().slice(0, 10) }) {
  for (const f of features) if (!(f in TAGS)) throw new Error(`Unknown feature: ${f}. Known: ${Object.keys(TAGS).join(', ')}`);
  const picked = new Map();
  for (const item of [...users, ...(based ? [based] : [])]) {
    const p = resolve(item);
    if (p.group) picked.set(p.group, byCode.get(p.group)); // a member state or US state brings in its parent
    picked.set(p.code, p);
  }
  const keep = (list) => list.map(parseRule).filter((r) => !r.tags.length || r.tags.some((t) => features.has(t)));
  const age = days(today, CHECKED);
  return {
    checked: CHECKED, stale: age > 180, age, features: [...features],
    places: [...picked.values()].map((p) => ({
      code: p.code, name: p.name, laws: p.laws, site: p.site, note: p.note ?? null,
      say: keep(p.say), act: keep(p.act),
      child: p.child && parseRule(p.child), breach: p.breach && parseRule(p.breach),
      dates: p.dates.map(([date, what]) => ({ date, what, upcoming: date > today, days: days(date, today) })),
    })),
  };
}

const line = (r) => `- ${r.confirmed ? '' : 'CONFIRM: '}${r.text}`;

function print(r) {
  const out = [`# Rules for this app`, '', `Features: ${r.features.join(', ') || 'none given'}. Law data last checked ${r.checked}.`];
  if (r.stale) out.push('', `WARNING: that is ${r.age} days ago. Confirm everything below at the official sources.`);
  out.push('', 'CONFIRM = not verified when the data was last checked. Check it at the official source before relying on it, or list it under "Not confirmed" in the review file.', '');
  out.push('## Everywhere: what a policy should cover', '', ...BASELINE.map((b) => `- ${b}`));
  for (const p of r.places) {
    out.push('', `## ${p.name} [${p.code}]`, '');
    if (p.laws.length) out.push(`Laws: ${p.laws.join('; ')}`);
    out.push(`Source: ${p.site}`);
    if (p.child) out.push(`Children: ${p.child.confirmed ? '' : 'CONFIRM: '}${p.child.text}`);
    if (p.breach) out.push(`Breach report: ${p.breach.confirmed ? '' : 'CONFIRM: '}${p.breach.text}`);
    if (p.note) out.push(`Note: ${p.note}`);
    if (p.say.length) out.push('', 'The documents must also say:', ...p.say.map(line));
    if (p.act.length) out.push('', 'To do outside the documents:', ...p.act.map(line));
  }
  const coming = r.places.flatMap((p) => p.dates.map((d) => ({ ...d, name: p.name }))).sort((a, b) => a.date.localeCompare(b.date));
  const soon = coming.filter((d) => d.upcoming), recent = coming.filter((d) => !d.upcoming && d.days > -365);
  if (soon.length) out.push('', '## Coming up', '', ...soon.map((d) => `- ${d.date} (in ${d.days} days) ${d.name}: ${d.what}`));
  if (recent.length) out.push('', '## Changed in the last year', '', ...recent.map((d) => `- ${d.date} ${d.name}: ${d.what}`));
  return out.join('\n');
}

function printWorld(features, today) {
  const tops = PLACES.filter((p) => !p.group);
  const all = rules({ users: tops.map((p) => p.code), features, today });
  const out = [`# Users anywhere`, '', `${PLACES.length} places in the database, last checked ${CHECKED}. This lists only what a single worldwide policy cannot settle. Ask which few countries will have most of the users, then run this again for those.`];
  if (all.stale) out.push('', `WARNING: checked ${all.age} days ago.`);
  out.push('', '## Cover this for everyone', '', ...BASELINE.map((b) => `- ${b}`));
  const pick = (title, re) => {
    const rows = all.places.flatMap((p) => p.act.filter((a) => re.test(a.text) && !/^No /.test(a.text)).map((a) => `- ${p.name}: ${a.confirmed ? '' : 'CONFIRM: '}${a.text}`));
    if (rows.length) out.push('', `## ${title}`, '', ...rows);
  };
  pick('Places that may want registration, a filing or a licence', /\b(regist|filing|file |licen[cs]es?\b|declare)/i);
  pick('Places that may want a local representative', /representative/i);
  out.push('', '## Places that expect the local language', '', ...all.places.flatMap((p) => p.say.filter((s) => /\b(Turkish|French|Spanish|Portuguese|Chinese|Korean|Malay|Indonesian|Vietnamese|Arabic)\b/.test(s.text)).map((s) => `- ${p.name}: ${s.confirmed ? '' : 'CONFIRM: '}${s.text}`)));
  const soon = all.places.flatMap((p) => p.dates.filter((d) => d.upcoming).map((d) => ({ ...d, name: p.name }))).sort((a, b) => a.date.localeCompare(b.date));
  if (soon.length) out.push('', '## Coming up', '', ...soon.map((d) => `- ${d.date} ${d.name}: ${d.what}`));
  return out.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const opt = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
  try {
    if (args.includes('--list')) {
      console.log(PLACES.map((p) => `${p.code.padEnd(6)} ${p.name}`).join('\n'));
      console.log(`\nFeatures: ${Object.entries(TAGS).map(([k, v]) => `${k} (${v})`).join(', ')}`);
    } else {
      if (!opt('users')) throw new Error('Usage: node rules.mjs --users EU,US-CA,IN [--based PT] [--features sells,ai] [--scan <project-folder>] [--json]');
      const features = new Set((opt('features') ?? '').split(',').map((s) => s.trim()).filter(Boolean));
      if (opt('scan')) for (const f of featuresFromScan(scan(opt('scan')))) features.add(f);
      const users = opt('users').split(',').filter((s) => s.trim());
      if (users.some((u) => /^\s*world(wide)?\s*$/i.test(u))) {
        console.log(printWorld(features));
        const rest = users.filter((u) => !/^\s*world(wide)?\s*$/i.test(u));
        if (rest.length || opt('based')) console.log('\n' + print(rules({ users: rest, based: opt('based'), features })));
      } else {
        const r = rules({ users, based: opt('based'), features });
        console.log(args.includes('--json') ? JSON.stringify(r, null, 2) : print(r));
      }
    }
  } catch (e) { console.error(e.message); process.exit(2); }
}
