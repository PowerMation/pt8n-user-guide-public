// Copies the landing's product media from the media worker's output folder into the site, and regenerates
// src/data/media.mjs from its manifest. Node built-ins only (plus ffprobe, if installed, for video sizes).
//
//   npm run sync:media                       (source: ../../t8n-landing-media/out, or env LANDING_MEDIA_OUT)
//
// The folder fills up progressively (stills first, then loops), so the script copies whatever is there and is run
// again later. It never deletes anything. What goes where:
//   still-*.png / still-*.jpg      → src/assets/landing/   (optimized by astro:assets)
//   <slot>.mp4, <slot>.webm        → public/media/loops/
//   posters (*poster*.jpg|png|webp) → public/media/loops/
//   manifest.json                  → read; src/data/media.mjs is written from it (slot → still, poster, mp4, webm,
//                                    width, height, alt, duration). Without a manifest, slots are inferred from
//                                    file names (<slot>.mp4, <slot>-poster.jpg).

import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SITE = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(process.env.LANDING_MEDIA_OUT ?? join(SITE, '..', '..', 't8n-landing-media', 'out'));
const STILLS = join(SITE, 'src', 'assets', 'landing');
const LOOPS = join(SITE, 'public', 'media', 'loops');
const DATA = join(SITE, 'src', 'data', 'media.mjs');
const SLOTS = ['hero-loop', 'step-plan', 'step-write', 'step-run', 'step-steer', 'step-live'];
// stills the page no longer uses: never copied into src/assets/landing/ nor listed in media.mjs, even while the media
// folder still has them (the Azure DevOps plan frame showed test titles such as "[15599 duplicate] …"; v12 uses a test
// case work item instead)
const RETIRED = new Set(['still-plan-grid.png', 'crop-plan-cases.png']);

mkdirSync(STILLS, { recursive: true });
mkdirSync(LOOPS, { recursive: true });

const log = [];
const same = (a, b) => existsSync(b) && statSync(a).size === statSync(b).size && statSync(a).mtimeMs <= statSync(b).mtimeMs;
const copy = (from, to) => {
  if (same(from, to)) return false;
  copyFileSync(from, to);
  log.push(`copied ${from.slice(SRC.length + 1)} → ${to.slice(SITE.length + 1)}`);
  return true;
};

/** Width and height of a PNG or JPEG, read from its header. */
function imageSize(file) {
  const b = readFileSync(file);
  if (b.readUInt32BE(0) === 0x89504e47) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i < b.length; ) {
      if (b[i] !== 0xff) return null;
      const marker = b[i + 1];
      const len = b.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
        return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
      i += 2 + len;
    }
  }
  return null;
}

/** Width, height and duration of a video, from ffprobe when it is installed. */
function videoInfo(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', file], { encoding: 'utf8' });
  if (r.status !== 0) return {};
  try {
    const j = JSON.parse(r.stdout);
    return { width: j.streams?.[0]?.width, height: j.streams?.[0]?.height, duration: Number(j.format?.duration) || undefined };
  } catch {
    return {};
  }
}

// ---- 1. copy files --------------------------------------------------------------------------------------------
const files = existsSync(SRC) ? readdirSync(SRC).filter((f) => statSync(join(SRC, f)).isFile()) : [];
if (!files.length) log.push(`no media in ${SRC} yet`);
for (const f of files) {
  if (RETIRED.has(f)) continue;
  if (/^still-.*\.(png|jpe?g)$/i.test(f)) copy(join(SRC, f), join(STILLS, f));
  else if (/\.(mp4|webm)$/i.test(f) || /poster.*\.(jpe?g|png|webp)$/i.test(f)) copy(join(SRC, f), join(LOOPS, f));
}

// ---- 2. read the manifest (any of a few shapes) -----------------------------------------------------------------
let manifest = null;
if (files.includes('manifest.json')) {
  try {
    manifest = JSON.parse(readFileSync(join(SRC, 'manifest.json'), 'utf8'));
  } catch (e) {
    log.push(`manifest.json unreadable: ${e.message}`);
  }
}
const { notes } = existsSync(join(SITE, 'src', 'data', 'media-notes.mjs')) ? await import(pathToFileURL(join(SITE, 'src', 'data', 'media-notes.mjs')).href) : { notes: {} };
const entries = [];
if (Array.isArray(manifest)) entries.push(...manifest);
else if (manifest && typeof manifest === 'object') {
  const inner = manifest.slots ?? manifest.loops ?? manifest.items ?? manifest.media ?? manifest;
  if (Array.isArray(inner)) entries.push(...inner);
  else for (const [k, v] of Object.entries(inner)) if (v && typeof v === 'object') entries.push({ slot: k, ...v });
}
// manifest items keyed by file ({ file: "hero-loop.mp4", kind: "loop" | "poster" | "still", alt, … }) are grouped
// into slots by their file stem ("hero-loop.mp4", "hero-loop.webm", "hero-loop-poster.jpg" → slot "hero-loop")
if (entries.length && entries.every((e) => e && typeof e.file === 'string' && !e.slot && !e.name && !e.id)) {
  const grouped = new Map();
  for (const e of entries) {
    const f = e.file;
    const slot = f.replace(/\.(mp4|webm|jpe?g|png|webp)$/i, '').replace(/-poster$/i, '');
    const g = grouped.get(slot) ?? { slot };
    if (/\.mp4$/i.test(f)) Object.assign(g, { mp4: f, width: e.width, height: e.height, duration: e.duration, alt: e.alt ?? g.alt, shows: e.shows ?? g.shows, beats: e.beats ?? g.beats });
    else if (/\.webm$/i.test(f)) Object.assign(g, { webm: f, alt: g.alt ?? e.alt });
    else if (/-poster\./i.test(f) || e.kind === 'poster') g.poster = f;
    else if (/^still-/i.test(f) || e.kind === 'still') Object.assign(g, { still: f, alt: e.alt ?? g.alt });
    grouped.set(slot, g);
  }
  entries.length = 0;
  entries.push(...grouped.values());
}
const pick = (o, ...keys) => {
  for (const k of keys) if (o?.[k] !== undefined && o[k] !== null && o[k] !== '') return o[k];
  return undefined;
};
const fileOf = (v) => (typeof v === 'string' ? v.split('/').pop() : typeof v === 'object' && v ? pick(v, 'file', 'path', 'src')?.split('/').pop() : undefined);

