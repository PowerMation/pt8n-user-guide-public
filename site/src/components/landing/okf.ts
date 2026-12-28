// The Knowledge scene (Okf.astro, S12): three moments of one picture, the same objects travelling between them.
//
// The HTML is moment 3, complete. From 72rem, with motion allowed, this script measures where every object of moment
// 1 lands in moment 2 (a tile lands on its file's row in the repository tree; the open file and the requirement's
// file unfold from their rows), sets moment 1 before the section is seen, and plays 1 -> 2 -> 3 once when the scene
// is mostly in view. The stepper's buttons show any moment (and stop the play); Pause / Play / Replay control it.
// It waits while the scene is off screen or the tab is hidden; it never moves focus. Under reduced motion (from 72rem)
// it shows moment 3 and the steps switch at once. Below 72rem the steps are tabs (T12, fix 4): moment 1 first, one
// moment at a time, nothing plays by itself; a Next button under the scene goes on, and a step chosen from below brings
// the stepper back into view. Without JavaScript and in print every moment is shown, stacked (CSS). Transform and
// opacity only (landing.css, "S12"). No setInterval.
//
// Phones and small tablets (below 64rem, with JavaScript): a compact stepper (three segments, the full title under them)
// and a stage that keeps one height for the three moments (the tallest, measured). With motion it plays 1 -> 2 -> 3
// once when it comes into view and stays on 3 (the answer); a tap or a swipe takes over at once. Between moments the
// objects travel (FLIP, Web Animations, transform and opacity only): the tile 1101 grows into its file, the tile #1042
// into the requirement's file, and in moment 3 both shrink into their rows of the repository. Under reduced motion it
// shows moment 1, and nothing moves.

const HOLD = { 1: 2800, 2: 6200 } as Record<number, number>; // ms each moment stays before the next

