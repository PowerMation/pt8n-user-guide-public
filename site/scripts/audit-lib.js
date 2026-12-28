// Geometry audit injected into pages by shoot-landing.mjs (ported from the v8 visual audit): window.__audit(opts)
// -> covered text, note hits, clipping, font floors, tap targets, headings, images, controls covered, media covered.
(() => {
  window.__ls = [];
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) {
        if (e.hadRecentInput) continue;
        window.__ls.push({ t: Math.round(e.startTime), v: +e.value.toFixed(4), src: (e.sources || []).map((s) => ({ n: s.node && s.node.nodeType === 1 ? s.node.tagName.toLowerCase() + (s.node.className && typeof s.node.className === 'string' ? '.' + s.node.className.trim().split(/\s+/).slice(0, 3).join('.') : '') : s.node ? '#text:' + (s.node.parentElement?.className || '') : '?', from: [Math.round(s.previousRect.x), Math.round(s.previousRect.y), Math.round(s.previousRect.width), Math.round(s.previousRect.height)], to: [Math.round(s.currentRect.x), Math.round(s.currentRect.y), Math.round(s.currentRect.width), Math.round(s.currentRect.height)] })) });
      }
    }).observe({ type: 'layout-shift', buffered: true });
  } catch {}
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1;
  let cx;
  const cache = new Map();
  const rgba = (s) => {
    if (cache.has(s)) return cache.get(s);
    cx ||= cv.getContext('2d', { willReadFrequently: true });
    let r;
    const m = s.match(/^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)$/);
    if (m) r = [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
    else {
      cx.clearRect(0, 0, 1, 1);
      cx.fillStyle = '#000'; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1);
      const d = cx.getImageData(0, 0, 1, 1).data;
      r = [d[0], d[1], d[2], d[3] / 255];
      if (s === 'transparent') r = [0, 0, 0, 0];
    }
    cache.set(s, r);
    return r;
  };
  const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const over = (top, bot) => { const a = top[3]; return [top[0] * a + bot[0] * (1 - a), top[1] * a + bot[1] * (1 - a), top[2] * a + bot[2] * (1 - a), 1]; };
  const sel = (el) => {
    if (!el || el.nodeType !== 1) return '?';
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    const c = typeof el.className === 'string' ? el.className : el.className?.baseVal || '';
    const cls = c.trim().split(/\s+/).filter((x) => x && !x.startsWith('astro-') && !/^is-|^has-/.test(x)).slice(0, 3);
    if (cls.length) s += '.' + cls.join('.');
    return s;
  };
  const path = (el, n = 3) => { const a = []; let e = el; for (let i = 0; i < n && e && e !== document.body && e !== document.documentElement; i++) { a.unshift(sel(e)); e = e.parentElement; } return a.join(' > '); };
  const effOp = (el) => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const cs = getComputedStyle(e); o *= +cs.opacity; if (cs.visibility === 'hidden' || cs.display === 'none') return 0; } return o; };
  const R = (r) => [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)];
  const inter = (a, b) => { const w = Math.min(a.right, b.right) - Math.max(a.left, b.left); const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return w > 0 && h > 0 ? [w, h] : null; };
  const isHeaderish = (el) => !!el.closest('header.header, .pt-wayfinder, starlight-menu-button, .sl-nav, nav.sidebar, #starlight__sidebar, .sidebar-pane, .right-sidebar-container, mobile-starlight-toc, .mobile-starlight-toc');
  const textRectsContain = (el, x, y) => {
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !n.textContent.trim()) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      for (const q of r.getClientRects()) if (x >= q.left && x <= q.right && y >= q.top && y <= q.bottom) return true;
    }
    return false;
  };
  const paints = (el, x, y) => {
    const t = el.tagName.toLowerCase();
    if (['img', 'video', 'canvas', 'iframe', 'picture', 'input', 'textarea', 'select'].includes(t)) return 'media';
    if (el instanceof SVGElement && t !== 'svg' && t !== 'g' && t !== 'defs') return 'svg';
    const cs = getComputedStyle(el);
    if (rgba(cs.backgroundColor)[3] > 0.08) return 'bg';
    if (cs.backgroundImage !== 'none' && !/noise|grain/.test(cs.backgroundImage)) return 'bgimg';
    if (textRectsContain(el, x, y)) return 'text';
    return null;
  };
  // the topmost thing painted at (x,y) that is not `target`, its subtree, or its ancestors; null if target wins
  const coverAt = (target, x, y) => {
    const stack = document.elementsFromPoint(x, y);
    for (const el of stack) {
      if (el === target || target.contains(el)) return null;
      if (el.contains(target)) return null;
      if (effOp(el) < 0.05) continue;
      const p = paints(el, x, y);
      if (p) return { el, p };
    }
    return null;
  };
  // hidden by a closed <details>: inside one, other than in its own summary (v12: questions nest in "Questions")
  const inClosedDetails = (el) => {
    for (let d = el.closest('details:not([open])'); d; d = d.parentElement?.closest('details:not([open])')) {
      const own = [...d.children].find((c) => c.tagName === 'SUMMARY');
      if (!own || !own.contains(el)) return true;
    }
    return false;
  };
  // the part of the viewport where el's content can show: the intersection of its clipping ancestors' boxes
  const visBox = (el) => {
    let vis = { left: -Infinity, right: Infinity, top: -Infinity, bottom: Infinity };
    for (let a = el.parentElement; a && a !== document.documentElement && a !== document.body; a = a.parentElement) {
      const acs = getComputedStyle(a);
      if (acs.overflowX === 'visible' && acs.overflowY === 'visible') continue;
      const ar = a.getBoundingClientRect();
      vis = { left: Math.max(vis.left, ar.left), right: Math.min(vis.right, ar.right), top: Math.max(vis.top, ar.top), bottom: Math.min(vis.bottom, ar.bottom) };
    }
    return vis;
  };
  window.__audit = (opts = {}) => {
    const vw = document.documentElement.clientWidth, vh = innerHeight;
    const st = document.createElement('style');
    st.textContent = '*,*::before,*::after{pointer-events:auto!important}';
    document.head.append(st);
    const out = { sy: Math.round(scrollY), vw, vh, docW: document.documentElement.scrollWidth, cover: [], noteHits: [], clip: [], small: [], contrast: [], taps: [], imgs: [], heads: [], ctlCover: [], mediaCover: [], vpOut: [] };
    const root = document.querySelector(opts.root || 'body');
    // text lines
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? 1 : 2) });
    const lines = [];
    const elsSeen = new Set();
    for (let n; (n = tw.nextNode()); ) {
      const el = n.parentElement;
      if (!el || el.closest('script,style,noscript,template,.pt-sr,.sr-only,[hidden]')) continue;
      if (inClosedDetails(el)) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const op = effOp(el);
      if (op < 0.05) continue;
      // clip-path sr-only pattern
      if (cs.clipPath && cs.clipPath !== 'none' && el.getBoundingClientRect().width <= 2) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      const rects = [...r.getClientRects()].filter((q) => q.width > 2 && q.height > 2);
      for (const q of rects) {
        if (q.bottom <= 0 || q.top >= vh) continue;
        lines.push({ n, el, q });
      }
      if (rects.some((q) => q.bottom > 0 && q.top < vh)) elsSeen.add(el);
    }
    const seenCover = new Set();
    for (const { el, q, n } of lines) {
      // (a) covered text
      const ys = q.top + q.height / 2;
      const hits = [];
      // v11: the visible box of the text's clipping ancestors (a sideways-scrolling row, a scrolled conversation)
      const vis = visBox(el);
      for (const fx of [0.08, 0.3, 0.5, 0.7, 0.92]) {
        const x = q.left + q.width * fx;
        if (x < 0 || x >= vw || ys < 0 || ys >= vh) continue;
        if (x < vis.left || x > vis.right || ys < vis.top || ys > vis.bottom) continue;
        const c = coverAt(el, x, ys);
        if (c) hits.push(c);
      }
      if (hits.length) {
        const c = hits[0];
        if (c.el.closest('header.header, .pt-wayfinder') && !el.closest('header.header, .pt-wayfinder')) continue; // content scrolled under the sticky header: normal
        if (isHeaderish(c.el) && !isHeaderish(el)) continue;
        const key = path(el) + '|' + path(c.el);
        if (seenCover.has(key)) continue;
        seenCover.add(key);
        out.cover.push({ text: n.textContent.trim().slice(0, 60), el: path(el), by: path(c.el, 4), byKind: c.p, pts: hits.length, rect: R(q), byRect: R(c.el.getBoundingClientRect()) });
      }
      // (b) clipping by overflow ancestors and viewport
      for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
        const cs = getComputedStyle(a);
        const ox = cs.overflowX, oy = cs.overflowY;
        if (ox === 'visible' && oy === 'visible') continue;
        const ar = a.getBoundingClientRect();
        const scroll = /auto|scroll/.test(ox + oy);
        const dx = Math.max(ar.left - q.left, q.right - ar.right), dy = Math.max(ar.top - q.top, q.bottom - ar.bottom);
        if ((ox !== 'visible' && dx > 1.5) || (oy !== 'visible' && dy > 1.5)) {
          if (!scroll || a === document.scrollingElement) out.clip.push({ text: n.textContent.trim().slice(0, 50), el: path(el), by: path(a), ov: ox + '/' + oy, dx: Math.round(dx), dy: Math.round(dy), rect: R(q) });
          else out.clip.push({ scroll: true, text: n.textContent.trim().slice(0, 50), el: path(el), by: path(a), dx: Math.round(dx), dy: Math.round(dy) });
          break;
        }
      }
      const inScroller = (() => { for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) if (/auto|scroll/.test(getComputedStyle(a).overflowX) && a.scrollWidth > a.clientWidth) return true; return false; })();
      if ((q.right > vw + 1 || q.left < -1) && !inScroller && !el.closest('[class*=rail],[class*=marquee],.pt-wf-list,pre,.expressive-code,table')) out.vpOut.push({ text: n.textContent.trim().slice(0, 50), el: path(el), left: Math.round(q.left), right: Math.round(q.right) });
    }
    // (e) font size and (f) contrast per element
    for (const el of elsSeen) {
      const cs = getComputedStyle(el);
      let fs = parseFloat(cs.fontSize);
      const inSvg = el instanceof SVGElement;
      if (inSvg) { const m = el.getScreenCTM(); if (m) fs = fs * Math.hypot(m.a, m.b); }
      const inDiagram = inSvg || !!el.closest('.pt-dg');
      const min = inDiagram ? 13 : 12;
      const txt = el.textContent.trim().slice(0, 50);
      if (fs < min - 0.05) out.small.push({ el: path(el), fs: +fs.toFixed(1), min, text: txt });
      // contrast
      let fg = rgba(inSvg ? cs.fill : cs.color);
      if (inSvg && (cs.fill === 'none' || /url/.test(cs.fill))) continue;
      const op = effOp(el);
      fg = [fg[0], fg[1], fg[2], fg[3] * op];
      let layers = [], onImage = null;
      for (let a = el; a; a = a.parentElement) {
        const acs = getComputedStyle(a);
        const bi = acs.backgroundImage;
        if (bi !== 'none' && !/noise|grain|svg/.test(bi)) { onImage ||= 'bg-image on ' + sel(a) + (/gradient/.test(bi) ? ' (gradient)' : ''); }
        const bg = rgba(acs.backgroundColor);
        if (bg[3] > 0) { layers.push(bg); if (bg[3] >= 0.99) break; }
      }
      // what's stacked under the text (media under the text = text on image/video)
      const b = el.getBoundingClientRect();
      const px = Math.min(vw - 1, Math.max(0, b.left + Math.min(b.width / 2, 20))), py = Math.min(vh - 1, Math.max(0, b.top + b.height / 2));
      const stk = document.elementsFromPoint(px, py);
      const idx = stk.findIndex((s) => s === el || el.contains(s));
      for (const s of stk.slice(idx + 1)) {
        if (s.contains(el)) continue;
        const t = s.tagName.toLowerCase();
        if (['img', 'video', 'canvas'].includes(t) && effOp(s) > 0.05) { onImage ||= t + ' ' + sel(s); break; }
        if (rgba(getComputedStyle(s).backgroundColor)[3] >= 0.99) {
          // a sibling-layer background (not an ancestor) under the text: use it
          if (!layers.length || layers[layers.length - 1][3] < 0.99) layers.push(rgba(getComputedStyle(s).backgroundColor));
          break;
        }
      }
      let bgc = [255, 255, 255, 1];
      for (let i = layers.length - 1; i >= 0; i--) bgc = over(layers[i], bgc);
      const fgc = over(fg, bgc);
      const cr = ratio(fgc, bgc);
      const large = fs >= 24 || (fs >= 18.66 && +cs.fontWeight >= 700);
      const need = large ? 3 : 4.5;
      if (cr < need - 0.01 || onImage) out.contrast.push({ el: path(el), text: txt, ratio: +cr.toFixed(2), need, fs: +fs.toFixed(1), fg: fgc.slice(0, 3).map(Math.round), bg: bgc.slice(0, 3).map(Math.round), onImage, below: cr < need - 0.01 });
    }
    // notes: the arrow / text vs other painted things (bbox) and what they cover
    const hdrB = Math.max(0, ...[...document.querySelectorAll('header.header, .pt-wayfinder')].map((h) => h.getBoundingClientRect().bottom));
    for (const note of document.querySelectorAll(opts.notes || '.pt-note')) {
      if (effOp(note) < 0.05) continue;
      const nr = note.getBoundingClientRect();
      if (nr.bottom < hdrB) continue;
      if (nr.bottom < 0 || nr.top > vh || nr.width < 2) continue;
      const parts = [...note.querySelectorAll('.pt-note-text, .pt-note-arrow path, .pt-note-arrow')];
      for (const { el, q, n } of lines) {
        if (note.contains(el)) continue;
        for (const p of parts) {
          const pr = p.getBoundingClientRect();
          const i = inter(pr, q);
          if (i && i[0] > 2 && i[1] > 2) out.noteHits.push({ note: path(note, 2), part: sel(p), text: n.textContent.trim().slice(0, 50), el: path(el), ov: i.map(Math.round), noteRect: R(pr), textRect: R(q) });
        }
      }
      for (const m of document.querySelectorAll('img, video, .pt-window, button, .pt-btn, .ac-chip, .pt-media-toggle, .pt-media-progress')) {
        if (note.contains(m) || m.contains(note) || effOp(m) < 0.05 || isHeaderish(m)) continue;
        const mr = m.getBoundingClientRect();
        for (const p of parts) {
          const i = inter(p.getBoundingClientRect(), mr);
          if (i && i[0] > 2 && i[1] > 2) out.noteHits.push({ note: path(note, 2), part: sel(p), media: path(m), ov: i.map(Math.round), noteRect: R(p.getBoundingClientRect()), mRect: R(mr) });
        }
      }
    }
    // interactive elements: covered, tap size
    const ctls = [...document.querySelectorAll('a[href], button, summary, [role=button], input, textarea, select, [tabindex]:not([tabindex="-1"])')];
    for (const c of ctls) {
      if (effOp(c) < 0.05 || c.closest('[hidden]')) continue;
      if (inClosedDetails(c)) continue;
      if (c.tabIndex < 0 || c.closest('[aria-hidden="true"]')) continue; // not reachable or decorative (the chat's read-only textarea)
      const r = c.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) continue;
      const cx_ = r.left + r.width / 2, cy_ = r.top + r.height / 2;
      const cvis = visBox(c);
      if (cx_ >= 0 && cx_ < vw && cy_ >= 0 && cy_ < vh && cx_ >= cvis.left && cx_ <= cvis.right && cy_ >= cvis.top && cy_ <= cvis.bottom) {
        const cov = coverAt(c, cx_, cy_);
        if (cov && !(cov.el.closest('header.header, .pt-wayfinder') && !c.closest('header.header, .pt-wayfinder')) && !(isHeaderish(cov.el) && !isHeaderish(c))) out.ctlCover.push({ el: path(c), text: (c.textContent || c.getAttribute('aria-label') || '').trim().slice(0, 40), by: path(cov.el, 4), rect: R(r) });
      }
      if (opts.touch) {
        // inline links inside running text are exempt (WCAG 2.5.8 inline exception) but flagged as such
        const p = c.parentElement;
        const inline = getComputedStyle(c).display === 'inline' && p && [...p.childNodes].some((x) => x.nodeType === 3 && x.textContent.trim().length > 3);
        if (r.width < 40 || r.height < 40) out.taps.push({ el: path(c), text: (c.textContent || c.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40), w: Math.round(r.width), h: Math.round(r.height), inline });
      }
    }
    // media covered by unrelated painted things
    for (const m of document.querySelectorAll('video, img, .pt-dg svg')) {
      if (effOp(m) < 0.05 || m.closest('details:not([open])')) continue;
      const r = m.getBoundingClientRect();
      if (r.width < 40 || r.height < 40 || r.bottom <= 0 || r.top >= vh) continue;
      const own = m.closest('.pt-window, figure, .pt-dg, a') || m.parentElement;
      let tot = 0, cov = 0; const by = new Map();
      for (let i = 1; i < 12; i++) for (let j = 1; j < 8; j++) {
        const x = r.left + (r.width * i) / 12, y = r.top + (r.height * j) / 8;
        if (x < 0 || x >= vw || y < 0 || y >= vh) continue;
        tot++;
        const c = coverAt(own, x, y);
        if (c && !(isHeaderish(c.el))) { cov++; const k = path(c.el, 3); by.set(k, (by.get(k) || 0) + 1); }
      }
      if (cov) out.mediaCover.push({ media: path(m), frac: +(cov / tot).toFixed(2), by: Object.fromEntries(by), rect: R(r) });
    }
    // (h) images
    for (const im of document.querySelectorAll('img')) {
      if (!im.complete || !im.naturalWidth || effOp(im) < 0.05) continue;
      const r = im.getBoundingClientRect();
      if (r.width < 24 || r.bottom <= -2000 || r.top >= vh + 2000) continue;
      const cs = getComputedStyle(im);
      const ar = r.width / r.height, nr = im.naturalWidth / im.naturalHeight;
      const up = r.width / im.naturalWidth;
      const distort = cs.objectFit === 'fill' && Math.abs(ar - nr) / nr > 0.02;
      out.imgs.push({ el: path(im), src: (im.currentSrc || im.src).split('/').pop().slice(0, 60), w: Math.round(r.width), h: Math.round(r.height), nw: im.naturalWidth, nh: im.naturalHeight, up: +up.toFixed(2), distort, fit: cs.objectFit, svg: /\.svg/.test(im.currentSrc || im.src) });
    }
    for (const v of document.querySelectorAll('video')) {
      const r = v.getBoundingClientRect();
      if (r.width < 24 || !v.videoWidth) continue;
      out.imgs.push({ el: path(v), video: true, src: (v.currentSrc || '').split('/').pop(), w: Math.round(r.width), h: Math.round(r.height), nw: v.videoWidth, nh: v.videoHeight, up: +(r.width / v.videoWidth).toFixed(2), paused: v.paused });
    }
    // (g) headings
    if (opts.heads) for (const h of document.querySelectorAll('h1, h2, h3, .pt-display')) {
      if (effOp(h) < 0.05) continue;
      const words = [];
      const w2 = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
      for (let n; (n = w2.nextNode()); ) {
        if (n.parentElement.closest('.pt-sr,.sr-only')) continue;
        const re = /\S+/g; let m;
        while ((m = re.exec(n.textContent))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const q = r.getBoundingClientRect(); if (q.width) words.push({ w: m[0], top: Math.round(q.top + scrollY) }); }
      }
      if (!words.length) continue;
      const tops = [];
      for (const w of words) { if (!tops.length || Math.abs(w.top - tops[tops.length - 1].top) > 4) tops.push({ top: w.top, ws: [] }); tops[tops.length - 1].ws.push(w.w); }
      out.heads.push({ el: path(h, 2), text: h.textContent.trim().replace(/\s+/g, ' ').slice(0, 70), lines: tops.length, last: tops[tops.length - 1].ws.join(' '), lastN: tops[tops.length - 1].ws.length });
    }
    st.remove();
    return out;
  };
})();
