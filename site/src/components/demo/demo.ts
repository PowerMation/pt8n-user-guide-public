// Behaviour of the /demo/ page's live PT8N window (LiveDemo.astro).
//
// The visitor picks one of four tasks (src/data/demo.mjs). Each is a conversation with Alicia from
// src/data/alicia-demo.mjs: the next message waits in the input box (typed in about half a second; already there under
// reduced motion) and the send button pulses. Send (click, or Enter in the box) posts it; the status cards show one by
// one, then Alicia's answer, block by block. When the status cards are done, the test plan on the right reacts
// (react in demo.mjs): new rows, a selection, runs in the live run dock that finish by themselves, a renamed
// duplicate, the exported project's files. Then the next message is typed into the box and the demo waits.
//
// Guidance (the rail): the task's progress, a caption that says what just happened and where to look, Start over
// (the suite as it was, the task from its first message), Try another task, and at the end of a task the Marketplace
// and the guide section. Picking a task at any time starts it in a new chat; the test plan keeps what earlier tasks
// did (Start over resets it).
//
// Manners: the page never scrolls by itself (only the chat's own box and the report's own box move); the wheel over
// either box moves the page until the visitor clicks in it or reaches it with the keyboard (as on the landing); focus
// never moves on its own; each finished turn is announced once, briefly (the caption), in a polite live region;
// reduced motion makes every change instant. Timers are one-shot timeouts, cancelled by a token when the visitor
// moves on; nothing plays on its own after the arrival's typing, except runs the visitor started finishing.
import { turns } from '../../data/alicia-demo.mjs';
import { tasks, rows as ROWS, react, projectTree } from '../../data/demo.mjs';
import { icons } from '../landing/alicia-icons.mjs';
import { message } from '../landing/alicia-render.mjs';
import { barsHtml, pieHtml, rowHtml, runHtml, statsHtml, treeHtml } from './demo-render.mjs';

type Row = { id: number; name: string; state: string; outcome?: string; env?: string; link?: string };
type Step = { tool: string } | { alicia: object[] };
type Turn = { id: string; ask: string; steps: Step[]; next: string[] };
type Task = (typeof tasks)[number] & { done?: string };
type Run = { id: number; name: string; env: string; stage: 'wait' | 'run' | 'done' };
type Change = { add?: Row[]; select?: number[]; rename?: [number, string]; link?: [number, string]; run?: number[]; env?: string; tree?: string; pipeline?: boolean };

