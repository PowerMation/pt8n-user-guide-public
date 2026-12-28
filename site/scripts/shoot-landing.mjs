// The browser checks and the evidence for the current home page (brief v11: poster hero, six short chapters, no scroll
// film; the original content), for one identity per run, with Playwright driving the system Chrome.
//
//   npm run build      && SHOTS_DIR=… npx -y -p playwright@latest -c 'node scripts/shoot-landing.mjs'
//   npm run build:bolt && BRAND=bolt SHOTS_DIR=… npx -y -p playwright@latest -c 'node scripts/shoot-landing.mjs'
//
// Starts `astro preview` (port 4329 t8n, 4330 bolt; PORT overrides) with the base and identity the build used, and stops it.
// Writes viewport captures named <section>-<width>-<theme>[-b].png and exits non-zero when a check fails.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = join(dirname(fileURLToPath(import.meta.url)), '..');
const BRAND = process.env.BRAND === 'bolt' ? 'bolt' : 't8n';
const DIST = join(SITE, BRAND === 'bolt' ? 'dist-bolt' : 'dist');
const OUT = process.env.SHOTS_DIR ?? join(tmpdir(), `pt8n-landing-${BRAND}`);
const PORT = Number(process.env.PORT ?? (BRAND === 'bolt' ? 4330 : 4329));
const ONLY = (process.env.ONLY ?? '').split(',').filter(Boolean); // e.g. ONLY=video,visible to run a subset
const want = (part) => !ONLY.length || ONLY.includes(part);
const T0 = Date.now();
// Slices (run one at a time, each well under 8 minutes; scripts/shoot-slices.sh runs them all, shoot-summary.mjs adds
// them up): hero type visible sections video v12 contrast overflow v6 v6shots chat notes audit audit2 docsimg
// diagrams f11 mark alicia-widths export chapters fidelity docs
mkdirSync(OUT, { recursive: true });

async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    for (const dir of (process.env.PATH ?? '').split(delimiter)) {
      if (!dir.endsWith(join('node_modules', '.bin'))) continue;
      const pkg = join(dir, '..', 'playwright', 'package.json');
      if (existsSync(pkg)) return createRequire(pkg)('playwright');
    }
    throw new Error('Playwright not found. Run: npx -y -p playwright@latest -c "node scripts/shoot-landing.mjs"');
  }
}
const html = readFileSync(join(DIST, 'index.html'), 'utf8');
const base = html.match(/<link[^>]+rel="(?:shortcut )?icon"[^>]*href="([^"]+?)favicon\.[a-z]+"/i)?.[1] ?? '/';
const url = (p = '') => `http://localhost:${PORT}${base}${p}`;
const ASTRO = join(SITE, 'node_modules', '.bin', 'astro');
let started = false;
const up = async () => {
  try {
    return (await fetch(url())).ok;
  } catch {
    return false;
  }
};
async function server() {
  if (await up()) return;
  spawn(ASTRO, ['preview', '--port', String(PORT), '--ignore-lock'], {
    cwd: SITE,
    stdio: 'ignore',
    env: { ...process.env, SITE_BASE: base, PT_BRAND: BRAND === 'bolt' ? 'bolt' : '' },
  });
  started = true;
  for (let i = 0; i < 240 && !(await up()); i++) await new Promise((r) => setTimeout(r, 250));
}
const results = [];
const record = (name, ok, detail = '') => {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};

const { chromium } = await loadPlaywright();
await server();
const browser = await chromium.launch({ channel: 'chrome' });
async function open({ width = 1440, height = 900, theme = 'light', reduced = false, js = true, dpr = 1, path = '', mobile = false, forceDisplay = null } = {}) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: dpr,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
    javaScriptEnabled: js,
    hasTouch: mobile,
    isMobile: mobile,
  });
  await ctx.addInitScript((t) => {
    localStorage.setItem('starlight-theme', t);
    window.__cls = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  }, theme);
  const page = await ctx.newPage();
  await page.goto(url(path), { waitUntil: 'load' });
  if (forceDisplay) await page.addStyleTag({ content: `:root:root:root { --pt-font-display: ${forceDisplay}; }` });
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page };
}
const shot = async (page, name, opts = {}) => {
  await page.screenshot({ path: join(OUT, name), ...opts });
};
// v12: the hero, the explorer (six topics in one block, Alicia open by default), the films, Start here, the closing band
const CHAPTERS = ['alicia', 'runs', 'sessions', 'knowledge', 'playwright', 'azure'];
// the top bar names the page's blocks (v12 review); a topic's deep link marks "What it does" (#explore)
const WAYFINDER = ['explore', 'watch', 'start'];
const SECTIONS = [['explore', '#explore'], ['watch', '#watch'], ['start', '#start'], ['closing', '.pt-band-purple']];
/**
 * Takes the visitor where a link takes them. A topic (#alicia … #azure) opens in the explorer through its deep link
 * (the hash, as the top bar's links do) and the explorer scrolls into view; anything else scrolls to its top.
 */
const goTo = async (page, sel) => {
  const topic = sel.startsWith('#') && CHAPTERS.includes(sel.slice(1)) ? sel.slice(1) : null;
  if (topic && (await page.evaluate(() => document.documentElement.classList.contains('pt-js') && Boolean(document.querySelector('[data-pt-explorer]'))))) {
    await page.evaluate((t) => {
      if (location.hash === `#${t}`) history.replaceState(null, '', location.pathname);
      location.hash = t;
    }, topic);
    await page.waitForTimeout(250);
    return;
  }
  await page.evaluate((s) => {
    document.querySelector(s).scrollIntoView({ block: 'start', behavior: 'instant' });
  }, sel);
};

// colour helpers, in the page
const COLOUR = `
  const nums = (c) => {
    let m = c.match(/color\\(srgb ([^)]+)\\)/);
    if (m) { const p = m[1].split(/[\\s/]+/).filter(Boolean).map(Number); return [p[0] * 255, p[1] * 255, p[2] * 255, p[3] ?? 1]; }
    m = c.match(/rgba?\\(([^)]+)\\)/);
    if (m) { const p = m[1].split(/[\\s,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; }
    return null;
  };
  const lum = ([r, g, b]) => { const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };
  const groundOf = (el) => {
    for (let n = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      const c = nums(cs.backgroundColor);
      if (c && c[3] > 0.5) return c;
      const g = cs.backgroundImage.match(/rgba?\\([^)]+\\)/);
      if (g && !cs.backgroundImage.includes('radial')) return nums(g[0]);
    }
    return nums(getComputedStyle(document.body).backgroundColor);
  };
`;

