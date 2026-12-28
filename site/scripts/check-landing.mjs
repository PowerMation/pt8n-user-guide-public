// Structural checks for the built home page (dist/index.html). Node built-ins only.
//
//   npm run build && npm run check:landing
//   npm run build:bolt && npm run check:landing:bolt     (= --dist dist-bolt --brand bolt)
//
// Options: --dist <dir> (relative to site/, default dist; or env LANDING_DIST) and --brand t8n|bolt (default t8n;
// or env PT_BRAND). A bolt build must carry data-brand="bolt" on <html>, must not preload Anton, and its CSS must
// redefine every --pt-* token of the default identity without the t8n colours.
//
// Works for both bases (/pt8n-user-guide-public/ locally, / in production): the base is read from the
// built page itself (the favicon link), or from SITE_BASE when set.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const argOf = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const SITE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(SITE_DIR, argOf('dist') ?? process.env.LANDING_DIST ?? 'dist');
const BRAND = argOf('brand') ?? (process.env.PT_BRAND === 'bolt' ? 'bolt' : 't8n');
if (!['t8n', 'bolt'].includes(BRAND)) {
  console.error(`check-landing: unknown brand "${BRAND}" (t8n or bolt)`);
  process.exit(1);
}
// The t8n colours that must not leak into the bolt identity's token blocks.
const T8N_COLOURS = ['#52164b', '#f2a03d', '#f6f3ec'];
const HOME = join(DIST, 'index.html');


// v12 (brief landing-brief-v12.md): sell first, depth on demand. The headings are the original (main), verbatim, except
// "Test cases from a user story" (his "…, in minutes": no speed claims). How it works, Learn by example and Questions
// are closed disclosures now (summaries, not headings).
const HEADINGS = [
  'Your AI tester, inside Azure DevOps',
  'Test cases from a user story',
  'Watch an AI agent run your test',
  'Steer an agent, then save it as a test case',
  '“Which tests should we run for this change?”',
  'From test plan to Playwright project',
  'Test management in Azure DevOps',
  'See it in action',
  'Start here',
  'Try PT8N free for 30 days',
];
// v12: the six topics (they open in the explorer), then the films and Start here
const TOPICS = ['alicia', 'runs', 'sessions', 'knowledge', 'playwright', 'azure'];
// v12 review: the top bar names the page's blocks (the six topics are the explorer's own navigation)
const WAYFINDER = ['explore', 'watch', 'start'];
const WAYFINDER_LABELS = ['What it does', 'See it in action', 'Start here'];
// Copy that overstated the guide in v1; it must not come back on the home page or the demo page.
// v11: "in minutes" (speed claim) and "Nothing is saved until you say so" (owner: scoped to test cases) join them.
const BANNED_COPY = ['turns them into code', 'runs itself', 'nothing new to learn', 'about two minutes', 'in minutes', 'Nothing is saved until you say so'];
const PRICE = '$45 per user per month';
// Anton is for three headings only: the H1, the Knowledge quotation and the closing heading.
const DISPLAY_CLASS = 'pt-display';
// Banned leftovers of the old blue/cyan look. Compared without whitespace, because the build minifies CSS.
// The build also rewrites hsl() to hex, so the compiled form of the old glow is banned too.
const BANNED_CSS = [
  'linear-gradient(90deg, var(--pt-primary), var(--pt-cyan)',
  '0 0 40px hsl(230',
  '0 0 40px #304fe8',
];

const failures = [];
const fail = (msg) => failures.push(msg);

if (!existsSync(HOME)) {
  console.error(`check-landing: ${HOME} not found. Run "npm run build" first.`);
  process.exit(1);
}
const html = readFileSync(HOME, 'utf8');

// --- base path -----------------------------------------------------------------------------------
let base = process.env.SITE_BASE;
if (base === undefined) {
  const fav = html.match(/<link[^>]+rel="(?:shortcut )?icon"[^>]*href="([^"]+?)favicon\.[a-z]+"/i);
  base = fav ? fav[1] : '/';
}
base = '/' + base.replace(/^\/+|\/+$/g, '');
if (base !== '/') base += '/';

// --- helpers -------------------------------------------------------------------------------------
const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
const text = (s) => decode(s.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? decode(m[2] ?? m[3] ?? m[4] ?? '') : undefined;
};
const hasAttr = (tag, name) => new RegExp(`\\s${name}(\\s*=|[\\s/>])`, 'i').test(tag);
// Visible markup only: scripts, styles and template literals in them are not part of the page.
const body = html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '');

// --- 1. exactly one <h1> -------------------------------------------------------------------------
const h1s = body.match(/<h1[\s>]/gi) ?? [];
if (h1s.length !== 1) fail(`expected exactly one <h1> on the home page, found ${h1s.length}`);

// --- 2. wayfinder anchors ------------------------------------------------------------------------
const ids = new Set([...body.matchAll(/\sid\s*=\s*"([^"]+)"/gi)].map((m) => m[1]));
for (const id of WAYFINDER) {
  if (!new RegExp(`href="#${id}"`).test(body)) fail(`wayfinder link href="#${id}" is missing`);
  if (!ids.has(id)) fail(`anchor #${id} has no element with id="${id}"`);
}
{
  const wf = body.match(/<nav\b[^>]*\bdata-pt-wayfinder\b[\s\S]*?<\/nav>/i)?.[0] ?? '';
  const items = [...wf.matchAll(/<li\b[\s\S]*?<a\b[^>]*href="#([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)].map((m) => [m[1], text(m[2].replace(/<span\b[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/span>/gi, ''))]);
  if (JSON.stringify(items.map((i) => i[0])) !== JSON.stringify(WAYFINDER)) fail(`top bar: its links are not ${WAYFINDER.join(', ')} (${items.map((i) => i[0]).join(', ')})`);
  if (JSON.stringify(items.map((i) => i[1])) !== JSON.stringify(WAYFINDER_LABELS)) fail(`top bar: its labels are not ${JSON.stringify(WAYFINDER_LABELS)} (${JSON.stringify(items.map((i) => i[1]))})`);
  if (!/<a\b[^>]*>\s*Get it\s*<\/a>/i.test(wf)) fail('top bar: no "Get it" link');
}

// --- 3. internal href/src/poster/srcset resolve to files in dist -----------------------------------
const homeUrl = new URL(base, 'http://local');
const resolveToFile = (ref) => {
  const url = new URL(ref, homeUrl);
  if (url.origin !== homeUrl.origin) return { skip: true };
  let path = decodeURIComponent(url.pathname);
  if (!path.startsWith(base) && path + '/' !== base) return { error: `outside the base path ${base}` };
  path = path.slice(base.length - 1); // keep the leading slash
  let file = join(DIST, path);
  if (path.endsWith('/')) file = join(file, 'index.html');
  if (existsSync(file) && statSync(file).isFile()) return { ok: true };
  if (!path.endsWith('/') && existsSync(join(file, 'index.html'))) return { ok: true };
  return { error: `no file dist${path}${path.endsWith('/') ? 'index.html' : ''}` };
};
const refs = [];
for (const m of body.matchAll(/<[a-z][a-z0-9-]*\b[^>]*>/gi)) {
  const tag = m[0];
  for (const name of ['href', 'src', 'poster']) {
    const v = attr(tag, name);
    if (v !== undefined) refs.push(v);
  }
  const srcset = attr(tag, 'srcset');
  if (srcset) for (const part of srcset.split(',')) refs.push(part.trim().split(/\s+/)[0]);
}
for (const ref of new Set(refs)) {
  if (!ref || ref.startsWith('#') || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(ref)) continue;
  const r = resolveToFile(ref);
  if (r.error) fail(`internal link or asset "${ref}" does not resolve: ${r.error}`);
}

// --- 4. images and videos: alt and dimensions ----------------------------------------------------
const sized = (tag) =>
  (hasAttr(tag, 'width') && hasAttr(tag, 'height')) || /aspect-ratio\s*:/i.test(attr(tag, 'style') ?? '');
for (const m of body.matchAll(/<img\b[^>]*>/gi)) {
  const tag = m[0];
  const name = attr(tag, 'src') ?? tag.slice(0, 80);
  if (!hasAttr(tag, 'alt')) fail(`<img> without alt: ${name}`);
  if (!sized(tag)) fail(`<img> without width+height or aspect-ratio: ${name}`);
}
for (const m of body.matchAll(/<video\b[^>]*>/gi)) {
  const tag = m[0];
  if (!sized(tag)) fail(`<video> without width+height or aspect-ratio: ${attr(tag, 'src') ?? attr(tag, 'poster') ?? tag.slice(0, 80)}`);
}

// --- 5. verbatim headings, each topic heading exactly once ---------------------------------------
const headings = [...body.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => text(m[2]));
for (const h of HEADINGS) {
  const n = headings.filter((x) => x === h).length;
  if (n !== 1) fail(`heading "${h}" appears ${n} times (expected exactly once, verbatim)`);
}
{
  // no heading of the landing (h1–h3) is repeated: each topic is told once
  const seen = new Map();
  for (const h of headings) seen.set(h, (seen.get(h) ?? 0) + 1);
  const dup = [...seen].filter(([, n]) => n > 1).map(([h]) => h);
  if (dup.length) fail(`headings repeated on the home page: ${dup.map((d) => `"${d}"`).join(', ')}`);
}

// --- 6. banned CSS in the build ------------------------------------------------------------------
const cssFiles = [];
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.css')) cssFiles.push(p);
  }
};
walk(DIST);
const squash = (s) => s.replace(/\s+/g, '').toLowerCase();
const cssSources = cssFiles.map((f) => [f.slice(DIST.length + 1), readFileSync(f, 'utf8')]);
for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) cssSources.push(['index.html <style>', m[1]]);
for (const needle of BANNED_CSS) {
  for (const [name, css] of cssSources) {
    if (squash(css).includes(squash(needle))) fail(`banned CSS "${needle}" found in ${name}`);
  }
}

