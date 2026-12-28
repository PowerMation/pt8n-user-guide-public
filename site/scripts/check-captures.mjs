// Checks the built pages for tall captures (critique S8). Node built-ins only.
//
//   npm run build && npm run check:captures
//   node scripts/check-captures.mjs --dist dist-bolt
//
// On every guide, example, tour and start page, each capture that src/data/captures.mjs calls tall must sit in the
// compact frame (a.pt-cap, from src/components/captures/MarkdownContent.astro) whose link leads to the whole image,
// a file that exists in the build. Tall captures must not keep the image-zoom control (it fits the whole capture to
// the screen, an unreadable strip). The generated Markdown copies and llms*.txt must not carry the frame's markup.
// A tall capture with no start position in src/data/captures.mjs is reported as a warning (it starts at the top).
// T12 (fix 20): wide (2x) captures get the same frame as the tall ones, fitted to the column, with "Show full capture":
// no capture is left in the old sideways-scrolling .pt-wide box.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WIDE, captureName, captureStarts, isTall } from '../src/data/captures.mjs';

const argOf = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const SITE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(SITE_DIR, argOf('dist') ?? 'dist');
const SECTIONS = ['guide', 'examples', 'tour', 'start'];

if (!existsSync(DIST)) {
  console.error(`check-captures: ${DIST} not found; run npm run build first`);
  process.exit(1);
}

/** Every index.html under dir. */
function pages(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && e.name === 'index.html')
    .map((e) => join(e.parentPath, e.name));
}

const IMG = /<img(?:\s+[\w:-]+(?:="[^"]*")?)*\s*\/?>/g;
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const unescape = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

const failures = [];
const warnings = [];
let tall = 0;
let checkedPages = 0;
const base = (() => {
  const home = join(DIST, 'index.html');
  const href = existsSync(home) ? readFileSync(home, 'utf8').match(/<link rel="icon"[^>]*href="([^"]*)"/)?.[1] : undefined;
  return process.env.SITE_BASE ?? (href ? href.replace(/[^/]*$/, '') : '/');
})();

for (const file of SECTIONS.flatMap((s) => pages(join(DIST, s)))) {
  const page = file.slice(DIST.length + 1).replace(/\/?index\.html$/, '');
  const html = readFileSync(file, 'utf8');
  const start = html.indexOf('<div class="sl-markdown-content">');
  if (start < 0) continue;
  checkedPages++;
  const end = html.indexOf('</main>', start);
  const content = html.slice(start, end < 0 ? undefined : end);
  for (const m of content.matchAll(IMG)) {
    const tag = m[0];
    const w = Number(attr(tag, 'width'));
    const h = Number(attr(tag, 'height'));
    const src = attr(tag, 'src') ?? '';
    // the examples index's card thumbnails (a decorative piece of a capture, alt="", src/components/captures/
    // examples-index.ts) are not captures shown in the text
    if (/<span class="pt-ex-thumb"[^>]*>$/.test(content.slice(0, m.index))) continue;
    if (!isTall(w, h) && !(w >= WIDE)) continue;
    tall++;
    const name = captureName(src);
    const where = `${page}: ${name} (${w}x${h})`;
    // the nearest <a ...> opened before the image and not closed in between
    const before = content.slice(0, m.index);
    const aOpen = before.lastIndexOf('<a ');
    const aClose = before.lastIndexOf('</a>');
    const link = aOpen > aClose ? before.slice(aOpen, before.indexOf('>', aOpen) + 1) : '';
    if (!/\sclass="pt-cap[\s"]/.test(link) || !/\sdata-pt-cap[\s=>]/.test(link)) {
      failures.push(`${where}: not in the compact frame (a.pt-cap[data-pt-cap])`);
      continue;
    }
    const href = unescape(attr(link, 'href') ?? '');
    const target = href.startsWith(base) ? href.slice(base.length) : '';
    if (!target || !existsSync(join(DIST, target.split(/[?#]/)[0]))) {
      failures.push(`${where}: the frame's link "${href}" does not lead to a file in the build`);
    } else if (captureName(href) !== name) {
      failures.push(`${where}: the frame's link "${href}" is not this capture`);
    }
    const after = content.slice(m.index + tag.length, content.indexOf('</a>', m.index));
    if (!/Show full capture/.test(after)) failures.push(`${where}: no visible "Show full capture" label`);
    if (/<starlight-image-zoom-zoomable>\s*$/.test(before)) failures.push(`${where}: still has the image-zoom control`);
    if (!captureStarts[name] && isTall(w, h)) warnings.push(`${where}: no start position in src/data/captures.mjs (starts at the top)`);
  }
}

// T12 (fix 20): the old sideways-scrolling box for wide captures is gone from every page.
for (const file of SECTIONS.flatMap((s) => pages(join(DIST, s)))) {
  const html = readFileSync(file, 'utf8');
  const n = (html.match(/class="pt-wide"/g) ?? []).length;
  if (n) failures.push(`${file.slice(DIST.length + 1)}: ${n} capture(s) still in the sideways-scrolling .pt-wide box`);
}

// The generated Markdown copies and the llms.txt files stay plain.
const plain = readdirSync(DIST, { withFileTypes: true, recursive: true })
  .filter((e) => e.isFile() && (/\.md$/.test(e.name) || /^llms.*\.txt$/.test(e.name)))
  .map((e) => join(e.parentPath, e.name));
for (const f of plain) {
  const text = readFileSync(f, 'utf8');
  if (/pt-cap|data-pt-cap|Show full capture/.test(text)) failures.push(`${f.slice(DIST.length + 1)}: carries the compact frame's markup`);
}

for (const w of warnings) console.warn(`check-captures: warning: ${w}`);
if (checkedPages === 0) failures.push(`no guide, example, tour or start pages found in ${DIST}`);
if (failures.length) {
  for (const f of failures) console.error(`check-captures: ${f}`);
  console.error(`check-captures: FAILED, ${failures.length} problem(s); ${tall} tall or wide captures on ${checkedPages} pages`);
  process.exit(1);
}
console.log(`check-captures: ok, ${tall} tall or wide captures framed with a link to the full image on ${checkedPages} pages; ${plain.length} Markdown/llms files clean`);
