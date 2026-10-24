import { readFileSync } from 'node:fs';
const files = ['src/renderer/lib/i18n/index.svelte.ts', 'src/main/i18n.ts'];
let total = 0;
for (const f of files) {
  const lines = readFileSync(f, 'utf8').split(/\r?\n/).length;
  console.log(`${f}: ${lines} lines`);
  total += lines;
}
console.log(`Total glue lines: ${total} (budget 150)`);
if (total > 150) { console.error('Glue budget exceeded'); process.exit(1); }
