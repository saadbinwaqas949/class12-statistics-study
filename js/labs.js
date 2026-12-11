/* labs.js: live pictures of the main formulas. Each lab redraws from its state on every change. */
const LABS = {};
const mk = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function slider(host, { label, min, max, step, val, fmt = v => nt(v, 3), on }) {
  const e = mk(`<label class="sl"><span class="sl-l">${md(label)}</span><output>${fmt(val)}</output><input type="range" min="${min}" max="${max}" step="${step}" value="${val}" aria-label="${label.replace(/[$\\{}]/g, '')}"></label>`), i = e.querySelector('input'), o = e.querySelector('output');
  i.addEventListener('input', () => { o.textContent = fmt(+i.value); on(+i.value); }); host.append(e);
  return { set(v) { i.value = v; o.textContent = fmt(+v); }, range(a, b, s) { i.min = a; i.max = b; i.step = s; }, el: e };
}
function seg(host, opts, val, on, label) {
  const e = mk(`<div class="seg" role="group" aria-label="${label}">${opts.map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === val}">${t}</button>`).join('')}</div>`);
  e.addEventListener('click', v => { const b = v.target.closest('button'); if (!b) return; e.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); on(b.dataset.k); });
  host.append(e); return { set(k) { e.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.k === k)); } };
}
/* svg that always matches its box in real pixels, so text never shrinks on a phone */
function stage(host, height, draw) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'stage'); host.append(s);
  const api = { svg: s, w: 0, h: height, redraw() { api.w = Math.max(280, host.clientWidth); s.setAttribute('viewBox', `0 0 ${api.w} ${height}`); s.style.height = height + 'px'; draw(api.w, height, s); } };
  new ResizeObserver(() => { if (Math.abs(host.clientWidth - api.w) > 1) api.redraw(); }).observe(host); return api;
}
const curveD = (f, x0, x1, X, Y, n = 120) => { let d = ''; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); } return d; };
const txt = (x, y, t, a = 'middle', c = '') => `<text class="${c}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}">${t}</text>`;
const work = (el, lines) => { el.innerHTML = lines.map(l => `<p>${md(l)}</p>`).join(''); };
const big = (el, v, t) => { el.innerHTML = `<strong>${v}</strong><span>${md(t)}</span>`; };

/* ==================== chapter 10 ==================== */
LABS.area = {
  ch: 10, t: 'Area machine', d: 'Drag the two handles on the curve. Watch the shaded area, the z-scores and the formula change together.',
  guess: { q: 'Before you touch anything: if σ doubles, what happens to the peak?', o: ['It gets higher', 'It gets lower'], a: 1, e: 'The area must stay 1. A wider curve has to be lower. Move the σ slider and see.' },
  run(h) {
    const P = { marks: ['Exam marks', 50, 10, 0, 100, .5], boys: ['Boys’ height (cm)', 150.3, 5, 125, 175, .1], iq: ['IQ', 100, 10, 50, 150, .5], wash: ['Washers (mm)', 5.05, .05, 4.85, 5.25, .005] };
    let c, s = { k: 'bt' };
    const top = mk('<div class="ctl"></div>'), pic = mk('<div></div>'), ctl = mk('<div class="ctl grid"></div>'), out = mk('<div class="read"></div>'), w = mk('<div class="work"></div>'); h.append(top, pic, out, ctl, w);
    seg(top, Object.entries(P).map(([k, v]) => [k, v[0]]), 'marks', k => load(k), 'Example');
    seg(top, [['lt', 'less than a'], ['gt', 'more than a'], ['bt', 'between'], ['out', 'outside']], 'bt', k => { s.k = k; go(); }, 'Area shape');
    const sMu = slider(ctl, { label: R`centre $\mu$`, min: 0, max: 1, step: .1, val: 0, on: v => { s.mu = v; go(); } }), sSd = slider(ctl, { label: R`spread $\sigma$`, min: 0, max: 1, step: .1, val: 0, on: v => { s.sd = v; go(); } });
    const sA = slider(ctl, { label: 'a', min: 0, max: 1, step: .1, val: 0, on: v => { s.a = Math.min(v, s.b); go(); } }), sB = slider(ctl, { label: 'b', min: 0, max: 1, step: .1, val: 0, on: v => { s.b = Math.max(v, s.a); go(); } });
    let X;
    const st = stage(pic, 290, (W, H, svg) => {
      const L = 14, B = H - 62, [, , , lo, hi] = c, ref = .3989 / ((hi - lo) / 20); X = v => L + (v - lo) / (hi - lo) * (W - 2 * L);
      const f = v => pdf((v - s.mu) / s.sd) / s.sd, Y = v => B - v / ref * (B - 22), ar = (p, q) => `<path class="area" d="${curveD(f, p, q, X, Y)}L${X(q)} ${B}L${X(p)} ${B}Z"/>`;
      const two = s.k === 'bt' || s.k === 'out', rg = { lt: [[lo, s.a]], gt: [[s.a, hi]], bt: [[s.a, s.b]], out: [[lo, s.a], [s.b, hi]] }[s.k];
      let o = rg.map(r => ar(...r)).join('') + `<path class="line" d="${curveD(f, lo, hi, X, Y)}"/><path class="axis" d="M${L} ${B}H${W - L}"/>`;
      const stp = W < 480 ? 2 : 1;
      for (let z = -3; z <= 3; z += stp) { const v = s.mu + z * s.sd; if (v < lo || v > hi) continue; o += `<path class="grid" d="M${X(v)} ${B}v5"/>${txt(X(v), B + 19, nt(v, 3), 'middle', 'dim')}${txt(X(v), B + 34, 'z = ' + z, 'middle', 'dim')}`; }
      o += `<path class="mean" d="M${X(s.mu)} ${B}V${Y(f(s.mu))}"/>`;
      [['a', s.a]].concat(two ? [['b', s.b]] : []).forEach(([n, v]) => { const hx = X(v), hy = Math.max(26, Y(f(v)) - 4); o += `<g class="hand" data-h="${n}"><path d="M${hx} ${B}V${hy}"/><circle cx="${hx}" cy="${hy}" r="13"/>${txt(hx, hy + 5, n)}</g>`; });
      svg.innerHTML = o + txt(W / 2, H - 6, 'top numbers: X scale. lower numbers: z scale.', 'middle', 'dim'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Normal curve with shaded area');
    });
    let drag = null; st.svg.addEventListener('pointerdown', e => { const r = st.svg.getBoundingClientRect(), v = c[3] + (e.clientX - r.left - 14) / (st.w - 28) * (c[4] - c[3]); drag = (s.k === 'lt' || s.k === 'gt') ? 'a' : Math.abs(v - s.a) < Math.abs(v - s.b) ? 'a' : 'b'; st.svg.setPointerCapture(e.pointerId); mv(e); });
    const mv = e => { if (!drag) return; const r = st.svg.getBoundingClientRect(); let v = c[3] + (e.clientX - r.left - 14) / (st.w - 28) * (c[4] - c[3]); v = rnd(Math.round(v / c[5]) * c[5], 4); v = clamp(v, c[3], c[4]); if (drag === 'a') s.a = (s.k === 'bt' || s.k === 'out') ? Math.min(v, s.b) : v; else s.b = Math.max(v, s.a); go(); };
    st.svg.addEventListener('pointermove', mv); st.svg.addEventListener('pointerup', () => drag = null); st.svg.addEventListener('pointercancel', () => drag = null);
    function go() {
      const za = +fx((s.a - s.mu) / s.sd, 2), zb = +fx((s.b - s.mu) / s.sd, 2), two = s.k === 'bt' || s.k === 'out', q = zs(s.k, za, zb), A = [nt(s.a, 3), nt(s.b, 3), nt(s.mu, 3), nt(s.sd, 3)];
      sMu.set(s.mu); sSd.set(s.sd); sA.set(s.a); sB.set(s.b); sB.el.hidden = !two; st.redraw();
      big(out, fx(100 * q.ans, 2) + '%', { lt: `of the area is below ${A[0]}`, gt: `of the area is above ${A[0]}`, bt: `of the area is between ${A[0]} and ${A[1]}`, out: `of the area is outside ${A[0]} to ${A[1]}` }[s.k]);
      work(w, [R`$z_a=\frac{${A[0]}-${A[2]}}{${A[3]}}=${fx(za, 2)}$` + (two ? R`$\quad z_b=\frac{${A[1]}-${A[2]}}{${A[3]}}=${fx(zb, 2)}$` : ''), q.l[0], (q.l[1] || '') + ' ' + q.a]);
    }
    function load(k) { c = P[k]; const [, mu, sd, lo, hi, g] = c, d = hi - lo; Object.assign(s, { mu, sd, a: rnd(mu - sd, 3), b: rnd(mu + sd, 3) }); sMu.range(lo + d * .25, hi - d * .25, g); sSd.range(d / 20, d / 6, g); sA.range(lo, hi, g); sB.range(lo, hi, g); go(); }
    load('marks');
  }
};
LABS.ztable = {
  ch: 10, t: 'Read the area table', d: 'Move z and see which row and column to use.',
  guess: { q: R`$\Phi(0)$ is the area left of the centre. What must it be?`, o: ['0', '0.5', '1'], a: 1, e: 'Half the curve is on the left of 0.' },
  run(h) {
    const ctl = mk('<div class="ctl"></div>'), say = mk('<div class="read"></div>'), box = mk('<div></div>'), pic = mk('<div class="center"></div>'); h.append(ctl, say, box, pic); let z = 1.46;
    const sl = slider(ctl, { label: 'z', min: -3.09, max: 3.09, step: .01, val: z, fmt: v => fx(v, 2), on: v => { z = v; go(); } });
    const pre = mk(`<div class="chips"><span>Famous values:</span>${[-1.96, -.67, 0, 1, 1.28, 1.64, 1.96, 2.33, 2.58].map(v => `<button type="button">${fx(v, 2)}</button>`).join('')}</div>`); pre.onclick = e => { if (e.target.tagName === 'BUTTON') { z = +e.target.textContent; sl.set(z); go(); } }; ctl.append(pre);
    function go() {
      const neg = z < -1e-9, a = Math.round(Math.abs(z) * 100), row = Math.floor(a / 10), col = a % 10, sg1 = neg ? -1 : 1, rows = []; for (let r = row - 2; r <= row + 2; r++) if (r >= 0 && r <= 30) rows.push(r); if (neg) rows.reverse();
      const name = r => (neg ? '−' : '') + fx(r / 10, 1);
      box.innerHTML = `<div class="tw"><table class="num zt"><thead><tr><th>z</th>${[...Array(10).keys()].map(i => `<th class="${i === col ? 'hl' : ''}">.0${i}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><th class="${r === row ? 'hl' : ''}">${name(r)}</th>${[...Array(10).keys()].map(i => `<td class="${r === row && i === col ? 'hit' : r === row || i === col ? 'hl' : ''}">${fx(Phi(sg1 * (r * 10 + i) / 100), 5)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      big(say, fx(Phi(z), 5), R`$\Phi(${fx(z, 2)})$: go to row **${name(row)}**, then column **.0${col}**`);
      pic.innerHTML = bell({ regions: [[null, z]], marks: [{ z, t: fx(z, 2) }], w: 360, h: 150 });
    } go();
  }
};
LABS.inverse = {
  ch: 10, t: 'Area to value', d: 'Choose the area. The machine finds z first and x second, exactly like your answer should.',
  guess: { q: '"Top 10%" begins at the point with how much area below it?', o: ['0.10', '0.90', '0.45'], a: 1, e: '10% above leaves 90% below.' },
  run(h) {
    const s = { mu: 50, sd: 10, p: 10, k: 'above' }, top = mk('<div class="ctl"></div>'), pic = mk('<div></div>'), out = mk('<div class="read"></div>'), ctl = mk('<div class="ctl grid"></div>'), w = mk('<div class="work"></div>'); h.append(top, pic, out, ctl, w);
    seg(top, [['below', 'lowest'], ['above', 'top'], ['mid', 'middle']], 'above', k => { s.k = k; go(); }, 'Which area');
    slider(ctl, { label: 'area (%)', min: 1, max: 99, step: .5, val: 10, on: v => { s.p = v; go(); } }); slider(ctl, { label: R`$\mu$`, min: 20, max: 80, step: 1, val: 50, on: v => { s.mu = v; go(); } }); slider(ctl, { label: R`$\sigma$`, min: 2, max: 20, step: .5, val: 10, on: v => { s.sd = v; go(); } });
    const st = stage(pic, 210, (W, H, svg) => {
      const L = 14, B = H - 48, X = z => L + (z + 3.5) / 7 * (W - 2 * L), Y = v => B - v / .4 * (B - 12), z = s.z, rg = { below: [[-3.5, z]], above: [[z, 3.5]], mid: [[-z, z]] }[s.k], mark = s.k === 'mid' ? [-z, z] : [z];
      svg.innerHTML = rg.map(([a, b]) => `<path class="area" d="${curveD(pdf, a, b, X, Y)}L${X(b)} ${B}L${X(a)} ${B}Z"/>`).join('') + `<path class="line" d="${curveD(pdf, -3.5, 3.5, X, Y)}"/><path class="axis" d="M${L} ${B}H${W - L}"/>` + mark.map(m => `<path class="tick" d="M${X(m)} ${B}V${Y(pdf(m)) - 6}"/>${txt(X(m), B + 18, 'x = ' + nt(s.mu + m * s.sd, 2))}${txt(X(m), B + 36, 'z = ' + nt(m, 3), 'middle', 'dim')}`).join('');
    });
    function go() {
      const q = s.p / 100, below = s.k === 'below' ? q : s.k === 'above' ? 1 - q : (1 + q) / 2; s.z = +fx(invPhi(below), 3); st.redraw(); const x = s.mu + s.z * s.sd;
      big(out, s.k === 'mid' ? `${nt(s.mu - s.z * s.sd, 2)} to ${nt(x, 2)}` : nt(x, 2), { below: `the lowest ${nt(s.p)}% lies under this value`, above: `the top ${nt(s.p)}% starts here`, mid: `holds the middle ${nt(s.p)}%` }[s.k]);
      work(w, [{ below: `Area below $=${nt(below, 4)}$`, above: `Area below $=1-${nt(q, 4)}=${nt(below, 4)}$`, mid: R`Area below the upper point $=\frac{1+${nt(q, 4)}}{2}=${nt(below, 4)}$` }[s.k], R`$z=\Phi^{-1}(${nt(below, 4)})=${nt(s.z, 3)}$`, (s.k === 'mid' ? R`$x=${s.mu}\pm${nt(s.z, 3)}(${s.sd})$` : R`$x=\mu+\sigma z=${s.mu}+${s.sd}(${nt(s.z, 3)})=${nt(x, 2)}$`)]);
    } go();
  }
};
LABS.twopoint = {
  ch: 10, t: 'Two percentages find the curve', d: 'Two facts pin down one bell. Change a percentage and watch the only possible curve move.',
  guess: { q: '20% fail (below 30) and only 5.5% get above 60. Where is the mean?', o: ['Below 45', 'Exactly 45', 'Above 45'], a: 0, e: 'More people are below 30 than above 60, so the bell sits closer to 30.' },
  run(h) {
    const s = { x1: 30, p1: 20, x2: 60, p2: 5.5 }, pic = mk('<div></div>'), out = mk('<div class="read"></div>'), ctl = mk('<div class="ctl grid"></div>'), w = mk('<div class="work"></div>'); h.append(pic, out, ctl, w);
    const k = (key, label, a, b, st) => slider(ctl, { label, min: a, max: b, step: st, val: s[key], on: v => { s[key] = v; go(); } });
    k('x1', 'lower mark', 10, 45, 1); k('p1', '% below it', 1, 45, .5); k('x2', 'upper mark', 50, 90, 1); k('p2', '% above it', 1, 45, .5);
    const st = stage(pic, 230, (W, H, svg) => {
      const L = 14, B = H - 34, X = v => L + v / 100 * (W - 2 * L), f = v => pdf((v - s.mu) / s.sd) / s.sd, m = Math.max(f(s.mu), .02), Y = v => B - v / m * (B - 26);
      const ar = (a, b) => `<path class="area" d="${curveD(f, a, b, X, Y)}L${X(b)} ${B}L${X(a)} ${B}Z"/>`;
      svg.innerHTML = ar(0, s.x1) + ar(s.x2, 100) + `<path class="line" d="${curveD(f, 0, 100, X, Y)}"/><path class="axis" d="M${L} ${B}H${W - L}"/><path class="mean" d="M${X(s.mu)} ${B}V${Y(f(s.mu))}"/>` + txt(X(clamp(s.mu, 6, 94)), 16, 'μ = ' + fx(s.mu, 1)) + [[s.x1, s.p1 + '% below'], [s.x2, s.p2 + '% above']].map(([v, t], i) => `<path class="tick" d="M${X(v)} ${B}V${Y(f(v))}"/>${txt(X(v), B + 15, v)}${txt(X(v), B + 30, t, 'middle', 'dim')}`).join('');
    });
    function go() { const z1 = +fx(invPhi(s.p1 / 100), 4), z2 = +fx(invPhi(1 - s.p2 / 100), 4); s.sd = (s.x2 - s.x1) / (z2 - z1); s.mu = s.x1 - z1 * s.sd; st.redraw(); big(out, `μ = ${fx(s.mu, 2)}, σ = ${fx(s.sd, 2)}`, 'the only bell that fits both facts'); work(w, [R`$${s.x1}-\mu=${z1}\,\sigma\quad\text{and}\quad${s.x2}-\mu=${z2}\,\sigma$`, R`Subtract: $\sigma=\frac{${s.x2}-${s.x1}}{${z2}-(${z1})}=${fx(s.sd, 2)}$`, R`Put back: $\mu=${s.x1}-(${z1})(${fx(s.sd, 2)})=${fx(s.mu, 2)}$`]); }
    go();
  }
};