export function initOkf() {
  const stage = document.querySelector<HTMLElement>('[data-okf]');
  if (!stage) return;
  const stepsBox = document.querySelector<HTMLElement>('[data-okf-steps]')!;
  const buttons = [...stepsBox.querySelectorAll<HTMLButtonElement>('[data-okf-go]')];
  const playBtn = stepsBox.querySelector<HTMLButtonElement>('[data-okf-play]')!;
  const playLabel = stepsBox.querySelector<HTMLElement>('[data-okf-play-label]')!;
  const nextRow = document.querySelector<HTMLElement>('[data-okf-next-row]');
  const nextBtn = nextRow?.querySelector<HTMLButtonElement>('[data-okf-next]');
  const nextLabel = nextRow?.querySelector<HTMLElement>('[data-okf-next-label]');
  const wide = matchMedia('(min-width: 72rem)');
  const phone = matchMedia('(max-width: 63.99rem)');
  const now = stepsBox.querySelector<HTMLElement>('[data-okf-now]');
  const fullBtn = stage.querySelector<HTMLButtonElement>('[data-okf-full]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const animated = () => wide.matches && !reduce.matches;
  const phoneMotion = () => phone.matches && !reduce.matches;
  const labels = buttons.map((b) => (b.querySelector('.okf-step-t')?.textContent ?? '').trim());

  const setStep = (n: number) => {
    stage.dataset.step = String(n);
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.okfGo) === n)));
    if (nextLabel) nextLabel.textContent = n < 3 ? `Next: ${labels[n]}` : `Back to the start: ${labels[0]}`;
    if (now) now.textContent = labels[n - 1];
    setFull(false);
  };
  /** Phones: the whole file of moment 2, on demand. */
  function setFull(open: boolean) {
    if (!fullBtn) return;
    stage.classList.toggle('okf-full', open);
    fullBtn.setAttribute('aria-expanded', String(open));
    fullBtn.textContent = open ? 'Close file' : 'Whole file';
  }
  /** Phones: the objects that travel between moments are keyed by the file they become (data-to, data-k, data-row). */
  const keyOf = (el: HTMLElement) => el.dataset.k ?? el.dataset.to ?? el.dataset.row ?? '';
  const shown = (el: Element) => el.getClientRects().length > 0;
  const ENTER = '.okf-plan, .okf-cap-1, .okf-ph-sync, .okf-okf, .okf-ph-link, .okf-repo, .okf-ro, .okf-qa .ac--snippet';
  const go = (n: number) => {
    if (!phoneMotion() || String(n) === stage.dataset.step) return setStep(n);
    stage.querySelectorAll('.okf-ghost').forEach((g) => g.remove());
    const keyed = [...stage.querySelectorAll<HTMLElement>('[data-to], [data-k], [data-row]')];
    const before = new Map<string, [HTMLElement, DOMRect]>();
    for (const el of keyed) if (shown(el) && !before.has(keyOf(el))) before.set(keyOf(el), [el, el.getBoundingClientRect()]);
    const was = new Set([...stage.querySelectorAll<HTMLElement>(ENTER)].filter(shown));
    stage.getAnimations({ subtree: true }).forEach((a) => a instanceof CSSAnimation || a.cancel());
    setStep(n);
    const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
    const box = stage.getBoundingClientRect();
    const ghosts = new Set<string>();
    for (const el of keyed) {
      const key = keyOf(el);
      const from = before.get(key);
      if (!from || !shown(el)) continue;
      const [src, a] = from;
      const b = el.getBoundingClientRect();
      if (!b.width || !b.height) continue;
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
      if (a.width * a.height <= b.width * b.height * 1.5) {
        // it grows (a tile into its file): the object itself, from where it was
        el.animate(
          [
            { transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${a.width / b.width}, ${a.height / b.height})`, opacity: 0.35 },
            { transformOrigin: '0 0', transform: 'none', opacity: 1 },
          ],
          { duration: 750, easing: ease }
        );
        continue;
      }
      // it shrinks (a file into its row): a copy of what was there folds into the row, which then lights up in place
      if (!ghosts.has(key)) {
        ghosts.add(key);
        const g = src.cloneNode(true) as HTMLElement;
        g.classList.add('okf-ghost');
        g.removeAttribute('id');
        g.setAttribute('aria-hidden', 'true');
        for (const x of [g, ...g.querySelectorAll<HTMLElement>('*')]) {
          for (const at of ['id', 'data-k', 'data-to', 'data-row', 'data-okf-full', 'aria-controls']) x.removeAttribute(at);
          if (x.tagName === 'BUTTON') x.setAttribute('tabindex', '-1');
        }
        Object.assign(g.style, { position: 'absolute', left: `${a.left - box.left}px`, top: `${a.top - box.top}px`, width: `${a.width}px`, height: `${a.height}px`, margin: '0', zIndex: '3', pointerEvents: 'none' });
        stage.append(g);
        g.animate(
          [
            { transformOrigin: '0 0', transform: 'none', opacity: 1 },
            { transformOrigin: '0 0', transform: `translate(${-dx}px, ${-dy}px) scale(${b.width / a.width}, ${b.height / a.height})`, opacity: 0 },
          ],
          { duration: 700, easing: ease, fill: 'forwards' }
        ).finished.then(() => g.remove(), () => g.remove());
      }
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 480, easing: ease, fill: 'backwards' });
    }
    // what appears without a source rises in, top to bottom, after the travellers set off; her answer comes last
    const enter = [...stage.querySelectorAll<HTMLElement>(ENTER)]
      .filter((el) => shown(el) && !was.has(el) && !el.closest('[data-k], [data-to], .okf-ghost'))
      .sort((p, q) => p.getBoundingClientRect().top - q.getBoundingClientRect().top);
    enter.forEach((el, i) => {
      const last = el.matches('.okf-qa .ac--snippet:last-child');
      el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], {
        duration: 420,
        delay: last ? 1150 : 150 + 120 * i,
        easing: ease,
        fill: 'backwards',
      });
    });
  };
  /** Phones: one height for the three moments (the tallest), so the page never jumps between them. */
  const fitPhone = () => {
    if (!phone.matches) {
      stage.style.removeProperty('--okf-h');
      return;
    }
    const at = stage.dataset.step ?? '1';
    const open = stage.classList.contains('okf-full');
    stage.classList.add('okf-still', 'okf-fit');
    stage.classList.remove('okf-full');
    let h = 0;
    for (const n of ['1', '2', '3']) {
      stage.dataset.step = n;
      h = Math.max(h, stage.getBoundingClientRect().height);
    }
    stage.dataset.step = at;
    stage.classList.toggle('okf-full', open);
    stage.classList.remove('okf-fit');
    stage.style.setProperty('--okf-h', `${Math.ceil(h)}px`);
    requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('okf-still')));
  };
  /** Phones: a step chosen from below the stepper brings the stepper back to the top of the screen. */
  const reveal = () => {
    if (wide.matches) return;
    const top = stepsBox.getBoundingClientRect().top;
    if (top < 0) stepsBox.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'auto' : 'smooth' });
  };
  /** Apply a change with no transition (the next frame turns transitions back on). */
  const still = (fn: () => void) => {
    stage.classList.add('okf-still');
    fn();
    void stage.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('okf-still')));
  };

  /** Where each travelling object lands: --dx/--dy/--s on it, measured with every transform off. */
  const measure = () => {
    stage.classList.add('okf-still');
    stage.classList.add('okf-measure');
    const box = (el: Element) => el.getBoundingClientRect();
    const rowOf = (key: string) => stage.querySelector<HTMLElement>(`[data-row="${key}"]`);
    const sets: [HTMLElement, Record<string, string>][] = [];
    for (const el of stage.querySelectorAll<HTMLElement>('[data-to]')) {
      const row = rowOf(el.dataset.to!);
      if (!row) continue;
      const a = box(el);
      const r = box(row);
      const s = Math.min(1, (r.height * 0.9) / a.height);
      sets.push([el, { '--dx': `${r.left + 18 - a.left}px`, '--dy': `${r.top + r.height / 2 - (a.top + a.height / 2)}px`, '--s': String(s) }]);
    }
    for (const el of stage.querySelectorAll<HTMLElement>('[data-from]')) {
      const row = rowOf(el.dataset.from!);
      if (!row) continue;
      const a = box(el);
      const r = box(row);
      sets.push([el, { '--fx': `${r.left - a.left}px`, '--fy': `${r.top - a.top}px`, '--fs': String(Math.max(0.04, r.height / a.height)) }]);
    }
    stage.classList.remove('okf-measure');
    for (const [el, vars] of sets) for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
    void stage.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('okf-still')));
  };

  // ---- the play: held while paused, off screen or in a hidden tab ----------------------------------------------
  let run = 0;
  let userPaused = false;
  let inView = false;
  let wake: (() => void)[] = [];
  const held = () => userPaused || !inView || document.hidden;
  const release = () => {
    if (held()) return;
    const w = wake;
    wake = [];
    w.forEach((f) => f());
  };
  const sleep = async (ms: number, me: number) => {
    let left = ms;
    while (left > 0 && me === run) {
      if (held()) await new Promise<void>((r) => wake.push(r));
      const t0 = performance.now();
      await new Promise<void>((r) => setTimeout(r, Math.min(left, 150)));
      if (!held()) left -= performance.now() - t0;
    }
  };
  const setControl = (state: 'playing' | 'paused' | 'done') => {
    playBtn.dataset.state = state;
    playLabel.textContent = state === 'playing' ? 'Pause' : state === 'paused' ? 'Play' : 'Replay';
    playBtn.setAttribute('aria-label', `${playLabel.textContent} the Knowledge scene`);
  };
  const play = async () => {
    const me = ++run;
    userPaused = false;
    setControl('playing');
    if (stage.dataset.step !== '1') {
      go(1);
      await sleep(1100, me); // the objects fly back to the plans
    }
    for (const n of [1, 2]) {
      await sleep(HOLD[n], me);
      if (me !== run) return;
      go(n + 1);
    }
    setControl('done');
  };

  // ---- controls -----------------------------------------------------------------------------------------------
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      run++;
      go(Number(b.dataset.okfGo));
      if (animated() || phoneMotion()) setControl('done');
    })
  );
  fullBtn?.addEventListener('click', () => setFull(fullBtn.getAttribute('aria-expanded') !== 'true'));
  // phones: a sideways swipe on the stage goes to the next or the previous moment; the page keeps its vertical scroll
  // (touch-action: pan-y, passive listeners, nothing prevented)
  let touch: { x: number; y: number } | null = null;
  stage.addEventListener(
    'touchstart',
    (e) => {
      touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    },
    { passive: true }
  );
  stage.addEventListener(
    'touchend',
    (e) => {
      if (!touch || !phone.matches) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - touch.x;
      const dy = t.clientY - touch.y;
      touch = null;
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const n = Number(stage.dataset.step) + (dx < 0 ? 1 : -1);
      if (n < 1 || n > 3) return;
      run++;
      go(n);
      if (phoneMotion()) setControl('done');
    },
    { passive: true }
  );
  nextBtn?.addEventListener('click', () => {
    run++;
    const n = Number(stage.dataset.step);
    setStep(n < 3 ? n + 1 : 1);
    reveal();
  });
  playBtn.addEventListener('click', () => {
    const state = playBtn.dataset.state;
    if (state === 'done') return void play();
    userPaused = state === 'playing';
    setControl(userPaused ? 'paused' : 'playing');
    release();
  });
  document.addEventListener('visibilitychange', release);
  window.addEventListener('beforeprint', () => {
    run++;
    still(() => setStep(3));
  });

  // ---- start ---------------------------------------------------------------------------------------------------
  let started = false;
  let observed = false;
  const io = new IntersectionObserver(
    (entries) => {
      inView = entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.3);
      if (inView && !started && (animated() || phoneMotion())) {
        started = true;
        void play();
      }
      release();
    },
    { threshold: [0, 0.3, 0.6] }
  );
  let mode = '';
  const setup = () => {
    // only a change of mode sets the scene up again (a resize inside one mode keeps the moment shown)
    const m = `${wide.matches ? 'wide' : phone.matches ? 'phone' : 'tabs'}-${reduce.matches}`;
    fitPhone();
    if (m === mode) return;
    mode = m;
    if (nextRow) nextRow.hidden = wide.matches || phone.matches;
    if (phone.matches) {
      // phones: moment 1 first; with motion it plays once in view, then stays on 3; under reduced motion nothing plays
      if (!started) still(() => setStep(1));
      if (!phoneMotion()) {
        run++;
        playBtn.hidden = true;
        return;
      }
      playBtn.hidden = false;
      if (!observed) {
        observed = true;
        io.observe(stage);
      }
      return;
    }
    if (!wide.matches) {
      // phones: tabs, moment 1 first; nothing plays
      run++;
      playBtn.hidden = true;
      if (!started) still(() => setStep(1));
      return;
    }
    if (!animated()) {
      // the complete picture; the steps still show each moment (at once, under reduced motion)
      run++;
      playBtn.hidden = true;
      still(() => setStep(3));
      return;
    }
    playBtn.hidden = false;
    measure();
    if (!started) still(() => setStep(1));
    if (!observed) {
      observed = true;
      io.observe(stage);
    }
  };
  setup();
  wide.addEventListener('change', setup);
  phone.addEventListener('change', setup);
  reduce.addEventListener('change', setup);
  let resizing = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizing);
    resizing = requestAnimationFrame(() => {
      if (animated()) measure();
      fitPhone();
    });
  });
  // the display face changes the tiles' widths once it loads: measure again
  void document.fonts?.ready.then(() => {
    if (animated()) measure();
    fitPhone();
  });
}
