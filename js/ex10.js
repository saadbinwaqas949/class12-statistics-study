/* Chapter 10 exercises. Numbers are computed, so every line can be checked on a calculator.
   Step = {t: title, l: [lines], a: answer line, w: why (shown when the step is clicked), v: drawing} */
const QS = { 10: [], 11: [], 14: [] };
const add = (ch, ex, no, q, o) => QS[ch].push(Object.assign({ ch, ex, no, q, id: `${ex}-${no}`.replace(/[()]/g, '') }, o));

/* ---------- normal helpers ---------- */
const zdp = z => (Math.abs(z * 100 - Math.round(z * 100)) < 1e-9 ? 2 : 3);
const tv = (z, d) => fx(Phi(z), d ?? (zdp(z) === 2 ? 5 : 4));            // value read from the area table
const dec = (z, d) => fx(z, d ?? zdp(z));
const ROM = ['(i)', '(ii)', '(iii)', '(iv)', '(v)', '(vi)', '(vii)', '(viii)'];
const IZ = { .95: 1.645, .05: -1.645, .975: 1.96, .025: -1.96, .99: 2.326, .01: -2.326, .995: 2.576, .005: -2.576, .9: 1.282, .1: -1.282 };
const iz = p => IZ[+p.toFixed(6)] ?? rnd(invPhi(p), 4);
const izt = p => { const z = iz(p); return Math.abs(p - .975) < 1e-9 || Math.abs(p - .025) < 1e-9 ? fx(z, 2) : String(z); };

const WHY = {
  lt: 'The table always gives the area to the **left** of z. "Less than" is also the left side, so you read the answer straight from the table.',
  gt: 'The table only knows left areas. The whole curve has area 1, so the right side is **1 minus the left side**.',
  bt: 'Take everything left of the bigger z, then cut away everything left of the smaller z. What remains is the strip in between.',
  abslt: '$|Z|<a$ means Z is between $-a$ and $+a$. The curve is a mirror image on both sides of 0, so $\\Phi(a)-\\Phi(-a)$ becomes $2\\Phi(a)-1$.',
  absgt: '$|Z|>a$ means both tails. The two tails are equal, so find the left tail $\\Phi(-a)$ and double it.',
  out: '"Or" with two separate tails means add them. Left tail comes directly from the table, right tail is 1 minus the table value.'
};

/* one Z-probability as a step */
function zs(k, a, b, no = '') {
  let l, ans, regions, marks;
  if (k === 'lt') { ans = tv(a); l = [R`$P(Z<${dec(a)})=\Phi(${dec(a)})$`]; regions = [[null, a]]; }
  if (k === 'gt') { const t = tv(a); ans = fx(1 - t, zdp(a) === 2 ? 5 : 4); l = [R`$P(Z>${dec(a)})=1-\Phi(${dec(a)})$`, R`$=1-${t}$`]; regions = [[a, null]]; }
  if (k === 'bt') { const p = tv(b, 5), q = tv(a, 5); ans = fx(p - q, 5); l = [R`$P(${dec(a)}<Z<${dec(b)})=\Phi(${dec(b)})-\Phi(${dec(a)})$`, R`$=${p}-${q}$`]; regions = [[a, b]]; }
  if (k === 'abslt') { const t = tv(a); ans = fx(2 * t - 1, 4); l = [R`$P(|Z|<${dec(a)})=2\Phi(${dec(a)})-1$`, R`$=2(${t})-1$`]; regions = [[-a, a]]; }
  if (k === 'absgt') { const t = tv(-a); ans = fx(2 * t, 4); l = [R`$P(|Z|>${dec(a)})=2\Phi(-${dec(a)})$`, R`$=2(${t})$`]; regions = [[null, -a], [a, null]]; }
  if (k === 'out') { const p = tv(a), q = tv(b); ans = fx(+p + 1 - q, 5); l = [R`$P(Z<${dec(a)}\text{ or }Z>${dec(b)})=\Phi(${dec(a)})+1-\Phi(${dec(b)})$`, R`$=${p}+1-${q}$`]; regions = [[null, a], [b, null]]; }
  marks = k === 'abslt' || k === 'absgt' ? [{ z: -a, t: '-' + dec(a) }, { z: a, t: dec(a) }] : [{ z: a, t: dec(a) }].concat(b != null ? [{ z: b, t: dec(b) }] : []);
  return { t: no + ' ' + { lt: 'Left area', gt: 'Right area', bt: 'Area between', abslt: 'Middle area', absgt: 'Both tails', out: 'Two separate tails' }[k], l, a: R`$=${ans}$`, w: WHY[k], v: bell({ regions, marks, label: 'Shaded area for this probability' }), ans };
}

/* probabilities for any X. part = {k, a, b, say, ca, cb} where ca/cb are values after continuity correction */
function given(mu, sd, unit = '', varGiven) {
  return { t: 'Write what is given', l: [R`$\mu=${mu}$${unit ? ' ' + unit : ''}, ${varGiven ? R`$\sigma^2=${varGiven}\Rightarrow\sigma=\sqrt{${varGiven}}=${nt(sd)}$` : R`$\sigma=${sd}$`}${unit ? ' ' + unit : ''}`], w: varGiven ? 'In $N(\\mu,\\sigma^2)$ the second number is the **variance**. Take its square root before you use it. Forgetting this is the most common mistake in this chapter.' : 'Every question in this chapter needs a centre $\\mu$ and a spread $\\sigma$. Write them first, then the rest is substitution.' };
}
function xs(mu, sd, p, no = '') {
  const a = p.ca ?? p.a, b = p.cb ?? p.b, z = v => +fx((v - mu) / sd, 2), A = R`\frac{${a}-${mu}}{${nt(sd)}}`, B = b != null ? R`\frac{${b}-${mu}}{${nt(sd)}}` : '', zA = R`\frac{X-\mu}{\sigma}`;
  const za = z(a), zb = b != null ? z(b) : null, s = zs(p.k, za, zb, ''), l = [];
  if (p.ca != null) l.push(`After continuity correction: ${p.k === 'lt' ? `$P(X<${a})$` : p.k === 'gt' ? `$P(X>${a})$` : `$P(${a}<X<${b})$`}`);
  if (p.k === 'lt') l.push(R`$P(X<${a})=P\left(${zA}<${A}\right)=P(Z<${dec(za, 2)})$`);
  if (p.k === 'gt') l.push(R`$P(X>${a})=P\left(${zA}>${A}\right)=P(Z>${dec(za, 2)})$`);
  if (p.k === 'bt') l.push(R`$P(${a}<X<${b})=P\left(${A}<${zA}<${B}\right)$`, R`$=P(${dec(za, 2)}<Z<${dec(zb, 2)})$`);
  l.push(...s.l.map(v => v.replace(/^\$P\([^$]*?\)=(\\Phi|1|2)/, '$=$1')));
  return { t: `${no} ${p.say}`, l, a: s.a + (p.pct ? ` or **${fx(100 * s.ans, 2)}%**` : ''), ans: s.ans, w: (p.ca != null ? 'The values are recorded to the nearest whole unit, so a recorded value really covers half a unit on each side. That is why the boundary moves by 0.5. ' : '') + 'Subtract the mean and divide by the standard deviation to turn X into Z. ' + WHY[p.k], v: bell({ regions: p.k === 'lt' ? [[null, za]] : p.k === 'gt' ? [[za, null]] : [[za, zb]], marks: [{ z: 0, t: String(mu) }, { z: za, t: String(a) }].concat(zb != null ? [{ z: zb, t: String(b) }] : []).filter((m, i, r) => i === 0 || Math.abs(m.z) > .05), label: 'Shaded area for this question' }) };
}
const xprob = (mu, sd, parts, unit, vg) => [given(mu, sd, unit, vg), ...parts.map((p, i) => xs(mu, sd, p, parts.length > 1 ? ROM[i] : ''))];

/* area known, value wanted. p = area below */
function inv(mu, sd, p, say, no = '', unit = '', sym = 'a', d = 2) {
  const z = iz(p), v = mu + sd * z;
  return { t: `${no} ${say}`, l: [R`$P(X<${sym})=${nt(p, 5)}\Rightarrow\Phi\left(\frac{${sym}-${mu}}{${nt(sd)}}\right)=${nt(p, 5)}$`, R`$\frac{${sym}-${mu}}{${nt(sd)}}=\Phi^{-1}(${nt(p, 5)})=${izt(p)}$`, R`$${sym}=${mu}+${nt(sd)}(${izt(p)})$`], a: R`$${sym}=${fx(v, d)}$${unit ? ' ' + unit : ''}`, ans: fx(v, d), w: 'Here the **area is given** and the value is missing, so walk backwards: area to z (use the inverse table), then z to X with $X=\\mu+\\sigma z$. Always convert the area to "area below" first.', v: bell({ regions: [[null, z]], marks: [{ z: 0, t: String(mu) }, { z, t: fx(v, d) }], label: 'Area below the required value' }) };
}

