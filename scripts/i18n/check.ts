import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'messages';
if (!existsSync(dir)) { console.error('messages/ directory missing'); process.exit(1); }
const files = readdirSync(dir).filter(f => f.endsWith('.json'));
if (files.length === 0) { console.error('no locale json files'); process.exit(1); }

function load(file: string): any {
  const raw = readFileSync(join(dir, file), 'utf8');
  return JSON.parse(raw);
}

const baseFile = files.includes('en.json') ? 'en.json' : files[0];
const base = load(baseFile);
const baseKeys = Object.keys(base);
const locales = files.map(f => f.replace(/\.json$/, ''));

let errors = 0;
function err(msg: string) { console.error('ERROR:', msg); errors++; }

// valid JSON already (parse threw if invalid)
for (const f of files) {
  try { load(f); } catch (e) { err(`${f}: invalid JSON (${(e as Error).message})`); }
}
if (errors > 0) { process.exit(1); }

// placeholder extraction
const ph = (s: string): string => [...s.matchAll(/\{(\w+)(?:,\s*[^}]*)?\}/g)].map(m => m[1]).sort().join(',');

const parsed = files.map(f => ({ file: f, code: f.replace(/\.json$/, ''), data: load(f) }));

const baseData = parsed.find(p => p.code === 'en')?.data ?? parsed[0].data;
const baseK = Object.keys(baseData);

for (const p of parsed) {
  if (p.code === 'en') continue;
  const keys = Object.keys(p.data);
  for (const k of baseK) {
    if (!(k in p.data)) err(`${p.file}: missing key '${k}'`);
    else if (typeof p.data[k] !== 'string' || p.data[k] === '') err(`${p.file}: empty value for '${k}'`);
  }
  for (const k of keys) {
    if (!(k in baseData)) err(`${p.file}: unknown key '${k}'`);
  }
  for (const k of baseK) {
    if (k in p.data && ph(baseData[k]) !== ph(p.data[k])) {
      err(`${p.file}: placeholder mismatch for '${k}'`);
    }
  }
}

// duplicate keys are impossible in parsed JSON, but check empty in base
for (const k of baseK) {
  if (typeof baseData[k] !== 'string' || baseData[k] === '') err(`en.json: empty value for '${k}'`);
}

// unused keys: static scan of m.<key> and i18n.t('key') / translated('key')
import { readdirSync as rd, readFileSync as rf } from 'node:fs';
function walk(d: string, out: string[] = []): string[] {
  for (const e of rd(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(svelte|ts)$/.test(e.name)) out.push(p);
  }
  return out;
}
const used = new Set<string>();
for (const f of walk('src')) {
  const src = rf(f, 'utf8');
  for (const m of src.matchAll(/\bm\.([a-zA-Z_][a-zA-Z0-9_]*)/g)) used.add(m[1]);
  for (const m of src.matchAll(/(?:i18n|translated)\.t\(\s*['"`]([^'"`]+)['"`]/g)) used.add(m[1]);
}
// dynamic keys under errors_export_ are assumed used
for (const k of baseK) {
  if (k.startsWith('errors_export_')) used.add(k);
}
let unused = 0;
for (const k of baseK) {
  if (!used.has(k)) { console.warn(`WARN: unused key '${k}'`); unused++; }
}
// unused is a warning for now (tightened after full migration)

console.log(`Checked ${parsed.length} locales. Base: en (${baseK.length} keys). Unused: ${unused}.`);
if (errors > 0) { console.error(`\n${errors} error(s) found.`); process.exit(1); }
console.log('i18n:check passed.');
