#!/usr/bin/env node
// Finds what a privacy policy or terms need to cover, by reading the code.
//
//   node scan.mjs [project-folder] [--json]
//
// No dependencies, no network, writes nothing. Reports file:line locations and
// names only: never the contents of a line, and never the value of a variable,
// because source files and .env files can hold secrets.

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { SERVICES } from './services.mjs';

const SKIP_DIRS = new Set(['node_modules', '.git', '.next', '.nuxt', '.svelte-kit', '.output', '.vercel', '.netlify',
  '.expo', '.turbo', '.cache', 'dist', 'build', 'out', 'coverage', 'vendor', 'Pods', 'DerivedData', '.gradle',
  '.dart_tool', 'venv', '.venv', 'env', '__pycache__', 'target', 'site-packages',
  // Installed agent skills are not part of the app.
  '.claude', '.codex', '.agents', '.cursor', '.gemini', '.github', '.bolt']);
const BUILD_DIR = /^\.(next|nuxt|output|svelte-kit|vercel|expo|turbo)[-_.]/; // a second build folder, such as .next-e2e
const CODE = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.vue', '.svelte', '.astro', '.html', '.htm', '.ejs', '.hbs',
  '.erb', '.php', '.py', '.rb', '.go', '.rs', '.java', '.kt', '.swift', '.m', '.dart', '.cs', '.sql', '.prisma', '.graphql']);
const MANIFESTS = /^(package\.json|requirements[\w.-]*\.txt|pyproject\.toml|Pipfile|Gemfile|go\.mod|Cargo\.toml|composer\.json|pubspec\.yaml|Podfile|Package\.swift|build\.gradle(\.kts)?|libs\.versions\.toml|.*\.csproj)$/;
const MAX_BYTES = 1_000_000;
const MAX_HITS = 6;
const TEST_PATH = /(^|\/)(__tests__|__mocks__|tests?|spec|e2e|fixtures|cypress)\/|\.(test|spec|stories)\.\w+$/i;
export const LEGAL_PATH = /(^|\/)(legal|privacy|privacy-policy|terms|terms-of-service|tos|cookies?|cookie-policy|refunds?|refund-policy|dmca|eula|acceptable-use|subprocessors)(\/|\.\w+$)|(^|\/)(privacy|terms|cookies?|refunds?)[-_]?(policy|of[-_]?(service|use)|and[-_]?conditions|page|screen|view)\w*\.\w+$/i;
export const LEGAL_EXT = /\.(md|mdx|html?|txt|jsx|tsx|vue|svelte|astro|dart|swift|kt|php|erb|ejs|hbs)$/i;
export const isLegalDoc = (rel) => LEGAL_PATH.test(rel) && LEGAL_EXT.test(rel);

