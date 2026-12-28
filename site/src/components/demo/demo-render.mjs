// HTML for the right pane of the /demo/ window (the suite's Test Execution Report, its test cases, the live run dock
// and the exported project's files), shared by the server render and demo.ts. The markup follows the product as it
// shows in the captures of examples 03, 04, 06 and 09: azure-devops-ui light theme, 14 px system type, the blue
// primary button, the six count cards, the two chart cards, the Test Cases table and the floating run dock.
// Classes are prefixed dm- and styled by demo.css.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// small icons, drawn in one 16 px grid (the product's status icons: green tick, red cross, amber ring)
export const svg = {
  passed: '<svg class="dm-i dm-i-pass" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="7" fill="#339947"/><path d="M4.8 8.2l2.1 2.1 4.3-4.4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  failed: '<svg class="dm-i dm-i-fail" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="7" fill="#e5675c"/><path d="M5.6 5.6l4.8 4.8M10.4 5.6l-4.8 4.8" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>',
  skipped: '<svg class="dm-i dm-i-skip" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="7" fill="#f0a233"/><circle cx="8" cy="8" r="3.2" fill="#fff"/></svg>',
  plus: '<svg class="dm-i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2.5v11M2.5 8h11" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  chevron: '<svg class="dm-i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>',
  up: '<svg class="dm-i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 4l5.5 8h-11z" fill="currentColor"/></svg>',
  down: '<svg class="dm-i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 12L2.5 4h11z" fill="currentColor"/></svg>',
  folder: '<svg class="dm-i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1.5 3.5h4.3l1.5 1.5h7.2v8h-13z" fill="#dcb67a" stroke="#c09553" stroke-width=".8"/></svg>',
  file: '<svg class="dm-i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 1.5h5.4L12.5 4.6v9.9H4z" fill="#fff" stroke="#8a8886"/><path d="M9.4 1.5v3.1h3.1" fill="none" stroke="#8a8886"/></svg>',
  ts: '<svg class="dm-i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><rect x="1.5" y="1.5" width="13" height="13" rx="1.5" fill="#3178c6"/><path d="M4 8.2h4M6 8.2v4.3M12 8.6c-.4-.5-.9-.7-1.5-.7-.8 0-1.3.4-1.3 1 0 1.4 2.9.9 2.9 2.4 0 .7-.6 1.1-1.5 1.1-.7 0-1.3-.3-1.6-.8" fill="none" stroke="#fff" stroke-width="1.1"/></svg>',
  search: '<svg class="dm-i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="6.8" cy="6.8" r="4.3" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M10 10l4 4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
  dots: '<svg class="dm-i" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8" cy="3.5" r="1.1" fill="currentColor"/><circle cx="8" cy="8" r="1.1" fill="currentColor"/><circle cx="8" cy="12.5" r="1.1" fill="currentColor"/></svg>',
};

/** The counts of the Test Execution Report (Pass Percentage: passed among the tests that ran). */
export function counts(rows) {
  const total = rows.length;
  const passed = rows.filter((r) => r.outcome === 'Passed').length;
  const failed = rows.filter((r) => r.outcome === 'Failed').length;
  const ran = passed + failed;
  return { total, passed, failed, skipped: 0, notRun: total - ran, pct: ran ? Math.round((passed / ran) * 100) : 0 };
}

export function statsHtml(rows) {
  const c = counts(rows);
  const card = (key, n, label, icon = '') =>
    `<div class="dm-stat" data-dm-stat="${key}"><span class="dm-stat-n">${n}</span><span class="dm-stat-l">${icon}${label}</span></div>`;
  return (
    card('total', c.total, 'Total Tests') +
    card('passed', c.passed, 'Passed', svg.passed) +
    card('failed', c.failed, 'Failed', svg.failed) +
    card('skipped', c.skipped, 'Skipped', svg.skipped) +
    card('notrun', c.notRun, 'Not Run') +
    card('pct', `${c.pct}%`, 'Pass Percentage')
  );
}

