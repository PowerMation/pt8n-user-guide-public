// Recorded conversations as text (T17, S16): a blockquote of the guide or an example that starts with
// "**Recorded session**" is shown as the real chat it was recorded in, on the rendered page.
//
// The Markdown stays plain and reads well anywhere (GitHub, the PDF/HTML build, the page's Markdown copy, llms.txt):
//
//   > **Recorded session** · 18 Dec 2026
//   >
//   > **You** · 12:29:13 PM
//   >
//   > Two changes: leave test 3 out, …
//   >
//   > **Alicia** · 12:29:16 PM
//   >
//   > #### Draft updates
//   >
//   > - **Test (-3)** removed; …
//
// - A speaker line is a paragraph of its own: **You**, **Alicia** or **Agent**, then " · " and the time the chat
//   showed. "· progress" after the time marks one of Alicia's dotted progress rows ("📚 Reading knowledge...").
// - A supervised session is written as the session screen shows it: "**Turn 1** · Turn completed", then
//   "**You:** …" and "**Agent:** …" paragraphs.
// - Blocks left out of a long message go in <details><summary>…</summary> … </details>, where they were: the page
//   shows "…" there, and the reader can open it.
// - A part the recording never captured is one plain line in italics that starts with "Not captured".
// - Headings inside a message are written ####, so they never enter a table of contents.
//
// The blocks are styled by src/styles/conversation.css on top of the landing's copy of the product's chat
// (src/components/landing/alicia-chat.css). Their words are checked against src/data/conversations/ by
// scripts/check-captures.mjs.

const LABEL = /^<p><strong>Recorded session<\/strong>\s*(?:·\s*)?([^<]*)<\/p>$/;
const SPEAKER = /^<p><strong>(You|Alicia|Agent)<\/strong>\s*·\s*([^<·]+?)(?:\s*·\s*(progress))?<\/p>$/;
const TURN = /^<p><strong>Turn (\d+)<\/strong>\s*(?:·\s*)?([^<]*)<\/p>$/;
const ROW = /^<p><strong>(You|Agent):<\/strong>\s*([\s\S]*)<\/p>$/;
const GAP = /^<p><em>(Not captured[\s\S]*?)<\/em><\/p>$/;

const QUOTE = /<blockquote>\s*(<p><strong>Recorded session<\/strong>[\s\S]*?)<\/blockquote>/g;

/** Splits a run of HTML into its top-level elements (the Markdown renderer writes one per line or more). */
export function topLevel(html) {
  const out = [];
  const re = /<(\/?)([a-z][a-z0-9-]*)\b[^>]*?(\/?)>/gi;
  const VOID = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'source', 'col', 'wbr']);
  let depth = 0;
  let start = -1;
  let m;
  while ((m = re.exec(html))) {
    const [tag, close, name, self] = m;
    const isVoid = VOID.has(name.toLowerCase()) || self === '/';
    if (!close) {
      if (depth === 0) start = m.index;
      if (isVoid) {
        if (depth === 0) out.push(html.slice(start, m.index + tag.length));
        continue;
      }
      depth++;
    } else {
      depth--;
      if (depth === 0 && start >= 0) {
        out.push(html.slice(start, m.index + tag.length));
        start = -1;
      }
    }
  }
  return out.map((s) => s.trim()).filter(Boolean);
}

/** The Markdown renderer's HTML of a message, in the product chat's classes. */
function productMarkup(html) {
  return (
    html
      // Starlight's heading wrapper and anchor link → the chat's heading (a paragraph: no page outline, no id)
      .replace(/<div class="sl-heading-wrapper[^"]*">\s*<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>\s*<a class="sl-anchor-link"[\s\S]*?<\/a>\s*<\/div>/g, '<p class="ac-h">$1</p>')
      .replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/g, '<p class="ac-h">$1</p>')
      // links in a recorded message were plain text in the chat
      .replace(/<a\b[^>]*>([\s\S]*?)<\/a>/g, '$1')
      .replace(/<p>/g, '<p class="ac-p">')
      .replace(/<ul>/g, '<ul class="pt-convo-ul">')
      .replace(/<ol>/g, '<ol class="pt-convo-ol">')
      .replace(/<table>/g, '<table class="ac-table">')
      .replace(/<code>/g, '<code class="ac-code">')
      .replace(/<hr\s*\/?>/g, '<hr class="ac-hr">')
  );
}