// --- 7. motion: no autoplay attribute and no auto-advance timer. A video may be started by script only if it is
//        muted, marked data-pt-auto, and has a visible pause/play toggle (aria-controls); the script skips it under
//        reduced motion (checked in the browser by shoot-landing.mjs). ------------------------------------------
// The home page HTML, its inline scripts and the scripts it loads must not start media or advance by themselves.
const linkedJs = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)]
  .map((m) => m[1])
  .filter((src) => !/^(?:[a-z]+:)?\/\//i.test(src))
  .map((src) => join(DIST, decodeURIComponent(new URL(src, homeUrl).pathname).slice(base.length - 1)))
  .filter((f) => existsSync(f));
const jsSources = [['index.html', html], ...linkedJs.map((f) => [f.slice(DIST.length + 1), readFileSync(f, 'utf8')])];
if (/<(?:video|audio)\b[^>]*\sautoplay\b/i.test(body)) fail('a <video> or <audio> on the home page has autoplay');
for (const [name, src] of jsSources) {
  for (const [what, re] of [
    ['autoplay', /\.autoplay\s*=|\bautoplay\s*:\s*!?0|setAttribute\(\s*["']autoplay/],
    ['setInterval', /\bsetInterval\s*\(/],
    ['an auto-advance timer (dataset.auto / pt-fill)', /dataset\.auto\b|\bpt-fill\b|data-auto\b/],
  ]) {
    if (re.test(src)) fail(`home page script ${name} contains ${what}`);
  }
}

// --- 7b. every <video>: muted, playsinline, poster, width and height; auto-started ones have a toggle --------
{
  const videos = [...body.matchAll(/<video\b[^>]*>/gi)].map((m) => m[0]);
  for (const v of videos) {
    const name = attr(v, 'id') ?? attr(v, 'poster') ?? v.slice(0, 60);
    for (const a of ['muted', 'playsinline', 'poster', 'width', 'height'])
      if (!hasAttr(v, a)) fail(`<video> ${name} has no ${a}`);
    if (hasAttr(v, 'data-pt-auto')) {
      const id = attr(v, 'id');
      const toggles = [...body.matchAll(/<button\b[^>]*\bdata-pt-toggle\b[^>]*>/gi)].map((m) => (attr(m[0], 'aria-controls') ?? '').split(/\s+/));
      if (!id || !toggles.some((ids) => ids.includes(id)))
        fail(`auto-started <video> ${name} has no pause/play toggle (button[data-pt-toggle][aria-controls="${id ?? '?'}"])`);
    }
  }
  // v14 (T11, artboard 04; was v13 F4 "the hero is a real still"): the hero is the stage: the Alicia panel (data-ac),
  // no <video>; its flat mark is an <img> with an empty alt and its size, inside a decorative (aria-hidden) box
  const heroHtml = body.match(/<section\b[^>]*class="[^"]*pt-hero[\s\S]*?<\/section>/i)?.[0] ?? '';
  if (/<video\b/i.test(heroHtml)) fail('hero: a <video> (v14: the hero is the Alicia panel)');
  if (!/<div\b[^>]*\bdata-ac\b/.test(heroHtml)) fail('hero: the Alicia panel (data-ac) is not in the hero');
  const heroMark = heroHtml.match(/<div\b[^>]*\bdata-pt-logo3d\b[^>]*>\s*<img\b[^>]*>/i)?.[0];
  if (!heroMark) fail('hero: no flat mark <img> in the 3D mark box');
  else {
    const img = heroMark.match(/<img\b[^>]*>/i)[0];
    if (attr(img, 'alt') !== '') fail('hero mark: the flat mark is decorative, alt=""');
    for (const a of ['width', 'height']) if (!(Number(attr(img, a)) > 0)) fail(`hero mark: no ${a}`);
  }
}

// --- 7c. no old 800px guide/example screenshots and no old clips on the home page, except the listed ones -----
{
  const docsDir = join(SITE_DIR, 'src', 'content', 'docs');
  const oldShots = new Set();
  const collect = (dir) => {
    if (!existsSync(dir)) return;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) collect(p);
      else if (/\.(png|jpe?g|webp)$/i.test(e.name) && /[\\/]img[\\/]/.test(p)) oldShots.add(e.name.replace(/\.[^.]+$/, ''));
    }
  };
  collect(join(docsDir, 'examples'));
  collect(join(docsDir, 'guide'));
  // Allowed: the interactive demo's six screens (its content), listed by name.
  // v11: and the supervised session's turn 2 (10c), recaptured at 2x in T18 (L67), the sharp still of chapter #sessions
  // (copied to src/assets/landing/still-session-turn2.jpg; the build names it after the identical example image)
  const ALLOWED_OLD = new Set(['03a-scope-analysis', '03b-drafts', '03c-draft-updated', '03d-test-2-guessed-links', '03e-created-and-linked', '03f-suite-with-test-cases', '10c-turn2-answer']);
  const used = new Set();
  for (const r of refs) {
    const base = r.split('/').pop().split('?')[0].replace(/\.[A-Za-z0-9_-]{8}(_[A-Za-z0-9]+)?\.[a-z0-9]+$/i, '').replace(/\.[a-z0-9]+$/i, '');
    if (oldShots.has(base) && !ALLOWED_OLD.has(base)) used.add(base);
    if (/\/videos\/\d\d-[^/]+\.(?:jpg|mp4)$/i.test(r) || /\/videos\/hero\.(?:jpg|mp4)$/i.test(r)) used.add(r);
    if (/^\d\d-[a-z0-9-]+-(thumb|landing)$/i.test(base)) used.add(`${base} (old clip still)`);
  }
  if (used.size) fail(`old guide/example screenshots or old clips on the home page: ${[...used].join(', ')}`);
}

// --- 8. overstated copy absent from the home and demo pages --------------------------------------------
for (const [label, file] of [
  ['home page', HOME],
  ['demo page', join(DIST, 'demo', 'index.html')],
]) {
  if (!existsSync(file)) {
    fail(`${label}: ${file} not found`);
    continue;
  }
  const pageText = text(readFileSync(file, 'utf8').replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, ''));
  for (const phrase of BANNED_COPY) if (pageText.includes(phrase)) fail(`${label} still says "${phrase}"`);
}

// --- 9. the price is visible without opening a <details> -------------------------------------------
const outsideDetails = text(body.replace(/<details\b[\s\S]*?<\/details>/gi, ''));
if (!outsideDetails.includes(PRICE)) fail(`price "${PRICE}" is not on the home page outside a <details>`);

// --- 10. poster type only where brief v5 allows it: every .pt-display element is one of the poster roles, and
//         the outline style (.pt-outline) appears only in the Try Alicia line ------------------------------------
const POSTER_ROLES = ['pt-hero-title', 'pt-ch-line', 'pt-strip-title', 'pt-close-title'];
const displayEls = [...body.matchAll(/<([a-z][a-z0-9]*)\b[^>]*\sclass\s*=\s*"([^"]*)"[^>]*>/gi)].filter((m) =>
  m[2].split(/\s+/).includes(DISPLAY_CLASS)
);
const DISPLAY_EXPECTED = displayEls.length;
for (const m of displayEls) {
  const cls = m[2].split(/\s+/);
  if (!POSTER_ROLES.some((r) => cls.includes(r))) fail(`.${DISPLAY_CLASS} on a <${m[1]} class="${m[2]}"> that is not a poster role (${POSTER_ROLES.join(', ')})`);
}
const outlineEls = [...body.matchAll(/<[a-z][a-z0-9]*\b[^>]*\sclass\s*=\s*"([^"]*\bpt-outline\b[^"]*)"/gi)];
const demoHtml = body.match(/<section\b[^>]*id="demo"[\s\S]*?<\/section>/i)?.[0] ?? '';
const outlineInDemo = (demoHtml.match(/\bpt-outline\b/g) ?? []).length;
if (outlineEls.length !== outlineInDemo) fail('the outline poster style (.pt-outline) is used outside the Try Alicia line');
const h1Tag = body.match(/<h1\b[^>]*>/i)?.[0] ?? '';
if (!(attr(h1Tag, 'class') ?? '').split(/\s+/).includes(DISPLAY_CLASS)) fail(`the <h1> does not have the .${DISPLAY_CLASS} class`);
for (const quote of ['“Which tests should we run for this change?”', 'Try PT8N free for 30 days']) {
  const hit = displayEls.some((m) => {
    const after = body.slice(m.index);
    const close = after.search(new RegExp(`</${m[1]}>`, 'i'));
    return text(after.slice(0, close)) === quote;
  });
  if (!hit) fail(`heading "${quote}" is not one of the .${DISPLAY_CLASS} headings`);
}

// --- 10b. v11: no scroll film (owner): none of its markup, scripts or styles ------
{
  const FILM = [/\bdata-pt-film(?![\w-])/, /\bpt-film(?:-(?:stage|rail|head|section))?(?![\w-])/, /\bpt-scenes?\b/, /\bid="how-(?:plan|write|run|steer|export)"/, /\bdata-pt-scene-end\b/, /\bpt-scene-(?:line|text|frame|media|copy|chip)\b/];
  for (const re of FILM) if (re.test(body)) fail(`the scroll film's markup is still on the page (${re})`);
  for (const [name, src] of jsSources) if (/pt-film-stage|data-pt-film(?![\w-])|pt-scene-frame/.test(src)) fail(`home page script ${name} still carries the scroll film`);
  for (const [name, css] of cssSources) if (/\.pt-film-(?:stage|rail)|\.pt-scene-frame/.test(css)) fail(`stylesheet ${name} still carries the scroll film's styles`);
  // the stand-alone install section and the second Knowledge case are gone
  if (/<section\b[^>]*\bid="install"/.test(body)) fail('the stand-alone install section (#install) is still there');
  if (/The release is tomorrow\./.test(text(body))) fail('the second Knowledge case ("The release is tomorrow.") is still there');
}

// --- 10c. annotations are decorative (aria-hidden) and never the only carrier of a fact ----------------------
for (const m of body.matchAll(/<[a-z][a-z0-9]*\b[^>]*\sclass\s*=\s*"(?:[^"]*\s)?pt-note(?:\s[^"]*)?"[^>]*>/gi)) {
  if (attr(m[0], 'aria-hidden') !== 'true') fail(`an annotation (.pt-note) is not aria-hidden: ${m[0].slice(0, 80)}`);
}

// --- 10d. three.js is only imported dynamically: no <script src> or modulepreload of its chunk in the HTML ----
for (const m of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"[^>]*>/gi)) {
  const f = m[1].split('/').pop();
  if (/^(three|logo3d|Logo3D|mount)[.-]/i.test(f) || /three\.module/i.test(f)) fail(`the HTML references the three.js/3D chunk ${m[1]}`);
}

// --- 11. the home page's Markdown export carries real text, not a bare <Landing /> ----------------------
const mdFile = join(DIST, 'index.md');
if (!existsSync(mdFile)) fail('dist/index.md (the Markdown export of the home page) is missing');
else {
  const md = readFileSync(mdFile, 'utf8');
  const prose = md.replace(/<\/?[A-Za-z][^>]*>/g, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '').trim();
  if (prose.length < 800) fail(`dist/index.md has only ${prose.length} characters of text (a bare component?)`);
  if (/\{\/\*/.test(md)) fail('dist/index.md contains an MDX comment');
  if (!md.includes(PRICE)) fail(`dist/index.md does not state the price "${PRICE}"`);
}

// --- 11b. the landing footer is a real contentinfo landmark: a <footer> after </main>, not inside it ----------
{
  const mainEnd = body.search(/<\/main>/i);
  const footerAt = body.search(/<footer\b[^>]*class="[^"]*pt-site-footer/i);
  if (footerAt < 0) fail('the landing footer (.pt-site-footer) is missing');
  else if (mainEnd < 0 || footerAt < mainEnd) fail('the landing footer is inside <main>; it must follow it (contentinfo)');
}