/** The pie of Test Results Summary as a conic gradient (Passed green, Not Run grey), and its legend. */
export function pieHtml(rows) {
  const c = counts(rows);
  const p = c.total ? (c.passed / c.total) * 360 : 0;
  const bg = p ? `conic-gradient(from 90deg, #85d496 0 ${p}deg, #8a93a3 ${p}deg 360deg)` : '#8a93a3';
  const legend = [c.passed ? '<span class="dm-leg dm-leg-pass">Passed</span>' : '', c.notRun ? '<span class="dm-leg dm-leg-not">Not Run</span>' : ''].join('');
  return `<div class="dm-pie" style="background:${bg}"></div><div class="dm-legend">${legend}</div>`;
}

/** Total by run type: the runs by an AI agent count as Autonomous (09h: the magenta bar). */
export function barsHtml(rows) {
  const auto = rows.filter((r) => r.outcome).length;
  const max = 4;
  const w = (n) => `${Math.min(100, (n / max) * 100)}%`;
  const row = (label, n) => `<div class="dm-bar-row"><span class="dm-bar-l">${label}</span><span class="dm-bar-track"><span class="dm-bar" style="width:${w(n)}"></span></span></div>`;
  const ticks = [0, 1, 2, 3, 4].map((t) => `<span>${t}</span>`).join('');
  return `<div class="dm-bars">${row('Autonomous', auto)}${row('Manual', 0)}${row('Automated', 0)}<div class="dm-bar-ticks">${ticks}</div></div>`;
}

/** One test case row. */
export function rowHtml(r, { selected = false } = {}) {
  const outcome = r.outcome ? `${r.outcome === 'Passed' ? svg.passed : svg.failed}<span>${esc(r.outcome)}</span>` : '';
  const link = r.link ? `<span class="dm-linked">${esc(r.link)}</span>` : '';
  return (
    `<tr data-dm-row="${r.id}"${selected ? ' aria-selected="true" class="is-sel"' : ''}>` +
    `<td class="dm-c-id">${r.id}</td>` +
    `<td class="dm-c-name"><span class="dm-name">${esc(r.name)}</span>${link}</td>` +
    `<td class="dm-c-state">${esc(r.state)}</td>` +
    `<td class="dm-c-out"><span class="dm-out">${outcome}</span></td>` +
    `<td class="dm-c-env">${esc(r.env ?? '')}</td>` +
    `</tr>`
  );
}

/** One run in the live run dock. stage: 'wait' | 'run' | 'done'. */
export function runHtml(run) {
  const { id, name, env, stage, runner = 'runner-01' } = run;
  const status =
    stage === 'done'
      ? `<p class="dm-run-st"><strong>Verdict: PASSED</strong> <span class="dm-run-soft">Ran on ${runner}</span></p>`
      : stage === 'run'
        ? `<p class="dm-run-st">Running on ${runner} <span class="dm-run-soft">updated 1s ago</span></p>`
        : `<p class="dm-run-st">Waiting for the runner… <span class="dm-run-soft">queued</span></p>`;
  const btn = stage === 'done' ? `<button type="button" class="dm-btn dm-btn-primary dm-run-btn" data-dm-dismiss="${id}">Dismiss</button>` : '';
  return (
    `<li class="dm-run is-${stage}" data-dm-run="${id}">` +
    `<div class="dm-run-h"><p class="dm-run-t">${id} · ${esc(name)}</p>${btn}</div>` +
    `<p class="dm-run-soft">Env: ${esc(env)}</p>${status}` +
    (stage === 'wait' ? `<button type="button" class="dm-btn dm-btn-primary dm-run-btn dm-run-cancel" tabindex="-1" aria-disabled="true">Cancel</button>` : '') +
    `</li>`
  );
}

/** The exported project's files, as a tree (src/data/demo.mjs projectTree). */
export function treeHtml(entries) {
  return entries
    .map(([name, kind, depth, note]) => {
      const icon = kind === 'dir' ? svg.folder : /\.ts$/.test(name) ? svg.ts : svg.file;
      return `<li class="dm-tree-i" style="--d:${depth}">${icon}<span class="dm-tree-n">${esc(name)}</span>${note ? `<span class="dm-tree-note">${esc(note)}</span>` : ''}</li>`;
    })
    .join('');
}