/* two facts, two unknowns. f = {x, p (area below), say} */
function two(f1, f2, dm = 2, ds = 2, unit = '') {
  const z1 = iz(f1.p), z2 = iz(f2.p), sd = (f2.x - f1.x) / (z2 - z1), s = +fx(sd, 4), m = f1.x - z1 * sd;
  const one = (f, z, n) => ({ t: `Turn the ${n} fact into an equation`, l: [f.say, R`$\Phi\left(\frac{${f.x}-\mu}{\sigma}\right)=${nt(f.p, 5)}\Rightarrow\frac{${f.x}-\mu}{\sigma}=${izt(f.p)}$`, R`$${f.x}-\mu=${izt(f.p)}\,\sigma$ ... (${n === 'first' ? 1 : 2})`], w: 'Change every statement into "area below", read its z from the inverse table, then write the z-formula with the unknown $\\mu$ and $\\sigma$ still inside.' + (z < 0 ? ' This z is **negative** because less than half of the curve lies below the value.' : ' This z is **positive** because more than half of the curve lies below the value.') });
  return {
    steps: [one(f1, z1, 'first'), one(f2, z2, 'second'),
    { t: 'Subtract (1) from (2) to remove μ', l: [R`$${f2.x}-${pr(f1.x)}=[${izt(f2.p)}-${pr(izt(f1.p))}]\sigma$`, R`$${nt(f2.x - f1.x)}=${nt(z2 - z1)}\,\sigma$`], a: R`$\sigma=${fx(sd, ds)}$${unit}`, w: '$\\mu$ is in both equations with the same sign, so subtraction removes it and leaves only $\\sigma$. Watch the minus signs: subtracting a negative z **adds** it.' },
    { t: 'Put σ back to get μ', l: [R`$\mu=${f1.x}-${pr(izt(f1.p))}(${fx(s, 3)})$`], a: R`$\mu=${fx(m, dm)}$${unit}`, w: 'Use either equation. Both must give the same mean, so the second one is a free check of your work.', v: bell({ regions: [[null, z1], [z2, null]], marks: [{ z: z1, t: String(f1.x) }, { z: 0, t: 'μ' }, { z: z2, t: String(f2.x) }], label: 'The two known points on the curve' }) }],
    mu: m, sd
  };
}
const theory = (points, w) => points.map((p, i) => ({ t: p[0], l: [p[1]], w: p[2] || w }));

