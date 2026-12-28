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
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const animated = () => wide.matches && !reduce.matches;
  const labels = buttons.map((b) => (b.textContent ?? '').replace(/^\s*\d\s*/, '').trim());

  const setStep = (n: number) => {
    stage.dataset.step = String(n);
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.okfGo) === n)));
    if (nextLabel) nextLabel.textContent = n < 3 ? `Next: ${labels[n]}` : `Back to the start: ${labels[0]}`;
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
      setStep(1);
      await sleep(1100, me); // the objects fly back to the plans
    }
    for (const n of [1, 2]) {
      await sleep(HOLD[n], me);
      if (me !== run) return;
      setStep(n + 1);
    }
    setControl('done');
  };

  // ---- controls -----------------------------------------------------------------------------------------------
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      run++;
      setStep(Number(b.dataset.okfGo));
      if (animated()) setControl('done');
    })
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
      if (inView && !started && animated()) {
        started = true;
        void play();
      }
      release();
    },
    { threshold: [0, 0.3, 0.6] }
  );
  const setup = () => {
    if (nextRow) nextRow.hidden = wide.matches;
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
  reduce.addEventListener('change', setup);
  let resizing = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizing);
    resizing = requestAnimationFrame(() => {
      if (animated()) measure();
    });
  });
  // the display face changes the tiles' widths once it loads: measure again
  void document.fonts?.ready.then(() => animated() && measure());
}
