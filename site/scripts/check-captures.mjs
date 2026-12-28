// Checks the docs image system (T17, S16) on the built pages. Node built-ins only.
//
//   npm run build && npm run check:captures
//   node scripts/check-captures.mjs --dist dist-bolt
//
// Every guide, example, tour and start page (and azure-test-plans) follows the rules of src/data/captures.mjs:
// - every image is an image of the system (`shots`) with an alt text, never a retired chat capture, never left with the
//   image-zoom control, and the file is the size `shots` records (redone from `from`, `scale`, `crop`, `pad`, `mark`);
// - a screen ("window") is landscape (SHOT_RATIO), at least twice the width it is shown at (2 x SHOT_WIDTH) and at most
//   SHOT_MAX_PX wide, the crop scaled down and never up, in a.pt-shot[data-pt-cap] that opens this file in the build;
// - a small action ("action") is not portrait, has its amber outline (`mark`, inside the crop), is exactly 2 px per CSS px
//   of its crop and shows at half its pixels, inside the step it belongs to: a list item, or the numbered step section
//   ("### 2. …") of an example;
// - no image file (the source in the repository and the file the build serves) is larger than SHOT_MAX_BYTES;
// - no compact frame, fade, "Show full capture" or sideways-scrolling .pt-wide box is left on any page, and the viewer
//   dialog is on every page with a screen;
// - two images (or an image and a conversation) always have text between them;
// - every image of `shots` is used on a page;
// - the pages of CONVERSATION_PAGES have their recorded conversations as text, each block word for word as its
//   transcript in src/data/conversations/ at the times it shows (what is left out behind a visible "…"), none left as a
//   plain quote, no image or fade inside, the chat captures the text replaced (`retired`) gone from the page;
// - the examples index shows one card per example, each with its own thumbnail (src/data/examples-index.mjs), all the
//   same size (THUMB), every file in the build;
// - the generated Markdown copies and llms*.txt stay plain (no frame, screen or conversation markup).
// Image files in guide/img and examples/*/img that no page uses are listed as a warning.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONVERSATION_PAGES, RETIRED_EVERYWHERE, SHOT_MAX_BYTES, SHOT_MAX_PX, SHOT_RATIO, SHOT_WIDTH, captureName, shots } from '../src/data/captures.mjs';
import { THUMB, exampleThumbs } from '../src/data/examples-index.mjs';
import { topLevel } from '../src/components/conversation/conversation.mjs';