/* ==================== Exercise 10.1 ==================== */
add(10, '10.1', '1(a)', 'Give the normal p.d.f. and c.d.f., and the equation of a normal curve with mean $\\mu$ and standard deviation $\\sigma$.', {
  kind: 'theory', hint: 'p.d.f. is the height of the curve. c.d.f. is the area up to x.',
  steps: theory([
    ['Equation of the curve (p.d.f.)', R`$f(x)=\frac{1}{\sigma\sqrt{2\pi}}\,e^{-\frac{1}{2}\left(\frac{x-\mu}{\sigma}\right)^2},\quad -\infty<x<\infty$`, 'This gives the **height** of the curve at x. The bracket is just $z^2$: the further x is from $\\mu$, the bigger the power, the lower the curve.'],
    ['What the letters are', R`$\mu$ is any real number, $\sigma>0$, $\pi=3.1416$ and $e=2.7183$. We write $X\sim N(\mu,\sigma^2)$.`, 'Examiners give marks for the range of x and for $\\sigma>0$. Do not leave them out.'],
    ['Cumulative function (c.d.f.)', R`$F(x)=P(X\le x)$ = total area under the curve from $-\infty$ up to $x$`, 'Height answers "how tall is the curve here". Area answers "how likely is it to be below x". Questions on probability always need the area.']])
});
add(10, '10.1', '1(b)', 'Give the standard normal p.d.f. and c.d.f., and the equation of the curve with mean 0 and standard deviation 1.', {
  kind: 'theory', hint: 'Put μ = 0 and σ = 1 in the general equation.',
  steps: theory([
    ['Substitute μ = 0 and σ = 1', R`$\varphi(z)=\frac{1}{\sqrt{2\pi}}\,e^{-z^2/2},\quad -\infty<z<\infty$`, 'The standard normal is not a new curve. It is the same bell measured in "how many $\\sigma$ from the mean".'],
    ['Cumulative function', R`$\Phi(z)=P(Z\le z)$ = area to the left of $z$`, 'This $\\Phi(z)$ is exactly what the area table lists.'],
    ['Two useful limits', R`$\Phi(-\infty)=0$ and $\Phi(\infty)=1$`, 'No area to the left of the far left end, all the area to the left of the far right end.']])
});
const ord = z => ({ t: `At z = ${z}`, l: [R`$\varphi(${z})=\frac{1}{\sqrt{2\pi}}e^{-(${z})^2/2}=0.3989\times ${fx(Math.exp(-z * z / 2), 4)}$`], a: R`$=${fx(pdf(z), 4)}$`, w: 'Ordinate means **height**, not area. Square z first (so the minus sign disappears), halve it, then use $e^{-(\\ldots)}$ on the calculator. You can also read it directly from the ordinates table.' });
add(10, '10.1', '2(a)', 'Find the ordinates of the standard normal curve at (i) z = 0.64 (ii) z = 2.84 (iii) z = −0.84 (iv) z = −2.08.', {
  hint: R`Ordinate = height: $\varphi(z)=\frac{1}{\sqrt{2\pi}}e^{-z^2/2}$ with $\frac{1}{\sqrt{2\pi}}=0.3989$`, book: '0.3251, 0.0071, 0.2897, 0.0459', steps: [.64, 2.84, -.84, -2.08].map(ord)
});
add(10, '10.1', '2(b)', 'Show that the ordinates at z = 1.27 and z = −1.27 are equal. Find the ordinate at z = 0.', {
  hint: 'z is squared, so its sign cannot matter.', book: '0.1781, 0.1781, 0.3989', steps: [ord(1.27), ord(-1.27), { t: 'Compare', l: [R`$\varphi(1.27)=\varphi(-1.27)$, so the curve is symmetrical about 0`], w: '$(-1.27)^2$ and $(1.27)^2$ are the same number. That is the whole reason the bell is a mirror image.' }, { t: 'At z = 0', l: [R`$\varphi(0)=\frac{1}{\sqrt{2\pi}}e^{0}$`], a: R`$=0.3989$`, w: '$e^0=1$ is the biggest value $e^{-z^2/2}$ can take, so 0.3989 is the **maximum** height.' }]
});
add(10, '10.1', '3(a)', 'Z is standard normal. Find (i) P(Z < 1.46) (ii) P(Z > 2.58) (iii) P(Z < −1.48) (iv) P(Z > −1.96) (v) P(0.56 < Z < 1.99) (vi) P(−1.32 < Z < 1.65).', {
  hint: R`Left: $\Phi(a)$. Right: $1-\Phi(a)$. Between: $\Phi(b)-\Phi(a)$.`, book: '0.92785, 0.00494, 0.06944, 0.97500, 0.2644, 0.8571',
  steps: [['lt', 1.46], ['gt', 2.58], ['lt', -1.48], ['gt', -1.96], ['bt', .56, 1.99], ['bt', -1.32, 1.65]].map((p, i) => zs(p[0], p[1], p[2], ROM[i]))
});
add(10, '10.1', '3(b)', 'Verify that (i) P(Z < −2.15) = P(Z > 2.15) and (ii) P(Z < 1.86) = P(Z > −1.86).', {
  hint: 'Work out each side separately, then compare.', book: '0.01578, 0.01578, 0.96856, 0.96856', steps: [zs('lt', -2.15, null, '(i) left side:'), zs('gt', 2.15, null, '(i) right side:'), zs('lt', 1.86, null, '(ii) left side:'), zs('gt', -1.86, null, '(ii) right side:'), { t: 'Conclusion', l: ['Both sides agree in (i) and in (ii), so the statements are verified.'], w: 'Flip the curve left to right and the left tail lands exactly on the right tail.' }]
});
add(10, '10.1', '4(a)', 'Find (i) P(Z > 1.645) (ii) P(Z < −1.645) (iii) P(Z > 1.282) (iv) P(Z > 1.96) (v) P(Z > 2.576) (vi) P(Z > 2.326) (vii) P(Z > 2.808) (viii) P(Z < −1.96).', {
  hint: 'These are the famous z values. Learn them: 1.282, 1.645, 1.96, 2.326, 2.576.', book: '0.05, 0.05, 0.0999, 0.025, 0.005, 0.01, 0.0025, 0.025',
  steps: [['gt', 1.645], ['lt', -1.645], ['gt', 1.282], ['gt', 1.96], ['gt', 2.576], ['gt', 2.326], ['gt', 2.808], ['lt', -1.96]].map((p, i) => zs(p[0], p[1], null, ROM[i]))
});
add(10, '10.1', '4(b)', 'Find (i) P(|Z| < 1) (ii) P(|Z| < 1.96) (iii) P(|Z| < 3) (iv) P(|Z| > 2) (v) P(|Z| < 1.78) (vi) P(|Z| < 1.645) (vii) P(|Z| > 2.326) (viii) P(Z < −1.97 or Z > 2.5).', {
  hint: R`$P(|Z|<a)=2\Phi(a)-1$ and $P(|Z|>a)=2\Phi(-a)$`, book: '0.6827, 0.95, 0.9973, 0.0456, 0.925, 0.9, 0.02, 0.03063',
  steps: [['abslt', 1], ['abslt', 1.96], ['abslt', 3], ['absgt', 2], ['abslt', 1.78], ['abslt', 1.645], ['absgt', 2.326], ['out', -1.97, 2.5]].map((p, i) => zs(p[0], p[1], p[2], ROM[i]))
});
add(10, '10.1', '4(c)', 'Show that the middle 95% of the standard normal lies between ±1.96 and the middle 99% lies between ±2.576.', {
  hint: R`Use $2\Phi(a)-1$`, steps: [zs('abslt', 1.96, null, '(i)'), zs('abslt', 2.576, null, '(ii)')]
});
const invZ = (no, t, lines, p, ans) => ({ t: `${no} ${t}`, l: [...lines, R`$a=\Phi^{-1}(${nt(p, 5)})$`], a: R`$a=${ans ?? izt(p)}$`, w: 'You are given an area and asked for z. Rewrite the statement as "area to the left of a", then look that area up in the **inverse** table.', v: bell({ regions: [[null, iz(p)]], marks: [{ z: iz(p), t: 'a' }], label: 'Area below a' }) });
add(10, '10.1', '5(a)', 'Find a if (i) P(Z < a) = 0.325 (ii) P(Z > a) = 0.025 (iii) P(|Z| < a) = 0.9 (iv) P(|Z| > a) = 0.097.', {
  hint: 'Change every statement to an area on the left, then use the inverse table.', book: '−0.4538, 1.960, 1.645, 1.66',
  steps: [invZ('(i)', 'Already a left area', [R`$\Phi(a)=0.325$`], .325), invZ('(ii)', 'Right area, so subtract from 1', [R`$P(Z<a)=1-0.025=0.975$`], .975),
  invZ('(iii)', 'Middle area', [R`$2\Phi(a)-1=0.9\Rightarrow\Phi(a)=\frac{1.9}{2}=0.95$`], .95), { t: '(iv) Two tails', l: [R`$2\Phi(-a)=0.097\Rightarrow\Phi(-a)=0.0485$`, R`$-a=\Phi^{-1}(0.0485)=${nt(invPhi(.0485), 2)}$`], a: R`$a=${nt(-invPhi(.0485), 2)}$`, w: 'Both tails together are 0.097, so one tail is 0.0485. The left tail ends at $-a$, so change the sign at the end.', v: bell({ regions: [[null, -1.66], [1.66, null]], marks: [{ z: -1.66, t: '-a' }, { z: 1.66, t: 'a' }] }) }]
});
add(10, '10.1', '5(b)', 'In a standard normal distribution find (i) the point with 97.5% area below it (ii) the point with 97.5% area above it (iii) the two points containing the middle 90%.', {
  hint: 'Middle 90% leaves 5% in each tail.', book: '1.96, −1.96, −1.645, 1.645', steps: [invZ('(i)', '97.5% below', [R`$\Phi(a)=0.975$`], .975), invZ('(ii)', '97.5% above', [R`$P(Z<a)=1-0.975=0.025$`], .025), { t: '(iii) Middle 90%', l: [R`Each tail $=\frac{1-0.90}{2}=0.05$`, R`$z_{0.05}=\Phi^{-1}(0.05)=-1.645$`, R`$z_{0.95}=\Phi^{-1}(0.95)=1.645$`], a: R`$-1.645$ and $1.645$`, w: 'Share the leftover area equally between the tails, because "middle" means balanced on both sides.', v: bell({ regions: [[-1.645, 1.645]], marks: [{ z: -1.645, t: '-1.645' }, { z: 1.645, t: '1.645' }] }) }]
});
const midZ = (no, c) => ({ t: `${no} Middle area ${c}`, l: [R`$2\Phi(a)-1=${c}\Rightarrow\Phi(a)=${nt((1 + c) / 2, 4)}$`, R`$a=\Phi^{-1}(${nt((1 + c) / 2, 4)})$`], a: R`$a=${izt((1 + c) / 2)}$`, w: 'Add 1, divide by 2: that turns the middle area into the area to the left of $a$.' });
const tailZ = (no, c) => ({ t: `${no} Both tails ${c}`, l: [R`$2\Phi(-a)=${c}\Rightarrow\Phi(-a)=${nt(c / 2, 4)}$`, R`$-a=${izt(c / 2)}$`], a: R`$a=${izt(1 - c / 2)}$`, w: 'Halve the total to get one tail, read z for the left tail, then drop the minus sign.' });
add(10, '10.1', '6(a)', 'Find a when P(|Z| < a) is (i) 80% (ii) 99%.', { hint: R`$2\Phi(a)-1=$ given area`, book: '1.282, 2.576', steps: [midZ('(i)', .8), midZ('(ii)', .99)] });
add(10, '10.1', '6(b)', 'Find a when P(|Z| > a) is (i) 5% (ii) 2%.', { hint: R`$2\Phi(-a)=$ given area`, book: '1.96, 2.326', steps: [tailZ('(i)', .05), tailZ('(ii)', .02)] });
add(10, '10.1', '7(a)', 'Find the median, both quartiles and the inter-quartile range of the standard normal variable Z.', {
  hint: 'Quartiles have areas 0.25, 0.50 and 0.75 below them.', steps: [
    { t: 'Median', l: [R`$\Phi(z_{0.50})=0.50$`], a: R`Median $=0$`, w: 'Half of the area is on each side of the centre, and the centre of Z is 0.' },
    { t: 'Lower quartile', l: [R`$z_{0.25}=\Phi^{-1}(0.25)$`], a: R`$Q_1=-0.6745$`, w: 'One quarter of the area is below $Q_1$, so it must be on the negative side.' },
    { t: 'Upper quartile', l: [R`$z_{0.75}=\Phi^{-1}(0.75)$`], a: R`$Q_3=0.6745$`, w: 'By symmetry it is the mirror image of $Q_1$.' },
    { t: 'Inter-quartile range', l: [R`$Q_3-Q_1=0.6745-(-0.6745)$`], a: R`$=1.349$`, w: 'Remember 0.6745 and 1.349. They give you quartiles of **any** normal distribution in one line.', v: bell({ regions: [[-.6745, .6745]], marks: [{ z: -.6745, t: 'Q1' }, { z: .6745, t: 'Q3' }] }) }]
});
add(10, '10.1', '7(b)', 'For the standard normal: (i) give the mode (ii) if the area right of z = 1 is 0.1587, find the area left of it (iii) find two points with 80% of the area between them (iv) find the area between −1.5 and 2.5.', {
  hint: 'Total area is 1 and the curve is symmetrical.', book: '0; 0.8413; −1.28, 1.28; 0.9270', steps: [{ t: '(i) Mode', l: ['The curve is highest at the mean.'], a: '$0$', w: 'Mean, median and mode of a normal curve are the same point.' }, { t: '(ii) Area on the left', l: [R`$1-0.1587$`], a: '$=0.8413$', w: 'Left area + right area = 1.' }, { t: '(iii) Middle 80%', l: [R`Each tail $=0.10$, so $z_{0.10}=-1.28$ and $z_{0.90}=1.28$`], a: R`$-1.28$ and $1.28$`, w: '20% is left over, so 10% goes to each tail.' }, zs('bt', -1.5, 2.5, '(iv)')]
});

