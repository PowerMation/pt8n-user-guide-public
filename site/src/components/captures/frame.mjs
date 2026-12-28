// Places the images of a rendered Markdown page as the docs image system says (T17, S16; src/data/captures.mjs).
//
// In:  <starlight-image-zoom-zoomable><img …><button …>…</button></starlight-image-zoom-zoomable> (the image-zoom
//      plugin's markup around every Markdown image).
// Out: a screen ("window"): <a class="pt-shot" href="{the image}" data-pt-cap data-pt-shot …><img class="pt-shot-img" …></a>
//      at the column's width with one soft shadow; a click opens it large in the page's viewer (captures.ts). Without
//      JavaScript the link opens the image itself.
//      a small action ("action"): <img class="pt-act" style="--act-w:{half its pixels}px" …>, at its size on screen,
//      inside its step, with nothing to open.
// Any other image is left as it is; scripts/check-captures.mjs fails the build check on it.

import { captureName, shotKind } from '../../data/captures.mjs';

const ZOOMABLE =
  /<starlight-image-zoom-zoomable>(<img(?:\s+[\w:-]+(?:="[^"]*")?)*\s*\/?>)<button[^>]*>[\s\S]*?<\/button><\/starlight-image-zoom-zoomable>/g;

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

/** @param {string} html the page's rendered Markdown */
export function placeShots(html) {
  return html.replace(ZOOMABLE, (all, img) => {
    const w = Number(attr(img, 'width'));
    const h = Number(attr(img, 'height'));
    const src = attr(img, 'src');
    if (!src) return all;
    const kind = shotKind(captureName(src));
    if (kind === 'window') {
      return (
        `<a class="pt-shot" href="${src}" data-pt-cap data-pt-shot style="--cap-w:${w};--cap-h:${h}">` +
        `${img.replace('<img ', '<img class="pt-shot-img" ')}</a>`
      );
    }
    if (kind === 'action') return img.replace('<img ', `<img class="pt-act" style="--act-w:${Math.round(w / 2)}px" `);
    return all;
  });
}