// --- 12. identity switch: data-brand on <html>, Anton only in t8n, a complete bolt token set -------------
const htmlTag = html.match(/<html\b[^>]*>/i)?.[0] ?? '';
const htmlBrand = attr(htmlTag, 'data-brand');
// v14: the display face is Figtree (was Anton): preloaded on the home page in the default identity only
const antonPreload = [...html.matchAll(/<link\b[^>]*>/gi)].some(
  (m) => /rel="?preload/i.test(m[0]) && /figtree/i.test(attr(m[0], 'href') ?? '')
);
if ([...html.matchAll(/<link\b[^>]*>/gi)].some((m) => /anton/i.test(attr(m[0], 'href') ?? ''))) fail('the home page still links an Anton font file');
// top-level rules of the built CSS, keyed by selector: the :root token blocks of brand.css are not nested
const tokenBlocks = new Map();
for (const [, css] of cssSources) {
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const sel of m[1].split(',').map((x) => x.trim().replace(/["']/g, '').replace(/\s+/g, ''))) {
      if (!/^:root(\[[^\]]+\])*$/.test(sel)) continue;
      const decls = [...m[2].matchAll(/(--pt-[a-z0-9-]+)\s*:([^;]*)/gi)];
      if (!decls.length) continue;
      const block = tokenBlocks.get(sel) ?? new Map();
      for (const d of decls) block.set(d[1], d[2].trim());
      tokenBlocks.set(sel, block);
    }
  }
}
const namesOf = (...sels) => new Set(sels.flatMap((s) => [...(tokenBlocks.get(s)?.keys() ?? [])]));
const defaultNames = namesOf(':root', ':root[data-theme=light]');
const boltSels = [':root[data-brand=bolt]', ':root[data-brand=bolt][data-theme=light]'];
const boltNames = namesOf(...boltSels);
if (!defaultNames.size) fail('no --pt-* token block for the default identity (:root) found in the built CSS');
if (BRAND === 't8n') {
  if (htmlBrand !== undefined) fail(`default (t8n) build: <html> has data-brand="${htmlBrand}"; it must have none`);
  if (!antonPreload) fail('default (t8n) build: the home page does not preload the Figtree woff2');
} else {
  if (htmlBrand !== 'bolt') fail(`bolt build: <html> has ${htmlBrand === undefined ? 'no data-brand' : `data-brand="${htmlBrand}"`}; expected data-brand="bolt"`);
  if (antonPreload) fail('bolt build: the home page preloads the Figtree file (bolt sets its display type in Inter)');
  if (!boltNames.size) fail('bolt build: the built CSS has no :root[data-brand="bolt"] token block');
  const missing = [...defaultNames].filter((n) => !boltNames.has(n));
  if (missing.length) fail(`bolt build: tokens defined by the default but not under [data-brand="bolt"]: ${missing.join(', ')}`);
  for (const sel of boltSels) {
    for (const [name, value] of tokenBlocks.get(sel) ?? []) {
      const v = value.toLowerCase();
      for (const c of T8N_COLOURS) if (v.includes(c)) fail(`bolt build: ${sel} sets ${name} to a t8n colour (${c})`);
      if (name === '--pt-font-display' && /anton/.test(v)) fail(`bolt build: ${sel} sets --pt-font-display to Anton`);
    }
  }
  const boltFont = tokenBlocks.get(':root[data-brand=bolt]')?.get('--pt-font-display');
  if (!boltFont || /anton/i.test(boltFont)) fail('bolt build: --pt-font-display is not redefined without Anton');
}

// --- 12. Try Alicia (v7): a simulated chat in the product's UI, not the old six-step screenshot walkthrough ------
{
  // v14: the chat is the hero (artboard 04, S9); the walkthrough link stays in #alicia's detail
  const demo = body.match(/<section\b[^>]*class="[^"]*pt-hero[\s\S]*?<\/section>/i)?.[0] ?? '';
  const aliciaSec = body.match(/<section\b[^>]*id="alicia"[\s\S]*?<\/section>/i)?.[0] ?? '';
  const STARTERS = [
    'Write test cases for user story #1048',
    'Which tests should we run for the checkout change?',
    'Are there duplicates in this suite?',
    'Export this suite to Playwright',
  ];
  const HONEST = "A scripted demo with sample data. Alicia's real answers depend on your project.";
  if (!/<div\b[^>]*\bdata-ac\b/.test(demo)) fail('#alicia: the Alicia chat (data-ac) is missing');
  const logTag = demo.match(/<[a-z]+\b[^>]*\brole="log"[^>]*>/i)?.[0] ?? '';
  if (!logTag || attr(logTag, 'aria-live') !== 'polite') fail('#alicia: the conversation is not a role="log" with aria-live="polite"');
  // v8: the suggested messages live INSIDE the input box (the element that holds the textarea), as a named region
  const inputHtml = demo.match(/<div class="ac-input"[\s\S]*?<\/textarea>[\s\S]*?<\/div>\s*<\/div>/i)?.[0] ?? '';
  const inInput = [...inputHtml.matchAll(/<button\b[^>]*\bdata-ac-ask="[^"]+"[^>]*>([\s\S]*?)<\/button>/gi)].map((m) => text(m[1]));
  if (inInput.length !== STARTERS.length) fail(`#alicia: the ${STARTERS.length} starter chips are not inside the chat's input box (found ${inInput.length} there)`);
  const region = inputHtml.match(/<[a-z]+\b[^>]*\baria-label="Suggested messages"[^>]*>/i)?.[0];
  if (!region) fail('#alicia: the suggestions are not a region named "Suggested messages" inside the input box');
  if (/Pick a message to send/.test(text(demo))) fail('#alicia: the old "Pick a message to send" line under the window is still there');
  if (/class="ac-dock"/.test(demo)) fail('#alicia: the old row of chips under the window is still there');
  // v14 (was: Start over inside the window): one Pause / Play / Replay control in the panel's tab strip, a real button,
  // hidden until the script shows it (without JavaScript nothing plays)
  const playTag = demo.match(/<div class="ac-tabs">[\s\S]*?(<button\b[^>]*\bdata-ac-play\b[^>]*>)/i)?.[1];
  if (!playTag) fail('hero chat: no Pause / Replay control (button[data-ac-play]) in the tab strip');
  else if (!hasAttr(playTag, 'hidden') || attr(playTag, 'type') !== 'button') fail('hero chat: the Pause / Replay control is not a hidden <button type="button"> in the HTML');
  // the real panel's structure (S9): tabs with their icons and the selected tab, the dotted status cards, the
  // signature line, the input bar's new-chat icon, "Low", the clip and the send icon
  for (const [what, re] of [
    ['the two tabs with icons', /class="ac-tab"[\s\S]*?<svg[\s\S]*?Plan suites[\s\S]*?class="ac-tab is-sel"[\s\S]*?<svg[\s\S]*?Alicia/],
    ['a status card', /class="ac-msg ac-msg--tool"/],
    ['an Alicia card', /class="ac-msg ac-msg--alicia"/],
    ['a visitor card', /class="ac-msg ac-msg--user"/],
    ['the signature line', /class="ac-who"/],
    ['the "Low" selector', /class="ac-effort"><span>Low<\/span>/],
    ['the send icon', /data-ac-send-icon/],
  ]) if (!re.test(demo)) fail(`hero chat: the real panel's ${what} is missing`);
  if (/ac-bubble|pt-bubble/.test(demo)) fail('hero chat: brand bubbles (S9: the real panel, not bubbles)');
  const chipText = [...demo.matchAll(/<button\b[^>]*\bdata-ac-ask="[^"]+"[^>]*>([\s\S]*?)<\/button>/gi)].map((m) => text(m[1]));
  if (JSON.stringify(chipText) !== JSON.stringify(STARTERS)) fail(`#alicia: the starter chips are not the four buttons ${JSON.stringify(STARTERS)} (found ${JSON.stringify(chipText)})`);
  if (!text(demo).replace(/’/g, "'").includes(HONEST)) fail(`#alicia: the honesty line "${HONEST}" is missing`);
  const ta = demo.match(/<textarea\b[^>]*>/i)?.[0] ?? '';
  if (!ta || !/\sreadonly\b/i.test(ta)) fail('#alicia: the chat input is not a read-only textarea');
  // without JavaScript: branch 1 written out in full, and the way to the step-by-step demo
  const fixed = demo.match(/<div\b[^>]*\bdata-ac-static\b[^>]*>([\s\S]*?)<\/div>\s*<\/div>\s*<div class="ac-input"/i)?.[1] ?? '';
  const fixedText = text(fixed);
  for (const line of ['Write test cases for user story #1048', 'Yes, draft them', 'Leave test 3 out', 'Create them and link them to the story', 'Created 3 test cases in Checkout and linked them to #1048']) {
    if (!fixedText.includes(line)) fail(`#alicia: the no-JS conversation does not contain "${line}"`);
  }
  const noscript = demo.match(/<noscript>([\s\S]*?)<\/noscript>/i)?.[1] ?? '';
  const nsLink = [...noscript.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)].find((m) => text(m[2]) === 'Open the step-by-step demo');
  if (!nsLink || nsLink[1] !== `${base}demo/`) fail(`#alicia: no <noscript> link "Open the step-by-step demo" to ${base}demo/`);
  // T15: the demo is a live window now, no screenshots; the link names what it is
  const walk = [...demo.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)].find((m) => text(m[2]).startsWith('Try four tasks in the interactive demo'));
  const walk2 = [...aliciaSec.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)].find((m) => text(m[2]).startsWith('Try four tasks in the interactive demo'));
  if (!walk2 || walk2[1] !== `${base}demo/`) fail(`#alicia: no link "Try four tasks in the interactive demo" to ${base}demo/`);
  void walk;
  // v14: the finished conversation is in the HTML (no JavaScript, reduced motion); the arrival hides the later turns
  // only with JavaScript and motion allowed (a CSS rule inside prefers-reduced-motion: no-preference)
  if ((fixed.match(/\bac-later\b/g) ?? []).length !== 3) fail('hero chat: the three later turns are not marked ac-later in the static conversation');
  const laterRule = cssSources.some(([, css]) => /prefers-reduced-motion:\s*no-preference\)\s*\{[^{}]*\.pt-js[^{}]*\.ac-later\s*\{\s*display:\s*none/.test(css));
  if (!laterRule) fail('hero chat: no CSS rule that hides the later turns only with JavaScript and motion allowed');
  if ((text(body).replace(/’/g, "'").split(HONEST).length - 1) !== 1) fail('the honesty line is not on the page exactly once');
  // the old walkthrough is gone from the home page (it stays on /demo/)
  if (/Step\s+\d+\s+of\s+\d+/i.test(text(body)) || /\bpt-demo-(?:step|count|forward|start)\b/.test(body)) fail('home page: the old demo\'s "Step N of 6" markup is still there');
  // house rule: nothing that reads as a speed claim (no clock times in the chat)
  if (/\b\d{1,2}:\d{2}(?::\d{2})?\s?(?:AM|PM)\b/i.test(text(demo))) fail('#alicia: the chat shows a timestamp');
}