/** "…" where blocks were left out; they open in place. */
function more(block) {
  const m = block.match(/^<details>\s*<summary>[\s\S]*?<\/summary>([\s\S]*)<\/details>$/);
  if (!m) return null;
  const inner = topLevel(m[1]).map(gapOr).join('');
  return (
    `<details class="pt-convo-more"><summary><span class="pt-convo-ell" aria-hidden="true">…</span>` +
    `<span class="pt-convo-more-t">Show the part left out</span></summary>${productMarkup(inner)}</details>`
  );
}

function gapOr(block) {
  const g = block.match(GAP);
  return g ? `<p class="pt-convo-gap">${g[1]}</p>` : block;
}

function body(blocks) {
  return blocks.map((b) => more(b) ?? productMarkup(gapOr(b))).join('');
}

const WHO = { You: 'You', Alicia: 'Alicia', Agent: 'Agent' };

/** One conversation blockquote → the block. */
function conversation(inner) {
  const blocks = topLevel(inner);
  const label = blocks.shift().match(LABEL)?.[1]?.trim() ?? '';
  const isSession = blocks.some((b) => TURN.test(b));
  let html = '';
  if (isSession) {
    let turn = null;
    const flush = () => {
      if (turn) html += `<div class="pt-turn">${turn}</div>`;
      turn = null;
    };
    for (const b of blocks) {
      const t = b.match(TURN);
      if (t) {
        flush();
        turn = `<p class="pt-turn-h"><strong>Turn ${t[1]}</strong>${t[2] ? ` <span>${t[2].trim()}</span>` : ''}</p>`;
        continue;
      }
      const r = b.match(ROW);
      const text = r?.[2].trim().replace(/<a\b[^>]*>([\s\S]*?)<\/a>/g, '$1');
      const piece = r ? `<p class="pt-turn-row" data-who="${r[1]}"><strong>${r[1]}:</strong> ${text}</p>` : more(b) ?? gapOr(b);
      turn = (turn ?? '') + piece;
    }
    flush();
  } else {
    let msg = null;
    const flush = () => {
      if (!msg) return;
      const kind = msg.progress ? 'tool' : msg.who === 'You' ? 'user' : 'alicia';
      html +=
        `<div class="ac-msg ac-msg--${kind}" data-who="${msg.who}" data-time="${msg.time}"${msg.progress ? ' data-progress' : ''}>` +
        `<div class="ac-body">${body(msg.blocks)}</div>` +
        `<div class="ac-who">${msg.time} - ${WHO[msg.who]}</div></div>`;
      msg = null;
    };
    for (const b of blocks) {
      const s = b.match(SPEAKER);
      if (s) {
        flush();
        msg = { who: s[1], time: s[2].trim(), progress: Boolean(s[3]), blocks: [] };
      } else if (msg) msg.blocks.push(b);
      else html += gapOr(b);
    }
    flush();
  }
  const caption = `Recorded session${label ? ` · ${label}` : ''}`;
  return (
    `<figure class="pt-convo not-content${isSession ? ' pt-convo--session' : ''}" data-pt-convo>` +
    `<figcaption class="pt-convo-label">${caption}</figcaption>` +
    `<div class="ac"><div class="ac-win pt-convo-win"><div class="ac-hist pt-convo-hist">${html}</div></div></div>` +
    `</figure>`
  );
}

/** @param {string} html a page's rendered Markdown */
export function renderConversations(html) {
  return html.replace(QUOTE, (all, inner) => conversation(inner));
}
