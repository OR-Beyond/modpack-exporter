import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

// Exempt directories (declared once). Dev-only screens exempt per I18N_DEV_ONLY_EXEMPT.
const EXEMPT_DIRS = [
  'src/renderer/lib/components/LogsPage',
  'src/renderer/lib/components/SandboxPanel',
];
// modules that produce shared team artifacts / logs — never UI text
const EXEMPT_FILES = [
  'src/main/discord',
  'src/main/export/changelog.ts',
  'src/main/export/packaging.ts',
  'src/main/logger.ts',
];

function isExempt(p: string): boolean {
  return EXEMPT_DIRS.some(d => p.startsWith(d)) || EXEMPT_FILES.some(f => p.startsWith(f));
}

function walk(d: string, out: string[] = []): string[] {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.svelte')) out.push(p);
  }
  return out;
}

const ALLOWED_ESCAPE_COUNT = 100;
let escapes = 0;
let issues = 0;

for (const f of walk('src/renderer')) {
  if (isExempt(f)) continue;
  const src = readFileSync(f, 'utf8');
  const lines = src.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // escape hatch
    if (/i18n-ignore:/.test(line) || (i > 0 && /i18n-ignore:/.test(lines[i-1]))) {
      if (/i18n-ignore:/.test(line)) escapes++;
      continue;
    }
    // text nodes between tags with letters
    const re = />\s*([A-Za-z][^<{]{2,})\s*</g;
    let m;
    while ((m = re.exec(line)) !== null) {
      const text = m[1].trim();
      if (text && !text.startsWith('{') && !/^[A-Z0-9_./-]+$/.test(text)) {
        console.warn(`WARN ${f}:${i+1}: possible hard-coded text: "${text.slice(0, 60)}"`);
        issues++;
      }
    }
  }
}

console.log(`i18n:lint: ${issues} potential hard-coded string(s). escape-hatches: ${escapes} (allowed ${ALLOWED_ESCAPE_COUNT}).`);
if (issues > 0) process.exit(1);
if (escapes > ALLOWED_ESCAPE_COUNT) {
  console.error(`escape-hatch count ${escapes} exceeds allowed ${ALLOWED_ESCAPE_COUNT}`);
  process.exit(1);
}
console.log('i18n:lint passed.');
