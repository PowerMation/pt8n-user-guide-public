// Checks the built /demo/ page (T15, S16): a live PT8N window the visitor plays with, no captures. Node built-ins only.
//
//   npm run build && npm run check:demo
//   node scripts/check-demo.mjs --dist dist-bolt
//
// What it checks, in the built HTML (the server render, which is also what visitors without JavaScript get):
//   - no screenshots: no <img>, no capture frame, no image file referenced inside <main>
//   - the four tasks, as real buttons, in order, each with its title and its one benefit line (src/data/demo.mjs)
//   - the four conversations written out (no JavaScript): every message of each task's path, Alicia's answers and
//     the task's result line; each with its link to the matching guide section, which exists in the build
//   - the final actions: "Get it on the Marketplace" (the Marketplace listing) and the guide link, in the live part
//   - Start over and Try another task are buttons; the window has the Plan suites and Alicia tabs, the Checkout suite's
//     test cases table (#1101–#1106) and the live run dock
//   - "Scripted demo with sample data" once; no "real screens", no word on when the trial starts
//   - the page uses the width: no "On this page" column, no sidebar
//   - the old screenshot walkthrough (AliciaDemo.astro) is used nowhere, and the landing no longer calls the demo
//     "real screens"

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tasks, rows, note, finalAction } from '../src/data/demo.mjs';
import { turns } from '../src/data/alicia-demo.mjs';

const argOf = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const SITE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(SITE_DIR, argOf('dist') ?? 'dist');
const FILE = join(DIST, 'demo', 'index.html');
const HOME = join(DIST, 'index.html');

const failures = [];
const fail = (m) => failures.push(m);
if (!existsSync(FILE)) {
  console.error(`check-demo: ${FILE} not found; run npm run build first`);
  process.exit(1);
}

const decode = (s) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const text = (html) =>
  decode(
    html
      .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
/** markdown-ish script copy (**bold**, *italic*, `code`) as it reads on the page */
const plain = (md) => String(md).replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/[’‘]/g, "'");
/** the element that starts at `i` (its outer HTML), matching nested tags of the same name */
function elementAt(html, i) {
  const name = html.slice(i + 1).match(/^[a-z0-9-]+/i)[0];
  const re = new RegExp(`<(/?)${name}\\b[^>]*>`, 'gi');
  re.lastIndex = i;
  let depth = 0;
  for (let m; (m = re.exec(html)); ) {
    if (m[0].endsWith('/>')) continue;
    depth += m[1] ? -1 : 1;
    if (depth === 0) return html.slice(i, re.lastIndex);
  }
  return html.slice(i);
}
const byAttr = (html, attr, value) => {
  const i = html.search(new RegExp(`<[a-z][a-z0-9-]*\\b[^>]*\\s${attr}${value === undefined ? '' : `="${value}"`}[\\s>/][^>]*>|<[a-z][a-z0-9-]*\\b[^>]*\\s${attr}${value === undefined ? '' : `="${value}"`}>`, 'i'));
  return i < 0 ? '' : elementAt(html, i);
};

const html = readFileSync(FILE, 'utf8');
const noScript = (h) => h.replace(/<script\b[\s\S]*?<\/script>/gi, '');
const base = (() => {
  const href = html.match(/<link rel="icon"[^>]*href="([^"]*)"/)?.[1];
  return process.env.SITE_BASE ?? (href ? href.replace(/[^/]*$/, '') : '/');
})();
const main = html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? '';
if (!main) fail('no <main> on the demo page');
const root = byAttr(main, 'data-dm');
if (!root) fail('the live demo (an element with data-dm) is missing');

// 1. no screenshots
const imgs = main.match(/<img\b[^>]*>/gi) ?? [];
if (imgs.length) fail(`${imgs.length} <img> in the demo page's main (no captures: the window is live)`);
if (/\bpt-cap\b|data-pt-cap|Show full capture/.test(noScript(main))) fail('a capture frame (pt-cap / "Show full capture") is still on the demo page');
const files = main.match(/[\w/.-]+\.(?:png|jpe?g|webp|avif|gif)\b/gi) ?? [];
if (files.length) fail(`image files referenced in the demo page's main: ${[...new Set(files)].join(', ')}`);

