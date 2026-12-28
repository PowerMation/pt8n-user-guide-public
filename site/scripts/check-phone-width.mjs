// Every sideways scroller of the landing must contain its positioned children: position: static lets their hidden text
// widen the whole page, so phones pan sideways and lose the header's search button. Reads the source styles; no browser needed.
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../src/components/landing/landing.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]]);
const last = (s) => s.split(',').map((x) => x.trim().match(/\.[\w-]+(?=[^.\s]*$)/)?.[0]).filter(Boolean);
const scrollers = new Set(rules.filter(([, b]) => /overflow-x:\s*(auto|scroll)/.test(b)).flatMap(([s]) => last(s)));
const contained = new Set(rules.filter(([, b]) => /position:\s*(relative|absolute|sticky|fixed)/.test(b)).flatMap(([s]) => last(s)));
const bad = [...scrollers].filter((s) => !contained.has(s));
if (!scrollers.size) bad.push('(no scroller found: the check reads nothing)');
if (bad.length) { console.error(`check-phone-width: FAILED, scrollers without position: ${bad.join(' ')}`); process.exit(1); }
console.log(`check-phone-width: ok, ${scrollers.size} sideways scrollers contain their children`);
