/* GATEForge virtual scientific calculator, laid out like the on-screen calculator used in the GATE exam.
   Expression entry, safe parser (no eval), Deg/Rad, memory, history, draggable, full screen, keyboard. */
(function () {
'use strict';
if (window.GCalc) return;

/* ---------- parser / evaluator ---------- */
const FN = {
  sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1, sinh: 1, cosh: 1, tanh: 1, asinh: 1, acosh: 1, atanh: 1,
  ln: 1, log: 1, log2: 1, sqrt: 1, cbrt: 1, abs: 1
};
function tokenize(s) {
  const t = []; let i = 0;
  s = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, ' pi ').replace(/√/g, ' sqrt ').replace(/∛/g, ' cbrt ');
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    let m;
    if ((m = /^(\d+\.?\d*|\.\d+)(E[+-]?\d+)?/i.exec(s.slice(i)))) {
      if (m[2] === undefined && /^E/i.test(s.slice(i + m[0].length)) && !/^E[+-]?\d/i.test(s.slice(i + m[0].length))) throw new Error('Incomplete Exp');
      t.push({ k: 'n', v: parseFloat(m[0]) }); i += m[0].length; continue;
    }
    if ((m = /^[a-z][a-z0-9]*/i.exec(s.slice(i)))) {
      const w = m[0].toLowerCase(); i += m[0].length;
      if (w === 'pi') t.push({ k: 'n', v: Math.PI });
      else if (w === 'e') t.push({ k: 'n', v: Math.E });
      else if (w === 'ans') t.push({ k: 'ans' });
      else if (w === 'mod' || w === 'yroot' || w === 'logy') t.push({ k: 'op', v: w });
      else if (FN[w]) t.push({ k: 'fn', v: w });
      else throw new Error('Unknown ' + w);
      continue;
    }
    if ('+-*/^(),!%'.includes(c)) { t.push({ k: c === '(' || c === ')' ? c : 'op', v: c }); i++; continue; }
    throw new Error('Bad input');
  }
  return t;
}
function evaluate(src, deg, ans) {
  const t = tokenize(src); let p = 0;
  const peek = () => t[p], next = () => t[p++];
  const rad = x => deg ? x * Math.PI / 180 : x, unrad = x => deg ? x * 180 / Math.PI : x;
  const fact = n => { if (n < 0 || !Number.isInteger(n)) { if (n < 0) return NaN; return gamma(n + 1); } if (n > 170) return Infinity; let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  const trig = (f, x) => { const v = f(rad(x)); return Math.abs(v) < 1e-12 ? 0 : v; };
  const call = (f, x) => {
    switch (f) {
      case 'sin': return trig(Math.sin, x); case 'cos': return trig(Math.cos, x);
      case 'tan': { if (deg && Math.abs(((x % 180) + 180) % 180 - 90) < 1e-12) return NaN; return trig(Math.tan, x); }
      case 'asin': return unrad(Math.asin(x)); case 'acos': return unrad(Math.acos(x)); case 'atan': return unrad(Math.atan(x));
      case 'sinh': return Math.sinh(x); case 'cosh': return Math.cosh(x); case 'tanh': return Math.tanh(x);
      case 'asinh': return Math.asinh(x); case 'acosh': return Math.acosh(x); case 'atanh': return Math.atanh(x);
      case 'ln': return Math.log(x); case 'log': return Math.log10(x); case 'log2': return Math.log2(x);
      case 'sqrt': return Math.sqrt(x); case 'cbrt': return Math.cbrt(x); case 'abs': return Math.abs(x);
    }
  };
  // expr := term (('+'|'-') term)*
  function expr() { let v = term(); while (peek() && peek().k === 'op' && (peek().v === '+' || peek().v === '-')) { const o = next().v; const r = term(); v = o === '+' ? v + r : v - r; } return v; }
  // term := unary (('*'|'/'|mod|implicit) unary)*
  function term() {
    let v = unary();
    for (;;) {
      const q = peek(); if (!q) break;
      if (q.k === 'op' && (q.v === '*' || q.v === '/' || q.v === 'mod')) { next(); const r = unary(); v = q.v === '*' ? v * r : q.v === '/' ? v / r : ((v % r) + r) % r; continue; }
      if (q.k === 'n' || q.k === 'fn' || q.k === '(' || q.k === 'ans') { v = v * unary(); continue; } // implicit multiply: 2π, 3(4)
      break;
    }
    return v;
  }
  function unary() { const q = peek(); if (q && q.k === 'op' && (q.v === '-' || q.v === '+')) { next(); const v = unary(); return q.v === '-' ? -v : v; } return power(); }
  // power := postfix (('^'|yroot|logy) unary)?   right-assoc
  function power() {
    const b = postfix(); const q = peek();
    if (q && q.k === 'op' && (q.v === '^' || q.v === 'yroot' || q.v === 'logy')) {
      next(); const e = unary();
      if (q.v === '^') return powf(b, e);
      if (q.v === 'yroot') return e % 2 === 1 && b < 0 ? -Math.pow(-b, 1 / e) : Math.pow(b, 1 / e);
      return Math.log(b) / Math.log(e);
    }
    return b;
  }
  function powf(b, e) { if (b < 0 && !Number.isInteger(e)) { const inv = 1 / e; if (Number.isInteger(Math.round(inv)) && Math.abs(inv - Math.round(inv)) < 1e-9 && Math.round(inv) % 2) return -Math.pow(-b, e); } return Math.pow(b, e); }
  function postfix() { let v = atom(); while (peek() && peek().k === 'op' && (peek().v === '!' || peek().v === '%')) { const o = next().v; v = o === '!' ? fact(v) : v / 100; } return v; }
  function atom() {
    const q = next(); if (!q) throw new Error('Incomplete');
    if (q.k === 'n') return q.v;
    if (q.k === 'ans') return ans;
    if (q.k === '(') { const v = expr(); if (peek() && peek().k === ')') next(); return v; } // auto-close
    if (q.k === 'fn') { const v = peek() && peek().k === '(' ? atom() : postfix(); return call(q.v, v); }
    throw new Error('Syntax error');
  }
  const v = expr(); if (p < t.length) throw new Error('Syntax error'); return v;
}
function gamma(z) { if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z)); z -= 1; const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]; let x = c[0]; for (let i = 1; i < g + 2; i++) x += c[i] / (z + i); const t = z + g + 0.5; return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x; }
function fmt(v) {
  if (typeof v !== 'number' || isNaN(v)) return 'Math Error';
  if (!isFinite(v)) return v > 0 ? 'Infinity' : '-Infinity';
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1e15 || a < 1e-9) return v.toExponential(9).replace(/\.?0+e/, 'e');
  return String(+v.toPrecision(12));
}