// 2. the four tasks, as buttons, in order
const taskButtons = [...root.matchAll(/<button\b[^>]*\sdata-dm-task="([^"]+)"[^>]*>([\s\S]*?)<\/button>/gi)];
const ids = taskButtons.map((m) => m[1]);
if (JSON.stringify(ids) !== JSON.stringify(tasks.map((t) => t.id))) fail(`the task buttons are not ${JSON.stringify(tasks.map((t) => t.id))} (found ${JSON.stringify(ids)})`);
for (const t of tasks) {
  const b = taskButtons.find((m) => m[1] === t.id);
  if (!b) continue;
  const tt = text(b[2]);
  if (!tt.includes(plain(t.title))) fail(`task ${t.id}: its button does not say "${t.title}"`);
  if (!tt.includes(plain(t.benefit))) fail(`task ${t.id}: its button has no benefit line "${t.benefit}"`);
  if (!/\stype="button"/.test(b[0])) fail(`task ${t.id}: its button has no type="button"`);
}

// 3. the four conversations, written out (no JavaScript), each with its result and its guide link
const dist = (href) => {
  const [path, hash] = href.slice(base.length).split('#');
  const file = join(DIST, path, 'index.html');
  return { file, hash, ok: existsSync(file) && (!hash || readFileSync(file, 'utf8').includes(`id="${hash}"`)) };
};
for (const t of tasks) {
  const sec = byAttr(main, 'data-dm-static', t.id);
  if (!sec) {
    fail(`no-JS: no conversation written out for task ${t.id} (data-dm-static="${t.id}")`);
    continue;
  }
  const st = text(sec);
  if (!st.includes(plain(t.title))) fail(`no-JS ${t.id}: the section does not name the task "${t.title}"`);
  for (const id of t.path) {
    const turn = turns[id];
    if (!st.includes(plain(turn.ask))) fail(`no-JS ${t.id}: the message "${turn.ask}" is missing`);
    for (const step of turn.steps) {
      if (!step.alicia) continue;
      const first = step.alicia.find((b) => b.h || b.p);
      const words = plain(first.h ?? first.p).replace(/\{suiteCount\}/g, String(rows.length)).split(' ').slice(0, 5).join(' ');
      if (!st.includes(words.replace(/\s+$/, ''))) fail(`no-JS ${t.id}: Alicia's answer starting "${words}" is missing`);
    }
  }
  const resultEl = byAttr(sec, 'data-dm-result');
  if (!resultEl || !text(resultEl).includes(plain(t.result))) fail(`no-JS ${t.id}: the result line "${t.result}" is missing`);
  const guide = [...sec.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)].find((m) => text(m[2]).includes(plain(t.guide[0])));
  const want = `${base}${t.guide[1].replace(/^\//, '')}`;
  if (!guide) fail(`no-JS ${t.id}: no link "${t.guide[0]}"`);
  else if (decode(guide[1]) !== want) fail(`no-JS ${t.id}: the guide link goes to ${guide[1]}, not ${want}`);
  else if (!dist(want).ok) fail(`no-JS ${t.id}: the guide link ${want} does not lead to a page and heading in the build`);
}
// the specific outcomes, in the no-JS results
const staticText = text(byAttr(main, 'data-dm-static-all') || '');
for (const s of ['#1107', '#1108', '#1109', '#1048', 'Duplicate Of', '[1105 duplicate] Guest checkout with a new card', 'TM-1101.spec.ts', 'Staging', 'Passed'])
  if (!staticText.includes(s)) fail(`no-JS: the written-out results do not show "${s}"`);

// 4. the final actions: the Marketplace and the guide section, in the live part and once more after the conversations
const finals = [...main.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)].filter((m) => text(m[2]) === finalAction.label);
if (!finals.length) fail(`no "${finalAction.label}" link`);
for (const f of finals) if (decode(f[1]) !== finalAction.href) fail(`"${finalAction.label}" goes to ${f[1]}, not ${finalAction.href}`);
const liveFinal = byAttr(root, 'data-dm-final');
if (!liveFinal || !text(liveFinal).includes(finalAction.label)) fail(`the live demo has no final block (data-dm-final) with "${finalAction.label}"`);
else if (!/<a\b[^>]*\sdata-dm-guide\b/.test(liveFinal)) fail('the live final block has no link to the guide section (data-dm-guide)');

