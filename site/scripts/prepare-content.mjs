// Copies the guide and the examples from the repository into the site's content folder.
//
// The Markdown files stay the single source of truth: this script runs before every build
// and turns them into Starlight pages. It
// - takes the first "# Title" line as the page title (front matter),
// - drops internal sections ("Notes for the reviewer", "Notes for the product team") and HTML comments,
// - drops the examples' own "Previous / Next" footer (Starlight adds its own),
// - rewrites links between Markdown files into site URLs,
// - copies each folder's img/ next to its pages, so image links keep working,
// - marks wide screenshots (see WIDE below), so phones show them at a readable size.
// Tall captures are framed later, on the rendered page (src/components/captures/), so the Markdown stays plain.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { WIDE } from '../src/data/captures.mjs';

const SITE = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = join(SITE, '..');
const OUT = join(SITE, 'src', 'content', 'docs');
const BASE = (process.env.SITE_BASE ?? '/').replace(/\/$/, '');

/** Repository path of a Markdown file → its URL on the site (without the base). */
function urlFor(repoPath) {
  if (repoPath === 'README.md') return '/';
  if (repoPath === 'examples/README.md') return '/examples/';
  let m = repoPath.match(/^examples\/([^/]+)\/README\.md$/);
  if (m) return `/examples/${m[1]}/`;
  m = repoPath.match(/^guide\/([^/]+)\.md$/);
  if (m) return `/guide/${m[1]}/`;
  return null;
}

// Wide screenshots. The captures are taken at 2x, so a 1600 px capture fitted to a 358 px phone column shows Azure
// DevOps text at about 6 px. Every capture at least WIDE px wide is wrapped in <span class="pt-wide"> with its width
// as --pt-w; on narrow screens src/styles/brand.css shows it at half its pixel width (its real on-screen size) in a
// sideways-scrolling frame, and tap-to-zoom still shows the whole capture. The image itself is never changed.
// WIDE (840) lives in src/data/captures.mjs, shared with the tall-capture frames.

/** Pixel widths of the images in a folder's img/, keyed by their Markdown path ("img/name.png"). */
async function imageWidths(dir) {
  const widths = new Map();
  if (!existsSync(dir)) return widths;
  for (const f of readdirSync(dir)) {
    if (!/\.(png|jpe?g|webp)$/i.test(f)) continue;
    widths.set(`img/${f}`, (await sharp(join(dir, f)).metadata()).width);
  }
  return widths;
}

const INTERNAL = /^#{2,3} Notes for (the reviewer|the product team).*?(?=^---\s*$|(?![\s\S]))/gms;
const PREV_NEXT = /\n---\s*\n+(← Previous:|\[All examples\]).*\n?$/s;

function convert(repoPath, text, sidebar, widths = new Map()) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const h1 = lines.findIndex((l) => l.startsWith('# '));
  const title = h1 >= 0 ? lines[h1].slice(2).trim() : repoPath;
  if (h1 >= 0) lines.splice(h1, 1);
  let body = lines.join('\n');

  body = body.replace(INTERNAL, '').replace(/<!--[\s\S]*?-->/g, '').replace(PREV_NEXT, '\n');

  // [text](some/file.md#part) → [text](/base/url/#part)
  const from = posix.dirname(repoPath);
  body = body.replace(/\]\((?!https?:|mailto:|#)([^)\s]+?\.md)(#[^)\s]*)?\)/g, (all, target, hash = '') => {
    const url = urlFor(posix.normalize(posix.join(from, target)));
    return url ? `](${BASE}${url}${hash})` : all;
  });

  // ![alt](img/wide.png) → <span class="pt-wide" style="--pt-w:1600">![alt](img/wide.png)</span> (inline, so images
  // inside list items keep the list as it is)
  body = body.replace(/!\[[^\n]*?\]\((img\/[^)\s]+)\)/g, (all, src) => {
    const w = widths.get(src);
    return w >= WIDE ? `<span class="pt-wide" style="--pt-w:${w}">${all}</span>` : all;
  });

  const fm = ['---', `title: ${JSON.stringify(title)}`];
  if (sidebar?.hidden) fm.push('sidebar:', '  hidden: true');
  else if (sidebar) fm.push('sidebar:', `  label: ${JSON.stringify(sidebar.label)}`, `  order: ${sidebar.order}`);
  fm.push('---', '');
  return fm.join('\n') + body.replace(/^\n+/, '').replace(/\n{3,}/g, '\n\n');
}

function write(outPath, content) {
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, content);
}

const PUBLIC = join(SITE, 'public');
for (const dir of ['guide', 'examples']) {
  rmSync(join(OUT, dir), { recursive: true, force: true });
  rmSync(join(PUBLIC, dir), { recursive: true, force: true });
}

// Guide: guide/NN-name.md → guide/NN-name.md
const guideFiles = readdirSync(join(REPO, 'guide')).filter((f) => /^\d\d-.*\.md$/.test(f)).sort();
const guideWidths = await imageWidths(join(REPO, 'guide', 'img'));
for (const [i, f] of guideFiles.entries()) {
  const src = readFileSync(join(REPO, 'guide', f), 'utf8');
  const title = src.match(/^# (.*)$/m)?.[1] ?? f;
  write(join(OUT, 'guide', f), convert(`guide/${f}`, src, { label: title, order: i + 1 }, guideWidths));
}
cpSync(join(REPO, 'guide', 'img'), join(OUT, 'guide', 'img'), { recursive: true });

// Examples: examples/README.md → examples/index.md, examples/NN-name/README.md → examples/NN-name/index.md
write(join(OUT, 'examples', 'index.md'), convert('examples/README.md', readFileSync(join(REPO, 'examples', 'README.md'), 'utf8'), { hidden: true }));
const exampleDirs = readdirSync(join(REPO, 'examples'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && /^\d\d-/.test(d.name))
  .map((d) => d.name)
  .sort();
for (const [i, d] of exampleDirs.entries()) {
  const src = readFileSync(join(REPO, 'examples', d, 'README.md'), 'utf8');
  const label = (src.match(/^# (.*)$/m)?.[1] ?? d).replace(/^(\d\d)\. /, '$1 ');
  const img = join(REPO, 'examples', d, 'img');
  write(join(OUT, 'examples', d, 'index.md'), convert(`examples/${d}/README.md`, src, { label, order: i + 1 }, await imageWidths(img)));
  if (existsSync(img)) cpSync(img, join(OUT, 'examples', d, 'img'), { recursive: true });
  // Other files an example links to (for example user-stories.json) are served as they are.
  for (const f of readdirSync(join(REPO, 'examples', d), { withFileTypes: true })) {
    if (f.isFile() && !f.name.endsWith('.md')) cpSync(join(REPO, 'examples', d, f.name), join(PUBLIC, 'examples', d, f.name));
  }
}

console.log(`prepare-content: ${guideFiles.length} guide pages, ${exampleDirs.length} examples → ${relative(REPO, OUT)}`);
