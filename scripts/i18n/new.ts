import { writeFileSync, existsSync, readFileSync } from 'node:fs';
const code = process.argv[2];
if (!code) { console.error('Usage: bun run i18n:new <locale-code>'); process.exit(1); }
// validate BCP 47
let canonical: string;
try {
  const c = (Intl as any).getCanonicalLocales(code);
  if (!c || c.length !== 1) throw new Error('invalid');
  canonical = c[0];
} catch {
  console.error('Invalid locale code:', code);
  process.exit(1);
}
const path = `messages/${canonical}.json`;
if (existsSync(path)) { console.error('Already exists:', path); process.exit(1); }
const base = readFileSync('messages/en.json', 'utf8');
writeFileSync(path, base);
// register in project.inlang/settings.json
const settingsPath = 'project.inlang/settings.json';
const settings = JSON.parse(readFileSync(settingsPath, 'utf8'));
if (!settings.locales.includes(canonical)) settings.locales.push(canonical);
writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n');
console.log('Created', path, 'and registered', canonical);
