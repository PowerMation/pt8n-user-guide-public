// Behaviour of the hero's Alicia chat (AliciaChat.astro), v14.
//
// Arrival: the panel already shows the request, the status cards and Alicia's analysis (the HTML holds the whole
// first conversation; CSS hides the later turns before first paint when JavaScript runs and motion is allowed, and
// this script removes them). When the panel is in view it plays the rest of that conversation once: each message is
// typed into the input box (about 0.4 s), the send icon pulses, the status cards show, and Alicia's answer is written
// word by word (35-45 ms a tick; long answers get more words per tick and end in about 5.5 s). Then: the drafts,
// "Leave test 3 out", the creation and "Completed". The root element emits `ac:stage` (analysis, drafts, minus,
// created) so the hero's draft cards follow the conversation.
//
// Control: one button in the tab strip, Pause / Play while it runs, Replay when it is done (Replay = start over).
// The suggested messages are clickable at any time: a click finishes the message being written and the visitor's
// message takes over (the scripted play ends there). Skip ("Show the full answer"), a click or a key press on the
// conversation finishes the current answer at once.
//
// Manners: the page never scrolls (only the conversation's own box follows the newest line), the hero never changes
// height (the panel has a fixed height), focus never moves on its own, it waits while the panel is off screen or the
// tab is hidden, and the scripted play is not announced (the log's aria-live is off while it plays; the visitor's own
// messages are announced once, finished). Under reduced motion there is no play: the finished conversation stays, and
// a picked message appears whole. No setInterval: requestAnimationFrame and one-shot timeouts.
import { chipsAfter, starters, turns } from '../../data/alicia-demo.mjs';
import { icons } from './alicia-icons.mjs';
import { message } from './alicia-render.mjs';

type Turn = { id: string; ask: string; steps: ({ tool: string } | { alicia: object[] })[]; next: string[] };
const TURNS = turns as Record<string, Turn>;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const TICK = 40; // ms per tick, on average (35-45)
const CAP = 6000; // ms: longer answers get more words per tick
const AIM = 5500; // ms: ... so that they end in about this long
/** the scripted play after the arrival state, and the stage each turn moves the draft cards to */
const SCRIPT = ['write-drafts', 'write-update', 'write-create'];
const STAGE: Record<string, string> = { write: 'analysis', 'write-drafts': 'drafts', 'write-update': 'minus', 'write-create': 'created' };
const READ_FIRST = 1800; // ms in view before the play starts (time to read the analysis)
const BETWEEN = 1700; // ms between one answer and the next scripted message