const argOf = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const SITE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = join(SITE_DIR, '..');
const DIST = join(SITE_DIR, argOf('dist') ?? 'dist');
const SECTIONS = ['guide', 'examples', 'tour', 'start'];
const SINGLE_PAGES = ['azure-test-plans'];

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
const base = (() => {
  const home = join(DIST, 'index.html');
  const href = existsSync(home) ? readFileSync(home, 'utf8').match(/<link rel="icon"[^>]*href="([^"]*)"/)?.[1] : undefined;
  return process.env.SITE_BASE ?? (href ? href.replace(/[^/]*$/, '') : '/');
})();
/** The file in the build a URL of the site leads to, or undefined. */
const built = (url) => {
  const target = url.startsWith(base) ? url.slice(base.length) : '';
  const file = target && join(DIST, target.split(/[?#]/)[0]);
  return file && existsSync(file) ? file : undefined;
};
const content = (html) => {
  const start = html.indexOf('<div class="sl-markdown-content">');
  if (start < 0) return undefined;
  const end = html.indexOf('</main>', start);
  return html.slice(start, end < 0 ? undefined : end);
};

// The image files the Markdown sources point at (guide, examples, tour), by name: their size in bytes is checked too.
const sources = new Map();
const mdFiles = [
  ...readdirSync(join(REPO, 'guide')).filter((f) => f.endsWith('.md')).map((f) => join(REPO, 'guide', f)),
  join(REPO, 'examples', 'README.md'),
  ...readdirSync(join(REPO, 'examples'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => join(REPO, 'examples', d.name, 'README.md')),
  ...readdirSync(join(SITE_DIR, 'src', 'content', 'docs'), { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && e.name.endsWith('.md') && /[\\/](tour|start)$/.test(e.parentPath))
    .map((e) => join(e.parentPath, e.name)),
].filter((f) => existsSync(f));
const referenced = new Set();
for (const f of mdFiles) {
  for (const m of readFileSync(f, 'utf8').matchAll(/!\[[^\n]*?\]\(([^)\s]+\.(?:png|jpe?g|webp))\)/g)) {
    let p = join(dirname(f), m[1]);
    // the tour pages point at the generated copies of guide/img and examples/*/img: use the repository's file
    p = p.replace(join(SITE_DIR, 'src', 'content', 'docs'), REPO);
    referenced.add(p);
    sources.set(captureName(m[1]), p);
  }
}

const decode = (s) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&#x3C;/gi, '<')
    .replace(/&amp;/g, '&');
const plainText = (html) => decode(html.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();

/** The units a reader sees in a rendered message: headings, paragraphs, list items, table rows ("a | b"). */
function renderedUnits(body) {
  const clean = body
    .replace(/<summary>[\s\S]*?<\/summary>/g, '')
    .replace(/<p class="pt-convo-gap">[\s\S]*?<\/p>/g, '')
    .replace(/<br\s*\/?>/g, ' ');
  const units = [];
  for (const m of clean.matchAll(/<p class="ac-[hp]">([\s\S]*?)<\/p>|<li>([\s\S]*?)<\/li>|<tr>([\s\S]*?)<\/tr>/g)) {
    if (m[3] !== undefined) {
      const cells = [...m[3].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((c) => plainText(c[1]));
      if (cells.some(Boolean)) units.push(cells.join(' | '));
    } else units.push(plainText(m[1] ?? m[2]));
  }
  return units;
}

/** The same units from a transcript message (Markdown lines; what was never captured left out). A fenced code block
 *  is one unit, its lines in order (the page writes it as one paragraph of code lines); <br> in a table cell is a space. */
function transcriptUnits(msg) {
  if (msg.text !== undefined) return [msg.text.replace(/\s+/g, ' ').trim()];
  const strip = (s) => s.replace(/<br\s*\/?>/g, ' ').replace(/\*\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
  const units = [];
  let code = null;
  let item = false; // the last unit is a list item: an indented line after it continues it (after a hard break "\")
  for (const line of msg.markdown ?? []) {
    if (/^```/.test(line)) {
      if (code) units.push(strip(code.join(' ')));
      code = code ? null : [];
      item = false;
      continue;
    }
    if (code) {
      code.push(line);
      continue;
    }
    if (!line.trim() || /^---\s*$/.test(line) || /^\|(\s*-+\s*\|)+\s*$/.test(line) || line.includes('{{not captured}}')) {
      item = false;
      continue;
    }
    if (item && /^\s{2,}\S/.test(line)) {
      units[units.length - 1] = `${units[units.length - 1]} ${strip(line)}`;
      continue;
    }
    item = /^[-*]\s+/.test(line);
    if (line.startsWith('|')) units.push(line.split('|').slice(1, -1).map(strip).join(' | '));
    else units.push(strip(line.replace(/^#+\s+/, '').replace(/^[-*]\s+/, '').replace(/\\$/, '')));
  }
  return units;
}

function checkConversation(page, figure, transcript, count) {
  const where = `${page}: recorded session ${count.conversations}`;
  if (!/<figcaption class="pt-convo-label">Recorded session\b/.test(figure)) failures.push(`${where}: no "Recorded session" label`);
  if (/<img\b/.test(figure)) failures.push(`${where}: an image inside a conversation`);
  if (/mask-image|data-fade/.test(figure)) failures.push(`${where}: a fade`);
  if (transcript.sessions) {
    // several recorded sessions on one page: the block's label says which one it is
    const label = plainText(figure.match(/<figcaption class="pt-convo-label">([\s\S]*?)<\/figcaption>/)?.[1] ?? '').replace(/^Recorded session\s*·\s*/, '');
    const session = transcript.sessions.find((s) => s.label === label);
    if (!session) {
      failures.push(`${where}: the label "${label}" names no session of the transcript (${transcript.sessions.map((s) => s.label).join(' / ')})`);
      return;
    }
    transcript = session;
  }
  if (transcript.turns) {
    const turns = [...figure.matchAll(/<div class="pt-turn">([\s\S]*?)<\/div>(?=<div class="pt-turn">|<\/div><\/div><\/div><\/figure>)/g)];
    if (!turns.length) failures.push(`${where}: no turns`);
    for (const [, t] of turns) {
      const n = Number(t.match(/<strong>Turn (\d+)<\/strong>/)?.[1]);
      const want = transcript.turns.find((x) => x.turn === n);
      if (!want) {
        failures.push(`${where}: turn ${n} is not in the transcript`);
        continue;
      }
      const status = plainText(t.match(/<p class="pt-turn-h">[\s\S]*?<span>([\s\S]*?)<\/span>/)?.[1] ?? '');
      if (status !== want.status) failures.push(`${where}: turn ${n} says "${status}", the transcript "${want.status}"`);
      for (const r of t.matchAll(/<p class="pt-turn-row" data-who="(You|Agent)"><strong>\1:<\/strong>([\s\S]*?)<\/p>/g)) {
        count.messages++;
        const got = plainText(r[2]);
        const exp = want[r[1] === 'You' ? 'you' : 'agent'];
        if (got !== exp) failures.push(`${where}: turn ${n}, ${r[1]}: "${got}" is not the transcript's "${exp}"`);
      }
    }
    return;
  }
  const hist = figure.match(/<div class="ac-hist pt-convo-hist">([\s\S]*)<\/div><\/div><\/div><\/figure>$/)?.[1] ?? '';
  const msgs = topLevel(hist).filter((b) => b.startsWith('<div class="ac-msg'));
  if (!msgs.length) failures.push(`${where}: no messages`);
  // rows the chat showed at the same second (three progress rows at 1:20:09 PM) are taken in the transcript's order
  const used = new Set();
  for (const m of msgs) {
    count.messages++;
    const who = m.match(/data-who="([^"]*)"/)?.[1];
    const time = m.match(/data-time="([^"]*)"/)?.[1];
    const progress = /\sdata-progress[\s>]/.test(m.slice(0, m.indexOf('>') + 1));
    const kinds = who === 'You' ? ['user'] : progress ? ['status'] : ['alicia'];
    const want = transcript.messages.find((x) => x.time === time && kinds.includes(x.kind) && !used.has(x));
    const at = `${where}: ${who} at ${time}`;
    if (!want) {
      failures.push(`${at}: no such ${kinds[0]} message in the transcript`);
      continue;
    }
    used.add(want);
    if (!new RegExp(`<div class="ac-who">${time.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} - ${who}</div></div>$`).test(m)) failures.push(`${at}: the time line does not show "${time} - ${who}"`);
    const bodyHtml = m.match(/<div class="ac-body">([\s\S]*)<\/div><div class="ac-who">/)?.[1] ?? '';
    const got = renderedUnits(bodyHtml);
    const exp = transcriptUnits(want);
    if (got.length !== exp.length || got.some((u, i) => u !== exp[i])) {
      const i = got.findIndex((u, k) => u !== exp[k]);
      const k = i < 0 ? Math.min(got.length, exp.length) : i;
      failures.push(`${at}: not the transcript word for word (block ${k + 1}: "${got[k] ?? '(missing)'}" / transcript: "${exp[k] ?? '(nothing more)'}")`);
    }
    // whole messages or blocks: what is left out of the excerpt sits in a <details> with a visible "…"
    for (const d of bodyHtml.matchAll(/<details[^>]*>([\s\S]*?)<\/details>/g)) {
      if (!/^\s*<summary><span class="pt-convo-ell"[^>]*>…<\/span>/.test(d[1])) failures.push(`${at}: a part left out without its "…" marker`);
    }
  }
}


/** Two images (or an image and a conversation) always have text between them. */
function textBetweenMedia(page, content) {
  const media = [...content.matchAll(MEDIA)].filter((m) => !/pt-ex-thumb/.test(content.slice(Math.max(0, m.index - 40), m.index)) && !/pt-capview-img/.test(m[0]));
  for (let i = 1; i < media.length; i++) {
    const a = media[i - 1];
    if (a.index + a[0].length > media[i].index) continue; // nested (the img of a pt-shot)
    const between = plainText(content.slice(a.index + a[0].length, media[i].index).replace(/<button[\s\S]*?<\/button>/g, '').replace(/<starlight-image-zoom-zoomable>|<\/starlight-image-zoom-zoomable>/g, ''));
    if (!between) failures.push(`${page}: two images with no text between them (${captureName(attr(media[i][0].match(IMG)?.[0] ?? '', 'src') ?? '') || 'a conversation'})`);
  }
}


const MEDIA = /<a class="pt-shot"[\s\S]*?<\/a>|<img\b[^>]*class="pt-act"[^>]*>|<figure class="pt-convo[\s\S]*?<\/figure>|<img\b[^>]*>/g;
const stats = { pages: 0, windows: 0, actions: 0, conversations: 0, messages: 0 };
const used = new Set();

const allPages = [...SECTIONS.flatMap((s) => pages(join(DIST, s))), ...SINGLE_PAGES.map((p) => join(DIST, p, 'index.html')).filter(existsSync)];
for (const file of allPages) {
  const page = file.slice(DIST.length + 1).replace(/\/?index\.html$/, '');
  const html = readFileSync(file, 'utf8');
  const body = content(html);
  if (body === undefined) continue;
  stats.pages++;
  if (/Show full capture|data-fade|class="pt-cap[\s"]|class="pt-wide"|\sdata-pt-cap(?=[\s>])(?![^>]*data-pt-shot)/.test(body)) failures.push(`${page}: an old compact frame, fade, "Show full capture" or .pt-wide box`);
  let screens = 0;
  for (const m of body.matchAll(IMG)) {
    const tag = m[0];
    if (/<span class="pt-ex-thumb"[^>]*>$/.test(body.slice(0, m.index))) continue; // the index's cards, checked below
    if (/\sclass="pt-capview-img"/.test(tag)) continue; // the viewer's empty image
    const src = attr(tag, 'src') ?? '';
    const name = captureName(src);
    const w = Number(attr(tag, 'width'));
    const h = Number(attr(tag, 'height'));
    const where = `${page}: ${name} (${w}x${h})`;
    const shot = shots[name];
    if (RETIRED_EVERYWHERE.includes(name) || CONVERSATION_PAGES[page]?.retired.includes(name)) failures.push(`${where}: a chat capture; that conversation is text now, or not shown`);
    if (!shot) {
      failures.push(`${where}: not an image of the system (src/data/captures.mjs shots); a conversation must be text, a screen a landscape window, an action a tight crop`);
      continue;
    }
    used.add(name);
    if (!(attr(tag, 'alt') ?? '').trim()) failures.push(`${where}: no alt text`);
    if (!(w > 0 && h > 0) || h > w) failures.push(`${where}: portrait image`);
    if (w !== shot.size[0] || h !== shot.size[1]) failures.push(`${where}: the file is not the ${shot.size.join('x')} src/data/captures.mjs records`);
    const before = body.slice(0, m.index);
    if (/<starlight-image-zoom-zoomable>\s*$/.test(before)) failures.push(`${where}: still has the image-zoom control`);
    const [cx, cy, cw, ch] = shot.crop;
    const repoFile = sources.get(name);
    if (!repoFile || !existsSync(repoFile)) failures.push(`${where}: no source file found in the Markdown`);
    else if (statSync(repoFile).size > SHOT_MAX_BYTES) failures.push(`${where}: ${repoFile.slice(REPO.length + 1)} is ${statSync(repoFile).size} bytes (> ${SHOT_MAX_BYTES})`);
    if (shot.kind === 'window') {
      stats.windows++;
      screens++;
      const ratio = w / h;
      if (ratio < SHOT_RATIO[0] || ratio > SHOT_RATIO[1]) failures.push(`${where}: ratio ${ratio.toFixed(2)} is not a landscape window (${SHOT_RATIO.join(' to ')})`);
      if (w < 2 * SHOT_WIDTH) failures.push(`${where}: ${w} px is less than twice the ${SHOT_WIDTH} px it is shown at`);
      if (w > SHOT_MAX_PX) failures.push(`${where}: ${w} px is wider than ${SHOT_MAX_PX} px`);
      if (w > cw * shot.scale + 0.5) failures.push(`${where}: upscaled (the crop has ${cw * shot.scale} px)`);
      const cropRatio = cw / (ch + (shot.pad ?? 0));
      if (Math.abs(ratio / cropRatio - 1) > 0.01) failures.push(`${where}: not the crop src/data/captures.mjs records (ratio ${cropRatio.toFixed(3)})`);
      const aOpen = before.lastIndexOf('<a ');
      const link = aOpen > before.lastIndexOf('</a>') ? before.slice(aOpen, before.indexOf('>', aOpen) + 1) : '';
      if (!/\sclass="pt-shot"/.test(link) || !/\sdata-pt-cap[\s=>]/.test(link) || !/\sdata-pt-shot[\s=>]/.test(link)) failures.push(`${where}: not in a.pt-shot[data-pt-cap][data-pt-shot] (a click must open it large)`);
      const href = unescape(attr(link, 'href') ?? '');
      const served = link && built(href);
      if (link && (!served || captureName(href) !== name)) failures.push(`${where}: the link "${href}" does not open this image`);
      else if (served && statSync(served).size > SHOT_MAX_BYTES) failures.push(`${where}: the built file is ${statSync(served).size} bytes (> ${SHOT_MAX_BYTES})`);
    } else if (shot.kind === 'action') {
      stats.actions++;
      if (!/\sclass="pt-act"/.test(tag)) failures.push(`${where}: a small action without class pt-act`);
      const shown = Number(tag.match(/--act-w:(\d+)px/)?.[1]);
      if (shown !== Math.round(w / 2)) failures.push(`${where}: shown at ${shown} px, not at its size on screen (${Math.round(w / 2)} px, half its pixels)`);
      if (w !== cw * 2 || h !== ch * 2) failures.push(`${where}: not its crop at 2 px per CSS px (${cw * 2}x${ch * 2})`);
      const mk = shot.mark;
      if (!mk || mk[0] < cx || mk[1] < cy || mk[0] + mk[2] > cx + cw || mk[1] + mk[3] > cy + ch) failures.push(`${where}: no amber outline inside the crop (mark)`);
      const served = built(src);
      if (!served) failures.push(`${where}: the image "${src}" is not in the build`);
      else if (statSync(served).size > SHOT_MAX_BYTES) failures.push(`${where}: the built file is ${statSync(served).size} bytes (> ${SHOT_MAX_BYTES})`);
      // inside its step: a list item, or the numbered step section of an example ("### 2. …", id "2-…")
      const inItem = /<li>[\s\S]*$/.test(before.slice(before.lastIndexOf('</li>') + 1));
      const h2 = before.lastIndexOf('<h2');
      const h3 = before.lastIndexOf('<h3');
      const inStep = h3 > h2 && /^<h3 id="\d/.test(before.slice(h3));
      if (!inItem && !inStep) failures.push(`${where}: a small action outside the step it belongs to`);
    }
  }
  if (screens && !/<dialog class="pt-capview"/.test(html)) failures.push(`${page}: screens but no viewer dialog`);

  const conf = CONVERSATION_PAGES[page];
  if (conf) {
    const transcript = JSON.parse(readFileSync(join(SITE_DIR, 'src', 'data', 'conversations', conf.transcript), 'utf8'));
    if (transcript.page && transcript.page !== page) failures.push(`${page}: ${conf.transcript} is the transcript of "${transcript.page}"`);
    const figures = [...body.matchAll(/<figure class="pt-convo[\s\S]*?<\/figure>/g)].map((m) => m[0]);
    if (!figures.length) failures.push(`${page}: no recorded-session block (its conversation must be text)`);
    for (const f of figures) {
      stats.conversations++;
      checkConversation(page, f, transcript, stats);
    }
  }
  if (/<blockquote>\s*<p><strong>Recorded session<\/strong>/.test(body)) failures.push(`${page}: a recorded session left as a plain quote`);
  if (!conf && /<figure class="pt-convo/.test(body)) failures.push(`${page}: a recorded session with no transcript in CONVERSATION_PAGES`);
  textBetweenMedia(page, body);
}
for (const page of Object.keys(CONVERSATION_PAGES)) if (!existsSync(join(DIST, page, 'index.html'))) failures.push(`${page}: page not built`);
for (const [name, shot] of Object.entries(shots)) if (!used.has(name) && !used.has(shot.same)) failures.push(`${name}: in src/data/captures.mjs shots, on no page`);

// The examples index: one card per example, each with its own thumbnail, all the same size.
const indexFile = join(DIST, 'examples', 'index.html');
let thumbs = 0;
if (!existsSync(indexFile)) failures.push('examples: index page not built');
else {
  const body = content(readFileSync(indexFile, 'utf8')) ?? '';
  const cards = [...body.matchAll(/<li class="pt-ex[^"]*">[\s\S]*?<\/li>/g)].map((m) => m[0]);
  const dirs = Object.keys(exampleThumbs);
  if (cards.length !== dirs.length) failures.push(`examples: ${cards.length} cards, ${dirs.length} examples in src/data/examples-index.mjs`);
  for (const card of cards) {
    const dir = card.match(/href="[^"]*\/examples\/([^/"]+)\/?"/)?.[1] ?? '?';
    const img = card.match(/<span class="pt-ex-thumb"[^>]*><img\b[^>]*>/)?.[0];
    if (!img) {
      failures.push(`examples: the card of ${dir} has no thumbnail`);
      continue;
    }
    thumbs++;
    const src = attr(img, 'src') ?? '';
    if (Number(attr(img, 'width')) !== THUMB[0] || Number(attr(img, 'height')) !== THUMB[1]) failures.push(`examples: the thumbnail of ${dir} is not ${THUMB.join('x')}`);
    if (attr(img, 'alt') !== '') failures.push(`examples: the thumbnail of ${dir} is not decorative (alt="")`);
    if (captureName(src) !== exampleThumbs[dir]?.img.replace(/\.[a-z]+$/, '')) failures.push(`examples: the card of ${dir} shows ${captureName(src)}, not its own thumbnail`);
    if (!built(src)) failures.push(`examples: the thumbnail of ${dir} "${src}" is not in the build`);
  }
}

// The generated Markdown copies and the llms.txt files stay plain.
const plain = readdirSync(DIST, { withFileTypes: true, recursive: true })
  .filter((e) => e.isFile() && (/\.md$/.test(e.name) || /^llms.*\.txt$/.test(e.name)))
  .map((e) => join(e.parentPath, e.name));
for (const f of plain) {
  const text = readFileSync(f, 'utf8');
  if (/pt-cap|data-pt-cap|Show full capture|pt-wide/.test(text)) failures.push(`${f.slice(DIST.length + 1)}: carries the old frame's markup`);
  if (/pt-convo|data-pt-convo|pt-shot|pt-act|ac-msg|pt-turn/.test(text)) failures.push(`${f.slice(DIST.length + 1)}: carries the conversation or screen markup (T17)`);
}

// Image files that no page uses (they should be deleted).
const unused = [];
for (const dir of [join(REPO, 'guide', 'img'), ...readdirSync(join(REPO, 'examples'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => join(REPO, 'examples', d.name, 'img'))]) {
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (/\.(png|jpe?g|webp)$/i.test(f) && !referenced.has(p) && !/-thumb\.jpg$/.test(f)) unused.push(p.slice(REPO.length + 1));
  }
}
if (unused.length) warnings.push(`${unused.length} image file(s) no page uses: ${unused.join(', ')}`);

for (const w of warnings) console.warn(`check-captures: warning: ${w}`);
if (stats.pages === 0) failures.push(`no guide, example, tour or start pages found in ${DIST}`);
if (failures.length) {
  for (const f of failures) console.error(`check-captures: ${f}`);
  console.error(`check-captures: FAILED, ${failures.length} problem(s) on ${stats.pages} pages`);
  process.exit(1);
}
console.log(
  `check-captures: ok, ${stats.pages} pages: ${stats.windows} landscape screens (${2 * SHOT_WIDTH} to ${SHOT_MAX_PX} px, <= ${SHOT_MAX_BYTES} bytes), ` +
    `${stats.actions} small actions in their steps, no old frame; ${stats.conversations} recorded sessions with ${stats.messages} messages word for word ` +
    `as their transcripts; ${thumbs} example cards with same-size thumbnails; ${plain.length} Markdown/llms files clean`
);