/* ---------- UI ---------- */
const K = [ // [label, action, class]
  [['mod', 'i: mod ', 'fn'], ['DEGRAD', '', 'dr'], ['MC', 'MC', 'mem'], ['MR', 'MR', 'mem'], ['MS', 'MS', 'mem'], ['M+', 'M+', 'mem'], ['M-', 'M-', 'mem']],
  [['sinh', 'f:sinh', 'fn'], ['cosh', 'f:cosh', 'fn'], ['tanh', 'f:tanh', 'fn'], ['Exp', 'i:E', 'fn'], ['(', 'i:(', 'fn'], [')', 'i:)', 'fn'], ['←', 'BS', 'red w2'], ['C', 'C', 'red'], ['+/-', 'NEG', 'red'], ['√', 'f:√', 'fn']],
  [['sinh<sup>-1</sup>', 'f:asinh', 'fn'], ['cosh<sup>-1</sup>', 'f:acosh', 'fn'], ['tanh<sup>-1</sup>', 'f:atanh', 'fn'], ['log<sub>2</sub>x', 'f:log2', 'fn'], ['ln', 'f:ln', 'fn'], ['log', 'f:log', 'fn'], ['7', 'i:7', 'num'], ['8', 'i:8', 'num'], ['9', 'i:9', 'num'], ['÷', 'i:÷', 'op'], ['%', 'i:%', 'op']],
  [['π', 'i:π', 'fn'], ['e', 'i:e', 'fn'], ['n!', 'i:!', 'fn'], ['log<sub>y</sub>x', 'i: logy ', 'fn'], ['e<sup>x</sup>', 'i:e^(', 'fn'], ['10<sup>x</sup>', 'i:10^(', 'fn'], ['4', 'i:4', 'num'], ['5', 'i:5', 'num'], ['6', 'i:6', 'num'], ['×', 'i:×', 'op'], ['1/x', 'INV', 'op']],
  [['sin', 'f:sin', 'fn'], ['cos', 'f:cos', 'fn'], ['tan', 'f:tan', 'fn'], ['x<sup>y</sup>', 'i:^', 'fn'], ['x<sup>3</sup>', 'i:^3', 'fn'], ['x<sup>2</sup>', 'i:^2', 'fn'], ['1', 'i:1', 'num'], ['2', 'i:2', 'num'], ['3', 'i:3', 'num'], ['−', 'i:−', 'op w2']],
  [['sin<sup>-1</sup>', 'f:asin', 'fn'], ['cos<sup>-1</sup>', 'f:acos', 'fn'], ['tan<sup>-1</sup>', 'f:atan', 'fn'], ['<sup>y</sup>√x', 'i: yroot ', 'fn'], ['<sup>3</sup>√', 'f:∛', 'fn'], ['|x|', 'f:abs', 'fn'], ['0', 'i:0', 'num w2'], ['.', 'i:.', 'num'], ['+', 'i:+', 'op'], ['=', 'EQ', 'eq']]
];
const CSS = `
.gc{position:fixed;z-index:950;right:24px;top:84px;width:520px;max-width:calc(100vw - 16px);background:#f4f6f8;color:#14232b;border:1px solid #b9c4cc;border-radius:10px;box-shadow:0 18px 50px rgba(0,0,0,.28);font:13px Inter,system-ui,sans-serif;display:none;user-select:none;color-scheme:light}
.gc.open{display:block}
.gc-h{display:flex;align-items:center;gap:8px;padding:7px 10px;background:#1b4f7a;color:#fff;border-radius:10px 10px 0 0;cursor:move;touch-action:none}
.gc-h b{flex:1;font:600 13.5px Inter,sans-serif}
.gc-h button{background:transparent;border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:6px;padding:3px 9px;font:500 12px Inter,sans-serif;cursor:pointer;min-height:0;height:auto;box-shadow:none}
.gc-h button:hover{background:rgba(255,255,255,.15)}
.gc-b{padding:10px}
.gc-d{background:#c8dccb;border:1px solid #9fb6a4;border-radius:6px;padding:6px 10px;margin-bottom:8px;min-height:74px;display:flex;flex-direction:column;justify-content:space-between}
.gc-d .gc-top{display:flex;justify-content:space-between;font:700 11px "JetBrains Mono",ui-monospace,monospace;color:#2d4a33}
.gc-e{font:15px "JetBrains Mono",ui-monospace,monospace;text-align:right;word-break:break-all;min-height:20px;color:#1d3523;outline:0!important;border:0!important;background:transparent!important;width:100%;padding:0!important;margin:0;box-shadow:none!important;border-radius:0;height:auto;min-height:22px}
.gc-r{font:700 24px "JetBrains Mono",ui-monospace,monospace;text-align:right;color:#0f2414;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gc-k{display:flex;flex-direction:column;gap:5px}
.gc-row{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:5px}
.gc-k button{height:34px;min-height:0;padding:0 2px;border-radius:4px;border:1px solid #a9b6c0;background:#dfe6f0;color:#1d2a35;font:500 12.5px Inter,sans-serif;cursor:pointer;box-shadow:0 1px 0 rgba(0,0,0,.08);white-space:nowrap;overflow:hidden}
.gc-k button:hover{filter:brightness(.95)}.gc-k button:active{transform:translateY(1px)}
.gc-k button sup,.gc-k button sub{font-size:9px}
.gc-k .num{background:#fff;font-weight:600;font-size:14px}
.gc-k .op{background:#f2d9a6;font-weight:700;font-size:14px}
.gc-k .red,.gc-k .mem{background:#efcfcf}
.gc-k .eq{background:#3cb95b;color:#fff;border-color:#2e9a4a;font-weight:700;font-size:16px}
.gc-k .w2{grid-column:span 2}
.gc-row.r1{grid-template-columns:2fr 2.4fr repeat(5,minmax(0,1.4fr))}.gc-row.r1 .gc-dr{grid-column:auto}
.gc-dr{grid-column:span 2;display:flex;align-items:center;justify-content:center;gap:8px;font-size:12px}
.gc-dr label{display:flex;align-items:center;gap:3px;cursor:pointer}
.gc-dr input{margin:0;width:auto;height:auto;accent-color:#1b4f7a}
.gc-hist{margin-top:8px;border:1px solid #c6d0d8;border-radius:6px;background:#fff}
.gc-hist summary{padding:6px 10px;cursor:pointer;font:600 12px Inter,sans-serif;color:#4a5b68}
.gc-hist ol{margin:0;padding:4px 10px 8px 28px;max-height:140px;overflow:auto;font:12px "JetBrains Mono",ui-monospace,monospace}
.gc-hist li{padding:2px 0;cursor:pointer}.gc-hist li:hover{color:#1b4f7a}
.gc-hint{margin:6px 2px 0;font-size:11px;color:#6b7a86}
.gc.fs{left:0!important;top:0!important;right:0;bottom:0;width:100vw;max-width:none;height:100vh;border-radius:0;display:none}
.gc.fs.open{display:flex;flex-direction:column}.gc.fs .gc-h{border-radius:0}.gc.fs .gc-b{flex:1;display:flex;flex-direction:column;max-width:1000px;width:100%;margin:0 auto}.gc.fs .gc-k{flex:1}.gc.fs .gc-row{flex:1}.gc.fs .gc-k button{height:auto;min-height:44px;font-size:16px}.gc.fs .gc-r{font-size:36px}
@media(max-width:560px){.gc{right:8px;left:8px!important;width:auto;top:70px}.gc-k button{height:38px;font-size:11px}.gc-row{gap:3px}.gc-k{gap:3px}}
`;
let el, inp, res, hist, deg = true, ans = 0, mem = 0, justEval = false, H = [];
try { H = JSON.parse(localStorage.gc_hist || '[]').slice(0, 30); deg = localStorage.gc_deg !== '0'; } catch (e) {}