// Things that change what the documents must say. `absent` is what to consider if nothing is found.
const SIGNALS = [
  ['accounts', 'User accounts', /\b(signUp|signInWith\w*|createUserWithEmailAndPassword|sign_up|NextAuth|betterAuth|useSession|passport\.authenticate|create_user|registerUser|login_user|flask_login)\b|type=["']password["']/],
  ['account-deletion', 'Account deletion', /\b(delete_?(my_?)?(account|user)|destroy_?(account|user)|close_?account|user\.delete\(|users?\.destroy)\b|delete[- ](my |your )?account/i],
  ['data-export', 'Data export', /\b(export_?(my_?)?(user_?)?data|download_?(my_?)?data|takeout)\b|(export|download) (my|your) data/i],
  ['subscriptions', 'Subscriptions or recurring billing', /mode:\s*['"]subscription['"]|\b(subscriptions?\.(create|update|retrieve|list)|customer\.subscription|trial_period_days)\b|\brecurring['"]?\s*[:=]|[$€£₹]\s?\d[\d.,]*\s*(\/|per |a )\s*(month|mo|year|yr)\b/i],
  ['cancel-subscription', 'Cancelling a subscription', /cancel_?at_?period_?end|billing_?portal|cancel_?(subscription|plan)|\bsubscriptions\.cancel\b/i],
  ['one-off-payments', 'One-off payments', /mode:\s*['"]payment['"]|\b(payment_?(intents?|links?)|razorpay\w*\.orders?|client\.order)\.create\b|\bcreate_?(razorpay_?|paypal_?)?order\s*[(:=]/i],
  ['uploads', 'File uploads', /type=["']file["']|\b(upload_?file|multer|formidable|createPresignedPost|getSignedUrl|put_object|ImagePicker|DocumentPicker)\b|\.storage\s*\.from\(/i],
  ['user-content', 'Content users post for others to see', /\b(posts?|comments?|reviews?)\.(create|insert)(_?(one|many))?\b|\bmessages?\.insert|from\(['"](posts|comments|reviews|messages|threads)['"]\)|(create table|model|class)\s+(if not exists\s+)?["`]?(public\.)?(posts?|comments?|reviews?|messages?)\b(?!\(BaseModel)/i],
  ['moderation', 'Reporting, blocking or moderation', /\b(report_?(user|post|content|comment)|block_?user|moderation|flag_?content)\b/i],
  ['ai-output', 'AI-generated output', /\b(generateText|streamText|generateObject|chat\.completions|messages\.(create|stream)|responses\.create|generateContent|images\.generate)\b/],
  ['cookies', 'Cookies', /document\.cookie|\b(setCookie|set_cookie|cookies\(\)|js-cookie|res\.cookie)\b/],
  ['local-storage', 'Browser or device storage', /\b(useLocalStorage|localStorage|sessionStorage|AsyncStorage|SecureStore|SharedPreferences|UserDefaults|indexedDB)\b/],
  ['cookie-consent', 'Cookie consent', /cookie_?-?(consent|banner)|CookieConsent|cookiebot|onetrust|gtag\(\s*['"]consent['"]|opt_(in|out)_capturing/i],
  ['gpc', 'Global Privacy Control', /globalPrivacyControl|sec-gpc/i],
  ['session-recording', 'Session recording', /session_?recording|replayIntegration|new (Sentry\.)?Replay\(|disable_session_recording/i],
  ['location', 'Precise location', /navigator\.geolocation|getCurrentPosition|requestForegroundPermissions|CLLocationManager|FusedLocationProvider|\bGeolocator\b/],
  ['camera-mic', 'Camera or microphone', /getUserMedia|MediaRecorder|AVCaptureSession|expo-camera|CameraX|Audio\.Recording|SpeechRecognition/],
  ['contacts', 'Contacts', /expo-contacts|CNContactStore|ContactsContract|navigator\.contacts/],
  ['health', 'Health data', /HealthKit|HKHealthStore|Health Connect|HealthConnectClient|google_fit|react-native-health|\b(mood|stress|anxiety|depression|symptom|period|cycle|sleep)_?(log|entry|entries|score|level|tracker|assessment)s?\b|\b(PHQ-?9|GAD-?7|PSS-?10|perceived stress)\b/i],
  ['biometrics', 'Face, voice or fingerprint recognition', /face-api|faceLandmark|face_?recognition|FaceDetector|voice_?print|voices?[\/_-]?(clone|cloning|add)\b|Rekognition/i],
  ['ad-tracking', 'Ad tracking permission or advertising ID', /requestTrackingAuthorization|ATTrackingManager|expo-tracking-transparency|AdvertisingIdClient/],
  ['push', 'Push notifications', /\b(getExpoPushTokenAsync|registerForRemoteNotifications|PushManager|pushManager\.subscribe|FirebaseMessaging|getToken\(messaging)/],
  ['marketing-email', 'Newsletter or marketing email', /newsletter|mailing_?list|marketing_?(email|opt)|waitlist/i],
  ['unsubscribe', 'Unsubscribe', /unsubscribe(?!\w*\s*[(;,=}?])|unsubscribe_?(url|link|token)/i],
  ['age-check', 'Age check', /\b(date_?of_?birth|birth_?date|dob|age_?gate|min_?age|verify_?age|is_?over_?(13|16|18))\b/i],
  ['children', 'Aimed at children or schools', /\b(for kids|for children|parental_?consent|parent_?email|child_?(name|profile)|classroom|student_?(name|id|email))\b/i],
  ['terms-acceptance', 'Accepting the terms at sign-up', /(agree|accept)[^\n]{0,60}(terms|privacy)|terms_?accepted|accepted_?terms/i],
  ['retention', 'Automatic clean-up of old data', /\b(expireAfterSeconds|(?<!@)retention|delete_?old|purge_?(old|expired|users?|data))\b/i],
];

// Field names that mean personal data is stored or collected.
const FIELDS = [
  ['email', /\be_?mail(_?address)?\b/i], ['name', /\b(first_?name|last_?name|full_?name|display_?name)\b/i],
  ['username', /\buser_?name\b/i], ['phone', /\b(phone(_?number)?|mobile_?number)\b/i],
  ['postal address', /\b(street|address_?line_?\d?|postal_?code|zip_?code|billing_?address|shipping_?address)\b/i],
  ['date of birth or age', /\b(date_?of_?birth|birth_?date|dob|birthday)\b/i], ['gender', /\b(gender|pronouns)\b/i],
  ['photo', /\b(avatar(_?url)?|profile_?(photo|picture|image))\b/i], ['location', /\b(latitude|longitude|geo_?location|lat_?lng)\b/i],
  ['IP address', /\b(ip_?address|x-forwarded-for|remote_?addr|client_?ip)\b/i], ['device details', /\b(user_?agent|device_?id|push_?token)\b/i],
  ['government ID', /\b(ssn|social_?security|passport_?(no|number)|aadhaa?r|pan_?number|tax_?id|national_?id)\b/i],
  ['health', /\b(diagnosis|medication|symptoms?|blood_?(type|pressure)|medical_?(history|record)|menstrual|mental_?health|allerg(y|ies)|dietary_?\w*)\b/i],
  ['religion, ethnicity, politics or sexuality', /\b(religion|ethnicity|race_?ethnicity|sexual_?orientation|political_?(view|party)s?)\b/i],
  ['money', /\b(salary|income|bank_?account|iban|account_?number|routing_?number|credit_?score)\b/i],
];
const FORM_FIELD = /<(input|textarea|select)\b/i;
// Promises about privacy or security in the app's own pages. They are often untrue.
const CLAIM = /\b(?:never|don't|do not|won't|will not) (?:ever )?(?:share|sell|collect|store|track|use) (?:any |any of )?(?:your|you|personal|user)\b[^.<"'`]*|\b(?:GDPR|CCPA|HIPAA|COPPA|SOC ?2)[- ]?(?:compliant|certified)\b|\b(?:bank|military)[- ](?:level|grade)\b[^.<"'`]*|\b(?:100%|completely|totally) (?:secure|private|anonymous)\b/i;
const FIELD_FILES = /\.(prisma|sql|graphql)$|schema|model|entity|entities|migration|types?\.|form|sign-?up|register|profile|settings|checkout|onboarding/i;

const ENV_RE = /(?:process\.env\.|import\.meta\.env\.|Deno\.env\.get\(\s*['"]|os\.environ(?:\.get)?[[(]\s*['"]|os\.getenv\(\s*['"]|ENV\[['"]|env\(\s*['"])([A-Z][A-Z0-9_]+)/g;
const IMPORT_RE = /(?:\bfrom\s+|\brequire\(\s*|\bimport\(\s*|^\s*import\s+)['"]([^'"]+)['"]/g;
const PY_IMPORT_RE = /^\s*(?:from|import)\s+([\w.]+)(?:\s+import\s+(\w+))?/;
// Deno and browser imports carry the package name in a URL: https://esm.sh/stripe@18, npm:resend@2
const pkgName = (spec) => spec.toLowerCase().replace(/^package:/, '')
  .replace(/^(https?:\/\/(esm\.sh|cdn\.skypack\.dev|cdn\.jsdelivr\.net\/npm|unpkg\.com)\/|npm:|jsr:)/, '').replace(/(?<=[^/])@[\d^~v][^/]*/, '');
// The AI SDK routes through Vercel's gateway without a package of its own.
const AI_GATEWAY = /\bimport\b.*\bgateway\b.*\bfrom\s+['"]ai['"]/;
const ENV_PREFIX = /^(NEXT_PUBLIC_|VITE_|EXPO_PUBLIC_|REACT_APP_|NUXT_PUBLIC_|NUXT_|PUBLIC_|GATSBY_)/;

// Links to a vendor's policy or docs do not mean the vendor is in use.
const usesHost = (line, host) => {
  const at = line.indexOf(host);
  return at >= 0 && !line.includes('hacker-news.firebaseio.com') && // a public news feed, not the app's Firebase
    !/^\/(privacy|legal|terms|policies|docs)\b/.test(line.slice(at + host.length));
};
// Addresses the app may send data to that are not in the service list.
const SENDS_RE = /\b(fetch|axios|requests?\.(get|post|put)|httpx|XMLHttpRequest|WebSocket|sendBeacon|http\.(get|post)|baseURL|base_url|api_?(url|host|base))\b|<(script|iframe|form|img)\b|\.src\s*=|_?(base|api)_?url\b|:\/\/api\.|:\/\/[^\s'"`]+\/v\d+(beta\d*)?\//i;
const URL_RE = /\b(?:https?|wss?):\/\/([a-z0-9.-]+\.[a-z]{2,})/gi;

const matchesPkg = (found, pkg) => found === pkg || found.startsWith(pkg + '/') || found.startsWith(pkg + ':')
  || (pkg.startsWith('com.') && found.startsWith(pkg + '.'));

// What git ignores is generated or private to one person, not the app. Only folders are skipped this way:
// ignored files such as .env still say which services are in use. android/ and ios/ are kept for their permissions.
function ignoreRules(file, dir) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch { return []; }
  return text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => {
    const keep = l.startsWith('!');
    const glob = l.replace(/^!/, '').replace(/\/+$/, '');
    const re = glob.replace(/^\//, '').replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*\/|\*\*|\*|\?/g, (g) => ({ '**/': '(.*/)?', '**': '.*', '*': '[^/]*', '?': '[^/]' })[g]);
    return { dir, keep, re: new RegExp(`^${glob.includes('/') ? '' : '(.*/)?'}${re}$`) };
  });
}
function ignoredByGit(full, rules) {
  if (/^(android|ios)$/.test(path.basename(full))) return false;
  let ignored = false;
  for (const r of rules) if (r.re.test(path.relative(r.dir, full).split(path.sep).join('/'))) ignored = !r.keep; // the last match wins, as in git
  return ignored;
}

function walk(root, skipped = []) {
  const files = [];
  const stack = [[root, ignoreRules(path.join(root, '.git/info/exclude'), root)]];
  while (stack.length) {
    const [dir, outer] = stack.pop();
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { continue; }
    const rules = entries.some((e) => e.name === '.gitignore') ? [...outer, ...ignoreRules(path.join(dir, '.gitignore'), dir)] : outer;
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (SKIP_DIRS.has(e.name) || BUILD_DIR.test(e.name)) continue;
        if (ignoredByGit(full, rules)) skipped.push(path.relative(root, full).split(path.sep).join('/'));
        else stack.push([full, rules]);
      }
      else if (e.isFile()) files.push(full); // symlinks are ignored on purpose
    }
  }
  return files.sort();
}

function read(file) {
  try { return fs.statSync(file).size > MAX_BYTES ? null : fs.readFileSync(file, 'utf8'); } catch { return null; }
}

// Returns [{ name, dev }]
function packagesIn(base, text) {
  if (base === 'package.json' || base === 'composer.json') {
    try {
      const j = JSON.parse(text);
      const get = (k, dev) => Object.keys(j[k] ?? {}).map((name) => ({ name: name.toLowerCase(), dev }));
      return [...get('dependencies', false), ...get('optionalDependencies', false), ...get('peerDependencies', false),
        ...get('require', false), ...get('devDependencies', true), ...get('require-dev', true)];
    } catch { return []; }
  }
  return text.split('\n').filter((l) => !/^\s*(#|\/\/)/.test(l))
    .flatMap((l) => l.match(/[A-Za-z0-9_@./:-]+/g) ?? [])
    .map((t) => ({ name: t.toLowerCase().replace(/:$/, ''), dev: false }));
}

export function scan(root) {
  root = path.resolve(root);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) throw new Error(`Not a folder: ${root}`);

  const pkgs = [], imports = [], envs = new Map(), hostHits = [], configFiles = [];
  const signals = Object.fromEntries(SIGNALS.map(([id, label]) => [id, { label, where: [] }]));
  const fields = Object.fromEntries(FIELDS.map(([label]) => [label, []]));
  const permissions = [], legalDocs = [], stack = new Set(), tooBig = [], ignoredFolders = [], customS3 = [];
  let codeFiles = 0;
  const otherHosts = new Map(), claims = [];

  const add = (list, loc) => { if (list.length < MAX_HITS && !list.includes(loc)) list.push(loc); };
  const addEnv = (name, loc) => { if (!envs.has(name)) envs.set(name, []); add(envs.get(name), loc); };

  for (const file of walk(root, ignoredFolders)) {
    const rel = path.relative(root, file).split(path.sep).join('/');
    const base = path.basename(file);
    const ext = path.extname(file).toLowerCase();
    configFiles.push([base, rel]);

    if (isLegalDoc(rel)) { legalDocs.push(rel); }
    const isLegal = isLegalDoc(rel); // its wording is not evidence about the app, but its imports are
    const isEnv = /^\.env(\..+)?$/.test(base);
    const isManifest = MANIFESTS.test(base);
    const isNative = base === 'AndroidManifest.xml' || base === 'Info.plist' || /^app\.(json|config\.(js|ts))$/.test(base);
    if (base === 'manifest.json') { // browser extension
      try {
        const j = JSON.parse(read(file));
        if (j.manifest_version) for (const name of new Set([...(j.permissions ?? []), ...(j.host_permissions ?? []), ...(j.content_scripts ?? []).flatMap((c) => c.matches ?? [])])) {
          if (typeof name === 'string' && !permissions.some((p) => p.name === name)) permissions.push({ name, where: rel });
        }
      } catch { /* not an extension manifest */ }
      continue;
    }
    if (!isEnv && !isManifest && !isNative && !CODE.has(ext)) continue;
    if (/\.min\.\w+$|\.d\.ts$/.test(base) || TEST_PATH.test(rel)) continue;

    const text = read(file);
    if (text === null) { tooBig.push(rel); continue; }

    if (isEnv) {
      text.split('\n').forEach((l, i) => { const m = l.match(/^\s*(?:export\s+)?([A-Za-z_]\w*)\s*=/); if (m) addEnv(m[1], `${rel}:${i + 1}`); });
      continue;
    }
    if (isManifest) { stack.add(base); for (const p of packagesIn(base, text)) pkgs.push({ ...p, where: rel }); }
    if (isNative) {
      text.split('\n').forEach((l, i) => {
        for (const m of l.matchAll(/android\.permission\.[A-Z_]+|com\.google\.android\.gms\.permission\.AD_ID|\bNS\w+UsageDescription\b/g)) {
          if (!permissions.some((p) => p.name === m[0])) permissions.push({ name: m[0], where: `${rel}:${i + 1}` });
        }
      });
    }
    if (!CODE.has(ext)) continue;

    codeFiles++;
    const wantFields = FIELD_FILES.test(rel);
    let endpoint;
    text.split('\n').forEach((line, i) => {
      if (line.length > 5000 || /^\s*(\/\/|#(?!\[)|--|\*)/.test(line)) return; // minified lines and comments
      const loc = `${rel}:${i + 1}`;
      for (const m of line.matchAll(ENV_RE)) addEnv(m[1], loc);
      for (const m of line.matchAll(IMPORT_RE)) imports.push({ name: pkgName(m[1]), where: loc });
      if (AI_GATEWAY.test(line)) hostHits.push({ id: 'vercel-ai-gateway', where: loc });
      if (ext === '.py') { const m = line.match(PY_IMPORT_RE); if (m) { const full = m[1].toLowerCase(); imports.push({ name: full.split('.')[0], where: loc }); if (full.startsWith('google')) imports.push({ name: `${full}.${(m[2] ?? '').toLowerCase()}`.replace(/\.$/, '').replaceAll('.', '-'), where: loc }); } }
      if (/\bendpoint(_?url)?\b['"]?\s*[:=]/i.test(line)) endpoint = loc;
      if (isLegal) return;
      if (SENDS_RE.test(line)) for (const m of line.matchAll(URL_RE)) {
        const host = m[1].toLowerCase();
        if (SERVICES.some((s) => s.hosts.some((h) => (h.endsWith('.') ? host.startsWith(h) : host.endsWith(h.split('/')[0]))))) continue;
        if (!otherHosts.has(host)) otherHosts.set(host, []);
        add(otherHosts.get(host), loc);
      }
      for (const svc of SERVICES) for (const h of svc.hosts) if (usesHost(line, h)) hostHits.push({ id: svc.id, where: loc });
      for (const [id, , re] of SIGNALS) if (re.test(line)) add(signals[id].where, loc);
      const claim = !/\b(no|not|cannot|can't)\b[^.]*\b(100%|completely|totally)/i.test(line) && line.match(CLAIM);
      if (claim && claims.length < MAX_HITS) claims.push({ text: claim[0].trim(), where: loc });
      if (wantFields || FORM_FIELD.test(line)) for (const [label, re] of FIELDS) if (re.test(line)) add(fields[label], loc);
    });
    if (endpoint && /@aws-sdk\/client-s3|\bboto3\b|aws-sdk/.test(text)) customS3.push(endpoint);
  }

  const services = [];
  for (const svc of SERVICES) {
    const installed = pkgs.filter((p) => svc.pkgs.some((k) => matchesPkg(p.name, k)));
    const imported = imports.filter((p) => svc.pkgs.some((k) => matchesPkg(p.name, k)));
    const drivers = [...imports, ...pkgs.filter((p) => !p.dev)].filter((p) => svc.drivers.some((k) => matchesPkg(p.name, k)));
    const hosts = hostHits.filter((h) => h.id === svc.id);
    const files = configFiles.filter(([b]) => svc.files.includes(b));
    const env = [...envs].filter(([n]) => { const bare = n.replace(ENV_PREFIX, ''); return svc.env.some((p) => bare.startsWith(p)); });
    let status;
    if (imported.length || hosts.length || files.length) status = 'used';
    else if (drivers.length || installed.some((p) => !p.dev)) status = 'installed';
    else if (env.length) status = 'hint';
    else continue; // nothing, or only a dev dependency
    const where = [];
    for (const loc of [...imported.map((x) => x.where), ...hosts.map((x) => x.where), ...files.map((x) => x[1]),
      ...drivers.map((x) => x.where), ...installed.map((x) => x.where), ...env.map(([n, l]) => `${l[0]} (${n})`)]) add(where, loc);
    services.push({ id: svc.id, name: svc.name, category: svc.category, status, usuallyReceives: svc.data, privacyPolicy: svc.policy, where });
  }

  const byId = (id) => services.find((x) => x.id === id);
  // Cloudflare R2 is used through Amazon's S3 library.
  const aws = byId('aws'), r2 = [...envs].find(([n]) => /^R2_/.test(n));
  if (aws && r2 && ![...envs.keys()].some((n) => n.startsWith('AWS_')) && !hostHits.some((h) => h.id === 'aws')) {
    aws.status = 'installed';
    byId('cloudflare').status = 'used';
  }
  // So are Backblaze, MinIO and others: a storage address of its own means it may not be Amazon at all.
  const notS3 = imports.some((p) => /^(@aws-sdk\/(?!client-s3|lib-storage|s3-)|aws-amplify)/.test(p.name));
  if (aws?.status === 'used' && customS3.length && !notS3 && ![...envs.keys()].some((n) => n.startsWith('AWS_')) && !hostHits.some((h) => h.id === 'aws')) {
    aws.status = 'installed';
    aws.note = `files go to a custom storage address (${customS3[0]}): find out which company runs it and name that one`;
  }
  // Several hosts' config files side by side are deployment options, not proof of use.
  const byFile = services.filter((x) => x.category === 'Hosting' && x.status === 'used' && x.where.every((w) => configFiles.some(([, rel]) => rel === w)));
  if (byFile.length > 1) for (const x of byFile) x.status = 'hint';

  return {
    root, codeFiles, manifests: [...stack], services,
    otherHosts: [...otherHosts].map(([host, where]) => ({ host, where })),
    personalData: Object.entries(fields).filter(([, w]) => w.length).map(([type, where]) => ({ type, where })),
    signals, permissions, claims, existingLegalDocs: legalDocs, skippedLargeFiles: tooBig, ignoredFolders,
  };
}

function print(r) {
  const out = [];
  const list = (w) => w.join(', ');
  out.push(`# Scan of ${path.basename(r.root)}`, '', `${r.codeFiles} source files read. Manifests: ${r.manifests.join(', ') || 'none'}.`);
  if (r.codeFiles === 0) out.push('', 'WARNING: no source files found. Check the folder, or interview the user instead.');
  out.push('', '## Third-party services', '');
  if (!r.services.length) out.push('None recognised. Look for outgoing network calls by hand.');
  for (const [status, note] of [['used', 'Used in code'], ['installed', 'Library found, but not clear that the service is used: check'], ['hint', 'Only an environment variable or config file: ask the user']]) {
    const group = r.services.filter((x) => x.status === status);
    if (!group.length) continue;
    out.push(`### ${note}`, '');
    for (const x of group) out.push(`- **${x.name}** [${x.id}] - ${x.category}`, `  - usually receives: ${x.usuallyReceives}`, `  - policy: ${x.privacyPolicy}`, `  - found: ${list(x.where)}`, ...(x.note ? [`  - note: ${x.note}`] : []));
    out.push('');
  }
  if (r.otherHosts.length) {
    out.push('### Other addresses contacted: find out who runs each and what is sent', '');
    for (const h of r.otherHosts) out.push(`- ${h.host}: ${list(h.where)}`);
    out.push('');
  }
  out.push('## Personal data fields', '');
  for (const f of r.personalData) out.push(`- ${f.type}: ${list(f.where)}`);
  if (!r.personalData.length) out.push('None recognised in schemas or forms.');
  if (r.permissions.length) { out.push('', '## Device or browser permissions', ''); for (const p of r.permissions) out.push(`- ${p.name}: ${p.where}`); }
  if (r.claims.length) { out.push('', '## Promises in the app itself: check that each is true', ''); for (const c of r.claims) out.push(`- "${c.text}": ${c.where}`); }
  const sig = Object.values(r.signals);
  out.push('', '## Features found', '', ...sig.filter((s) => s.where.length).map((s) => `- ${s.label}: ${list(s.where)}`));
  out.push('', '## Not found (absence of a match, not proof of absence)', '', sig.filter((s) => !s.where.length).map((s) => s.label).join('; '));
  out.push('', '## Existing legal pages', '', r.existingLegalDocs.length ? r.existingLegalDocs.map((d) => `- ${d}`).join('\n') : 'None.');
  if (r.skippedLargeFiles.length) out.push('', `Skipped (over 1 MB): ${list(r.skippedLargeFiles)}`);
  if (r.ignoredFolders.length) out.push('', `Skipped because git ignores them (look if the app needs one): ${list(r.ignoredFolders)}`);
  out.push('', 'These are leads. Open the files before stating any of this in a legal document.');
  return out.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (args.includes('--help')) { console.log('Usage: node scan.mjs [project-folder] [--json]'); process.exit(0); }
  try {
    const result = scan(args.find((a) => !a.startsWith('--')) ?? '.');
    console.log(args.includes('--json') ? JSON.stringify(result, null, 2) : print(result));
  } catch (e) { console.error(e.message); process.exit(2); }
}