// 5. guidance controls are buttons; the window is the product's
for (const [attr, label] of [['data-dm-restart', 'Start over'], ['data-dm-another', 'Try another task']]) {
  const b = root.match(new RegExp(`<([a-z]+)\\b[^>]*\\s${attr}\\b[^>]*>([\\s\\S]*?)</\\1>`, 'i'));
  if (!b) fail(`no "${label}" control (${attr})`);
  else if (b[1].toLowerCase() !== 'button' || text(b[2]) !== label) fail(`"${label}" is not a <button> labelled "${label}" (found <${b[1]}> "${text(b[2])}")`);
}
const win = byAttr(root, 'data-dm-win');
if (!win) fail('the PT8N window (data-dm-win) is missing');
for (const tab of ['Plan suites', 'Alicia']) if (!new RegExp(`class="ac-tab-text"[^>]*>${tab}<`).test(win)) fail(`the window has no "${tab}" tab`);
const table = byAttr(win, 'data-dm-table');
if (!table) fail('the test cases table (data-dm-table) is missing');
for (const r of rows) if (!new RegExp(`data-dm-row="${r.id}"`).test(table)) fail(`the test cases table has no row #${r.id}`);
for (const h of ['Id', 'Test case name', 'State', 'Outcome', 'Environment']) if (!new RegExp(`<th\\b[^>]*>\\s*${h}\\s*</th>`).test(table)) fail(`the test cases table has no "${h}" column`);
if (!/\sdata-dm-dock\b/.test(win)) fail('the live run dock (data-dm-dock) is missing');
if (!/<button\b[^>]*\sdata-dm-send\b/.test(win)) fail('the send control is not a button (data-dm-send)');
if (!/<textarea\b[^>]*\sreadonly\b/.test(win)) fail('the chat input is not a read-only textarea');

// 6. copy: the note once, nothing about real screens or when the trial starts
const pageText = text(main);
const notes = pageText.split(note).length - 1;
if (notes !== 1) fail(`"${note}" is on the page ${notes} times (expected once)`);
if (/real screen/i.test(pageText)) fail('the demo page still says "real screen(s)"');
if (/trial starts|starts? (?:the|your) trial/i.test(pageText)) fail('the demo page says when the trial starts');
if (/\bt8n\b/.test(pageText.replace(/pt8n/gi, ''))) fail('the demo page says "t8n" (the name is PT8N)');

// 7. the page uses the width
if (/<html\b[^>]*\sdata-has-toc\b/.test(html) || /On this page/.test(text(html))) fail('the demo page still has the "On this page" column');
if (/<html\b[^>]*\sdata-has-sidebar\b/.test(html)) fail('the demo page still has the sidebar');

// 8. the old walkthrough is gone; the landing does not call the demo "real screens"
const srcDir = join(SITE_DIR, 'src');
const users = readdirSync(srcDir, { withFileTypes: true, recursive: true })
  .filter((e) => e.isFile() && /\.(astro|mdx?|ts|mjs)$/.test(e.name))
  .map((e) => join(e.parentPath, e.name))
  .filter((f) => /import\s+AliciaDemo\b|<AliciaDemo\b/.test(readFileSync(f, 'utf8')));
if (users.length) fail(`the old screenshot walkthrough (AliciaDemo) is still used in ${users.map((f) => f.slice(SITE_DIR.length + 1)).join(', ')}`);
if (existsSync(HOME)) {
  const home = readFileSync(HOME, 'utf8');
  const links = [...home.matchAll(/<a\b[^>]*href="([^"]*\/demo\/)"[^>]*>([\s\S]*?)<\/a>/gi)].map((m) => text(m[2]));
  for (const l of links) if (/real/i.test(l)) fail(`home page: a link to the demo says "${l}"`);
  if (/real screen/i.test(text(home))) fail('home page: still says "real screen(s)"');
}

if (failures.length) {
  console.error(`check-demo: FAILED (${failures.length}) in ${DIST.slice(SITE_DIR.length + 1)}, base ${base}`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log(
  `check-demo: OK in ${DIST.slice(SITE_DIR.length + 1)}, base ${base} (${tasks.length} tasks, ${tasks.reduce((a, t) => a + t.path.length, 0)} messages written out, ` +
    `${rows.length} test cases in the table, no captures, the note once, final actions and guide links resolved)`
);
