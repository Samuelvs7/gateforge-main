/* GATEForge Study Notepad: local-first notes (IndexedDB) synced to Supabase per signed-in user.
   Loaded on demand by index.html (route #notes, #share/<token>, auth redirects, reminders). */
(function () {
'use strict';
const NP = window.NP = window.NP || {};
const VER = 1;
const DEF_CATS = ['C', 'DSA', 'DBMS', 'OS', 'CN', 'COA', 'TOC', 'Compiler Design', 'Maths', 'Aptitude', 'Others'];
const CAT_COL = { C: '#60a5fa', DSA: '#a78bfa', DBMS: '#34d399', OS: '#f472b6', CN: '#fb923c', COA: '#facc15', TOC: '#22d3ee', 'Compiler Design': '#f87171', Maths: '#c084fc', Aptitude: '#4ade80', Others: '#94a3b8' };
const KINDS = [['topic', 'Topic notes'], ['pyq', 'PYQ notes'], ['formula', 'Formulas'], ['revision', 'Short revision'], ['general', 'General']];
const LANGS = ['c', 'cpp', 'java', 'python', 'sql', 'javascript', 'bash', 'plaintext'];
const SYMS = '∀ ∃ ∄ ∈ ∉ ⊆ ⊂ ⊇ ⊃ ∪ ∩ ∅ ¬ ∧ ∨ ⊕ → ↔ ⇒ ⇔ ≡ ≤ ≥ ≠ ≈ ∝ ∞ Σ Π √ ∫ ∂ ∇ α β γ δ ε θ λ μ π σ φ ω Δ Θ Ω ⌈ ⌉ ⌊ ⌋ ℕ ℤ ℚ ℝ ℂ × ÷ ± ° ⊤ ⊥ ⊢ ⊨ ε ← ↑ ↓ ∘'.split(' ');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nowIso = () => new Date().toISOString();
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = crypto.getRandomValues(new Uint8Array(1))[0] & 15; return (c === 'x' ? r : (r & 3) | 8).toString(16); }));
const toast = t => (window.toast ? window.toast(t) : console.log(t));
const IC = {
  plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', pin: '<path d="M9 4h6l-1 6 4 3v2H6v-2l4-3z"/><path d="M12 15v6"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  arch: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11h14V8M10 12h4"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>',
  fx: '<path d="M8 20c2 0 2-3 3-8s1-8 4-8M7 10h7"/><path d="m15 14 5 6M20 14l-5 6"/>', rev: '<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/>', book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
  q: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>', bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>', more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 11 7.6-4M8.2 13l7.6 4"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', back: '<path d="M15 5l-7 7 7 7"/>', moon: '<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>', tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
  key: '<rect x="3" y="7" width="18" height="11" rx="2"/><path d="M7 11h.01M11 11h.01M15 11h.01M8 15h8"/>', imp: '<path d="M12 4v10M12 19h.01"/>', copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5h10"/>',
  dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', up: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>', print: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3"/><rect x="7" y="14" width="10" height="7"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;

/* ---------------- IndexedDB ---------------- */
let dbp = null;
function idb() {
  if (dbp) return dbp;
  dbp = new Promise((ok, bad) => {
    const r = indexedDB.open('gateforge_notes', VER);
    r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('notes')) d.createObjectStore('notes', { keyPath: 'id' }); if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta'); };
    r.onsuccess = () => ok(r.result); r.onerror = () => bad(r.error);
  });
  return dbp;
}
const tx = async (store, mode, fn) => { const d = await idb(); return new Promise((ok, bad) => { const t = d.transaction(store, mode); const s = t.objectStore(store); const out = fn(s); t.oncomplete = () => ok(out && out.result !== undefined ? out.result : out); t.onerror = () => bad(t.error); t.onabort = () => bad(t.error); }); };
const idbAll = () => tx('notes', 'readonly', s => s.getAll());
const idbPut = n => tx('notes', 'readwrite', s => s.put(n));
const idbDel = id => tx('notes', 'readwrite', s => s.delete(id));
const metaGet = k => tx('meta', 'readonly', s => s.get(k));
const metaSet = (k, v) => tx('meta', 'readwrite', s => s.put(v, k));

/* ---------------- sanitizer ---------------- */
const OK_TAGS = new Set('P BR B STRONG I EM U S STRIKE DEL MARK SUB SUP SPAN DIV H1 H2 H3 H4 UL OL LI BLOCKQUOTE PRE CODE A IMG TABLE THEAD TBODY TR TH TD HR FONT'.split(' '));
const OK_CLASS = /^(np-code|np-check|np-math|blk)$/;
const OK_STYLE = { color: /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]+)$/i, 'background-color': /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]+)$/i, 'font-size': /^(x{0,2}-?(small|large)|medium|smaller|larger|\d{1,2}(\.\d)?(px|em|rem|pt|%))$/i, 'text-align': /^(left|right|center|justify)$/i, 'font-weight': /^(bold|normal|[1-9]00)$/i, 'font-style': /^(italic|normal)$/i, 'text-decoration': /^(underline|line-through|none)( (underline|line-through))?$/i };
const safeUrl = (u, img) => { u = String(u || '').trim(); if (/^https?:\/\//i.test(u)) return u; if (!img && /^mailto:/i.test(u)) return u; if (img && /^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=]+$/i.test(u)) return u; if (!img && /^#/.test(u)) return u; return ''; };
function clean(node) {
  for (const ch of [...node.childNodes]) {
    if (ch.nodeType === 3) continue;
    if (ch.nodeType !== 1) { ch.remove(); continue; }
    const tag = ch.tagName;
    if (!OK_TAGS.has(tag)) {
      if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|svg|SVG|MATH|TEMPLATE|NOSCRIPT|TITLE|META|LINK|BUTTON|INPUT|SELECT|TEXTAREA|FORM)$/.test(tag)) { ch.remove(); continue; }
      clean(ch); ch.replaceWith(...ch.childNodes); continue;
    }
    const keep = {};
    const cls = (ch.getAttribute('class') || '').split(/\s+/).filter(c => OK_CLASS.test(c));
    if (cls.length) keep.class = cls.join(' ');
    const st = ch.getAttribute('style'); if (st) { const out = []; for (const part of st.split(';')) { const i = part.indexOf(':'); if (i < 0) continue; const k = part.slice(0, i).trim().toLowerCase(), v = part.slice(i + 1).trim(); if (OK_STYLE[k] && OK_STYLE[k].test(v)) out.push(k + ':' + v); } if (out.length) keep.style = out.join(';'); }
    if (tag === 'A') { const h = safeUrl(ch.getAttribute('href')); if (h) keep.href = h; }
    if (tag === 'IMG') { const s = safeUrl(ch.getAttribute('src'), true); if (!s) { ch.remove(); continue; } keep.src = s; const a = ch.getAttribute('alt'); if (a) keep.alt = a.slice(0, 200); for (const k of ['width', 'height']) { const v = ch.getAttribute(k); if (/^\d{1,4}$/.test(v || '')) keep[k] = v; } }
    if ((tag === 'TD' || tag === 'TH')) for (const k of ['colspan', 'rowspan']) { const v = ch.getAttribute(k); if (/^\d{1,2}$/.test(v || '')) keep[k] = v; }
    if (tag === 'PRE') { const l = ch.getAttribute('data-lang') || ''; if (LANGS.includes(l)) keep['data-lang'] = l; }
    if (tag === 'LI') { const c = ch.getAttribute('data-checked'); if (c === 'true' || c === 'false') keep['data-checked'] = c; }
    if (tag === 'FONT') { const s = ch.getAttribute('size'); if (/^[1-7]$/.test(s || '')) keep.size = s; const c = ch.getAttribute('color'); if (c && OK_STYLE.color.test(c)) keep.color = c; }
    if (tag === 'SPAN' && cls.includes('np-math')) { const t = (ch.getAttribute('data-tex') || '').slice(0, 2000); keep['data-tex'] = t; for (const a of [...ch.attributes]) ch.removeAttribute(a.name); for (const [k, v] of Object.entries(keep)) ch.setAttribute(k, v); ch.textContent = ''; continue; }
    for (const a of [...ch.attributes]) ch.removeAttribute(a.name);
    for (const [k, v] of Object.entries(keep)) ch.setAttribute(k, v);
    if (tag === 'A') { ch.setAttribute('target', '_blank'); ch.setAttribute('rel', 'noopener noreferrer nofollow'); }
    if (tag === 'PRE' && ch.classList.contains('np-code')) { const txt = ch.textContent; ch.textContent = ''; const c = document.createElement('code'); c.textContent = txt; ch.appendChild(c); continue; }
    clean(ch);
  }
  return node;
}
function tidy(b) {
  for (const sp of [...b.querySelectorAll('span[style]')]) { const st = sp.getAttribute('style').replace(/font-weight:\s*(normal|400);?/gi, '').replace(/font-style:\s*normal;?/gi, '').trim(); if (st) sp.setAttribute('style', st); else if (!sp.className) sp.replaceWith(...sp.childNodes); }
  for (const p of [...b.querySelectorAll('p')]) { if (!p.querySelector(':scope > ul, :scope > ol, :scope > table, :scope > pre, :scope > h1, :scope > h2, :scope > h3, :scope > blockquote, :scope > hr, :scope > p')) continue; const par = p.parentNode; let run = null; for (const n of [...p.childNodes]) { if (n.nodeType === 1 && /^(UL|OL|TABLE|PRE|H1|H2|H3|BLOCKQUOTE|HR|P)$/.test(n.tagName)) { run = null; par.insertBefore(n, p); } else { if (n.nodeType === 3 && !n.textContent.trim() && !run) continue; if (!run) { run = document.createElement('p'); par.insertBefore(run, p); } run.appendChild(n); } } p.remove(); }
  return b;
}
function sanitize(html) { const d = new DOMParser().parseFromString('<body>' + String(html || ''), 'text/html'); return tidy(clean(d.body)).innerHTML; }

/* render helpers for math + code (used in editor, shared view and export) */
function renderMathIn(root) { for (const m of $$('.np-math', root)) { const tex = m.getAttribute('data-tex') || ''; m.setAttribute('contenteditable', 'false'); try { m.innerHTML = window.katex ? window.katex.renderToString(tex, { throwOnError: false, displayMode: m.classList.contains('blk') }) : esc('$' + tex + '$'); } catch (e) { m.textContent = '$' + tex + '$'; } } }
function highlightIn(root, skip) { if (!window.hljs) return; for (const p of $$('pre.np-code', root)) { if (skip && p.contains(skip)) continue; const code = p.querySelector('code') || p; const lang = p.getAttribute('data-lang') || 'plaintext'; const txt = code.textContent; if (code.dataset.hl === txt) continue; try { code.innerHTML = window.hljs.highlight(txt, { language: window.hljs.getLanguage(lang) ? lang : 'plaintext', ignoreIllegals: true }).value; code.dataset.hl = txt; } catch (e) {} } }
function serialize(root) { const c = root.cloneNode(true); for (const m of $$('.np-math', c)) { m.textContent = ''; m.removeAttribute('contenteditable'); } for (const p of $$('pre.np-code', c)) { const t = p.textContent; p.innerHTML = ''; const k = document.createElement('code'); k.textContent = t; p.appendChild(k); } return sanitize(c.innerHTML); }