// ---- 3. one record per slot -------------------------------------------------------------------------------------
const slots = {};
const names = new Set([...SLOTS, ...entries.map((e) => pick(e, 'slot', 'name', 'id')).filter(Boolean)]);
for (const name of names) {
  const e = entries.find((x) => pick(x, 'slot', 'name', 'id') === name) ?? {};
  const mp4 = fileOf(pick(e, 'mp4', 'video', 'src')) ?? (files.includes(`${name}.mp4`) ? `${name}.mp4` : undefined);
  const webm = fileOf(pick(e, 'webm')) ?? (files.includes(`${name}.webm`) ? `${name}.webm` : undefined);
  const poster =
    fileOf(pick(e, 'poster')) ?? files.find((f) => new RegExp(`^${name}[-.]poster\\.(jpe?g|png|webp)$`, 'i').test(f));
  const still = fileOf(pick(e, 'still', 'stillPng', 'still_png'));
  const rec = {};
  if (still && existsSync(join(STILLS, still))) rec.still = still;
  if (mp4 && existsSync(join(LOOPS, mp4))) {
    rec.mp4 = mp4;
    const info = videoInfo(join(LOOPS, mp4));
    rec.width = Number(pick(e, 'width', 'w')) || info.width;
    rec.height = Number(pick(e, 'height', 'h')) || info.height;
    rec.duration = Number(pick(e, 'duration', 'durationSeconds', 'seconds')) || info.duration;
  }
  if (webm && existsSync(join(LOOPS, webm))) rec.webm = webm;
  if (poster && existsSync(join(LOOPS, poster))) {
    rec.poster = poster;
    const size = imageSize(join(LOOPS, poster));
    if (size && !rec.width) Object.assign(rec, size);
  }
  // the measured duration wins over a declared one (recut loops keep their names; the manifest may lag)
  if (rec.mp4) {
    const measured = videoInfo(join(LOOPS, rec.mp4)).duration;
    if (measured) rec.duration = Math.round(measured * 10) / 10;
  }
  const alt = notes[name]?.alt ?? pick(e, 'alt', 'altText', 'alt_text');
  if (alt) rec.alt = alt;
  const shows = notes[name]?.shows ?? pick(e, 'shows', 'description', 'what');
  if (shows) rec.shows = shows;
  const beats = pick(e, 'beats', 'beatTimes');
  if (Array.isArray(beats) && beats.length) rec.beats = beats.map(Number).filter((b) => b > 0);
  if (Object.keys(rec).length) slots[name] = rec;
}

// stills that exist, with their natural sizes (2x captures: CSS size is half)
const stills = {};
for (const f of readdirSync(STILLS).filter((f) => /^still-.*\.(png|jpe?g)$/i.test(f) && !RETIRED.has(f)).sort()) {
  const size = imageSize(join(STILLS, f));
  const e = entries.find((x) => fileOf(pick(x, 'still', 'stillPng', 'still_png')) === f);
  stills[f] = { ...(size ?? {}), ...(e && pick(e, 'alt') ? { alt: pick(e, 'alt') } : {}) };
}

const out = `// Generated by scripts/sync-media.mjs from ${SRC.replace(/^.*\/Documents\//, '…/')}${manifest ? '/manifest.json' : ' (no manifest yet: inferred from file names)'}.
// Do not edit by hand: run \`npm run sync:media\`. Loops and posters are in public/media/loops/, stills in src/assets/landing/.
export const media = ${JSON.stringify(slots, null, 2)};

export const stills = ${JSON.stringify(stills, null, 2)};
`;
const before = existsSync(DATA) ? readFileSync(DATA, 'utf8') : '';
if (before !== out) {
  writeFileSync(DATA, out);
  log.push(`wrote ${DATA.slice(SITE.length + 1)}`);
}
const loops = Object.entries(slots).filter(([, r]) => r.mp4).map(([k]) => k);
console.log(log.join('\n'));
console.log(`sync-media: ${Object.keys(stills).length} stills, loops for: ${loops.length ? loops.join(', ') : 'none yet'}`);
