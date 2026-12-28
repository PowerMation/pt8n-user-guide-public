// Behaviour of the home page: the explorer (one topic open at a time, deep links), reveals, the wayfinder, the product
// loops, the diagrams, the export tree and the film dialog. Vanilla, no library, no timers: nothing advances on its own. Without this script every
// section is readable and the film links open the MP4.

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initLanding() {
  explorer();
  reveals();
  wayfinder();
  loops();
  notes();
  diagrams();
  exportTree();
  dialog();
  logos();
  draws();
  screening();
}

/**
 * S14, the films' screening area (#watch): the selected film on the large screen, the four films beside it. A film in
 * the list (click, or Enter on it) selects the screen instead of opening the dialog; the big play button plays the
 * selected film there, with sound and the native controls. Nothing plays by itself. Without this script the screen is
 * a plain video and each film a link to its MP4.
 */
function screening() {
  const root = document.querySelector<HTMLElement>('[data-pt-screening]');
  if (!root) return;
  const video = root.querySelector<HTMLVideoElement>('[data-pt-screen-video]')!;
  const playBtn = root.querySelector<HTMLButtonElement>('[data-pt-screen-play]')!;
  const title = root.querySelector<HTMLElement>('[data-pt-screen-title]')!;
  const len = root.querySelector<HTMLElement>('[data-pt-screen-len]')!;
  const items = [...root.querySelectorAll<HTMLAnchorElement>('[data-pt-film-src]')];
  video.controls = false;
  playBtn.hidden = false;
  const select = (a: HTMLAnchorElement) => {
    items.forEach((x) => (x === a ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')));
    if (video.getAttribute('src') === a.dataset.ptFilmSrc) return;
    video.pause();
    video.controls = false;
    video.muted = true;
    video.poster = a.dataset.ptPoster ?? '';
    video.src = a.dataset.ptFilmSrc!;
    video.setAttribute('aria-label', a.dataset.ptTitle ?? 'Film');
    title.textContent = a.dataset.ptTitle ?? '';
    len.textContent = a.dataset.ptLength ?? '';
    playBtn.hidden = false;
    playBtn.setAttribute('aria-label', `Play ${a.dataset.ptTitle} (${a.dataset.ptLength}), with sound`);
  };
  root.querySelector('.pt-films')!.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('[data-pt-film-src]');
    if (!a) return;
    const me = e as MouseEvent;
    if (me.metaKey || me.ctrlKey || me.shiftKey || me.button > 0) return; // "open in new tab" still works
    e.preventDefault();
    e.stopPropagation(); // the screen, not the dialog
    select(a);
  });
  playBtn.addEventListener('click', () => {
    video.muted = false;
    video.controls = true;
    playBtn.hidden = true;
    void video.play().catch(() => {});
    video.focus({ preventScroll: true });
  });
  video.addEventListener('ended', () => {
    video.controls = false;
    playBtn.hidden = false;
  });
}

/** Bands that draw something once (the amber line and its underline, the close's underline and flat mark): .is-drawn
 * when they come into view; at once without IntersectionObserver or under reduced motion (CSS draws them then). */
function draws() {
  const all = document.querySelectorAll<HTMLElement>('[data-pt-draw]');
  if (!('IntersectionObserver' in window) || reduced()) {
    all.forEach((d) => d.classList.add('is-drawn'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          e.target.classList.add('is-drawn');
          io.unobserve(e.target);
        }
    },
    { threshold: 0.3 }
  );
  all.forEach((d) => io.observe(d));
}

/** The open topic of the explorer (null on a phone when every topic is closed). */
const openTopic = () => document.querySelector<HTMLElement>('.pt-x-panel.is-open')?.id ?? null;

/**
 * The explorer (#explore): six topic buttons, each followed by its panel (a disclosure-button pattern: aria-expanded,
 * aria-controls). One topic is open at a time; Alicia by default. A click or Enter/Space opens a topic, the arrow keys
 * and Home/End move between the titles. The address names the open topic (#runs …) without adding history entries;
 * links to a topic (the top bar, other pages, back/forward) open it and bring the explorer into view. From 64rem every
 * panel sits in one grid cell, so the block keeps its height; below, a tap opens the topic in place under its title
 * and a tap on the open title closes it. No timers, no rotation, no scroll hijacking.
 */
