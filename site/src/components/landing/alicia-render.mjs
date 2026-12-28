// HTML for the landing's Alicia chat messages, shared by the server render (no-JS conversation) and the script that
// writes the scripted answers. The markup mirrors the product's chat (AliciaAssistant.tsx + AliciaMarkdownOptions):
// message cards, the user bubble, the dotted status rows, "✨ Thinking..." and the markdown blocks. Classes are
// prefixed ac- and styled only by alicia-chat.css.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** **bold**, *italic*, `code` (the subset the scripted answers use). */
export function inline(md) {
  const parts = String(md).split(/(`[^`]+`)/);
  return parts
    .map((part) => {
      if (/^`[^`]+`$/.test(part)) return `<code class="ac-code">${esc(part.slice(1, -1))}</code>`;
      return esc(part)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>');
    })
    .join('');
}

const item = (it) => (Array.isArray(it) ? it.map(inline).join('<br>') : inline(it));

/** One markdown block of an Alicia message. */
export function block(b) {
  if (b.h) return `<h2 class="ac-h">${inline(b.h)}</h2>`;
  if (b.p) return `<p class="ac-p">${inline(b.p)}</p>`;
  if (b.ol || b.ul) {
    const ordered = Boolean(b.ol);
    const lis = (b.ol ?? b.ul)
      .map((it, i) => `<li class="ac-li"><span class="ac-mark" data-ac-keep>${ordered ? `${i + 1}.` : '•'}</span><span class="ac-lt">${item(it)}</span></li>`)
      .join('');
    return ordered ? `<ol class="ac-list">${lis}</ol>` : `<ul class="ac-list">${lis}</ul>`;
  }
  if (b.table) {
    const [head, ...rows] = b.table;
    return (
      `<table class="ac-table"><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead>` +
      `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
    );
  }
  if (b.pre) return `<pre class="ac-pre"><code>${esc(b.pre)}</code></pre>`;
  if (b.hr) return `<hr class="ac-hr">`;
  if (b.link)
    return (
      `<p class="ac-p">👉 <span class="ac-link" aria-disabled="true" title="Sample data: there is no file to download">${esc(b.link)}</span>` +
      ` <span class="ac-inert">(sample: no file)</span></p>`
    );
  return '';
}

const who = (name) => `<div class="ac-who">${name}</div>`;

/** A message card. kind: 'user' | 'tool' | 'alicia'. For 'alicia', `content` is the block list. */
export function message(kind, content, { thinking = false } = {}) {
  if (kind === 'user') return `<div class="ac-msg ac-msg--user"><div class="ac-body"><span>${esc(content)}</span></div>${who('You')}</div>`;
  if (kind === 'tool') return `<div class="ac-msg ac-msg--tool" aria-hidden="true"><div class="ac-body"><span>${esc(content)}</span></div>${who('Alicia')}</div>`;
  const think = thinking ? `<div class="ac-think" aria-hidden="true">✨ Thinking...</div>` : '';
  const body = typeof content === 'string' ? `<span>${esc(content)}</span>` : content.map(block).join('');
  return `<div class="ac-msg ac-msg--alicia">${think}<div class="ac-body">${body}</div>${who('Alicia')}</div>`;
}

/** Every message of one turn, written in full (the server render and reduced motion). */
export function turnHtml(turn) {
  let first = true;
  return [
    message('user', turn.ask),
    ...turn.steps.map((s) => {
      if (s.tool) return message('tool', s.tool);
      // a finished answer shows no "Thinking..." header (it settles when the answer is written)
      const html = message('alicia', s.alicia, { thinking: false });
      first = false;
      return html;
    }),
  ].join('');
}