/* ==================== chapter 11 ==================== */
LABS.builder = {
  ch: 11, t: 'Build a sampling distribution', d: 'Type your own population. Add samples one by one and watch the table of means grow, then check the formula.',
  guess: { q: 'Population 2, 4, 6, 8 (mean 5). What will be the average of all sample means?', o: ['Less than 5', 'Exactly 5', 'More than 5'], a: 1, e: 'It is always exactly the population mean. Press "All samples" to check.' },
  run(h) {
    const s = { pop: [2, 4, 6, 8], n: 2, wr: 'w', st: 'mean', k: 0 }, top = mk('<div class="ctl"></div>'), out = mk('<div class="read"></div>'), pic = mk('<div></div>'), btn = mk('<div class="chips"></div>'), w = mk('<div class="work"></div>'), lst = mk('<div></div>'); h.append(top, btn, out, pic, w, lst);
    const inp = mk('<label class="inp"><span>Population</span><input type="text" inputmode="text" value="2, 4, 6, 8" aria-label="Population values"></label>'); top.append(inp);
    seg(top, [['1', 'n = 1'], ['2', 'n = 2'], ['3', 'n = 3']], '2', k => { s.n = +k; re(); }, 'Sample size'); seg(top, [['w', 'with replacement'], ['o', 'without']], 'w', k => { s.wr = k; re(); }, 'Replacement'); seg(top, [['mean', 'mean'], ['even', 'proportion of even'], ['vari', 'variance S²']], 'mean', k => { s.st = k; re(); }, 'Statistic');
    const err = mk('<p class="err" role="alert"></p>'); top.append(err);
    inp.querySelector('input').addEventListener('input', e => { const v = e.target.value.split(/[ ,]+/).filter(Boolean).map(Number); if (v.length < 2 || v.length > 7 || v.some(x => !Number.isInteger(x) || Math.abs(x) > 99)) { err.textContent = 'Use 2 to 7 whole numbers, separated by commas.'; return; } err.textContent = ''; s.pop = v; re(); });
    let t = 0; const bt = (l, f) => { const b = mk(`<button type="button">${l}</button>`); b.onclick = f; btn.append(b); };
    bt('Next sample', () => { s.k = Math.min(s.k + 1, all.length); go(); }); bt('Play', () => { clearInterval(t); if (s.k >= all.length) s.k = 0; t = setInterval(() => { if (!h.isConnected || s.k >= all.length) { clearInterval(t); return; } s.k++; go(); }, Math.max(40, 5000 / all.length)); }); bt('All samples', () => { clearInterval(t); s.k = all.length; go(); }); bt('Start again', () => { clearInterval(t); s.k = 0; go(); });
    let all = [], vals = [], F = [];
    const fn = () => (s.st === 'mean' ? STAT.mean : s.st === 'even' ? STAT.prop(even) : STAT.vari), show = v => (s.st === 'even' ? showP(v) : showV(v));
    const st = stage(pic, 210, (W, H, svg) => {
      const L = 34, B = H - 40, D = F.map(r => r.v), sl = (W - L - 12) / D.length, bw = Math.min(24, sl - 3), mx = Math.max(...F.map(r => r.f)), Y = v => B - v / mx * (B - 22), cnt = {}; vals.slice(0, s.k).forEach(v => cnt[v.t] = (cnt[v.t] || 0) + 1);
      const last = s.k ? vals[s.k - 1].t : null; let o = '';
      for (let i = 0; i <= 4; i++) { const g = Math.round(mx * i / 4); o += `<path class="grid" d="M${L} ${Y(g)}H${W - 8}"/>${txt(L - 6, Y(g) + 4, g, 'end', 'dim')}`; }
      D.forEach((v, i) => { const x = L + sl * i + (sl - bw) / 2, c = cnt[v.t] || 0, f = F[i].f; o += `<path class="ghost" d="M${x} ${B}V${Y(f)}h${bw}V${B}"/>`; if (c) { const y = Y(c), r = Math.min(4, (B - y)); o += `<path class="bar1 ${v.t === last && s.k < vals.length ? 'now' : ''}" d="M${x} ${B}V${y + r}q0 -${r} ${r} -${r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${B}Z"/>`; } if (sl > 26 || i % 2 === 0) o += txt(x + bw / 2, B + 17, show(v)); });
      svg.innerHTML = o + `<path class="axis" d="M${L} ${B}H${W - 8}"/>` + txt((W + L) / 2, H - 6, { mean: 'sample mean', even: 'proportion of even numbers', vari: 'sample variance' }[s.st], 'middle', 'dim');
    });
    function re() { clearInterval(t); s.n = Math.min(s.n, s.wr === 'o' ? s.pop.length : 3); all = samples(s.pop, s.n, s.wr === 'w'); vals = all.map(fn()); F = freq(vals); s.k = 0; go(); }
    function go() {
      st.redraw(); const N = s.pop.length, T = all.length, done = s.k === T, cur = s.k ? all[s.k - 1] : null;
      big(out, `${s.k} of ${T}`, cur ? `last sample (${cur.join(', ')}) gives **${show(vals[s.k - 1])}**` : `samples drawn. Press "Next sample".`);
      const D = dist(vals, 'x', show), p = new Fr(s.pop.filter(even).length, N), mu = s.st === 'even' ? p : new Fr(sum(s.pop), N), V = s.st === 'even' ? p.mul(new Fr(1).sub(p)) : new Fr(sum(s.pop.map(x => x * x)), N).sub(mu.mul(mu)), c = s.wr === 'w' ? new Fr(1) : new Fr(N - s.n, Math.max(1, N - 1)), vf = V.mul(new Fr(1, s.n)).mul(c);
      if (!done) { w.innerHTML = '<p>Outlines show where the bars will finish. Add all the samples to see the check.</p>'; lst.innerHTML = ''; return; }
      const S = s.st === 'even' ? 'P' : R`\bar{X}`, sp = s.st === 'even' ? R`\pi(1-\pi)` : R`\sigma^2`;
      work(w, s.st === 'vari' ? [R`From the table: mean of $S^2=${fx(D.E.v, 4)}$. Population variance: $\sigma^2=${fx(V.v, 4)}$`, s.wr === 'w' ? R`Formula: $\frac{n-1}{n}\sigma^2=\frac{${s.n - 1}}{${s.n}}(${fx(V.v, 4)})=${fx(V.v * (s.n - 1) / s.n, 4)}\;\checkmark$` : R`Formula: $\frac{N}{N-1}\cdot\frac{n-1}{n}\sigma^2=\frac{${N}}{${N - 1}}\cdot\frac{${s.n - 1}}{${s.n}}(${fx(V.v, 4)})=${fx(V.v * (s.n - 1) / s.n * N / (N - 1), 4)}\;\checkmark$`]
        : [R`Centre. Table: $${fx(D.E.v, 4)}$. Population: $${fx(mu.v, 4)}\;\checkmark$`, R`Variance. Table: $${fx(D.V.v, 4)}$. Formula: $\frac{${sp}}{n}${s.wr === 'w' ? '' : R`\left(\frac{N-n}{N-1}\right)`}=\frac{${fx(V.v, 4)}}{${s.n}}${s.wr === 'w' ? '' : R`\left(\frac{${N - s.n}}{${N - 1}}\right)`}=${fx(vf.v, 4)}\;\checkmark$`]);
      lst.innerHTML = `<details><summary>See all ${T} samples</summary>${listing(all, fn(), show, 'Bold number = value of the statistic.')}</details>`;
    } re();
  }
};
LABS.clt = {
  ch: 11, t: 'Any population, normal means', d: 'Choose a strange population. Draw many samples and see the bell appear.',
  guess: { q: 'The population is badly skewed. With n = 30, the sample means will look', o: ['just as skewed', 'nearly like a bell'], a: 1, e: 'That is the central limit theorem. Choose "skewed", set n to 30 and draw 1000.' },
  run(h) {
    const P = { flat: ['flat', Array(21).fill(1)], skew: ['skewed', [...Array(21).keys()].map(i => Math.exp(-i / 3.5))], two: ['two humps', [...Array(21).keys()].map(i => Math.exp(-((i - 3) ** 2) / 5) + Math.exp(-((i - 17) ** 2) / 5))] };
    const s = { p: 'skew', n: 5, m: [] }, top = mk('<div class="ctl"></div>'), pic = mk('<div></div>'), btn = mk('<div class="chips"></div>'), out = mk('<div class="read"></div>'), w = mk('<div class="work"></div>'); h.append(top, btn, pic, out, w); let W8, mu, sd, cum;
    seg(top, Object.entries(P).map(([k, v]) => [k, v[0]]), 'skew', k => { s.p = k; re(); }, 'Population shape'); slider(top, { label: 'sample size n', min: 1, max: 50, step: 1, val: 5, on: v => { s.n = v; re(); } });
    const draw1 = () => { let t = 0; for (let i = 0; i < s.n; i++) { const r = Math.random(); t += cum.findIndex(c => r <= c); } return t / s.n; };
    [['Draw 1 sample', 1], ['Draw 100', 100], ['Draw 1000', 1000]].forEach(([l, k]) => { const b = mk(`<button type="button">${l}</button>`); b.onclick = () => { for (let i = 0; i < k; i++) s.m.push(draw1()); go(); }; btn.append(b); }); const c = mk('<button type="button">Clear</button>'); c.onclick = () => { s.m = []; go(); }; btn.append(c);
    const st = stage(pic, 300, (W, H, svg) => {
      const L = 14, X = v => L + (v + .5) / 21 * (W - 2 * L), B1 = 92, B2 = H - 24, mw = Math.max(...W8), bw = (W - 2 * L) / 21 - 2; let o = txt(L, 12, 'population', 'start', 'dim') + txt(L, 124, 'means of the samples (simulated)', 'start', 'dim');
      W8.forEach((v, i) => { const y = B1 - v / mw * 72; o += `<rect class="bar2" x="${X(i) - bw / 2}" y="${y}" width="${bw}" height="${B1 - y}" rx="2"/>`; });
      const se = sd / Math.sqrt(s.n), bin = Math.max(1 / s.n, se / 3), k = Math.max(1, Math.round(bin * s.n)) / s.n, cnt = new Map(); s.m.forEach(v => { const b = Math.floor((v + 1e-9) / k); cnt.set(b, (cnt.get(b) || 0) + 1); });
      const N = s.m.length || 1, peak = Math.max(.42 * k / se, ...[...cnt.values()].map(v => v / N)), Y = v => B2 - v / peak * (B2 - 138);
      cnt.forEach((v, b) => { const x0 = X(b * k - .5 / s.n), x1 = X((b + 1) * k - .5 / s.n); o += `<rect class="bar1" x="${x0 + .7}" y="${Y(v / N)}" width="${Math.max(1, x1 - x0 - 1.4)}" height="${B2 - Y(v / N)}"/>`; });
      o += `<path class="line2" d="${curveD(v => pdf((v - mu) / se) / se * k, clamp(mu - 4 * se, 0, 20), clamp(mu + 4 * se, 0, 20), X, Y)}"/>`;
      [B1, B2].forEach(b => o += `<path class="axis" d="M${L} ${b}H${W - L}"/>`); for (let v = 0; v <= 20; v += 5) o += txt(X(v), B2 + 17, v, 'middle', 'dim'); svg.innerHTML = o;
    });
    function re() { const a = P[s.p][1], t = sum(a); W8 = a.map(v => v / t); mu = sum(W8.map((v, i) => v * i)); sd = Math.sqrt(sum(W8.map((v, i) => v * i * i)) - mu * mu); let q = 0; cum = W8.map(v => q += v); cum[20] = 1; s.m = []; go(); }
    function go() { st.redraw(); const m = s.m; big(out, m.length.toLocaleString('en-US'), m.length ? `samples drawn. Their means average **${fx(mean(m), 2)}** with spread **${m.length > 1 ? fx(Math.sqrt(popVar(m)), 2) : '0'}**` : 'samples so far. Draw some.'); work(w, [R`Theory says: centre $\mu=${fx(mu, 2)}$ and spread $\frac{\sigma}{\sqrt{n}}=\frac{${fx(sd, 2)}}{\sqrt{${s.n}}}=${fx(sd / Math.sqrt(s.n), 2)}$`, 'The line is the normal curve with that centre and spread. The bars are your samples.']); }
    re();
  }
};
LABS.se = {
  ch: 11, t: 'Standard error dial', d: 'The low wide curve shows single values. The tall thin curve shows sample means. Change n.',
  guess: { q: 'You want the standard error to be half as big. How many times bigger must n be?', o: ['2 times', '4 times', '8 times'], a: 1, e: 'n is under a root, and √4 = 2. Try n = 9 and then n = 36.' },
  run(h) {
    const s = { sd: 12, n: 9, N: 100, f: 'inf' }, top = mk('<div class="ctl"></div>'), pic = mk('<div></div>'), out = mk('<div class="read"></div>'), ctl = mk('<div class="ctl grid"></div>'), w = mk('<div class="work"></div>'); h.append(top, pic, out, ctl, w);
    seg(top, [['inf', 'with replacement / infinite'], ['fin', 'without replacement from N']], 'inf', k => { s.f = k; go(); }, 'Population'); slider(ctl, { label: R`$\sigma$`, min: 4, max: 20, step: 1, val: 12, on: v => { s.sd = v; go(); } }); slider(ctl, { label: 'n', min: 1, max: 100, step: 1, val: 9, on: v => { s.n = v; go(); } }); const sN = slider(ctl, { label: 'N', min: 10, max: 500, step: 10, val: 100, on: v => { s.N = v; go(); } });
    const st = stage(pic, 230, (W, H, svg) => {
      const L = 14, B = H - 24, X = v => L + v / 100 * (W - 2 * L), se = Math.max(s.se, .25), f = d => v => pdf((v - 50) / d) / d, m = Math.max(f(se)(50), .04), Y = v => B - v / m * (B - 16);
      svg.innerHTML = `<path class="area2" d="${curveD(f(s.sd), 0, 100, X, Y)}L${X(100)} ${B}L${X(0)} ${B}Z"/><path class="line2" d="${curveD(f(s.sd), 0, 100, X, Y)}"/><path class="area" d="${curveD(f(se), clamp(50 - 4 * se, 0, 50), clamp(50 + 4 * se, 50, 100), X, Y)}Z"/><path class="line" d="${curveD(f(se), clamp(50 - 4 * se, 0, 50), clamp(50 + 4 * se, 50, 100), X, Y)}"/><path class="axis" d="M${L} ${B}H${W - L}"/>${[0, 25, 50, 75, 100].map(v => txt(X(v), B + 17, v, v === 0 ? 'start' : v === 100 ? 'end' : 'middle', 'dim')).join('')}<circle class="k1" cx="${L + 6}" cy="10" r="5"/>${txt(L + 18, 15, 'sample means', 'start')}<circle class="k2" cx="${L + 6}" cy="30" r="5"/>${txt(L + 18, 35, 'single values', 'start')}`;
    });
    function go() { sN.el.hidden = s.f === 'inf'; const n = s.f === 'fin' ? Math.min(s.n, s.N) : s.n, c = s.f === 'fin' ? (s.N - n) / (s.N - 1) : 1; s.se = s.sd / Math.sqrt(n) * Math.sqrt(c); st.redraw(); big(out, fx(s.se, 2), 'standard error of the mean'); work(w, [s.f === 'inf' ? R`$\frac{\sigma}{\sqrt{n}}=\frac{${s.sd}}{\sqrt{${n}}}=${fx(s.se, 2)}$` : R`$\frac{\sigma}{\sqrt{n}}\sqrt{\frac{N-n}{N-1}}=\frac{${s.sd}}{\sqrt{${n}}}\sqrt{\frac{${s.N}-${n}}{${s.N}-1}}=${fx(s.sd / Math.sqrt(n), 2)}\times${fx(Math.sqrt(c), 3)}=${fx(s.se, 2)}$`, s.f === 'inf' ? 'The centre stays at 50. Only the width changes.' : n === s.N ? 'You took the whole population, so there is no error left.' : 'Make N large and the factor goes to 1, so it can be ignored.']); }
    go();
  }
};