function build() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  el = document.createElement('div'); el.className = 'gc'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Scientific calculator');
  el.innerHTML = `<div class="gc-h"><b>Scientific Calculator</b><button type="button" data-g="fs" title="Full screen">⛶ Full screen</button><button type="button" data-g="x" title="Close (Esc)">✕</button></div>
  <div class="gc-b"><div class="gc-d"><div class="gc-top"><span class="gc-m"></span><span class="gc-dg"></span></div><input class="gc-e" aria-label="Expression" spellcheck="false" autocomplete="off"><div class="gc-r" aria-live="polite">0</div></div>
  <div class="gc-k">${K.map((r, ri) => `<div class="gc-row${ri ? '' : ' r1'}">${r.map(([l, a, c]) => a === '' ? `<div class="gc-dr"><label><input type="radio" name="gcdr" value="1">Deg</label><label><input type="radio" name="gcdr" value="0">Rad</label></div>` : `<button type="button" class="${c}" data-a="${a}">${l}</button>`).join('')}</div>`).join('')}</div>
  <details class="gc-hist"><summary>Calculation history</summary><ol></ol></details>
  <p class="gc-hint">x<sup>y</sup>: 2 ^ 10 · <sup>y</sup>√x: 27 yroot 3 · log<sub>y</sub>x: 8 logy 2 · Exp: 6.02E23 · mod: 17 mod 5</p></div>`;
  document.body.appendChild(el);
  inp = el.querySelector('.gc-e'); res = el.querySelector('.gc-r'); hist = el.querySelector('.gc-hist ol');
  el.querySelectorAll('input[name=gcdr]').forEach(r => { r.checked = (r.value === '1') === deg; r.onchange = () => { deg = r.value === '1'; try { localStorage.gc_deg = deg ? '1' : '0'; } catch (e) {} paintTop(); }; });
  el.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
  el.addEventListener('click', e => {
    const g = e.target.closest('[data-g]'); if (g) { if (g.dataset.g === 'x') close(); else { el.classList.toggle('fs'); } return; }
    const b = e.target.closest('[data-a]'); if (b) { press(b.dataset.a); inp.focus({ preventScroll: true }); }
    const li = e.target.closest('.gc-hist li'); if (li) { inp.value = li.dataset.e; justEval = false; live(); inp.focus(); }
  });
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); press('EQ'); }
    else if (e.key === 'Escape') { e.preventDefault(); if (el.classList.contains('fs')) el.classList.remove('fs'); else close(); }
    else if (e.key === 'Delete') { e.preventDefault(); press('C'); }
    else if (justEval && e.key.length === 1) { if (/[+\-*/^%×÷!]/.test(e.key)) inp.value = 'Ans'; else inp.value = ''; justEval = false; }
    e.stopPropagation();
  });
  inp.addEventListener('input', live);
  // drag
  const h = el.querySelector('.gc-h'); let dx = 0, dy = 0, drag = false;
  h.addEventListener('pointerdown', e => { if (e.target.closest('button') || el.classList.contains('fs')) return; drag = true; const r = el.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top; h.setPointerCapture(e.pointerId); });
  h.addEventListener('pointermove', e => { if (!drag) return; const x = Math.max(0, Math.min(innerWidth - 80, e.clientX - dx)), y = Math.max(0, Math.min(innerHeight - 40, e.clientY - dy)); el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.right = 'auto'; });
  h.addEventListener('pointerup', () => { drag = false; });
  paintTop(); paintHist();
}
function paintTop() { el.querySelector('.gc-dg').textContent = deg ? 'DEG' : 'RAD'; el.querySelector('.gc-m').textContent = mem ? 'M' : ''; }
function paintHist() { hist.innerHTML = H.map(x => `<li data-e="${x[0].replace(/"/g, '&quot;')}">${x[0].replace(/</g, '&lt;')} = <b>${x[1]}</b></li>`).join('') || '<li style="list-style:none;color:#8a98a3">No calculations yet</li>'; }
function cur() { try { const v = evaluate(inp.value, deg, ans); return isNaN(v) ? null : v; } catch (e) { return null; } }
function live() { if (!inp.value.trim()) { res.textContent = '0'; return; } const v = cur(); if (v != null) res.textContent = fmt(v); }
function ins(s) { if (justEval) { inp.value = /^[\s+\-−×÷^%!]|^ (mod|yroot|logy)/.test(s) ? 'Ans' : ''; justEval = false; } const a = inp.selectionStart ?? inp.value.length, b = inp.selectionEnd ?? a; inp.value = inp.value.slice(0, a) + s + inp.value.slice(b); const p = a + s.length; inp.setSelectionRange(p, p); live(); }
function press(a) {
  if (a.startsWith('i:')) return ins(a.slice(2));
  if (a.startsWith('f:')) { const f = a.slice(2); return ins((f === '√' || f === '∛' ? f : f) + '('); }
  switch (a) {
    case 'C': inp.value = ''; res.textContent = '0'; justEval = false; return;
    case 'BS': { if (justEval) { justEval = false; } const p = inp.selectionStart ?? inp.value.length; const w = /(asinh|acosh|atanh|sinh|cosh|tanh|asin|acos|atan|sin|cos|tan|log2|log|ln|abs|Ans| mod | yroot | logy )\(?$/.exec(inp.value.slice(0, p)); const n = w ? w[0].length : 1; inp.value = inp.value.slice(0, Math.max(0, p - n)) + inp.value.slice(p); inp.setSelectionRange(Math.max(0, p - n), Math.max(0, p - n)); live(); return; }
    case 'NEG': { const v = inp.value.trim(); if (justEval || !v) { inp.value = v ? '-(' + (justEval ? 'Ans' : v) + ')' : '-'; justEval = false; } else if (/^-\(.*\)$/.test(v)) inp.value = v.slice(2, -1); else inp.value = '-(' + v + ')'; live(); return; }
    case 'INV': { const v = inp.value.trim(); inp.value = '1/(' + (justEval || !v ? 'Ans' : v) + ')'; justEval = false; live(); return; }
    case 'MC': mem = 0; paintTop(); return;
    case 'MR': return ins(fmt(mem).replace('e', 'E'));
    case 'MS': case 'M+': case 'M-': { const v = inp.value.trim() ? cur() : ans; if (v == null) return err(); mem = a === 'MS' ? v : a === 'M+' ? mem + v : mem - v; paintTop(); return; }
    case 'EQ': {
      const e = inp.value.trim(); if (!e) return;
      let v; try { v = evaluate(e, deg, ans); } catch (x) { return err(x.message); }
      const s = fmt(v); res.textContent = s; if (s === 'Math Error') return;
      ans = v; justEval = true; H.unshift([e, s]); H = H.slice(0, 30); try { localStorage.gc_hist = JSON.stringify(H); } catch (x) {} paintHist(); return;
    }
  }
}
function err(m) { res.textContent = m && /Unknown|Bad|Incomplete/.test(m) ? 'Syntax Error' : 'Math Error'; }
function open() { if (!el) build(); el.classList.add('open'); setTimeout(() => inp.focus({ preventScroll: true }), 30); }
function close() { if (el) el.classList.remove('open', 'fs'); }
function toggle() { if (el && el.classList.contains('open')) close(); else open(); }
window.GCalc = { open, close, toggle, _eval: (s, d = true, a = 0) => evaluate(s, d, a), _fmt: fmt };
})();
