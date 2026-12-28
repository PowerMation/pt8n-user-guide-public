// Prints a SHA-256 of every chapter diagram's markup in the built home page (dist/index.html, or --dist <dir>).
// The diagrams are drawn by roughjs at build time with fixed seeds: two builds must print the same hash.
//   npm run build && node scripts/diagram-hash.mjs > /tmp/a && npm run build && node scripts/diagram-hash.mjs | diff /tmp/a -
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = join(dirname(fileURLToPath(import.meta.url)), '..');
const i = process.argv.indexOf('--dist');
const html = readFileSync(join(site, i > 0 ? process.argv[i + 1] : 'dist', 'index.html'), 'utf8');
const svgs = [...html.matchAll(/<svg class="pt-dg-(?:wide|tall)"[\s\S]*?<\/svg>/g)].map((m) => m[0]);
for (const s of svgs) console.log(createHash('sha256').update(s).digest('hex').slice(0, 16), s.match(/aria-labelledby="([^"]+)"/)?.[1], s.match(/class="(pt-dg-\w+)"/)[1], s.length);
console.log('all', createHash('sha256').update(svgs.join('')).digest('hex'));