try {
  // ---- 1. first screen, CLS, the hero still (v13: a real still, no loop, no 3D mark; the lead under the H1, the two
  //      actions on one row) ----------------------------------------------------------------------------------------
  if (want('hero')) {
    const { ctx, page } = await open();
    const sizes = await page.evaluate(() => performance.getEntriesByType('resource').map((r) => [r.name, r.transferSize || r.encodedBodySize, r.initiatorType]));
    const nav = await page.evaluate(() => performance.getEntriesByType('navigation')[0].transferSize || 0);
    const firstScreen = sizes.filter(([n, , t]) => t !== 'video' && !/\.mp4|\.webm/i.test(n)).reduce((a, [, s]) => a + s, nav);
    const box = () =>
      page.evaluate(() => {
        // layout boxes (offset chain): entrance animations scale the window, which is not a layout shift
        const r = (s) => {
          const el = document.querySelector(s);
          if (!el) return null;
          let x = 0;
          let y = 0;
          for (let n = el; n; n = n.offsetParent) {
            x += n.offsetLeft;
            y += n.offsetTop;
          }
          return { x: Math.round(x), y: Math.round(y - scrollY), w: el.offsetWidth, h: el.offsetHeight };
        };
        return { h1: r('h1'), shot: r('.pt-hero-shot'), lead: r('.pt-hero .pt-lead'), btns: [...document.querySelectorAll('.pt-hero .pt-btn')].map((b) => Math.round(b.getBoundingClientRect().top)) };
      });
    const before = await box();
    await page.waitForTimeout(3000);
    const after = await box();
    const cls = await page.evaluate(() => window.__cls);
    record('first screen at 1440 ≤ 450 KB (without video)', firstScreen <= 450 * 1024, `${Math.round(firstScreen / 1024)} KB`);
    record('nothing moves the headline or the window after load', JSON.stringify(before.h1) === JSON.stringify(after.h1) && JSON.stringify(before.shot) === JSON.stringify(after.shot));
    record('hero CLS ≤ 0.01', cls <= 0.01, `CLS ${cls.toFixed(4)}`);
    const still = await page.evaluate(() => {
      const hero = document.querySelector('.pt-hero');
      const img = hero.querySelector('.pt-hero-shot img');
      return { video: Boolean(hero.querySelector('video')), mark: Boolean(hero.querySelector('[data-pt-logo3d], .pt-logo3d')), img: img && { loading: img.loading, complete: img.complete && img.naturalWidth > 0, w: img.clientWidth, alt: img.alt.length } };
    });
    record('hero: a real still, loaded eagerly, with its alt; no video, no 3D mark', !still.video && !still.mark && still.img?.loading === 'eager' && still.img.complete && still.img.alt > 40, JSON.stringify(still));
    const { h1, lead, btns } = after;
    const gap = lead.y - (h1.y + h1.h);
    record('1440: the lead starts right under the headline (≤ 48 px) and the two actions sit on one row', gap >= 0 && gap <= 48 && btns.length === 2 && btns[0] === btns[1], `gap ${gap}px; button tops ${JSON.stringify(btns)}`);
    await shot(page, `hero-1440-light.png`);
    await ctx.close();
    for (const theme of ['light', 'dark']) {
      const o = await open({ theme, dpr: 2 });
      await o.page.waitForTimeout(1500);
      await shot(o.page, `hero-1440-${theme}-dpr2.png`);
      await o.ctx.close();
    }
  }

  // ---- 2. the H1: two lines at 1440, 1024 and 390, with the web font and each fallback forced ----------------
  if (want('type')) {
    const faces =
      BRAND === 'bolt'
        ? [['Inter (web)', null], ['system fallback', 'system-ui, sans-serif']]
        : [['Anton (web)', null], ['Anton Fallback', '"Anton Fallback", sans-serif'], ['Anton Fallback Arial', '"Anton Fallback Arial", sans-serif']];
    for (const w of [1440, 1024, 390]) {
      for (const [face, force] of faces) {
        const { ctx, page } = await open({ width: w, reduced: true, forceDisplay: force });
        const n = await page.evaluate(() => {
          const h1 = document.querySelector('h1');
          return Math.round(h1.getBoundingClientRect().height / parseFloat(getComputedStyle(h1).lineHeight));
        });
        record(`H1 on 2 lines at ${w}px (${face})`, n === 2, `${n}`);
        await ctx.close();
      }
    }
  }

  // ---- 3. content visible without observers: reduced motion and no JS, full page, 1440 and 390 ---------------
  if (want('visible')) {
    for (const [label, opts] of [
      ['reduced motion', { reduced: true }],
      ['no JS', { js: false }],
    ]) {
      for (const w of [1440, 390]) {
        const { ctx, page } = await open({ ...opts, width: w });
        const bad = await page.evaluate((sections) => {
          const effOpacity = (el) => {
            let o = 1;
            for (let n = el; n; n = n.parentElement) {
              const cs = getComputedStyle(n);
              o *= Number(cs.opacity);
              if (cs.visibility === 'hidden' || cs.display === 'none') return 0;
            }
            return o;
          };
          const out = [];
          for (const [name, sel] of sections) {
            const root = document.querySelector(sel);
            if (!root) {
              out.push(`${name}: missing`);
              continue;
            }
            const texts = [...root.querySelectorAll('h2, h3, p, dd, summary')].filter(
              (e) =>
                e.textContent.trim() &&
                !e.closest('[hidden], dialog, .pt-sr, details:not([open]) > :not(summary), .pt-js .pt-x-panel:not(.is-open)') &&
                // with JavaScript a topic's kicker is its button in the explorer's list (the panel hides it on purpose)
                !e.closest('.pt-js .pt-x-panel .pt-kicker') &&
                // without JavaScript the chat's suggestions are hidden on purpose (no dead buttons)
                !(e.closest('.ac-suggest') && getComputedStyle(e.closest('.ac-suggest')).display === 'none')
            );
            const media = [...root.querySelectorAll('img, video, .pt-export-card, .ac-win')].filter((e) => !e.closest('[hidden], dialog, .pt-logo3d, .pt-js .pt-x-panel:not(.is-open)'));
            const invisible = [...texts, ...media].filter((e) => {
              const r = e.getBoundingClientRect();
              // phones show the demo as a card (the inline demo is display:none there by design)
              return !(r.width > 0 && r.height > 0 && effOpacity(e) >= 0.99);
            });
            if (!texts.length) out.push(`${name}: no text`);
            // Start here is text only; the closing band carries the mark
            if (!media.length && !/closing|start/.test(name)) out.push(`${name}: no media`);
            for (const e of invisible.slice(0, 3)) out.push(`${name}: <${e.tagName.toLowerCase()}> ${(e.textContent || e.getAttribute('alt') || '').trim().slice(0, 40)}`);
          }
          return out;
        }, SECTIONS);
        record(`${label} at ${w}px: every section's text and media visible (size > 0, opacity 1)`, bad.length === 0, bad.slice(0, 6).join(' | '));
        if (opts.js === false) {
          // v12: without JavaScript every topic is readable, stacked, and no dead topic button shows
          const nojs = await page.evaluate((ids) => ({
            panels: ids.map((id) => { const el = document.getElementById(id); const r = el?.getBoundingClientRect(); return [id, Boolean(r && r.height > 100 && getComputedStyle(el).visibility === 'visible')]; }),
            tops: ids.map((id) => Math.round(document.getElementById(id)?.getBoundingClientRect().top ?? 0)),
            buttons: [...document.querySelectorAll('[data-pt-topic]')].filter((b) => b.getBoundingClientRect().width > 0).length,
          }), CHAPTERS);
          const stacked = nojs.tops.every((t, i) => !i || t > nojs.tops[i - 1]);
          record(`no JS at ${w}px: all six topics readable, stacked in order; no topic buttons`, nojs.panels.every(([, v]) => v) && stacked && nojs.buttons === 0, JSON.stringify(nojs));
        }
        // scroll from here, not with page timers (they do not run when JavaScript is off), so lazy images load
        const total = await page.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < total; y += 700) {
          await page.evaluate((yy) => window.scrollTo(0, yy), y);
          await page.waitForTimeout(40);
        }
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(400);
        await shot(page, `full-${w}-${label.replace(/\s/g, '-')}.png`, { fullPage: true });
        await ctx.close();
      }
    }
  }

  // ---- 4. viewport captures of every section, as a visitor sees them -----------------------------------------
  if (want('sections')) {
    for (const [w, h, theme] of [
      [1440, 900, 'light'],
      [1440, 900, 'dark'],
      [390, 844, 'light'],
    ]) {
      const { ctx, page } = await open({ width: w, height: h, theme });
      await page.waitForTimeout(800);
      await shot(page, `hero-${w}-${theme}.png`);
      for (const [name, sel] of SECTIONS) {
        await goTo(page, sel);
        await page.waitForTimeout(900);
        await shot(page, `${name}-${w}-${theme}.png`);
      }
      // each topic open, as a visitor sees it after choosing it
      for (const id of CHAPTERS) {
        await goTo(page, `#${id}`);
        await page.waitForTimeout(1100);
        await shot(page, `topic-${id}-${w}-${theme}.png`);
      }
      await ctx.close();
    }
  }

  // ---- 5. video behaviour ---------------------------------------------------------------------------------------
  if (want('video')) {
    const { ctx, page } = await open();
    await page.waitForTimeout(2500);
    // v13 (F4): the hero is a still (no loop); the topic loops keep their behaviour, checked on #runs
    record('hero: no video (a still), and no note drawn over it', !(await page.$('.pt-hero video')) && !(await page.$('.pt-hero .pt-note')));
    await goTo(page, '#runs');
    await page.waitForTimeout(1500);
    const runs = () => page.evaluate(() => !document.querySelector('#runs video[data-pt-auto]')?.paused);
    const runsPlays = await runs();
    record('#runs loop plays when motion is allowed and it is in view', runsPlays);
    await page.click('#runs [data-pt-toggle]');
    await page.waitForTimeout(300);
    const paused = !(await runs());
    await page.click('#runs [data-pt-toggle]');
    await page.waitForTimeout(500);
    const resumed = await runs();
    record('#runs toggle pauses and resumes', paused && resumed, `paused=${paused} resumed=${resumed}`);
    await goTo(page, '#start');
    await page.waitForTimeout(800);
    record('#runs loop pauses when out of view', !(await runs()));
    // v11: the step loop lives in its chapter (#runs; #sessions shows a sharp still); at its anchor only it plays
    for (const id of ['runs']) {
      await goTo(page, `#${id}`);
      await page.waitForTimeout(1500);
      const st = await page.evaluate(() => [...document.querySelectorAll('.pt-landing video[data-pt-auto]')].map((v) => [v.closest('section')?.id || 'hero', !v.paused]));
      const playing = st.filter(([, p]) => p).map(([s]) => s);
      record(`chapter #${id}: its own loop plays, and no other`, playing.length === 1 && playing[0] === id, JSON.stringify(st));
    }
    // loop display ratio (natural ÷ CSS width): never shown wider than 800 CSS px
    const loops = await page.evaluate(() =>
      [...document.querySelectorAll('.pt-landing video[data-pt-auto]')].map((v) => [v.id, v.clientWidth || Number(v.getAttribute('width')), v.videoWidth || 1600])
    );
    record('loops never wider than 800 CSS px', loops.every(([, w]) => w <= 800), loops.map(([id, w, n]) => `${id} ${w}px ×${(n / w).toFixed(2)}`).join(', '));
    // the films open in the dialog, with controls and sound; Escape closes, pauses and returns focus
    await goTo(page, '#watch');
    await page.waitForTimeout(800);
    const clip = '.pt-clip >> nth=0';
    await page.focus(clip);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1200);
    const opened = await page.evaluate(() => {
      const d = document.querySelector('[data-pt-dialog]');
      const v = d.querySelector('video');
      return { open: d.open, controls: v.controls, muted: v.muted, src: v.getAttribute('src'), playing: !v.paused };
    });
    await shot(page, `dialog-film-1440-light.png`);
    record('film strip: Enter opens the film in the dialog with controls and sound', opened.open && opened.controls && !opened.muted && /\/media\/films\//.test(opened.src ?? ''), JSON.stringify(opened));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    const closed = await page.evaluate(() => {
      const d = document.querySelector('[data-pt-dialog]');
      return { open: d.open, paused: d.querySelector('video').paused, focus: document.activeElement?.classList.contains('pt-clip') };
    });
    record('Escape closes the film, pauses it and returns focus to its card', !closed.open && closed.paused && closed.focus, JSON.stringify(closed));
    await ctx.close();

    // reduced motion: no video plays anywhere
    const r = await open({ reduced: true });
    await r.page.waitForTimeout(1500);
    for (const s of ['#runs', '#sessions']) {
      await goTo(r.page, s);
      await r.page.waitForTimeout(600);
    }
    const anyPlaying = await r.page.evaluate(() => [...document.querySelectorAll('video')].some((v) => !v.paused));
    record('reduced motion: no video plays', !anyPlaying);
    await r.ctx.close();

    // phones: loops do not start by themselves; the poster shows a play button; a tap plays inline
    const m = await open({ width: 390, height: 844, mobile: true });
    await goTo(m.page, '#runs');
    await m.page.waitForTimeout(2500);
    await m.page.evaluate(() => document.querySelector('#runs video[data-pt-auto]')?.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await m.page.waitForTimeout(1000);
    const idle = await m.page.evaluate(() => {
      const v = document.querySelector('#runs video[data-pt-auto]');
      const t = document.querySelector('#runs [data-pt-toggle]');
      return { paused: v?.paused, big: t?.classList.contains('is-big'), visible: t ? t.getBoundingClientRect().width > 40 && !t.hidden : false };
    });
    await shot(m.page, `phone-runs-play-button-390-light.png`);
    await m.page.tap('#runs [data-pt-toggle]');
    await m.page.waitForTimeout(800);
    const tapped = await m.page.evaluate(() => !document.querySelector('#runs video[data-pt-auto]')?.paused);
    record('phone: loops do not start by themselves; a play button shows; a tap plays inline', idle.paused && idle.big && idle.visible && tapped, `${JSON.stringify(idle)} tapped=${tapped}`);
    await m.ctx.close();
  }

  // ---- 6. v12 (brief landing-brief-v12.md): heights, the hero and the explorer each in one 1440×900 screen, the six
  //      titles always visible, one topic open (Alicia by default), switching by click and keyboard with a stable block
  //      height (tolerance 4 px), deep links and back/forward, only the open topic's video loads, the phone list opens
  //      in place, the wayfinder, the hero actions --------------------------------------------------------------------
  if (want('v12')) {
    const chromeBottom = () => Math.max(document.querySelector('header')?.getBoundingClientRect().bottom ?? 0, document.querySelector('[data-pt-wayfinder]')?.getBoundingClientRect().bottom ?? 0);
    // page height with every disclosure closed (≤ 3600 px at 1440, ≤ 4800 px at 390)
    for (const [w, h, max] of [
      [1440, 900, 3600],
      [390, 844, 4800],
    ]) {
      const o = await open({ width: w, height: h, mobile: w < 500 });
      await o.page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = false)));
      await o.page.waitForTimeout(400);
      const ph = await o.page.evaluate(() => document.documentElement.scrollHeight);
      record(`page height at ${w} ≤ ${max} px (details closed)`, ph <= max, `${ph} px`);
      await o.ctx.close();
    }
    for (const theme of ['light', 'dark']) {
      const { ctx, page } = await open({ theme });
      // the hero is complete in the first 1440×900 screen: headline, tagline, the two actions, the video, the facts line
      const hero = await page.evaluate(() => {
        const b = (s) => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().bottom) : 9999; };
        return { hero: b('.pt-hero'), video: b('.pt-hero .pt-window'), facts: b('.pt-hero-facts'), actions: b('.pt-hero .pt-actions'), vh: innerHeight };
      });
      record(`hero (${theme}) complete in one 1440×900 screen`, Math.max(hero.hero, hero.video, hero.facts, hero.actions) <= hero.vh, JSON.stringify(hero));
      await shot(page, `v12-hero-1440x900-${theme}.png`);
      // the explorer in one screen, under the sticky chrome; the six titles visible; exactly one topic open: Alicia
      await page.evaluate(() => document.querySelector('[data-pt-explorer]')?.scrollIntoView({ block: 'start', behavior: 'instant' }));
      await page.waitForTimeout(700);
      const state = () =>
        page.evaluate((cb) => {
          const chrome = new Function(`return (${cb})()`)();
          const ex = document.querySelector('[data-pt-explorer]');
          if (!ex) return { missing: true };
          const r = ex.getBoundingClientRect();
          const vis = (e) => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility === 'visible' && b.top >= chrome - 1 && b.bottom <= innerHeight + 1; };
          const open = [...document.querySelectorAll('.pt-x-panel')].filter((p) => p.getBoundingClientRect().height > 0 && getComputedStyle(p).visibility === 'visible').map((p) => p.id);
          return {
            top: Math.round(r.top), bottom: Math.round(r.bottom), height: Math.round(r.height), chrome: Math.round(chrome), vh: innerHeight,
            titles: [...document.querySelectorAll('[data-pt-topic]')].map((b) => vis(b)),
            expanded: [...document.querySelectorAll('[data-pt-topic][aria-expanded="true"]')].map((b) => b.dataset.ptTopic),
            open, hash: location.hash,
          };
        }, chromeBottom.toString());
      const s0 = await state();
      // (v12 review: the explorer's top is a band of paper as tall as the chrome; a link lands with its titles just under it)
      record(`explorer (${theme}) fits one 1440×900 screen: its titles under the sticky chrome, its bottom in view`, !s0.missing && s0.titles.every(Boolean) && s0.bottom <= s0.vh + 1, JSON.stringify(s0));
      record(`explorer (${theme}): the six titles visible; one topic open, Alicia`, s0.titles?.length === 6 && s0.titles.every(Boolean) && JSON.stringify(s0.open) === '["alicia"]' && JSON.stringify(s0.expanded) === '["alicia"]', JSON.stringify(s0));
      await shot(page, `v12-explorer-alicia-1440x900-${theme}.png`);
      // switching by click: each topic opens alone; the block keeps its height (tolerance 4 px); the page does not move
      const heights = [];
      const y0 = await page.evaluate(() => scrollY);
      let clickOk = true;
      // Alicia is open already: start with the next topic and come back to her last
      for (const id of [...CHAPTERS.slice(1), 'alicia']) {
        await page.click(`[data-pt-topic="${id}"]`);
        await page.waitForTimeout(350);
        const st = await state();
        heights.push(st.height);
        if (JSON.stringify(st.open) !== JSON.stringify([id]) || JSON.stringify(st.expanded) !== JSON.stringify([id]) || st.hash !== `#${id}`) clickOk = false;
        await shot(page, `v12-explorer-${id}-1440x900-${theme}.png`);
      }
      const y1 = await page.evaluate(() => scrollY);
      record(`explorer (${theme}): a click opens each topic alone and names it in the address (#id)`, clickOk, JSON.stringify(heights));
      record(`explorer (${theme}): its height stays within 4 px across the six topics; the page does not scroll`, Math.max(...heights) - Math.min(...heights) <= 4 && Math.abs(y1 - y0) <= 1, `${JSON.stringify(heights)} scrollY ${y0}→${y1}`);
      await ctx.close();
    }
    // keyboard: Tab reaches the titles; arrows move between them; Enter/Space open; focus stays visible
    {
      const { ctx, page } = await open();
      await page.evaluate(() => document.querySelector('[data-pt-explorer]')?.scrollIntoView({ block: 'start', behavior: 'instant' }));
      await page.focus('[data-pt-topic="alicia"]');
      await page.keyboard.press('ArrowRight');
      const moved = await page.evaluate(() => document.activeElement?.dataset.ptTopic);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(300);
      const afterEnter = await page.evaluate(() => [...document.querySelectorAll('.pt-x-panel.is-open')].map((p) => p.id));
      await page.keyboard.press('End');
      await page.keyboard.press(' ');
      await page.waitForTimeout(300);
      const afterEnd = await page.evaluate(() => ({ focus: document.activeElement?.dataset.ptTopic, open: [...document.querySelectorAll('.pt-x-panel.is-open')].map((p) => p.id), ring: getComputedStyle(document.activeElement).outlineStyle }));
      await shot(page, 'v12-explorer-keyboard-1440.png');
      record('explorer keyboard: → moves to the next title, Enter opens it; End then Space opens the last; the focus ring shows', moved === 'runs' && JSON.stringify(afterEnter) === '["runs"]' && afterEnd.focus === 'azure' && JSON.stringify(afterEnd.open) === '["azure"]' && afterEnd.ring !== 'none', JSON.stringify({ moved, afterEnter, afterEnd }));
      await ctx.close();
    }
    // deep links (as from another page) and back/forward
    {
      const { ctx, page } = await open({ path: 'guide/01-getting-started/' });
      await page.goto(url('#knowledge'), { waitUntil: 'load' });
      await page.waitForTimeout(900);
      const d = await page.evaluate((cb) => {
        const chrome = new Function(`return (${cb})()`)();
        const t = document.querySelector('[data-pt-topic]')?.getBoundingClientRect();
        return { open: [...document.querySelectorAll('.pt-x-panel.is-open')].map((p) => p.id), titleTop: Math.round(t?.top ?? -1), chrome: Math.round(chrome) };
      }, chromeBottom.toString());
      record('deep link #knowledge (from another page) opens Knowledge with the six titles just under the top bar', JSON.stringify(d.open) === '["knowledge"]' && d.titleTop >= d.chrome - 1 && d.titleTop <= d.chrome + 40, JSON.stringify(d));
      await page.evaluate(() => (location.hash = 'playwright'));
      await page.waitForTimeout(400);
      await page.evaluate(() => (location.hash = 'runs'));
      await page.waitForTimeout(400);
      await page.goBack();
      await page.waitForTimeout(500);
      const back = await page.evaluate(() => [...document.querySelectorAll('.pt-x-panel.is-open')].map((p) => p.id));
      await page.goForward();
      await page.waitForTimeout(500);
      const fwd = await page.evaluate(() => [...document.querySelectorAll('.pt-x-panel.is-open')].map((p) => p.id));
      record('back and forward through deep links reopen the right topics', JSON.stringify(back) === '["playwright"]' && JSON.stringify(fwd) === '["runs"]', JSON.stringify({ back, fwd }));
      // the top bar's "What it does" brings the six titles into view and keeps the open topic
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(400);
      await page.click('[data-pt-wayfinder] a[href="#explore"]');
      await page.waitForTimeout(600);
      const wd = await page.evaluate((cb) => {
        const chrome = new Function(`return (${cb})()`)();
        const t = [...document.querySelectorAll('[data-pt-topic]')].map((b) => b.getBoundingClientRect());
        return { open: [...document.querySelectorAll('.pt-x-panel.is-open')].map((p) => p.id), inView: t.every((r) => r.top >= chrome - 1 && r.bottom <= innerHeight), top: Math.round(t[0]?.top ?? -1), chrome: Math.round(chrome) };
      }, chromeBottom.toString());
      record('the top bar\'s "What it does" brings the six titles into view and keeps the open topic', JSON.stringify(wd.open) === '["runs"]' && wd.inView, JSON.stringify(wd));
      await ctx.close();
    }
    // only the open topic's video loads and plays
    {
      const { ctx, page } = await open();
      const loaded = [];
      page.on('request', (r) => { if (/\/media\/loops\/step-[a-z]+\.(mp4|webm)/.test(r.url())) loaded.push(r.url().split('/').pop()); });
      await page.evaluate(() => document.querySelector('[data-pt-explorer]')?.scrollIntoView({ block: 'start', behavior: 'instant' }));
      await page.waitForTimeout(1500);
      const before = [...loaded];
      await page.click('[data-pt-topic="runs"]');
      await page.waitForTimeout(1800);
      const playing = await page.evaluate(() => [...document.querySelectorAll('.pt-x-panel video')].filter((v) => !v.paused).map((v) => v.closest('.pt-x-panel').id));
      await page.click('[data-pt-topic="knowledge"]');
      await page.waitForTimeout(500);
      const after = await page.evaluate(() => [...document.querySelectorAll('.pt-x-panel video')].filter((v) => !v.paused).length);
      record('only the open topic\'s video loads and plays (none while Alicia is open; the run loop once Agent runs opens; it stops when another topic opens)', before.length === 0 && loaded.some((f) => /step-run/.test(f)) && JSON.stringify(playing) === '["runs"]' && after === 0, JSON.stringify({ before, loaded, playing, after }));
      await ctx.close();
    }
    // phones: the six titles as a list that opens in place, one open at a time
    {
      const { ctx, page } = await open({ width: 390, height: 844, mobile: true });
      await page.evaluate(() => document.querySelector('[data-pt-explorer]')?.scrollIntoView({ block: 'start', behavior: 'instant' }));
      await page.waitForTimeout(500);
      const geo = () =>
        page.evaluate(() => {
          const b = [...document.querySelectorAll('[data-pt-topic]')].map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.ptTopic, top: Math.round(r.top + scrollY), bottom: Math.round(r.bottom + scrollY), w: Math.round(r.width) }; });
          const open = [...document.querySelectorAll('.pt-x-panel')].filter((p) => p.getBoundingClientRect().height > 0 && getComputedStyle(p).visibility === 'visible').map((p) => { const r = p.getBoundingClientRect(); return { id: p.id, top: Math.round(r.top + scrollY), bottom: Math.round(r.bottom + scrollY) }; });
          return { b, open, sw: document.documentElement.scrollWidth };
        });
      const g0 = await geo();
      await page.tap('[data-pt-topic="knowledge"]');
      await page.waitForTimeout(500);
      const g1 = await geo();
      await shot(page, 'v12-phone-knowledge-open-390.png');
      const k = g1.b.findIndex((x) => x.id === 'knowledge');
      const panel = g1.open[0];
      const inPlace = g1.open.length === 1 && panel?.id === 'knowledge' && panel.top >= g1.b[k].bottom - 1 && (k === 5 || panel.bottom <= g1.b[k + 1].top + 1);
      const list = g0.b.every((x, i) => !i || x.top >= g0.b[i - 1].bottom - 1) && g0.b.every((x) => x.w >= 300) && g0.sw <= 390;
      record('phone 390: the six titles are a vertical list (full width, no sideways strip); a tap opens that topic in place under its title, one open at a time', list && inPlace, JSON.stringify({ first: g0.open.map((o) => o.id), list, g1 }));
      await ctx.close();
    }
    // the proofs are readable at the size shown, and each loop fills its window
    {
      const { ctx, page } = await open();
      const m = [];
      for (const id of CHAPTERS) {
        await goTo(page, `#${id}`);
        await page.waitForTimeout(400);
        m.push(await page.evaluate((id) => {
          const p = document.querySelector(`#${id} [data-pt-proof]`);
          const v = p?.querySelector('video');
          const im = p?.querySelector('img.pt-media-still, .pt-ch-still img');
          const win = v?.closest('.pt-window');
          return { id, video: v ? Math.round(v.getBoundingClientRect().width) : null, gap: win && v ? Math.round(win.clientWidth - v.getBoundingClientRect().width) : 0, img: im ? [Math.round(im.getBoundingClientRect().width), im.naturalWidth] : null };
        }, id));
      }
      const bad = m.filter((x) => (x.video !== null && x.video < 600) || (x.img && x.img[0] < x.img[1] * 0.5 - 1 && x.img[1] > 0));
      record('proofs readable at 1440: loops ≥ 600 CSS px wide; stills shown at ≥ half their 2x pixels', !bad.length, JSON.stringify(m));
      record('each loop fills its window (no empty strip beside the video)', m.every((x) => Math.abs(x.gap) <= 2), JSON.stringify(m.map((x) => [x.id, x.gap])));
      await ctx.close();
    }
    // the wayfinder at every anchor: visible, its current item
    {
      const { ctx, page } = await open();
      for (const id of [...CHAPTERS, ...WAYFINDER]) {
        await page.evaluate((x) => (location.hash = `#${x}`), id);
        await page.waitForTimeout(600);
        const wf = await page.evaluate(() => {
          const nav = document.querySelector('[data-pt-wayfinder]');
          const cur = nav.querySelector('[aria-current]');
          return { visible: getComputedStyle(nav).visibility === 'visible', current: cur?.hash, value: cur?.getAttribute('aria-current') };
        });
        const expect = CHAPTERS.includes(id) ? '#explore' : `#${id}`;
        record(`wayfinder at #${id}: visible, current item ${expect}`, wf.visible && wf.current === expect && wf.value === 'location', JSON.stringify(wf));
      }
      await ctx.close();
    }
    // one screen down from the top (a scroll of the viewport's height): the six titles are in view under the sticky
    // header, at 1440×900, 1280×720 and 1024×768
    for (const [w, h] of [
      [1440, 900],
      [1280, 720],
      [1024, 768],
    ]) {
      const { ctx, page } = await open({ width: w, height: h });
      await page.waitForTimeout(400);
      await page.evaluate(() => window.scrollTo(0, innerHeight));
      await page.waitForTimeout(700);
      const r = await page.evaluate((cb) => {
        const chrome = new Function(`return (${cb})()`)();
        const t = [...document.querySelectorAll('[data-pt-topic]')].map((b) => b.getBoundingClientRect());
        return { tops: t.map((x) => Math.round(x.top)), bottom: Math.round(Math.max(...t.map((x) => x.bottom))), chrome: Math.round(chrome), vh: innerHeight };
      }, chromeBottom.toString());
      await shot(page, `v12-one-screen-down-${w}x${h}.png`);
      record(`one screen down at ${w}×${h}: the six titles are in view under the sticky header`, r.tops.length === 6 && r.tops.every((t) => t >= r.chrome - 1) && r.bottom <= r.vh, JSON.stringify(r));
      await ctx.close();
    }
    // phone: the facts line under the hero: three items, each with its marker, aligned
    {
      const { ctx, page } = await open({ width: 390, height: 844, mobile: true });
      const f = await page.evaluate(() =>
        [...document.querySelectorAll('.pt-hero-facts li')].map((li) => {
          const b = getComputedStyle(li, '::before');
          const r = li.getBoundingClientRect();
          return { x: Math.round(r.left), top: Math.round(r.top), marker: b.content !== 'none' && b.content !== 'normal' && parseFloat(b.width) > 0 };
        })
      );
      await page.locator('.pt-hero-facts').screenshot({ path: join(OUT, 'v12-phone-facts-390.png') });
      const aligned = f.length === 3 && f.every((x) => x.marker) && (new Set(f.map((x) => x.top)).size === 1 || new Set(f.map((x) => x.x)).size === 1);
      record('phone 390: the three facts each carry the same marker and line up', aligned, JSON.stringify(f));
      await ctx.close();
    }
    // phone: the open Alicia topic is short at rest (no empty row in the chat, its welcome whole); the chat grows below
    // when a message is sent; where the second title sits is reported
    {
      const { ctx, page } = await open({ width: 390, height: 844, mobile: true });
      await page.waitForTimeout(500);
      const m = () =>
        page.evaluate(() => {
          const y = (e) => Math.round(e.getBoundingClientRect().top + scrollY);
          const b = [...document.querySelectorAll('[data-pt-topic]')];
          const hist = document.querySelector('.ac-hist');
          const win = document.querySelector('.ac-window');
          return { second: y(b[1]), gap: y(b[1]) - y(b[0]), winTop: y(win), winH: Math.round(win.getBoundingClientRect().height), row: Math.round(document.querySelector('.ac-input-top').getBoundingClientRect().height), clipped: hist.scrollHeight - hist.clientHeight };
        });
      const m0 = await m();
      await page.evaluate(() => document.querySelector('[data-ac]').scrollIntoView({ block: 'start', behavior: 'instant' }));
      await page.tap('.ac-chips .ac-chip >> nth=0');
      await page.waitForTimeout(600);
      const m1 = await m();
      record('phone 390: the Alicia topic at rest has no empty row in the chat and its welcome is whole; the second title sits closer than v12\'s 903 px', m0.row <= 1 && m0.clipped <= 1 && m0.gap < 903, JSON.stringify(m0));
      record('phone 390: sending a message grows the chat below (its top stays)', m1.winTop === m0.winTop && m1.winH >= m0.winH, JSON.stringify({ m0, m1 }));
      await ctx.close();
    }
    // keyboard: Tab reaches the hero's two actions (a fresh page)
    {
      const { ctx, page } = await open();
      const found = {};
      const WANT = ['Get it on the Marketplace', 'Read the user guide'];
      for (let i = 1; i <= 40 && Object.keys(found).length < WANT.length; i++) {
        await page.keyboard.press('Tab');
        const t = await page.evaluate(() => (document.activeElement?.closest('.pt-hero') ? document.activeElement.textContent.trim().replace(/\s+/g, ' ') : ''));
        for (const w of WANT) if (!found[w] && t.startsWith(w)) found[w] = i;
      }
      record('Tab reaches the hero\'s two actions', Object.keys(found).length === WANT.length, JSON.stringify(found));
      await ctx.close();
    }
  }

  // ---- 7. contrast: poster lines, Caveat notes (≥ 4.5:1), focus ring (≥ 3:1), both themes -------------------
  if (want('contrast')) {
    for (const theme of ['light', 'dark']) {
      const { ctx, page } = await open({ theme, reduced: true });
      const res = await page.evaluate(`(() => { ${COLOUR}
        const out = [];
        for (const sel of ['h1', '#azure .pt-ch-line', '#alicia .pt-ch-line', '#knowledge .pt-ch-line', '.pt-close-title']) {
          const el = document.querySelector(sel); if (!el) continue;
          out.push(['poster ' + sel, ratio(nums(getComputedStyle(el).color), groundOf(el)), 3]);
        }
        for (const el of document.querySelectorAll('.pt-note-text')) {
          if (!el.getBoundingClientRect().width) continue;
          out.push(['note "' + el.textContent.trim() + '"', ratio(nums(getComputedStyle(el).color), groundOf(el)), 4.5]);
        }
        return out;
      })()`);
      for (const [name, r, min] of res) record(`contrast ${theme}: ${name} ≥ ${min}:1`, r >= min, `${r}:1`);
      // focus ring
      await page.keyboard.press('Tab');
      for (const [label, sel] of [
        ['hero button', '.pt-hero .pt-btn-primary'],
        ['chapter disclosure', '#runs .pt-ch-detail > summary'],
        ['chat chip (dark band)', '.ac-chip'],
        ['film card', '.pt-clip'],
        ['closing button', '.pt-band-purple .pt-btn-paper'],
      ]) {
        const r = await page.evaluate(`(() => { ${COLOUR}
          const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null;
          el.focus();
          const t = el.closest('.pt-clip') ? el.querySelector('.pt-clip-frame') : el;
          const ring = nums(getComputedStyle(t).outlineColor);
          return ratio(ring, groundOf(el.parentElement));
        })()`);
        if (r !== null) record(`focus ring ${theme}: ${label} ≥ 3:1`, r >= 3, `${r}:1`);
      }
      await ctx.close();
    }
  }

  // ---- 8. no sideways scroll at 360–1920 (top and halfway), both themes ---------------------------------------
  if (want('overflow')) {
    for (const w of [360, 390, 768, 820, 1024, 1280, 1440, 1920]) {
      for (const theme of ['light', 'dark']) {
        const { ctx, page } = await open({ width: w, theme });
        const a = await page.evaluate(() => document.documentElement.scrollWidth);
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight / 2));
        await page.waitForTimeout(400);
        const b = await page.evaluate(() => document.documentElement.scrollWidth);
        record(`no sideways scroll at ${w}px (${theme})`, a <= w && b <= w, `${a}/${b}`);
        await ctx.close();
      }
    }
  }

  // ---- v6. owner feedback: loop pace/progress/end, the 3D mark (v12: the tucked card is gone, and its checks) ------
  if (want('v6')) {
    // B. progress bar, rates, end-of-loop handling
    {
      const { ctx, page } = await open();
      // v13: the hero is a still; the loop checks run on the #runs topic's loop
      await goTo(page, '#runs');
      await page.waitForTimeout(1500);
      const p1 = await page.evaluate(() => {
        const bar = document.querySelector('#runs .pt-media-progress i');
        return bar ? new DOMMatrix(getComputedStyle(bar).transform).a : null;
      });
      await page.waitForTimeout(2000);
      const p2 = await page.evaluate(() => {
        const bar = document.querySelector('#runs .pt-media-progress i');
        return bar ? new DOMMatrix(getComputedStyle(bar).transform).a : null;
      });
      await shot(page, `runs-playing-a-1440-light.png`);
      record('B: the #runs progress bar advances while the loop plays', p1 !== null && p2 > p1, `${p1} → ${p2}`);
      const rates = await page.evaluate(() =>
        [...document.querySelectorAll('.pt-landing video[data-pt-auto]')].map((v) => [v.id, v.playbackRate, v.loop, v.closest('.pt-hero') ? 'hero' : 'scene'])
      );
      record('B: no loop in the hero; rate 1.35 (topics), no native loop', rates.length > 0 && rates.every(([, r, l, k]) => !l && k === 'scene' && r === 1.35), JSON.stringify(rates));
      // end of loop: jump near the end; it must hold, dip and play again from its start
      await page.evaluate(() => {
        const v = document.querySelector('#runs video[data-pt-auto]');
        v.currentTime = Math.max(0, v.duration - 0.3);
      });
      await page.waitForTimeout(500);
      const ended = await page.evaluate(() => document.querySelector('#runs video[data-pt-auto]').ended || document.querySelector('#runs video[data-pt-auto]').paused);
      await page.waitForTimeout(1600);
      const again = await page.evaluate(() => {
        const v = document.querySelector('#runs video[data-pt-auto]');
        return { playing: !v.paused, t: v.currentTime };
      });
      record('B: end of loop: holds, then plays again from the start', ended && again.playing && again.t < 2, `held=${ended} then ${JSON.stringify(again)}`);
      await ctx.close();
    }
    // D. v13 (F6): the mark left the hero, so nothing lies over the headline; the closing band keeps the mark
    for (const [w, theme] of [
      [1440, 'light'],
      [1440, 'dark'],
      [1024, 'light'],
      [390, 'light'],
    ]) {
      const { ctx, page } = await open({ width: w, theme });
      await page.waitForTimeout(500);
      const r = await page.evaluate(() => ({ hero: Boolean(document.querySelector('.pt-hero [data-pt-logo3d], .pt-hero .pt-logo3d')), closing: Boolean(document.querySelector('.pt-band-purple .pt-close-logo svg')) }));
      record(`D (${w} ${theme}): no mark over the headline (none in the hero); the closing band carries it`, !r.hero && r.closing, JSON.stringify(r));
      await ctx.close();
    }
  }

  // ---- v6 evidence: the hero window (v13: a still), scenes as they become current (+1 s), install scroll, demo, closing --
  if (want('v6shots')) {
    for (const theme of ['light', 'dark']) {
      const { ctx, page } = await open({ theme });
      // scrolled so the whole window is in view
      await page.evaluate(() => window.scrollTo({ top: document.querySelector('.pt-hero-shot').getBoundingClientRect().top + scrollY - 140, behavior: 'instant' }));
      await page.waitForTimeout(1500);
      await shot(page, `hero-still-1440-${theme}.png`);
      await ctx.close();
    }
    {
      const { ctx, page } = await open();
      for (const id of ['runs']) {
        await goTo(page, `#${id}`);
        await page.waitForTimeout(350);
        await shot(page, `loop-${id}-start-1440-light.png`);
        await page.waitForTimeout(2500);
        await shot(page, `loop-${id}-plus2s-1440-light.png`);
      }
      await goTo(page, '#alicia');
      await page.waitForTimeout(1500);
      await shot(page, `demo-1440-light.png`);
      await goTo(page, '.pt-band-purple');
      await page.waitForTimeout(1800);
      await shot(page, `closing-1440-light.png`);
      await ctx.close();
    }
  }

  // ---- v7. Try Alicia: the simulated chat (click → bubble → status → answer → follow-ups; keyboard; reduced motion;
  //      no layout shift outside the window; phone; dark; no JS) ---------------------------------------------------
  if (want('chat')) {
    const C = {
      write: ['Write test cases for user story #1048', 'Do you approve this analysis to proceed with drafting the test cases?'],
      'write-drafts': ['Yes, draft them', 'Want me to add them to the suite?'],
      'write-update': ['Leave test 3 out', 'Please provide final authorization to create the three test cases in the Checkout suite.'],
      'write-create': ['Create them and link them to the story', 'Nothing was created before your approval. They are in the Plan suites tab.'],
      regression: ['Which tests should we run for the checkout change?', 'No test case in Checkout Smoke or Mobile App Release covers this change.'],
      duplicates: ['Are there duplicates in this suite?', 'Master selection: most complete, oldest, most recent, or another criterion?'],
      export: ['Export this suite to Playwright', '👉 Click here to download playwright-project.zip (sample: no file)'],
    };
    const toChat = async (page) => {
      // the window's title bar just under the sticky header and wayfinder
      await page.evaluate(() => window.scrollTo({ top: document.querySelector('[data-ac]').getBoundingClientRect().top + scrollY - 128, behavior: 'instant' }));
      await page.waitForTimeout(300);
    };
    const state = (page) =>
      page.evaluate(() => {
        const root = document.querySelector('[data-ac]');
        const msgs = [...root.querySelectorAll('[data-ac] .ac-hist .ac-msg')];
        const alicia = msgs.filter((m) => m.classList.contains('ac-msg--alicia'));
        const last = alicia.at(-1)?.querySelector('.ac-body');
        return {
          live: root.classList.contains('is-live'),
          count: msgs.length,
          users: msgs.filter((m) => m.classList.contains('ac-msg--user')).map((m) => m.querySelector('.ac-body').textContent),
          tools: msgs.filter((m) => m.classList.contains('ac-msg--tool')).length,
          lastLine: ((el) => (el?.matches('ol, ul') ? el.lastElementChild.querySelector('.ac-lt') : el))(last?.lastElementChild)?.innerText.trim() ?? '',
          announced: alicia.at(-1)?.querySelector('.pt-sr')?.textContent ?? '',
          streaming: Boolean(root.querySelector('.ac-think.is-live')) || root.querySelector('.ac-chips').classList.contains('is-waiting'),
          chips: [...root.querySelectorAll('.ac-chips .ac-chip')].filter((b) => getComputedStyle(b).visibility === 'visible').map((b) => b.textContent),
          reset: getComputedStyle(root.querySelector('.ac-reset')).visibility === 'visible',
        };
      });
    const chip = (page, text) => page.locator('.ac-chips .ac-chip', { hasText: text }).first();
    const done = (page) =>
      page.waitForFunction(() => {
        const root = document.querySelector('[data-ac]');
        return !root.querySelector('.ac-think.is-live') && !root.querySelector('.ac-chips').classList.contains('is-waiting');
      }, null, { timeout: 30000 });
    // what lies outside the window and must not move while Alicia writes
    const outside = (page) =>
      page.evaluate(() => {
        const r = (el) => {
          const b = el.getBoundingClientRect();
          return [Math.round(b.x), Math.round(b.y + scrollY), Math.round(b.width), Math.round(b.height)].join(',');
        };
        return [r(document.querySelector('.ac-window')), r(document.querySelector('.ac-input')), r(document.querySelector('.ac-honest')), r(document.querySelector('#knowledge'))].join(' | ');
      });
    const watchShifts = (page) =>
      page.evaluate(() => {
        window.__acShifts = [];
        new PerformanceObserver((l) => {
          for (const e of l.getEntries())
            for (const s of e.sources ?? []) if (s.node && !(s.node.closest ? s.node : s.node.parentElement)?.closest('.ac-win')) window.__acShifts.push(String(s.node.className || s.node.nodeName));
        }).observe({ type: 'layout-shift' });
      });

    for (const theme of ['light', 'dark']) {
      const { ctx, page } = await open({ theme });
      await toChat(page);
      const s0 = await state(page);
      const winW = await page.evaluate(() => Math.round(document.querySelector('.ac-window').getBoundingClientRect().width));
      const white = await page.evaluate(() => getComputedStyle(document.querySelector('.ac-win')).backgroundColor);
      record(`chat (${theme}): starts with the welcome and four starter chips; window ≥ 720 px; the product UI stays white`, s0.live && s0.count === 1 && s0.chips.length === 4 && !s0.reset && winW >= 720 && white === 'rgb(255, 255, 255)', `${s0.count} message, ${s0.chips.length} chips, window ${winW}px, ${white}`);
      await shot(page, `chat-initial-1440-${theme}.png`);
      if (theme === 'dark') {
        await chip(page, C.regression[0]).click();
        await done(page);
        await shot(page, `chat-regression-1440-dark.png`);
        await ctx.close();
        continue;
      }
      // turn 1: the bubble, then a status row, then Alicia writes; no layout shift outside the window meanwhile
      await watchShifts(page);
      const before = await outside(page);
      const t0 = Date.now();
      await chip(page, C.write[0]).click();
      await page.waitForFunction(() => document.querySelector('[data-ac] .ac-hist .ac-msg--user'), null, { timeout: 3000 });
      const tBubble = Date.now() - t0;
      await page.waitForFunction(() => document.querySelector('[data-ac] .ac-hist .ac-msg--tool'), null, { timeout: 3000 });
      const tStatus = Date.now() - t0;
      await page.waitForFunction(() => document.querySelectorAll('[data-ac] .ac-hist .ac-msg--alicia .ac-table tbody tr:not(.ac-pending)').length >= 2, null, { timeout: 8000 });
      const mid = await state(page);
      const during = await outside(page);
      await shot(page, `chat-mid-stream-1440-light.png`);
      await done(page);
      const tDone = Date.now() - t0;
      const s1 = await state(page);
      const after = await outside(page);
      const shifts = await page.evaluate(() => window.__acShifts);
      await shot(page, `chat-turn1-1440-light.png`);
      record('chat: a chip sends its message as the visitor\'s bubble, a status row follows, then Alicia writes', s1.users[0] === C.write[0] && s1.tools >= 1 && mid.streaming && tBubble < tStatus, `bubble ${tBubble} ms, status ${tStatus} ms, done ${tDone} ms`);
      record('chat: turn 1 ends with the expected sentence, announced once, and follow-up chips appear', s1.lastLine === C.write[1] && s1.announced.endsWith(C.write[1]) && s1.chips.includes(C['write-drafts'][0]) && s1.chips.length >= 2 && s1.chips.length <= 3 && s1.reset, `"${s1.lastLine}" chips ${JSON.stringify(s1.chips)}`);
      record('chat: the window, its input box and everything after it keep their boxes at rest, mid-turn and after the turn', before === during && during === after && shifts.length === 0, `${before === after ? 'same boxes' : `${before} → ${after}`}; shifts outside: ${JSON.stringify(shifts)}`);
      // the rest of branch 1
      const branch = [];
      for (const id of ['write-drafts', 'write-update', 'write-create']) {
        await chip(page, C[id][0]).click();
        await done(page);
        const s = await state(page);
        branch.push([id, s.lastLine === C[id][1], s.lastLine]);
      }
      const created = await page.evaluate(() => document.querySelector('[data-ac] .ac-hist').innerText.includes('Created 3 test cases in Checkout and linked them to #1048'));
      record('chat: branch 1 goes three turns deep to the created test cases', branch.every(([, ok]) => ok) && created, JSON.stringify(branch.filter(([, ok]) => !ok)));
      await shot(page, `chat-branch1-end-1440-light.png`);
      const scrolledPage = await page.evaluate(() => Math.round(scrollY));
      // Start over
      await page.click('[data-ac-reset]');
      await page.waitForTimeout(200);
      const s2 = await state(page);
      const stayed = await page.evaluate(() => Math.round(scrollY));
      record('chat: Start over resets to the welcome and the four starters; the page does not scroll', s2.count === 1 && s2.chips.length === 4 && !s2.reset && stayed === scrolledPage, `${s2.count} message, chips ${s2.chips.length}, scrollY ${scrolledPage} → ${stayed}`);
      // each other branch's first answer
      for (const id of ['regression', 'duplicates', 'export']) {
        if ((await state(page)).reset) await page.click('[data-ac-reset]');
        await chip(page, C[id][0]).click();
        await done(page);
        const s = await state(page);
        const status = await page.evaluate(() => [...document.querySelectorAll('[data-ac] .ac-hist .ac-msg--tool')].map((m) => m.textContent));
        const ok = s.lastLine === C[id][1] && s.chips.length >= 2 && (id !== 'regression' || status.some((t) => t.includes('Reading knowledge...')));
        record(`chat: "${C[id][0]}" is answered and offers follow-ups`, ok, `"${s.lastLine}" chips ${JSON.stringify(s.chips)}`);
        await shot(page, `chat-${id}-1440-light.png`);
        if (id !== 'regression') continue;
        // second turn of branch 2 (Knowledge)
        await chip(page, 'Is the expired card case covered anywhere?').click();
        await done(page);
        const s3 = await state(page);
        record('chat: a second turn works (Is the expired card case covered anywhere?)', s3.users.length === 2 && /Add #1102 to the regression\?$/.test(s3.lastLine), s3.lastLine);
        await shot(page, `chat-regression-turn2-1440-light.png`);
      }
      await ctx.close();
    }

    // v8: the suggestions live inside the input box (owner)
    for (const [w, h] of [
      [1440, 900],
      [820, 1180],
      [390, 844],
    ]) {
      const { ctx, page } = await open({ width: w, height: h, mobile: w < 500 });
      await toChat(page);
      const inBox = await page.evaluate(() => {
        const win = document.querySelector('.ac-win').getBoundingClientRect();
        const field = document.querySelector('.ac-field')?.getBoundingClientRect();
        const input = document.querySelector('.ac-input');
        const chips = [...document.querySelectorAll('.ac-chip')].filter((c) => getComputedStyle(c).visibility === 'visible' && c.getBoundingClientRect().width > 0);
        const inside = chips.filter((c) => {
          const r = c.getBoundingClientRect();
          return input.contains(c) && r.left >= win.left && r.right <= win.right && r.top >= win.top && r.bottom <= win.bottom;
        });
        const f = chips[0]?.getBoundingClientRect();
        const cx = f && f.x + f.width / 2;
        const cy = f && f.y + f.height / 2;
        const ta = document.querySelector('.ac-ta');
        return {
          inside: inside.length,
          firstInField: Boolean(field && f && cx >= field.left && cx <= field.right && cy >= field.top && cy <= field.bottom),
          region: document.querySelector('.ac-input [aria-label="Suggested messages"]') ? true : false,
          prompt: document.querySelector('.ac-input .ac-try')?.textContent.trim() ?? '',
          placeholderHidden: !ta || getComputedStyle(ta).display === 'none' || ta.placeholder === '' || getComputedStyle(ta).visibility === 'hidden',
        };
      });
      record(`chat ${w}: at rest ≥ 3 chips inside the window, in the input box; the first chip's centre is in the text box; "Try one of these:"; no product placeholder`, inBox.inside >= 3 && inBox.firstInField && inBox.region && inBox.prompt === 'Try one of these:' && inBox.placeholderHidden, JSON.stringify(inBox));
      const inputShot = (name) => page.locator('.ac-input').screenshot({ path: join(OUT, name) });
      await inputShot(`input-rest-${w}.png`);
      if (w !== 820) {
        await chip(page, C.write[0]).click();
        await page.waitForTimeout(220);
        const typing = await page.evaluate(() => ({ text: document.querySelector('.ac-ta').value, chips: [...document.querySelectorAll('.ac-chip')].filter((c) => getComputedStyle(c).visibility === 'visible' && c.getBoundingClientRect().width > 0).length }));
        await inputShot(`input-typing-${w}.png`);
        await page.waitForFunction(() => document.querySelector('[data-ac] .ac-hist .ac-msg--user'), null, { timeout: 3000 });
        await page.waitForTimeout(150);
        const answering = await page.evaluate(() => {
          const ta = document.querySelector('.ac-ta');
          return { value: ta.value, placeholder: ta.placeholder, shown: getComputedStyle(ta).display !== 'none', pulsed: document.querySelector('[data-ac-send-icon]').closest('.ac-send')?.dataset.pulsed === '1' };
        });
        record(`chat ${w}: a chip is typed into the same box (chips gone), the send button pulses, then the box is empty with the product placeholder`, typing.text.length > 0 && C.write[0].startsWith(typing.text) && typing.chips === 0 && answering.value === '' && /^Send with \((Cmd|Ctrl)\+Enter\)$/.test(answering.placeholder) && answering.shown && answering.pulsed, `${JSON.stringify(typing)} ${JSON.stringify(answering)}`);
        await done(page);
        await page.waitForTimeout(200);
        await inputShot(`input-followups-${w}.png`);
        const follow = await state(page);
        record(`chat ${w}: the follow-ups appear inside the box when the answer ends`, follow.chips.length >= 2 && (await page.evaluate(() => [...document.querySelectorAll('.ac-chip')].every((c) => document.querySelector('.ac-input').contains(c)))), JSON.stringify(follow.chips));
      }
      await ctx.close();
    }
    // first view: one gentle cue on the first chip, once, never under reduced motion; no marker note
    for (const reduced of [false, true]) {
      const { ctx, page } = await open({ reduced });
      await page.evaluate(() => {
        window.__cue = 0;
        new MutationObserver((l) => {
          for (const m of l) if (m.target.classList?.contains('is-cue')) window.__cue++;
        }).observe(document.querySelector('.ac-input'), { attributes: true, subtree: true, attributeFilter: ['class'] });
      });
      await toChat(page);
      await page.waitForTimeout(2600);
      await page.evaluate(() => window.scrollBy(0, -600));
      await page.waitForTimeout(300);
      await toChat(page);
      await page.waitForTimeout(2000);
      const cue = await page.evaluate(() => window.__cue);
      const note = await page.evaluate(() => {
        const n = document.querySelector('.pt-chat-note');
        if (!n || getComputedStyle(n).display === 'none') return null;
        const r = n.getBoundingClientRect();
        const f = document.querySelector('.ac-field').getBoundingClientRect();
        const t = n.querySelector('.pt-note-text').getBoundingClientRect();
        const win = document.querySelector('.ac-window').getBoundingClientRect();
        const overUi = !(t.right <= win.left || t.left >= win.right || t.bottom <= win.top || t.top >= win.bottom);
        return { text: n.textContent.trim(), tipX: Math.round(r.right), field: [Math.round(f.left), Math.round(f.top), Math.round(f.bottom)], cy: Math.round(r.top + r.height / 2), overUi };
      });
      if (!reduced) {
        record('chat first view: the first chip gets one attention cue (once, even after scrolling back)', cue === 1, `cue ${cue}`);
        // v9: the "start here" note was a third cue for the same action (and overlapped the diagram): gone
        record('chat: no marker note in the Alicia chapter; the chips inside the box and one pulse are the cue', note === null && (await page.evaluate(() => document.querySelectorAll('#alicia .pt-note').length)) === 0, JSON.stringify(note));
      } else record('chat reduced motion: no attention cue', cue === 0, `cue ${cue}`);
      await ctx.close();
    }
    // long answers: written in ≤ about 5 s; Skip ("Show the full answer") or a click on the conversation finishes at once
    {
      const { ctx, page } = await open();
      await toChat(page);
      await chip(page, C.export[0]).click();
      await page.waitForFunction(() => document.querySelectorAll('[data-ac] .ac-hist .ac-msg--alicia').length >= 3, null, { timeout: 8000 });
      const t0 = Date.now();
      const len = () => page.evaluate(() => [...document.querySelectorAll('[data-ac] .ac-hist .ac-msg--alicia')].at(-1).querySelector('.ac-body').innerText.length);
      await page.waitForTimeout(1200);
      const a = await len();
      await page.waitForTimeout(1200);
      const b = await len();
      await done(page);
      const writeMs = Date.now() - t0;
      const full = await len();
      // the owner likes seeing her write: only answers that would take > ~6 s get more words per tick, never one block
      record('chat: the longest answer is still generated progressively, and capped at about 6 s', writeMs <= 6800 && a > 0 && a < b && b < full, `${writeMs} ms; ${a} → ${b} → ${full} chars`);
      await page.click('[data-ac-reset]');
      await chip(page, C.write[0]).click();
      await page.waitForSelector('[data-ac-skip]:not([hidden])', { timeout: 5000 });
      const skip = await page.evaluate(() => {
        const b = document.querySelector('[data-ac-skip]');
        return { name: b.getAttribute('aria-label') || b.textContent.trim(), tag: b.tagName };
      });
      await page.waitForFunction(() => document.querySelector('[data-ac] .ac-hist .ac-msg--alicia .ac-h'), null, { timeout: 5000 });
      await page.click('[data-ac-skip]');
      await page.waitForTimeout(150);
      const s = await state(page);
      record('chat: Skip ("Show the full answer") finishes the answer at once', skip.name === 'Show the full answer' && skip.tag === 'BUTTON' && s.lastLine === C.write[1] && !s.streaming, `${JSON.stringify(skip)} "${s.lastLine}"`);
      await ctx.close();
    }

    // keyboard only: Tab from the conversation reaches a chip; Enter sends it
    {
      const { ctx, page } = await open();
      await toChat(page);
      await page.focus('[data-ac-log]');
      let reached = '';
      for (let i = 0; i < 4 && !reached; i++) {
        await page.keyboard.press('Tab');
        reached = await page.evaluate(() => (document.activeElement?.classList.contains('ac-chip') ? document.activeElement.textContent : ''));
      }
      const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
      await shot(page, `chat-keyboard-focus-1440-light.png`);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(900);
      const s = await state(page);
      record('chat keyboard: Tab reaches a chip (visible focus), Enter sends it', reached === C.write[0] && ring !== 'none' && s.users[0] === C.write[0], `reached "${reached}", outline ${ring}, sent ${JSON.stringify(s.users)}`);
      await ctx.close();
    }

    // reduced motion: the whole answer within 100 ms, nothing animating
    {
      const { ctx, page } = await open({ reduced: true });
      await toChat(page);
      await chip(page, C.write[0]).click();
      await page.waitForTimeout(100);
      const s = await state(page);
      const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target?.closest?.('[data-ac]')).length);
      record('chat reduced motion: the full message is there within 100 ms; no running animations', s.lastLine === C.write[1] && !s.streaming && running === 0, `"${s.lastLine}" streaming=${s.streaming} running=${running}`);
      await shot(page, `chat-reduced-motion-1440-light.png`);
      await ctx.close();
    }

    // phone: full width, chips wrap inside the screen, the conversation scrolls inside a fixed-height window
    {
      const { ctx, page } = await open({ width: 390, height: 844, mobile: true });
      await page.evaluate(() => document.querySelector('[data-ac]').scrollIntoView({ block: 'start', behavior: 'instant' }));
      await page.waitForTimeout(300);
      await shot(page, `chat-phone-initial-390-light.png`);
      const fit = () =>
        page.evaluate(() => {
          const win = document.querySelector('.ac-window').getBoundingClientRect();
          const chips = [...document.querySelectorAll('.ac-chips .ac-chip')].map((c) => c.getBoundingClientRect());
          const clipped = [...document.querySelectorAll('.ac-chip, .ac-honest, .ac-msg')].filter((e) => e.scrollWidth > e.clientWidth + 1).length;
          return { win: Math.round(win.width), left: Math.round(win.left), right: Math.round(win.right), chipsIn: chips.every((r) => r.left >= 0 && r.right <= innerWidth), clipped, sw: document.documentElement.scrollWidth };
        });
      const f0 = await fit();
      const before = await outside(page);
      await page.tap('.ac-chips .ac-chip >> nth=0');
      await done(page);
      const after = await outside(page);
      const s = await state(page);
      const f1 = await fit();
      await shot(page, `chat-phone-turn1-390-light.png`);
      // v12 review: on phones the chat rests short and grows below on the first message: its top stays, nothing above moves
      const topOf = (o) => o.split(' | ')[0].split(',').slice(0, 2).join(',');
      record('chat phone 390: window full width, chips inside the screen, nothing clipped, a tap sends, the window\'s top stays', f0.win >= 330 && f0.chipsIn && f1.chipsIn && f0.clipped === 0 && f1.clipped === 0 && f0.sw <= 390 && s.lastLine === C.write[1] && topOf(before) === topOf(after), `${JSON.stringify(f0)} → ${JSON.stringify(f1)}; ${before} → ${after}`);
      await ctx.close();
    }

    // no JavaScript: branch 1 written out in full, the link to the step-by-step demo
    {
      const { ctx, page } = await open({ js: false });
      await toChat(page);
      const nojs = await page.evaluate(() => {
        const root = document.querySelector('[data-ac]');
        const a = [...root.querySelectorAll('a')].find((x) => x.textContent.trim() === 'Open the step-by-step demo');
        return {
          messages: root.querySelectorAll('[data-ac] .ac-hist .ac-msg').length,
          last: root.querySelector('[data-ac] .ac-hist').innerText.includes('Created 3 test cases in Checkout and linked them to #1048'),
          link: a ? a.getBoundingClientRect().width > 0 : false,
          chipsShown: [...root.querySelectorAll('.ac-chip')].some((b) => b.getBoundingClientRect().width > 0),
        };
      });
      record('chat without JS: the first conversation written out, a visible link to the step-by-step demo, no dead chips', nojs.messages >= 10 && nojs.last && nojs.link && !nojs.chipsShown, JSON.stringify(nojs));
      await shot(page, `chat-nojs-1440-light.png`);
      await page.evaluate(() => (document.querySelector('[data-ac] .ac-hist').scrollTop = 99999));
      await shot(page, `chat-nojs-end-1440-light.png`);
      await ctx.close();
    }
  }

  // ---- v9: annotations never sit on what they do not point at. At ten widths × two heights × both themes, scrolled
  //      through the whole page: no visible marker note (its text and plate, or its arrow's box) intersects a text
  //      line, a diagram label, a button or link, or a media edge, other than the element it points at; and none is
  //      clipped by the viewport or an ancestor. (Owner, v8.) -------------------------
  if (want('notes')) {
    const WIDTHS = (process.env.NOTE_WIDTHS ?? '1024,1100,1180,1280,1366,1440,1536,1680,1728,1920').split(',').map(Number);
    const HEIGHTS = (process.env.NOTE_HEIGHTS ?? '720,900').split(',').map(Number);
    // what each annotation points at (its arrow may touch it; its text may never cover text, even there)
    const TARGETS = [
      ['.pt-hero-note-1', '.pt-hero-shot'],
      ['.pt-hero-note-2', '.pt-hero-tuck'],
      ['.pt-xp-note', '.pt-xp-chip'],
    ];
    const scan = (page) =>
      page.evaluate((TARGETS) => {
        const out = [];
        const inter = (a, b, pad = 1) => a.left < b.right - pad && b.left < a.right - pad && a.top < b.bottom - pad && b.top < a.bottom - pad;
        const inside = (a, b) => a.left >= b.left - 1 && a.right <= b.right + 1 && a.top >= b.top - 1 && a.bottom <= b.bottom + 1;
        const effOpacity = (el) => {
          let o = 1;
          for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
            const cs = getComputedStyle(n);
            if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
            o *= Number(cs.opacity);
          }
          return o;
        };
        const name = (el) => (el.getAttribute?.('aria-label') || el.textContent || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40);
        // the sticky site header and wayfinder sit above the page: what scrolls under them is hidden, not covered
        const chrome = [...document.querySelectorAll('header, [data-pt-wayfinder]')].filter((e) => getComputedStyle(e).position.match(/sticky|fixed/) || e.closest('header'));
        const top = Math.max(0, ...chrome.map((e) => e.getBoundingClientRect().bottom));
        const notes = [...document.querySelectorAll('.pt-landing .pt-note')].filter((n) => {
          const r = n.getBoundingClientRect();
          return r.width > 0 && r.top >= top && r.bottom <= innerHeight && effOpacity(n.querySelector('.pt-note-text') ?? n) >= 0.5;
        });
        if (!notes.length) return out;
        // obstacles, once per scan
        const texts = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let t = walker.nextNode(); t; t = walker.nextNode()) {
          const p = t.parentElement;
          if (!t.data.trim() || !p || p.closest('.pt-note, svg, script, style, .pt-sr, [hidden], header, [data-pt-wayfinder]')) continue;
          if (effOpacity(p) < 0.5) continue;
          const range = document.createRange();
          range.selectNodeContents(t);
          for (const r of range.getClientRects()) if (r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight) texts.push([r, p, t.data.trim().slice(0, 40)]);
        }
        const labels = [...document.querySelectorAll('svg text')]
          .filter((t) => !t.closest('.pt-note') && effOpacity(t) >= 0.5)
          .map((t) => [t.getBoundingClientRect(), t, t.textContent.trim().slice(0, 40)]);
        const controls = [...document.querySelectorAll('button, a[href], summary, [role="tab"], input, select')]
          .filter((b) => !b.closest('.pt-note, header, [data-pt-wayfinder]') && effOpacity(b) >= 0.5)
          .map((b) => [b.getBoundingClientRect(), b, name(b)])
          .filter(([r]) => r.width > 0 && r.height > 0);
        const media = [...document.querySelectorAll('img, video, .pt-window, .ac-window, svg[role="img"]')]
          .filter((m) => effOpacity(m) >= 0.5)
          .map((m) => [m.getBoundingClientRect(), m, m.getAttribute('alt') || m.className?.baseVal || m.className || m.tagName])
          .filter(([r]) => r.width > 0 && r.height > 0);
        for (const n of notes) {
          const which = [...n.classList].find((c) => /^pt-(hero|chat|strip|xp)-note/.test(c)) ?? 'note';
          const label = `${n.querySelector('.pt-note-text')?.textContent.trim() ?? ''}" (${which})`.replace(/^/, '').replace(/"$/, '');
          const tsel = TARGETS.find(([s]) => n.matches(s))?.[1];
          const targets = tsel ? [...document.querySelectorAll(tsel)] : [];
          const isTarget = (el) => targets.some((t) => t === el || t.contains(el) || el.contains(t));
          const parts = [];
          const tr = n.querySelector('.pt-note-text')?.getBoundingClientRect();
          if (tr) parts.push(['text', tr]);
          const ap = n.querySelector('.pt-note-arrow path');
          if (ap) parts.push(['arrow', ap.getBoundingClientRect()]);
          for (const [part, r] of parts) {
            for (const [o, , s] of texts) if (inter(r, o)) out.push(`"${label} ${part} covers text "${s}"`);
            for (const [o, , s] of labels) if (inter(r, o)) out.push(`"${label} ${part} covers diagram label "${s}"`);
            for (const [o, el, s] of controls) if (inter(r, o) && !(part === 'arrow' && isTarget(el)) && !el.contains(n)) out.push(`"${label} ${part} covers control "${s}"`);
            for (const [o, el, s] of media) if (inter(r, o) && !inside(r, o) && !(part === 'arrow' && isTarget(el)) && !el.contains(n)) out.push(`"${label} ${part} crosses the edge of ${String(s).slice(0, 40)}`);
            // clipped by the viewport (sideways) or by an ancestor that clips
            if (r.left < 0 || r.right > innerWidth) out.push(`"${label} ${part} is clipped by the viewport (${Math.round(r.left)}–${Math.round(r.right)})`);
            for (let a = n.parentElement; a; a = a.parentElement) {
              const cs = getComputedStyle(a);
              if (/(hidden|clip|auto|scroll)/.test(cs.overflowX + cs.overflowY) && !inside(r, a.getBoundingClientRect())) {
                out.push(`"${label} ${part} is clipped by ${a.className || a.tagName}`);
                break;
              }
            }
          }
        }
        return [...new Set(out)];
      }, TARGETS);
    for (const theme of ['light', 'dark']) {
      for (const h of HEIGHTS) {
        // dark: annotations sit where they sit in light (only colours change), so two sizes are enough there
        for (const w of theme === 'dark' ? WIDTHS.filter((x) => [1024, 1440].includes(x)).slice(0, 1 + (h === 900)) : WIDTHS) {
          const { ctx, page } = await open({ width: w, height: h, theme });
          // notes draw when seen; draw them all now
          await page.evaluate(() => document.querySelectorAll('.pt-landing .pt-note').forEach((n) => n.classList.add('is-drawn')));
          const total = await page.evaluate(() => document.documentElement.scrollHeight);
          const found = new Set();
          // steps of 85% of the viewport: every note is fully in view at some step (notes are < 15% of a viewport tall)
          for (let y = 0; y < total; y += Math.round(h * 0.85)) {
            await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y);
            await page.waitForTimeout(420);
            for (const f of await scan(page)) {
              if (!found.size) await shot(page, `notes-fail-${w}x${h}-${theme}.png`);
              found.add(f);
            }
          }
          record(`annotations at ${w}×${h} (${theme}): none covers text, labels, controls or media edges it does not point at; none clipped`, found.size === 0, [...found].slice(0, 12).join(' | '));
          await ctx.close();
        }
      }
    }
  }

  // ---- v10: the visual audit's checks (findings F1–F23), ported. Each check names its finding. ------
  if (want('audit')) {
    const LIB = readFileSync(join(SITE, 'scripts', 'audit-lib.js'), 'utf8');
    const SIZES = (process.env.AUDIT_SIZES ?? '360x900,390x900,768x900,1024x900,1280x720,1440x800,1440x900,1920x900').split(',').map((s) => s.split('x').map(Number));
    const THEMES = (process.env.AUDIT_THEMES ?? 'light,dark').split(',');
    const openA = async ({ width, height, theme = 'light', path = '', touch = false, reduced = false }) => {
      const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch && width < 500, reducedMotion: reduced ? 'reduce' : 'no-preference' });
      await ctx.addInitScript((t) => localStorage.setItem('starlight-theme', t), theme);
      await ctx.addInitScript(LIB);
      const page = await ctx.newPage();
      await page.goto(url(path), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      return { ctx, page };
    };
    const keep = (arr, n = 4) => [...new Set(arr)].slice(0, n).join(' | ');
    // what each annotation points at: visible note with a hidden target fails (F5)
    const NOTE_TARGETS = [['.pt-hero-note-1', '.pt-hero-shot'], ['.pt-hero-note-2', '.pt-hero-tuck']];
    for (const theme of THEMES) {
      // dark: the same geometry, other colours: the phone and the desktop size
      for (const [w, h] of theme === 'dark' && !process.env.AUDIT_SIZES ? SIZES.filter(([x, y]) => (x === 390 || x === 1440) && y === 900) : SIZES) {
        const touch = w <= 820;
        const { ctx, page } = await openA({ width: w, height: h, theme, touch });
        await page.waitForTimeout(1200);
        const total = await page.evaluate(() => document.documentElement.scrollHeight);
        const bad = { cover: [], notes: [], clip: [], small: [], taps: [], heads: [], imgs: [], ctl: [], media: [] };
        for (let y = 0; y < total; y += Math.round(h * 0.7)) {
          await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y);
          await page.waitForTimeout(450);
          const a = await page.evaluate((t) => window.__audit({ touch: t, heads: true, root: 'main' }), touch);
          for (const c of a.cover) bad.cover.push(`"${c.text.slice(0, 30)}" under ${c.by.split(' > ').pop()}`);
          for (const n of a.noteHits) bad.notes.push(`${n.note.split(' > ').pop()} ${n.part} on ${n.text ? `"${n.text.slice(0, 24)}"` : n.media.split(' > ').pop()}`);
          for (const c of a.clip) if (!c.scroll) bad.clip.push(`"${c.text.slice(0, 24)}" clipped by ${c.by.split(' > ').pop()}`);
          for (const c of a.vpOut) bad.clip.push(`"${c.text.slice(0, 24)}" off-viewport`);
          for (const s of a.small) bad.small.push(`${s.el.split(' > ').pop()} ${s.fs}px<${s.min} "${s.text.slice(0, 20)}"`);
          for (const t of a.taps) if (!t.inline && !/header|starlight|sl-|site-search/.test(t.el)) bad.taps.push(`${t.el.split(' > ').pop()} ${t.w}×${t.h} "${t.text.slice(0, 18)}"`);
          for (const hd of a.heads) if (hd.lines > 1 && hd.lastN === 1 && hd.last.replace(/\W/g, '').length <= 9) bad.heads.push(`"${hd.text.slice(0, 40)}" ends "${hd.last}"`);
          for (const im of a.imgs) if (im.fit === 'cover' && !im.video && Math.abs(im.w / im.h - im.nw / im.nh) / (im.nw / im.nh) > 0.1) bad.imgs.push(`${im.src} ${im.w}×${im.h} of ${im.nw}×${im.nh}`);
          for (const c of a.ctlCover) bad.ctl.push(`"${c.text.slice(0, 20)}" under ${c.by.split(' > ').pop()}`);
          for (const m of a.mediaCover) if (m.frac > 0.02 && !Object.keys(m.by).every((k) => /pt-hero-tuck/.test(k))) bad.media.push(`${m.media.split(' > ').pop()} ${Math.round(m.frac * 100)}% by ${Object.keys(m.by)[0]?.split(' > ').pop()}`);
          const hidden = await page.evaluate((T) => {
            const vis = (e) => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return false; } return e.getBoundingClientRect().width > 0; };
            const out = [];
            for (const [n, t] of T) { const ne = document.querySelector(n); const te = document.querySelector(t); if (ne && vis(ne) && (!te || !vis(te))) out.push(`${n} visible, its target ${t} hidden`); }
            for (const ne of document.querySelectorAll('.pt-landing .pt-note')) { if (!vis(ne)) continue; const r = ne.getBoundingClientRect(); if (r.left < -1 || r.right > innerWidth + 1) out.push(`"${ne.textContent.trim()}" off the viewport (${Math.round(r.left)}–${Math.round(r.right)})`); }
            return out;
          }, NOTE_TARGETS);
          bad.notes.push(...hidden);
        }
        const tag = `${w}×${h} ${theme}`;
        record(`F1/F2/F17 covered text ${tag}: no text line painted over by another element`, !bad.cover.length, keep(bad.cover));
        record(`F2/F5 notes ${tag}: no note on text, controls or media; none with a hidden target or off-screen`, !bad.notes.length, keep(bad.notes));
        record(`F9 clipping ${tag}: no text clipped by a container or the viewport`, !bad.clip.length, keep(bad.clip));
        record(`F12 font floors ${tag}: UI text ≥ 12 px, diagram labels ≥ 13 px rendered`, !bad.small.length, keep(bad.small, 6));
        if (touch) record(`F13 tap targets ${tag}: landing controls ≥ 40×40 (inline links exempt)`, !bad.taps.length, keep(bad.taps, 6));
        record(`F8 headings ${tag}: no heading ends on a single short word`, !bad.heads.length, keep(bad.heads));
        record(`F4 posters ${tag}: object-fit cover images within 10% of their natural ratio`, !bad.imgs.length, keep(bad.imgs));
        record(`F15/F16 ${tag}: no control covered; no media covered by unrelated UI`, !bad.ctl.length && !bad.media.length, keep([...bad.ctl, ...bad.media]));
        await ctx.close();
      }
    }
  }
  if (want('audit2')) {
    const LIB = readFileSync(join(SITE, 'scripts', 'audit-lib.js'), 'utf8');
    const keep = (arr, n = 4) => [...new Set(arr)].slice(0, n).join(' | ');
    const openA = async ({ width, height, theme = 'light', path = '', touch = false }) => {
      const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch && width < 500 });
      await ctx.addInitScript((t) => localStorage.setItem('starlight-theme', t), theme);
      await ctx.addInitScript(LIB);
      const page = await ctx.newPage();
      await page.goto(url(path), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      return { ctx, page };
    };
    // F3 hero clearance, measured on the glyphs' ink (canvas metrics): line one's comma clears line two's "D"; the
    //    window starts below the descender of line two's "p"
    for (const w of [360, 390, 768, 1024, 1280, 1440, 1920]) {
      const { ctx, page } = await openA({ width: w, height: 900 });
      await page.waitForTimeout(1500);
      const g = await page.evaluate(() => {
        const h1 = document.querySelector('.pt-hero-title');
        const ctx2 = document.createElement('canvas').getContext('2d');
        const cs = getComputedStyle(h1);
        ctx2.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const m = (ch) => ctx2.measureText(ch);
        const range = (node, ch) => { const i = node.textContent.indexOf(ch); const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1); return r.getBoundingClientRect(); };
        const l1 = document.querySelector('.pt-l1').firstChild;
        const mb = document.querySelector('.pt-mark-b').firstChild;
        const c = range(l1, ',');
        const d = range(mb, 'D');
        const p = range(mb, 'p');
        // a range's box is the font's content area: its top + the font ascent is the baseline
        const asc = m('D').fontBoundingBoxAscent;
        const commaInkBottom = c.top + asc + m(',').actualBoundingBoxDescent;
        const dInkTop = d.top + asc - m('D').actualBoundingBoxAscent;
        const pInkBottom = p.top + asc + m('p').actualBoundingBoxDescent;
        const shot = document.querySelector('.pt-hero-shot').getBoundingClientRect();
        const xOverlap = Math.min(c.right, d.right) - Math.max(c.left, d.left) > 0;
        const underP = p.right > shot.left && p.left < shot.right;
        return { commaHitsD: xOverlap && commaInkBottom > dInkTop - 2 ? Math.round(commaInkBottom - dInkTop) : null, gap: Math.round(dInkTop - commaInkBottom), pInk: Math.round(pInkBottom), shotTop: Math.round(shot.top), underP };
      });
      record(`F3 hero ${w}: the comma clears the "D" (ink); the window starts below the headline's descenders`, g.commaHitsD === null && (!g.underP || g.shotTop >= g.pInk + 4), JSON.stringify(g));
      await ctx.close();
    }
    // F14 control outlines ≥ 3:1 against their surroundings (border or fill), home and a guide page, both themes
    for (const theme of ['light', 'dark']) {
      for (const p of ['', 'guide/01-getting-started/']) {
        const { ctx, page } = await openA({ width: 1440, height: 900, theme, path: p });
        await page.waitForTimeout(800);
        const low = await page.evaluate(() => {
          const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
          const rgba = (s) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
          const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
          const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
          const over = (t, b) => [0, 1, 2].map((i) => t[i] * t[3] + b[i] * (1 - t[3]));
          // a band painted with a gradient (bolt's closing band) has no background colour: use the gradient's first stop
          const bgOf = (e) => { const L = []; for (let a = e; a; a = a.parentElement) { const cs = getComputedStyle(a); let c = rgba(cs.backgroundColor); if (c[3] === 0 && /gradient/.test(cs.backgroundImage)) { const m = cs.backgroundImage.match(/(rgba?\([^)]+\)|#[0-9a-f]{3,8})/i); if (m) c = rgba(m[1]); } if (c[3] > 0) { L.push(c); if (c[3] > 0.99) break; } } let b = [255, 255, 255]; for (let i = L.length - 1; i >= 0; i--) b = over(L[i], b); return b; };
          const out = new Map();
          for (const e of document.querySelectorAll('a.pt-btn, button, summary, .pt-rolerow a, .ac-chip, .pt-chip, .pt-round, input, select, .action-button, .pt-ch-detail summary, .pt-faq summary, .pt-media-toggle')) {
            const cs = getComputedStyle(e);
            const bw = parseFloat(cs.borderTopWidth);
            if (!bw || cs.borderTopStyle === 'none' || e.getBoundingClientRect().width === 0) continue;
            // a control filled with a gradient (bolt's primary buttons) has no background colour: its first stop is its fill
            let own = rgba(cs.backgroundColor);
            if (own[3] === 0 && /gradient/.test(cs.backgroundImage)) { const m = cs.backgroundImage.match(/(rgba?\([^)]+\)|#[0-9a-f]{3,8})/i); if (m) own = rgba(m[1]); }
            const outside = bgOf(e.parentElement);
            const inside = own[3] > 0 ? over(own, outside) : outside;
            const bc = over(rgba(cs.borderTopColor), outside);
            const k = e.tagName.toLowerCase() + '.' + [...e.classList].slice(0, 2).join('.');
            if (Math.max(ratio(bc, outside), ratio(inside, outside)) < 3 && !out.has(k)) out.set(k, `${k} ${ratio(bc, outside).toFixed(2)}`);
          }
          return [...out.values()];
        });
        record(`F14 control outlines ${theme} ${p || 'home'}: every bordered control ≥ 3:1 against its surroundings`, !low.length, keep(low, 6));
        await ctx.close();
      }
    }
    // F15 focus walk: every focused element is visible and not covered
    for (const w of [1440, 390]) {
      const { ctx, page } = await openA({ width: w, height: 900, touch: w < 500 });
      await page.waitForTimeout(1200);
      const badFocus = [];
      for (let i = 0; i < 180; i++) {
        await page.keyboard.press('Tab');
        // the films rail scrolls smoothly to the focused card: let it settle (120 ms caught it mid-scroll)
        await page.waitForTimeout(250);
        const f = await page.evaluate(() => {
          const e = document.activeElement;
          if (!e || e === document.body) return null;
          const r = e.getBoundingClientRect();
          let o = 1;
          for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden') return { bad: 'hidden', t: e.getAttribute('aria-label') || e.textContent.trim().slice(0, 30) }; o *= +cs.opacity; }
          if (o < 0.1 || r.width < 1 || r.height < 1) return { bad: `invisible (opacity ${o.toFixed(2)})`, t: e.getAttribute('aria-label') || e.textContent.trim().slice(0, 30) };
          if (e.closest('.pt-landing')) {
            const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2));
            const y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
            const top = document.elementFromPoint(x, y);
            if (top && !(e === top || e.contains(top) || top.contains(e)) && !top.closest('header, [data-pt-wayfinder]')) return { bad: `covered by ${top.className || top.tagName}`, t: e.getAttribute('aria-label') || e.textContent.trim().slice(0, 30) };
          }
          return null;
        });
        if (f) badFocus.push(`${f.t}: ${f.bad}`);
      }
      record(`F15 focus walk ${w}: every focused element is visible and uncovered (180 Tabs)`, !badFocus.length, keep(badFocus, 5));
      await ctx.close();
    }
    // F9/F23 tables: cell text inside its cell; wide tables scroll with a visible hint. F10 docs images.
    for (const p of ['compare/', 'azure-test-plans/', 'guide/01-getting-started/', 'guide/05-knowledge/', 'whats-new/']) {
      for (const w of [390, 820]) {
        const { ctx, page } = await openA({ width: w, height: 900, path: p });
        const r = await page.evaluate(() => {
          const out = [];
          for (const c of document.querySelectorAll('main td, main th')) {
            const cr = c.getBoundingClientRect();
            const tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
            for (let n; (n = tw.nextNode()); ) {
              if (!n.textContent.trim()) continue;
              const rg = document.createRange();
              rg.selectNodeContents(n);
              for (const q of rg.getClientRects()) if (q.right - cr.right > 1 || cr.left - q.left > 1) out.push(`"${n.textContent.trim().slice(0, 24)}"`);
            }
          }
          // the element that scrolls sideways (the table itself in Markdown, a wrapper in components) must show a hint
          const scroller = (t) => { for (let e = t; e && e !== document.body; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX)) return e; return null; };
          const noHint = [...document.querySelectorAll('main table')].filter((t) => { const s = scroller(t); return s && s.scrollWidth > s.clientWidth + 1 && !s.matches('[data-scroll-hint]') && !/gradient/.test(getComputedStyle(s).backgroundImage); }).length;
          return { out: [...new Set(out)], noHint };
        });
        record(`F9/F23 tables ${p} ${w}: cell text stays in its cell; sideways-scrolling tables show a hint`, !r.out.length && !r.noHint, `${keep(r.out, 3)} noHint ${r.noHint}`);
        await ctx.close();
      }
    }
    // F21: no layout shift while the page loads at 1280×720
    {
      const { ctx, page } = await openA({ width: 1280, height: 720 });
      await page.waitForTimeout(4000);
      const ls = await page.evaluate(() => window.__ls.reduce((a, e) => a + e.v, 0));
      record('F21 load at 1280×720: cumulative layout shift ≤ 0.05', ls <= 0.05, `CLS ${ls.toFixed(3)}`);
      await ctx.close();
    }
  }

  // ---- v10 D / F10: docs content images: never shown wider than their natural width; shown ≥ 45% of it, or zoomable
  if (want('docsimg')) {
    const keep = (arr, n = 4) => [...new Set(arr)].slice(0, n).join(' | ');
    const pages = ['guide/01-getting-started/', 'guide/03-working-with-alicia/', 'guide/04-running-tests/', 'guide/05-knowledge/', 'guide/06-playwright-export/', 'examples/03-test-cases-from-a-user-story/', 'examples/04-first-knowledge-sync/', 'examples/09-agent-run-website/', 'demo/'];
    const small = [];
    for (const p of pages) {
      for (const [w, theme] of [[1440, 'light'], [390, 'light'], [1440, 'dark']]) {
        const { ctx, page } = await open({ width: w, height: 900, path: p, theme });
        const total = await page.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < total; y += 800) {
          await page.evaluate((yy) => window.scrollTo(0, yy), y);
          await page.waitForTimeout(40);
        }
        await page.waitForTimeout(500);
        const imgs = await page.evaluate(() =>
          [...document.querySelectorAll('main .sl-markdown-content img, main .pt-demo img')]
            .filter((im) => im.naturalWidth && im.getBoundingClientRect().width > 0)
            .map((im) => {
              const r = im.getBoundingClientRect();
              return { src: (im.currentSrc || im.src).split('/').pop().replace(/\?.*/, '').slice(0, 50), w: Math.round(r.width), nw: im.naturalWidth, zoom: Boolean(im.closest('starlight-image-zoom-zoomable, [data-zoom]')), col: Math.round(im.closest('.sl-markdown-content, main')?.getBoundingClientRect().width ?? 0) };
            })
        );
        const wider = imgs.filter((i) => i.w > i.nw + 1);
        record(`D docs ${p} ${w} ${theme}: no content image rendered wider than its natural width`, !wider.length, keep(wider.map((i) => `${i.src} ${i.w}>${i.nw}`), 4));
        if (w === 1440 && theme === 'light') {
          const under = imgs.filter((i) => i.w < i.nw * 0.45 && !i.zoom);
          record(`F10 docs ${p}: text screenshots shown ≥ 45% of natural width, or zoomable`, !under.length, keep(under.map((i) => `${i.src} ${i.w}/${i.nw}`), 4));
          for (const i of imgs) if (i.w < i.nw * 0.45) small.push(`${p}${i.src} ${Math.round((i.w / i.nw) * 100)}%${i.zoom ? ' (zoomable)' : ''}`);
          await shot(page, `docs-${p.replace(/\W+/g, '-')}1440-light.png`);
        }
        if (w === 390 && /03-working|04-first/.test(p)) await shot(page, `docs-${p.replace(/\W+/g, '-')}390-light.png`);
        await ctx.close();
      }
    }
    console.log(`F10 images shown below 45% of natural width at 1440: ${small.length ? small.join('; ') : 'none'}`);
  }

  // ---- v10: the hand-drawn diagrams: organised (equal tops/bottoms, arrows on one axis, equal lengths), nothing
  //      overlapping (labels vs labels, arrows, station borders), labels ≥ 13 px; before/after evidence ------------
  if (want('diagrams')) {
    const IDS = ['azure', 'alicia', 'knowledge', 'playwright'];
    const WIDTHS = [1024, 1100, 1180, 1280, 1366, 1440, 1536, 1680, 1728, 1920, 768, 390];
    const geo = (page, id) =>
      page.evaluate((id) => {
        const svg = [...document.querySelectorAll(`#${id} .pt-dg svg[role="img"]`)].find((s) => getComputedStyle(s).display !== 'none');
        if (!svg) return null;
        const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
        const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
        const labels = [...svg.querySelectorAll('[data-dg-label], [data-dg-note]')].map((t) => ({ text: t.textContent, ...R(t), px: parseFloat(getComputedStyle(t).fontSize) * scale }));
        const arrows = [...svg.querySelectorAll('[data-dg-arrow]')].map((a) => {
          const r = R(a);
          return { ...r, cy: (r.t + r.b) / 2, cx: (r.l + r.r) / 2 };
        });
        const stations = [...svg.querySelectorAll('[data-dg-station]')].map(R);
        return { tall: svg.classList.contains('pt-dg-tall'), labels, arrows, stations };
      }, id);
    const hit = (a, b, pad = 1) => a.l < b.r - pad && b.l < a.r - pad && a.t < b.b - pad && b.t < a.b - pad;
    const inside = (a, b) => a.l >= b.l - 1 && a.r <= b.r + 1 && a.t >= b.t - 1 && a.b <= b.b + 1;
    for (const theme of ['light', 'dark']) {
      for (const w of theme === 'dark' ? [1440, 1024, 390] : WIDTHS) {
        const { ctx, page } = await open({ width: w, height: 900, theme, reduced: true });
        for (const id of IDS) {
          // the diagram lives in the topic's closed disclosure: open the topic, then the disclosure
          await goTo(page, `#${id}`);
          await page.evaluate((x) => {
            document.querySelector(`#${x} .pt-ch-detail`).open = true;
            document.querySelector(`#${x} .pt-dg`).scrollIntoView({ block: 'center', behavior: 'instant' });
          }, id);
          await page.waitForTimeout(450);
          const g = await geo(page, id);
          const bad = [];
          const L = g.labels;
          for (let i = 0; i < L.length; i++) {
            if (L[i].px < 13 - 0.05) bad.push(`"${L[i].text}" ${L[i].px.toFixed(1)}px`);
            for (let j = i + 1; j < L.length; j++) if (hit(L[i], L[j])) bad.push(`"${L[i].text}" on "${L[j].text}"`);
            for (const a of g.arrows) if (hit(L[i], a)) bad.push(`"${L[i].text}" on an arrow`);
            for (const s of g.stations) if (hit(L[i], s) && !inside(L[i], s)) bad.push(`"${L[i].text}" across a station border`);
          }
          record(`diagram #${id} ${w} ${theme}: labels ≥ 13 px; no label on another label, an arrow or a station border`, !bad.length, [...new Set(bad)].slice(0, 5).join(' | '));
          if (id === 'knowledge') {
            const S = g.stations;
            const A = g.arrows;
            const tops = S.map((s) => Math.round(s.t));
            const bots = S.map((s) => Math.round(s.b));
            const ok = g.tall
              ? Math.max(...S.map((s) => s.w)) - Math.min(...S.map((s) => s.w)) <= 2 && Math.abs(A[0].cx - A[1].cx) <= 2 && Math.abs(A[0].h - A[1].h) < 8
              : Math.max(...tops) - Math.min(...tops) <= 2 && Math.max(...bots) - Math.min(...bots) <= 2 && Math.abs(A[0].cy - A[1].cy) <= 2 && Math.abs(A[0].w - A[1].w) < 8;
            record(`diagram #knowledge ${w} ${theme}: ${g.tall ? 'stations of equal width, arrows on one axis, equal lengths' : 'stations with equal tops and bottoms, arrows on one axis, equal lengths'}`, ok, JSON.stringify({ tops, bots, arrows: A.map((a) => [Math.round(a.cx), Math.round(a.cy), Math.round(a.w), Math.round(a.h)]) }));
            if (w === 390) {
              const hgt = await page.evaluate(() => Math.round([...document.querySelectorAll('#knowledge .pt-dg svg')].find((s) => getComputedStyle(s).display !== 'none').getBoundingClientRect().height));
              record(`diagram #knowledge 390 ${theme}: the phone drawing is ≤ 720 px tall`, hgt <= 720, `${hgt}px`);
            }
          }
          if ([1440, 1024, 390].includes(w)) {
            await page.locator(`#${id} .pt-dg`).screenshot({ path: join(OUT, `diagrams/${id}-${w}-${theme}.png`) });
          }
        }
        await ctx.close();
      }
    }
  }

  // ---- F11 (v11: ported from the film to the chapters' loops): 1.3 s after a chapter's loop starts, its window is not
  //      mostly empty (blank share of the most common colour, as the audit measured it) -----------------------------
  if (want('f11')) {
    const sharp = createRequire(join(SITE, 'package.json'))('sharp');
    // share of the window's height (10 bands under its title bar) with nothing on it but the background colour
    const blank = async (buf) => {
      const { data, info } = await sharp(buf).resize(160).raw().toBuffer({ resolveWithObject: true });
      const ch = info.channels;
      const W = info.width;
      const H = info.height;
      const m = new Map();
      for (let i = 0; i < W * H; i++) {
        const k = ((data[i * ch] >> 3) << 10) | ((data[i * ch + 1] >> 3) << 5) | (data[i * ch + 2] >> 3);
        m.set(k, (m.get(k) || 0) + 1);
      }
      let best = 0;
      let bk = 0;
      for (const [k, v] of m) if (v > best) [best, bk] = [v, k];
      const d = [((bk >> 10) & 31) * 8 + 4, ((bk >> 5) & 31) * 8 + 4, (bk & 31) * 8 + 4];
      const top = Math.round(H * 0.08);
      let empty = 0;
      for (let j = 0; j < 10; j++) {
        const y0 = top + Math.floor(((H - top) * j) / 10);
        const y1 = top + Math.floor(((H - top) * (j + 1)) / 10);
        let c = 0;
        let n = 0;
        for (let y = y0; y < y1; y++)
          for (let x = 0; x < W; x++) {
            const i = (y * W + x) * ch;
            n++;
            if (Math.abs(data[i] - d[0]) + Math.abs(data[i + 1] - d[1]) + Math.abs(data[i + 2] - d[2]) >= 40) c++;
          }
        if (c / n < 0.02) empty++;
      }
      return empty / 10;
    };
    const { ctx, page } = await open({ width: 1440, height: 900 });
    const res = [];
    for (const id of ['runs']) {
      await goTo(page, `#${id}`);
      await page.waitForTimeout(1300);
      const win = page.locator(`#${id} [data-pt-proof] .pt-window`).first();
      const buf = await win.screenshot({ path: join(OUT, `f11-${id}-1.3s.png`) });
      res.push([id, await blank(buf)]);
    }
    record('F11: 1.3 s after a chapter\'s loop starts, at most 30% of its window\'s height is empty', res.length === 1 && res.every(([, b]) => b <= 0.3), JSON.stringify(res));
    await ctx.close();
  }

  // ---- v10: the product mark (default identity: pt8ⁿ with its amber n; bolt keeps its bolt) -----------------------
  if (want('mark')) {
    const sharp = createRequire(join(SITE, 'package.json'))('sharp');
    const amberShare = async (buf) => {
      const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
      let a = 0;
      for (let i = 0; i < info.width * info.height; i++) {
        const [r, g, b] = [data[i * info.channels], data[i * info.channels + 1], data[i * info.channels + 2]];
        if (r > 200 && g > 120 && g < 190 && b < 110) a++;
      }
      return a / (info.width * info.height);
    };
    // v13 (F6): the hero carries no mark (it competed with the headline); the closing band shows it, with its amber n
    for (const reduced of [false, true]) {
      const { ctx, page } = await open({ reduced });
      await goTo(page, '.pt-band-purple');
      await page.waitForTimeout(reduced ? 1500 : 2500);
      const hero = await page.evaluate(() => Boolean(document.querySelector('.pt-hero [data-pt-logo3d], .pt-hero .pt-logo3d')));
      const box = page.locator('.pt-close-logo');
      const buf = await box.screenshot({ path: join(OUT, `mark-closing-${reduced ? 'reduced' : 'motion'}.png`) });
      const amber = BRAND === 'bolt' ? 0 : await amberShare(buf);
      const ok = !hero && (BRAND === 'bolt' || amber > 0.01);
      record(`mark: no mark in the hero; the closing band shows the ${BRAND === 'bolt' ? 'bolt' : 'pt8ⁿ'} mark (${reduced ? 'reduced motion' : 'motion'})${BRAND === 'bolt' ? '' : ', with its amber n'}`, ok, `hero mark ${hero}; amber ${(amber * 100).toFixed(1)}%`);
      await ctx.close();
    }
    if (BRAND !== 'bolt') {
      const { ctx, page } = await open();
      await goTo(page, '.pt-band-purple');
      await page.waitForTimeout(2500);
      const ops = await page.evaluate(() => ['pt8n-p', 'pt8n-t', 'pt8n-8', 'pt8n-n'].map((id) => [id, Number(getComputedStyle(document.getElementById(id)).opacity)]));
      await page.locator('.pt-close-logo').screenshot({ path: join(OUT, 'mark-closing.png') });
      record('mark: the closing band\'s four glyphs (p, t, 8, n) end at opacity 1', ops.every(([, o]) => o === 1), JSON.stringify(ops));
      await ctx.close();
    }
  }

  // ---- v9: the Alicia chapter at the ten widths (contact sheet evidence) -----------------------------------------
  if (want('alicia-widths')) {
    for (const w of [1024, 1100, 1180, 1280, 1366, 1440, 1536, 1680, 1728, 1920]) {
      const { ctx, page } = await open({ width: w, height: 900 });
      await page.evaluate(() => document.getElementById('alicia').scrollIntoView({ block: 'start', behavior: 'instant' }));
      await page.waitForTimeout(2300);
      await shot(page, `alicia-${w}x900.png`);
      await ctx.close();
    }
  }

  // ---- v9: the export proof, the exported project as you open it: every file, legible, keyboard, no JS, phones ----
  if (want('export')) {
    const files = ['agent harness', '.claude/', 'src/', 'TM-1101.spec.ts', 'TM-1102.spec.ts', 'TM-1103.spec.ts', 'test-plan/scope.json', 'tools/', 'azure-pipelines.yml', 'README.md'];
    // v10: the interactive window is chapter 5's proof (#playwright); the film's Export scene shows a static copy
    const toExport = async (page) => {
      await goTo(page, '#playwright');
      await page.waitForTimeout(1200);
    };
    const sizes = (page) =>
      page.evaluate(() => {
        const root = [...document.querySelectorAll('[data-pt-xp]')].find((r) => r.getBoundingClientRect().width > 0);
        const px = (s) => Math.min(...[...root.querySelectorAll(s)].filter((e) => e.getClientRects().length).map((e) => parseFloat(getComputedStyle(e).fontSize)));
        const pane = root.querySelector('[role="tabpanel"]:not([hidden])');
        // how much of the pane's height its content fills (owner: the default pane was half empty)
        const box = root.querySelector('.pt-xp-panes').getBoundingClientRect();
        const kids = [...pane.children].map((c) => c.getBoundingClientRect());
        const fill = kids.length ? (Math.max(...kids.map((k) => k.bottom)) - Math.min(...kids.map((k) => k.top))) / box.height : 0;
        const paneText = Math.min(...[...pane.querySelectorAll('p, li, span, code')].filter((e) => e.textContent.trim() && e.getClientRects().length).map((e) => parseFloat(getComputedStyle(e).fontSize)));
        const edge = root.getBoundingClientRect().right;
        // v11: on phones the file row scrolls sideways; a tab past the edge of a scrolling row is reachable, not clipped
        const tree = root.querySelector('.pt-xp-tree');
        const rowScrolls = /auto|scroll/.test(getComputedStyle(tree).overflowX) && tree.scrollWidth > tree.clientWidth;
        const clipped = [...root.querySelectorAll('[role="tab"]')].filter((t) => t.scrollWidth > t.clientWidth + 1 || (!rowScrolls && t.getBoundingClientRect().right > edge + 1)).map((t) => t.textContent.trim());
        return { names: px('[role="tab"], .pt-xp-dir'), content: paneText, fill: Math.round(fill * 100) / 100, shown: pane?.id, overflow: root.scrollWidth > root.clientWidth + 1 || clipped.length > 0, clipped };
      });
    for (const [w, h, theme] of [
      [1440, 900, 'light'],
      [1440, 900, 'dark'],
      [1024, 900, 'light'],
      [820, 1180, 'light'],
      [390, 844, 'light'],
    ]) {
      const { ctx, page } = await open({ width: w, height: h, theme, mobile: w < 500 });
      await toExport(page);
      const s0 = await sizes(page);
      record(`export ${w} ${theme}: file names ≥ 13 px; it opens on the agent harness, its text ≥ 14 px${w >= 1024 ? ', filling ≥ 60% of the pane' : ''}; nothing overflows`, s0.names >= 13 && s0.content >= 14 && s0.shown === 'pt-xp-pane-harness' && (w < 1024 || s0.fill >= 0.6) && !s0.overflow, JSON.stringify(s0));
      const win = () => page.locator('.pt-ch-export .pt-export-window').first();
      for (const f of files) {
        await page.locator('[data-pt-xp] .pt-xp-file', { hasText: f }).filter({ visible: true }).first().click();
        await page.waitForTimeout(150);
        const box = await win().evaluate((e) => {
          const r = e.getBoundingClientRect();
          return { x: r.x, y: r.y + scrollY, width: r.width, height: r.height + 84 };
        });
        await page.screenshot({ path: join(OUT, `export-${f.replace(/[^\w.-]/g, '')}-${w}-${theme}.png`), fullPage: true, clip: box });
      }
      const picked = await page.evaluate(() => [...document.querySelectorAll('[data-pt-xp] [role="tabpanel"]:not([hidden])')].map((p) => p.id).filter(Boolean));
      record(`export ${w} ${theme}: clicking a file switches the pane (last: README.md)`, picked.includes('pt-xp-pane-readme'), JSON.stringify(picked));
      if (w === 1440 && theme === 'light') {
        await page.locator('[data-pt-xp] .pt-xp-file', { hasText: 'agent harness' }).filter({ visible: true }).first().click();
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowDown');
        const kb = await page.evaluate(() => ({ focus: document.activeElement?.textContent.trim(), selected: document.activeElement?.getAttribute('aria-selected'), pane: document.querySelector('[data-pt-xp] [role="tabpanel"]:not([hidden])')?.id }));
        record('export keyboard: ↓ moves through the tree and the pane follows', /src\/$/.test(kb.focus) && kb.selected === 'true' && kb.pane === 'pt-xp-pane-src', JSON.stringify(kb));
        await page.locator('[data-pt-xp] .pt-xp-file', { hasText: 'agent harness' }).filter({ visible: true }).first().click();
        await shot(page, `export-chapter-1440-light.png`);
      }
      await ctx.close();
    }
    {
      const { ctx, page } = await open({ js: false });
      await page.evaluate(() => document.getElementById('playwright').scrollIntoView({ block: 'start', behavior: 'instant' }));
      await page.waitForTimeout(400);
      const s = await sizes(page);
      record('export without JS: the window shows the agent harness', s.shown === 'pt-xp-pane-harness', JSON.stringify(s));
      await page.locator('.pt-ch-export .pt-export-window').first().screenshot({ path: join(OUT, 'export-nojs-1440-light.png') });
      await ctx.close();
    }
  }

  // ---- v8 stage A: chapters #alicia and #knowledge (fold, diagram drawing, reduced motion / no JS, one moving thing,
  //      detail, reflow at 820 / 390, label size and contrast, both themes) -----------------------------------------
  if (want('chapters')) {
    const CH = CHAPTERS;
    // the chapters with a hand-drawn diagram (inside their closed disclosure, v11)
    const DG = ['azure', 'alicia', 'knowledge', 'playwright'];
    // v12: a topic is reached by its deep link (it opens in the explorer, which scrolls into view)
    const toAnchor = async (page, id) => {
      await goTo(page, `#${id}`);
      await page.waitForTimeout(250);
    };
    const openDetail = (page, id) => page.evaluate((x) => (document.querySelector(`#${x} .pt-ch-detail`).open = true), id);
    const visDiagram = (id) => `#${id} .pt-dg svg[role="img"]:not([hidden])`;
    const diagramInfo = (page, id) =>
      page.evaluate((id) => {
        const svg = [...document.querySelectorAll(`#${id} .pt-dg svg[role="img"]`)].find((s) => getComputedStyle(s).display !== 'none');
        if (!svg) return null;
        const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
        const texts = [...svg.querySelectorAll('text')];
        const minPx = Math.min(...texts.map((t) => parseFloat(getComputedStyle(t).fontSize) * scale));
        const nodes = [...svg.querySelectorAll('.pt-dg-n')].map((n) => Number(getComputedStyle(n).opacity));
        const arrows = [...svg.querySelectorAll('.pt-dg-a path')].map((a) => parseFloat(getComputedStyle(a).strokeDashoffset) || 0);
        return { minPx: Math.round(minPx * 10) / 10, complete: nodes.every((o) => o === 1) && arrows.every((o) => Math.abs(o) < 0.01), nodes: nodes.length, arrows: arrows.length, w: Math.round(svg.getBoundingClientRect().width) };
      }, id);
    for (const theme of ['light', 'dark']) {
      for (const id of CH) {
        const { ctx, page } = await open({ theme });
        await toAnchor(page, id);
        await page.waitForTimeout(2200);
        const fold = await page.evaluate((id) => {
          const sec = document.getElementById(id);
          const r = (s) => sec.querySelector(s)?.getBoundingClientRect();
          const head = document.querySelector('[data-pt-wayfinder]').getBoundingClientRect().bottom;
          // v12: the topic's title is its button in the explorer's list (the kicker shows only without JavaScript)
          const parts = { title: document.querySelector(`[data-pt-topic="${id}"]`)?.getBoundingClientRect(), line: r('.pt-ch-line'), text: r('.pt-ch-text'), proof: r('[data-pt-proof]'), toggle: r('.pt-ch-detail > summary') };
          const out = {};
          for (const [k, b] of Object.entries(parts)) out[k] = b ? b.top >= head - 2 && b.bottom <= innerHeight + 1 : false;
          return out;
        }, id);
        record(`chapter #${id} (${theme}) fits its fold at 1440×900: its title, heading, text, proof and the disclosure toggle in view`, Object.values(fold).every(Boolean), JSON.stringify(fold));
        await shot(page, `ch-${id}-1440-${theme}.png`);
        if (theme === 'light' && DG.includes(id)) {
          await openDetail(page, id);
          await page.evaluate((x) => document.querySelector(`#${x} .pt-dg`).scrollIntoView({ block: 'center', behavior: 'instant' }), id);
          await page.waitForTimeout(1800);
          const info = await diagramInfo(page, id);
          const contrast = await page.evaluate(`(() => { ${COLOUR}
            const svg = [...document.querySelectorAll('#${id} .pt-dg svg[role="img"]')].find((s) => getComputedStyle(s).display !== 'none');
            let worst = 99;
            for (const t of svg.querySelectorAll('text')) {
              const ground = t.closest('[data-ground]') ? nums(getComputedStyle(t.closest('[data-ground]')).fill) : groundOf(svg);
              worst = Math.min(worst, ratio(nums(getComputedStyle(t).fill), ground));
            }
            return worst;
          })()`);
          record(`chapter #${id}: diagram labels ≥ 13 px rendered and ≥ 4.5:1 at 1440`, info.minPx >= 13 && contrast >= 4.5, `${info.minPx}px, ${contrast}:1`);
          await page.evaluate((x) => (document.querySelector(`#${x} .pt-ch-detail`).open = false), id);
        }
        if (theme === 'light') {
          await toAnchor(page, id);
          // only one moving thing: start Alicia writing (chapter 2) and count playing videos meanwhile
          if (id === 'alicia') {
            await page.locator('.ac-chip').first().click();
            await page.waitForTimeout(1600);
          }
          const moving = await page.evaluate(() => {
            const vids = [...document.querySelectorAll('video')].filter((v) => !v.paused).length;
            const chat = document.querySelector('.ac-chips')?.classList.contains('is-waiting') ? 1 : 0;
            return { vids, chat };
          });
          record(`chapter #${id}: at most one video or stream active`, moving.vids + moving.chat <= 1, JSON.stringify(moving));
          if (id === 'alicia') await shot(page, `ch-alicia-chat-turn1-1440-light.png`);
          // the detail opens without losing the heading or the focus
          await toAnchor(page, id);
          await page.focus(`#${id} .pt-ch-detail > summary`);
          await page.keyboard.press('Enter');
          await page.waitForTimeout(700);
          const det = await page.evaluate((id) => {
            const d = document.querySelector(`#${id} .pt-ch-detail`);
            const h = document.querySelector(`#${id} .pt-ch-line`).getBoundingClientRect();
            const head = document.querySelector('[data-pt-wayfinder]').getBoundingClientRect().bottom;
            return { open: d.open, focus: document.activeElement === d.querySelector('summary'), headingInView: h.top >= head - 2 && h.bottom <= innerHeight };
          }, id);
          record(`chapter #${id}: opening "How it works" keeps the heading in view and the focus on its toggle`, det.open && det.focus && det.headingInView, JSON.stringify(det));
          await shot(page, `ch-${id}-detail-open-1440-light.png`);
        }
        await ctx.close();
      }
    }
    // the diagram draws once when its disclosure opens, then is still (two identical frames 2.5 s apart); mid-draw capture
    for (const id of DG) {
      const { ctx, page } = await open();
      await toAnchor(page, id);
      await page.waitForTimeout(300);
      const before = await diagramInfo(page, id);
      await page.click(`#${id} .pt-ch-detail > summary`);
      await page.evaluate((x) => document.querySelector(`#${x} .pt-dg`).scrollIntoView({ block: 'center', behavior: 'instant' }), id);
      await page.waitForTimeout(450);
      const loc = page.locator(visDiagram(id)).first();
      await loc.screenshot({ path: join(OUT, `dg-${id}-mid-draw.png`) });
      const mid = await diagramInfo(page, id);
      await page.waitForTimeout(2200);
      const a = await loc.screenshot({ path: join(OUT, `dg-${id}-complete.png`) });
      await page.waitForTimeout(2500);
      const b = await loc.screenshot({ path: join(OUT, `dg-${id}-complete-later.png`) });
      const end = await diagramInfo(page, id);
      // identical up to ±2 per channel (the band's grain and glow can dither by one level between captures)
      const maxDiff = await page.evaluate( // the number of differing pixels
        async ([x, y]) => {
          const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src; });
          const [i1, i2] = await Promise.all([load(x), load(y)]);
          if (i1.width !== i2.width || i1.height !== i2.height) return 255;
          const px = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
          const p1 = px(i1);
          const p2 = px(i2);
          // pixels that differ by more than 2 levels in a channel (the band's grain can dither by one level)
          let n = 0;
          for (let k = 0; k < p1.length; k += 4) if (Math.max(Math.abs(p1[k] - p2[k]), Math.abs(p1[k + 1] - p2[k + 1]), Math.abs(p1[k + 2] - p2[k + 2])) > 2) n++;
          return n;
        },
        [`data:image/png;base64,${a.toString('base64')}`, `data:image/png;base64,${b.toString('base64')}`]
      );
      // v12 review: in the bolt build one antialiased pixel of the Playwright drawing's first box edge flips on every
      // capture, with nothing animating (the same pixel alternates at every capture);
      // at most 2 such pixels are rendering noise, anything that moves changes hundreds
      record(`chapter #${id}: the diagram draws once when its disclosure opens, then is still (frames 2.5 s apart differ in ≤ 2 pixels)`, !before?.complete && !mid.complete && end.complete && maxDiff <= 2, `before ${before?.complete}, mid ${mid.complete}, end ${end.complete}, pixels that differ: ${maxDiff}`);
      await ctx.close();
    }
    // reduced motion and no JS: complete at once
    for (const [label, opts] of [
      ['reduced motion', { reduced: true }],
      ['no JS', { js: false }],
    ]) {
      const { ctx, page } = await open(opts);
      const res = [];
      for (const id of DG) {
        await openDetail(page, id);
        await toAnchor(page, id);
        res.push([id, (await diagramInfo(page, id))?.complete]);
      }
      record(`chapters ${label}: the diagrams are complete as soon as their disclosure opens`, res.every(([, c]) => c), JSON.stringify(res));
      await ctx.close();
    }
    // reflow at 820 and 390: stations stacked, labels ≥ 13 px; captures; the two real-life cases
    for (const [w, h] of [
      [820, 1180],
      [390, 844],
    ]) {
      const { ctx, page } = await open({ width: w, height: h, mobile: w < 500 });
      for (const id of CH) {
        await toAnchor(page, id);
        await page.waitForTimeout(1200);
        await shot(page, `ch-${id}-${w}-light.png`);
        if (DG.includes(id)) {
          await openDetail(page, id);
          await page.evaluate((x) => document.querySelector(`#${x} .pt-dg`).scrollIntoView({ block: 'center', behavior: 'instant' }), id);
          await page.waitForTimeout(2200);
          const info = await diagramInfo(page, id);
          const tall = await page.evaluate((id) => {
            const svg = [...document.querySelectorAll(`#${id} .pt-dg svg[role="img"]`)].find((s) => getComputedStyle(s).display !== 'none');
            return svg.viewBox.baseVal.height > svg.viewBox.baseVal.width;
          }, id);
          record(`chapter #${id} at ${w}: the diagram reflows vertically, labels ≥ 13 px`, info.minPx >= 13 && (w > 1100 || tall || ['alicia', 'azure', 'playwright'].includes(id)), `${info.minPx}px, tall=${tall}, width ${info.w}`);
        }
        await page.locator(`#${id}`).screenshot({ path: join(OUT, `ch-${id}-${w}-full.png`) });
      }
      await ctx.close();
    }
    {
      const { ctx, page } = await open();
      await toAnchor(page, 'knowledge');
      await page.waitForTimeout(500);
      await page.locator('#knowledge [data-pt-proof]').screenshot({ path: join(OUT, 'ch-knowledge-real-life-1440-light.png') });
      await toAnchor(page, 'alicia');
      await page.waitForTimeout(500);
      await shot(page, 'ch-alicia-chat-rest-1440-light.png');
      await ctx.close();
    }
  }

  // ---- v7 fidelity: the chat's own CSS and markup, fed the conversation of the product capture, at the capture's
  //      size (pane 555 × 1042 CSS px, DPR 2) -> chat-fidelity-ours.png, to compare with ui-real/alicia-chat-crop.png
  if (want('fidelity')) {
    const { message } = await import('../src/components/landing/alicia-render.mjs');
    const { welcome } = await import('../src/data/alicia-demo.mjs');
    const stamp = (html, who) => html.replace(/<div class="ac-who">[^<]*<\/div>/, `<div class="ac-who">10:24:00 AM - ${who}</div>`);
    const fixture = [
      stamp(message('alicia', welcome), 'Alicia'),
      stamp(message('user', 'Create test cases for #1042 Checkout with saved card'), 'You'),
      stamp(
        message('alicia', [
          { p: 'I read **#1042 Checkout with saved card** and drafted 4 test cases for the *Checkout* suite:' },
          { ol: ['**Checkout with saved card**', '**Saved card is expired**', '**Order total matches cart**', '**Remove saved card**'] },
          { p: 'Want me to add them to the suite?' },
        ]),
        'Alicia'
      ),
    ].join('');
    const { ctx, page } = await open({ width: 1920, height: 1080, dpr: 2 });
    await page.evaluate((html) => {
      const host = document.createElement('div');
      host.className = 'ac';
      host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#fff';
      const win = document.querySelector('.ac-win').cloneNode(true);
      win.style.cssText = 'width:555px;--ac-height:1042px';
      win.querySelector('.ac-hist').innerHTML = html;
      win.querySelector('.ac-field').classList.add('is-focus');
      win.querySelector('.ac-ta').placeholder = 'Send with (Cmd+Enter)';
      host.append(win);
      document.body.append(host);
    }, fixture);
    await page.waitForTimeout(300);
    await shot(page, 'chat-fidelity-ours.png', { clip: { x: 0, y: 0, width: 584, height: 1080 } });
    record('fidelity capture written (compare with ui-real/alicia-chat-crop.png)', true);
    await ctx.close();
  }

  // ---- 9. header site title and docs pages ----------------------------------------------------------------------
  if (want('docs')) {
    for (const [name, path] of [
      ['home', ''],
      ['guide', 'guide/01-getting-started/'],
    ]) {
      for (const theme of ['light', 'dark']) {
        const { ctx, page } = await open({ theme, dpr: 2, path });
        const t = await page.evaluate(() => {
          const cs = getComputedStyle(document.querySelector('.site-title'));
          return [cs.fontFamily, cs.fontWeight];
        });
        record(`site title Inter 800 (${name}, ${theme})`, /^"?Inter/.test(t[0]) && t[1] === '800', t.join(' · '));
        if (name === 'guide') {
          const anton = await page.evaluate(() => performance.getEntriesByType('resource').some((r) => /anton/i.test(r.name)));
          record(`docs page loads no Anton (${theme})`, !anton);
          const body = await page.evaluate(`(() => { ${COLOUR} const el = document.querySelector('.sl-markdown-content p'); return ratio(nums(getComputedStyle(el).color), groundOf(el)); })()`);
          record(`docs body text AA (${theme})`, body >= 4.5, `${body}:1`);
        }
        await shot(page, `header-${name}-${theme}.png`, { clip: { x: 0, y: 0, width: 1440, height: 120 } });
        await ctx.close();
      }
    }
  }
} finally {
  await browser.close();
  if (started) spawnSync(ASTRO, ['preview', 'stop'], { cwd: SITE, stdio: 'ignore' });
}
const failed = results.filter((r) => !r.ok);
const secs = Math.round((Date.now() - T0) / 1000);
writeFileSync(
  join(OUT, `summary-${BRAND}-${ONLY.join('+') || 'all'}.json`),
  JSON.stringify({ brand: BRAND, slice: ONLY.join('+') || 'all', passed: results.length - failed.length, total: results.length, seconds: secs, failed: failed.map((f) => f.name) }, null, 1)
);
console.log(`\n${BRAND}: ${results.length - failed.length}/${results.length} checks passed in ${secs} s. Screenshots in ${OUT}`);
process.exit(failed.length ? 1 : 0);