/* ---------------- Markdown ---------------- */
function mdInline(s) {
  const math = []; s = s.replace(/\$\$([^$]+)\$\$|\$([^$\n]+)\$/g, (m, a, b) => { math.push([a ?? b, a != null]); return '\u0000M' + (math.length - 1) + '\u0000'; });
  const codes = []; s = s.replace(/`([^`]+)`/g, (m, a) => { codes.push(a); return '\u0000C' + (codes.length - 1) + '\u0000'; });
  s = esc(s);
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, a, u) => { const x = safeUrl(u.replace(/&amp;/g, '&'), true); return x ? `<img alt="${a}" src="${esc(x)}">` : ''; })
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, u) => { const x = safeUrl(u.replace(/&amp;/g, '&')); return x ? `<a href="${esc(x)}">${a}</a>` : a; })
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/__([^_]+)__/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>').replace(/~~([^~]+)~~/g, '<s>$1</s>').replace(/==([^=]+)==/g, '<mark>$1</mark>');
  s = s.replace(/\u0000C(\d+)\u0000/g, (m, i) => `<code>${esc(codes[i])}</code>`).replace(/\u0000M(\d+)\u0000/g, (m, i) => `<span class="np-math${math[i][1] ? ' blk' : ''}" data-tex="${esc(math[i][0].trim())}"></span>`);
  return s;
}
function mdToHtml(md) {
  const L = String(md || '').replace(/\r\n?/g, '\n').split('\n'); let h = '', i = 0;
  while (i < L.length) {
    let l = L[i];
    const f = /^```\s*([\w+#-]*)/.exec(l);
    if (f) { const buf = []; i++; while (i < L.length && !/^```/.test(L[i])) buf.push(L[i++]); i++; let lang = (f[1] || 'plaintext').toLowerCase(); if (lang === 'c++') lang = 'cpp'; if (lang === 'js') lang = 'javascript'; if (lang === 'py') lang = 'python'; if (!LANGS.includes(lang)) lang = 'plaintext'; h += `<pre class="np-code" data-lang="${lang}"><code>${esc(buf.join('\n'))}</code></pre>`; continue; }
    if (/^\$\$\s*$/.test(l)) { const buf = []; i++; while (i < L.length && !/^\$\$\s*$/.test(L[i])) buf.push(L[i++]); i++; h += `<span class="np-math blk" data-tex="${esc(buf.join(' '))}"></span>`; continue; }
    let m;
    if ((m = /^(#{1,6})\s+(.*)/.exec(l))) { const n = Math.min(3, m[1].length); h += `<h${n}>${mdInline(m[2])}</h${n}>`; i++; continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { h += '<hr>'; i++; continue; }
    if (/^\s*\|.*\|\s*$/.test(l) && i + 1 < L.length && /^\s*\|?\s*:?-{2,}/.test(L[i + 1])) {
      const row = x => x.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const head = row(l); i += 2; let t = '<table><thead><tr>' + head.map(c => `<th>${mdInline(c)}</th>`).join('') + '</tr></thead><tbody>';
      while (i < L.length && /^\s*\|.*\|\s*$/.test(L[i])) { t += '<tr>' + row(L[i]).map(c => `<td>${mdInline(c)}</td>`).join('') + '</tr>'; i++; }
      h += t + '</tbody></table>'; continue;
    }
    if (/^>\s?/.test(l)) { const buf = []; while (i < L.length && /^>\s?/.test(L[i])) buf.push(L[i++].replace(/^>\s?/, '')); h += `<blockquote>${buf.map(mdInline).join('<br>')}</blockquote>`; continue; }
    if (/^\s*[-*+]\s+\[[ xX]\]\s+/.test(l)) { h += '<ul class="np-check">'; while (i < L.length && (m = /^\s*[-*+]\s+\[([ xX])\]\s+(.*)/.exec(L[i]))) { h += `<li data-checked="${m[1] !== ' '}">${mdInline(m[2])}</li>`; i++; } h += '</ul>'; continue; }
    if (/^\s*[-*+]\s+/.test(l)) { h += '<ul>'; while (i < L.length && (m = /^\s*[-*+]\s+(.*)/.exec(L[i])) && !/^\s*[-*+]\s+\[[ xX]\]/.test(L[i])) { h += `<li>${mdInline(m[1])}</li>`; i++; } h += '</ul>'; continue; }
    if (/^\s*\d+[.)]\s+/.test(l)) { h += '<ol>'; while (i < L.length && (m = /^\s*\d+[.)]\s+(.*)/.exec(L[i]))) { h += `<li>${mdInline(m[1])}</li>`; i++; } h += '</ol>'; continue; }
    if (!l.trim()) { i++; continue; }
    const buf = []; while (i < L.length && L[i].trim() && !/^(#{1,6}\s|```|>|\s*[-*+]\s|\s*\d+[.)]\s|\$\$\s*$)/.test(L[i]) && !/^\s*\|.*\|\s*$/.test(L[i])) buf.push(L[i++]);
    if (!buf.length) { buf.push(L[i++]); }
    h += `<p>${buf.map(mdInline).join('<br>')}</p>`;
  }
  return sanitize(h);
}
function htmlToMd(html) {
  const d = new DOMParser().parseFromString('<body>' + html, 'text/html').body;
  const inl = n => [...n.childNodes].map(c => {
    if (c.nodeType === 3) return c.textContent.replace(/([*_`~])/g, '\\$1');
    if (c.nodeType !== 1) return '';
    const t = c.tagName, inner = () => inl(c);
    if (c.classList.contains('np-math')) { const x = c.getAttribute('data-tex') || ''; return c.classList.contains('blk') ? `\n$$\n${x}\n$$\n` : `$${x}$`; }
    if (t === 'B' || t === 'STRONG') return `**${inner()}**`; if (t === 'I' || t === 'EM') return `*${inner()}*`; if (t === 'S' || t === 'DEL' || t === 'STRIKE') return `~~${inner()}~~`; if (t === 'MARK') return `==${inner()}==`;
    if (t === 'CODE') return '`' + c.textContent + '`'; if (t === 'BR') return '\n'; if (t === 'A') return `[${inner()}](${c.getAttribute('href') || ''})`; if (t === 'IMG') return `![${c.getAttribute('alt') || ''}](${c.getAttribute('src') || ''})`;
    return inner();
  }).join('');
  const blk = (n, depth = 0) => [...n.childNodes].map(c => {
    if (c.nodeType === 3) return c.textContent.trim() ? c.textContent : '';
    if (c.nodeType !== 1) return '';
    const t = c.tagName;
    if (/^H[1-4]$/.test(t)) return '#'.repeat(+t[1]) + ' ' + inl(c) + '\n\n';
    if (t === 'P' || t === 'DIV') return inl(c).trim() + '\n\n';
    if (t === 'BLOCKQUOTE') return inl(c).split('\n').map(x => '> ' + x).join('\n') + '\n\n';
    if (t === 'PRE') return '```' + (c.getAttribute('data-lang') || '') + '\n' + c.textContent + '\n```\n\n';
    if (t === 'HR') return '---\n\n';
    if (t === 'UL' || t === 'OL') { const chk = c.classList.contains('np-check'); return [...c.children].map((li, k) => '  '.repeat(depth) + (chk ? `- [${li.getAttribute('data-checked') === 'true' ? 'x' : ' '}] ` : t === 'OL' ? `${k + 1}. ` : '- ') + inl(li).trim()).join('\n') + '\n\n'; }
    if (t === 'TABLE') { const rows = [...c.querySelectorAll('tr')].map(r => [...r.children].map(x => inl(x).replace(/\|/g, '\\|').replace(/\n/g, ' ').trim())); if (!rows.length) return ''; const w = Math.max(...rows.map(r => r.length)); const line = r => '| ' + Array.from({ length: w }, (_, k) => r[k] || '').join(' | ') + ' |'; return [line(rows[0]), '|' + ' --- |'.repeat(w), ...rows.slice(1).map(line)].join('\n') + '\n\n'; }
    if (c.classList.contains('np-math')) return inl(n === c ? c : { childNodes: [c] }) + '\n\n';
    return inl(c) + '\n\n';
  }).join('');
  return blk(d).replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

/* ---------------- state ---------------- */
const st = { notes: new Map(), sel: null, view: 'all', q: '', sort: 'updated', limit: 40, user: null, sync: 'local', syncMsg: '', prefs: null, loaded: false, root: null, pane: 'list', fs: false, meta: (() => { try { return localStorage.np_meta === '1'; } catch (e) { return false; } })() };
const DEF_PREFS = { cats: [], font: 'sans', size: 16, daily: { on: false, time: '20:00' }, t: 0 };
const owner = () => (st.user ? st.user.id : '');
const visible = () => [...st.notes.values()].filter(n => (n.owner || '') === owner());
const cats = () => [...DEF_CATS, ...((st.prefs && st.prefs.cats) || []).filter(c => !DEF_CATS.includes(c))];
async function loadLocal() {
  if (st.loaded) return; const all = await idbAll(); for (const n of all) st.notes.set(n.id, n);
  st.prefs = Object.assign({}, DEF_PREFS, (await metaGet('prefs')) || {});
  // emergency backup written synchronously on unload (IndexedDB is async)
  try { const e = JSON.parse(localStorage.getItem('np_emerg') || 'null'); if (e && e.id) { const n = st.notes.get(e.id); if (n && e.updated_at > n.updated_at) { Object.assign(n, { title: e.title, content_html: sanitize(e.content_html), content_text: e.content_text, updated_at: e.updated_at, _dirty: 1 }); await idbPut(n); } localStorage.removeItem('np_emerg'); } } catch (e) {}
  // purge trash older than 30 days
  const cut = Date.now() - 30 * 864e5; for (const n of [...st.notes.values()]) if (n.deleted_at && Date.parse(n.deleted_at) < cut) await hardDelete(n, true);
  st.loaded = true;
}
const savePrefs = async () => { st.prefs.t = Date.now(); await metaSet('prefs', st.prefs); pushPrefs(); };
function blank(extra) { const t = nowIso(); return Object.assign({ id: uuid(), owner: owner(), title: '', content_html: '', content_text: '', category: 'Others', tags: [], kind: 'topic', subject: '', topic: '', gate_refs: [], pinned: false, archived: false, important: false, last_minute: false, reminder_at: null, revise_on: null, deleted_at: null, share_token: null, created_at: t, updated_at: t, _dirty: 1 }, extra || {}); }
async function put(n, touch = true) { if (touch) n.updated_at = nowIso(); n._dirty = 1; st.notes.set(n.id, n); await idbPut(n); scheduleSync(); }

/* ---------------- Supabase / auth / sync ---------------- */
let sb = null, sbp = null;
const loadScript = src => new Promise((ok, bad) => { if ([...document.scripts].some(s => s.src.endsWith(src))) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => bad(new Error('load ' + src)); document.head.appendChild(s); });
function client() {
  if (sbp) return sbp;
  sbp = (async () => {
    let cfg = null; try { cfg = JSON.parse(localStorage.getItem('np_cfg') || 'null'); } catch (e) {}
    if (!cfg) { const r = await fetch('/api/public-config'); if (!r.ok) throw new Error('config'); cfg = await r.json(); localStorage.setItem('np_cfg', JSON.stringify(cfg)); }
    await loadScript('/vendor/supabase.js');
    sb = window.GFAuth ? await window.GFAuth.client() : window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'gf-notes-auth' } });
    if (window.GFAcctBoot) window.GFAcctBoot(true);
    sb.auth.onAuthStateChange((ev, session) => {
      if (ev === 'PASSWORD_RECOVERY') setTimeout(newPasswordDialog, 50);
      const u = session ? session.user : null; if ((u && u.id) !== (st.user && st.user.id)) { onUser(u); }
    });
    const { data } = await sb.auth.getSession(); await onUser(data.session ? data.session.user : null);
    return sb;
  })().catch(e => { sbp = null; throw e; });
  return sbp;
}
async function onUser(u) {
  const prev = st.user; st.user = u ? { id: u.id, email: u.email } : null;
  if (u) {
    // notes written while signed out become this account's notes
    for (const n of st.notes.values()) if (!n.owner) { n.owner = u.id; n._dirty = 1; await idbPut(n); }
    st.sync = 'syncing'; paintAcct(); await syncNow(true);
  } else { st.sync = 'local'; if (prev) { for (const n of [...st.notes.values()]) if (n.owner === prev.id) { st.notes.delete(n.id); await idbDel(n.id); } await metaSet('pull_' + prev.id, null); } }
  if (st.sel && !st.notes.has(st.sel)) st.sel = null;
  if (st.root) paint();
}
let syncT = null, syncing = null, backoff = 0;
function scheduleSync(ms = 2500) { if (!st.user) { setStatus(); return; } clearTimeout(syncT); syncT = setTimeout(() => syncNow(), ms); setStatus(); }
const COLS = ['id', 'title', 'content_html', 'content_text', 'category', 'tags', 'kind', 'subject', 'topic', 'gate_refs', 'pinned', 'archived', 'important', 'last_minute', 'reminder_at', 'revise_on', 'deleted_at', 'created_at', 'updated_at'];
async function syncNow(full) {
  if (!st.user || !sb) return; if (syncing) return syncing;
  if (!navigator.onLine) { st.sync = 'offline'; paintAcct(); setStatus(); return; }
  syncing = (async () => {
    st.sync = 'syncing'; paintAcct();
    try {
      const uid = st.user.id;
      // 1. hard deletes queued from the trash
      const purge = (await metaGet('purge_' + uid)) || [];
      if (purge.length) { const { error } = await sb.from('notes').delete().in('id', purge); if (error) throw error; await metaSet('purge_' + uid, []); }
      // 2. push local changes (client ids make the upsert idempotent: no duplicates on retry)
      const dirty = [...st.notes.values()].filter(n => n.owner === uid && n._dirty);
      for (let i = 0; i < dirty.length; i += 20) {
        const part = dirty.slice(i, i + 20); const snap = part.map(n => n.updated_at);
        const rows = part.map(n => { const r = {}; for (const k of COLS) r[k] = n[k]; r.user_id = uid; r.title = String(r.title || '').slice(0, 300); return r; });
        const { error } = await sb.from('notes').upsert(rows, { onConflict: 'id' }); if (error) throw error;
        for (let k = 0; k < part.length; k++) { const n = st.notes.get(part[k].id); if (n && n.updated_at === snap[k]) { n._dirty = 0; await idbPut(n); } }
      }
      // 3. pull what changed elsewhere since the last pull
      let since = full ? null : await metaGet('pull_' + uid); if (full) since = await metaGet('pull_' + uid);
      for (let guard = 0; guard < 50; guard++) {
        let q = sb.from('notes').select('*').order('server_updated_at', { ascending: true }).limit(200); if (since) q = q.gt('server_updated_at', since);
        const { data, error } = await q; if (error) throw error; if (!data.length) break;
        for (const r of data) merge(r, uid);
        since = data[data.length - 1].server_updated_at; await metaSet('pull_' + uid, since);
        if (data.length < 200) break;
      }
      await pullPrefs();
      st.sync = 'ok'; st.syncMsg = ''; backoff = 0;
    } catch (e) {
      console.warn('notes sync', e); st.sync = navigator.onLine ? 'error' : 'offline'; st.syncMsg = (e && e.message) || 'Sync failed';
      backoff = Math.min(60000, (backoff || 4000) * 2); clearTimeout(syncT); syncT = setTimeout(() => syncNow(), backoff);
    } finally { syncing = null; paintAcct(); setStatus(); if (st.root) { paintSide(); paintList(); } }
  })();
  return syncing;
}
function merge(r, uid) {
  const l = st.notes.get(r.id);
  const n = { id: r.id, owner: uid, title: r.title, content_html: sanitize(r.content_html), content_text: r.content_text, category: r.category, tags: r.tags || [], kind: r.kind, subject: r.subject, topic: r.topic, gate_refs: r.gate_refs || [], pinned: r.pinned, archived: r.archived, important: r.important, last_minute: r.last_minute, reminder_at: r.reminder_at, revise_on: r.revise_on, deleted_at: r.deleted_at, share_token: r.share_token, created_at: r.created_at, updated_at: r.updated_at, _dirty: 0 };
  if (l && l._dirty && Date.parse(l.updated_at) >= Date.parse(r.updated_at)) { l.share_token = r.share_token; return; } // our newer edit wins; it is pushed next
  st.notes.set(n.id, n); idbPut(n);
  if (st.sel === n.id && st.root) { const ed = $('.np-body', st.root); if (!ed || document.activeElement !== ed) paintEditor(); }
}
async function pushPrefs() { if (!st.user || !sb) return; try { await sb.from('user_data').upsert({ user_id: st.user.id, key: 'notes_prefs', j: JSON.stringify(st.prefs), t: st.prefs.t }, { onConflict: 'user_id,key' }); } catch (e) {} }
async function pullPrefs() { try { const { data } = await sb.from('user_data').select('j,t').eq('key', 'notes_prefs').maybeSingle(); if (data && data.t > (st.prefs.t || 0)) { st.prefs = Object.assign({}, DEF_PREFS, JSON.parse(data.j)); await metaSet('prefs', st.prefs); applyFont(); } else if (!data || data.t < st.prefs.t) pushPrefs(); } catch (e) {} }
window.addEventListener('online', () => scheduleSync(300));
window.addEventListener('offline', () => { if (st.user) { st.sync = 'offline'; paintAcct(); setStatus(); } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') NP.flush(); else if (st.user) scheduleSync(500); });
window.addEventListener('beforeunload', () => NP.flush(true));

/* ---------------- views / filters ---------------- */
const VIEWS = [['all', 'All notes', 'file'], ['pinned', 'Pinned', 'pin'], ['recent', 'Recently edited', 'clock'], ['important', 'Important', 'star'], ['lastminute', 'Last-minute revision', 'bolt'], ['reminders', 'Reminders & revisions', 'bell']];
const GATE_VIEWS = [['k:pyq', 'PYQ notes', 'q'], ['k:formula', 'Important formulas', 'fx'], ['k:revision', 'Short revision notes', 'rev'], ['k:topic', 'Topic-wise notes', 'book']];
const VTITLE = v => (VIEWS.concat(GATE_VIEWS, [['archived', 'Archived'], ['trash', 'Recently deleted']]).find(x => x[0] === v) || [, v.startsWith('cat:') ? v.slice(4) : v.startsWith('tag:') ? '#' + v.slice(4) : 'Notes'])[1];
function inView(n, v) {
  if (v === 'trash') return !!n.deleted_at; if (n.deleted_at) return false;
  if (v === 'archived') return n.archived; if (n.archived) return false;
  if (v === 'all') return true; if (v === 'pinned') return n.pinned; if (v === 'important') return n.important; if (v === 'lastminute') return n.last_minute;
  if (v === 'recent') return Date.now() - Date.parse(n.updated_at) < 14 * 864e5;
  if (v === 'reminders') return !!(n.reminder_at || n.revise_on);
  if (v.startsWith('k:')) return n.kind === v.slice(2); if (v.startsWith('cat:')) return n.category === v.slice(4); if (v.startsWith('tag:')) return (n.tags || []).includes(v.slice(4));
  return true;
}
function listNotes() {
  const q = st.q.trim().toLowerCase(); const terms = q ? q.split(/\s+/) : [];
  let arr = visible().filter(n => inView(n, st.view) && (!terms.length || terms.every(t => (n.title + ' ' + n.content_text + ' ' + n.topic + ' ' + (n.tags || []).join(' ') + ' ' + n.category + ' ' + (n.gate_refs || []).map(r => 'gate ' + r.y + ' q' + r.q).join(' ')).toLowerCase().includes(t))));
  const by = st.sort === 'title' ? (a, b) => (a.title || 'Untitled').localeCompare(b.title || 'Untitled') : st.sort === 'created' ? (a, b) => b.created_at.localeCompare(a.created_at) : (a, b) => b.updated_at.localeCompare(a.updated_at);
  if (st.view === 'reminders') arr.sort((a, b) => (a.reminder_at || a.revise_on || '9').localeCompare(b.reminder_at || b.revise_on || '9'));
  else if (st.view === 'recent') arr.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  else arr.sort((a, b) => (st.view !== 'trash' && b.pinned - a.pinned) || by(a, b));
  return arr;
}
const fmtD = iso => { if (!iso) return ''; const d = new Date(iso); const diff = Date.now() - d; if (diff < 6e4) return 'just now'; if (diff < 36e5) return Math.floor(diff / 6e4) + ' min ago'; if (diff < 864e5 && d.getDate() === new Date().getDate()) return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }); };
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/* ---------------- painting ---------------- */
function mount(root) {
  st.root = root;
  root.innerHTML = `<div class="np${localStorage.np_sidecol === '1' ? ' sidecol' : ''}" data-pane="${st.pane}"><aside class="np-side"></aside><section class="np-list"></section><section class="np-ed"></section></div>`;
  applyFont(); paint(); bindGlobal();
  const css = document.querySelector('link[data-np-hl]'); if (css) css.disabled = false;
}
function paint() { paintSide(); paintList(); paintEditor(); }
function paintAcct() {
  const a = st.root && $('.np-acct', st.root); if (!a) return;
  const lbl = { local: 'Saved on this device only', ok: 'All notes synced', syncing: 'Syncing…', offline: 'Offline: will sync when back online', error: 'Sync error, retrying' }[st.sync] || '';
  const cls = { ok: 'ok', syncing: 'busy', error: 'err' }[st.sync] || '';
  a.innerHTML = st.user ? `<b title="${esc(st.user.email)}">${esc(st.user.email)}</b><div class="sync"><i class="${cls}"></i>${esc(lbl)}</div><button data-np="syncnow">Sync now</button><button data-np="signout">Sign out</button>`
    : `<b>Not signed in</b><div class="sync"><i></i>${esc(lbl)}</div><button data-np="signin">Sign in to sync devices</button>`;
}
function paintSide() {
  const s = st.root && $('.np-side', st.root); if (!s) return;
  const vis = visible(); const cnt = v => vis.filter(n => inView(n, v)).length;
  const link = ([v, l, i]) => `<a class="${st.view === v ? 'on' : ''}" data-np="view" data-v="${esc(v)}">${ic(i)}<span>${esc(l)}</span><em>${cnt(v) || ''}</em></a>`;
  const tags = [...new Set(vis.filter(n => !n.deleted_at).flatMap(n => n.tags || []))].sort();
  s.innerHTML = `<div class="np-brand"><i>✎</i><span>Study Notepad</span><button class="np-ib np-sidetog2" data-np="sidetog" aria-label="Hide notebook menu" title="Hide menu">${ic('menu')}</button></div><button class="np-new" data-np="new">${ic('plus')} New note</button>
  <nav class="np-snav">${VIEWS.map(link).join('')}<h6>GATE</h6>${GATE_VIEWS.map(link).join('')}
  <h6>Subjects</h6>${cats().map(c => `<a class="${st.view === 'cat:' + c ? 'on' : ''}" data-np="view" data-v="cat:${esc(c)}"><i class="dot" style="background:${CAT_COL[c] || '#a5b4fc'}"></i><span>${esc(c)}</span><em>${cnt('cat:' + c) || ''}</em></a>`).join('')}<a class="addc" data-np="addcat">${ic('plus')}<span>Add category</span></a>
  ${tags.length ? `<h6>Tags</h6>${tags.slice(0, 40).map(t => `<a class="${st.view === 'tag:' + t ? 'on' : ''}" data-np="view" data-v="tag:${esc(t)}">${ic('tag')}<span>${esc(t)}</span><em>${cnt('tag:' + t) || ''}</em></a>`).join('')}` : ''}
  <h6>More</h6>${link(['archived', 'Archived', 'arch'])}${link(['trash', 'Recently deleted', 'trash'])}
  <a data-np="settings">${ic('key')}<span>Settings & shortcuts</span></a></nav><div class="np-acct"></div>`;
  paintAcct();
}
function paintList() {
  const L = st.root && $('.np-list', st.root); if (!L) return;
  const arr = listNotes(); const shown = arr.slice(0, st.limit);
  const searchFocused = document.activeElement && document.activeElement.id === 'npQ';
  const up = st.view === 'reminders' ? upcomingHtml() : '';
  const html = `<div class="np-mbar np-print-hide"><button class="np-ib" data-np="navopen" aria-label="Menu">${ic('menu')}</button><b>${esc(VTITLE(st.view))}</b><button class="np-ib" data-np="new" aria-label="New note">${ic('plus')}</button></div>
  <div class="np-lhead"><h3><button class="np-ib np-sidetog" data-np="sidetog" aria-label="Show or hide notebook menu" title="Show/hide menu">${ic('menu')}</button>${esc(VTITLE(st.view))} <small>${arr.length} note${arr.length === 1 ? '' : 's'}</small></h3>
  <div class="np-search">${ic('search')}<input id="npQ" type="search" placeholder="Search title, content, tags, GATE 2023…" value="${esc(st.q)}" aria-label="Search notes"></div>
  <div class="np-lbar"><select id="npSort" aria-label="Sort notes"><option value="updated"${st.sort === 'updated' ? ' selected' : ''}>Last modified</option><option value="created"${st.sort === 'created' ? ' selected' : ''}>Date created</option><option value="title"${st.sort === 'title' ? ' selected' : ''}>Title A–Z</option></select>
  <button class="np-ib" data-np="import" title="Import .txt or .md">${ic('up')}</button>${st.view === 'trash' && arr.length ? `<button class="np-ib" data-np="emptytrash" title="Empty trash">${ic('trash')}</button>` : ''}</div></div>${up}
  <div class="np-items">${shown.map(itemHtml).join('') || `<div class="np-empty">${st.q ? 'No notes match your search.' : st.view === 'trash' ? 'Nothing in Recently deleted. Deleted notes stay here for 30 days.' : 'No notes here yet.<br><br><button class="np-ib on" data-np="new">' + ic('plus') + ' Create a note</button>'}</div>`}
  ${arr.length > shown.length ? '<div class="np-more np-empty">Loading more…</div>' : ''}</div>`;
  const pos = $('.np-items', L) ? $('.np-items', L).scrollTop : 0;
  L.innerHTML = html; $('.np-items', L).scrollTop = pos;
  if (searchFocused) { const q = $('#npQ', L); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  const more = $('.np-more', L); if (more && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); st.limit += 60; paintList(); } }, { root: $('.np-items', L) }); io.observe(more); }
}
function itemHtml(n) {
  const refs = (n.gate_refs || []).slice(0, 2).map(r => `<span class="np-chip">GATE ${esc(r.y)}${r.q ? ' Q' + esc(r.q) : ''}</span>`).join('');
  const when = st.view === 'reminders' ? (n.reminder_at ? '⏰ ' + new Date(n.reminder_at).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '📅 Revise ' + new Date(n.revise_on + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })) : st.view === 'trash' ? 'Deleted ' + fmtD(n.deleted_at) : fmtD(st.sort === 'created' ? n.created_at : n.updated_at);
  return `<button class="np-item ${st.sel === n.id ? 'on' : ''}" data-np="open" data-id="${n.id}"><b>${n.pinned ? '📌' : ''}<span>${esc(n.title || 'Untitled')}</span>${n.important ? '<span class="np-chip imp" style="flex:none">!</span>' : ''}</b><p>${esc((n.content_text || '').slice(0, 160)) || '<i>Empty note</i>'}</p><div class="meta"><span class="np-chip" style="background:${(CAT_COL[n.category] || '#a5b4fc')}22">${esc(n.category)}</span>${n.last_minute ? '<span class="np-chip lm">Last-minute</span>' : ''}${refs}<span>${esc(when)}</span></div></button>`;
}
function upcomingHtml() {
  const t = todayStr(); const vis = visible().filter(n => !n.deleted_at && !n.archived);
  const due = vis.filter(n => n.revise_on && n.revise_on <= t).length, rem = vis.filter(n => n.reminder_at && Date.parse(n.reminder_at) > Date.now() && Date.parse(n.reminder_at) - Date.now() < 7 * 864e5).length;
  const d = st.prefs.daily;
  return `<div class="np-up"><b>Revision overview</b>${due} note${due === 1 ? '' : 's'} due for revision today or overdue · ${rem} reminder${rem === 1 ? '' : 's'} in the next 7 days<br><label style="display:flex;gap:6px;align-items:center;margin-top:6px"><input type="checkbox" id="npDaily" ${d.on ? 'checked' : ''}> Daily revision notification at <input type="time" id="npDailyT" value="${esc(d.time)}" style="padding:2px 4px"></label></div>`;
}
function htmlText(h) { const d = new DOMParser().parseFromString('<body>' + h, 'text/html').body; for (const e of d.querySelectorAll('p,li,h1,h2,h3,pre,tr,blockquote,br,div')) e.append(' '); return d.textContent.replace(/\s+/g, ' ').trim().slice(0, 900000); }
function curNote() { return st.sel ? st.notes.get(st.sel) : null; }
function metaSum(n) {
  if (st.meta) return '';
  const bits = [esc(n.category), esc((KINDS.find(k => k[0] === n.kind) || [0, ''])[1] || '')];
  if (n.topic) bits.push(esc(n.topic));
  for (const r of (n.gate_refs || []).slice(0, 2)) bits.push('GATE ' + esc(r.y) + (r.q ? ' Q' + esc(r.q) : ''));
  for (const t of (n.tags || []).slice(0, 3)) bits.push('#' + esc(t));
  if (n.reminder_at) bits.push('⏰ ' + esc(new Date(n.reminder_at).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })));
  if (n.revise_on) bits.push('📅 ' + esc(new Date(n.revise_on + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })));
  return `<button type="button" class="np-sum" data-np="meta" title="Show note details">${bits.filter(Boolean).join(' · ')} <em>▾ details</em></button>`;
}
function paintEditor() {
  const E = st.root && $('.np-ed', st.root); if (!E) return;
  const n = curNote();
  if (!n || (n.owner || '') !== owner()) { E.innerHTML = `<div class="np-mbar"><button class="np-ib" data-np="back" aria-label="Back">${ic('back')}</button><b>Notepad</b></div><div class="np-blank"><div><div style="font-size:46px">📝</div><h2>Your GATE study notebook</h2><p>Pick a note on the left or start a new one.<br>Notes save automatically${st.user ? ' and sync across your devices' : ' on this device. Sign in to sync them across devices'}.</p><button class="np-ib on" data-np="new">${ic('plus')} New note</button></div></div>`; return; }
  const ro = !!n.deleted_at;
  const catOpts = [...new Set([...cats(), n.category])].map(c => `<option${c === n.category ? ' selected' : ''}>${esc(c)}</option>`).join('');
  const kindOpts = KINDS.map(([k, l]) => `<option value="${k}"${k === n.kind ? ' selected' : ''}>${l}</option>`).join('');
  const remLocal = n.reminder_at ? toLocalInput(n.reminder_at) : '';
  E.innerHTML = `<div class="np-mbar np-print-hide"><button class="np-ib" data-np="back" aria-label="Back to list">${ic('back')}</button><b>${esc(n.category)}</b><span class="np-mst"></span></div>
  ${ro ? `<div class="np-del">This note is in Recently deleted. <button class="np-ib" data-np="restore">Restore</button><button class="np-ib" data-np="purge">Delete forever</button></div>` : ''}
  <div class="np-ehead"><div class="np-erow"><input class="np-title" id="npTitle" placeholder="Untitled note" maxlength="300" value="${esc(n.title)}" ${ro ? 'disabled' : ''} aria-label="Note title">
   <button class="np-ib ${n.pinned ? 'on' : ''}" data-np="flag" data-f="pinned" title="Pin note">${ic('pin')}</button>
   <button class="np-ib ${n.important ? 'on' : ''}" data-np="flag" data-f="important" title="Mark as Important">${ic('star')}</button>
   <button class="np-ib ${n.last_minute ? 'on' : ''}" data-np="flag" data-f="last_minute" title="Add to Last-minute revision">${ic('bolt')}</button>
   <button class="np-ib np-dt ${st.meta ? 'on' : ''}" data-np="meta" title="Note details: subject, topic, GATE Q, tags, reminders" aria-expanded="${st.meta}">${ic('sliders')}</button>
   <button class="np-ib" data-np="share" title="Share link">${ic('share')}</button>
   <button class="np-ib" data-np="fs" title="Full screen (Ctrl+Shift+F)">${ic('full')}</button>
   <button class="np-ib" data-np="theme" title="Dark / light theme">${ic('moon')}</button>
   <button class="np-ib" data-np="more" title="More actions">${ic('more')}</button></div>
  ${metaSum(n)}<div class="np-details"${st.meta ? '' : ' hidden'}><div class="np-meta"><select id="npCat" aria-label="Subject" ${ro ? 'disabled' : ''}>${catOpts}</select><select id="npKind" aria-label="Note type" ${ro ? 'disabled' : ''}>${kindOpts}</select>
   <input id="npTopic" placeholder="Topic (e.g. Paging)" value="${esc(n.topic)}" maxlength="160" ${ro ? 'disabled' : ''} aria-label="Topic">
   <span class="np-refs">${(n.gate_refs || []).map((r, i) => `<span class="np-chip">GATE ${esc(r.y)}${r.s ? ' S' + esc(r.s) : ''}${r.q ? ' Q' + esc(r.q) : ''}<button data-np="delref" data-i="${i}" aria-label="Remove">×</button></span>`).join('')}<button class="np-ib" data-np="addref" title="Add GATE year and question number">+ GATE Q</button></span>
   <span class="np-tags">${(n.tags || []).map((t, i) => `<span class="np-chip tag">#${esc(t)}<button data-np="deltag" data-i="${i}" aria-label="Remove tag">×</button></span>`).join('')}<input id="npTag" placeholder="+ tag" maxlength="40" aria-label="Add tag"></span></div>
  <div class="np-meta"><label>⏰ Reminder <input type="datetime-local" id="npRem" value="${remLocal}"></label><label>📅 Revise on <input type="date" id="npRev" value="${n.revise_on || ''}"></label><span>${[1, 3, 7].map(d => `<button class="np-ib" data-np="revin" data-d="${d}">+${d}d</button>`).join(' ')}</span></div></div></div>
  <div class="np-tb np-print-hide" role="toolbar" aria-label="Formatting">
   <button data-c="undo" title="Undo (Ctrl+Z)">↶</button><button data-c="redo" title="Redo (Ctrl+Y)">↷</button><span class="sep"></span>
   <select data-c="block" aria-label="Text style"><option value="p">Normal</option><option value="h1">Heading 1</option><option value="h2">Heading 2</option><option value="h3">Heading 3</option><option value="blockquote">Quote</option></select>
   <select data-c="size" aria-label="Font size"><option value="">Size</option><option value="2">Small</option><option value="3">Normal</option><option value="5">Large</option><option value="6">Huge</option></select><span class="sep"></span>
   <button data-c="bold" title="Bold (Ctrl+B)"><b>B</b></button><button data-c="italic" title="Italic (Ctrl+I)"><i>I</i></button><button data-c="underline" title="Underline (Ctrl+U)"><u>U</u></button><button data-c="strikeThrough" title="Strikethrough"><s>S</s></button>
   <span class="cl" title="Text colour"><button tabindex="-1">A<span style="display:block;height:3px;background:#e11d48;width:14px;margin:-2px auto 0"></span></button><input type="color" data-c="color" value="#e11d48" aria-label="Text colour"></span>
   <button data-c="mark" title="Highlight important text (Ctrl+Shift+H)" style="background:#fff1a8;color:#111">H</button><span class="sep"></span>
   <button data-c="insertUnorderedList" title="Bullet list">•≡</button><button data-c="insertOrderedList" title="Numbered list">1.</button><button data-c="check" title="Checklist / to-do">☑</button><span class="sep"></span>
   <button data-c="justifyLeft" title="Align left">⟸</button><button data-c="justifyCenter" title="Centre">≡</button><button data-c="justifyRight" title="Align right">⟹</button><span class="sep"></span>
   <button data-c="link" title="Insert link (Ctrl+K)">🔗</button><button data-c="image" title="Insert image">🖼</button><button data-c="table" title="Table">▦</button><button data-c="code" title="Code block">{ }</button><button data-c="math" title="Equation (Ctrl+M)">∑</button><button data-c="sym" title="Symbols">Ω</button><button data-c="hr" title="Divider">―</button><button data-c="removeFormat" title="Clear formatting">⌫</button>
  </div>
  <div class="np-scroll"><div class="np-body" id="npBody" data-nid="${n.id}" contenteditable="${ro ? 'false' : 'true'}" spellcheck="true" data-ph="Start writing… use the toolbar for headings, lists, tables, code and equations." role="textbox" aria-multiline="true" aria-label="Note content"></div></div>
  <div class="np-foot"><span id="npWc"></span><span>Created ${esc(new Date(n.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }))}</span><span class="st" id="npSt"><i></i><span></span></span></div>`;
  const body = $('#npBody', E); body.innerHTML = n.content_html || ''; renderMathIn(body); ensureHl().then(() => highlightIn(body));
  try { document.execCommand('styleWithCSS', false, false); document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) {}
  body.addEventListener('focus', () => { if (!body.innerHTML.trim() || body.innerHTML === '<br>') { body.innerHTML = '<p><br></p>'; const r = document.createRange(); r.setStart(body.firstChild, 0); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } });
  counts(); setStatus();
}
const toLocalInput = iso => { const d = new Date(iso); const p = x => String(x).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
let hlp = null; function ensureHl() { if (window.hljs) return Promise.resolve(); if (!hlp) { hlp = loadScript('/vendor/highlight.min.js').catch(() => {}); const dark = matchMedia('(prefers-color-scheme: dark)').matches || document.documentElement.dataset.theme === 'dark'; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = dark ? '/vendor/hl-dark.css' : '/vendor/hl-light.css'; l.dataset.npHl = '1'; document.head.appendChild(l); } return hlp; }
function applyFont() { const r = st.root && $('.np', st.root); if (!r || !st.prefs) return; r.style.setProperty('--np-ff', { sans: 'Inter,system-ui,sans-serif', serif: 'Georgia,"Times New Roman",serif', mono: '"JetBrains Mono",Consolas,monospace', hand: 'Caveat,cursive' }[st.prefs.font] || 'Inter,sans-serif'); r.style.setProperty('--np-fs', (st.prefs.size || 16) + 'px'); }
function counts() { const b = st.root && $('#npBody', st.root), w = st.root && $('#npWc', st.root); if (!b || !w) return; const t = b.innerText || ''; const words = (t.match(/\S+/g) || []).length; w.textContent = `${words.toLocaleString()} words · ${t.replace(/\s/g, '').length.toLocaleString()} characters · ${Math.max(1, Math.round(words / 200))} min read`; }
let dirtyEd = false, saveErr = false;
function setStatus() {
  const s = st.root && $('#npSt', st.root); if (!s) return; const n = curNote();
  let cls = '', txt = 'Saved';
  if (saveErr) { cls = 'err'; txt = 'Error saving. Retrying…'; }
  else if (dirtyEd) { cls = 'saving'; txt = 'Saving…'; }
  else if (n && n._dirty && st.user) { cls = st.sync === 'offline' ? 'off' : st.sync === 'error' ? 'err' : 'saving'; txt = st.sync === 'offline' ? 'Saved offline, will sync' : st.sync === 'error' ? 'Sync error, retrying' : 'Saving…'; }
  else txt = st.user ? 'Saved & synced' : 'Saved on this device';
  s.className = 'st ' + cls; s.lastElementChild.textContent = txt; const m = st.root && $('.np-mst', st.root); if (m) m.textContent = txt;
}

/* ---------------- editing / autosave ---------------- */
let saveT = null, hlT = null, cntT = null;
function edited() { dirtyEd = true; setStatus(); clearTimeout(saveT); saveT = setTimeout(flushEditor, 700); clearTimeout(cntT); cntT = setTimeout(counts, 400); clearTimeout(hlT); hlT = setTimeout(() => { const b = $('#npBody', st.root); const sel = getSelection(); highlightIn(b, sel.rangeCount ? sel.getRangeAt(0).startContainer : null); }, 1500); }
function captureEditor() {
  const b = st.root && $('#npBody', st.root); const n = b && st.notes.get(b.dataset.nid); if (!n || !b || n.deleted_at || !$('#npTitle', st.root)) return null;
  const html = serialize(b); const title = ($('#npTitle', st.root).value || '').slice(0, 300); const text = (b.innerText || '').slice(0, 900000);
  if (new Blob([html]).size > 2900000) { toast('This note is too large to save (limit ~3 MB). Remove some images.'); return null; }
  if (html === n.content_html && title === n.title) return null;
  Object.assign(n, { content_html: html, content_text: text, title, updated_at: nowIso(), _dirty: 1 }); return n;
}
async function flushEditor() {
  clearTimeout(saveT); const n = captureEditor(); dirtyEd = false;
  if (n) { try { await idbPut(n); saveErr = false; scheduleSync(); } catch (e) { saveErr = true; clearTimeout(saveT); saveT = setTimeout(flushEditor, 3000); } paintListSoon(); }
  setStatus();
}
let plT = null; const paintListSoon = () => { clearTimeout(plT); plT = setTimeout(paintList, 300); };
NP.flush = function (sync) {
  if (!st.root || !dirtyEd && !saveT) return; const n = captureEditor(); dirtyEd = false; clearTimeout(saveT); saveT = null;
  if (n) { if (sync) { try { localStorage.setItem('np_emerg', JSON.stringify({ id: n.id, title: n.title, content_html: n.content_html, content_text: n.content_text, updated_at: n.updated_at })); } catch (e) {} } idbPut(n).then(() => scheduleSync(800)); }
};
async function newNote() {
  NP.flush(); const v = st.view; const ex = {};
  if (v.startsWith('cat:')) ex.category = v.slice(4); if (v.startsWith('k:')) ex.kind = v.slice(2); if (v.startsWith('tag:')) ex.tags = [v.slice(4)];
  if (v === 'important') ex.important = true; if (v === 'lastminute') ex.last_minute = true; if (v === 'pinned') ex.pinned = true;
  if (['archived', 'trash', 'reminders'].includes(v) || v.startsWith('tag:') && false) st.view = 'all';
  const n = blank(ex); await put(n, false); st.sel = n.id; st.pane = 'ed'; setPane(); paintSide(); paintList(); paintEditor(); setTimeout(() => { const t = $('#npTitle', st.root); t && t.focus(); }, 30);
}
function setPane() { const r = st.root && $('.np', st.root); if (r) { r.dataset.pane = st.pane; r.classList.remove('navopen'); } }
function selBlock() { const s = getSelection(); if (!s.rangeCount) return null; let n = s.getRangeAt(0).startContainer; if (n.nodeType === 3) n = n.parentNode; return n; }
const inEditor = el => { const b = st.root && $('#npBody', st.root); return b && el && b.contains(el); };
function cmd(c, v) {
  const b = $('#npBody', st.root); if (!b || b.getAttribute('contenteditable') !== 'true') return;
  if (!inEditor(selBlock())) { b.focus(); }
  switch (c) {
    case 'block': document.execCommand('formatBlock', false, '<' + v + '>'); break;
    case 'size': if (v) document.execCommand('fontSize', false, v); break;
    case 'color': document.execCommand('foreColor', false, v); break;
    case 'mark': { const s = getSelection(); if (!s.rangeCount || s.isCollapsed) { toast('Select text to highlight'); break; } const el = selBlock(); const mk = el && el.closest('mark'); if (mk && inEditor(mk)) { mk.replaceWith(...mk.childNodes); } else { const html = (() => { const d = document.createElement('div'); d.appendChild(s.getRangeAt(0).cloneContents()); return d.innerHTML; })(); document.execCommand('insertHTML', false, '<mark>' + sanitize(html) + '</mark>'); } break; }
    case 'check': { const el = selBlock(); let ul = el && el.closest('ul'); if (!ul || !inEditor(ul)) { document.execCommand('insertUnorderedList'); const e2 = selBlock(); ul = e2 && e2.closest('ul'); } if (ul) { ul.classList.toggle('np-check'); for (const li of ul.children) if (ul.classList.contains('np-check')) { if (!li.hasAttribute('data-checked')) li.setAttribute('data-checked', 'false'); } else li.removeAttribute('data-checked'); } break; }
    case 'link': linkDialog(); return;
    case 'image': imageDialog(); return;
    case 'table': { const el = selBlock(); const td = el && el.closest('td,th'); if (td && inEditor(td)) tableMenu(td); else tableDialog(); return; }
    case 'code': codeDialog(); return;
    case 'math': mathDialog(); return;
    case 'sym': symMenu(); return;
    case 'hr': keepRange(); insertBlock('<hr>'); return;
    default: document.execCommand(c, false, null);
  }
  edited(); toolbarState();
}
function toolbarState() {
  const tb = st.root && $('.np-tb', st.root); if (!tb) return; const inside = inEditor(selBlock());
  for (const c of ['bold', 'italic', 'underline', 'strikeThrough', 'insertUnorderedList', 'insertOrderedList', 'justifyLeft', 'justifyCenter', 'justifyRight']) { const b = tb.querySelector(`[data-c="${c}"]`); if (b) { let on = false; try { on = inside && document.queryCommandState(c); } catch (e) {} b.classList.toggle('on', on); } }
  const el = selBlock(); if (!inEditor(el)) return; const blk = el.closest('h1,h2,h3,blockquote,p,li,div'); const sel = tb.querySelector('[data-c="block"]'); if (sel && blk) sel.value = ['H1', 'H2', 'H3', 'BLOCKQUOTE'].includes(blk.tagName) ? blk.tagName.toLowerCase() : 'p';
}
let savedRange = null; const keepRange = () => { const s = getSelection(); if (s.rangeCount && inEditor(s.getRangeAt(0).startContainer.parentNode || s.getRangeAt(0).startContainer)) savedRange = s.getRangeAt(0).cloneRange(); };
const restoreRange = () => { const b = $('#npBody', st.root); b.focus(); if (savedRange) { const s = getSelection(); s.removeAllRanges(); s.addRange(savedRange); } };
function insertBlock(h) {
  const b = $('#npBody', st.root); restoreRange(); const s = getSelection(); let node = s.rangeCount ? s.getRangeAt(0).startContainer : null;
  if (!node || !b.contains(node)) { node = null; }
  let top = node; while (top && top.parentNode !== b) top = top.parentNode;
  const tpl = document.createElement('template'); tpl.innerHTML = sanitize(h) + '<p><br></p>'; const els = [...tpl.content.childNodes]; const last = els[els.length - 1];
  if (top && top.nodeType === 1 && /^(P|DIV|H\d)$/.test(top.tagName) && !top.textContent.trim() && !top.querySelector('img,.np-math')) top.replaceWith(...els);
  else if (top) top.after(...els); else b.append(...els);
  const r = document.createRange(); r.setStart(last, 0); r.collapse(true); s.removeAllRanges(); s.addRange(r);
  renderMathIn(b); highlightIn(b); edited();
}
function insertHtml(h) { restoreRange(); document.execCommand('insertHTML', false, h); const b = $('#npBody', st.root); renderMathIn(b); highlightIn(b); edited(); }

/* ---------------- dialogs & menus ---------------- */
function dialog(title, fields, onOk, opts = {}) {
  closeMenu(); const w = document.createElement('div'); w.className = 'np-dlg';
  w.innerHTML = `<form novalidate><h3>${esc(title)}</h3>${fields}<div class="err" hidden></div><div class="acts">${opts.extra || ''}<button type="button" data-x>Cancel</button><button class="pri" type="submit">${esc(opts.ok || 'OK')}</button></div></form>`;
  document.body.appendChild(w); const f = $('form', w); const err = $('.err', w);
  const close = () => w.remove(); w.addEventListener('mousedown', e => { if (e.target === w) close(); }); $('[data-x]', w).onclick = close;
  w.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
  f.onsubmit = async e => { e.preventDefault(); err.hidden = true; try { const r = await onOk(f, w); if (r !== false) close(); } catch (x) { err.textContent = x.message || String(x); err.hidden = false; } };
  if (opts.init) opts.init(f, w); setTimeout(() => { if (w.contains(document.activeElement)) return; const i = f.querySelector('input,textarea,select'); i && i.focus(); }, 20); return w;
}
let menuEl = null; function closeMenu() { if (menuEl) { menuEl.remove(); menuEl = null; } }
function menu(anchor, html, onClick) {
  closeMenu(); const m = document.createElement('div'); m.className = 'np-menu'; m.innerHTML = html; document.body.appendChild(m); menuEl = m;
  const r = anchor.getBoundingClientRect(); const mw = m.offsetWidth, mh = m.offsetHeight; m.style.left = Math.max(8, Math.min(innerWidth - mw - 8, r.right - mw)) + 'px'; m.style.top = (r.bottom + mh + 8 > innerHeight ? Math.max(8, r.top - mh - 6) : r.bottom + 6) + 'px';
  m.addEventListener('mousedown', e => e.preventDefault()); m.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { closeMenu(); onClick(b.dataset.m, b); } });
}
function linkDialog() {
  keepRange(); const s = getSelection(); const txt = s.rangeCount ? s.toString() : ''; const a = selBlock() && selBlock().closest('a');
  dialog('Insert link', `<label>Link address</label><input name="u" placeholder="https://…" value="${esc(a ? a.getAttribute('href') : '')}"><label>Text (optional)</label><input name="t" value="${esc(txt || (a ? a.textContent : ''))}">`, f => {
    const u = safeUrl(/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(f.u.value.trim()) ? 'https://' + f.u.value.trim() : f.u.value); if (!u) throw new Error('Enter a valid http(s) or mailto link');
    if (a && inEditor(a)) { a.setAttribute('href', u); if (f.t.value.trim()) a.textContent = f.t.value.trim(); edited(); return; }
    insertHtml(`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer nofollow">${esc(f.t.value.trim() || txt || u)}</a>&nbsp;`);
  }, { ok: 'Insert' });
}
function imageDialog() {
  keepRange();
  dialog('Insert image', `<label>Upload an image (resized automatically)</label><input type="file" name="f" accept="image/png,image/jpeg,image/gif,image/webp"><label>…or image URL</label><input name="u" placeholder="https://…/diagram.png"><label>Description</label><input name="a" placeholder="e.g. Paging diagram">`, async f => {
    let src = ''; if (f.f.files[0]) src = await shrink(f.f.files[0]); else src = safeUrl(f.u.value, true); if (!src) throw new Error('Choose an image file or enter an https image URL');
    insertBlock(`<p><img src="${esc(src)}" alt="${esc(f.a.value.slice(0, 200))}"></p>`);
  }, { ok: 'Insert' });
}
function shrink(file) {
  return new Promise((ok, bad) => { if (file.size > 15e6) return bad(new Error('Image is larger than 15 MB')); const r = new FileReader(); r.onerror = () => bad(new Error('Could not read the image')); r.onload = () => { const img = new Image(); img.onload = () => { const k = Math.min(1, 1400 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .85)); }; img.onerror = () => bad(new Error('Not a valid image')); img.src = r.result; }; r.readAsDataURL(file); });
}
function tableDialog() {
  keepRange();
  dialog('Insert table', `<div class="row2"><div><label>Rows</label><input name="r" type="number" min="1" max="30" value="3"></div><div><label>Columns</label><input name="c" type="number" min="1" max="10" value="3"></div></div><label><input type="checkbox" name="h" checked style="width:auto"> First row is a header</label>`, f => {
    const r = Math.max(1, Math.min(30, +f.r.value || 3)), c = Math.max(1, Math.min(10, +f.c.value || 3)); let h = '<table><tbody>';
    for (let i = 0; i < r; i++) h += '<tr>' + Array.from({ length: c }, () => (i === 0 && f.h.checked ? '<th><br></th>' : '<td><br></td>')).join('') + '</tr>';
    insertBlock(h + '</tbody></table>');
  }, { ok: 'Insert' });
}
function tableMenu(td) {
  const tb = $('[data-c="table"]', st.root);
  menu(tb, '<button data-m="rb">Add row below</button><button data-m="ra">Add row above</button><button data-m="cr">Add column right</button><hr><button data-m="dr">Delete row</button><button data-m="dc">Delete column</button><button data-m="dt">Delete table</button><hr><button data-m="new">Insert another table</button>', m => {
    const tr = td.parentNode, tbl = td.closest('table'), idx = [...tr.children].indexOf(td);
    const mk = like => { const r = document.createElement('tr'); for (let i = 0; i < like.children.length; i++) { const c = document.createElement('td'); c.innerHTML = '<br>'; r.appendChild(c); } return r; };
    if (m === 'rb') tr.after(mk(tr)); if (m === 'ra') tr.before(mk(tr));
    if (m === 'cr') for (const r of tbl.querySelectorAll('tr')) { const ref = r.children[idx]; const c = document.createElement(ref && ref.tagName === 'TH' ? 'th' : 'td'); c.innerHTML = '<br>'; ref ? ref.after(c) : r.appendChild(c); }
    if (m === 'dr') { tr.remove(); if (!tbl.querySelector('tr')) tbl.remove(); }
    if (m === 'dc') { for (const r of tbl.querySelectorAll('tr')) r.children[idx] && r.children[idx].remove(); if (!tbl.querySelector('td,th')) tbl.remove(); }
    if (m === 'dt') tbl.remove(); if (m === 'new') return tableDialog(); edited();
  });
}
function codeDialog() {
  keepRange(); const s = getSelection(); const txt = s.rangeCount ? s.toString() : '';
  dialog('Code block', `<label>Language</label><select name="l">${LANGS.map(l => `<option>${l}</option>`).join('')}</select><label>Code</label><textarea name="c" spellcheck="false" placeholder="int main() { … }">${esc(txt)}</textarea>`, f => {
    if (!f.c.value.trim()) throw new Error('Paste or type some code'); ensureHl().then(() => highlightIn($('#npBody', st.root)));
    insertBlock(`<pre class="np-code" data-lang="${esc(f.l.value)}"><code>${esc(f.c.value)}</code></pre>`);
  }, { ok: 'Insert', init: f => f.l.value = 'c' });
}
function mathDialog(existing) {
  if (!existing) keepRange();
  const tex = existing ? existing.getAttribute('data-tex') : '';
  const snips = [['Fraction', '\\frac{a}{b}'], ['Sum', '\\sum_{i=1}^{n} i'], ['Big-O', 'O(n \\log n)'], ['Θ', '\\Theta(n^2)'], ['Recurrence', 'T(n)=2T(n/2)+n'], ['Matrix', '\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}'], ['Prob', 'P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}'], ['Limit', '\\lim_{x\\to 0}\\frac{\\sin x}{x}=1'], ['Logic', '\\forall x\\,(P(x)\\rightarrow Q(x))'], ['Integral', '\\int_a^b f(x)\\,dx']];
  dialog(existing ? 'Edit equation' : 'Insert equation', `<label>LaTeX</label><textarea name="t" spellcheck="false" placeholder="e.g. T(n) = 2T(n/2) + n">${esc(tex)}</textarea><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">${snips.map(([l, s]) => `<button type="button" class="np-ib" data-s="${esc(s)}">${esc(l)}</button>`).join('')}</div><label><input type="checkbox" name="b" style="width:auto" ${existing && existing.classList.contains('blk') ? 'checked' : ''}> Show as a separate block (display)</label><div class="prev"></div>`, f => {
    const t = f.t.value.trim(); if (!t) throw new Error('Type an equation'); if (t.length > 2000) throw new Error('Equation is too long');
    if (existing) { existing.setAttribute('data-tex', t); existing.classList.toggle('blk', f.b.checked); renderMathIn(existing.parentNode); edited(); return; }
    if (f.b.checked) insertBlock(`<p><span class="np-math blk" data-tex="${esc(t)}"></span></p>`); else insertHtml(`<span class="np-math" data-tex="${esc(t)}"></span>&nbsp;`);
  }, { ok: existing ? 'Update' : 'Insert', extra: existing ? '<button type="button" data-del>Remove</button>' : '', init: (f, w) => {
    const pv = () => { const p = $('.prev', w); try { p.innerHTML = window.katex ? window.katex.renderToString(f.t.value || '\\text{preview}', { throwOnError: false, displayMode: f.b.checked }) : esc(f.t.value); } catch (e) { p.textContent = e.message; } };
    f.t.addEventListener('input', pv); f.b.addEventListener('change', pv); pv();
    for (const b of $$('[data-s]', w)) b.onclick = () => { f.t.value += (f.t.value ? ' ' : '') + b.dataset.s; pv(); f.t.focus(); };
    const d = $('[data-del]', w); if (d) d.onclick = () => { existing.remove(); edited(); w.remove(); };
  } });
}
function symMenu() { keepRange(); menu($('[data-c="sym"]', st.root), `<div class="sym">${SYMS.map(s => `<button data-m="${esc(s)}">${esc(s)}</button>`).join('')}</div>`, s => { restoreRange(); document.execCommand('insertText', false, s); edited(); }); }
function refDialog() {
  dialog('Add GATE question reference', `<div class="row2"><div><label>Exam year</label><input name="y" type="number" min="1987" max="2030" value="${new Date().getFullYear() - 1}"></div><div><label>Set (if any)</label><input name="s" maxlength="2" placeholder="1 or 2"></div><div><label>Question no.</label><input name="q" type="number" min="1" max="100"></div></div>`, f => {
    const y = +f.y.value, q = f.q.value ? +f.q.value : null, s = f.s.value.trim(); if (!(y >= 1987 && y <= 2030)) throw new Error('Enter a year between 1987 and 2030'); if (q != null && !(q >= 1 && q <= 100)) throw new Error('Question number must be 1–100'); if (s && !/^[1-3]$/.test(s)) throw new Error('Set must be 1, 2 or 3');
    const n = curNote(); NP.flush(); n.gate_refs = [...(n.gate_refs || []), { y, q, s: s || undefined }].slice(0, 30); if (n.kind === 'topic' && !n.content_text) n.kind = 'pyq'; put(n).then(() => { paintEditor(); paintList(); });
  }, { ok: 'Add' });
}
function moreMenu(btn) {
  const n = curNote(); if (!n) return;
  menu(btn, `<button data-m="dup">${ic('copy')} Duplicate</button><button data-m="arch">${ic('arch')} ${n.archived ? 'Unarchive' : 'Archive'}</button><button data-m="del">${ic('trash')} Delete</button><hr><button data-m="pdf">${ic('dl')} Export as PDF</button><button data-m="md">${ic('dl')} Export as Markdown</button><button data-m="txt">${ic('dl')} Export as TXT</button><button data-m="print">${ic('print')} Print</button><hr><button data-m="keys">${ic('key')} Keyboard shortcuts</button>`, async m => {
    NP.flush(); const n2 = curNote();
    if (m === 'dup') { const c = blank(Object.assign({}, n2, { id: uuid(), title: (n2.title || 'Untitled') + ' (copy)', share_token: null, created_at: nowIso(), pinned: false })); await put(c); st.sel = c.id; paint(); toast('Note duplicated'); }
    if (m === 'arch') { n2.archived = !n2.archived; await put(n2); toast(n2.archived ? 'Archived' : 'Moved back to notes'); paint(); }
    if (m === 'del') { await softDelete(n2); }
    if (m === 'pdf' || m === 'print') printNote(n2, m === 'pdf');
    if (m === 'md') download((n2.title || 'note') + '.md', `# ${n2.title || 'Untitled'}\n\n` + htmlToMd(n2.content_html), 'text/markdown');
    if (m === 'txt') download((n2.title || 'note') + '.txt', `${n2.title || 'Untitled'}\n\n${n2.content_text || ''}`, 'text/plain');
    if (m === 'keys') keysDialog();
  });
}
async function softDelete(n) { n.deleted_at = nowIso(); n.pinned = false; await put(n); st.sel = null; st.pane = 'list'; setPane(); paint(); toast('Moved to Recently deleted (kept for 30 days)'); }
async function hardDelete(n, quiet) { st.notes.delete(n.id); await idbDel(n.id); if (n.owner) { const k = 'purge_' + n.owner; const p = (await metaGet(k)) || []; p.push(n.id); await metaSet(k, p); scheduleSync(500); } if (!quiet && st.sel === n.id) st.sel = null; }
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' })); a.download = name.replace(/[\\/:*?"<>|]+/g, '_').slice(0, 120); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function printNote(n, pdf) {
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
  const katexCss = [...document.querySelectorAll('link[rel=stylesheet]')].find(l => /katex/.test(l.href));
  const refs = (n.gate_refs || []).map(r => `GATE ${r.y}${r.s ? ' Set ' + r.s : ''}${r.q ? ' Q' + r.q : ''}`).join(', ');
  const d = f.contentDocument; d.open(); d.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(n.title || 'Note')}</title>${katexCss ? `<link rel="stylesheet" href="${esc(katexCss.href)}">` : ''}<link rel="stylesheet" href="/vendor/hl-light.css"><style>body{font:15px/1.6 Inter,system-ui,sans-serif;color:#111;margin:32px}h1.t{margin:0 0 4px;font-size:26px}.m{color:#666;font-size:12.5px;margin-bottom:18px}pre{background:#f6f8fa;border:1px solid #ddd;border-radius:8px;padding:10px;white-space:pre-wrap;font:12.5px Consolas,monospace}table{border-collapse:collapse}td,th{border:1px solid #bbb;padding:5px 8px}ul.np-check{list-style:none;padding-left:4px}ul.np-check li::before{content:'☐ '}ul.np-check li[data-checked=true]::before{content:'☑ '}ul.np-check li[data-checked=true]{text-decoration:line-through;color:#777}.np-math.blk{display:block;text-align:center;margin:8px 0}mark{background:#fff1a8}img{max-width:100%}@page{margin:16mm}</style></head><body><h1 class="t">${esc(n.title || 'Untitled')}</h1><div class="m">${esc(n.category)} · ${esc((KINDS.find(k => k[0] === n.kind) || [, ''])[1])}${n.topic ? ' · ' + esc(n.topic) : ''}${refs ? ' · ' + esc(refs) : ''} · GATEForge notes</div><div id="b">${n.content_html}</div></body></html>`); d.close();
  const b = d.getElementById('b'); renderMathIn(b); if (window.hljs) highlightIn(b);
  setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {} if (pdf) toast('Choose "Save as PDF" as the printer to export a PDF'); setTimeout(() => f.remove(), 60000); }, 400);
}
function importFiles() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.md,.markdown,.txt,text/plain,text/markdown'; i.multiple = true;
  i.onchange = async () => { let k = 0; for (const f of [...i.files].slice(0, 20)) { if (f.size > 2e6) { toast(f.name + ' is larger than 2 MB, skipped'); continue; } const txt = await f.text(); const md = /\.(md|markdown)$/i.test(f.name); const m = md && /^#\s+(.+)$/m.exec(txt); const body = md ? (m ? txt.replace(m[0], '') : txt) : txt; const html = md ? mdToHtml(body) : sanitize(body.split(/\n{2,}/).map(p => '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>').join('')); const n = blank({ title: ((m && m[1]) || f.name.replace(/\.[^.]+$/, '')).slice(0, 300), content_html: html, category: st.view.startsWith('cat:') ? st.view.slice(4) : 'Others' }); n.content_text = htmlText(html); await put(n, false); st.sel = n.id; k++; } if (k) { toast(`Imported ${k} note${k > 1 ? 's' : ''}`); paint(); } };
  i.click();
}
async function shareDialog() {
  const n = curNote(); NP.flush();
  if (!st.user) return authDialog('Sign in to create a share link. Shared notes are read-only for anyone with the link.');
  try { await client(); await syncNow(); } catch (e) {}
  if (n._dirty) return toast('Waiting for this note to sync. Try again in a moment.');
  const link = t => location.origin + '/#share/' + t;
  dialog('Share note', `<p class="note">Anyone with the link can <b>view</b> this note (read-only). They can't edit it or see your other notes. Turn sharing off to disable the link.</p><div class="share-box">${n.share_token ? `<label>Share link</label><input readonly value="${esc(link(n.share_token))}" onfocus="this.select()">` : '<p class="note">Sharing is off for this note.</p>'}</div>`, async (f, w) => {
    const { data, error } = await sb.rpc('note_share', { p_id: n.id, p_on: !n.share_token }); if (error) throw new Error(error.message);
    n.share_token = data || null; await idbPut(n);
    if (n.share_token) { try { await navigator.clipboard.writeText(link(n.share_token)); toast('Share link copied'); } catch (e) {} shareDialog(); } else toast('Sharing turned off');
  }, { ok: n.share_token ? 'Turn off sharing' : 'Create share link', extra: n.share_token ? '<button type="button" data-copy>Copy link</button>' : '', init: (f, w) => { const c = $('[data-copy]', w); if (c) c.onclick = async () => { try { await navigator.clipboard.writeText(link(n.share_token)); toast('Link copied'); } catch (e) { toast('Copy the link from the box'); } }; } });
}
function authDialog(msg) {
  client().catch(() => toast('Could not reach the sync server. Check your connection.'));
  dialog('Sign in to GATEForge', `${msg ? `<p class="note">${esc(msg)}</p>` : '<p class="note">Your progress, test results and notes stay private to your account and sync across your phone, laptop and tablet.</p>'}<label>Email</label><input name="e" type="email" autocomplete="email" required maxlength="200"><label>Password</label><input name="p" type="password" autocomplete="current-password" minlength="8" maxlength="72" required><p class="note">New here? Enter an email and a password (8+ characters) and choose <b>Create account</b>.</p>`, async f => {
    const e = f.e.value.trim(), p = f.p.value; valid(e, p); await client();
    const { error } = await sb.auth.signInWithPassword({ email: e, password: p }); if (error) throw new Error(error.message === 'Invalid login credentials' ? 'Wrong email or password' : error.message);
    toast('Signed in. Syncing your account…');
  }, { ok: 'Sign in', extra: '<button type="button" data-up>Create account</button><button type="button" data-fp>Forgot password</button>', init: (f, w) => {
    const err = m => { const x = $('.err', w); x.textContent = m; x.hidden = false; };
    $('[data-up]', w).onclick = async () => { try { const e = f.e.value.trim(), p = f.p.value; valid(e, p); await client(); const { data, error } = await sb.auth.signUp({ email: e, password: p, options: { emailRedirectTo: location.origin + '/' } }); if (error) throw error; if (data.session) { toast('Account created'); w.remove(); } else { $('form', w).innerHTML = `<h3>Check your email</h3><p>We sent a confirmation link to <b>${esc(e)}</b>. Open it on this device, then come back here.</p><div class="acts"><button type="button" onclick="this.closest('.np-dlg').remove()">OK</button></div>`; } } catch (x) { err(x.message || String(x)); } };
    $('[data-fp]', w).onclick = async () => { try { const e = f.e.value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Error('Enter your email first'); await client(); const { error } = await sb.auth.resetPasswordForEmail(e, { redirectTo: location.origin + '/' }); if (error) throw error; err('If that email has an account, a reset link is on its way.'); } catch (x) { err(x.message || String(x)); } };
  } });
}
function valid(e, p) { if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) || e.length > 200) throw new Error('Enter a valid email address'); if (!p || p.length < 8) throw new Error('Password must be at least 8 characters'); if (p.length > 72) throw new Error('Password is too long'); }
function newPasswordDialog() { dialog('Set a new password', '<label>New password</label><input name="p" type="password" minlength="8" maxlength="72" autocomplete="new-password">', async f => { if (f.p.value.length < 8) throw new Error('At least 8 characters'); const { error } = await sb.auth.updateUser({ password: f.p.value }); if (error) throw error; toast('Password updated'); }, { ok: 'Save' }); }
function keysDialog() {
  const K = [['Ctrl+Alt+N', 'New note'], ['Ctrl+S', 'Save now'], ['Ctrl+B / I / U', 'Bold / italic / underline'], ['Ctrl+Alt+1 / 2 / 3', 'Heading 1 / 2 / 3'], ['Ctrl+Alt+0', 'Normal text'], ['Ctrl+Shift+7 / 8', 'Numbered / bullet list'], ['Ctrl+Shift+9', 'Checklist'], ['Ctrl+Shift+H', 'Highlight'], ['Ctrl+K', 'Insert link'], ['Ctrl+M', 'Insert equation'], ['Ctrl+Shift+C', 'Code block'], ['Ctrl+Z / Ctrl+Y', 'Undo / redo'], ['Ctrl+Shift+F', 'Full-screen editor'], ['Ctrl+/', 'This list'], ['Esc', 'Leave full screen']];
  dialog('Keyboard shortcuts', `<table style="width:100%;border-collapse:collapse;font-size:14px">${K.map(([k, v]) => `<tr><td style="padding:6px 4px;border-bottom:1px solid var(--np-bd,#eee)"><code>${k}</code></td><td style="padding:6px 4px;border-bottom:1px solid var(--np-bd,#eee)">${v}</td></tr>`).join('')}</table><p class="note">On Mac use ⌘ instead of Ctrl.</p>`, () => {}, { ok: 'Close' });
}
function settingsDialog() {
  const p = st.prefs;
  dialog('Notepad settings', `<label>Editor font</label><select name="f"><option value="sans">Sans (Inter)</option><option value="serif">Serif</option><option value="mono">Monospace</option><option value="hand">Handwriting</option></select><label>Font size</label><select name="s">${[14, 15, 16, 17, 18, 20].map(x => `<option value="${x}">${x}px</option>`).join('')}</select><label>Daily revision notification</label><div class="row2"><select name="d"><option value="0">Off</option><option value="1">On</option></select><input name="t" type="time" value="${esc(p.daily.time)}"></div><p class="note">Reminders show as browser notifications while GATEForge is open in a tab, plus an alert inside the site.</p>`, async f => {
    p.font = f.f.value; p.size = +f.s.value; p.daily = { on: f.d.value === '1', time: f.t.value || '20:00' }; if (p.daily.on) askNotify(); await savePrefs(); applyFont(); markReminders();
  }, { ok: 'Save', extra: '<button type="button" data-k>Shortcuts</button>', init: (f, w) => { f.f.value = p.font; f.s.value = String(p.size); f.d.value = p.daily.on ? '1' : '0'; $('[data-k]', w).onclick = () => { w.remove(); keysDialog(); }; } });
}
function addCatDialog() {
  dialog('Add a category', '<label>Name</label><input name="c" maxlength="40" placeholder="e.g. Digital Logic">', async f => { const c = f.c.value.trim().replace(/\s+/g, ' '); if (!c) throw new Error('Enter a name'); if (!/^[\p{L}\p{N} &+.#()\/-]{1,40}$/u.test(c)) throw new Error('Use letters, numbers and simple punctuation'); if (cats().some(x => x.toLowerCase() === c.toLowerCase())) throw new Error('That category already exists'); st.prefs.cats = [...(st.prefs.cats || []), c].slice(0, 40); await savePrefs(); st.view = 'cat:' + c; paint(); }, { ok: 'Add' });
}

/* ---------------- reminders ---------------- */
function askNotify() { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); }
function notify(title, body, id) { toast(title + (body ? ': ' + body : '')); if ('Notification' in window && Notification.permission === 'granted') { try { const x = new Notification(title, { body, tag: id || title, icon: '/favicon.ico' }); x.onclick = () => { window.focus(); if (id) { location.hash = '#notes'; NP.open(id); } x.close(); }; } catch (e) {} } }
function markReminders() { const any = visible().some(n => !n.deleted_at && (n.reminder_at || n.revise_on)) || (st.prefs && st.prefs.daily.on); try { any ? localStorage.setItem('np_rem', '1') : localStorage.removeItem('np_rem'); } catch (e) {} }
let remI = null;
function startReminders() {
  if (remI) return; const tick = () => {
    let done = {}; try { done = JSON.parse(localStorage.getItem('np_notified') || '{}'); } catch (e) {}
    const now = Date.now(); let ch = false;
    for (const n of visible()) { if (n.deleted_at || !n.reminder_at) continue; const t = Date.parse(n.reminder_at); if (t <= now && now - t < 864e5 * 2 && done[n.id] !== n.reminder_at) { done[n.id] = n.reminder_at; ch = true; notify('Revision reminder', n.title || 'Untitled note', n.id); } }
    const d = st.prefs && st.prefs.daily; const td = todayStr();
    if (d && d.on && localStorage.getItem('np_daily') !== td) { const [h, m] = (d.time || '20:00').split(':').map(Number); const at = new Date(); at.setHours(h, m, 0, 0); if (now >= +at) { localStorage.setItem('np_daily', td); const vis = visible().filter(n => !n.deleted_at && !n.archived); const due = vis.filter(n => n.revise_on && n.revise_on <= td).length, lm = vis.filter(n => n.last_minute).length; notify('Daily revision', `${due} note${due === 1 ? '' : 's'} due today · ${lm} in Last-minute revision`); } }
    if (ch) localStorage.setItem('np_notified', JSON.stringify(done));
  };
  tick(); remI = setInterval(tick, 30000);
}

/* ---------------- events ---------------- */
let bound = false;
function bindGlobal() {
  if (bound) return; bound = true;
  document.addEventListener('click', async e => {
    if (menuEl && !menuEl.contains(e.target)) closeMenu();
    if (!st.root || !st.root.isConnected) return;
    const t = e.target.closest('[data-np]'); if (!t || !st.root.contains(t)) {
      const c = e.target.closest('.np-tb [data-c]'); if (c && c.tagName === 'BUTTON' && st.root.contains(c)) { e.preventDefault(); cmd(c.dataset.c); }
      const li = e.target.closest('#npBody ul.np-check > li'); if (li && e.offsetX < 26 && e.target === li) { li.setAttribute('data-checked', li.getAttribute('data-checked') === 'true' ? 'false' : 'true'); edited(); }
      const mth = e.target.closest('#npBody .np-math'); if (mth) mathDialog(mth);
      const a = e.target.closest('#npBody a'); if (a && (e.ctrlKey || e.metaKey)) window.open(a.href, '_blank', 'noopener');
      return;
    }
    const a = t.dataset.np, n = curNote();
    switch (a) {
      case 'new': return newNote();
      case 'view': NP.flush(); st.view = t.dataset.v; st.limit = 40; st.pane = 'list'; setPane(); paintSide(); paintList(); return;
      case 'open': if (st.sel !== t.dataset.id) { NP.flush(); st.sel = t.dataset.id; paintEditor(); $$('.np-item', st.root).forEach(x => x.classList.toggle('on', x.dataset.id === st.sel)); } st.pane = 'ed'; setPane(); return;
      case 'back': NP.flush(); st.pane = 'list'; setPane(); paintList(); return;
      case 'sidetog': { const r = $('.np', st.root); const on = r.classList.toggle('sidecol'); try { localStorage.np_sidecol = on ? '1' : '0'; } catch (e) {} return; }
      case 'navopen': $('.np', st.root).classList.add('navopen'); return;
      case 'flag': { NP.flush(); n[t.dataset.f] = !n[t.dataset.f]; await put(n); t.classList.toggle('on', n[t.dataset.f]); paintSide(); paintList(); toast({ pinned: n.pinned ? 'Pinned' : 'Unpinned', important: n.important ? 'Marked as Important' : 'Removed from Important', last_minute: n.last_minute ? 'Added to Last-minute revision' : 'Removed from Last-minute revision' }[t.dataset.f]); return; }
      case 'more': return moreMenu(t);
      case 'share': return shareDialog();
      case 'meta': { NP.flush(); st.meta = !st.meta; try { localStorage.np_meta = st.meta ? '1' : '0'; } catch (e) {} paintEditor(); return; }
      case 'fs': return toggleFs();
      case 'theme': if (window.setTheme) { NP.flush(); const r = document.documentElement; const dark = r.dataset.theme === 'dark' || (!r.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches); window.setTheme(dark ? 'light' : 'dark'); } return;
      case 'addref': return refDialog();
      case 'delref': NP.flush(); n.gate_refs = n.gate_refs.filter((_, i) => i !== +t.dataset.i); await put(n); paintEditor(); paintList(); return;
      case 'deltag': NP.flush(); n.tags = n.tags.filter((_, i) => i !== +t.dataset.i); await put(n); paintEditor(); paintSide(); return;
      case 'revin': { NP.flush(); const d = new Date(); d.setDate(d.getDate() + +t.dataset.d); n.revise_on = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; await put(n); markReminders(); paintEditor(); paintSide(); toast('Revision scheduled for ' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })); return; }
      case 'restore': n.deleted_at = null; await put(n); st.view = 'all'; paint(); toast('Note restored'); return;
      case 'purge': return dialog('Delete forever?', '<p>This permanently deletes the note from all your devices. It cannot be undone.</p>', async () => { await hardDelete(n); paint(); toast('Deleted forever'); }, { ok: 'Delete forever' });
      case 'emptytrash': return dialog('Empty Recently deleted?', '<p>All notes in Recently deleted will be permanently removed from all your devices.</p>', async () => { for (const x of visible().filter(x => x.deleted_at)) await hardDelete(x, true); st.sel = null; paint(); toast('Trash emptied'); }, { ok: 'Delete all' });
      case 'import': return importFiles();
      case 'addcat': return addCatDialog();
      case 'settings': return settingsDialog();
      case 'signin': return authDialog();
      case 'signout': { NP.flush(); await syncNow(); const left = visible().filter(x => x._dirty).length; const go = async () => { if (window.GFAcctFlush) await window.GFAcctFlush(); await sb.auth.signOut(); toast('Signed out'); }; if (left) return dialog('Sign out?', `<p>${left} note${left > 1 ? 's have' : ' has'} not synced yet (you seem to be offline). Signing out now removes ${left > 1 ? 'them' : 'it'} from this device.</p>`, go, { ok: 'Sign out anyway' }); return go(); }
      case 'syncnow': return syncNow(true);
    }
  });
  document.addEventListener('mousedown', e => { if (e.target.closest('.np-tb button')) e.preventDefault(); });
  document.addEventListener('change', async e => {
    if (!st.root || !st.root.contains(e.target)) return; const id = e.target.id, n = curNote();
    if (e.target.matches('.np-tb select')) { cmd(e.target.dataset.c, e.target.value); if (e.target.dataset.c === 'size') e.target.value = ''; return; }
    if (e.target.matches('.np-tb input[type=color]')) { restoreRange(); cmd('color', e.target.value); return; }
    if (id === 'npSort') { st.sort = e.target.value; paintList(); return; }
    if (id === 'npDaily' || id === 'npDailyT') { st.prefs.daily = { on: $('#npDaily').checked, time: $('#npDailyT').value || '20:00' }; if (st.prefs.daily.on) askNotify(); await savePrefs(); markReminders(); toast(st.prefs.daily.on ? 'Daily revision notification on at ' + st.prefs.daily.time : 'Daily notification off'); return; }
    if (!n) return; NP.flush();
    if (id === 'npCat') { n.category = e.target.value; await put(n); paintSide(); paintList(); }
    if (id === 'npKind') { n.kind = e.target.value; await put(n); paintSide(); paintList(); }
    if (id === 'npTopic') { n.topic = e.target.value.trim().slice(0, 160); await put(n); paintList(); }
    if (id === 'npRem') { const v = e.target.value; n.reminder_at = v ? new Date(v).toISOString() : null; if (v) askNotify(); await put(n); markReminders(); paintSide(); toast(v ? 'Reminder set' : 'Reminder removed'); }
    if (id === 'npRev') { n.revise_on = e.target.value || null; await put(n); markReminders(); paintSide(); }
  });
  document.addEventListener('input', e => {
    if (!st.root || !st.root.contains(e.target)) return;
    if (e.target.id === 'npBody' || e.target.id === 'npTitle') return edited();
    if (e.target.id === 'npQ') { st.q = e.target.value; st.limit = 40; clearTimeout(plT); plT = setTimeout(paintList, 200); }
  });
  document.addEventListener('focusout', e => { if (st.root && e.target.id === 'npBody') { keepRange(); highlightIn(e.target); } });
  document.addEventListener('selectionchange', () => { if (st.root && st.root.isConnected) { clearTimeout(bindGlobal.sc); bindGlobal.sc = setTimeout(toolbarState, 120); } });
  document.addEventListener('paste', e => {
    const b = st.root && $('#npBody', st.root); if (!b || !b.contains(e.target)) return;
    const files = [...(e.clipboardData.files || [])].filter(f => /^image\//.test(f.type));
    if (files.length) { e.preventDefault(); keepRange(); Promise.all(files.slice(0, 5).map(shrink)).then(srcs => insertHtml(srcs.map(s => `<img src="${s}">`).join(''))).catch(x => toast(x.message)); return; }
    const inPre = selBlock() && selBlock().closest('pre');
    const html = e.clipboardData.getData('text/html'); const text = e.clipboardData.getData('text/plain');
    e.preventDefault();
    if (inPre || !html) document.execCommand('insertText', false, text); else document.execCommand('insertHTML', false, sanitize(html));
    renderMathIn(b); edited();
  });
  document.addEventListener('drop', e => { const b = st.root && $('#npBody', st.root); if (!b || !b.contains(e.target)) return; const files = [...(e.dataTransfer.files || [])].filter(f => /^image\//.test(f.type)); if (!files.length) return; e.preventDefault(); const r = document.caretRangeFromPoint && document.caretRangeFromPoint(e.clientX, e.clientY); if (r) { getSelection().removeAllRanges(); getSelection().addRange(r); } keepRange(); Promise.all(files.slice(0, 5).map(shrink)).then(srcs => insertHtml(srcs.map(s => `<img src="${s}">`).join(''))).catch(x => toast(x.message)); });
  document.addEventListener('keydown', e => {
    if (!st.root || !st.root.isConnected || document.querySelector('.np-dlg')) return;
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(), inBody = e.target.id === 'npBody';
    if (e.target.id === 'npTag' && (e.key === 'Enter' || e.key === ',')) { e.preventDefault(); const v = e.target.value.trim().replace(/^#/, '').replace(/\s+/g, '-').slice(0, 40); const n = curNote(); if (v && n && /^[\p{L}\p{N}_+.#-]+$/u.test(v)) { NP.flush(); if (!n.tags.includes(v) && n.tags.length < 30) { n.tags = [...n.tags, v]; put(n).then(() => { paintEditor(); paintSide(); $('#npTag', st.root) && $('#npTag', st.root).focus(); }); } } else if (v) toast('Tags can use letters, numbers, - and _'); e.target.value = ''; return; }
    if (e.key === 'Escape' && st.fs) { toggleFs(); return; }
    if (mod && e.altKey && k === 'n') { e.preventDefault(); newNote(); return; }
    if (mod && k === 's') { e.preventDefault(); flushEditor().then(() => syncNow()); toast('Saved'); return; }
    if (mod && e.shiftKey && k === 'f') { e.preventDefault(); toggleFs(); return; }
    if (mod && (k === '/' || k === '?')) { e.preventDefault(); keysDialog(); return; }
    if (!inBody) return;
    const pre = selBlock() && selBlock().closest('pre');
    if (pre && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); document.execCommand('insertText', false, '\n'); return; }
    if (pre && e.key === 'Tab') { e.preventDefault(); document.execCommand('insertText', false, '    '); return; }
    if (e.key === 'Enter') { const li = selBlock() && selBlock().closest('ul.np-check > li'); if (li) setTimeout(() => { const l2 = selBlock() && selBlock().closest('ul.np-check > li'); if (l2 && l2 !== li) l2.setAttribute('data-checked', 'false'); }, 0); }
    if (!mod) return;
    const map = { k: 'link', m: 'math' }; if (!e.shiftKey && !e.altKey && map[k]) { e.preventDefault(); cmd(map[k]); return; }
    if (e.altKey && ['0', '1', '2', '3'].includes(e.key)) { e.preventDefault(); cmd('block', e.key === '0' ? 'p' : 'h' + e.key); return; }
    if (e.shiftKey) { const sm = { '7': 'insertOrderedList', '&': 'insertOrderedList', '8': 'insertUnorderedList', '*': 'insertUnorderedList', '9': 'check', '(': 'check', h: 'mark', c: 'code' }; const c = sm[k] || sm[e.code.replace('Digit', '')]; if (c) { e.preventDefault(); cmd(c); } }
  });
}
function toggleFs() { st.fs = !st.fs; const r = $('.np', st.root); r.classList.toggle('fs', st.fs); if (st.fs) { st.pane = 'ed'; setPane(); } }

/* ---------------- public API ---------------- */
NP.mount = async function (root) {
  root.innerHTML = '<div class="np-empty">Loading notepad…</div>';
  try { await loadLocal(); } catch (e) { root.innerHTML = '<div class="np-empty">Your browser blocked local storage, so notes cannot be saved here. Turn off private browsing and try again.</div>'; return; }
  if (!root.isConnected) return;
  mount(root); startReminders(); markReminders();
  // connect sync quietly if a session exists (or the user signed in before)
  if (localStorage.getItem('gf-notes-auth') || localStorage.getItem('np_cfg')) client().then(() => scheduleSync(200)).catch(() => { st.sync = st.user ? 'offline' : 'local'; paintAcct(); });
  clearInterval(NP._poll); NP._poll = setInterval(() => { if (st.root && st.root.isConnected && document.visibilityState === 'visible' && st.user) syncNow(); }, 60000);
};
NP.open = function (id) { if (st.notes.has(id)) { st.sel = id; st.view = 'all'; st.pane = 'ed'; if (st.root && st.root.isConnected) { setPane(); paint(); } } };
NP.unmount = function () { NP.flush(); st.root = null; closeMenu(); };
NP.bg = async function () { try { await loadLocal(); startReminders(); if (localStorage.getItem('gf-notes-auth')) client().catch(() => {}); } catch (e) {} };
NP.auth = async function () { await loadLocal(); await client(); };
NP.signin = async function () { await loadLocal(); authDialog(); };
NP.mountShared = async function (root, token) {
  root.innerHTML = '<div class="np-empty">Loading shared note…</div>';
  try {
    if (!/^[0-9a-f]{48}$/.test(token)) throw new Error('bad');
    await client(); const { data, error } = await sb.rpc('get_shared_note', { p_token: token }); if (error || !data || !data.length) throw new Error('missing');
    const n = data[0]; await ensureHl();
    root.innerHTML = `<div class="np-shared"><p class="mute" style="margin:0 0 6px">Shared note · read-only · ${esc(n.category)} · updated ${esc(new Date(n.updated_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }))}</p><h1 style="margin:0 0 14px">${esc(n.title || 'Untitled')}</h1><div class="np-body" id="npShared"></div><p class="mute" style="margin-top:14px">Made with GATEForge Study Notepad. <a href="#notes">Open your own notepad →</a></p></div>`;
    const b = $('#npShared', root); b.innerHTML = sanitize(n.content_html); renderMathIn(b); highlightIn(b);
  } catch (e) { root.innerHTML = '<div class="np-empty"><h2>This shared note is not available</h2><p>The link may be wrong, or its owner turned sharing off or deleted the note.</p></div>'; }
};
NP._test = { sanitize, mdToHtml, htmlToMd, st, syncNow, idbAll };
})();