// --- 13. v11 chapters: his card title as kicker, his showcase title as heading, his text, ONE proof, his tour link,
//         one closed disclosure ("More detail") with the hand-drawn diagram where one exists and at most four facts;
//         OKF named exactly twice, never in a heading; no claims beyond the guide ---------------------------------
{
  // [id, kicker, heading, has a diagram, tour link (href ends with), proof marker]
  const CHAPTERS = [
    // v14: the chat moved to the hero; Alicia's proof is the suite with her test cases in it
    ['alicia', 'Alicia, your AI tester', 'Test cases from a user story', true, 'tour/alicia/', /crop-step-plan/],
    ['runs', 'AI agents that run your tests', 'Watch an AI agent run your test', false, 'tour/agents/', /step-run\.mp4/],
    ['sessions', 'Supervised sessions', 'Steer an agent, then save it as a test case', false, 'tour/supervised/', /still-session-turn2|10c-turn2-answer/],
    // v14 (S12): the picture of the files is the #okf section; the topic keeps its text and its case, no diagram
    ['knowledge', 'Knowledge', '“Which tests should we run for this change?”', false, 'tour/knowledge/', /ac--snippet/],
    ['playwright', 'Playwright export', 'From test plan to Playwright project', true, 'tour/playwright/', /\bdata-pt-xp\b/],
    // v12: a real test case work item (guide s6, recaptured at 2x), no "[15599 …]" titles
    ['azure', 'Everything happens in your Azure DevOps project', 'Test management in Azure DevOps', true, 'guide/02-first-test-plan/', /still-test-case-item/],
  ];
  for (const [id, kicker, line, hasDiagram, tour, proofRe] of CHAPTERS) {
    const sec = body.match(new RegExp(`<section\\b[^>]*\\bid="${id}"[^>]*>[\\s\\S]*?<\\/section>`, 'i'))?.[0] ?? '';
    if (!sec) {
      fail(`chapter #${id} is missing`);
      continue;
    }
    if (!/\bpt-ch\b/.test(sec.match(/<section\b[^>]*>/i)[0])) fail(`#${id} is not a chapter (.pt-ch)`);
    const k = sec.match(/<p\b[^>]*class="[^"]*\bpt-kicker\b[^"]*"[^>]*>([\s\S]*?)<\/p>/i);
    if (!k || text(k[1]) !== kicker) fail(`#${id}: kicker is not "${kicker}" (${k ? text(k[1]) : 'none'})`);
    const h = sec.match(/<h2\b[^>]*class="[^"]*\bpt-ch-line\b[^"]*"[^>]*>([\s\S]*?)<\/h2>/i);
    if (!h || text(h[1]) !== line) fail(`#${id}: benefit line is not "${line}" (${h ? text(h[1]) : 'none'})`);
    const detHtml = sec.match(/<details\b[\s\S]*?<\/details>/i)?.[0] ?? '';
    const outside = sec.replace(/<details\b[\s\S]*?<\/details>/i, '');
    const svgs = [...sec.matchAll(/<svg\b[^>]*\brole="img"[^>]*>/gi)].map((m) => m[0]);
    const svgsIn = [...detHtml.matchAll(/<svg\b[^>]*\brole="img"[^>]*>/gi)].map((m) => m[0]);
    if (hasDiagram && !svgsIn.length) fail(`#${id}: its hand-drawn diagram is not inside the disclosure`);
    if (svgs.length !== svgsIn.length) fail(`#${id}: a diagram sits outside the disclosure (owner: the diagram inside the disclosure)`);
    for (const svg of svgs) {
      const ref = attr(svg, 'aria-labelledby');
      const list = ref && sec.match(new RegExp(`<ol\\b[^>]*\\bid="${ref}"[^>]*>([\\s\\S]*?)<\\/ol>`, 'i'));
      const items = list ? (list[1].match(/<li\b/gi) ?? []).length : 0;
      if (items < 3) fail(`#${id}: a diagram's text alternative (aria-labelledby="${ref}") is not a list of ≥ 3 items (${items})`);
    }
    // exactly ONE proof, outside the disclosure, and it is the chapter's own medium
    const proofs = (outside.match(/\bdata-pt-proof\b/g) ?? []).length;
    if (proofs !== 1) fail(`#${id}: ${proofs} proof elements (data-pt-proof) outside the disclosure; expected exactly 1`);
    const proofHtml = outside.slice(outside.search(/\bdata-pt-proof\b/));
    if (!proofRe.test(proofHtml)) fail(`#${id}: the proof is not the expected medium (${proofRe})`);
    const dets = sec.match(/<details\b[^>]*>/gi) ?? [];
    if (dets.length !== 1 || /\sopen\b/i.test(dets[0])) fail(`#${id}: not exactly one closed <details> (${dets.length})`);
    const sum = sec.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i);
    if (!sum || text(sum[1]) !== 'More detail') fail(`#${id}: the disclosure is not labelled "More detail" (${sum ? text(sum[1]) : 'none'})`);
    // at most four facts in the disclosure (list items of the facts list, or rows of the ledger)
    const facts = (detHtml.match(/<li\b[^>]*class="pt-fact"/gi) ?? []).length + (detHtml.match(/<div\b[^>]*class="pt-fact"/gi) ?? []).length;
    if (facts < 1 || facts > 4) fail(`#${id}: the disclosure holds ${facts} facts (1–4)`);
    // his tour link, outside the disclosure
    if (!new RegExp(`<a\\b[^>]*href="[^"]*${tour.replace(/[/.]/g, '\\$&')}"`).test(outside)) fail(`#${id}: no link to ${tour} outside the disclosure`);
  }
  // OKF: exactly twice in the text of the home page (v11: each diagram is drawn once), never in a heading
  const visible = text(
    body
      .replace(/<(ol|ul|p|span|div)\b[^>]*class="[^"]*\bpt-sr\b[^"]*"[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/></g, '> <')
  );
  // v14 (S12): OKF is explained once, in the Knowledge scene, as "OKF (Open Knowledge Format)"
  const okf = (visible.match(/\bOKF\b/g) ?? []).length;
  if (okf !== 1) fail(`OKF is named ${okf} times in the home page's visible text; expected exactly 1`);
  const okfSec = body.match(/<section\b[^>]*\bid="okf"[^>]*>[\s\S]*?<\/section>/i)?.[0] ?? '';
  if (!text(okfSec.replace(/<ol\b[^>]*class="pt-sr"[\s\S]*?<\/ol>/i, '')).includes('OKF (Open Knowledge Format)')) fail('#okf: OKF is not explained there as "OKF (Open Knowledge Format)"');
  for (const m of body.matchAll(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/gi)) if (/\bOKF\b/.test(text(m[1]))) fail(`OKF appears in a heading: "${text(m[1])}"`);
  const know = body.match(/<section\b[^>]*\bid="knowledge"[^>]*>[\s\S]*?<\/section>/i)?.[0] ?? '';
  for (const bad of ['knowledge service', 'embedding', 'Google']) if (new RegExp(`\\b${bad}`, 'i').test(text(body))) fail(`the home page says "${bad}"`);
  // "graph" (graph tools): banned in the Knowledge chapter; the install ledger's real "Graph" permission scope stays
  if (/\bgraph/i.test(text(know))) fail('#knowledge says "graph"');
  // v14 (S12): what the Knowledge diagram said is now said by the #okf scene's text equivalent; the duplicate case's
  // two choices stay in #knowledge's case
  const okfAlt = text(okfSec.match(/<ol\b[^>]*class="pt-sr"[^>]*>([\s\S]*?)<\/ol>/i)?.[1] ?? '');
  for (const need of ['pt8n-alicia-knowledge', 'Sync knowledge', 'Alicia reads', 'read-only']) if (!okfAlt.includes(need)) fail(`#okf: the text equivalent does not say "${need}"`);
  for (const need of [/Update the existing case/, /create the new one anyway/i]) if (!need.test(text(know))) fail(`#knowledge: its case does not offer ${need}`);
}

// --- 14. page order (v11), the approval promise scoped to test cases, the export led by its harness, chapter 1's
//         detail holds the install ledger ----------------------------------------------------------------------------
{
  const ORDER = [...TOPICS, 'watch', 'start', 'how', 'questions'];
  const at = ORDER.map((id) => body.search(new RegExp(`<(?:section|details)\\b[^>]*\\bid="${id}"`)));
  if (at.some((i) => i < 0) || at.some((v, i) => i && v < at[i - 1])) fail(`home page order is not ${ORDER.join(' → ')} (positions ${at.join(', ')})`);
  // C. "Nothing is created until you say so" is not true for every request: only the chat script (Alicia's own words
  //    about test cases) may say that nothing has been created
  const outsideChat = text(body.replace(/<div\b[^>]*\bdata-ac\b[\s\S]*?<p class="ac-honest"/i, ''));
  for (const bad of [/nothing is created until you say so/i, /nothing is created until/i]) if (bad.test(outsideChat)) fail(`the page still says "${outsideChat.match(bad)[0]}" outside the chat script`);
  const md = existsSync(join(DIST, 'index.md')) ? readFileSync(join(DIST, 'index.md'), 'utf8') : '';
  if (/nothing is created until/i.test(md)) fail('the home page Markdown export still says "nothing is created until"');
  if (!/test cases are created\s+only after this/.test(text(body.replace(/></g, '> <')))) fail('#alicia: the diagram label is not "test cases are created only after this"');
  // the export (owner): what you get leads with the project's specialised agent harness; one file per
  // test case and the pipeline file follow; any coding agent, never one vendor; no agent names
  for (const [where, re] of [
    ['#playwright', /<section\b[^>]*id="playwright"[\s\S]*?<p\b[^>]*class="pt-ch-sentences"[^>]*>([\s\S]*?)<\/p>/i],
    ['#how step 5', /<details\b[^>]*id="how"[\s\S]*?<li\b[^>]*>(?:(?!<li\b)[\s\S])*?Export(?:(?!<li\b)[\s\S])*?<\/li>/i],
  ]) {
    const t = text(body.match(re)?.[1] ?? body.match(re)?.[0] ?? '');
    if (!t) {
      fail(`${where}: no export sentence`);
      continue;
    }
    const h = t.search(/specialised agent harness|agent harness/i);
    if (h < 0) fail(`${where}: does not name the specialised agent harness: "${t}"`);
    for (const later of ['one test file per test case', 'Azure Pipelines file']) {
      const i = t.indexOf(later);
      if (i >= 0 && i < h) fail(`${where}: "${later}" comes before the harness: "${t}"`);
    }
    if (/\b(empty|placeholders?|skeletons?)\b/i.test(t.split(/(?<=\.)\s/)[0])) fail(`${where}: the first sentence centres on empty files: "${t}"`);
    if (/Claude Code/.test(t)) fail(`${where}: names Claude Code: "${t}"`);
  }
  if (/\b(Morpheus|Morpheo|Neo|Trinity)\b/.test(text(body))) fail('the page names the harness agents (owner: no agent names)');
  const azure = body.match(/<section\b[^>]*\bid="azure"[^>]*>[\s\S]*?<\/section>/i)?.[0] ?? '';
  for (const need of ['Who installs', 'Permissions it asks for', 'Where your test data is stored', 'What it connects to']) {
    if (!text(azure).includes(need)) fail(`#azure: its detail does not hold "${need}"`);
  }
  // Knowledge: the duplicate case is the one visible example (owner)
  const know = body.match(/<section\b[^>]*\bid="knowledge"[^>]*>[\s\S]*?<\/section>/i)?.[0] ?? '';
  const cases = [...know.matchAll(/<figcaption class="pt-case-title">([\s\S]*?)<\/figcaption>/g)].map((m) => text(m[1]));
  if (cases.length !== 1 || !/already exist/.test(cases[0] ?? '')) fail(`#knowledge: not exactly one case, the duplicate one (${JSON.stringify(cases)})`);
  if (!/may already cover this/.test(text(know))) fail('#knowledge: the duplicate case is not the visible example');
}