const TURNS = turns as Record<string, Turn>;
const TASKS = tasks as Task[];
const REACT = react as Record<string, Change[]>;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function start(root: HTMLElement) {
  const q = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const boot = JSON.parse(q('[data-dm-boot]').textContent || '{}') as { guides: Record<string, [string, string]> };
  const win = q('[data-dm-win]');
  const log = q('[data-dm-log]');
  const ta = q<HTMLTextAreaElement>('[data-dm-ta]');
  const field = q('[data-dm-field]');
  const send = q<HTMLButtonElement>('[data-dm-send]');
  const sendIcon = q<SVGSVGElement>('[data-dm-send-icon]');
  const scroller = q('[data-dm-scroll]');
  const tbody = q('[data-dm-rows]');
  const stats = q('[data-dm-stats]');
  const pie = q('[data-dm-pie]');
  const bars = q('[data-dm-bars]');
  const dock = q('[data-dm-dock]');
  const dockTitle = q('[data-dm-dock-t]');
  const dockClose = q<HTMLButtonElement>('[data-dm-dock-close]');
  const dockFold = q<HTMLButtonElement>('[data-dm-dock-fold]');
  const runList = q('[data-dm-runs]');
  const xp = q('[data-dm-xp]');
  const xpName = q('[data-dm-xp-name]');
  const tree = q('[data-dm-tree]');
  const stepEl = q('[data-dm-step]');
  const dots = q('[data-dm-dots]');
  const caption = q('[data-dm-caption]');
  const final = q('[data-dm-final]');
  const guide = q<HTMLAnchorElement>('[data-dm-guide]');
  const sayEl = q('[data-dm-say]');
  const badge = q('[data-dm-badge]');
  const tip = q('[data-dm-tip]');
  const welcomeHtml = log.innerHTML;
  const motion = () => !reduced.matches;
  root.classList.add('is-live');
  ta.placeholder = /Mac|iPhone|iPad/.test(navigator.platform) ? 'Send with (Cmd+Enter)' : 'Send with (Ctrl+Enter)';

  // ---- state ------------------------------------------------------------------------------------------------------
  const fresh = () => ROWS.map((r) => ({ ...r })) as Row[];
  let rows = fresh();
  let selected = new Set<number>();
  let runs: Run[] = [];
  let task = TASKS[0];
  let step = 0; // messages of the current task already sent
  let busy = false;
  let sent = false; // the visitor has sent a message (the "Send" tip shows until then)
  let token = 0; // bumped when the visitor moves on: a running turn stops at its next step
  let runToken = 0; // bumped by Start over: runs in flight stop
  const finished = new Set<string>();

  const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, motion() ? ms : 0));
  const frame = () => new Promise<number>((r) => requestAnimationFrame(r));
  const say = (text: string) => {
    sayEl.textContent = '';
    setTimeout(() => (sayEl.textContent = text), 60);
  };

  // ---- the wheel never gets trapped: a box scrolls only after a click in it or with the keyboard ------------------
  for (const box of [log, scroller]) {
    const pass = (on: boolean) => box.toggleAttribute('data-dm-pass', on);
    pass(true);
    box.addEventListener('click', () => pass(false));
    box.addEventListener('focus', () => box.matches(':focus-visible') && pass(false));
    box.addEventListener('blur', () => pass(true));
    box.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && pass(true));
  }

  // ---- the test plan ----------------------------------------------------------------------------------------------
  const nums = () => Object.fromEntries([...stats.querySelectorAll<HTMLElement>('[data-dm-stat]')].map((s) => [s.dataset.dmStat, s.querySelector('.dm-stat-n')!.textContent]));
  const renderPlan = (marks: { add?: number[]; change?: number[] } = {}) => {
    const before = nums();
    tbody.innerHTML = rows.map((r) => rowHtml(r, { selected: selected.has(r.id) })).join('');
    for (const id of marks.add ?? []) tbody.querySelector(`[data-dm-row="${id}"]`)?.classList.add('is-new');
    for (const id of marks.change ?? []) tbody.querySelector(`[data-dm-row="${id}"]`)?.classList.add('is-changed');
    stats.innerHTML = statsHtml(rows);
    const after = nums();
    for (const [k, v] of Object.entries(after)) if (before[k] !== v) stats.querySelector(`[data-dm-stat="${k}"]`)?.classList.add('is-changed');
    pie.innerHTML = pieHtml(rows);
    bars.innerHTML = barsHtml(rows);
  };
  /** Bring rows into the report's own view (never the page's); on phones, when the test plan is shown. */
  let pending: number[] = [];
  const reveal = (ids: number[]) => {
    pending = ids;
    if (!scroller.clientHeight) return;
    pending = [];
    const els = ids.map((id) => tbody.querySelector<HTMLElement>(`[data-dm-row="${id}"]`)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const top = (e: HTMLElement) => e.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    const lo = Math.min(...els.map(top));
    const hi = Math.max(...els.map((e) => top(e) + e.offsetHeight));
    const view = scroller.clientHeight;
    let to = scroller.scrollTop;
    if (hi > to + view - 12) to = hi - view + 12;
    if (lo < to + 8) to = lo - 48;
    if (to !== scroller.scrollTop) scroller.scrollTo({ top: Math.max(0, to), behavior: motion() ? 'smooth' : 'auto' });
  };
  const changed = () => {
    if (win.dataset.view === 'chat') badge.hidden = false;
  };

  // ---- the live run dock ------------------------------------------------------------------------------------------
  const renderDock = () => {
    dock.hidden = runs.length === 0;
    dockTitle.textContent = `Live runs (${runs.length}) · connected`;
    const done = runs.filter((r) => r.stage === 'done').length;
    dockClose.hidden = done === 0;
    dockClose.textContent = `Close ${done} finished`;
    runList.innerHTML = runs.map((r) => runHtml(r)).join('');
  };
  const fold = (on: boolean) => {
    dock.classList.toggle('is-folded', on);
    dockFold.setAttribute('aria-expanded', String(!on));
    dockFold.setAttribute('aria-label', on ? 'Expand the live run dock' : 'Collapse the live run dock');
  };
  const startRuns = async (ids: number[], env: string) => {
    const me = ++runToken;
    const fresh = ids.filter((id) => !runs.some((r) => r.id === id && r.stage !== 'done'));
    runs = [...fresh.map((id) => ({ id, name: rows.find((r) => r.id === id)!.name, env, stage: 'wait' as const })), ...runs.filter((r) => !fresh.includes(r.id))];
    fold(false);
    renderDock();
    dock.classList.remove('is-in');
    void dock.offsetWidth;
    dock.classList.add('is-in');
    // each run is taken by a runner, then ends with its verdict (sample data); the Outcome column follows
    const plan = fresh.map((id, i) => ({ id, take: 700 + i * 450, end: 2100 + i * 750 }));
    const events = plan.flatMap((p) => [{ at: p.take, id: p.id, stage: 'run' as const }, { at: p.end, id: p.id, stage: 'done' as const }]).sort((a, b) => a.at - b.at);
    let t = 0;
    for (const e of events) {
      await sleep(e.at - t);
      t = e.at;
      if (me !== runToken) return;
      const run = runs.find((r) => r.id === e.id);
      if (!run) continue;
      run.stage = e.stage;
      if (e.stage === 'done') {
        const row = rows.find((r) => r.id === e.id);
        if (row) Object.assign(row, { outcome: 'Passed', env });
        renderPlan({ change: [e.id] });
        changed();
      }
      renderDock();
    }
    if (task.id === 'regression' && step >= task.path.length && task.done) setCaption(task.done, true);
    // the dock folds away once every run has its verdict, so the table's Outcome column shows (the product's ▲)
    await sleep(1800);
    if (me === runToken && motion() && runs.every((r) => r.stage === 'done')) fold(true);
  };
  dockFold.addEventListener('click', () => fold(!dock.classList.contains('is-folded')));
  dockClose.addEventListener('click', () => {
    runs = runs.filter((r) => r.stage !== 'done');
    renderDock();
  });
  runList.addEventListener('click', (e) => {
    const id = (e.target as HTMLElement).closest<HTMLElement>('[data-dm-dismiss]')?.dataset.dmDismiss;
    if (!id) return;
    runs = runs.filter((r) => String(r.id) !== id);
    renderDock();
    if (!runs.length) scroller.focus({ preventScroll: true });
  });

  // ---- the exported project ---------------------------------------------------------------------------------------
  const showTree = (name: string, pipeline: boolean) => {
    xpName.textContent = name;
    tree.innerHTML = treeHtml(projectTree(name, rows.map((r) => r.id), pipeline));
    const was = !xp.hidden;
    xp.hidden = false;
    if (!was) {
      xp.classList.remove('is-in');
      void xp.offsetWidth;
      xp.classList.add('is-in');
    } else {
      tree.classList.remove('is-changed');
      void tree.offsetWidth;
      tree.classList.add('is-changed');
    }
  };
  q('[data-dm-xp-close]').addEventListener('click', () => {
    xp.hidden = true;
    scroller.focus({ preventScroll: true });
  });

  /** The test plan's reaction to one turn. */
  const applyReact = (id: string) => {
    const changes = REACT[id];
    if (!changes) return;
    const add: number[] = [];
    const change: number[] = [];
    let show: number[] = [];
    for (const c of changes) {
      if (c.add) {
        for (const r of c.add) if (!rows.some((x) => x.id === r.id)) (rows.push({ ...r }), add.push(r.id));
        show = c.add.map((r) => r.id);
      }
      if (c.select) {
        selected = new Set(c.select);
        show = c.select;
      }
      if (c.rename) {
        const r = rows.find((x) => x.id === c.rename![0]);
        if (r) (r.name = c.rename[1]), change.push(r.id);
      }
      if (c.link) {
        const r = rows.find((x) => x.id === c.link![0]);
        if (r) (r.link = c.link[1]), change.push(r.id);
      }
      if (c.run) void startRuns(c.run, c.env ?? '');
      if (c.tree) showTree(c.tree, c.pipeline !== false);
    }
    renderPlan({ add, change });
    if (show.length) reveal(show);
    changed();
  };

  // ---- the chat ---------------------------------------------------------------------------------------------------
  const setSend = (state: 'ready' | 'busy' | 'idle') => {
    const { em, d } = state === 'busy' ? icons.CircleStopSolid : icons.Send;
    sendIcon.setAttribute('viewBox', `0 0 ${em} ${em}`);
    const path = sendIcon.querySelector('path')!;
    path.setAttribute('d', d);
    path.setAttribute('transform', `matrix(1 0 0 -1 0 ${em})`);
    send.classList.toggle('is-ready', state === 'ready');
    send.setAttribute('aria-disabled', String(state !== 'ready'));
    send.setAttribute('aria-label', state === 'ready' ? `Send: ${ta.value}` : state === 'busy' ? 'Alicia is answering' : 'Send (no message)');
    field.classList.toggle('is-focus', state === 'ready');
    tip.hidden = sent || state !== 'ready';
  };
  /** The chat's own box follows the newest message; a long answer shows from its top. */
  const follow = (msg?: HTMLElement) => {
    if (msg && msg.offsetHeight > log.clientHeight - 24) {
      log.scrollTop = msg.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop - 8;
      return;
    }
    log.scrollTop = log.scrollHeight;
  };
  const append = (html: string) => {
    log.insertAdjacentHTML('beforeend', html);
    const el = log.lastElementChild as HTMLElement;
    if (motion()) el.classList.add('dm-in');
    follow();
    return el;
  };
  /** The next message, typed into the box (about half a second), ready to send. */
  const offer = async (me: number) => {
    const id = task.path[step];
    const text = TURNS[id].ask;
    setSend('idle');
    if (motion()) {
      ta.value = '';
      field.classList.add('is-focus');
      const t0 = performance.now();
      const span = Math.min(650, 18 * text.length);
      for (;;) {
        const now = await frame();
        if (me !== token) return;
        const k = Math.min(text.length, Math.ceil(((now - t0) / span) * text.length));
        ta.value = text.slice(0, k);
        if (k >= text.length) break;
      }
    }
    ta.value = text;
    setSend('ready');
  };
  const fill = (blocks: object[]) => JSON.parse(JSON.stringify(blocks).replaceAll('{suiteCount}', String(rows.length)));

  const setCaption = (text: string, announce = false) => {
    caption.textContent = text;
    if (motion()) {
      caption.classList.remove('is-new');
      void caption.offsetWidth;
      caption.classList.add('is-new');
    }
    if (announce) say(text);
  };
  const setProgress = () => {
    const n = task.path.length;
    stepEl.textContent = step < n ? `Step ${step + 1} of ${n}` : `Done: ${n} of ${n}`;
    dots.innerHTML = task.path.map((_, i) => `<i class="${i < step ? 'is-done' : i === step ? 'is-now' : ''}"></i>`).join('');
  };
  const setRail = () => {
    for (const b of root.querySelectorAll<HTMLElement>('[data-dm-task]')) {
      const id = b.dataset.dmTask!;
      b.classList.toggle('is-cur', id === task.id);
      b.classList.toggle('is-done', finished.has(id));
      b.setAttribute('aria-pressed', String(id === task.id));
    }
  };

  /** One turn: the visitor's message, the status cards, the reaction, Alicia's answer. */
  const ask = async () => {
    if (busy || step >= task.path.length || send.getAttribute('aria-disabled') === 'true') return;
    const me = ++token;
    const id = task.path[step];
    const turn = TURNS[id];
    busy = true;
    sent = true;
    ta.value = '';
    setSend('busy');
    append(message('user', turn.ask));
    const lastAlicia = turn.steps.map((s) => 'alicia' in s).lastIndexOf(true);
    let reacted = false;
    for (const [i, s] of turn.steps.entries()) {
      if ('tool' in s) {
        await sleep(i === 0 ? 420 : 380);
        if (me !== token) return;
        append(message('tool', s.tool));
        continue;
      }
      if (i === lastAlicia && !reacted) {
        reacted = true;
        applyReact(id);
      }
      // the card opens with "✨ Thinking...", then the answer shows block by block
      const tpl = document.createElement('template');
      tpl.innerHTML = message('alicia', fill(s.alicia), { thinking: motion() });
      const msg = tpl.content.firstElementChild as HTMLElement;
      const body = msg.querySelector<HTMLElement>('.ac-body')!;
      const think = msg.querySelector<HTMLElement>('.ac-think');
      const blocks = [...body.children] as HTMLElement[];
      if (motion()) {
        await sleep(260);
        if (me !== token) return;
        think?.classList.add('is-live');
        blocks.forEach((b) => b.classList.add('dm-hide'));
        log.append(msg);
        follow();
        await sleep(520);
        if (me !== token) return;
        for (const b of blocks) {
          b.classList.remove('dm-hide');
          b.classList.add('dm-in');
          follow(msg);
          await sleep(Math.min(150, 40 + (b.textContent?.length ?? 0) * 0.6));
          if (me !== token) return;
        }
        think?.remove();
      } else {
        log.append(msg);
      }
      follow(msg);
    }
    if (!reacted) applyReact(id);
    busy = false;
    step++;
    setProgress();
    setCaption(task.captions[id as keyof typeof task.captions] ?? '', true);
    if (step < task.path.length) {
      await sleep(320);
      if (me !== token) return;
      void offer(me);
    } else {
      finished.add(task.id);
      setRail();
      ta.value = '';
      setSend('idle');
      const [label, link] = boot.guides[task.id];
      guide.firstChild!.textContent = label;
      guide.href = link;
      final.hidden = false;
    }
  };

  /** A task opens with its request already sent, so the chat is never an empty panel; from there the visitor drives. */
  const begin = async (me: number) => {
    await offer(me);
    await sleep(650);
    if (me !== token || busy || step) return;
    const first = sent;
    const done = ask();
    sent = first; // the "Send" hint still waits for the visitor's own first message
    await done;
  };

  /** A task, from its first message, in a new chat. */
  const pick = (id: string, announce = true) => {
    token++;
    busy = false;
    task = TASKS.find((t) => t.id === id) ?? TASKS[0];
    step = 0;
    log.innerHTML = welcomeHtml;
    log.scrollTop = 0;
    xp.hidden = true;
    if (selected.size) {
      selected = new Set();
      renderPlan();
    }
    final.hidden = true;
    setRail();
    setProgress();
    setCaption(task.arrive);
    if (announce) say(`${task.title}. ${task.arrive}`);
    void begin(token);
  };

  /** Start over: the suite as it was before any task, the current task from its first message. */
  const restart = () => {
    runToken++;
    rows = fresh();
    selected = new Set();
    runs = [];
    finished.clear();
    renderDock();
    renderPlan();
    scroller.scrollTop = 0;
    badge.hidden = true;
    pick(task.id, false);
    say(`Started over. ${task.title}. ${task.arrive}`);
  };

  // ---- wiring -----------------------------------------------------------------------------------------------------
  send.addEventListener('click', () => void ask());
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      void ask();
    }
  });
  for (const b of root.querySelectorAll<HTMLElement>('[data-dm-task]')) b.addEventListener('click', () => pick(b.dataset.dmTask!));
  q('[data-dm-restart]').addEventListener('click', restart);
  q('[data-dm-another]').addEventListener('click', () => {
    const i = TASKS.indexOf(task);
    const order = [...TASKS.slice(i + 1), ...TASKS.slice(0, i)];
    const next = order.find((t) => !finished.has(t.id)) ?? order[0];
    pick(next.id);
    root.querySelector<HTMLElement>(`[data-dm-task="${next.id}"]`)?.focus({ preventScroll: true });
  });

  // the Plan suites / Alicia tabs (the product's own tabs, working)
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-dm-tab]')];
  const selectTab = (t: HTMLButtonElement) => {
    for (const x of tabs) {
      const on = x === t;
      x.classList.toggle('is-sel', on);
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      q(`#${x.getAttribute('aria-controls')}`).hidden = !on;
    }
  };
  for (const t of tabs) {
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const o = tabs[(tabs.indexOf(t) + 1) % tabs.length];
      selectTab(o);
      o.focus();
    });
  }

  // phones: Alicia or the test plan
  const views = [...root.querySelectorAll<HTMLButtonElement>('[data-dm-view]')];
  for (const v of views)
    v.addEventListener('click', () => {
      win.dataset.view = v.dataset.dmView!;
      for (const x of views) {
        x.classList.toggle('is-cur', x === v);
        x.setAttribute('aria-pressed', String(x === v));
      }
      if (v.dataset.dmView === 'plan') {
        badge.hidden = true;
        if (pending.length) reveal(pending);
      }
    });

  // arrival: the first request is typed into the box and sent
  setRail();
  setProgress();
  setSend('ready');
  void begin(token);
}
