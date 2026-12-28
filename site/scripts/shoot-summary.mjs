// Adds up the slice summaries written by shoot-landing.mjs (summary-<brand>-<slice>.json in a shots directory).
//   node scripts/shoot-summary.mjs <shots dir> [t8n|bolt]
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const [dir, brand = 't8n'] = process.argv.slice(2);
const rows = readdirSync(dir)
  .filter((f) => f.startsWith(`summary-${brand}-`) && f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
let p = 0;
let t = 0;
let s = 0;
for (const r of rows.sort((a, b) => a.slice.localeCompare(b.slice))) {
  p += r.passed;
  t += r.total;
  s += r.seconds;
  console.log(`${r.slice.padEnd(14)} ${String(r.passed).padStart(4)}/${String(r.total).padEnd(4)} ${String(r.seconds).padStart(4)} s${r.failed.length ? '  FAIL: ' + r.failed.slice(0, 3).join(' | ') : ''}`);
}
console.log(`${brand}: ${p}/${t} checks passed in ${rows.length} slices, ${s} s of browser time`);
process.exit(p === t ? 0 : 1);