function explorer() {
  const root = document.querySelector<HTMLElement>('[data-pt-explorer]');
  if (!root) return;
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-pt-topic]')];
  const ids = tabs.map((t) => t.dataset.ptTopic!);
  const panels = ids.map((id) => document.getElementById(id)!);
  const wide = () => window.matchMedia('(min-width: 64rem)').matches;
  const set = (id: string | null) => {
    tabs.forEach((t, i) => t.setAttribute('aria-expanded', String(ids[i] === id)));
    panels.forEach((p, i) => {
      const on = ids[i] === id;
      p.classList.toggle('is-open', on);
      p.inert = !on;
    });
    document.dispatchEvent(new CustomEvent('pt:topic', { detail: id }));
  };
  const scrollTo = (id: string) => {
    // the six titles stay in view: from 64rem the explorer's top, on phones the topic's own title
    const target = wide() ? root : tabs[ids.indexOf(id)];
    target.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior });
  };
  // a deep link: #alicia … #azure open their topic; #how, #learn, #questions open their disclosure (v14: #demo is the
  // hero's chat, a plain anchor)
  const fromHash = (scroll: boolean) => {
    const h = decodeURIComponent(location.hash.slice(1));
    const id = h;
    if (ids.includes(id)) {
      set(id);
      if (scroll) requestAnimationFrame(() => scrollTo(id));
      return;
    }
    const el = h ? document.getElementById(h) : null;
    if (el instanceof HTMLDetailsElement) {
      el.open = true;
      if (scroll) requestAnimationFrame(() => el.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior }));
    }
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => {
      const id = ids[i];
      if (openTopic() === id) {
        // phones: a tap on the open title folds it; from 64rem one topic always stays open
        if (!wide()) set(null);
        return;
      }
      set(id);
      history.replaceState(history.state, '', `#${id}`);
    });
    t.addEventListener('keydown', (e) => {
      const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      tabs[(to + tabs.length) % tabs.length].focus();
    });
  });
  // the markup opens Alicia; the address may name another topic
  set(openTopic() ?? 'alicia');
  fromHash(true);
  window.addEventListener('hashchange', () => fromHash(true));
}

/** Sections fade and rise once, the first time they enter the viewport. */
function reveals() {
  const els = document.querySelectorAll<HTMLElement>('.pt-landing .pt-reveal');
  // keyboard focus inside a section that has not revealed yet shows it at once (audit F15)
  document.addEventListener('focusin', (e) => {
    const r = (e.target as HTMLElement).closest?.('.pt-reveal');
    if (r && !r.classList.contains('is-in')) r.classList.add('is-instant', 'is-in');
  });
  if (!('IntersectionObserver' in window) || reduced()) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
  );
  els.forEach((el) => io.observe(el));
}

/**
 * Marks the section in view, shows the wayfinder whenever a section is current, and draws page progress.
 * The current section is the last one whose top has passed a line 35% down the viewport (or the one at the top,
 * under the header, after a jump to its anchor); the closing band still belongs to the last one, and the hero
 * belongs to none. Showing the wayfinder from the same rule keeps it visible at every anchor.
 */
