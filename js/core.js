/* core.js: maths typesetting, statistics functions, number formatting, small drawings.
   Plain scripts (no build step) so the site opens by double-clicking index.html. */
const R = String.raw;

/* ---------- tiny TeX to MathML ---------- */
const TEX_SYM = {
  mu: 'μ', sigma: 'σ', pi: 'π', Phi: 'Φ', varphi: 'φ', phi: 'φ', alpha: 'α', beta: 'β', theta: 'θ', rho: 'ρ', epsilon: 'ε', infty: '∞'
};
const TEX_OP = {
  times: '×', cdot: '·', pm: '±', mp: '∓', le: '≤', ge: '≥', ne: '≠', approx: '≈', to: '→', Rightarrow: '⇒', sim: '∼', ldots: '…', div: '÷', checkmark: '✓'
};
const UNARY = /(^|[(=<>,[{|+\-^_]|\\(approx|pm|mp|le|ge|ne|times|cdot|to|Rightarrow|sim|quad|[,;!]))\s*$/;   // a minus sign after one of these is a sign, not a subtraction
const xesc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function tex(src) {
  let i = 0;
  const s = src;
  const wrap = a => a.length === 1 ? a[0] : '<mrow>' + a.join('') + '</mrow>';
  function ws() { while (i < s.length && /\s/.test(s[i])) i++; }
  function arg() { // one {group} or a single atom
    ws();
    if (s[i] === '{') { i++; const r = row('}'); i++; return wrap(r); }
    return atom();
  }
  function raw() { ws(); i++; let d = 1, o = ''; while (i < s.length) { if (s[i] === '{') d++; if (s[i] === '}' && --d === 0) { i++; break; } o += s[i++]; } return o; }
  function atom() {
    ws();
    const c = s[i];
    if (c === '\\') {
      i++;
      if (/[,;! ]/.test(s[i])) { const k = s[i++]; return `<mspace width="${k === ';' ? '.5em' : '.2em'}"/>`; }
      if (/[{}%|]/.test(s[i])) return `<mo stretchy="false">${s[i++]}</mo>`;
      let w = ''; while (/[a-zA-Z]/.test(s[i] || '')) w += s[i++];
      if (w === 'frac') { const a = arg(), b = arg(); return `<mfrac>${a}${b}</mfrac>`; }
      if (w === 'sqrt') return `<msqrt>${arg()}</msqrt>`;
      if (w === 'bar') return `<mover accent="true">${arg()}<mo stretchy="false">¯</mo></mover>`;
      if (w === 'hat') return `<mover accent="true">${arg()}<mo stretchy="false">^</mo></mover>`;
      if (w === 'text') return `<mtext>${xesc(raw()).replace(/^ | $/g, '&nbsp;')}</mtext>`;
      if (w === 'mathrm') return `<mi mathvariant="normal">${xesc(raw())}</mi>`;
      if (w === 'sum') return '<mo largeop="false" lspace="0" rspace=".12em">∑</mo>';
      if (w === 'quad') return '<mspace width="1.2em"/>';
      if (w === 'left') {
        ws(); let o = s[i++]; if (o === '\\') o = s[i++];
        const r = []; let close = ')';
        while (i < s.length) {
          ws();
          if (s.startsWith('\\right', i)) { i += 6; ws(); close = s[i++]; if (close === '\\') close = s[i++]; break; }
          r.push(scripted());
        }
        const f = (x, form) => x === '.' ? '' : `<mo form="${form}" stretchy="true">${xesc(x)}</mo>`;
        return `<mrow>${f(o, 'prefix')}${r.join('')}${f(close, 'postfix')}</mrow>`;
      }
      if (TEX_SYM[w]) return `<mi>${TEX_SYM[w]}</mi>`;
      if (TEX_OP[w]) return `<mo>${TEX_OP[w]}</mo>`;
      return `<mtext>\\${w}</mtext>`;
    }
    const num = /^(\d{1,3}(,\d{3})+(?!\d)(\.\d+)?|\d+(\.\d+)?|\.\d+)/.exec(s.slice(i));
    if (num) { i += num[0].length; return `<mn>${num[0]}</mn>`; }
    i++;
    if (/[a-zA-Z]/.test(c)) return `<mi>${c}</mi>`;
    if (c === '-') return UNARY.test(s.slice(0, i - 1)) ? '<mo form="prefix" lspace="0" rspace="0">−</mo>' : '<mo>−</mo>';
    if (c === '|') return '<mo stretchy="false" lspace=".05em" rspace=".05em">|</mo>';
    if ('()[]'.includes(c)) return `<mo stretchy="false" lspace="0" rspace="0">${c}</mo>`;
    if (c === ',') return '<mo separator="true">,</mo>';
    if (c === '%') return '<mtext>%</mtext>';
    return `<mo>${xesc(c)}</mo>`;
  }
  function scripted() {
    let b = atom(), sub, sup;
    for (;;) {
      ws();
      if (s[i] === '_' && !sub) { i++; sub = arg(); } else if (s[i] === '^' && !sup) { i++; sup = arg(); } else break;
    }
    if (sub && sup) return `<msubsup>${b}${sub}${sup}</msubsup>`;
    if (sub) return `<msub>${b}${sub}</msub>`;
    if (sup) return `<msup>${b}${sup}</msup>`;
    return b;
  }
  function row(end) { const r = []; for (;;) { ws(); if (i >= s.length || (end && s[i] === end)) break; r.push(scripted()); } return r; }
  return row().join('');
}
const texCache = {};
/* long inline working may wrap before =, ⇒, ≈ or a wide gap, so it never runs off a phone screen */
function pieces(s) {
  const out = []; let d = 0, from = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\') {
      const w = /^\\([a-zA-Z]+|.)/.exec(s.slice(i))[0];
      if (w === '\\left') d++; else if (w === '\\right') d--;
      else if (d === 0 && i > from && /^\\(Rightarrow|approx|quad)$/.test(w)) { out.push(s.slice(from, i)); from = i; }
      i += w.length - 1; if (w === '\\left' || w === '\\right') i++;
    } else if ('{(['.includes(c)) d++; else if ('})]'.includes(c)) d = Math.max(0, d - 1);
    else if (c === '=' && d === 0 && i > from + (from ? 0 : 14) && !/\\(Rightarrow|quad)\s*$/.test(s.slice(from, i))) { out.push(s.slice(from, i)); from = i; }
  }
  out.push(s.slice(from)); return out.filter(x => x.trim());
}
const M = (s, block) => texCache[(block ? 'b' : 'i') + s] || (texCache[(block ? 'b' : 'i') + s] = block ? `<math display="block"><mrow>${tex(s)}</mrow></math>` : pieces(s).map(p => `<math><mrow>${tex(p).replace(/^<mo>/, '<mo form="infix">')}</mrow></math>`).join('<wbr>'));
/* text with $maths$ and **bold** */
const md = s => String(s)
  .split(/(\$\$[^$]+\$\$|\$[^$]+\$)/)
  .map((p, i) => (i % 2 ? (p[1] === '$' ? M(p.slice(2, -2), true) : M(p.slice(1, -1))) : p.replace(/sₓ/g, 's_x').replace(/\b([absr])_(yx|xy|vu|uv|x|y)\b/g, (m, a, b) => M(`${a}_{${b}}`)))) // plain b_yx or s_y in a sentence also gets a real subscript
  .join('').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');

/* ---------- statistics ---------- */
const pdf = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
function Phi(z) {
  if (z < -8) return 0; if (z > 8) return 1;
  let t = z, s = z;
  for (let k = 3; k < 400; k += 2) { t *= z * z / k; s += t; if (Math.abs(t) < 1e-17) break; }
  return 0.5 + s * pdf(z);
}
function invPhi(p) {
  let lo = -8, hi = 8;
  for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (Phi(m) < p) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
const sum = a => a.reduce((x, y) => x + y, 0);
const mean = a => sum(a) / a.length;
const popVar = a => { const m = mean(a); return sum(a.map(v => (v - m) ** 2)) / a.length; };

/* ---------- numbers as text ---------- */
const rnd = (x, d) => { const k = 10 ** d; return Math.round((x + Number.EPSILON * Math.sign(x)) * k) / k; };
const fx = (x, d) => { const t = rnd(x, d).toFixed(d); return /^-0\.?0*$/.test(t) ? t.slice(1) : t; };   // fixed decimals
const nt = (x, d = 4) => String(+fx(x, d));                                                          // trimmed
const pr = x => (String(x)[0] === '-' ? `(${x})` : `${x}`);                                            // wrap negatives
const sg = x => (String(x)[0] === '-' ? `- ${String(x).slice(1)}` : `+ ${x}`);                         // signed join

/* fractions */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
class Fr {
  constructor(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); this.n = n / g; this.d = d / g; }
  add(o) { return new Fr(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return new Fr(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new Fr(this.n * o.n, this.d * o.d); }
  get v() { return this.n / this.d; }
  get t() { return this.d === 1 ? `${this.n}` : `${this.n}/${this.d}`; }                                // plain text
  get x() { return this.d === 1 ? `${this.n}` : `${this.n < 0 ? '-' : ''}\\frac{${Math.abs(this.n)}}{${this.d}}`; } // TeX
}

/* ---------- drawings ---------- */
/* Bell curve sketch. regions: list of [from,to] in z units (null = infinity). marks: [{z,t}] */
function bell({ regions = [], marks = [], w = 330, h = 128, label = '' }) {
  const L = 14, B = h - 34, T = 10, X = z => L + (z + 3.6) / 7.2 * (w - 2 * L), Y = z => B - pdf(z) / 0.3989 * (B - T);
  const path = (a, b) => { let d = ''; for (let k = 0; k <= 60; k++) { const z = a + (b - a) * k / 60; d += (k ? 'L' : 'M') + X(z).toFixed(1) + ' ' + Y(z).toFixed(1); } return d; };
  const cl = z => Math.max(-3.6, Math.min(3.6, z));
  let o = `<svg class="bell" viewBox="0 0 ${w} ${h}" role="img" aria-label="${xesc(label || 'Normal curve sketch')}">`;
  regions.forEach(([a, b]) => { a = a == null ? -3.6 : cl(a); b = b == null ? 3.6 : cl(b); o += `<path class="area" d="${path(a, b)}L${X(b).toFixed(1)} ${B}L${X(a).toFixed(1)} ${B}Z"/>`; });
  o += `<path class="line" d="${path(-3.6, 3.6)}"/><path class="axis" d="M${L} ${B}H${w - L}"/>`;
  const ms = [...marks].sort((p, q) => p.z - q.z); let last = -99, row = 0;
  ms.forEach(m => { const x = X(cl(m.z)); row = x - last < 46 && row === 0 ? 1 : 0; last = x; o += `<path class="tick" d="M${x.toFixed(1)} ${Y(cl(m.z)).toFixed(1)}V${B + 4}"/><text x="${x.toFixed(1)}" y="${B + 16 + row * 13}" text-anchor="middle">${xesc(m.t)}</text>`; });
  return o + '</svg>';
}

/* plain table. rows: array of arrays. opts.foot = totals row, opts.head = header row, opts.mark = column index to tint */
function table(head, rows, foot, cls = '') {
  const c = (t, tag) => `<${tag}>${md(t)}</${tag}>`;
  return `<div class="tw"><table class="${cls}">${head ? `<thead><tr>${head.map(h => c(h, 'th')).join('')}</tr></thead>` : ''}<tbody>${rows.map(r => `<tr>${r.map(v => c(v, 'td')).join('')}</tr>`).join('')}</tbody>${foot ? `<tfoot><tr>${foot.map(v => c(v, 'td')).join('')}</tr></tfoot>` : ''}</table></div>`;
}
/* small static scatter sketch */
function miniScatter(pts, line, cap) {
  const X = x => 14 + x * 112, Y = y => 96 - y * 84;
  return `<figure class="ms"><svg viewBox="0 0 140 108" role="img" aria-label="${xesc(cap)}"><path class="axis" d="M12 8V98H132"/>${line ? `<path class="line2" d="M${X(line[0])} ${Y(line[1])}L${X(line[2])} ${Y(line[3])}"/>` : ''}${pts.map(p => `<circle class="dot" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3.4"/>`).join('')}</svg><figcaption>${cap}</figcaption></figure>`;
}