// --- 14b. v12: the original text. All of it is still in the page source (his sentences verbatim, or the listed
//          correction); what shows WITHOUT a click is the hero, the six titles and the open topic (Alicia); each topic
//          shows at most two of his sentences, the rest sits in its "More detail" -------------------------------------
{
  // the default view: no disclosure open, only the open explorer topic (Alicia); other topics are one click away
  const closedTopics = TOPICS.filter((t) => t !== 'alicia');
  let shownHtml = body;
  for (const t of closedTopics) shownHtml = shownHtml.replace(new RegExp(`<section\\b[^>]*\\bid="${t}"[^>]*>[\\s\\S]*?<\\/section>`, 'i'), '');
  const visible = text(shownHtml.replace(/<details\b[\s\S]*?<\/details>/gi, (d) => d.match(/<summary\b[\s\S]*?<\/summary>/i)?.[0] ?? '').replace(/></g, '> <'));
  const all = text(body.replace(/></g, '> <'));
  const norm = (s) => s.replace(/[’']/g, "'").replace(/\s+/g, ' ');
  const has = (hay, s) => norm(hay).includes(norm(s));
  const SHOWN = [
    // hero lead (v13, F5: one benefit sentence; the one place "Power Testmation" is spelled out)
    'With PT8N (Power Testmation), Alicia turns a user story into test cases you approve, and AI agents run them on runners you host.',
    'Get it on the Marketplace', 'Read the user guide',
    // the six titles (his card titles), always visible
    'Alicia, your AI tester', 'AI agents that run your tests', 'Supervised sessions', 'Knowledge', 'Playwright export', 'Test management in Azure DevOps',
    // the open topic: his Alicia showcase
    'Test cases from a user story',
    'Point Alicia at a user story and she analyses its scope, drafts test cases with steps and expected results, and waits for your review. You change anything in plain words, and she creates them in the right suite, linked to the story.',
    'How Alicia writes test cases',
    // films, Start here, the price line and his Azure Test Plans line
    'See it in action', 'Start here', 'Azure DevOps admin', 'Install, access, Knowledge and runners.', 'QA lead', 'Plans, suites, environments and regression planning.',
    'QA tester', 'Write test cases with Alicia and run them.', 'Developer', 'Playwright export and the coding agents.',
    'Using Azure Test Plans today? See how PT8N compares and how to bring your suites over.',
    '$45 per user per month', 'How it works', 'Learn by example', 'Questions',
    // T12 (fix 13): the second sentence, "The trial starts when your team first opens it.", is gone (an open question)
    'Install it from the Visual Studio Marketplace.',
  ];
  for (const s of SHOWN) if (!has(visible, s)) fail(`not shown by default: "${s.slice(0, 90)}"`);
  // everything of his is still in the page (one click away at most)
  const ANYWHERE = [
    'Test plans, suites, test cases and runs are ordinary Azure DevOps work items, so your boards, queries and permissions work with them. Users need only Basic access, not the Azure Test Plans licence.',
    'Run a test case, or ask Alicia to run a whole suite. The live dock shows every step as it happens, and the results keep the verdict, the times, the steps and a screenshot of the final state.',
    'Tell an agent what to check in plain words and watch it work in a real browser.',
    'If it gets stuck, interrupt it and point the way.',
    'When it got it right, save the session as a new test case, ready for agents to run again.',
    'With Knowledge synced, Alicia searches every plan in the project before she answers. Ask which test cases cover a change and she names them, with the plan and suite each one lives in.',
    'Ask Alicia to export a plan. You get a Playwright project with a specialised agent harness',
    'How Knowledge works', 'How AI agent runs work', 'How supervised sessions work', 'How the export works',
    'Install PT8N from the Visual Studio Marketplace. An organization admin does this once, and a 30-day trial starts.',
    "Create a test plan in the new Power Testmation group in your project's menu.",
    'Ask Alicia to write test cases from a user story. Review her drafts, change what you want, and let her create them.',
    'Run them by hand, or let an AI agent run them on a runner and watch it live. Or steer an agent yourself in a supervised session and save it as a new test case.',
    'Export the plan to Playwright when you want the tests as code',
    'Eleven walkthroughs recorded in a real Azure DevOps project, from an empty project to agent runs and a Playwright export.',
    'Set up the project', 'Environments, user stories and the Knowledge repository.', 'Alicia writes test cases from a user story', 'Scope analysis, drafts, review and create.',
    'Run website tests with an AI agent', 'One test case from its menu, then a whole suite from the chat.', 'All 11 examples', 'With short reading paths by topic.',
    'Do our testers need the Azure Test Plans licence?', 'Which Azure DevOps does it work with?', 'Where do the AI agents run?', 'Is there a free trial?', 'Does Alicia answer in my language?',
    'A chat next to your test plan. Alicia writes test cases from a user story or a document, organizes suites, links requirements and finds duplicates.',
    'She shows you the test cases she drafted and waits for your approval before creating them.',
    'Agents run test cases on runners you host and report each step, the verdict, evidence and a screenshot.',
    'Tell an agent in plain words what to test, watch it work and steer it turn by turn.',
    'Sync Knowledge and Alicia sees every synced test plan in the project.',
    'It comes with coding agents that read each test case from Azure DevOps and pull Knowledge into the project, so they plan and write each test with what already exists in view.',
    'No. Each user needs only the Basic access level in Azure DevOps, plus a PT8N licence.',
    'Azure DevOps Services, the cloud version on dev.azure.com.',
    'On runners: Docker containers that you host. You only need one if you want agents to run tests.',
    'Yes, 30 days from the first time someone in your organization opens PT8N. The Knowledge add-on has its own free 30-day trial.',
    'Yes. Alicia answers in the language you write in.',
    'All examples',
  ];
  for (const s of ANYWHERE) if (!has(all, s)) fail(`the original text missing from the page: "${s.slice(0, 90)}"`);
  // at most two sentences of text visible per topic (the tour link that ends the paragraph is not a sentence)
  for (const t of TOPICS) {
    const sec = body.match(new RegExp(`<section\\b[^>]*\\bid="${t}"[^>]*>[\\s\\S]*?<\\/section>`, 'i'))?.[0] ?? '';
    const p = sec.replace(/<details\b[\s\S]*?<\/details>/gi, '').match(/<p\b[^>]*class="pt-ch-sentences"[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? '';
    const words = text(p.replace(/<a\b[^>]*class="[^"]*pt-ch-tour[\s\S]*?<\/a>/i, ''));
    const n = (words.match(/[.!?](?=\s|$)/g) ?? []).length;
    if (!words || n > 2) fail(`#${t}: ${n} sentences visible (at most two of the original; the rest in "More detail"): "${words.slice(0, 120)}"`);
  }
  // the short name, when used, is PT8N (identifiers such as /t8n-* commands or pt8n-alicia-knowledge stay)
  const shortName = all.match(/(?<![\w/.-])t8n(?![\w-])/i);
  if (shortName) fail(`the page uses "${shortName[0]}" as a name (short name: PT8N)`);
  // v13 (F3): "Power Testmation" once, as the expansion "PT8N (Power Testmation)"; the product's own menu group
  // ("the new Power Testmation group") is the product UI, quoted
  const longName = (all.replace(/Power Testmation group/g, '').match(/Power Testmation/g) ?? []).length;
  if (longName !== 1 || !all.includes('PT8N (Power Testmation)')) fail(`"Power Testmation" appears ${longName} times outside the product UI (once, as "PT8N (Power Testmation)")`);
  // v13 (F5): the lead is one sentence of at most 25 words
  const lead = text(body.match(/<p\b[^>]*class="[^"]*\bpt-lead\b[^"]*"[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? '');
  const leadWords = lead.split(/\s+/).filter(Boolean).length;
  if (!lead || leadWords > 25 || (lead.match(/[.!?](?=\s|$)/g) ?? []).length !== 1) fail(`hero lead: not one sentence of at most 25 words (${leadWords}): "${lead}"`);
}

// --- 14c. v12: the explorer (the six titles always visible, one topic open, Alicia by default, a disclosure-button
//          pattern), the hero (two actions, the facts line, no tucked card), the films (Meet Alicia featured), Start
//          here (roles, the links row, How it works / Learn by example / Questions closed, the price line shown) --------
{
  const ex = body.match(/<div\b[^>]*\bdata-pt-explorer\b[\s\S]*?(?=<section\b[^>]*\bid="watch")/i)?.[0] ?? '';
  if (!ex) fail('the explorer ([data-pt-explorer]) is missing');
  const TITLES = ['Alicia, your AI tester', 'AI agents that run your tests', 'Supervised sessions', 'Knowledge', 'Playwright export', 'Test management in Azure DevOps'];
  const btns = [...ex.matchAll(/<button\b[^>]*\bdata-pt-topic="([^"]+)"[^>]*>([\s\S]*?)<\/button>/gi)].map((m) => ({ tag: m[0].match(/<button\b[^>]*>/i)[0], id: m[1], label: text(m[2]) }));
  if (JSON.stringify(btns.map((b) => b.id)) !== JSON.stringify(TOPICS)) fail(`explorer: topic buttons are not ${TOPICS.join(', ')} (${btns.map((b) => b.id).join(', ')})`);
  if (JSON.stringify(btns.map((b) => b.label)) !== JSON.stringify(TITLES)) fail(`explorer: the titles are not the original six (${JSON.stringify(btns.map((b) => b.label))})`);
  for (const b of btns) {
    if (attr(b.tag, 'aria-controls') !== b.id) fail(`explorer: the "${b.label}" button does not control #${b.id}`);
    if (attr(b.tag, 'aria-expanded') !== String(b.id === 'alicia')) fail(`explorer: "${b.label}" has aria-expanded="${attr(b.tag, 'aria-expanded')}" (only Alicia opens by default)`);
    if (attr(b.tag, 'type') !== 'button') fail(`explorer: the "${b.label}" control is not a <button type="button">`);
  }
  for (const t of TOPICS) {
    const tag = ex.match(new RegExp(`<section\\b[^>]*\\bid="${t}"[^>]*>`, 'i'))?.[0];
    if (!tag) fail(`explorer: the topic #${t} is not inside the explorer`);
    else {
      const cls = (attr(tag, 'class') ?? '').split(/\s+/);
      if (!cls.includes('pt-x-panel')) fail(`explorer: #${t} is not a topic panel (.pt-x-panel)`);
      if (cls.includes('is-open') !== (t === 'alicia')) fail(`explorer: #${t} ${t === 'alicia' ? 'is not' : 'is'} open by default`);
      // without JavaScript every topic is readable: nothing is hidden in the markup
      if (hasAttr(tag, 'hidden') || hasAttr(tag, 'inert')) fail(`explorer: #${t} is hidden in the markup (no-JS readers must see every topic)`);
    }
  }
  if (/setInterval|autoRotate|data-pt-rotate/.test(ex)) fail('explorer: automatic rotation');
  // the hero: his two main actions, the facts line, the product video; the tucked card and its note are gone
  const hero = body.match(/<section\b[^>]*class="[^"]*pt-hero[\s\S]*?<\/section>/i)?.[0] ?? '';
  const btnLabels = [...hero.matchAll(/<a\b[^>]*class="[^"]*\bpt-btn\b[^"]*"[^>]*>([\s\S]*?)<\/a>/gi)].map((m) => text(m[1]));
  if (JSON.stringify(btnLabels) !== JSON.stringify(['Get it on the Marketplace', 'Read the user guide'])) fail(`hero: the main actions are not his two (${JSON.stringify(btnLabels)})`);
  const facts = text(hero.match(/<[a-z]+\b[^>]*class="[^"]*\bpt-hero-facts\b[\s\S]*?<\/(?:ul|p)>/i)?.[0] ?? '');
  for (const need of ['Azure DevOps work items', 'Basic access', '30-day free trial']) if (!facts.includes(need)) fail(`hero: the facts line lacks "${need}"`);
  if (!/<img\b/.test(hero)) fail('hero: no product still');
  if (/pt-hero-tuck|pt-hero-note-2|pt-rolerow/.test(hero)) fail('hero: the tucked card, its note or the role row are still there');
  // the films: Meet Alicia featured, the other three beside it
  const watch = body.match(/<section\b[^>]*\bid="watch"[\s\S]*?<\/section>/i)?.[0] ?? '';
  const films = [...watch.matchAll(/<a\b[^>]*\bdata-pt-film-src="([^"]+)"[^>]*>/gi)].map((m) => m[0]);
  if (films.length !== 4) fail(`#watch: ${films.length} films (expected 4)`);
  if (!films[0] || !/meet-alicia/.test(films[0]) || !/pt-film-featured/.test(films[0])) fail('#watch: Meet Alicia is not the featured film');
  // Start here: roles, the links row, the three closed disclosures, the price line shown
  const start = body.match(/<section\b[^>]*\bid="start"[\s\S]*?<\/section>/i)?.[0] ?? '';
  const startOut = start.replace(/<details\b[\s\S]*?<\/details>/gi, (d) => d.match(/<summary\b[\s\S]*?<\/summary>/i)?.[0] ?? '');
  // v13 (F8): the four roles and one "All examples" link, plus the facts line's Azure Test Plans links; the demo stays
  // in #watch and the user guide in the hero (nothing lost)
  for (const href of ['start/admin/', 'start/qa-lead/', 'start/tester/', 'start/developer/', 'examples/', 'compare/', 'azure-test-plans/'])
    if (!new RegExp(`href="${base}${href.replace(/[/.]/g, '\\$&')}"`).test(startOut)) fail(`#start: no visible link to ${base}${href}`);
  const moreLinks = [...startOut.matchAll(/<a\b[^>]*class="[^"]*\bpt-more\b[^"]*"[^>]*>([\s\S]*?)<\/a>/gi)].map((m) => text(m[1]).replace(/\s*→$/, ''));
  if (JSON.stringify(moreLinks) !== JSON.stringify(['All examples'])) fail(`#start: the links under the roles are not one "All examples" (${JSON.stringify(moreLinks)})`);
  if (!new RegExp(`href="${base}demo/"`).test(watch)) fail('#watch: no link to the interactive demo');
  if (!new RegExp(`href="${base}guide/01-getting-started/"`).test(hero)) fail('hero: no link to the user guide');
  for (const [id, label] of [['how', 'How it works'], ['learn', 'Learn by example'], ['questions', 'Questions']]) {
    const d = start.match(new RegExp(`<details\\b[^>]*\\bid="${id}"[^>]*>`, 'i'))?.[0];
    if (!d) fail(`#start: no disclosure #${id}`);
    else if (/\sopen\b/i.test(d)) fail(`#start: #${id} is open by default`);
    const sm = start.match(new RegExp(`<details\\b[^>]*\\bid="${id}"[^>]*>\\s*<summary\\b[^>]*>([\\s\\S]*?)<\\/summary>`, 'i'));
    if (!sm || text(sm[1]) !== label) fail(`#start: #${id} is not labelled "${label}"`);
  }
  const how = start.match(/<details\b[^>]*\bid="how"[\s\S]*?<\/details>/i)?.[0] ?? '';
  if ((how.match(/<li\b/gi) ?? []).length !== 5) fail('#how: not his five steps');
  const q = start.slice(Math.max(0, start.search(/<details\b[^>]*\bid="questions"/i)));
  if ((q.match(/<details\b/gi) ?? []).length !== 6) fail('#questions: not his five questions inside the disclosure');
  if (!text(startOut).includes(PRICE)) fail(`#start: the price line "${PRICE}" is not shown`);
  // v13 (F9): the names are explained once, in the footer: the company, the Marketplace listing and its publisher
  const footer = html.match(/<footer\b[^>]*class="[^"]*pt-site-footer[\s\S]*?<\/footer>/i)?.[0] ?? '';
  const namesLine = [...footer.matchAll(/<(?:span|p)\b[^>]*>([^<]*)<\/(?:span|p)>/gi)].map((m) => text(m[1])).filter((t) => /AI Test Case Copilot/.test(t));
  if (namesLine.length !== 1 || !['PowerMation Labs', 'hu-it', 'PT8N'].every((n) => namesLine[0].includes(n))) fail(`footer: no one line naming PowerMation Labs, AI Test Case Copilot and hu-it (${JSON.stringify(namesLine)})`);
  const pageText = text(body.replace(/<footer\b[\s\S]*?<\/footer>/gi, ''));
  for (const n of ['AI Test Case Copilot', 'hu-it', 'PowerMation Labs']) if (pageText.includes(n)) fail(`"${n}" appears outside the footer's one line`);
  // the Azure proof: a real frame without the "[15599 …]" test titles
  const az = body.match(/<section\b[^>]*\bid="azure"[\s\S]*?<\/section>/i)?.[0] ?? '';
  for (const m of az.matchAll(/<img\b[^>]*>/gi)) {
    if (/\[15599/.test(attr(m[0], 'alt') ?? '')) fail('#azure: the proof\'s alt names a "[15599 …]" test');
    if (!/still-test-case-item/.test(m[0])) fail('#azure: the proof is not the test case work item (the plan frame had "[15599 …]" titles)');
  }
}

// --- 14d. v13 (F4): the hero still keeps its picture's own shape (no stretch, no layout shift): each candidate's
//          width/height attributes match the image it points to; and (v12 review) the retired stills
//          (crop-plan-cases.png, still-plan-grid.png) are referenced nowhere, sync-media included -------------------
{
  // v14: the hero has no raster still any more; the same no-stretch rule applies to the amber line's pictures
  const heroHtml = body.match(/<section\b[^>]*\bid="line"[\s\S]*?<\/section>/i)?.[0] ?? '';
  // the pixel size of a built WebP, PNG or JPEG
  const sizeOf = (f) => {
    const b = readFileSync(f);
    if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
      const kind = b.toString('ascii', 12, 16);
      if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
      if (kind === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
      if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
    }
    if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
    for (let i = 2; i < b.length && b[0] === 0xff; ) {
      const marker = b[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + b.readUInt16BE(i + 2);
    }
    return null;
  };
  const tags = [...heroHtml.matchAll(/<(?:img|source)\b[^>]*>/gi)].map((m) => m[0]);
  if (!tags.length) fail('#line: no pictures');
  for (const t of tags) {
    const want = Number(attr(t, 'width')) / Number(attr(t, 'height'));
    const srcs = [attr(t, 'src'), ...(attr(t, 'srcset') ?? '').split(',').map((c) => c.trim().split(/\s+/)[0])].filter(Boolean);
    for (const src of new Set(srcs)) {
      const f = join(DIST, decodeURIComponent(new URL(src, homeUrl).pathname).slice(base.length - 1));
      const size = existsSync(f) ? sizeOf(f) : null;
      if (!size) fail(`#line picture: ${src} not found or unreadable`);
      else if (!(Math.abs(size[0] / size[1] - want) <= 0.01)) fail(`#line picture: ${src.split('/').pop()} is ${size.join('×')}, not the ${attr(t, 'width')}×${attr(t, 'height')} it is given`);
    }
  }
  const RETIRED = ['crop-plan-cases', 'still-plan-grid'];
  const scan = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) scan(p);
      else if (/\.(astro|ts|mjs|js|css|mdx|md)$/.test(e.name)) {
        const t = readFileSync(p, 'utf8');
        for (const r of RETIRED) if (t.includes(r)) fail(`${p.slice(SITE_DIR.length + 1)} still references ${r}`);
      }
    }
  };
  scan(join(SITE_DIR, 'src'));
  const sync = readFileSync(join(SITE_DIR, 'scripts', 'sync-media.mjs'), 'utf8');
  for (const r of RETIRED) if (!new RegExp(`RETIRED[\\s\\S]*${r}`).test(sync)) fail(`scripts/sync-media.mjs does not skip the retired ${r}`);
}

// --- 15. the harness is not one vendor's: every "Claude" on the landing shares its sentence with another agent or
//         with "for example" (owner, v10) -----------------
{
  const landing = text(body.replace(/></g, '> <'));
  const sentences = landing.split(/(?<=[.!?:;])\s+/);
  for (const sn of sentences) if (/\bClaude\b/.test(sn) && !/\b(Cursor|Codex)\b|for example/i.test(sn)) fail(`"Claude" alone in: "${sn.slice(0, 120)}"`);
}

// --- 16. the product mark (owner, v10: pt8ⁿ replaces t8ⁿ in the default identity; bolt keeps its bolt) ----------
if (BRAND === 't8n') {
  if (!/id="pt8n-p"/.test(html)) fail('default build: the closing band does not inline the pt8ⁿ mark (no id="pt8n-p")');
  if (/id="t8n-t"/.test(html)) fail('default build: the old t8ⁿ mark (id="t8n-t") is still on the page');
  // v14 (S10): the corrected mark (its p is as tall as t and 8: the p path starts at x 30, y 514.06)
  if (!/id="pt8n-p"[^>]*d="M30 514\.06/.test(html)) fail('default build: the closing band does not inline the corrected pt8ⁿ mark (S10)');
} else if (/id="pt8n-p"|data-mark="pt8n"/.test(html)) fail('bolt build: the pt8ⁿ mark appears (bolt keeps its bolt mark)');

// --- 17. v14 (S10, S13): the 3D mark, in the hero and in the closing band; decorative (aria-hidden), never a control,
//         three.js only through the dynamic import (10d) ---------------------------------------------------------------
{
  const heroSec = html.match(/<section\b[^>]*class="[^"]*pt-hero[\s\S]*?<\/section>/i)?.[0] ?? '';
  const closeSec = html.match(/<section\b[^>]*class="[^"]*pt-band-purple[\s\S]*?<\/section>/i)?.[0] ?? '';
  for (const [where, sec] of [['hero', heroSec], ['closing band', closeSec]]) {
    const box = sec.match(/<div\b[^>]*\bdata-pt-logo3d\b[^>]*>/i)?.[0];
    if (!box) fail(`${where}: no 3D mark box (data-pt-logo3d)`);
    else {
      if (attr(box, 'aria-hidden') !== 'true') fail(`${where}: the 3D mark is not aria-hidden (S13: decorative)`);
      if (hasAttr(box, 'tabindex') || /role="button"/.test(box)) fail(`${where}: the 3D mark is focusable or a button (S13: no click)`);
    }
  }
  if (/<button\b[^>]*data-pt-logo3d|data-pt-logo3d[^>]*role="button"/.test(html)) fail('the 3D mark is a button (S13)');
}