function wayfinder() {
  const nav = document.querySelector<HTMLElement>('[data-pt-wayfinder]');
  if (!nav) return;
  const links = [...nav.querySelectorAll<HTMLAnchorElement>('.pt-wf-list a')];
  const list = nav.querySelector<HTMLElement>('.pt-wf-list')!;
  const bar = nav.querySelector<HTMLElement>('.pt-wf-progress')!;


  // the bar names the page's blocks (#explore, #watch, #start); a topic's deep link scrolls to the explorer, so
  // "What it does" is current there
  const sections = links
    .map((a) => document.getElementById(a.hash.slice(1)))
    .filter((s): s is HTMLElement => Boolean(s));
  let shown: string | null | undefined;
  const setCurrent = (id: string | null) => {
    nav.classList.toggle('is-on', id !== null);
    if (id === shown) return;
    shown = id;
    for (const a of links) {
      if (a.hash === `#${id}`) {
        a.setAttribute('aria-current', 'location');
        // keep the active chip visible on phones, without moving the page
        const l = a.offsetLeft - list.offsetLeft;
        if (l < list.scrollLeft || l + a.offsetWidth > list.scrollLeft + list.clientWidth - 24)
          list.scrollTo({ left: Math.max(0, l - 16), behavior: reduced() ? 'auto' : 'smooth' });
      } else a.removeAttribute('aria-current');
    }
  };
  let ticking = false;
  const update = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.setProperty('--p', String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sl-nav-height')) * 16 || 64;
    const line = Math.max(window.innerHeight * 0.35, header + 80);
    let current: string | null = null;
    for (const s of sections) if (s.getBoundingClientRect().top <= line) current = s.id;
    setCurrent(current);
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', update);
  window.addEventListener('hashchange', () => requestAnimationFrame(update));
  update();
}

/**
 * Product loops (video[data-pt-auto]): muted, looped, never the autoplay attribute. A loop plays only when motion
 * is allowed, most of it is in view (so two chapters' loops never play at once), and the visitor has not paused it.
 * The native controls are the no-JS fallback; with JS they give way to the pause/play toggle (WCAG 2.2.2).
 */
type LoopState = { inView: boolean; userPaused: boolean; userStarted: boolean; holding: boolean };
const loopState = new WeakMap<HTMLVideoElement, LoopState>();
// phones and touch screens: loops never start by themselves; a tap on the play button starts one inline
const manualOnly = () => window.matchMedia('(pointer: coarse), (max-width: 63.99rem)').matches;
const startOf = (v: HTMLVideoElement) => Number(v.dataset.ptStart) || 0;
const rateOf = (v: HTMLVideoElement) => Number(v.dataset.ptRate) || 1;
function syncLoop(v: HTMLVideoElement) {
  const st = loopState.get(v);
  if (!st) return;
  const allowed = manualOnly() ? st.userStarted : !reduced();
  // a loop in a closed topic of the explorer never plays (nor loads: preload="none" until it plays)
  const closed = Boolean(v.closest('.pt-x-panel:not(.is-open)'));
  const want = allowed && st.inView && !st.userPaused && !closed;
  const toggle = document.querySelector<HTMLButtonElement>(`[data-pt-toggle][aria-controls~="${v.id}"]`);
  if (want && v.paused && !st.holding) {
    if (v.ended || v.currentTime < startOf(v)) v.currentTime = startOf(v);
    v.playbackRate = rateOf(v);
    void v.play().catch(() => {});
  }
  if (!want && !v.paused) v.pause();
  if (toggle) {
    toggle.dataset.state = want ? 'playing' : 'paused';
    toggle.setAttribute('aria-label', want ? 'Pause the animation' : 'Play the animation');
    // until a manual-only loop has been started, its toggle is a large play button on the poster
    toggle.classList.toggle('is-big', manualOnly() && !st.userStarted);
  }
}
/** The progress bar: currentTime / duration from the pass's start, drawn every frame while the loop plays. */
function trackProgress(v: HTMLVideoElement, bar: HTMLElement | null) {
  if (!bar) return;
  let raf = 0;
  const draw = () => {
    const s = startOf(v);
    const d = (v.duration || 0) - s;
    bar.style.transform = `scaleX(${d > 0 ? Math.min(1, Math.max(0, (v.currentTime - s) / d)) : 0})`;
    raf = v.paused ? 0 : requestAnimationFrame(draw);
  };
  v.addEventListener('playing', () => {
    if (!raf) raf = requestAnimationFrame(draw);
  });
  v.addEventListener('seeked', draw);
  v.addEventListener('pause', draw);
}
function loops() {
  const videos = [...document.querySelectorAll<HTMLVideoElement>('.pt-landing video[data-pt-auto]')];
  // a topic opened or closed: its loop may start, the others stop
  document.addEventListener('pt:topic', () => videos.forEach((v) => syncLoop(v)));
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const v = e.target as HTMLVideoElement;
        const st = loopState.get(v);
        // the hero's loop plays from 30% in view (as before); a chapter's from 60%, so two chapters never play at once
        if (st) st.inView = e.isIntersecting && e.intersectionRatio >= (v.closest('.pt-hero') ? 0.3 : 0.6) - 0.01;
        syncLoop(v);
      }
    },
    { threshold: [0, 0.3, 0.6] }
  );
  for (const v of videos) {
    v.removeAttribute('controls');
    v.loop = false; // the end of a pass is a deliberate beat, handled below
    v.playbackRate = rateOf(v);
    v.addEventListener('loadedmetadata', () => {
      v.playbackRate = rateOf(v);
      if (v.currentTime < startOf(v)) v.currentTime = startOf(v);
    });
    const st: LoopState = { inView: false, userPaused: false, userStarted: false, holding: false };
    loopState.set(v, st);
    const box = v.closest<HTMLElement>('.pt-media-box');
    // notes that describe the poster frame fade while the loop plays; the poster cover cross-fades to the video
    const holder = v.closest('.pt-hero-stack');
    v.addEventListener('play', () => holder?.classList.add('is-playing'));
    v.addEventListener('playing', () => box?.classList.add('is-rolling'));
    v.addEventListener('pause', () => holder?.classList.remove('is-playing'));
    trackProgress(v, box?.querySelector<HTMLElement>('.pt-media-progress i') ?? null);
    // end of a pass: hold the last frame 0.6 s, dip (opacity .35, 0.2 s) while seeking to the start, play again
    v.addEventListener('ended', () => {
      st.holding = true;
      window.setTimeout(() => {
        box?.classList.add('is-dipping');
        window.setTimeout(() => {
          v.currentTime = startOf(v);
          box?.classList.remove('is-dipping');
          st.holding = false;
          syncLoop(v);
        }, 200);
      }, 600);
    });
    const toggle = document.querySelector<HTMLButtonElement>(`[data-pt-toggle][aria-controls~="${v.id}"]`);
    if (toggle) {
      toggle.hidden = false;
      toggle.addEventListener('click', () => {
        if (manualOnly() && !st.userStarted) {
          st.userStarted = true;
          st.userPaused = false;
        } else st.userPaused = !st.userPaused;
        syncLoop(v);
      });
    }
    io.observe(v);
  }
}
/** Marker notes draw on once when their target comes into view. */
function notes() {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          e.target.classList.add('is-drawn');
          io.unobserve(e.target);
        }
    },
    { threshold: 0.6 }
  );
  document.querySelectorAll('.pt-landing .pt-note').forEach((n) => io.observe(n));
}