/* ==================== Exercise 10.2 ==================== */
add(10, '10.2', '1(a)', 'X is normal with μ = 24 and σ = 4. Write its p.d.f., find the ordinate at x = 21 and the maximum ordinate.', {
  hint: R`$f(a)=\frac{1}{\sigma}\varphi\left(\frac{a-\mu}{\sigma}\right)$`, book: '0.075285, 0.099735', steps: [
    { t: 'Write the p.d.f.', l: [R`$f(x)=\frac{1}{4\sqrt{2\pi}}\,e^{-\frac{1}{2}\left(\frac{x-24}{4}\right)^2}$`], w: 'Replace $\\mu$ by 24 and $\\sigma$ by 4 in the general equation. Nothing is calculated yet.' },
    { t: 'Ordinate at x = 21', l: [R`$z=\frac{21-24}{4}=-0.75$`, R`$f(21)=\frac{1}{4}\varphi(-0.75)=\frac{1}{4}(0.30114)$`], a: R`$=${fx(pdf(.75) / 4, 6)}$`, w: 'Heights of the Z curve are in the ordinates table. Dividing by $\\sigma$ converts them to this curve: a wider curve has to be lower so the area stays 1.' },
    { t: 'Maximum ordinate', l: [R`Highest point is at $x=\mu=24$`, R`$f(24)=\frac{1}{\sigma\sqrt{2\pi}}=\frac{0.39894}{4}$`], a: R`$=${fx(0.398942 / 4, 6)}$`, w: 'At the mean $z=0$ and $e^0=1$, so the maximum is always $\\frac{0.39894}{\\sigma}$.' }]
});
add(10, '10.2', '1(b)', 'The drop in oxygen use during meditation is normal with μ = 37.6 and σ = 4.6 c.c. per minute. Find the probability that it drops by (i) at most 35.0 (ii) at least 44.5 (iii) between 30.0 and 40.0.', {
  lq: 1, hint: '"At most" is the left side. "At least" is the right side.', book: '0.28604, 0.06681, 0.64900', steps: xprob(37.6, 4.6, [{ k: 'lt', a: '35.0', say: 'At most 35.0' }, { k: 'gt', a: 44.5, say: 'At least 44.5' }, { k: 'bt', a: '30.0', b: '40.0', say: 'From 30.0 to 40.0' }], 'c.c.')
});
add(10, '10.2', '1(c)', 'X ~ N(20, 25). Find the area (i) below 30 (ii) above 30 (iii) between 30 and 42.', {
  hint: 'The 25 is the variance, so σ = 5.', book: '0.97725, 0.02275, 0.02274', steps: xprob(20, 5, [{ k: 'lt', a: 30, say: 'Below 30' }, { k: 'gt', a: 30, say: 'Above 30' }, { k: 'bt', a: 30, b: 42, say: 'Between 30 and 42' }], '', 25)
});
add(10, '10.2', '2(a)', 'IQs of adults are normal with μ = 100 and σ = 10. A person with IQ 130 or more is called a genius. What is the probability that a random person is a genius?', {
  hint: '130 is 3σ above the mean, so expect a tiny answer.', book: '0.00135', steps: xprob(100, 10, [{ k: 'gt', a: 130, say: 'IQ 130 or above' }])
});
add(10, '10.2', '2(b)', 'Washers have mean inside diameter 5.05 mm and standard deviation 0.05 mm. Only diameters from 4.95 to 5.10 mm are accepted. Find the percentage of defective washers.', {
  lq: 1, hint: 'Find the good washers first, then subtract from 1.', book: '18.14%', steps: (() => { const s = xprob(5.05, .05, [{ k: 'bt', a: 4.95, b: '5.10', say: 'Good washers' }], 'mm'); s.push({ t: 'Defective = the rest', l: [R`$P(\text{defective})=1-${s[1].ans}=${fx(1 - s[1].ans, 5)}$`], a: `**${fx(100 * (1 - s[1].ans), 2)}%** are defective`, w: 'Defective washers sit in two tails. Finding the middle once and subtracting from 1 is quicker than finding two tails.' }); return s; })()
});
add(10, '10.2', '3(a)', 'Washing machine life is normal with mean 3.5 years and standard deviation 1.0 year. The guarantee is 12 months. What percentage of sales will need replacement?', {
  hint: 'Change 12 months to 1 year first.', book: '0.62%', steps: xprob(3.5, 1, [{ k: 'lt', a: 1, say: 'Fails within 1 year', pct: 1 }], 'years')
});
add(10, '10.2', '3(b)', 'A runner’s time for a mile is normal with μ = 4 min 1 s and σ = 2 s. Find the probability of finishing (i) in less than 4 minutes (ii) in more than 3 min 55 s.', {
  hint: 'Put everything in seconds: μ = 241, and the limits are 240 and 235.', book: '0.3085, 0.9987', steps: xprob(241, 2, [{ k: 'lt', a: 240, say: 'Less than 4 minutes' }, { k: 'gt', a: 235, say: 'More than 3 min 55 s' }], 'seconds')
});
add(10, '10.2', '3(c)', 'An athlete’s shot-put distance is normal with μ = 50 ft and σ = 5 ft. Find the probability that the throw is (i) at least 55 ft (ii) between 50 and 60 ft.', {
  hint: '50 is the mean, so its z is 0 and Φ(0) = 0.5.', book: '0.1587, 0.4773', steps: xprob(50, 5, [{ k: 'gt', a: 55, say: 'Not less than 55' }, { k: 'bt', a: 50, b: 60, say: 'Between 50 and 60' }], 'ft')
});
add(10, '10.2', '3(d)', 'X is normal with mean μ and standard deviation σ. Find the area between (i) μ − σ and μ + σ (ii) μ and μ + 2σ.', {
  hint: 'Standardise the letters. σ cancels.', book: '0.68268, 0.47725', steps: [{ t: '(i) Between μ − σ and μ + σ', l: [R`$P\left(\frac{\mu-\sigma-\mu}{\sigma}<Z<\frac{\mu+\sigma-\mu}{\sigma}\right)=P(-1<Z<1)$`, R`$=\Phi(1)-\Phi(-1)=${tv(1)}-${tv(-1)}$`], a: R`$=0.68268$`, w: 'The answer does not depend on $\\mu$ or $\\sigma$. Every normal curve in the world has 68.27% inside one $\\sigma$.', v: bell({ regions: [[-1, 1]], marks: [{ z: -1, t: 'μ−σ' }, { z: 1, t: 'μ+σ' }] }) }, { t: '(ii) Between μ and μ + 2σ', l: [R`$P(0<Z<2)=\Phi(2)-\Phi(0)=${tv(2)}-0.50000$`], a: R`$=0.47725$`, w: '$\\Phi(0)$ is always 0.5 because half the curve is below the mean.', v: bell({ regions: [[0, 2]], marks: [{ z: 0, t: 'μ' }, { z: 2, t: 'μ+2σ' }] }) }]
});
add(10, '10.2', '4(a)', 'Heights of boys are normal with mean 150.3 cm and standard deviation 5.0 cm (measured to the nearest cm). Find the probability that a boy is (i) less than 153 cm (ii) more than 145 cm (iii) between 146 and 152 cm.', {
  lq: 1, hint: 'Nearest cm, so move each boundary by 0.5 (continuity correction).', book: '0.67003, 0.83147, 0.5015',
  note: 'The book’s answers only come out with the continuity correction, although the question does not say so clearly. If your paper does not mention rounding, work without it: (i) 0.70540, (ii) 0.85543, (iii) 0.43818.',
  steps: xprob(150.3, 5, [{ k: 'lt', a: 153, ca: 152.5, say: 'Less than 153' }, { k: 'gt', a: 145, ca: 145.5, say: 'More than 145' }, { k: 'bt', a: 146, b: 152, ca: 145.5, cb: 152.5, say: 'From 146 to 152' }], 'cm')
});
{
  const sd = Math.sqrt(2.64), z1 = (7.5 - 10.06) / sd, z2 = (12.5 - 10.06) / sd;
  add(10, '10.2', '4(b)', 'Weekly incomes are normal with mean Rs 10.06 and variance 2.64, recorded to the nearest rupee. Find P(8 ≤ X ≤ 12).', {
    lq: 1, hint: 'Nearest rupee: use 7.5 to 12.5. Also take the square root of 2.64.', book: '0.87569', steps: [given(10.06, sd, 'Rs', 2.64), { t: 'Apply continuity correction', l: [R`$P(8\le X\le 12)$ becomes $P(7.5<X<12.5)$`], w: 'A recorded 8 can be anything from 7.5 upward, and a recorded 12 can be anything up to 12.5. So the strip grows by half a rupee on each side.' },
    { t: 'Standardise', l: [R`$P\left(\frac{7.5-10.06}{1.6248}<Z<\frac{12.5-10.06}{1.6248}\right)=P(${fx(z1, 4)}<Z<${fx(z2, 4)})$`], w: 'Four decimals are kept here because the book interpolates between table values.' }, { t: 'Use the table', l: [R`$=\Phi(${fx(z2, 4)})-\Phi(${fx(z1, 4)})=${fx(Phi(z2), 5)}-${fx(Phi(z1), 5)}$`], a: R`$=${fx(Phi(z2) - Phi(z1), 5)}$`, w: WHY.bt + ' With z rounded to 1.50 and −1.58 you get 0.87614, which is also accepted.', v: bell({ regions: [[z1, z2]], marks: [{ z: z1, t: '7.5' }, { z: z2, t: '12.5' }] }) }]
  });
}
add(10, '10.2', '5(a)', 'Find the X values for z = −2.05 and z = 0.86 when (i) X ~ N(62.3, 38) (ii) X ~ N(μ, σ²) (iii) X ~ N(a, b).', {
  hint: R`$X=\mu+\sigma z$. The second number in N( , ) is the variance.`, book: '49.66, 67.60; μ−2.05σ, μ+0.86σ; a−2.05√b, a+0.86√b', steps: [{ t: '(i) N(62.3, 38)', l: [R`$\sigma=\sqrt{38}=6.1644$`, R`$x=62.3+6.1644(-2.05)=${fx(62.3 - 2.05 * Math.sqrt(38), 2)}$`, R`$x=62.3+6.1644(0.86)=${fx(62.3 + .86 * Math.sqrt(38), 2)}$`], a: '$49.66$ and $67.60$', w: 'This is de-standardising: start at the mean and walk z steps, each of size $\\sigma$. Negative z walks left.' }, { t: '(ii) N(μ, σ²)', l: [R`$x=\mu-2.05\sigma$ and $x=\mu+0.86\sigma$`], w: 'Same formula, letters instead of numbers.' }, { t: '(iii) N(a, b)', l: [R`Mean $=a$, variance $=b$, so $\sigma=\sqrt{b}$`, R`$x=a-2.05\sqrt{b}$ and $x=a+0.86\sqrt{b}$`], w: 'The trick is to notice that $b$ is a variance, so $\\sqrt{b}$ goes in the formula.' }]
});
add(10, '10.2', '5(b)', 'X ~ N(100, 64). Find a so that P(X < a) = 0.95.', { hint: 'σ = 8. Area given, value missing: go backwards.', book: '113.16', steps: [given(100, 8, '', 64), inv(100, 8, .95, 'Walk back from the area')] });
add(10, '10.2', '5(c)', 'X ~ N(60, 25). Find a so that P(X > a) = 0.837.', { hint: 'Area above is 0.837, so area below is 0.163.', book: '55.09', steps: [given(60, 5, '', 25), { t: 'Change "above" to "below"', l: [R`$P(X<a)=1-0.837=0.163$`], w: 'The table works with left areas only.' }, inv(60, 5, .163, 'Walk back from the area')] });
add(10, '10.2', '6(a)', 'In a normal distribution μ = 30 and σ = 5. Find (i) the point with 15% area below it (ii) the point with 28% area above it (iii) the two points containing the middle 95%.', {
  lq: 1, hint: 'Areas below: 0.15, 0.72, and 0.025 with 0.975.', book: '24.8; 32.9; 20.2 and 39.8', steps: [given(30, 5), inv(30, 5, .15, '15% below'), inv(30, 5, .72, '28% above means 72% below'), { t: '(iii) Middle 95%', l: [R`Each tail $=0.025$, so $z=\pm1.96$`, R`$a=30-1.96(5)$ and $b=30+1.96(5)$`], a: '$20.2$ and $39.8$', w: 'Middle areas are always balanced, so use the same z with $-$ and $+$.', v: bell({ regions: [[-1.96, 1.96]], marks: [{ z: -1.96, t: '20.2' }, { z: 1.96, t: '39.8' }] }) }].map((s, i) => (i === 1 || i === 2 ? Object.assign(s, { t: ROM[i - 1] + s.t }) : s))
});
add(10, '10.2', '6(b)', 'Time to give an injection is normal with μ = 30 s and σ = 10 s. Find the 10th and 90th percentiles.', { hint: '10th percentile = value with 10% below it.', book: '17.2, 42.8', steps: [given(30, 10, 's'), inv(30, 10, .1, '10th percentile', '', 's', 'x_{0.10}'), inv(30, 10, .9, '90th percentile', '', 's', 'x_{0.90}')] });
add(10, '10.2', '6(c)', 'Test scores are normal with μ = 500 and σ = 100. Find (i) the 95th percentile (ii) the quartiles (iii) the score that separates the top 40% from the rest.', {
  lq: 1, hint: 'Top 40% means 60% are below.', book: '664.5; 432.55, 567.45; 525.33', steps: [given(500, 100), inv(500, 100, .95, '95th percentile', '(i)', '', 'x_{0.95}', 1), { t: '(ii) Quartiles', l: [R`$Q_1=\mu-0.6745\sigma=500-67.45$`, R`$Q_3=\mu+0.6745\sigma=500+67.45$`], a: R`$Q_1=432.55,\;Q_3=567.45$`, w: 'Quartiles are just the 25th and 75th percentiles, with $z=\\pm0.6745$.' }, inv(500, 100, .6, 'Top 40% starts where 60% ends', '(iii)')]
});
add(10, '10.2', '7(a)', 'A high jumper clears heights that are normal with mean 6 ft and σ = 2.4 inches. (i) What height will he clear with probability 0.95? (ii) What height does he clear only 10% of the time?', {
  hint: 'Work in inches: μ = 72. Clearing h means X > h.', book: '68.06, 75 inches', steps: [given(72, 2.4, 'inches'), { t: '(i) Cleared with probability 0.95', l: [R`$P(X>h)=0.95\Rightarrow P(X<h)=0.05$`, R`$h=72+2.4(-1.645)$`], a: R`$h=${fx(72 - 2.4 * 1.645, 2)}$ inches`, w: 'To clear the bar, his jump must be **above** it. A height he clears 95% of the time must be low, so z is negative.', v: bell({ regions: [[-1.645, null]], marks: [{ z: -1.645, t: 'h' }, { z: 0, t: '72' }] }) }, { t: '(ii) Cleared only 10% of the time', l: [R`$P(X>h)=0.10\Rightarrow P(X<h)=0.90$`, R`$h=72+2.4(1.282)$`], a: R`$h=${fx(72 + 2.4 * 1.282, 2)}$ inches, about 75`, w: 'A height he rarely clears must be high, so z is positive.' }]
});
add(10, '10.2', '7(b)', 'The vaccine dose needed is normal with μ = 0.250 oz and σ = 0.040 oz. What minimum dose works for 99% of people?', { hint: 'A dose works for everyone who needs that much or less.', book: '0.34304', steps: [given(.25, .04, 'oz'), inv(.25, .04, .99, 'Dose that covers 99%', '', 'oz', 'a', 5)] });
add(10, '10.2', '8(a)', 'X ~ N(70, 25). Find a so that P(|X − 70| < a) = 0.8. Then give the limits of the middle 80%.', {
  lq: 1, hint: R`Divide both sides of $|X-70|<a$ by $\sigma=5$.`, book: '6.41; 63.59, 76.41', steps: [given(70, 5, '', 25), { t: 'Standardise inside the modulus', l: [R`$P\left(\left|\frac{X-70}{5}\right|<\frac{a}{5}\right)=0.8\Rightarrow P\left(|Z|<\frac{a}{5}\right)=0.8$`], w: '70 is the mean, so $X-70$ divided by $\\sigma$ is already Z.' }, { t: 'Solve for a', l: [R`$2\Phi\left(\frac{a}{5}\right)-1=0.8\Rightarrow\Phi\left(\frac{a}{5}\right)=0.9$`, R`$\frac{a}{5}=1.282$`], a: '$a=6.41$', w: 'Add 1 and halve: middle 80% means 90% lies below the upper point.' }, { t: 'Limits of the middle 80%', l: [R`$70-6.41$ and $70+6.41$`], a: '$63.59$ and $76.41$', w: '$a$ is the distance from the mean to each limit.', v: bell({ regions: [[-1.282, 1.282]], marks: [{ z: -1.282, t: '63.59' }, { z: 1.282, t: '76.41' }] }) }]
});
add(10, '10.2', '8(b)', 'Flour bags have mean mass 500 g and σ = 20 g. The lightest 2% and the heaviest 1% are rejected. Between which masses is a bag accepted?', { hint: 'Areas below the two limits are 0.02 and 0.99.', book: '458.92, 546.52', steps: [given(500, 20, 'g'), inv(500, 20, .02, 'Lower limit: 2% below', '', 'g'), inv(500, 20, .99, 'Upper limit: 1% above, 99% below', '', 'g', 'b')] });
add(10, '10.2', '9(a)', 'Lengths are normal with σ = 12 cm, and 4.78% of items are longer than 92 cm. Find the mean.', {
  lq: 1, hint: '4.78% above means 95.22% below.', book: '72', steps: [{ t: 'Convert to area below', l: [R`$P(X>92)=0.0478\Rightarrow P(X<92)=0.9522$`], w: 'Left area first, always.' }, { t: 'Standardise with μ unknown', l: [R`$\Phi\left(\frac{92-\mu}{12}\right)=0.9522\Rightarrow\frac{92-\mu}{12}=${fx(invPhi(.9522), 3)}$`], w: 'Same z-formula as always. This time the missing letter is $\\mu$.' }, { t: 'Solve', l: [R`$\mu=92-12(${fx(invPhi(.9522), 3)})$`], a: R`$\mu=${fx(92 - 12 * invPhi(.9522), 0)}$ cm`, w: '92 is above the mean, so the mean must come out smaller than 92. Use that as a quick sense check.' }]
});
{
  const z = iz(.1), m = 17.4 - 2 * z, m2 = +fx(m, 3);
  add(10, '10.2', '9(b)', 'Rod lengths are normal with variance 4, and 10% are shorter than 17.4 cm. Find the probability that a rod is between 18 and 23 cm.', {
    lq: 1, hint: 'First find μ from the 10% fact, then find the probability.', book: '0.7725', steps: [{ t: 'Find the mean', l: [R`$\sigma=\sqrt{4}=2$`, R`$\Phi\left(\frac{17.4-\mu}{2}\right)=0.10\Rightarrow\frac{17.4-\mu}{2}=-1.282$`], a: R`$\mu=17.4+2.564=${m2}$`, w: 'Only 10% lie below 17.4, so z is negative and the mean is larger than 17.4.' }, xs(m2, 2, { k: 'bt', a: 18, b: 23, say: 'Now find the probability' })], note: `The book gets 0.7725 because it keeps more decimals in z. ${xs(m2, 2, { k: 'bt', a: 18, b: 23, say: '' }).ans} from two-decimal z values is equally correct.`
  });
}
add(10, '10.2', '10(a)', 'Tea packets are marked 750 g. Masses are normal with mean 760 g. What is the largest σ allowed if at most 1% of packets are underweight?', { hint: 'P(X < 750) = 0.01', book: '4.299', steps: [{ t: 'Write the condition', l: [R`$P(X<750)=0.01\Rightarrow\frac{750-760}{\sigma}=\Phi^{-1}(0.01)=-2.326$`], w: 'Underweight means below 750. The smallest allowed area, 1%, gives the largest allowed $\\sigma$.' }, { t: 'Solve for σ', l: [R`$\sigma=\frac{-10}{-2.326}$`], a: R`$\sigma=${fx(10 / 2.326, 3)}$ g`, w: 'Minus divided by minus is plus. If your $\\sigma$ ever comes out negative, a sign is wrong.' }] });
add(10, '10.2', '10(b)', 'Tube life is normal with μ = 160 hours. Find the largest σ so that a tube lasts between 120 and 200 hours with probability 0.80.', { hint: '120 and 200 are both 40 away from the mean, so use the middle-area formula.', book: '31.21', steps: [{ t: 'Standardise both ends', l: [R`$P\left(\frac{120-160}{\sigma}<Z<\frac{200-160}{\sigma}\right)=P\left(|Z|<\frac{40}{\sigma}\right)=0.80$`], w: 'The limits are the same distance from the mean, so this is a middle area.' }, { t: 'Solve', l: [R`$2\Phi\left(\frac{40}{\sigma}\right)-1=0.80\Rightarrow\Phi\left(\frac{40}{\sigma}\right)=0.90\Rightarrow\frac{40}{\sigma}=1.282$`], a: R`$\sigma=\frac{40}{1.282}=${fx(40 / 1.282, 2)}$ hours`, w: 'The book uses 1.2816 and writes 31.21. Both are fine.' }] });
add(10, '10.2', '11(a)', 'Weights are normal with mean 150 lb. 36.4% of students weigh between 137 and 163 lb. Find σ.', { hint: '137 and 163 are both 13 away from 150.', book: '27.47', steps: [{ t: 'Standardise', l: [R`$P\left(|Z|<\frac{13}{\sigma}\right)=0.364$`], w: 'Equal distance on both sides of the mean, so it is a middle area.' }, { t: 'Solve', l: [R`$\Phi\left(\frac{13}{\sigma}\right)=\frac{1+0.364}{2}=0.682\Rightarrow\frac{13}{\sigma}=${iz(.682)}$`], a: R`$\sigma=${fx(13 / iz(.682), 2)}$ lb`, w: 'A small middle area (36.4%) means 13 lb is less than half a $\\sigma$, so $\\sigma$ must be more than 26. The answer makes sense.' }] });
add(10, '10.2', '11(b)', 'In a normal distribution μ = 40 and P(25 < X < 55) = 0.8662. Find P(20 < X < 60).', { lq: 1, hint: 'Use the first fact to find σ.', book: '0.9545', steps: [{ t: 'Find σ from the given area', l: [R`$2\Phi\left(\frac{15}{\sigma}\right)-1=0.8662\Rightarrow\Phi\left(\frac{15}{\sigma}\right)=0.9331$`, R`$\frac{15}{\sigma}=1.5$`], a: R`$\sigma=10$`, w: '25 and 55 are each 15 away from 40. Use the area to unlock $\\sigma$, then the second part is a normal question.' }, xs(40, 10, { k: 'bt', a: 20, b: 60, say: 'Now find the probability' })] });
{
  const t = two({ x: 45, p: .31, say: R`31% are under 45: $P(X<45)=0.31$` }, { x: 64, p: .92, say: R`8% are over 64: $P(X<64)=1-0.08=0.92$` }, 2, 2);
  add(10, '10.2', '12(a)', 'In a normal distribution 31% of items are under 45 and 8% are over 64. Find the mean and standard deviation.', { lq: 1, hint: 'Two facts give two equations. Areas below: 0.31 and 0.92.', book: '50, 10', steps: t.steps, note: 'The book rounds to μ = 50 and σ = 10.' });
  add(10, '10.2', '12(b)', 'X is normal with P(X < 35) = 0.20 and P(35 < X < 45) = 0.65. Find μ and σ.', { lq: 1, hint: 'P(X < 45) = 0.20 + 0.65', book: '39.5, 5.32', steps: two({ x: 35, p: .2, say: R`$P(X<35)=0.20$` }, { x: 45, p: .85, say: R`$P(X<45)=0.20+0.65=0.85$` }, 2, 2).steps });
}
{
  const p1 = .2, p2 = 1 - 25 / 450;
  add(10, '10.2', '13(a)', 'Out of 450 candidates, 25 got first class (60% or more) and 90 failed (less than 30%). Marks are normal. Find the mean and standard deviation.', { lq: 1, hint: 'Turn the counts into areas: 90/450 and 25/450.', book: '40.37, 12.32', steps: two({ x: 30, p: p1, say: R`Failed: $P(X<30)=\frac{90}{450}=0.20$` }, { x: 60, p: +p2.toFixed(4), say: R`First class: $P(X>60)=\frac{25}{450}=0.0556\Rightarrow P(X<60)=0.9444$` }, 2, 2).steps });
}
add(10, '10.2', '13(b)', 'Apples under 60 mm are small (61% of the crop) and over 80 mm are large (14%). Diameters are normal. Find the standard deviation and the mean.', { lq: 1, hint: 'Areas below: 0.61 at 60 and 0.86 at 80.', book: '24.97, 53.03', steps: two({ x: 60, p: .61, say: R`Small: $P(X<60)=0.61$` }, { x: 80, p: .86, say: R`Large: $P(X>80)=0.14\Rightarrow P(X<80)=0.86$` }, 2, 2, ' mm').steps });
{
  const t = two({ x: 20, p: .05, say: R`5% of the time below 20: $P(X<20)=0.05$` }, { x: 30, p: .85, say: R`15% of the time above 30: $P(X<30)=0.85$` }, 2, 2, ' °C');
  t.steps.push({ t: 'Variance', l: [R`$\sigma^2=(${fx(t.sd, 2)})^2$`], a: R`$\sigma^2=${fx(t.sd ** 2, 2)}$`, w: 'The question asks for the **variance**, so do not stop at $\\sigma$.' });
  add(10, '10.2', '13(c)', 'The 1 June maximum temperature is normal. It is above 30 °C 15% of the time and below 20 °C 5% of the time. Find the mean and the variance.', { lq: 1, hint: 'Areas below: 0.05 at 20 and 0.85 at 30. Square σ at the end.', book: '26.13, 13.91', steps: t.steps });
}
{
  const t = two({ x: 240, p: .45, say: R`55% are over 240: $P(X<240)=0.45$` }, { x: 250, p: .9, say: R`10% are 250 or more: $P(X<250)=0.90$` }, 2, 2, ' cm'), m = +fx(t.mu, 2), s = +fx(t.sd, 2);
  add(10, '10.2', '14(a)', 'Stick lengths are normal. 10% are 250 cm or more and 55% are over 240 cm. Find the probability that a stick is shorter than 235 cm.', { lq: 1, hint: 'Find μ and σ first, then one more probability.', book: '0.203', steps: [...t.steps, xs(m, s, { k: 'lt', a: 235, say: 'Now find the probability' })] });
}
{
  const t = two({ x: 25, p: .15, say: R`15th percentile: $P(X<25)=0.15$` }, { x: 50, p: .9, say: R`90th percentile: $P(X<50)=0.90$` }, 2, 2), m = +fx(t.mu, 2), s = +fx(t.sd, 2);
  add(10, '10.2', '14(b)', 'The 90th percentile of a normal distribution is 50 and the 15th percentile is 25. Find (i) μ and σ (ii) the 40th percentile.', { lq: 1, hint: 'A percentile is an area below.', book: '36.17, 10.79, 33.44', steps: [...t.steps, inv(m, s, .4, '40th percentile', '', '', 'x_{0.40}')] });
}
{
  const t = two({ x: 25, p: .1, say: R`10% are below 25: $P(X<25)=0.10$` }, { x: 85, p: .95, say: R`5% are above 85: $P(X<85)=0.95$` }, 1, 1, ' g'), z = iz(.875), m = +fx(t.mu, 1), s = +fx(t.sd, 1);
  add(10, '10.2', '15(a)', '5% of articles are heavier than 85 g and 10% are lighter than 25 g. Masses are normal. Find μ and σ, and the range symmetrical about the mean that holds 75% of the masses.', { lq: 1, hint: 'Middle 75% leaves 12.5% in each tail.', book: '51.3, 20.5, 26.72, 73.88', note: 'The book prints the range as 26.72 to 73.88. Its centre is 50.3, not 51.3, so that looks like a printing slip. With μ = 51.3 and σ = 20.5 the range is the one shown here.', steps: [...t.steps, { t: 'Middle 75%', l: [R`Each tail $=\frac{1-0.75}{2}=0.125$, so $z=\pm${z}$`, R`$51.3\pm${z}(20.5)=51.3\pm${fx(z * s, 2)}$`], a: R`From $${fx(m - z * s, 2)}$ g to $${fx(m + z * s, 2)}$ g`, w: '"Symmetrical about the mean" means the same distance on both sides, so use $\\mu-z\\sigma$ and $\\mu+z\\sigma$. Check: the middle of your two answers must be $\\mu$.', v: bell({ regions: [[-z, z]], marks: [{ z: -z, t: fx(m - z * s, 1) }, { z, t: fx(m + z * s, 1) }] }) }] });
}
add(10, '10.2', '15(b)', 'In an exam 80% passed and 10% got distinction. Pass marks are 40 and distinction marks are 75. Marks are normal. Estimate the average marks.', { lq: 1, hint: '80% pass means 20% are below 40.', book: '53.87, 16.48', steps: two({ x: 40, p: .2, say: R`80% passed: $P(X<40)=0.20$` }, { x: 75, p: .9, say: R`10% distinction: $P(X<75)=0.90$` }, 2, 2).steps });
add(10, '10.2', '16(a)', 'Why is the normal distribution important? Describe its properties.', {
  kind: 'theory', hint: 'Give 3 reasons, then 6 to 8 properties with formulas.', steps: theory([
    ['Why it matters', 'Many real measurements (heights, marks, errors) follow it. It is a close substitute for other distributions when n is large. By the central limit theorem, sample means follow it too.', 'One short line for each reason is enough.'],
    ['Shape', R`Bell shaped, one peak, symmetrical about $\mu$, range $-\infty$ to $\infty$, total area = 1.`, 'Draw a small labelled curve. It earns marks and saves writing.'],
    ['Centre', R`Mean = Median = Mode = $\mu$. Maximum height at $x=\mu$ is $\frac{1}{\sigma\sqrt{2\pi}}$.`, 'Symmetry plus one peak forces all three averages to be the same point.'],
    ['Fixed areas', R`$\mu\pm\sigma$: 68.27%, $\quad\mu\pm2\sigma$: 95.45%, $\quad\mu\pm3\sigma$: 99.73%`, 'These are the most quoted facts in MCQs.'],
    ['Quartiles and deviations', R`$Q_1=\mu-0.6745\sigma,\;Q_3=\mu+0.6745\sigma,\;Q.D.=0.6745\sigma,\;M.D.=0.7979\sigma$`, 'Short forms: Q.D. is about $\\frac{2}{3}\\sigma$ and M.D. is about $\\frac{4}{5}\\sigma$.'],
    ['Moments', R`$\mu_1=\mu_3=0,\;\mu_2=\sigma^2,\;\mu_4=3\sigma^4,\;\beta_1=0,\;\beta_2=3$`, 'All odd moments are 0 because the left side cancels the right side.'],
    ['Points of inflexion', R`At $x=\mu-\sigma$ and $x=\mu+\sigma$. The curve approaches the x-axis but never touches it.`, 'Inflexion is where the curve stops bending down and starts bending out.'],
    ['Sum of normals', R`If $X_1,X_2$ are independent normal, $X_1+X_2\sim N(\mu_1+\mu_2,\;\sigma_1^2+\sigma_2^2)$`, 'Add the variances, never the standard deviations. Chapter 11 uses this idea.']])
});
add(10, '10.2', '16(b)', 'X is normal with μ = 25 and σ = 5. Find (i) both quartiles (ii) the median (iii) the mean deviation.', { hint: '0.6745 for quartiles, 0.7979 for mean deviation.', book: '21.6, 28.4, 25, 4', steps: [{ t: '(i) Quartiles', l: [R`$Q_1=25-0.6745(5)$`, R`$Q_3=25+0.6745(5)$`], a: R`$Q_1=21.63,\;Q_3=28.37$`, w: 'Quartile = mean plus or minus 0.6745 standard deviations.' }, { t: '(ii) Median', l: [R`Median $=\mu$`], a: '$25$', w: 'Mean, median and mode are equal in a normal distribution.' }, { t: '(iii) Mean deviation', l: [R`$M.D.=0.7979\sigma=0.7979(5)$`], a: R`$=3.99\approx4$`, w: 'Quick version: $\\frac{4}{5}\\sigma=\\frac{4}{5}(5)=4$.' }] });
add(10, '10.2', '16(c)', 'The lower and upper quartiles of a normal distribution are 8 and 17. Find the mean and standard deviation.', { lq: 1, hint: R`$\mu=\frac{Q_1+Q_3}{2}$ and $\sigma=\frac{Q_3-Q_1}{1.349}$`, book: '12.5, 6.67', steps: [{ t: 'Mean', l: [R`$\mu=\frac{Q_1+Q_3}{2}=\frac{8+17}{2}$`], a: R`$\mu=12.5$`, w: 'The quartiles are the same distance from the mean, so the mean is exactly halfway between them.' }, { t: 'Standard deviation', l: [R`$\sigma=\frac{Q_3-Q_1}{1.349}=\frac{9}{1.349}$`], a: R`$\sigma=${fx(9 / 1.349, 2)}$`, w: '$Q_3-Q_1=2(0.6745)\\sigma=1.349\\sigma$. Divide to get $\\sigma$.' }] });
{
  const t = two({ x: 53, p: .04, say: R`$P(X<53)=0.04$` }, { x: 65, p: .97, say: R`$P(X<65)=0.97$` }, 2, 4);
  add(10, '10.2', '16(d)', 'X is normal with P(X < 53) = 0.04 and P(X < 65) = 0.97. Find the inter-quartile range.', { lq: 1, hint: 'Only σ is needed: IQR = 1.349σ.', book: '4.46', steps: [...t.steps.slice(0, 3), { t: 'Inter-quartile range', l: [R`$Q_3-Q_1=1.349\sigma=1.349(${fx(t.sd, 4)})$`], a: R`$=${fx(1.349 * t.sd, 2)}$`, w: 'The mean cancels when you subtract the quartiles, so you can skip finding $\\mu$. That saves time.' }] });
}
add(10, '10.2', '17(a)', 'The second moment about the mean of a normal distribution is 4. Find the third and fourth moments about the mean.', { hint: R`$\mu_2=\sigma^2,\;\mu_3=0,\;\mu_4=3\sigma^4$`, book: '0, 48', steps: [{ t: 'Third moment', l: ['All odd moments about the mean are zero.'], a: R`$\mu_3=0$`, w: 'Positive and negative cubes cancel because the curve is symmetrical.' }, { t: 'Fourth moment', l: [R`$\mu_4=3\sigma^4=3(\sigma^2)^2=3(4)^2$`], a: R`$\mu_4=48$`, w: '$\\mu_2=4$ is already $\\sigma^2$. Square it once, do not use $4^4$.' }] });
add(10, '10.2', '17(b)', 'Find the area of a normal curve inside μ ± σ, μ ± 2σ and μ ± 3σ.', { hint: R`$2\Phi(k)-1$ for k = 1, 2, 3`, book: '0.6827, 0.9545, 0.9973', steps: [1, 2, 3].map(k => { const s = zs('abslt', k); return { t: `Within ${k === 1 ? '' : k}σ of the mean`, l: [R`$P(\mu-${k === 1 ? '' : k}\sigma<X<\mu+${k === 1 ? '' : k}\sigma)=P(|Z|<${k})$`, R`$=2\Phi(${k})-1=2(${tv(k)})-1$`], a: s.a, w: 'After standardising, $\\mu$ and $\\sigma$ disappear. That is why these three percentages are the same for every normal curve.', v: s.v }; }) });
add(10, '10.2', '17(c)', 'X ~ N(12.5, 9) and Y = 2X + 5. Find P(Y ≤ 21) and P(Y ≥ 45).', { lq: 1, hint: R`$\mu_Y=2\mu_X+5$ and $\sigma_Y=2\sigma_X$`, book: '0.06681, 0.00621', steps: [{ t: 'Find the mean and spread of Y', l: [R`$\mu_Y=2(12.5)+5=30$`, R`$\sigma_Y=2\sigma_X=2\sqrt{9}=6$`], w: 'Multiplying by 2 doubles both mean and spread. Adding 5 slides the curve along, so it changes the mean but **not** the spread.' }, xs(30, 6, { k: 'lt', a: 21, say: 'P(Y ≤ 21)' }), xs(30, 6, { k: 'gt', a: 45, say: 'P(Y ≥ 45)' })].map(s => (s.l = s.l.map(x => x.replace(/X/g, 'Y').replace(/Y\}$/, 'Y}')), s)) });
QS[10][QS[10].length - 1].steps[0].l[1] = R`$\sigma_Y=2\sigma_X=2\sqrt{9}=6$`;