export function start(root: HTMLElement) {
  const log = root.querySelector<HTMLElement>('[data-ac-log]')!;
  const chips = root.querySelector<HTMLElement>('[data-ac-chips]')!;
  const skipBtn = root.querySelector<HTMLButtonElement>('[data-ac-skip]')!;
  const playBtn = root.querySelector<HTMLButtonElement>('[data-ac-play]')!;
  const playLabel = root.querySelector<HTMLElement>('[data-ac-play-label]')!;
  const ta = root.querySelector<HTMLTextAreaElement>('.ac-ta')!;
  const field = root.querySelector<HTMLElement>('.ac-field')!;
  const sendIcon = root.querySelector<SVGSVGElement>('[data-ac-send-icon]')!;
  const sendBox = sendIcon.closest<HTMLElement>('.ac-send')!;
  const motion = !reduce.matches;
  const placeholder = /Mac|iPhone|iPad/.test(navigator.platform) ? 'Send with (Cmd+Enter)' : 'Send with (Ctrl+Enter)';
  ta.placeholder = placeholder;
  root.classList.add('is-live');

  // The history never takes the page's scroll by itself: a click (or tap) in it, or the keyboard, lets it scroll;
  // leaving it gives the wheel back to the page.
  const pass = (on: boolean) => log.toggleAttribute('data-ac-pass', on);
  pass(true);
  log.addEventListener('click', () => pass(false));
  log.addEventListener('focus', () => log.matches(':focus-visible') && pass(false));
  log.addEventListener('blur', () => pass(true));
  root.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && pass(true));
  document.addEventListener('click', (e) => !root.contains(e.target as Node) && pass(true));

  // the arrival state: the welcome and the first turn (with motion) or the whole finished conversation (without)
  const arrivalHtml = (() => {
    if (!motion) return log.innerHTML;
    root.querySelectorAll('.ac-later').forEach((n) => n.remove());
    return log.innerHTML;
  })();

  let asked: string[] = motion ? ['write'] : ['write', ...SCRIPT];
  let run = 0; // bumped by a take-over or Replay: a running answer stops at its next step
  let skipping = false; // Skip: finish the current answer at once
  let scripted = motion; // the scripted play is (still) in charge
  let busy = false; // something is being typed or written
  let userPaused = false;
  let inView = false;
  let current: { msg: HTMLElement; full: string } | null = null; // the answer being written

  // the hero's draft cards follow the conversation: the stage is written on the hero's stage box (and announced as an
  // event for any other listener); data-ac-live tells the CSS that the cards are now driven by the conversation
  const stageBox = root.closest<HTMLElement>('[data-pt-stage]');
  stageBox?.setAttribute('data-ac-live', '');
  const stage = (s: string) => {
    stageBox?.setAttribute('data-stage', s);
    root.dispatchEvent(new CustomEvent('ac:stage', { detail: s, bubbles: true }));
  };
  stage(STAGE[asked[asked.length - 1]]);

  // ---- waiting: while paused, off screen or in a hidden tab, every step waits here ------------------------------
  let wake: (() => void)[] = [];
  const held = () => userPaused || !inView || document.hidden;
  const release = () => {
    if (held()) return;
    const w = wake;
    wake = [];
    w.forEach((f) => f());
  };
  /** Resolves when nothing holds the play; returns how long it waited (ms). */
  const hold = async () => {
    if (!held()) return 0;
    const t0 = performance.now();
    await new Promise<void>((r) => wake.push(r));
    return performance.now() - t0;
  };
  const frame = () => new Promise<number>((r) => requestAnimationFrame(r));
  /** A pause of `ms` of playing time: time spent held does not count. */
  const sleep = async (ms: number, me: number) => {
    let left = ms;
    while (left > 0 && me === run) {
      await hold();
      const t0 = performance.now();
      await new Promise<void>((r) => setTimeout(r, Math.min(left, 120)));
      if (!held()) left -= performance.now() - t0;
    }
  };

  // ---- the control ------------------------------------------------------------------------------------------------
  const setControl = (state: 'playing' | 'paused' | 'done') => {
    playBtn.dataset.state = state;
    playLabel.textContent = state === 'playing' ? 'Pause' : state === 'paused' ? 'Play' : 'Replay';
    playBtn.setAttribute('aria-label', state === 'playing' ? 'Pause the demo' : state === 'paused' ? 'Play the demo' : 'Replay the demo');
  };
  if (motion) {
    playBtn.hidden = false;
    setControl('playing');
  }

  // ---- markup helpers ---------------------------------------------------------------------------------------------
  const setSend = (stopping: boolean) => {
    const { em, d } = stopping ? icons.CircleStopSolid : icons.Send;
    sendIcon.setAttribute('viewBox', `0 0 ${em} ${em}`);
    const path = sendIcon.querySelector('path')!;
    path.setAttribute('d', d);
    path.setAttribute('transform', `matrix(1 0 0 -1 0 ${em})`);
  };
  /** The conversation's own box follows the newest line; the page never moves. */
  const follow = () => {
    log.scrollTop = log.scrollHeight;
  };
  const append = (html: string) => {
    log.insertAdjacentHTML('beforeend', html);
    follow();
    return log.lastElementChild as HTMLElement;
  };
  const sendArrow = () => {
    const { em, d } = icons.Send;
    return `<svg class="ac-ico ac-chip-send" viewBox="0 0 ${em} ${em}" aria-hidden="true" focusable="false"><path transform="matrix(1 0 0 -1 0 ${em})" d="${d}"/></svg>`;
  };
  const chipEl = (id: string) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ac-chip';
    b.dataset.acAsk = id;
    const t = document.createElement('span');
    t.textContent = TURNS[id].ask;
    b.append(t);
    b.insertAdjacentHTML('beforeend', sendArrow());
    return b;
  };
  /** The chips: while the script plays, the other starters; after a turn, its follow-ups, then starters not asked. */
  const showChips = (after: string | null) => {
    const ids = after ? chipsAfter(after, asked) : starters.filter((s) => !asked.includes(s)).slice(0, 3);
    // keep focus on a chip that is still there (focus never jumps)
    const focused = (document.activeElement as HTMLElement | null)?.dataset?.acAsk;
    chips.replaceChildren(...ids.map(chipEl));
    if (focused && chips.contains(document.activeElement) === false) {
      const again = chips.querySelector<HTMLElement>(`[data-ac-ask="${focused}"]`);
      again?.focus({ preventScroll: true });
    }
  };
  const count = () => 6 + (asked.includes('write-create') ? 3 : 0);
  const fill = (blocks: object[]) => JSON.parse(JSON.stringify(blocks).replaceAll('{suiteCount}', String(count())));

  /** Types the message into the box, as if the visitor wrote it. */
  const type = async (text: string, me: number) => {
    field.classList.add('is-focus');
    let t0 = performance.now();
    for (;;) {
      t0 += await hold();
      const now = await frame();
      if (me !== run) return;
      const k = Math.min(text.length, Math.ceil(((now - t0) / 400) * text.length));
      ta.value = text.slice(0, k);
      if (k >= text.length) break;
    }
    await sleep(140, me);
  };

  /** Writes an Alicia message progressively; blocks appear when their first word does. */
  const write = async (msg: HTMLElement, me: number) => {
    const body = msg.querySelector<HTMLElement>('.ac-body')!;
    const blocks = body.querySelectorAll<HTMLElement>('h2, p, ol, ul, li, table, tr, pre, hr');
    const words: { node: Text; parts: string[] }[] = [];
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
      if (n.parentElement?.closest('[data-ac-keep]')) continue;
      words.push({ node: n, parts: n.data.match(/\s*\S+\s*|\s+/g) ?? [] });
      n.data = '';
    }
    blocks.forEach((b) => b.classList.add('ac-pending'));
    const show = (n: Node) => {
      for (let e = n.parentElement; e && e !== body; e = e.parentElement) e.classList.remove('ac-pending');
      // a rule shows with the block after it
      for (const b of blocks) if (b.tagName === 'HR' && b.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING) b.classList.remove('ac-pending');
    };
    const total = words.reduce((a, w) => a + w.parts.length, 0);
    const perTick = total * TICK > CAP ? Math.ceil((total * TICK) / AIM) : 1;
    let at = performance.now();
    let inTick = 0;
    for (const w of words) {
      let shown = false;
      for (const part of w.parts) {
        if (!skipping) {
          while (performance.now() < at) {
            at += await hold();
            await frame();
            if (me !== run) return;
            if (skipping) break;
          }
        }
        if (!shown) show(w.node);
        shown = true;
        w.node.data += part;
        if (++inTick >= perTick) {
          inTick = 0;
          at += 35 + Math.random() * 10;
          if (!skipping) follow();
        }
      }
    }
    blocks.forEach((b) => b.classList.remove('ac-pending'));
    follow();
  };

  /** The visitor's answers are announced once, with their full text; the animated copy stays out of the reading order. */
  const announce = (msg: HTMLElement) => {
    const body = msg.querySelector<HTMLElement>('.ac-body')!;
    body.setAttribute('aria-hidden', 'true');
    const sr = document.createElement('p');
    sr.className = 'pt-sr';
    sr.textContent = `Alicia: ${body.innerText.replace(/\s*\n\s*/g, ' ').trim()}`;
    msg.append(sr);
  };
  const pulse = () => {
    if (!motion) return;
    sendBox.classList.remove('is-pulse');
    void sendBox.offsetWidth;
    sendBox.classList.add('is-pulse');
  };
  sendBox.addEventListener('animationend', () => sendBox.classList.remove('is-pulse'));

  /** A take-over or Replay: the answer being written is finished at once; the old loop stops at its next step. */
  const settle = () => {
    run++;
    if (current) {
      const body = current.msg.querySelector<HTMLElement>('.ac-body')!;
      body.innerHTML = current.full;
      current.msg.querySelector('.ac-think')?.remove();
      current = null;
    }
    skipping = false;
    skipBtn.hidden = true;
    ta.value = '';
    field.classList.remove('is-focus');
    setSend(false);
    busy = false;
  };

  /** One turn: the message is typed and sent, the status cards show, Alicia answers. */
  const ask = async (id: string, me: number) => {
    const turn = TURNS[id];
    const speak = !scripted; // only the visitor's own turns are announced
    asked.push(id);
    busy = true;
    if (motion) {
      await type(turn.ask, me);
      if (me !== run) return;
    }
    pulse();
    ta.value = '';
    field.classList.remove('is-focus');
    append(message('user', turn.ask));
    setSend(true);
    skipping = false;
    let first = true;
    for (const step of turn.steps) {
      if ('tool' in step) {
        if (motion && !skipping) await sleep(first ? 380 : 320, me);
        if (me !== run) return;
        append(message('tool', step.tool));
        continue;
      }
      if (STAGE[id]) stage(STAGE[id]);
      const html = message('alicia', fill(step.alicia), { thinking: first && motion });
      if (!motion) {
        const m = append(html);
        if (speak) announce(m);
        first = false;
        continue;
      }
      // the card opens with "✨ Thinking..." shimmering, then the answer is written into it
      const tpl = document.createElement('template');
      tpl.innerHTML = html;
      const msg = tpl.content.firstElementChild as HTMLElement;
      const body = msg.querySelector<HTMLElement>('.ac-body')!;
      if (speak) body.setAttribute('aria-hidden', 'true');
      const think = msg.querySelector('.ac-think');
      think?.classList.add('is-live');
      if (!think && !skipping) await sleep(250, me);
      if (me !== run) return;
      const full = body.innerHTML;
      body.innerHTML = '';
      log.append(msg);
      current = { msg, full };
      follow();
      skipBtn.hidden = false;
      if (think && !skipping) await sleep(650, me);
      if (me !== run) return;
      body.innerHTML = full;
      await write(msg, me);
      if (me !== run) return;
      think?.remove();
      current = null;
      if (speak) announce(msg);
      first = false;
    }
    skipBtn.hidden = true;
    skipping = false;
    setSend(false);
    busy = false;
  };

  /** The scripted play, once: from the arrival state to "Completed". */
  const play = async () => {
    const me = ++run;
    scripted = true;
    log.setAttribute('aria-live', 'off');
    showChips(null);
    setControl(userPaused ? 'paused' : 'playing');
    await sleep(READ_FIRST, me);
    for (const id of SCRIPT) {
      if (me !== run) return;
      await ask(id, me);
      if (me !== run) return;
      if (id !== SCRIPT[SCRIPT.length - 1]) await sleep(BETWEEN, me);
    }
    if (me !== run) return;
    scripted = false;
    log.setAttribute('aria-live', 'polite');
    showChips('write-create');
    setControl('done');
  };

  /** The visitor picked a message: it takes over from whatever was playing. */
  const takeOver = async (id: string) => {
    settle();
    const me = run;
    scripted = false;
    userPaused = false;
    log.setAttribute('aria-live', 'polite');
    showChips(id);
    if (motion) setControl('playing');
    release();
    await ask(id, me);
    if (me !== run) return;
    showChips(id);
    if (motion) setControl('done');
  };

  /** Replay: back to the arrival state, then the scripted play again. */
  const replay = () => {
    settle();
    asked = ['write'];
    userPaused = false;
    log.innerHTML = arrivalHtml;
    log.scrollTop = 0;
    toRequest();
    stage('analysis');
    void play();
  };

  // ---- wiring -----------------------------------------------------------------------------------------------------
  const skip = () => {
    if (!skipBtn.hidden) skipping = true;
  };
  skipBtn.addEventListener('click', skip);
  log.addEventListener('click', skip);
  log.addEventListener('keydown', (e) => {
    if (!['Tab', 'Shift', 'Alt', 'Control', 'Meta'].includes(e.key)) skip();
  });
  chips.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-ac-ask]');
    if (b) void takeOver(b.dataset.acAsk!);
  });
  playBtn.addEventListener('click', () => {
    const state = playBtn.dataset.state;
    if (state === 'done') return replay();
    userPaused = state === 'playing';
    setControl(userPaused ? 'paused' : 'playing');
    release();
  });
  document.addEventListener('visibilitychange', release);

  /** On arrival the conversation's box shows the request at its top (the welcome is one scroll up). */
  function toRequest() {
    const req = log.querySelector<HTMLElement>('.ac-msg--user');
    if (req) log.scrollTop = Math.max(0, req.offsetTop - log.offsetTop - 8);
  }
  toRequest();

  if (!motion) {
    // reduced motion: the finished conversation, its follow-ups as chips; nothing plays
    showChips('write-create');
    return;
  }
  showChips(null);
  // the play starts the first time the panel is mostly in view, and waits whenever it leaves
  let started = false;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) inView = e.isIntersecting && e.intersectionRatio >= 0.35;
      if (inView && !started) {
        started = true;
        void play();
      }
      release();
    },
    { threshold: [0, 0.35, 0.6] }
  );
  io.observe(root.querySelector('.ac-win')!);
  void busy;
}
