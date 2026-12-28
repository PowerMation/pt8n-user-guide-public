// Turns the tall captures of a rendered Markdown page into compact frames (see src/data/captures.mjs).
//
// In:  <starlight-image-zoom-zoomable><img …><button …>…</button></starlight-image-zoom-zoomable>, optionally inside
//      <span class="pt-wide" …> (scripts/prepare-content.mjs).
// Out: <a class="pt-cap" href="{the image}" data-pt-cap …><span class="pt-cap-view"><img …></span>
//      <span class="pt-cap-more">Show full capture</span></a>
// Without JavaScript the link opens the image itself; with it, captures.ts opens it in a viewer at its real size.
// Short captures are returned untouched, so they keep tap-to-zoom. T12 (fix 20): wide (2x) captures, at least WIDE px,
// are framed too, even when short: on phones the frame fits them to the column (no sideways scrolling with no cue), and
// "Show full capture" opens them readable in the viewer, at their size on screen.

import { WIDE, captureName, captureStart, isTall } from '../../data/captures.mjs';

/** Narrower than this is a 2x capture of the chat panel (captures.css shows it at two thirds). */
const CHAT = 600;

const ZOOMABLE =
  /(<span class="pt-wide"[^>]*>)?<starlight-image-zoom-zoomable>(<img(?:\s+[\w:-]+(?:="[^"]*")?)*\s*\/?>)<button[^>]*>[\s\S]*?<\/button><\/starlight-image-zoom-zoomable>(<\/span>)?/g;

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

// Two arrows apart: the capture continues above and below. Same stroke as Starlight's icons.
const ICON =
  '<svg class="pt-cap-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M7 8l5-5 5 5M7 16l5 5 5-5"/></svg>';

/** @param {string} html the page's rendered Markdown  @param {string} pageId Starlight's page id */
export function frameTallCaptures(html, pageId) {
  return html.replace(ZOOMABLE, (all, wideOpen, img, wideClose) => {
    const w = Number(attr(img, 'width'));
    const h = Number(attr(img, 'height'));
    const src = attr(img, 'src');
    if (!src || !(isTall(w, h) || w >= WIDE)) return all;
    const { y } = captureStart(captureName(src), pageId);
    const top = Math.max(0, Math.min(y, h));
    // Fades say "the capture goes on": above when the frame does not start at the top, below unless it shows the end
    // (judged on the desktop column; on phones the frame's window differs a little).
    const chat = w < CHAT;
    const scale = chat ? 0.66 : Math.min(w, 696) / w;
    const fade = [top > 0 && 'top', top * scale + 400 < h * scale - 1 && 'bottom'].filter(Boolean).join(' ');
    const frame =
      `<a class="pt-cap${w >= WIDE ? ' pt-cap--wide' : chat ? ' pt-cap--chat' : ''}" href="${src}" data-pt-cap` +
      (fade ? ` data-fade="${fade}"` : '') +
      ` style="--cap-w:${w};--cap-h:${h};--cap-y:${top}">` +
      `<span class="pt-cap-view">${img}</span>` +
      `<span class="pt-cap-more" data-pagefind-ignore>${ICON}Show full capture</span></a>`;
    // The .pt-wide wrapper goes (the frame handles phones itself); an unpaired tag stays where it was.
    return wideOpen && wideClose ? frame : (wideOpen ?? '') + frame + (wideClose ?? '');
  });
}