/* ==================== Exercise 10.3 objective: [statement with ___, answer, why] ==================== */
const OBJ = {};
OBJ[10] = [
  ['The normal distribution is a ___ distribution that runs from −∞ to ∞.', 'continuous', 'It is for measurements, not counts.'],
  ['In a normal distribution σ is always ___.', 'positive', 'A spread cannot be zero or negative here.'],
  ['The normal distribution is bell shaped and ___.', 'symmetrical', 'Left half mirrors right half.'],
  ['If X ~ N(50, 25), then σ = ___.', '5', '25 is the variance. Take the root.'],
  ['The standard normal curve is highest at Z = ___.', '0', 'Z has mean 0.'],
  ['If P(Z < a) = 0.975, then a = ___.', '1.96', 'The famous 95% value.'],
  ['A normal curve is highest at X = ___.', 'μ', 'The peak is at the mean.'],
  ['The total area under a normal curve is ___.', '1', 'Total probability.'],
  ['z = 0 in the standard normal matches the ___ of any normal distribution.', 'mean', 'z = 0 means no distance from the mean.'],
  ['Mean, median and mode of a normal distribution are ___.', 'equal', 'Symmetry with one peak.'],
  ['___ = μ − 0.6745σ', 'Q₁', 'Lower quartile.'],
  ['___ = μ + 0.6745σ', 'Q₃', 'Upper quartile.'],
  ['Quartile deviation is about ___ of σ.', '2/3', '0.6745σ exactly.'],
  ['Mean deviation is about ___ of σ.', '4/5', '0.7979σ exactly.'],
  ['μ ± 0.6745σ contains ___ percent of the area.', '50', 'Between the two quartiles.'],
  ['μ ± σ contains ___ percent of the area.', '68.27', 'One σ on each side.'],
  ['μ ± 2σ contains ___ percent of the area.', '95.45', 'Two σ on each side.'],
  ['μ ± 3σ contains ___ percent of the area.', '99.73', 'Almost everything.'],
  ['All odd moments about the mean of a normal distribution are ___.', 'zero', 'Left and right cancel.'],
  ['In a normal distribution β₁ = 0 and β₂ = ___.', '3', '3σ⁴ divided by σ⁴.'],
  ['The normal curve is neither flat-topped nor sharply peaked. It is ___.', 'mesokurtic', 'β₂ = 3 is the middle case.'],
  ['The two points of inflexion are ___ from the mean.', 'equidistant', 'Both are σ away.'],
  ['True or false: the parameters of a normal distribution are μ and σ².', 'true', 'Centre and spread fix the whole curve.'],
  ['True or false: X ~ N(μ, σ²) means mean μ and variance σ².', 'true', 'The second number is the variance.'],
  ['True or false: the standard normal has mean 0 and variance 1.', 'true', 'By definition of Z.'],
  ['True or false: the standard normal curve is highest at Z = 1.', 'false', 'It is highest at 0.'],
  ['True or false: the standard normal is symmetrical about Z = 0.', 'true', 'φ(−z) = φ(z).'],
  ['True or false: if P(Z < a) = 0.025, then a = −1.96.', 'true', 'Small left area, negative z.'],
  ['True or false: if P(Z < a) = 0.975, then a = 1.96.', 'true', 'Mirror of the line above.'],
  ['True or false: if P(|Z| < a) = 0.95, then a = 1.96.', 'true', '2.5% is left in each tail.'],
  ['True or false: every normal curve has its highest point at X = 0.', 'false', 'It is at X = μ.'],
  ['True or false: the shape of a normal curve depends on μ and σ.', 'true', 'They are its only two settings.'],
  ['True or false: σ controls how flat the curve is.', 'true', 'Bigger σ, flatter curve.'],
  ['True or false: the normal curve is symmetrical and bell shaped.', 'true', 'Its basic shape.'],
  ['True or false: in a normal distribution mean = median = mode.', 'true', 'All are at the centre.'],
  ['True or false: Q₁ = μ − 0.6745σ and Q₃ = μ + 0.6745σ.', 'true', 'z = ±0.6745 cuts off 25%.'],
  ['True or false: mean and variance of a normal distribution are always equal.', 'false', 'That is the Poisson distribution.'],
  ['True or false: the expected value of a normal variable is μ.', 'true', 'E(X) = μ.'],
  ['True or false: the standard deviation of a normal variable is σ.', 'true', 'By definition.'],
  ['True or false: Q.D. = 0.6745σ.', 'true', 'Half of 1.349σ.'],
  ['True or false: M.D. = 0.7979σ.', 'true', 'σ√(2/π).'],
  ['True or false: the middle 95.45% lies within μ ± σ.', 'false', 'That needs μ ± 2σ.'],
  ['True or false: all even moments about the mean are zero.', 'false', 'The odd ones are zero.'],
  ['True or false: all odd moments about the mean are zero.', 'true', 'Because of symmetry.'],
  ['True or false: β₁ = 0 and β₂ = 3 for a normal distribution.', 'true', 'No skewness, normal peak.'],
  ['True or false: the points of inflexion are at μ ± 2σ.', 'false', 'They are at μ ± σ.'],
  ['True or false: the curve gets closer to the x-axis but never touches it.', 'true', 'It is asymptotic.']
];