// --- 18. v14 (owner): the marker underline on three words only: the hero's "inside Azure DevOps", "PASSED" and "free"
{
  const marked = [...body.matchAll(/<span\b[^>]*class="[^"]*\bpt-ul\b[^"]*"[^>]*>([\s\S]*?)<\/span>/gi)].map((m) => text(m[1]));
  if (JSON.stringify(marked) !== JSON.stringify(['inside Azure DevOps', 'PASSED', 'free'])) fail(`the marker underline is not on exactly "inside Azure DevOps", "PASSED" and "free" (${JSON.stringify(marked)})`);
}

// --- 19. v14 (S12): the Knowledge scene: section, text equivalent, three step buttons, the pause control, the real
//         OKF file (its keys and sections, shortened by omission), the facts line, no claims beyond the guide -----------
{
  const sec = body.match(/<section\b[^>]*\bid="okf"[^>]*>[\s\S]*?<\/section>/i)?.[0] ?? '';
  if (!sec) fail('#okf: the Knowledge scene is missing');
  else {
    const alt = sec.match(/<ol\b[^>]*\bid="([^"]+)"[^>]*class="pt-sr"[^>]*>([\s\S]*?)<\/ol>/i);
    if (!alt || (alt[2].match(/<li\b/gi) ?? []).length < 3) fail('#okf: no text equivalent (an ordered list of at least 3 items)');
    const stage = sec.match(/<div\b[^>]*\bdata-okf(?=[\s>])[^>]*>/i)?.[0] ?? '';
    if (!alt || attr(stage, 'role') !== 'img' || attr(stage, 'aria-labelledby') !== alt[1]) fail('#okf: the scene is not role="img" labelled by its text equivalent');
    if (attr(stage, 'data-step') !== '3') fail('#okf: the HTML is not the complete last moment (data-step="3")');
    const steps = [...sec.matchAll(/<button\b[^>]*\bdata-okf-go="(\d)"[^>]*>([\s\S]*?)<\/button>/gi)].map((m) => [m[1], text(m[2])]);
    const STEPS = ['Your tests live in many plans', 'Sync knowledge turns them into files', 'Alicia reads all of it'];
    if (steps.length !== 3 || steps.some(([n, t], i) => n !== String(i + 1) || !t.endsWith(STEPS[i]))) fail(`#okf: the three step buttons are not ${JSON.stringify(STEPS)} (${JSON.stringify(steps)})`);
    for (const m of sec.matchAll(/<button\b[^>]*\bdata-okf-go\b[^>]*>/gi)) if (attr(m[0], 'type') !== 'button' || !hasAttr(m[0], 'aria-pressed')) fail('#okf: a step is not a <button type="button" aria-pressed>');
    if (!/<button\b[^>]*\bdata-okf-play\b/.test(sec)) fail('#okf: no pause / replay control');
    const file = text((sec.match(/<figure\b[^>]*class="okf-file[\s\S]*?<\/figure>/i)?.[0] ?? '').replace(/<i class="okf-pin"[^>]*>[\s\S]*?<\/i>/g, '').replace(/<span class="okf-l okf-l--wrap"[^>]*>(?:<span[^>]*>)?\s+/g, '<span>').replace(/<span class="okf-l\b/g, '\n<span class="okf-l'));
    // soft-wrapped lines (okf-l--wrap) are joined back to their line, so the keys read as in the file
    for (const key of ['---', 'type: "test-case"', 'title:', 'description:', 'resource: "https://dev.azure.com/contoso/', 'tags:', 'status:', 'pt8n_relations:', '- rel: "tests"', 'target: "requirements/1042"', '# Checkout with saved card', '## Steps', '- Expected:', '## Relations', '- Tests: [Checkout with saved card]', '(/requirements/1042.md)']) {
      if (!file.includes(key)) fail(`#okf: the file does not show "${key}"`);
    }
    const keys = [...file.matchAll(/(?:^|\s)([a-z_0-9]+):\s/g)].map((m) => m[1]);
    const REAL = new Set(['type', 'title', 'description', 'resource', 'tags', 'status', 'pt8n_relations', 'rel', 'target', 'Expected', 'https', 'Tests']);
    for (const k of keys) if (!REAL.has(k)) fail(`#okf: the file shows a key the format does not have: "${k}"`);
    if (/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(sec)) fail('#okf: an organization or project GUID is shown');
    const all = text(sec);
    for (const bad of [/embedding/i, /graph database/i, /automatic(ally)? sync/i, /syncs? (itself|automatically)/i, /Alicia (writes|changes|edits) (to )?(the |that )?repositor/i]) if (bad.test(all)) fail(`#okf: says ${bad}`);
    for (const need of ['Alicia only reads it.', 'It stays in your Azure DevOps organization, as an ordinary Git repository.', 'As fresh as your last sync.', 'Knowledge has its own licence, with a free 30-day trial.', 'I searched 3 synced plans', '#1101', '#1103', '#1105']) if (!all.includes(need)) fail(`#okf: does not say "${need}"`);
    if (!new RegExp(`href="${base}guide/05-knowledge/"`).test(sec)) fail('#okf: no link to the guide\'s Knowledge section');
  }
  const ORDER2 = ['line', 'okf', 'explore'];
  const at = ORDER2.map((id) => body.search(new RegExp(`<(?:section|div)\\b[^>]*\\bid="${id}"`)));
  if (at.some((i) => i < 0) || at.some((v, i) => i && v < at[i - 1])) fail(`v14 order is not hero → ${ORDER2.join(' → ')} (positions ${at.join(', ')})`);
}

