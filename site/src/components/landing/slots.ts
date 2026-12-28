// The landing's media slots: which picture or product loop each one shows.
//
// Loops (silent MP4 + WebM, with a poster) come from the media worker through `npm run sync:media`, which writes
// src/data/media.mjs. Until a slot's loop exists it shows a crisp still: the worker's still when it fits the slot
// (rendered at ≥ 0.85 of its CSS size), otherwise a tight crop made for the landing from the same 3840px captures.
// All stills are 2x captures (CSS size = half the pixels); they are never shown larger than that CSS size.
import type { ImageMetadata } from 'astro';
import { media, stills } from '../../data/media.mjs';

const assets = import.meta.glob<{ default: ImageMetadata }>('../../assets/landing/*.{png,jpg}', { eager: true });
const asset = (file: string) => assets[`../../assets/landing/${file}`]?.default;

export interface Loop {
  mp4: string;
  webm?: string;
  poster?: string;
  width: number;
  height: number;
  duration?: number;
  /** beat times in seconds (from the manifest, when it has them): ticks on the progress bar */
  beats?: number[];
}
export interface Slot {
  name: string;
  img: ImageMetadata;
  /** CSS width and height the still is shown at (half its pixels, capped by the slot width) */
  width: number;
  height: number;
  alt: string;
  file: string;
  loop?: Loop;
}

// Candidate stills per slot, best first: [file, alt]. Sources: t8n-promo-video, t8n-live-view-demo and
// t8n-deterministic-demo `assets/ui-real/*.png` (real product components, placeholder data, 3840px).
const CANDIDATES: Record<string, [string, string][]> = {
  // v13 (F4): the hero shows a real still (Hero.astro), not a slot; its loop files stay in public/media/loops/
  'step-plan': [
    [
      'crop-step-plan.png',
      'Active work: the Sprint 24 Regression plan with its Checkout suite and Saved cards sub-suite, and the suite’s test cases',
    ],
  ],
  'step-write': [
    [
      'crop-step-write.png',
      "Alicia's welcome: share a user story ID, a requirement ID, a PDF document or a plain-text scenario, and she generates the test cases",
    ],
  ],
  'step-run': [
    [
      'crop-step-run.png',
      'Test execution results of an agent run: 1042 Checkout with saved card passed, with the run id, times, environment, its sentence and the steps',
    ],
  ],
  'step-steer': [
    [
      'crop-step-steer.png',
      'A supervised session: in turn 1 the tester asks to check the Products page; in turn 2 to open the menu and click the Logout link; the agent reports each step with a screenshot',
    ],
  ],
};

/** The slot's still (and loop, when it has arrived), at most `maxWidth` CSS px wide. */
export function slot(name: string, maxWidth: number, minWidth = 0): Slot {
  const rec = (media as Record<string, any>)[name] ?? {};
  const candidates: [string, string][] = [
    ...(rec.still ? [[rec.still, rec.alt ?? '']] as [string, string][] : []),
    ...(CANDIDATES[name] ?? []),
  ];
  for (const [file, alt] of candidates) {
    const img = asset(file);
    if (!img) continue;
    const cssW = Math.round(img.width / 2);
    // too wide for the slot: it would render below 0.85 of its own size, so its text would be too small
    if (cssW * 0.85 > maxWidth) continue;
    // too narrow for the slot's composition (e.g. the hero window must fill most of the width)
    if (cssW < minWidth) continue;
    // a loop is shown at the slot width (never above 800 CSS px: the loops are 1600 px wide, so ≥ 2x on 2x screens);
    // a still at most at its own CSS size (half its pixels)
    const width = rec.mp4 ? Math.min(maxWidth, 800) : Math.min(cssW, maxWidth);
    const height = Math.round((img.height / img.width) * width);
    const known = (stills as Record<string, any>)[file]?.alt;
    const s: Slot = { name, img, width, height, alt: rec.alt ?? known ?? alt, file };
    if (rec.mp4 && rec.width && rec.height) s.loop = { mp4: rec.mp4, webm: rec.webm, poster: rec.poster, width: rec.width, height: rec.height, duration: rec.duration, beats: rec.beats };
    return s;
  }
  throw new Error(`No still that fits the slot "${name}" at ${maxWidth}px`);
}