/** The export proof's file tree: a vertical tablist; click, or ↑ ↓ Home End (selection follows focus). No timers. */
function exportTree() {
  for (const root of document.querySelectorAll<HTMLElement>('[data-pt-xp]')) {
    const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const select = (t: HTMLButtonElement, focus = false) => {
      for (const x of tabs) {
        const on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        const pane = document.getElementById(x.getAttribute('aria-controls')!);
        if (pane) pane.hidden = !on;
      }
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        select(tabs[(to + tabs.length) % tabs.length], true);
      });
    });
  }
}

/** Chapter diagrams draw themselves once, when their disclosure opens and they come into view (CSS does the drawing;
 * complete without JS). */
function diagrams() {
  const all = document.querySelectorAll<HTMLElement>('.pt-landing [data-pt-dg]');
  if (!('IntersectionObserver' in window) || reduced()) {
    all.forEach((d) => d.classList.add('is-drawn'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          e.target.classList.add('is-drawn');
          io.unobserve(e.target);
        }
    },
    { threshold: 0.35 }
  );
  all.forEach((d) => io.observe(d));
}

/**
 * The 3D mark (v14, S10 and S13): in the hero (from 1100 px, where its box is shown) and in the closing band. Nothing
 * of three.js loads with the page: once the page has loaded and the browser is idle, each mark's box is watched, and
 * when it comes near the screen mount.ts (three.js, a separate chunk) is imported and mounted. Under reduced motion,
 * and wherever WebGL fails, the flat mark stays.
 */
function logos() {
  const boxes = [...document.querySelectorAll<HTMLElement>('[data-pt-logo3d]')];
  if (!boxes.length || reduced() || !('IntersectionObserver' in window)) return;
  const go = () => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting || !e.boundingClientRect.width) continue;
          io.unobserve(e.target);
          const box = e.target as HTMLElement;
          const mark = box.dataset.mark === 'bolt' ? 'bolt' : 'pt8n';
          void import('./logo3d/mount').then((m) => m.mountLogo3D(box, mark)).catch(() => {});
        }
      },
      { rootMargin: '0px 0px 120px 0px' }
    );
    boxes.forEach((b) => io.observe(b));
  };
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 600));
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
}

/** One shared native <dialog> player. Film links (data-pt-film-src) open it instead of navigating to the MP4. */
function dialog() {
  const dlg = document.querySelector<HTMLDialogElement>('[data-pt-dialog]');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  const video = dlg.querySelector('video')!;
  const title = dlg.querySelector<HTMLElement>('#pt-dialog-title')!;
  const len = dlg.querySelector<HTMLElement>('[data-pt-dialog-len]')!;
  let opener: HTMLElement | null = null;

  document.addEventListener('click', (e) => {
    const link = (e.target as HTMLElement).closest<HTMLElement>('[data-pt-film-src]');
    if (!link) return;
    const me = e as MouseEvent;
    if (me.metaKey || me.ctrlKey || me.shiftKey || me.button > 0) return; // let "open in new tab" work
    e.preventDefault();
    opener = link;
    title.textContent = link.dataset.ptTitle ?? '';
    len.textContent = link.dataset.ptLength ?? '';
    video.poster = link.dataset.ptPoster ?? '';
    video.src = link.dataset.ptFilmSrc!;
    // a film: with sound and controls
    video.muted = false;
    video.loop = false;
    video.setAttribute('aria-label', link.dataset.ptTitle ?? 'Video');
    dlg.showModal();
    void video.play().catch(() => {});
  });
  dlg.querySelector('[data-pt-dialog-close]')!.addEventListener('click', () => dlg.close());
  // a click on the backdrop (the dialog box itself, outside its content) closes it
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
  dlg.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    opener?.focus();
    opener = null;
  });
}