// --- 20. v14 (S14): the films as a screening area: one screen (a video with its poster), the four films as links to
//         their MP4 beside it, the first selected; the screen's play button is a real button shown by the script ------
{
  const watch = body.match(/<section\b[^>]*\bid="watch"[\s\S]*?<\/section>/i)?.[0] ?? '';
  const screen = watch.match(/<video\b[^>]*\bdata-pt-screen-video\b[^>]*>/i)?.[0];
  if (!screen) fail('#watch: no screen (video[data-pt-screen-video])');
  else if (!/\.mp4$/.test(attr(screen, 'src') ?? '') || !attr(screen, 'poster')) fail('#watch: the screen has no film or no poster');
  if (!/<button\b[^>]*\bdata-pt-screen-play\b[^>]*\baria-label="Play [^"]+"/.test(watch)) fail('#watch: no labelled play button on the screen');
  const items = [...watch.matchAll(/<a\b[^>]*\bdata-pt-film-src="[^"]+\.mp4"[^>]*>/gi)].map((m) => m[0]);
  if (items.length !== 4 || attr(items[0], 'aria-current') !== 'true' || items.slice(1).some((t) => hasAttr(t, 'aria-current'))) fail('#watch: not four film links with the first one selected (aria-current)');
  if (/film-(meet-alicia|watch-every-run|record-once|knowledge-sync)\./.test(watch)) fail('#watch: the old cropped posters are still used (S14: frames of the films)');
}

// --- 21. T12: the built CSS as rules with their @media conditions (a small brace walker; the build minifies) ---------
const cssRules = [];
// a selector list split at its top-level commas (not the ones inside :is(…), :not(…))
const splitTop = (list) => {
  const out = [];
  let depth = 0;
  let from = 0;
  for (let k = 0; k < list.length; k++) {
    if (list[k] === '(') depth++;
    else if (list[k] === ')') depth--;
    else if (list[k] === ',' && !depth) {
      out.push(list.slice(from, k));
      from = k + 1;
    }
  }
  out.push(list.slice(from));
  return out;
};
{
  const walkCss = (css, media) => {
    let i = 0;
    while (i < css.length) {
      const open = css.indexOf('{', i);
      if (open < 0) break;
      const head = css.slice(i, open).trim();
      // the matching close brace
      let depth = 1;
      let j = open + 1;
      while (j < css.length && depth) {
        if (css[j] === '{') depth++;
        else if (css[j] === '}') depth--;
        j++;
      }
      const inner = css.slice(open + 1, j - 1);
      const at = head.replace(/^[\s;]*(?:\/\*[\s\S]*?\*\/\s*)*/, '');
      if (/^@media\b/i.test(at)) walkCss(inner, [...media, at.slice(6).trim().toLowerCase()]);
      else if (/^@(supports|layer|container)\b/i.test(at)) walkCss(inner, media);
      else if (!/^@/.test(at)) for (const sel of splitTop(at)) cssRules.push({ media, sel: sel.trim(), body: inner.replace(/\s+/g, '') });
      i = j;
    }
  };
  for (const [, css] of cssSources) walkCss(css.replace(/\/\*[\s\S]*?\*\//g, ''), []);
}
const hides = (body) => /(?:^|;)(?:opacity:0(?:[;!]|$)|display:none|visibility:hidden)/.test(body);
const onScreenOnly = (media) => media.some((m) => /(^|[\s(,])screen\b/.test(m) && !/\bnot\s+screen\b/.test(m));

// --- 21a. T12 fix 5: the Knowledge scene hides a moment only with JavaScript and on a screen: without JavaScript and
//          in print all three moments are shown, stacked (every hiding rule of the scene is .pt-js and @media screen) -----
{
  const SCENE = /\.okf-(?!steps|play|next|step|leads|arrow|cap-3)[a-z0-9-]+|\[data-step/;
  // (a scroll row's hidden scrollbar, ::-webkit-scrollbar, is not part of the scene)
  const bad = cssRules.filter((r) => SCENE.test(r.sel) && !/::-webkit-scrollbar/.test(r.sel) && hides(r.body) && /\[data-step|okf-(m1|board|plan|suite|tile|tree|file|side|req|qa|cap|row|ro|lit|fade)\b/.test(r.sel) && !(/^\.pt-js\b/.test(r.sel) && onScreenOnly(r.media)));
  // the always-hidden parts by design: the phone-only caption (cap-3), the lead lines on narrow screens, the arrow
  for (const r of bad) fail(`#okf (T12 fix 5): "${r.sel}" hides part of the scene without JavaScript or in print (${r.media.join(' / ') || 'no @media'}): ${r.body.slice(0, 80)}`);
  const printHides = cssRules.filter((r) => r.media.some((m) => /\bprint\b/.test(m)) && /okf-|\[data-to\]/.test(r.sel) && !/okf-(steps|next|play)/.test(r.sel) && hides(r.body));
  for (const r of printHides) fail(`#okf (T12 fix 5): print hides "${r.sel}"`);
  const okfSec = body.match(/<section\b[^>]*\bid="okf"[^>]*>[\s\S]*?<\/section>/i)?.[0] ?? '';
  for (const part of ['okf-board', 'okf-cap-1', 'okf-tree', 'okf-file', 'okf-req', 'okf-qa']) if (!new RegExp(`class="[^"]*\\b${part}\\b`).test(okfSec)) fail(`#okf (T12 fix 5): the stage has no .${part}`);
}

// --- 21e. v15 (S12, owner: "en el mobile la explicacion del knowleage se ve raro"): the Knowledge scene on phones.
//          Below 64rem with JavaScript: a compact stepper (number, short label, the full name kept for screen readers,
//          the full title shown under it), the three plans at once (no sideways scroll), the lines of cases/1101.md
//          that matter each with its plain explanation (no letters to look up) and a line to requirements/1042.md, the
//          whole file on demand, one stage height for the three moments, a swipe that never blocks vertical scroll.
//          Reading text at least 14 px (0.875rem), small labels at least 12 px (0.75rem). -----------------------------
{
  const sec = body.match(/<section\b[^>]*\bid="okf"[^>]*>[\s\S]*?<\/section>/i)?.[0] ?? '';
  const SHORT = ['Plans', 'Files', 'Answers'];
  const STEPS = ['Your tests live in many plans', 'Sync knowledge turns them into files', 'Alicia reads all of it'];
  const btns = [...sec.matchAll(/<button\b[^>]*\bdata-okf-go="(\d)"[^>]*>([\s\S]*?)<\/button>/gi)];
  if (btns.length !== 3) fail(`#okf phones: ${btns.length} step buttons (3)`);
  btns.forEach((m, i) => {
    const s = m[2].match(/<span\b[^>]*class="okf-step-s"[^>]*>([\s\S]*?)<\/span>/i);
    const t = m[2].match(/<span\b[^>]*class="okf-step-t"[^>]*>([\s\S]*?)<\/span>/i);
    if (!s || text(s[1]) !== SHORT[i] || attr(s[0], 'aria-hidden') !== 'true') fail(`#okf phones: step ${i + 1} has no aria-hidden short label "${SHORT[i]}" (.okf-step-s)`);
    if (!t || text(t[1]) !== STEPS[i]) fail(`#okf phones: step ${i + 1} does not keep its full name "${STEPS[i]}" (.okf-step-t)`);
  });
  if (!/<[a-z0-9]+\b[^>]*\bdata-okf-now\b[^>]*>Alicia reads all of it</i.test(sec)) fail('#okf phones: no full step title under the stepper ([data-okf-now])');
  // the file, line by line: the real keys only, in their order, each of the first three explained right under it
  const ph = sec.match(/<figure\b[^>]*class="okf-ph-file"[^>]*>[\s\S]*?<\/figure>/i)?.[0] ?? '';
  if (attr(ph.match(/<figure\b[^>]*>/)?.[0] ?? '', 'data-k') !== 'cases/1101') fail('#okf phones: no .okf-ph-file keyed data-k="cases/1101" (the tile 1101 becomes it)');
  if (!/<code\b[^>]*>cases\/1101\.md<\/code>/.test(ph)) fail('#okf phones: the file is not named cases/1101.md');
  const lines = [...ph.matchAll(/<span class="okf-ph-cl"[^>]*>([\s\S]*?)<\/span>(?=<span class="okf-ph-cl"|<\/code>)/g)].map((m) => text(m[1]));
  const WANT = ['type: "test-case"', 'title: "Checkout with saved card"', 'resource: "https://dev.azure.com/…"', 'pt8n_relations:', '- rel: "tests"', 'target: "requirements/1042"'];
  if (JSON.stringify(lines) !== JSON.stringify(WANT)) fail(`#okf phones: the file's lines are not ${JSON.stringify(WANT)} (${JSON.stringify(lines)})`);
  const items = [...ph.matchAll(/<li\b[^>]*class="okf-ph-line[^"]*"[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => m[1]);
  const NOTES = [['type:', 'What it is:'], ['title:', 'Its title:'], ['resource:', 'Where it comes from:']];
  NOTES.forEach(([key, h], i) => {
    const it = items[i] ?? '';
    const note = it.match(/<span class="okf-ph-note"[^>]*>([\s\S]*?)<\/span>\s*$/)?.[1];
    if (!text(it).startsWith(key) || !note || !text(note).startsWith(h)) fail(`#okf phones: the line "${key}" is not followed by its explanation "${h} …"`);
  });
  if (/okf-pin|>[A-D]</.test(ph)) fail('#okf phones: the file still uses letters to look up');
  const link = sec.match(/<p\b[^>]*class="okf-ph-link"[^>]*>([\s\S]*?)<\/p>/i);
  if (!link || !/<span\b[^>]*class="okf-ph-wire"/.test(link[1]) || !text(link[1]).startsWith("What it's connected to: it tests user story #1042")) fail('#okf phones: no drawn line (.okf-ph-wire) with "What it\'s connected to: it tests user story #1042 …" from the relation to the requirement');
  const req = sec.match(/<figure\b[^>]*class="okf-ph-req"[^>]*>[\s\S]*?<\/figure>/i)?.[0] ?? '';
  if (attr(req.match(/<figure\b[^>]*>/)?.[0] ?? '', 'data-k') !== 'requirements/1042' || !text(req).includes('requirements/1042.md') || !text(req).includes('type: "requirement"')) fail('#okf phones: no small requirements/1042.md card keyed data-k="requirements/1042"');
  const reqCode = text(req.match(/<code class="okf-ph-code"[^>]*>([\s\S]*?)<\/code>/i)?.[1] ?? '');
  for (const k of [...[...lines, reqCode].join('\n').matchAll(/(?:^|\s)([a-z_0-9]+):\s/g)].map((m) => m[1])) if (!['type', 'title', 'resource', 'pt8n_relations', 'rel', 'target'].includes(k)) fail(`#okf phones: a key the format does not have: "${k}"`);
  const full = sec.match(/<button\b[^>]*\bdata-okf-full\b[^>]*>/i)?.[0] ?? '';
  const fullId = attr(full, 'aria-controls');
  if (!full || attr(full, 'type') !== 'button' || attr(full, 'aria-expanded') !== 'false' || !fullId || !new RegExp(`<figure\\b[^>]*\\bid="${fullId}"[^>]*class="okf-file\\b`).test(sec)) fail('#okf phones: the whole file does not open on demand (button[data-okf-full] aria-expanded aria-controls → figure.okf-file)');
  // the tiles that travel into the files
  for (const k of ['cases/1101', 'requirements/1042']) if (!new RegExp(`class="[^"]*okf-tile[^"]*"[^>]*data-to="${k}"`).test(sec)) fail(`#okf phones: no tile with data-to="${k}" to travel into its file`);
  // CSS below 64rem, with JavaScript, on a screen
  const phoneM = (r) => r.media.some((q) => /(?:max-width:|width<=?)63\.99rem/.test(q.replace(/\s+/g, ''))) && onScreenOnly(r.media) && /^\.pt-js\b/.test(r.sel);
  const ph64 = cssRules.filter(phoneM);
  const has = (re, body) => ph64.some((r) => re.test(r.sel) && body.test(r.body));
  if (!has(/\.okf-stage$/, /touch-action:pan-y/)) fail('#okf phones: the stage does not keep vertical scrolling for swipes (touch-action: pan-y)');
  if (!has(/\.okf-stage$/, /min-height:var\(--okf-h/)) fail('#okf phones: the stage does not keep one height for the three moments (min-height: var(--okf-h))');
  if (!has(/\.okf-board$/, /overflow:visible/) || !has(/\.okf-board$/, /display:grid/)) fail('#okf phones: the plans still scroll sideways (.okf-board needs display: grid; overflow: visible)');
  if (!has(/\.okf-steps$/, /grid-template-columns:repeat\(3,/)) fail('#okf phones: the stepper is not one row of three equal segments');
  if (!has(/\.okf-step-t$/, /position:absolute/) || !has(/\.okf-step-s$/, /display:inline/)) fail('#okf phones: the stepper does not show the short labels and keep the full names for screen readers');
  const rem = (b) => Number(b.match(/(?:^|;)font-size:([\d.]+)rem/)?.[1] ?? NaN);
  for (const r of ph64.filter((r) => /okf-/.test(r.sel) && !Number.isNaN(rem(r.body)))) {
    const reading = /okf-(ph-note|ph-code|ph-sync|ph-link|okf|cap-1|lead|facts)\b/.test(r.sel);
    if (rem(r.body) < (reading ? 0.875 : 0.75)) fail(`#okf phones: "${r.sel}" is ${rem(r.body)}rem (reading text at least 0.875rem, labels 0.75rem)`);
  }
  // the script: a passive swipe that never prevents scrolling, travel with the Web Animations API, reduced motion read
  const okfJs = jsSources.find(([name, s]) => name !== 'index.html' && /data-okf-full|okf-fit/.test(s))?.[1] ?? '';
  if (!okfJs) fail('#okf phones: no script for the phone stage');
  else {
    if (!/touchstart/.test(okfJs) || !/touchend/.test(okfJs) || !/passive:\s*(?:!0|true)/.test(okfJs)) fail('#okf phones: no passive swipe (touchstart / touchend)');
    if (/preventDefault/.test(okfJs)) fail('#okf phones: the scene\'s script prevents a default (a swipe must never trap vertical scroll)');
    if (!/\.animate\(/.test(okfJs) || !/prefers-reduced-motion/.test(okfJs)) fail('#okf phones: the objects do not travel (Web Animations) or reduced motion is not read');
  }
}

// --- 21b. T12 fix 11: on phones the closing band's mark has its own space above the headline: in the flow (not
//          absolutely placed over the copy), in every mode (no rule hides it without JavaScript or under reduced motion)
{
  // a phone-width query, as written (max-width: 47.99rem) or as the build minifies it ((width<=47.99rem))
  const phone = (m) => m.some((q) => /(?:max-width:|width<=?)(4[0-7](\.\d+)?|[1-3]\d(\.\d+)?)rem/.test(q.replace(/\s+/g, '')));
  const pos = cssRules.filter((r) => /\.pt-logo--close\b/.test(r.sel) && !/::?(before|after)|\s(svg|img|canvas)|>/.test(r.sel) && /(?:^|;)position:/.test(r.body));
  const phonePos = pos.filter((r) => phone(r.media) || !r.media.some((q) => /min-width|width>=?/.test(q.replace(/\s+/g, ''))));
  const last = phonePos[phonePos.length - 1];
  const v = last?.body.match(/(?:^|;)position:([a-z]+)/)?.[1];
  if (!last || !phone(last.media) || !['static', 'relative'].includes(v)) fail(`closing band (T12 fix 11): on phones the mark is not in the flow above the headline (position ${v ?? 'unset'} from "${last?.sel ?? '-'}" ${last ? `in ${last.media.join(' / ') || 'no @media'}` : ''})`);
  const hidden = cssRules.filter((r) => /pt-logo--close|pt-close-logo/.test(r.sel) && !/\.pt-js\b/.test(r.sel) && !/svg|canvas|#/.test(r.sel) && hides(r.body));
  for (const r of hidden) fail(`closing band (T12 fix 11): "${r.sel}" hides the mark without JavaScript or under reduced motion`);
}

// --- 21c. T12 fix 13: when the trial starts is an open question: the closing band says only where to install it ----
{
  const close = body.match(/<section\b[^>]*class="[^"]*pt-close[\s\S]*?<\/section>/i)?.[0] ?? '';
  const p = text(close.match(/<div class="pt-close-copy">[\s\S]*?<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? '');
  if (p !== 'Install it from the Visual Studio Marketplace.') fail(`closing band (T12 fix 13): its line is not "Install it from the Visual Studio Marketplace." ("${p}")`);
  const md = existsSync(join(DIST, 'index.md')) ? readFileSync(join(DIST, 'index.md'), 'utf8') : '';
  for (const [where, t] of [['home page', text(body)], ['dist/index.md', md]]) if (/The trial starts when your team first opens it/.test(t)) fail(`${where} (T12 fix 13): still says "The trial starts when your team first opens it"`);
}

// --- 21d. T12 fix 18: the demo page never says 15456. T15: the demo no longer shows example 03's captures (user story
//          15546); it plays the landing's sample project, so it names user story #1048 instead (scripts/check-demo.mjs
//          checks the rest of the page) ---------------------------------------------------------------------------
{
  const demoFile = join(DIST, 'demo', 'index.html');
  const demo = existsSync(demoFile) ? readFileSync(demoFile, 'utf8').replace(/<script\b[\s\S]*?<\/script>/gi, '') : '';
  if (/15456/.test(demo)) fail(`demo page (T12 fix 18): says 15456 (${(demo.match(/15456/g) ?? []).length} times)`);
  if ((text(demo).match(/#1048\b/g) ?? []).length < 3) fail('demo page (T15): does not name user story #1048 in its text');
}

// --- report --------------------------------------------------------------------------------------
if (failures.length) {
  console.error(`check-landing: FAILED (${failures.length}) for ${BRAND} in ${DIST.slice(SITE_DIR.length + 1)}, base ${base}`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log(
  `check-landing: OK for ${BRAND} in ${DIST.slice(SITE_DIR.length + 1)}, base ${base} (1 h1, ${WAYFINDER.length} anchors, ${new Set(refs).size} refs, ` +
    `${HEADINGS.length} headings, ${cssSources.length} stylesheets clean, ${jsSources.length} scripts without autoplay/timers, ` +
    `copy and price checked, ${DISPLAY_EXPECTED} display headings)`
);