/* ==================== chapter 14 ==================== */
LABS.fit = {
  ch: 14, t: 'Beat the best line', d: 'Move your line with the sliders. Drag any dot. Try to make the total of the squares as small as possible.',
  guess: { q: 'Can any other straight line have smaller total squares than the least squares line?', o: ['Yes, with luck', 'Never'], a: 1, e: 'That is how the line is defined. Try to beat it.' },
  run(h) {
    const s = { p: [[1, 2], [2, 3.4], [4, 3.6], [5, 5.8], [7, 6], [9, 8.6]], a: 5, b: 0, best: false }, pic = mk('<div></div>'), out = mk('<div class="read"></div>'), ctl = mk('<div class="ctl grid"></div>'), btn = mk('<div class="chips"></div>'), w = mk('<div class="work"></div>'), tb = mk('<div></div>'); h.append(pic, out, ctl, btn, w, tb);
    slider(ctl, { label: 'your a', min: -2, max: 10, step: .1, val: 5, on: v => { s.a = v; go(); } }); slider(ctl, { label: 'your b', min: -1.5, max: 1.5, step: .05, val: 0, on: v => { s.b = v; go(); } });
    const bb = mk('<button type="button" aria-pressed="false">Show the best line</button>'); bb.onclick = () => { s.best = !s.best; bb.setAttribute('aria-pressed', s.best); bb.textContent = s.best ? 'Hide the best line' : 'Show the best line'; go(); }; btn.append(bb);
    const bs = () => { const x = s.p.map(p => p[0]), y = s.p.map(p => p[1]), t = tot(x, y), d = t.n * t.X2 - t.X ** 2, b = d ? (t.n * t.XY - t.X * t.Y) / d : 0; return { t, b, a: (t.Y - b * t.X) / t.n }; }, sse = (a, b) => sum(s.p.map(([x, y]) => (y - a - b * x) ** 2));
    let X, Y, iX, iY; const st = stage(pic, 330, (W, H, svg) => {
      const L = 30, B = H - 26; X = v => L + v / 10 * (W - L - 12); Y = v => B - v / 10 * (B - 10); iX = p => (p - L) / (W - L - 12) * 10; iY = p => (B - p) / (B - 10) * 10; let o = `<clipPath id="fc"><rect x="${L}" y="4" width="${W - L - 8}" height="${B - 4}"/></clipPath>`;
      for (let g = 0; g <= 10; g += 2) o += `<path class="grid" d="M${L} ${Y(g)}H${W - 12}"/>${txt(L - 7, Y(g) + 4, g, 'end', 'dim')}${txt(X(g), B + 17, g, 'middle', 'dim')}`;
      const A = bs(), a = s.best ? A.a : s.a, b = s.best ? A.b : s.b; o += '<g clip-path="url(#fc)">';
      s.p.forEach(([x, y]) => { const yh = a + b * x, e = Math.abs(Y(y) - Y(yh)), tp = Math.min(Y(y), Y(yh)); o += `<rect class="sq ${s.best ? '' : 'mine'}" x="${yh > y ? X(x) : X(x) - e}" y="${tp}" width="${e}" height="${e}"/>`; });
      if (s.best) o += `<path class="line" d="M${X(0)} ${Y(A.a)}L${X(10)} ${Y(A.a + 10 * A.b)}"/>`; o += `<path class="line2" d="M${X(0)} ${Y(s.a)}L${X(10)} ${Y(s.a + 10 * s.b)}"/></g><path class="axis" d="M${L} ${B}H${W - 12}"/>`;
      s.p.forEach(([x, y], i) => o += `<circle class="dot" cx="${X(x)}" cy="${Y(y)}" r="7"/><circle class="hit" cx="${X(x)}" cy="${Y(y)}" r="20"/>`); svg.innerHTML = o;
    });
    let d = -1; const pos = e => { const r = st.svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    st.svg.addEventListener('pointerdown', e => { const [px, py] = pos(e); let bst = 26; d = -1; s.p.forEach(([x, y], i) => { const q = Math.hypot(X(x) - px, Y(y) - py); if (q < bst) { bst = q; d = i; } }); if (d >= 0) { st.svg.setPointerCapture(e.pointerId); e.preventDefault(); } });
    st.svg.addEventListener('pointermove', e => { if (d < 0) return; const [px, py] = pos(e); s.p[d] = [rnd(clamp(iX(px), 0, 10), 1), rnd(clamp(iY(py), 0, 10), 1)]; go(); }); st.svg.addEventListener('pointerup', () => d = -1); st.svg.addEventListener('pointercancel', () => d = -1);
    function go() { st.redraw(); const A = bs(), m = sse(s.a, s.b), l = sse(A.a, A.b), gap = m - l; big(out, fx(m, 2), `your total of squares. ${gap < .05 ? '**You found the best line.**' : s.best ? `The least possible is **${fx(l, 2)}**.` : 'Can you go lower?'}`); const t = A.t; w.hidden = tb.hidden = !s.best; if (s.best) { work(w, [R`$b=\frac{n\sum xy-(\sum x)(\sum y)}{n\sum x^2-(\sum x)^2}=\frac{${t.n}(${nt(t.XY, 2)})-(${nt(t.X, 2)})(${nt(t.Y, 2)})}{${t.n}(${nt(t.X2, 2)})-(${nt(t.X, 2)})^2}=${fx(A.b, 3)}$`, R`$a=\bar{y}-b\bar{x}=${fx(t.Y / t.n, 3)}-(${fx(A.b, 3)})(${fx(t.X / t.n, 3)})=${fx(A.a, 3)}$`, R`Best line: $\hat{y}=${fx(A.a, 3)}${sg(fx(A.b, 3))}\,x$`]); tb.innerHTML = `<details><summary>See the table behind it</summary>${dataTable(s.p.map(p => p[0]), s.p.map(p => p[1]))}</details>`; } }
    go();
  }
};
LABS.rlab = {
  ch: 14, t: 'What r looks like', d: 'Slide r from −1 to 1. Watch the dots tighten and the two regression lines open and close like scissors.',
  guess: { q: 'When r = 0, the two regression lines are', o: ['the same line', 'parallel', 'at right angles'], a: 2, e: 'One is flat, the other is upright. Set r to 0 and look.' },
  run(h) {
    const N = 36; let seed = 7; const rn = () => { seed = (seed * 16807) % 2147483647; return invPhi(clamp(seed / 2147483647, .012, .988)); }; let x = Array.from({ length: N }, rn), e = Array.from({ length: N }, rn);
    const std = a => { const m = mean(a), d = Math.sqrt(popVar(a)); return a.map(v => (v - m) / d); }; x = std(x); const k = sum(x.map((v, i) => v * e[i])) / N; e = std(e.map((v, i) => v - k * x[i]));
    let r = .6; const pic = mk('<div class="sqr"></div>'), out = mk('<div class="read"></div>'), ctl = mk('<div class="ctl"></div>'), w = mk('<div class="work"></div>'); h.append(ctl, out, pic, w); const sl = slider(ctl, { label: 'r', min: -1, max: 1, step: .01, val: r, fmt: v => fx(v, 2), on: v => { r = v; go(); } }); const c = mk(`<div class="chips">${[-1, -.9, -.5, 0, .5, .9, 1].map(v => `<button type="button">${v}</button>`).join('')}</div>`); c.onclick = v => { if (v.target.tagName === 'BUTTON') { r = +v.target.textContent; sl.set(r); go(); } }; ctl.append(c);
    const st = stage(pic, 340, (W, H, svg) => {
      const cx = W / 2, cy = H / 2, u = Math.min(W, H) / 6.2, X = v => cx + v * u, Y = v => cy - v * u, y = x.map((v, i) => r * v + Math.sqrt(1 - r * r) * e[i]), E = 2.9;
      const ln = (dx, dy, cl) => { const q = E / Math.max(Math.abs(dx), Math.abs(dy)); return `<path class="${cl}" d="M${X(-dx * q)} ${Y(-dy * q)}L${X(dx * q)} ${Y(dy * q)}"/>`; };
      svg.innerHTML = `<path class="grid" d="M${X(-3)} ${cy}H${X(3)}M${cx} ${Y(-3)}V${Y(3)}"/>` + x.map((v, i) => `<circle class="dot sm" cx="${X(v)}" cy="${Y(y[i])}" r="4.5"/>`).join('') + ln(r, 1, 'line2') + ln(1, r, 'line') + `<circle class="meet" cx="${cx}" cy="${cy}" r="6"/>` + `<circle class="k1" cx="12" cy="12" r="5"/>${txt(24, 17, 'Y on X', 'start')}<circle class="k2" cx="12" cy="32" r="5"/>${txt(24, 37, 'X on Y', 'start')}`;
    });
    function go() { st.redraw(); const ang = 90 - 2 * Math.atan(Math.abs(r)) * 180 / Math.PI, m = Math.abs(r); big(out, 'r = ' + fx(r, 2), m === 1 ? 'perfect: every dot is on the line' : m >= .8 ? 'strong' : m >= .5 ? 'moderate' : m > .2 ? 'weak' : 'almost no linear relation'); work(w, [`Angle between the two lines: **${fx(ang, 0)}°**`, R`Here both spreads are equal, so $b_{yx}=b_{xy}=${fx(r, 2)}$ and $\sqrt{b_{yx}b_{xy}}=${fx(m, 2)}=|r|$`, 'The dots are simulated so that their correlation is exactly the r you choose.']); } go();
  }
};
LABS.coding = {
  ch: 14, t: 'Coding: what changes, what stays', d: 'Shift and scale the data. The picture keeps its shape, so r stays. The slope changes only with scale.',
  guess: { q: 'You subtract 30 from every x. The slope b will', o: ['go down', 'stay the same', 'go up'], a: 1, e: 'The dots only slide sideways. The tilt is the same.' },
  run(h) {
    const x = [25, 29, 30, 30, 31, 32, 33, 35, 37, 38], y = [20, 22, 24, 29, 23, 31, 29, 31, 30, 31], s = { p: 30, h: 1, q: 25, k: 1 }, ctl = mk('<div class="ctl grid"></div>'), pics = mk('<div class="duo"><div></div><div></div></div>'), w = mk('<div class="work"></div>'), tb = mk('<div></div>'); h.append(ctl, pics, tb, w);
    slider(ctl, { label: 'subtract p from x', min: 0, max: 40, step: 1, val: 30, on: v => { s.p = v; go(); } }); slider(ctl, { label: 'divide x by h', min: 1, max: 10, step: 1, val: 1, on: v => { s.h = v; go(); } }); slider(ctl, { label: 'subtract q from y', min: 0, max: 40, step: 1, val: 25, on: v => { s.q = v; go(); } }); slider(ctl, { label: 'divide y by k', min: 1, max: 10, step: 1, val: 1, on: v => { s.k = v; go(); } });
    const plot = (W, H, svg, a, b, la, lb) => { const L = 40, B = H - 36, r = v => [Math.min(...v), Math.max(...v)], [x0, x1] = r(a), [y0, y1] = r(b), X = v => L + 8 + (v - x0) / (x1 - x0) * (W - L - 24), Y = v => B - 8 - (v - y0) / (y1 - y0) * (B - 26); svg.innerHTML = `<path class="axis" d="M${L} 10V${B}H${W - 6}"/>` + a.map((v, i) => `<circle class="dot" cx="${X(v)}" cy="${Y(b[i])}" r="5"/>`).join('') + [x0, x1].map((v, i) => txt(X(v), B + 16, nt(v, 2), i ? 'end' : 'start', 'dim')).join('') + [y0, y1].map(v => txt(L - 5, Y(v) + 4, nt(v, 2), 'end', 'dim')).join('') + txt((W + L) / 2, H - 4, la) + txt(L + 8, 14, lb, 'start'); };
    let u = x, v = y; const s1 = stage(pics.children[0], 220, (W, H, g) => plot(W, H, g, x, y, 'x', 'y')), s2 = stage(pics.children[1], 220, (W, H, g) => plot(W, H, g, u, v, 'u', 'v'));
    const st = (a, b) => { const t = tot(a, b), A = t.n * t.XY - t.X * t.Y, B = t.n * t.X2 - t.X ** 2, C = t.n * t.Y2 - t.Y ** 2; return { b: A / B, r: A / Math.sqrt(B * C) }; };
    function go() { u = x.map(a => (a - s.p) / s.h); v = y.map(a => (a - s.q) / s.k); s1.redraw(); s2.redraw(); const O = st(x, y), C = st(u, v); tb.innerHTML = table(['', 'x and y', 'u and v', ''], [['slope b', fx(O.b, 4), fx(C.b, 4), Math.abs(O.b - C.b) < 1e-9 ? 'same' : '**changed**'], ['correlation r', fx(O.r, 4), fx(C.r, 4), 'same']], null, 'num'); work(w, [R`$u=\frac{x-${s.p}}{${s.h}},\quad v=\frac{y-${s.q}}{${s.k}}$`, R`Change the slope back: $b_{yx}=\frac{k}{h}b_{vu}=\frac{${s.k}}{${s.h}}(${fx(C.b, 4)})=${fx(O.b, 4)}$`]); } go();
  }
};
