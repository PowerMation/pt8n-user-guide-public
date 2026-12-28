// The examples index on the site (T12, fix 21): the Markdown table of examples/README.md (#, Example, What it shows,
// Guide sections) is rendered as a list of cards: the number, the title (the link), what it shows and the guide
// sections, with a small landscape picture of the example (T17: its own thumbnail file, all eleven the same size and
// style; src/data/examples-index.mjs). The Markdown source and the page's Markdown copy keep the table. Every link of
// the table stays.
import { getImage } from 'astro:assets';
import { THUMB, exampleThumbs } from '../../data/examples-index.mjs';

const thumbs = import.meta.glob<{ default: ImageMetadata }>('../../content/docs/examples/*/img/*-thumb.jpg', { eager: true });

const cells = (row: string) => [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)].map((m) => m[1].trim());
const strip = (s: string) => s.replace(/<[^>]*>/g, '').trim();

/** The thumbnail's HTML: the file at its own size (2 px per CSS px of the card), decorative (alt=""). */
async function thumb(dir: string) {
  const t = (exampleThumbs as Record<string, { img: string }>)[dir];
  if (!t) throw new Error(`examples index: no thumbnail for ${dir} in src/data/examples-index.mjs`);
  const hit = thumbs[`../../content/docs/examples/${dir}/img/${t.img}`];
  if (!hit) throw new Error(`examples index: no file ${dir}/img/${t.img}`);
  const meta = hit.default;
  if (meta.width !== THUMB[0] || meta.height !== THUMB[1]) throw new Error(`examples index: ${t.img} is ${meta.width}x${meta.height}, not ${THUMB.join('x')}`);
  const img = await getImage({ src: meta, width: meta.width, format: 'webp', quality: 82 });
  return (
    `<span class="pt-ex-thumb" aria-hidden="true">` +
    `<img src="${img.src}" alt="" width="${meta.width}" height="${meta.height}" loading="lazy" decoding="async">` +
    `</span>`
  );
}

/** Replace the first table of the index page (the examples) with the list of cards. */
export async function examplesIndex(html: string) {
  const table = html.match(/<table>[\s\S]*?<\/table>/);
  if (!table || !/<th>#<\/th>\s*<th>Example<\/th>/.test(table[0])) return html;
  const rows = [...table[0].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((m) => cells(m[1])).filter((c) => c.length === 4);
  const items = await Promise.all(
    rows.map(async ([n, title, shows, sections]) => {
      const dir = title.match(/href="[^"]*\/examples\/([^/"]+)\/?"/)?.[1] ?? '';
      const pic = await thumb(dir);
      return (
        `<li class="pt-ex pt-ex--pic">` +
        `<span class="pt-ex-n" aria-hidden="true">${strip(n)}</span>` +
        `<span class="pt-ex-body">` +
        `<span class="pt-ex-t"><span class="sr-only">Example ${strip(n)}: </span>${title.replace('<a ', '<a class="pt-ex-a" ')}</span>` +
        `<span class="pt-ex-d">${shows}</span>` +
        `<span class="pt-ex-s"><span class="pt-ex-k">Guide</span> ${sections}</span>` +
        `</span>` +
        pic +
        `</li>`
      );
    })
  );
  return html.replace(table[0], `<ol class="pt-exindex not-content">${items.join('')}</ol>`);
}
