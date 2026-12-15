import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'messages';
if (!existsSync(dir)) { console.error('messages/ missing'); process.exit(1); }
const files = readdirSync(dir).filter(f => f.endsWith('.json'));
const base = JSON.parse(readFileSync(join(dir, 'en.json'), 'utf8'));
const baseKeys = Object.keys(base);
for (const f of files) {
  const data = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const cov = Math.round((Object.keys(data).length / baseKeys.length) * 100);
  const identical = Object.keys(data).filter(k => data[k] === base[k]).length;
  console.log(`${f.replace('.json','').padEnd(8)} ${Object.keys(data).length}/${baseKeys.length} (${cov}%)  identical-to-en: ${identical}`);
}
