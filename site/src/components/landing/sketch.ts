// The page's diagram drawing system (brief v8 + owner, v10, Excalidraw-style lines).
// roughjs (MIT) runs at BUILD time only, in the diagrams' frontmatter: every shape has a fixed seed, so the emitted
// SVG paths are byte-identical between builds; no client-side JS, no runtime randomness. One family for every
// diagram: the same roughness, bowing and stroke weight; boxes on a grid; arrows that curve gently with open heads.
import rough from 'roughjs';

const gen = rough.generator();
const ROUGH = { roughness: 1.15, bowing: 0.9, strokeWidth: 2, preserveVertices: true, disableMultiStroke: false };

/** numbers to one decimal: smaller markup, and nothing that could differ in the last float digit */
const tidy = (d: string) => d.replace(/-?\d+\.\d+/g, (n) => String(Math.round(Number(n) * 10) / 10));

/** One sketch, seeded: every shape gets the next seed of its diagram, so the order of calls fixes the drawing. */
export function sketch(base: number) {
  let seed = base;
  const next = () => (seed += 7);
  const paths = (drawable: ReturnType<typeof gen.path>, cls: string, extra = '') =>
    gen
      .toPaths(drawable)
      .map((p) => `<path class="${cls}${p.fill && p.fill !== 'none' ? ' sk-fill' : ''}" d="${tidy(p.d)}"${extra} />`)
      .join('');
  const rounded = (x: number, y: number, w: number, h: number, r: number) =>
    `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
  return {
    /** a rounded box: a quiet paper fill (plain) under a hand-drawn double-stroke outline */
    box(x: number, y: number, w: number, h: number, { r = 10, cls = 'sk', fill = true, station = false } = {}) {
      const bg = fill ? `<path class="sk-bg" d="${rounded(x, y, w, h, r)}" />` : '';
      // a station also carries its exact (unwobbled) box, for the layout checks
      const geo = station ? `<rect class="sk-geo" x="${x}" y="${y}" width="${w}" height="${h}" data-dg-station />` : '';
      return `<g>${bg}${paths(gen.path(rounded(x, y, w, h, r), { ...ROUGH, seed: next() }), cls)}${geo}</g>`;
    },
    /** the one highlighted area of a diagram: hachure in the accent colour */
    hatch(x: number, y: number, w: number, h: number, { r = 14 } = {}) {
      return paths(gen.path(rounded(x, y, w, h, r), { ...ROUGH, seed: next(), stroke: 'none', fill: 'x', fillStyle: 'hachure', hachureGap: 7, hachureAngle: -41, fillWeight: 1.6 }), 'sk-hatch');
    },
    /** a gently curved arrow through three points, with an open arrowhead at the end */
    arrow(pts: [number, number][], { cls = 'sk', head = 10 } = {}) {
      const body = paths(gen.curve(pts, { ...ROUGH, seed: next(), roughness: 0.9 }), cls, ' pathLength="1"');
      const [x2, y2] = pts[pts.length - 1];
      const [x1, y1] = pts[pts.length - 2];
      const a = Math.atan2(y2 - y1, x2 - x1);
      const wing = (s: number) => [x2 - head * Math.cos(a + s * 0.5), y2 - head * Math.sin(a + s * 0.5)] as const;
      const [lx, ly] = wing(1);
      const [rx, ry] = wing(-1);
      const tip = paths(gen.linearPath([[lx, ly], [x2, y2], [rx, ry]], { ...ROUGH, seed: next(), roughness: 0.7 }), cls, ' pathLength="1"');
      // the arrow's exact course, for the layout checks
      const geo = `<polyline class="sk-geo" points="${pts.map((p) => p.join(',')).join(' ')}" data-dg-arrow />`;
      return `<g class="pt-dg-a">${body}${tip}${geo}</g>`;
    },
    /** a short hand-drawn line (ticks, document lines, a padlock's shackle) */
    line(pts: [number, number][], { cls = 'sk' } = {}) {
      return paths(gen.linearPath(pts, { ...ROUGH, seed: next(), roughness: 0.6 }), cls);
    },
    /** a small hand-drawn padlock, centred on (x, y) */
    lock(x: number, y: number) {
      return `<g class="sk-lock">${this.box(x - 7, y - 2, 14, 11, { r: 2 })}${paths(gen.path(`M${x - 4} ${y - 2} V${y - 6} Q${x - 4} ${y - 10} ${x} ${y - 10} Q${x + 4} ${y - 10} ${x + 4} ${y - 6} V${y - 2}`, { ...ROUGH, seed: next(), roughness: 0.5 }), 'sk')}</g>`;
    },
  };
}

/** SVG text, escaped. Labels inside boxes use the site's face; notes on arrows are italic. */
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function label(x: number, y: number, text: string, { cls = '', anchor = 'middle', role = 'label' } = {}) {
  return `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}" data-dg-${role}>${esc(text)}</text>`;
}
