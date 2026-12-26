#!/usr/bin/env node
// Compares finished legal docs with the code. Safe to run in CI.
//
//   node check.mjs [project-folder] --docs <folder-or-file> [--facts <legal-facts.json>]
//
// --docs and --facts are looked up in the project folder first, then in the current folder.
// Exit 0: no problems. Exit 1: something must be fixed. Exit 2: could not run.
// It catches omissions and leftovers. It cannot tell whether a document is legally sufficient.

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { scan, LEGAL_EXT } from './scan.mjs';
import { SERVICES } from './services.mjs';

// Working notes for the owner, not published documents.
const NOT_A_DOC = /(^|[\\/])((LEGAL-REVIEW|README)\.md$|legal[\\/]internal[\\/])/i;

const PLACEHOLDER = /\[\[[^\]]*\]\]|\bTODO\b|\bTBD\b|lorem ipsum|\[(your|insert|add|enter|fill in|replace|company|app|website|date|email|address|state|country|jurisdiction)\b[^\]]*\](?!\()|\b(Acme|Example) (Inc|Ltd|LLC|Corp)\b|@example\.(com|org)|\b(?:XXX+)\b/gi;

const RISKY = [
  [/^(?!.*\b(no|not|cannot|can't|never)\b[^.]*(secure|safe)\b).*\b(100%|completely|totally|fully|absolutely) (secure|safe)\b|\b(bank|military)[- ](grade|level)\b|guarantee[sd]? (the )?(security|safety)/i, 'promises a level of security nobody can guarantee'],
  [/\b(fully |100% |completely )?(GDPR|CCPA|HIPAA|COPPA|DPDP|SOC ?2|PCI)[- ]?(DSS )?(compliant|certified|compliance is guaranteed)/i, 'claims compliance or certification: only keep it if there is proof'],
  [/\b(never|do not|don't|will not|won't) (ever )?(share|disclose)\b(?![^.]*\b(except|unless|other than|for (their|advertising|marketing))\b)/i, 'says data is not shared, but every hosted app shares data with its providers'],
  [/\b(do not|don't|never) (collect|store|gather) (any )?(personal|user) (data|information)/i, 'says no personal data is collected: IP addresses and logs usually count'],
  [/\b(do not|don't|never) use (any )?cookies/i, 'says no cookies are used: confirm in the browser'],
  [/\banonymous(ly|ized|ised)?\b/i, 'calls data anonymous: data tied to a user or device ID is not'],
];

// "We do not use your data for advertising" next to an ad pixel is untrue, not just incomplete.
const NO_ADS = /\b(?:do not|don't|does not|never|will not|won't) (?:use|share|sell|process) (?:any (?:of )?)?(?:your |personal |user )+(?:data|information)\b[^.]*\b(?:advertis\w*|ads)\b|\b(?:no|without|not use(?: any)?|don't use(?: any)?) (?:ad(?:vertising)? )?(?:trackers|tracking pixels|ad tracking)\b/i;

const escape = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const mentions = (text, name) => new RegExp(`(?<![\\w-])${escape(name)}(?![\\w-])`, 'i').test(text);
const mentionsExact = (text, name) => new RegExp(`(?<![\\w-])${escape(name)}(?![\\w-])`).test(text);

export function check({ root, docs, facts }) {
  const errors = [], warnings = [];
  const files = [];
  const collect = (p) => {
    if (fs.statSync(p).isDirectory()) { for (const n of fs.readdirSync(p).sort()) if (n !== 'node_modules') collect(path.join(p, n)); }
    else if (LEGAL_EXT.test(p) && !NOT_A_DOC.test(p)) files.push(p);
  };
  if (!fs.existsSync(docs)) throw new Error(`Docs not found: ${docs}`);
  collect(docs);
  if (!files.length) throw new Error(`No documents in ${docs}`);

  let ignored = {};
  if (facts) {
    if (fs.existsSync(facts)) ignored = JSON.parse(fs.readFileSync(facts, 'utf8')).ignoredServices ?? {};
    else warnings.push(`No facts file at ${facts} yet, so no services are ignored`);
  }

  const loaded = files.map((f) => ({ rel: path.relative(root, f).split(path.sep).join('/'), text: fs.readFileSync(f, 'utf8') }));
  for (const { rel, text } of loaded) {
    text.split('\n').forEach((line, i, lines) => {
      const before = lines.slice(Math.max(0, i - 2), i).join(' '); // a sentence can start on an earlier line
      for (const m of line.matchAll(PLACEHOLDER)) errors.push(`${rel}:${i + 1} still has a placeholder: ${m[0]}`);
      for (const [re, why] of RISKY) if (re.test(line) && re.test(`${before} ${line}`.trim())) warnings.push(`${rel}:${i + 1} ${why}`);
    });
  }

  const result = scan(root);
  // Services belong in the privacy policy, a cookie policy or a subprocessor list, not only in the terms.
  const isPrivacy = (d) => /privacy|cookie|subprocessor/i.test(d.rel);
  const privacy = loaded.filter(isPrivacy);
  if (!privacy.length) warnings.push('No privacy policy in these docs (no file with "privacy" in its path), so services were checked against all of them');
  const disclosed = (privacy.length ? privacy : loaded).map((d) => d.text).join('\n');

  for (const svc of result.services) {
    if (svc.id in ignored) continue;
    const def = SERVICES.find((x) => x.id === svc.id);
    if ([def.name, ...def.aliases].some((n) => (def.common ? mentionsExact : mentions)(disclosed, n))) continue;
    const msg = `${svc.name} is not named in the privacy policy (${svc.where[0]})`;
    if (svc.status === 'used') errors.push(msg);
    else warnings.push(`${msg}. Unconfirmed: name it, or add "${svc.id}" to ignoredServices with a reason${svc.note ? `. Note: ${svc.note}` : ''}`);
  }
  const ads = result.services.filter((s) => s.status === 'used' && !(s.id in ignored) && /advertis/i.test(s.category));
  if (ads.length) for (const { rel, text } of loaded) text.split('\n').forEach((line, i) => {
    if (NO_ADS.test(line)) errors.push(`${rel}:${i + 1} says data is not used for advertising or tracking, but the app loads ${ads.map((s) => s.name).join(', ')} (${ads[0].where[0]})`);
  });
  for (const c of result.claims) warnings.push(`${c.where} the app itself says "${c.text}": make sure it is true and matches the documents`);
  const found = new Set(result.services.map((x) => x.id));
  for (const def of SERVICES) {
    if (def.common || found.has(def.id) || !mentionsExact(disclosed, def.name)) continue;
    warnings.push(`${def.name} is named in the docs but was not found in the code: confirm it is still used`);
  }

  const all = loaded.map((d) => d.text).join('\n');
  const sig = (id) => result.signals[id].where.length > 0;
  if (sig('accounts') && !sig('account-deletion')) warnings.push('The app has accounts but no account deletion was found: check what the docs say about deleting data');
  if (sig('subscriptions') && !sig('cancel-subscription')) warnings.push('The app has subscriptions but no way to cancel was found: check what the terms say about cancelling');
  if (sig('gpc') === false && /global privacy control/i.test(all)) warnings.push('The docs mention Global Privacy Control but the code does not handle it');
  return { errors, warnings, documents: loaded.map((d) => d.rel) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const opts = {};
  const rest = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--docs' || args[i] === '--facts') opts[args[i].slice(2)] = args[++i];
    else rest.push(args[i]);
  }
  if (!opts.docs) { console.error('Usage: node check.mjs [project-folder] --docs <folder-or-file> [--facts <legal-facts.json>]'); process.exit(2); }
  try {
    const root = path.resolve(rest[0] ?? '.');
    const locate = (p) => { const inProject = path.resolve(root, p); return !fs.existsSync(inProject) && fs.existsSync(p) ? path.resolve(p) : inProject; };
    const { errors, warnings, documents } = check({ root, docs: locate(opts.docs), facts: opts.facts && locate(opts.facts) });
    console.log(`Checked: ${documents.join(', ')}`);
    for (const e of errors) console.log(`ERROR  ${e}`);
    for (const w of warnings) console.log(`REVIEW ${w}`);
    console.log(`${errors.length} to fix, ${warnings.length} to review.`);
    process.exitCode = errors.length ? 1 : 0;
  } catch (e) { console.error(e.message); process.exit(2); }
}
