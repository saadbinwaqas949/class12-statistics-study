/* Chapter 14 exercises. Each line uses the rounded number shown just before it, exactly as you would on paper. */

const W14 = {
  table: 'Every formula in this chapter eats the same food: $\\sum x,\\sum y,\\sum xy,\\sum x^2,\\sum y^2$ and n. Make one neat table and the rest is substitution. Check the totals twice, because one wrong total spoils everything after it.',
  b: 'Top: how x and y move **together**. Bottom: how much x moves **on its own**. So b tells you how much y changes when x goes up by 1.',
  bxy: 'The top is exactly the same number as before. Only the bottom changes: now use the variable you are predicting **from**, which is y.',
  a: 'The best line always passes through $(\\bar{x},\\bar{y})$. Start at $\\bar{y}$ and walk back $b\\bar{x}$ to reach the y-axis. That height is a.',
  line: 'Write the final equation clearly with a hat on y. The hat means "estimated".',
  est: 'Replace x by the given value. The result is the average y we expect for that x.',
  r: 'Same top as b. The bottom uses both spreads, so the units cancel and r always lands between $-1$ and $+1$.',
  rsign: 'r always takes the same sign as the two regression coefficients.'
};
const dp = (x, d = 4) => nt(x, d);
const tot = (x, y) => ({ n: x.length, X: sum(x), Y: sum(y), XY: sum(x.map((v, i) => v * y[i])), X2: sum(x.map(v => v * v)), Y2: sum(y.map(v => v * v)) });

function dataTable(x, y, xl, yl, sq, X = 'x', Y = 'y') {
  const t = tot(x, y), h = [xl ? `${xl} $${X}$` : `$${X}$`, yl ? `${yl} $${Y}$` : `$${Y}$`, `$${X}${Y}$`, `$${X}^2$`].concat(sq ? [`$${Y}^2$`] : []), N = v => nt(v, 4);
  return table(h, x.map((v, i) => [N(v), N(y[i]), N(v * y[i]), N(v * v)].concat(sq ? [N(y[i] * y[i])] : [])), [N(t.X), N(t.Y), N(t.XY), N(t.X2)].concat(sq ? [N(t.Y2)] : []), 'num');
}
const numS = t => R`${t.n}(${nt(t.XY)})-(${nt(t.X)})(${nt(t.Y)})`;
/* Y on X from sums */
function stepB(t, d = 4) {
  const A = t.n * t.XY - t.X * t.Y, B = t.n * t.X2 - t.X ** 2, b = +fx(A / B, d);
  return { b, A, B, step: { t: 'Slope of Y on X', l: [R`$b_{yx}=\frac{n\sum xy-(\sum x)(\sum y)}{n\sum x^2-(\sum x)^2}$`, R`$=\frac{${numS(t)}}{${t.n}(${nt(t.X2)})-(${nt(t.X)})^2}=\frac{${nt(A)}}{${nt(B)}}$`], a: R`$b_{yx}=${dp(b, d)}$`, w: W14.b } };
}
function stepA(t, b, d = 4) { const a = +fx((t.Y - b * t.X) / t.n, d); return { a, step: { t: 'Intercept', l: [R`$a=\frac{\sum y-b\sum x}{n}=\frac{${nt(t.Y)}-${pr(dp(b, 5))}(${nt(t.X)})}{${t.n}}$`], a: `$a=${dp(a, d)}$`, w: W14.a } }; }
function stepBxy(t, d = 4) {
  const A = t.n * t.XY - t.X * t.Y, B = t.n * t.Y2 - t.Y ** 2, b = +fx(A / B, d);
  return { b, A, B, step: { t: 'Slope of X on Y', l: [R`$b_{xy}=\frac{n\sum xy-(\sum x)(\sum y)}{n\sum y^2-(\sum y)^2}$`, R`$=\frac{${nt(A)}}{${t.n}(${nt(t.Y2)})-(${nt(t.Y)})^2}=\frac{${nt(A)}}{${nt(B)}}$`], a: R`$b_{xy}=${dp(b, d)}$`, w: W14.bxy } };
}
function stepAxy(t, b, d = 4) { const a = +fx((t.X - b * t.Y) / t.n, d); return { a, step: { t: 'Intercept of X on Y', l: [R`$a_{xy}=\frac{\sum x-b_{xy}\sum y}{n}=\frac{${nt(t.X)}-${pr(dp(b, 5))}(${nt(t.Y)})}{${t.n}}$`], a: R`$a_{xy}=${dp(a, d)}$`, w: 'Same idea with x and y swapped. Start at $\\bar{x}$ and take away $b_{xy}\\bar{y}$.' } }; }
const eqL = (a, b, o = 'y', i = 'x', d = 4) => R`\hat{${o}}=${dp(a, d)}${sg(dp(b, 5))}\,${i}`;
const lineS = (a, b, o = 'y', i = 'x') => ({ t: `Regression line of ${o.toUpperCase()} on ${i.toUpperCase()}`, l: [], a: `$${eqL(a, b, o, i)}$`, w: W14.line });
const estS = (a, b, v, o = 'y', i = 'x', say, d = 2) => { const e = a + b * v; return { t: say || `Estimate ${o} when ${i} = ${nt(v)}`, l: [R`$\hat{${o}}=${dp(a)}${sg(dp(b, 5))}(${nt(v, 3)})$`], a: R`$\hat{${o}}=${fx(e, d)}$`, w: W14.est, e }; };
function stepR(t, d = 3) { const A = t.n * t.XY - t.X * t.Y, B = t.n * t.X2 - t.X ** 2, C = t.n * t.Y2 - t.Y ** 2, r = A / Math.sqrt(B * C); return { r, step: { t: 'Correlation coefficient', l: [R`$r=\frac{n\sum xy-(\sum x)(\sum y)}{\sqrt{[n\sum x^2-(\sum x)^2][n\sum y^2-(\sum y)^2]}}$`, R`$=\frac{${numS(t)}}{\sqrt{[${t.n}(${nt(t.X2)})-(${nt(t.X)})^2][${t.n}(${nt(t.Y2)})-(${nt(t.Y)})^2]}}$`, R`$=\frac{${nt(A)}}{\sqrt{(${nt(B)})(${nt(C)})}}$`], a: `$r=${fx(r, d)}$`, w: W14.r } }; }

/* complete fit of Y on X from data */
function fit({ x, y, xl, yl, est = [], d = 4, sq = false }) {
  const t = tot(x, y), B = stepB(t, d), A = stepA(t, B.b, d);
  return { t, b: B.b, a: A.a, steps: [{ t: 'Make the table', l: [`$n=${t.n}$`], h: dataTable(x, y, xl, yl, sq), w: W14.table }, B.step, A.step, lineS(A.a, B.b), ...est.map(e => estS(A.a, B.b, e.x, 'y', 'x', e.say, e.d ?? 2))] };
}
/* both lines, optional r */
function both({ x, y, xl, yl, r = true, d = 4 }) {
  const t = tot(x, y), B = stepB(t, d), A = stepA(t, B.b, d), Q = stepBxy(t, d), P = stepAxy(t, Q.b, d), Rr = stepR(t);
  return { t, b: B.b, a: A.a, c: Q.b, k: P.a, r: Rr.r, steps: [{ t: 'Make the table', l: [`$n=${t.n}$`], h: dataTable(x, y, xl, yl, true), w: W14.table }].concat(r ? [Rr.step] : [], [B.step, A.step, lineS(A.a, B.b), Q.step, P.step, lineS(P.a, Q.b, 'x', 'y')]) };
}
/* b and a from means */
const meanA = (yb, b, xb, o = 'y', i = 'x', d = 4) => { const a = +fx(yb - b * xb, d); return { a, step: { t: `Intercept of ${o.toUpperCase()} on ${i.toUpperCase()}`, l: [R`$a=\bar{${o}}-b\,\bar{${i}}=${nt(yb)}-${pr(dp(b, 5))}(${nt(xb)})$`], a: `$a=${dp(a, d)}$`, w: W14.a } }; };
const given14 = (l, w) => ({ t: 'Write what is given', l, w: w || 'List the totals first and choose the version of the formula that uses exactly these totals.' });
const geo = (a, b, d = 2) => { const s = a < 0 ? -1 : 1, r = s * Math.sqrt(a * b); return { t: 'r from the two slopes', l: [R`$r=\pm\sqrt{b_{yx}\,b_{xy}}=${s < 0 ? '-' : '+'}\sqrt{(${a})(${b})}$`], a: `$r=${fx(r, d)}$`, w: `r is the geometric mean of the two slopes. ${s < 0 ? 'Both slopes are **negative**, so choose the minus sign.' : 'Both slopes are **positive**, so choose the plus sign.'}` }; };

/* ==================== Exercise 14.1 ==================== */
add(14, '14.1', '1(a)', 'What is a scatter diagram? What is its role in regression?', { kind: 'theory', hint: 'A picture first, an equation second.', steps: theory([
  ['Meaning', 'A graph of the pairs (x, y), one dot for each pair. x goes on the horizontal axis and y on the vertical axis.', 'Each dot is one person, one plot or one day.'],
  ['Shows the type', 'Dots around a straight line: linear relation. Around a curve: non-linear. No pattern: no relation.', 'This tells you whether a straight line is sensible at all.'],
  ['Shows the direction', 'Rising dots: direct relation (positive b). Falling dots: inverse relation (negative b).', 'You can guess the sign of b and r before calculating.'],
  ['Shows the strength', 'Dots close to the line mean good estimates. Wide scatter means poor estimates.', 'It also shows strange points that may be recording mistakes.']]) });
add(14, '14.1', '1(b)', 'Explain (i) regression (ii) regressand (iii) regressor.', { kind: 'theory', hint: 'Which one is predicted, which one is used?', steps: theory([
  ['(i) Regression', 'The dependence of the average value of one variable on given values of another.', 'It predicts an average, not one exact value.'], ['(ii) Regressand', 'The variable being predicted. Also called dependent variable, Y. It is random.', 'Example: crop yield.'], ['(iii) Regressor', 'The variable used for predicting. Also called independent variable, x. It is fixed by us.', 'Example: amount of fertilizer.']]) });
add(14, '14.1', '1(c)', 'Explain (i) simple linear regression (ii) simple linear regression coefficient.', { kind: 'theory', hint: 'One x, straight line, slope β.', steps: theory([
  ['(i) Simple linear regression', R`One regressor and a straight line: $\mu_{Y|x}=\alpha+\beta x$`, '"Simple" = one x. "Linear" = straight line.'], ['(ii) Regression coefficient', R`$\beta$ is the change in the average of Y when x increases by 1 unit. It is the slope of the line and is estimated by b.`, 'Positive: line rises. Negative: line falls. Zero: no linear dependence.']]) });
{
  const f = fit({ x: [0, 10, 20, 30, 40], y: [.51, .55, .57, .59, .63], xl: 'Temp', yl: 'Heat', est: [{ x: 25, say: 'Estimate at 25 °C', d: 3 }] });
  f.steps.splice(1, 0, { t: 'Scatter diagram', l: ['The five points lie close to a rising straight line, so a linear regression is suitable.'], h: miniScatter([[.05, .1], [.27, .42], [.5, .56], [.73, .7], [.95, .97]], [0, .08, 1, .98], 'Specific heat against temperature'), w: 'Label both axes and give the scale. Examiners look for that.' });
  add(14, '14.1', '2(a)', 'Specific heat (y) at temperature (x): x = 0, 10, 20, 30, 40 °C and y = 0.51, 0.55, 0.57, 0.59, 0.63. Draw the scatter diagram, fit the line of y on x and estimate y at 25 °C.', { lq: 1, hint: 'Table, b, a, line, then put x = 25.', book: 'ŷ = 0.514 + 0.0028x; 0.584', steps: f.steps });
}
{
  const t1 = { n: 10, X: 20, Y: 260, XY: 3490, X2: 3144 }, b1 = stepB(t1), a1 = stepA(t1, b1.b);
  const b2 = (1007425 - 100 * 125 * 80) / (1585000 - 100 * 125 ** 2), b3 = +fx(9871 / 2800, 4), b4 = +fx((364 - 8 * 7 * 5) / 132, 4);
  add(14, '14.1', '2(b)', R`Find $\hat{y}=a+bx$ when (i) n = 10, Σx = 20, Σy = 260, Σxy = 3490, Σx² = 3144 (ii) n = 100, x̄ = 125, ȳ = 80, Σxy = 1007425, Σx² = 1585000 (iii) x̄ = 52, ȳ = 237, Σ(x−x̄)² = 2800, Σ(x−x̄)(y−ȳ) = 9871 (iv) n = 8, x̄ = 7, ȳ = 5, Σxy = 364, Σ(x−x̄)² = 132.`, {
    lq: 1, hint: 'Look at what is given and choose the matching version of b.', book: '24.0864 + 0.9568x; 38.75 + 0.33x; 53.70 + 3.525x; 0.5459 + 0.6363x', steps: [
      { ...b1.step, t: '(i) Totals are given' }, { ...a1.step, t: '(i) Intercept and line', a: `$${eqL(a1.a, b1.b)}$` },
      { t: '(ii) Means are given', l: [R`$b=\frac{\sum xy-n\bar{x}\bar{y}}{\sum x^2-n\bar{x}^2}=\frac{1007425-100(125)(80)}{1585000-100(125)^2}=\frac{7425}{22500}=${nt(b2)}$`, R`$a=\bar{y}-b\bar{x}=80-0.33(125)=${nt(80 - b2 * 125)}$`], a: `$${eqL(80 - b2 * 125, b2)}$`, w: 'When means are given instead of totals, use this version. It is the same formula with top and bottom divided by n.' },
      { t: '(iii) Deviations are given', l: [R`$b=\frac{\sum(x-\bar{x})(y-\bar{y})}{\sum(x-\bar{x})^2}=\frac{9871}{2800}=${nt(b3)}$`, R`$a=237-${nt(b3)}(52)=${nt(237 - b3 * 52)}$`], a: `$${eqL(237 - b3 * 52, b3)}$`, w: 'The easiest case: the top and the bottom are already worked out for you. n is not needed.' },
      { t: '(iv) Mixed information', l: [R`Top: $\sum xy-n\bar{x}\bar{y}=364-8(7)(5)=84$. Bottom: $132$`, R`$b=\frac{84}{132}=${nt(b4)},\quad a=5-${nt(b4)}(7)=${nt(5 - b4 * 7)}$`], a: `$${eqL(5 - b4 * 7, b4)}$`, w: 'You may mix versions. Any correct top goes with any correct bottom, because all tops are equal and all bottoms are equal. Only make sure both are **not** multiplied by n, or both are.' }]
  });
}
{
  const f = fit({ x: [25, 30, 35, 40, 45, 50], y: [78, 70, 65, 58, 48, 42] });
  f.steps.push({ t: '(i) Can we estimate x when y = 54?', l: ['No. This line predicts y from x. Here x is fixed (controlled), so it should not be estimated from y.'], w: 'The line was chosen to make errors in y small. It says nothing reliable about errors in x. For that you would need the line of X on Y.' }, estS(f.a, f.b, 37, 'y', 'x', '(ii) Estimate y when x = 37', 1));
  add(14, '14.1', '3(a)', 'x = 25, 30, 35, 40, 45, 50 and y = 78, 70, 65, 58, 48, 42. Estimate the line of Y on x. Can you use it to estimate (i) x when y = 54 (ii) y when x = 37? Calculate if yes, explain if no.', { lq: 1, hint: 'y falls as x rises, so expect a negative b.', book: 'ŷ = 114.4 − 1.45x; (i) no (ii) 61', steps: f.steps });
}
{
  const t = { n: 20, X: 400, Y: 220, X2: 8800, Y2: 2620, XY: 4300 }, B = stepB(t), A = stepA(t, B.b), Q = stepBxy(t), P = stepAxy(t, Q.b);
  add(14, '14.1', '3(b)', 'n = 20, Σx = 400, Σy = 220, Σx² = 8800, Σy² = 2620, Σxy = 4300. Find both regression lines. Which is more useful if (i) x = age and y = reaction time (ii) x = cost of a building and y = floor space?', { lq: 1, hint: 'The useful line predicts the variable that depends on the other.', book: 'ŷ = 13.5 − 0.125x; x̂ = 25.5 − 0.5y; (i) y on x (ii) x on y', steps: [B.step, A.step, lineS(A.a, B.b), Q.step, P.step, lineS(P.a, Q.b, 'x', 'y'), { t: 'Which line is useful?', l: ['(i) Reaction time depends on age, so use **y on x**.', '(ii) Cost depends on floor space, so use **x on y**.'], w: 'Ask "which one depends on the other?" The dependent variable is the one you predict.' }] });
}
{
  const f = fit({ x: [56, 42, 72, 36, 63, 47, 55, 49, 38, 42, 68, 60], y: [147, 125, 160, 118, 149, 128, 150, 145, 115, 140, 152, 155], xl: 'Age', yl: 'BP', est: [{ x: 45, say: 'Estimate for a woman aged 45', d: 1 }] });
  f.steps.push({ t: 'Change in blood pressure for one year of age', l: ['This is the slope b.'], a: `$${dp(f.b)}$ units per year`, w: '"Change in y for a unit change in x" is another way of asking for b. No new calculation is needed.' });
  add(14, '14.1', '4(a)', 'Ages x of 12 women: 56, 42, 72, 36, 63, 47, 55, 49, 38, 42, 68, 60. Blood pressures Y: 147, 125, 160, 118, 149, 128, 150, 145, 115, 140, 152, 155. Fit the line of blood pressure on age, estimate it for age 45, and find the change for one year of age.', { lq: 1, hint: 'Large numbers: check each total twice.', book: 'ŷ = 80.78 + 1.138x; 132; 1.138', steps: f.steps });
}
{
  const f = fit({ x: [100, 200, 400, 500], y: [70, 70, 80, 100], xl: 'Fert.', yl: 'Yield' });
  f.steps.push({ ...estS(f.a, f.b, 0, 'y', 'x', '(ii) No fertilizer: x = 0', 0), w: 'At x = 0 the answer is simply a. That is the meaning of the intercept.' }, { ...estS(f.a, f.b, 300, 'y', 'x', '(iii) Average fertilizer: x = 300', 0), w: 'The average of x always gives the average of y, because the line passes through $(\\bar{x},\\bar{y})$. Here $\\bar{y}=80$.' }, { t: '(iv) Increase for each kilogram', l: ['This is b.'], a: '$0.07$ bushels per kg', w: 'Slope = extra yield for one extra kilogram.' });
  add(14, '14.1', '4(b)', 'Fertilizer x = 100, 200, 400, 500 kg and yield y = 70, 70, 80, 100 bushels. (i) Fit y on x. Estimate the yield (ii) with no fertilizer (iii) with the average amount. (iv) How much does each kilogram add?', { lq: 1, hint: '(ii) is a, (iv) is b.', book: 'ŷ = 59 + 0.070x; 59; 80; 0.070', steps: f.steps });
}
add(14, '14.1', '5(a)', 'Describe the properties of the least squares regression line.', { kind: 'theory', hint: 'Four properties, each with a formula.', steps: theory([
  ['Passes through the means', R`The line always goes through $(\bar{x},\bar{y})$.`, 'Put $x=\\bar{x}$ in the equation and you get $\\hat{y}=\\bar{y}$.'], ['Errors cancel', R`$\sum e=\sum(y-\hat{y})=0$`, 'Points above the line balance points below it.'], ['Totals agree', R`$\sum y=\sum\hat{y}$, so the mean of $\hat{y}$ equals $\bar{y}$`, 'This follows directly from errors adding to zero.'], ['Smallest squares', R`$\sum e^2$ is the least possible: $\sum e^2=\sum y^2-a\sum y-b\sum xy$`, 'Any other line gives a bigger total. That is why it is called "least squares".']]) });
{
  const x = [72, 66, 67, 69, 74, 61, 66, 62, 70, 63], y = [178, 141, 158, 165, 180, 133, 159, 140, 160, 136], f = fit({ x, y, xl: 'Height', yl: 'Weight', est: [{ x: 68, say: 'Weight for height 68 inches' }] }), h = x.map(v => f.a + f.b * v), e = y.map((v, i) => v - h[i]);
  f.steps.push({ t: 'Estimated values and deviations', l: [], h: table(['$x$', '$y$', R`$\hat{y}=a+bx$`, R`$e=y-\hat{y}$`], x.map((v, i) => [v, y[i], fx(h[i], 2), fx(e[i], 2)]), [sum(x), sum(y), fx(sum(h), 1), fx(sum(e), 1)], 'num'), a: R`$\sum\hat{y}=\sum y=${sum(y)}$ and $\sum e=0$`, w: 'Put each height into the equation to get $\\hat{y}$, then subtract. Tiny leftovers such as 0.01 come only from rounding.' });
  add(14, '14.1', '5(b)', 'Heights x = 72, 66, 67, 69, 74, 61, 66, 62, 70, 63 and weights y = 178, 141, 158, 165, 180, 133, 159, 140, 160, 136. Fit the line, estimate the weight for 68 inches, find all estimated values, and show that they total Σy and that the deviations total zero.', { lq: 1, hint: 'Keep 4 decimals in b so the deviations really add to zero.', book: 'ŷ = −94.4 + 3.72x; 158.76', steps: f.steps });
}
{
  const f = fit({ x: [10, 20, 30, 40], y: [312, 509, 682, 865], xl: 'Coins', yl: 'Weight' });
  f.steps.push({ t: '(i) Empty box', l: ['No coins means x = 0.'], a: R`$\hat{y}=a=${dp(f.a)}$`, w: 'The intercept is the weight when there are no coins, so it is the box itself.' }, { t: '(ii) One coin', l: ['Each extra coin adds b.'], a: `$b=${dp(f.b)}$`, w: 'Slope = weight added by one more coin.' }, { t: 'A point on the line', l: [R`$(\bar{x},\bar{y})=\left(\frac{100}{4},\frac{${f.t.Y}}{4}\right)$`], a: `$(25,\\;${f.t.Y / 4})$`, w: 'The regression line **must** pass through the point of means.' });
  add(14, '14.1', '6(a)', 'Boxes hold x = 10, 20, 30, 40 identical coins and weigh y = 312, 509, 682, 865 in total. Fit y on x. Estimate (i) the weight of an empty box (ii) the weight of one coin. Name one point the line must pass through.', { lq: 1, hint: 'a and b have real meanings here.', book: 'ŷ = 134 + 18.32x; 134; 18.32; (25, 592)', steps: f.steps });
}
{
  const f = fit({ x: [65, 73, 42, 52, 84, 60, 70, 79, 60, 83, 57, 77, 54, 66, 89], y: [78, 88, 60, 73, 92, 77, 84, 89, 70, 89, 73, 88, 70, 85, 89], xl: 'I', yl: 'II' });
  f.steps.push({ t: 'Which boy can be helped?', l: ['The line predicts Paper II (y) from Paper I (x). So it can be used only for the boy who scored **63 on Paper I**.'], w: 'For the boy with 81 on Paper II you would need the line of X on Y.' }, estS(f.a, f.b, 63, 'y', 'x', 'His Paper II mark', 1));
  add(14, '14.1', '6(b)', 'Paper I marks x: 65, 73, 42, 52, 84, 60, 70, 79, 60, 83, 57, 77, 54, 66, 89. Paper II marks y: 78, 88, 60, 73, 92, 77, 84, 89, 70, 89, 73, 88, 70, 85, 89. Find the line of Y on x. One absent boy has 63 on Paper I, another has 81 on Paper II. For which can you use the line, and what mark do you give?', { lq: 1, hint: 'Y on x needs a known x.', book: 'ŷ = 35.53 + 0.665x; 63 on I gives 78 on II', steps: f.steps });
}
{
  const x = [59, 61, 63, 65, 67, 69, 71, 73, 75], y = [64, 66, 67, 67, 68, 69, 70, 72, 72], u = x.map(v => (v - 67) / 2), v = y.map(k => k - 68), t = tot(u, v), bvu = t.XY / t.X2, b = bvu / 2, xb = mean(x), yb = mean(y);
  const bR = +fx(b, 4), a = +fx(yb - bR * xb, 2);
  add(14, '14.1', '7(a)', 'Fathers’ heights x: 59, 61, 63, 65, 67, 69, 71, 73, 75. Sons’ heights y: 64, 66, 67, 67, 68, 69, 70, 72, 72. Fit y on x using u = (x − 67)/2 and v = y − 68. Predict the mean height of sons whose fathers are 70 inches tall.', {
    lq: 1, hint: 'Fit v on u first, then change back.', book: 'ŷ = 35.95 + 0.4833x; 69.78', steps: [
      { t: 'Make the coded table', l: ['$n=9$'], h: table(['$x$', '$y$', '$u$', '$v$', '$uv$', '$u^2$'], x.map((k, i) => [k, y[i], u[i], v[i], u[i] * v[i], u[i] ** 2]), [sum(x), sum(y), t.X, t.Y, t.XY, t.X2], 'num'), w: 'Coding turns big numbers into small ones. Subtract a middle value and divide by the gap. Because $\\sum u=0$, the formulas become very short.' },
      { t: 'Slope in coded units', l: [R`$b_{vu}=\frac{n\sum uv-(\sum u)(\sum v)}{n\sum u^2-(\sum u)^2}=\frac{\sum uv}{\sum u^2}=\frac{${t.XY}}{${t.X2}}$`], a: R`$b_{vu}=${nt(bvu, 4)}$`, w: 'When $\\sum u=0$, everything with $\\sum u$ disappears.' },
      { t: 'Change the slope back', l: [R`$b_{yx}=\frac{k}{h}\,b_{vu}=\frac{1}{2}(${nt(bvu, 4)})$`], a: R`$b_{yx}=${nt(bR, 4)}$`, w: 'x was divided by $h=2$ and y by $k=1$. Moving the origin never changes a slope, but changing the scale does, so multiply by $\\frac{k}{h}$.' },
      { t: 'Intercept and line', l: [R`$\bar{x}=${nt(xb)},\quad\bar{y}=\frac{${sum(y)}}{9}=${nt(yb, 4)}$`, R`$a=${nt(yb, 4)}-${nt(bR, 4)}(67)$`], a: `$${eqL(a, bR)}$`, w: W14.a },
      estS(a, bR, 70, 'y', 'x', 'Sons of fathers 70 inches tall')]
  });
}
{
  const n = 9, sd = -25, sd2 = 301, se = 12, se2 = 1006, sde = -469, A = n * sde - sd * se, B = n * se2 - se * se, b = +fx(A / B, 4), xb = 90 + sd / n, yb = 127 + se / n, a = +fx(+fx(xb, 4) - b * +fx(yb, 4), 2);
  add(14, '14.1', '7(b)', 'For 9 pairs of supply X and price Y: Σ(x−90) = −25, Σ(x−90)² = 301, Σ(y−127) = 12, Σ(y−127)² = 1006, Σ(x−90)(y−127) = −469. Find the line of X on Y and estimate the supply when the price is 125.', { lq: 1, hint: 'Call x − 90 = u and y − 127 = v. X on Y needs Σv² below.', book: 'x̂ = 143.69 − 0.44y; 88.69', steps: [
    { t: 'Rename the deviations', l: [R`Let $u=x-90$ and $v=y-127$`, R`$\sum u=-25,\;\sum v=12,\;\sum v^2=1006,\;\sum uv=-469$`], w: 'Only the origin moved. The scale is unchanged, so slopes in u and v are the same as slopes in x and y.' },
    { t: 'Slope of X on Y', l: [R`$b_{xy}=\frac{n\sum uv-(\sum u)(\sum v)}{n\sum v^2-(\sum v)^2}=\frac{9(-469)-(-25)(12)}{9(1006)-(12)^2}=\frac{${A}}{${B}}$`], a: R`$b_{xy}=${b}$`, w: W14.bxy + ' Take care: $-(-25)(12)$ is $+300$.' },
    { t: 'Find the means', l: [R`$\bar{x}=90+\frac{\sum u}{n}=90+\frac{-25}{9}=${fx(xb, 4)}$`, R`$\bar{y}=127+\frac{\sum v}{n}=127+\frac{12}{9}=${fx(yb, 4)}$`], w: 'Average deviation added to the assumed mean gives the true mean.' },
    { t: 'Intercept and line', l: [R`$a_{xy}=\bar{x}-b_{xy}\bar{y}=${fx(xb, 4)}-(${b})(${fx(yb, 4)})$`], a: `$${eqL(a, b, 'x', 'y')}$`, w: 'x and y have swapped places, so $\\bar{x}$ comes first.' },
    { ...estS(a, b, 125, 'x', 'y', 'Supply when the price is 125') }] });
}
{
  const x = [400, 500, 600, 700, 800], y = [580, 1030, 1420, 1880, 2310], u = x.map(v => (v - 600) / 100), v = y.map(k => (k - 1400) / 10), t = tot(u, v), bvu = t.XY / t.X2, b = bvu * 10 / 100, a = mean(y) - b * 600;
  add(14, '14.1', '7(c)', 'Engine speed x = 400, 500, 600, 700, 800 and power y = 580, 1030, 1420, 1880, 2310. Fit y on x using x = 100u + 600 and y = 10v + 1400. Estimate y when x = 750.', { lq: 1, hint: 'h = 100 and k = 10.', book: 'ŷ = −1142 + 4.31x; 2090.5', steps: [
    { t: 'Make the coded table', l: [R`$u=\frac{x-600}{100},\quad v=\frac{y-1400}{10},\quad n=5$`], h: table(['$x$', '$y$', '$u$', '$v$', '$uv$', '$u^2$'], x.map((k, i) => [k, y[i], u[i], v[i], u[i] * v[i], u[i] ** 2]), [sum(x), sum(y), t.X, t.Y, t.XY, t.X2], 'num'), w: 'Turn the given equations around to get u and v. The numbers become small enough to do by hand.' },
    { t: 'Slope in coded units', l: [R`$b_{vu}=\frac{\sum uv}{\sum u^2}=\frac{${t.XY}}{${t.X2}}$`], a: R`$b_{vu}=${nt(bvu)}$`, w: 'This short form is allowed only because $\\sum u=0$.' },
    { t: 'Change the slope back', l: [R`$b_{yx}=\frac{k}{h}b_{vu}=\frac{10}{100}(${nt(bvu)})$`], a: R`$b_{yx}=${nt(b)}$`, w: 'k belongs to y (top) and h belongs to x (bottom), like $\\frac{y}{x}$.' },
    { t: 'Intercept and line', l: [R`$\bar{y}=\frac{${sum(y)}}{5}=${mean(y)},\quad\bar{x}=600$`, R`$a=${mean(y)}-${nt(b)}(600)$`], a: `$${eqL(a, b)}$`, w: W14.a }, estS(a, b, 750, 'y', 'x', null, 1)] });
}
{
  const X = [5, 8, 11, 14, 17, 20, 23, 26], Y = [7, 10, 16, 16, 25, 28, 28, 34], x = X.map(v => (v - 2) / 3), y = Y.map(v => (v + 2) / 3), f = fit({ x, y });
  f.steps.unshift({ t: 'First find x and y', l: [R`$x=\frac{(3x+2)-2}{3},\quad y=\frac{(3y-2)+2}{3}$`], h: table(null, [['$3x+2$', ...X], ['$x$', ...x], ['$3y-2$', ...Y], ['$y$', ...y]], null, 'num side'), w: 'The table does not give x and y directly. Undo the operations: for x subtract 2 then divide by 3, for y add 2 then divide by 3.' });
  f.steps.push({ ...estS(f.a, f.b, 5 / 3, 'y', 'x', 'Estimate y when x = 5/3') });
  add(14, '14.1', '8(a)', 'The table gives 3x + 2 = 5, 8, 11, 14, 17, 20, 23, 26 and 3y − 2 = 7, 10, 16, 16, 25, 28, 28, 34. Fit a line with x as independent variable. Estimate y when x = 5/3.', { lq: 1, hint: 'Recover x and y first.', book: 'ŷ = 1.714 + 1.286x; 3.86', steps: f.steps });
}
{
  const g = both({ x: [1, 3, 4, 6, 8, 9, 11, 14], y: [1, 2, 4, 4, 5, 7, 8, 9], r: false });
  g.steps.push({ t: 'Show that the lines meet at the means', l: [R`$\bar{x}=7,\;\bar{y}=5$`, R`Y on X at $x=7$: $\hat{y}=${dp(g.a)}+${dp(g.b)}(7)=${fx(g.a + g.b * 7, 2)}=\bar{y}$`, R`X on Y at $y=5$: $\hat{x}=${dp(g.k)}+${dp(g.c)}(5)=${fx(g.k + g.c * 5, 2)}=\bar{x}$`], a: 'Both lines pass through $(7,\\;5)$', w: 'Each regression line passes through the point of means, so that is where they cross.' }, estS(g.a, g.b, 7, 'y', 'x'), estS(g.k, g.c, 6, 'x', 'y'));
  add(14, '14.1', '8(b)', 'x = 1, 3, 4, 6, 8, 9, 11, 14 and y = 1, 2, 4, 4, 5, 7, 8, 9. Find the line of Y on X and of X on Y. Show that they meet at (x̄, ȳ). Estimate y when x = 7, and x when y = 6.', { lq: 1, hint: 'Same top for both slopes.', book: 'ŷ = 0.5455 + 0.6364x (5); x̂ = −0.5 + 1.5y (8.5)', steps: g.steps });
}
{
  const g = both({ x: [3, 2, 5, 1, 4], y: [13, 9, 27, 8, 18], r: false }), y6 = (6 - g.k) / g.c;
  g.steps.splice(4, 0, estS(g.a, g.b, 6, 'y', 'x', null, 1));
  g.steps.push({ t: R`Find y when $\hat{x}=6$ from the second line`, l: [R`$6=${dp(g.k)}+${dp(g.c)}\,y\Rightarrow y=\frac{6-${dp(g.k)}}{${dp(g.c)}}$`], a: `$y=${fx(y6, 2)}$`, w: 'Here the line of X on Y is being used backwards.' }, { t: 'Why are 29.1 and this answer different?', l: ['The first line makes errors in y as small as possible. The second makes errors in x as small as possible. They are different lines.', 'To estimate y, only the line of Y on X is correct. Using the other line backwards is not valid.'], w: 'The two lines agree only when all points lie exactly on one line ($r=\\pm1$).' });
  add(14, '14.1', '9(a)', 'x = 3, 2, 5, 1, 4 and y = 13, 9, 27, 8, 18. Fit ŷ on x and estimate y when x = 6. Fit x̂ on y and use it to find y for which x̂ = 6. Explain the difference.', { lq: 1, hint: 'A regression line works in one direction only.', book: 'ŷ = 0.9 + 4.7x (29.1); x̂ = 0.09 + 0.194y (30.46)', steps: g.steps });
}
const byDev = (no, Sxy, Sxx, Syy, d = 2) => [{ t: `${no} Both slopes`, l: [R`$b_{yx}=\frac{\sum(x-\bar{x})(y-\bar{y})}{\sum(x-\bar{x})^2}=\frac{${Sxy}}{${Sxx}}=${fx(Sxy / Sxx, d)}$`, R`$b_{xy}=\frac{\sum(x-\bar{x})(y-\bar{y})}{\sum(y-\bar{y})^2}=\frac{${Sxy}}{${Syy}}=${fx(Sxy / Syy, d)}$`], a: R`$b_{yx}=${fx(Sxy / Sxx, d)},\;\;b_{xy}=${fx(Sxy / Syy, d)}$`, w: 'One top, two bottoms. Divide by the x-spread to predict y, by the y-spread to predict x.' }];
const bySd = (no, S, n, sx, sy) => { const c = S / n; return [{ t: `${no} Covariance first`, l: [R`$s_{xy}=\frac{\sum(x-\bar{x})(y-\bar{y})}{n}=\frac{${S}}{${n}}=${fx(c, 4)}$`], w: 'Standard deviations already contain "divide by n", so the top must be divided by n as well.' }, { t: `${no} Both slopes`, l: [R`$b_{yx}=\frac{s_{xy}}{s_x^2}=\frac{${fx(c, 4)}}{(${sx})^2}=${fx(c / sx / sx, 2)}$`, R`$b_{xy}=\frac{s_{xy}}{s_y^2}=\frac{${fx(c, 4)}}{(${sy})^2}=${fx(c / sy / sy, 2)}$`], a: R`$b_{yx}=${fx(c / sx / sx, 2)},\;\;b_{xy}=${fx(c / sy / sy, 2)}$`, w: 'Square the standard deviations to get variances.' }]; };
add(14, '14.1', '9(b)', 'Find both regression coefficients: (i) n = 10, Σ(x−x̄)² = 170, Σ(y−ȳ)² = 140, Σ(x−x̄)(y−ȳ) = 92 (ii) Σ(x−x̄)(y−ȳ) = 148, sₓ = 7.933, s_y = 16.627, n = 15.', { lq: 1, hint: 'Same top, different bottoms.', book: '0.54, 0.66; 0.16, 0.04', steps: [...byDev('(i)', 92, 170, 140), ...bySd('(ii)', 148, 15, 7.933, 16.627)] });

/* ==================== Exercise 14.2 ==================== */
add(14, '14.2', '1(a)', 'Differentiate regression and correlation, with examples.', { kind: 'theory', hint: 'Prediction against strength.', steps: theory([
  ['Purpose', 'Regression: predict the average of one variable from another. Correlation: measure how strongly two variables move together.', 'Equation against a single number.'], ['Variables', 'Regression: x is fixed, Y is random. Correlation: both are random.', 'In correlation neither is called dependent.'], ['Symmetry', R`Regression: $b_{yx}\ne b_{xy}$ in general. Correlation: $r_{xy}=r_{yx}$.`, 'Swapping x and y changes the line but not r.'], ['Units', 'b has units (for example kg per cm). r has no units.', 'That is why r can compare different data sets.'], ['Examples', 'Regression: yield from amount of fertilizer. Correlation: heights of brothers and sisters.', 'Pick examples where the direction is clear.']]) });
add(14, '14.2', '1(b)', 'Define correlation and the product moment coefficient of correlation.', { kind: 'theory', hint: 'Words, then formula, then range.', steps: theory([
  ['Correlation', 'The degree to which two random variables move together in a straight-line pattern.', 'Same direction: positive. Opposite directions: negative.'], ['Product moment coefficient', R`$r=\frac{s_{xy}}{s_x s_y}=\frac{\sum(x-\bar{x})(y-\bar{y})}{\sqrt{\sum(x-\bar{x})^2\sum(y-\bar{y})^2}}$`, 'Also called Karl Pearson’s coefficient.'], ['Range', R`$-1\le r\le1$, with no units`, 'Near ±1: strong. Near 0: weak.']]) });
add(14, '14.2', '1(c)', 'For 50 pairs of observations Σ(x−x̄)(y−ȳ) = 450. Find the covariance.', { hint: 'Divide by n.', book: '9', steps: [{ t: 'Covariance', l: [R`$s_{xy}=\frac{\sum(x-\bar{x})(y-\bar{y})}{n}=\frac{450}{50}$`], a: '$=9$', w: 'Covariance is the average product of deviations. Positive means x and y rise together.' }] });
{
  const x = [25, 29, 30, 30, 31, 32, 33, 35, 37, 38], y = [20, 22, 24, 29, 23, 31, 29, 31, 30, 31], mx = mean(x), my = mean(y), dx = x.map(v => v - mx), dy = y.map(v => v - my), A = sum(dx.map((v, i) => v * dy[i])), B = sum(dx.map(v => v * v)), C = sum(dy.map(v => v * v));
  add(14, '14.2', '2(a)', 'Ages of husbands x = 25, 29, 30, 30, 31, 32, 33, 35, 37, 38 and wives y = 20, 22, 24, 29, 23, 31, 29, 31, 30, 31. Find r using the deviations formula.', { lq: 1, hint: R`$r=\frac{\sum(x-\bar{x})(y-\bar{y})}{\sqrt{\sum(x-\bar{x})^2\sum(y-\bar{y})^2}}$`, book: '0.82', steps: [
    { t: 'Find the means', l: [R`$\bar{x}=\frac{${sum(x)}}{10}=${mx},\quad\bar{y}=\frac{${sum(y)}}{10}=${my}$`], w: 'This version is best when both means are whole numbers.' },
    { t: 'Make the deviations table', l: [], h: table(['$x$', '$y$', R`$x-\bar{x}$`, R`$y-\bar{y}$`, 'product', R`$(x-\bar{x})^2$`, R`$(y-\bar{y})^2$`], x.map((v, i) => [v, y[i], dx[i], dy[i], dx[i] * dy[i], dx[i] ** 2, dy[i] ** 2]), [sum(x), sum(y), 0, 0, A, B, C], 'num'), w: 'Check: both deviation columns must total 0. If not, a mean or a subtraction is wrong.' },
    { t: 'Substitute', l: [R`$r=\frac{${A}}{\sqrt{(${B})(${C})}}=\frac{${A}}{${fx(Math.sqrt(B * C), 2)}}$`], a: `$r=${fx(A / Math.sqrt(B * C), 2)}$`, w: 'Multiply under the root first, then take one root.' },
    { t: 'Meaning', l: ['Strong positive correlation: older husbands usually have older wives.'], w: 'One sentence of interpretation often earns the last mark.' }] });
}
{
  const x = [400, 200, 700, 100, 500, 300, 600], y = [50, 60, 20, 70, 40, 30, 10], t = tot(x, y), mx = mean(x), my = mean(y), A = t.XY - 7 * mx * my, B = t.X2 - 7 * mx * mx, C = t.Y2 - 7 * my * my;
  add(14, '14.2', '2(b)', 'Supply x = 400, 200, 700, 100, 500, 300, 600 and demand y = 50, 60, 20, 70, 40, 30, 10. Find r using the formula with means.', { lq: 1, hint: R`$r=\frac{\sum xy-n\bar{x}\bar{y}}{\sqrt{(\sum x^2-n\bar{x}^2)(\sum y^2-n\bar{y}^2)}}$`, book: '−0.857', steps: [{ t: 'Make the table', l: [R`$n=7,\;\bar{x}=${mx},\;\bar{y}=${my}$`], h: dataTable(x, y, 'Supply', 'Demand', true), w: W14.table }, { t: 'Work out top and bottom parts', l: [R`$\sum xy-n\bar{x}\bar{y}=${t.XY}-7(${mx})(${my})=${A}$`, R`$\sum x^2-n\bar{x}^2=${t.X2}-7(${mx})^2=${B}$`, R`$\sum y^2-n\bar{y}^2=${t.Y2}-7(${my})^2=${C}$`], w: 'Find the three parts separately. It keeps the final fraction clean.' }, { t: 'Substitute', l: [R`$r=\frac{${A}}{\sqrt{(${B})(${C})}}$`], a: `$r=${fx(A / Math.sqrt(B * C), 3)}$`, w: 'Negative: when supply goes up, demand here goes down.' }] });
}
{
  const x = [30, 35, 40, 45, 50, 60, 70, 80, 90], y = [2, 4, 5, 5, 8, 15, 24, 30, 32], t = tot(x, y), A = t.XY - t.X * t.Y / 9, B = t.X2 - t.X ** 2 / 9, C = t.Y2 - t.Y ** 2 / 9;
  add(14, '14.2', '2(c)', 'Traffic density x = 30, 35, 40, 45, 50, 60, 70, 80, 90 and accident rate y = 2, 4, 5, 5, 8, 15, 24, 30, 32. Find r using the formula with sums divided by n.', { lq: 1, hint: R`Top: $\sum xy-\frac{(\sum x)(\sum y)}{n}$`, book: '0.983', steps: [{ t: 'Make the table', l: ['$n=9$'], h: dataTable(x, y, 'Traffic', 'Accidents', true), w: W14.table }, { t: 'Work out top and bottom parts', l: [R`$\sum xy-\frac{(\sum x)(\sum y)}{n}=${t.XY}-\frac{(${t.X})(${t.Y})}{9}=${nt(A, 3)}$`, R`$\sum x^2-\frac{(\sum x)^2}{n}=${t.X2}-\frac{(${t.X})^2}{9}=${nt(B, 3)}$`, R`$\sum y^2-\frac{(\sum y)^2}{n}=${t.Y2}-\frac{(${t.Y})^2}{9}=${nt(C, 3)}$`], w: 'These three numbers are the same as sums of deviations, only quicker to get.' }, { t: 'Substitute', l: [R`$r=\frac{${nt(A, 3)}}{\sqrt{(${nt(B, 3)})(${nt(C, 3)})}}$`], a: `$r=${fx(A / Math.sqrt(B * C), 3)}$`, w: 'Very close to 1, so accidents rise almost in a straight line with traffic.' }] });
}
{
  const x = [137, 209, 113, 189, 176, 200, 219], y = [23, 47, 22, 40, 39, 51, 49], t = tot(x, y);
  add(14, '14.2', '2(d)', 'Persons employed x = 137, 209, 113, 189, 176, 200, 219 and cloth made y = 23, 47, 22, 40, 39, 51, 49. Find r using the formula with totals.', { lq: 1, hint: 'This is the version to memorise. It works with any data.', book: '0.963', steps: [{ t: 'Make the table', l: ['$n=7$'], h: dataTable(x, y, 'Persons', 'Cloth', true), w: W14.table }, stepR(t).step] });
}
{
  const t = { n: 22, X: 983, Y: 409, X2: 61339, Y2: 8475, XY: 15811 }, s = stepR(t, 4);
  add(14, '14.2', '3(a)', 'n = 22, Σx = 983, Σy = 409, Σx² = 61339, Σy² = 8475, Σxy = 15811. Find r.', { lq: 1, hint: 'Straight substitution.', book: '−0.6325', steps: [s.step] });
  add(14, '14.2', '3(b)', 'n = 20, x̄ = 2, ȳ = 8, Σx² = 180, Σy² = 3424, Σxy = 604. Find r.', { lq: 1, hint: 'Means are given, so use the version with n x̄ ȳ.', book: '0.6133', steps: [{ t: 'Work out the three parts', l: [R`$\sum xy-n\bar{x}\bar{y}=604-20(2)(8)=284$`, R`$\sum x^2-n\bar{x}^2=180-20(2)^2=100$`, R`$\sum y^2-n\bar{y}^2=3424-20(8)^2=2144$`], w: 'Given means, this version avoids finding totals.' }, { t: 'Substitute', l: [R`$r=\frac{284}{\sqrt{(100)(2144)}}$`], a: `$r=${fx(284 / Math.sqrt(214400), 4)}$`, w: W14.r }] });
}
{
  const c = 26762 / 8 - 56 * 59, sy = Math.sqrt(29958 / 8 - 59 * 59);
  add(14, '14.2', '3(c)', 'n = 8, Σx = 448, Σy = 472, Σy² = 29958, Σxy = 26762 and sₓ = 16.6. Find r.', { lq: 1, hint: R`$r=\frac{s_{xy}}{s_x s_y}$. Find $s_{xy}$ and $s_y$.`, book: '0.15', steps: [{ t: 'Means', l: [R`$\bar{x}=\frac{448}{8}=56,\quad\bar{y}=\frac{472}{8}=59$`], w: '$s_x$ is given ready-made, so the covariance form of r is the quickest.' }, { t: 'Covariance', l: [R`$s_{xy}=\frac{\sum xy}{n}-\bar{x}\bar{y}=\frac{26762}{8}-(56)(59)$`], a: `$=${nt(c)}$`, w: 'Mean of the products minus product of the means.' }, { t: 'Standard deviation of y', l: [R`$s_y=\sqrt{\frac{\sum y^2}{n}-\bar{y}^2}=\sqrt{\frac{29958}{8}-(59)^2}$`], a: `$=${fx(sy, 2)}$`, w: 'Same shortcut as always.' }, { t: 'Substitute', l: [R`$r=\frac{${nt(c)}}{(16.6)(${fx(sy, 2)})}$`], a: `$r=${fx(c / 16.6 / sy, 2)}$`, w: 'Close to 0, so the linear relation is very weak.' }] });
}
add(14, '14.2', '4(a)', 'For 50 pairs the standard deviations of x and y are 4.5 and 3.5, and the sum of products of deviations is 420. Find r.', { lq: 1, hint: 'Covariance = 420 ÷ 50.', book: '0.53', steps: [{ t: 'Covariance', l: [R`$s_{xy}=\frac{420}{50}$`], a: '$=8.4$', w: 'A **sum** of products is given. Divide by n to make it match the standard deviations.' }, { t: 'Substitute', l: [R`$r=\frac{s_{xy}}{s_x s_y}=\frac{8.4}{(4.5)(3.5)}$`], a: `$r=${fx(8.4 / 15.75, 2)}$`, w: W14.r }] });
add(14, '14.2', '4(b)', 'sₓ² = 9.102, s_y² = 2.204 and sₓᵧ = 1.694. Find r.', { hint: 'Variances are given, so take roots.', book: '0.378', steps: [{ t: 'Substitute', l: [R`$r=\frac{s_{xy}}{\sqrt{s_x^2\,s_y^2}}=\frac{1.694}{\sqrt{(9.102)(2.204)}}$`], a: `$r=${fx(1.694 / Math.sqrt(9.102 * 2.204), 3)}$`, w: 'The question gives variances, not standard deviations. One root over the product handles both.' }] });
add(14, '14.2', '5(a)', 'r = 0.48, sₓᵧ = 36 and sₓ² = 16. Find s_y.', { lq: 1, hint: 'sₓ = 4. Solve for the missing letter.', book: '18.75', steps: [{ t: 'Put in the known values', l: [R`$0.48=\frac{36}{4\,s_y}$`], w: 'Every formula can be used backwards. Put in what you know and solve.' }, { t: 'Solve', l: [R`$s_y=\frac{36}{4(0.48)}$`], a: '$s_y=18.75$', w: 'Swap $s_y$ and r across the equals sign.' }] });
add(14, '14.2', '5(b)', 'r = 0.5, Σ(x−x̄)(y−ȳ) = 120, s_y = 8 and Σ(x−x̄)² = 90. Find n.', { lq: 1, hint: R`$\sum(y-\bar{y})^2=n s_y^2=64n$`, book: '10', steps: [{ t: 'Write Σ(y−ȳ)² using n', l: [R`$s_y^2=\frac{\sum(y-\bar{y})^2}{n}\Rightarrow\sum(y-\bar{y})^2=64n$`], w: 'This brings the unknown n into the formula.' }, { t: 'Substitute in r', l: [R`$0.5=\frac{120}{\sqrt{(90)(64n)}}$`, R`$\sqrt{5760n}=240$`], w: 'Use the deviations version because two of its three parts are given.' }, { t: 'Square and solve', l: [R`$5760n=57600$`], a: '$n=10$', w: 'n must be a whole number. That is your check.' }] });
add(14, '14.2', '6(a)', 'From 25 pairs a computer got Σx = 125, Σx² = 650, Σy = 100, Σy² = 460, Σxy = 508. Later it was found that the pairs (6, 14) and (8, 6) were wrong. The correct pairs are (8, 12) and (6, 8). Find the correct r.', {
  lq: 1, hint: 'For each total: subtract the wrong values, add the right ones.', book: '0.67', steps: [{ t: 'Correct the simple totals', l: [R`$\sum x=125-(6+8)+(8+6)=125$`, R`$\sum y=100-(14+6)+(12+8)=100$`], w: 'Remove what should not be there, then put in what should.' }, { t: 'Correct the squares', l: [R`$\sum x^2=650-(6^2+8^2)+(8^2+6^2)=650$`, R`$\sum y^2=460-(14^2+6^2)+(12^2+8^2)=436$`], w: 'Square each value separately. Never square a total.' }, { t: 'Correct the products', l: [R`$\sum xy=508-(6\times14+8\times6)+(8\times12+6\times8)=508-132+144=520$`], w: 'Multiply inside each pair, wrong pairs out, right pairs in.' }, { t: 'Correct r', l: [R`$r=\frac{25(520)-(125)(100)}{\sqrt{[25(650)-(125)^2][25(436)-(100)^2]}}=\frac{500}{\sqrt{(625)(900)}}=\frac{500}{750}$`], a: `$r=${fx(2 / 3, 2)}$`, w: W14.r }]
});
{
  const x = [78, 36, 96, 25, 75, 82, 90, 62, 65, 39], y = [84, 51, 91, 60, 68, 62, 86, 58, 53, 47], u = x.map(v => v - 50), v = y.map(k => k - 60), t = tot(x, y), T = tot(u, v), A = stepR(t), B = stepR(T), sub = s => ({ ...s, l: s.l.map(q => q.replace(/x/g, 'u').replace(/y/g, 'v')) });
  const tb = dataTable(u, v, '', '', true, 'u', 'v');
  add(14, '14.2', '6(b)', 'Economics marks x = 78, 36, 96, 25, 75, 82, 90, 62, 65, 39 and Statistics marks y = 84, 51, 91, 60, 68, 62, 86, 58, 53, 47. (i) Find r. (ii) Find r again using deviations from 50 and 60. (iii) Do the results agree?', {
    lq: 1, hint: 'r does not change when the origin moves.', book: '0.775, 0.775, yes', steps: [{ t: '(i) Table', l: ['$n=10$'], h: dataTable(x, y, 'Eco.', 'Stat.', true), w: W14.table }, { ...A.step, t: '(i) r from the original marks' }, { t: '(ii) Table of deviations', l: ['$u=x-50,\\quad v=y-60$'], h: tb, w: 'Smaller numbers, fewer mistakes. In an exam use this way from the start if the choice is yours.' }, { ...sub(B.step), t: '(ii) r from u and v' }, { t: '(iii) Compare', l: ['Yes, both give the same r.'], a: R`$r_{xy}=r_{uv}=${fx(A.r, 3)}$`, w: 'Subtracting a number slides all dots together. The pattern of the dots stays the same, so r stays the same.' }]
  });
}
{
  const x = [2, 4, 5, 6, 8, 11], y = [18, 12, 10, 8, 7, 5], u = x.map(v => 2 * v + 6), v = y.map(k => 3 * k - 15), t = tot(x, y), T = tot(u, v);
  add(14, '14.2', '6(c)', 'x = 2, 4, 5, 6, 8, 11 and y = 18, 12, 10, 8, 7, 5. Find r. Then let u = 2x + 6 and v = 3y − 15, find r for u and v, and explain the result.', { lq: 1, hint: 'Multipliers 2 and 3 are both positive.', book: '−0.92', steps: [{ t: 'Table for x and y', l: ['$n=6$'], h: dataTable(x, y, '', '', true), w: W14.table }, { ...stepR(t, 2).step, t: 'r for x and y' }, { t: 'Table for u and v', l: ['$u=2x+6,\\quad v=3y-15$'], h: dataTable(u, v, '', '', true, 'u', 'v'), w: 'Change every value first, then make the products.' }, (s => ({ ...s, t: 'r for u and v', l: s.l.map(q => q.replace(/x/g, 'u').replace(/y/g, 'v')) }))(stepR(T, 2).step), { t: 'Explain', l: [R`$r_{uv}=r_{xy}$ because r does not depend on origin or scale.`], w: 'Adding moves the dots, multiplying stretches the axes. Neither changes how closely the dots follow a line. If **one** multiplier were negative, only the sign of r would change.' }] });
}
add(14, '14.2', '7(a)', 'Interpret r = −1, r = 0 and r = 1.', { kind: 'theory', hint: 'Think of the picture of dots.', steps: theory([
  ['r = −1', 'Perfect negative correlation. All points lie exactly on a falling straight line.', 'Both regression lines are the same line.'], ['r = 0', 'No linear correlation. The two regression lines are at right angles, one horizontal and one vertical.', 'There could still be a curved relation.'], ['r = 1', 'Perfect positive correlation. All points lie exactly on a rising straight line.', 'Knowing x tells you y exactly.']]) });
{
  const j = [[.06, .02], [.15, -.05], [.24, .07], [.33, -.06], [.42, .05], [.5, -.07], [.6, .06], [.7, -.04], [.8, .07], [.92, -.03]], up = j.map(([a, e]) => [a, Math.min(1, Math.max(0, a + e * 1.6))]);
  const fig = `<div class="msrow">${miniScatter(up, null, '(i) Positive')}${miniScatter(j.map(([a]) => [a, a]), null, '(ii) Perfect positive')}${miniScatter(up.map(([a, b]) => [a, 1 - b]), null, '(iii) Negative')}${miniScatter(j.map(([a]) => [a, 1 - a]), null, '(iv) Perfect negative')}${miniScatter([[.1, .7], [.2, .25], [.3, .9], [.35, .5], [.5, .15], [.55, .8], [.65, .45], [.75, .9], [.85, .2], [.92, .6]], null, '(v) No correlation')}</div>`;
  add(14, '14.2', '7(b)', 'Sketch scatter diagrams for (i) positive (ii) perfect positive (iii) negative (iv) perfect negative (v) no correlation.', { kind: 'theory', hint: 'Perfect means exactly on a line.', steps: [{ t: 'Five sketches', l: [], h: fig, w: 'Draw about 8 to 10 dots. In the "perfect" sketches every dot must sit exactly on a straight line.' }] });
}
{
  const g = both({ x: [28, 27, 28, 23, 29, 30, 36, 35, 33, 31], y: [27, 20, 22, 18, 21, 29, 29, 28, 29, 27], xl: 'Husband', yl: 'Wife' }), s = g.steps;
  add(14, '14.2', '8(a)', 'Ages of husbands x = 28, 27, 28, 23, 29, 30, 36, 35, 33, 31 and wives y = 27, 20, 22, 18, 21, 29, 29, 28, 29, 27. Find r and both regression coefficients. Verify that r is their geometric mean.', { lq: 1, hint: 'One table gives all three.', book: 'r = 0.82, 0.89, 0.75', steps: [s[0], s[1], s[2], s[5], { t: 'Verify', l: [R`$\sqrt{b_{yx}\,b_{xy}}=\sqrt{(${dp(g.b)})(${dp(g.c)})}=${fx(Math.sqrt(g.b * g.c), 3)}=r\;\checkmark$`], w: R`Multiply the two slopes: $\frac{s_{xy}}{s_x^2}\times\frac{s_{xy}}{s_y^2}=r^2$. Take the root and r appears.` }] });
}
add(14, '14.2', '8(b)', 'Find r when (i) b_yx = 0.86 and b_xy = 0.95 (ii) b_yx = −0.52 and b_xy = −1.02.', { lq: 1, hint: 'Multiply, take the root, copy the sign.', book: '0.90, −0.73', steps: [{ ...geo(.86, .95), t: '(i) Both positive' }, { ...geo(-.52, -1.02), t: '(ii) Both negative' }] });
{
  const n = 8, A = n * 94.7 - 17.6 * 32.8, B = n * 49.64 - 17.6 ** 2, C = n * 182 - 32.8 ** 2;
  add(14, '14.2', '8(c)', 'Find both regression coefficients: (i) n = 8, Σx = 17.6, Σy = 32.8, Σxy = 94.7, Σx² = 49.64, Σy² = 182 (ii) Σ(x−x̄)² = 170, Σ(y−ȳ)² = 140, Σ(x−x̄)(y−ȳ) = 92 (iii) Σ(x−x̄)(y−ȳ) = 148, sₓ = 7.933, s_y = 16.627, n = 15 (iv) n = 8, x̄ = 7, ȳ = 5, Σxy = 364, Σ(x−x̄)² = 132, Σ(y−ȳ)² = 56 (v) r = 0.97, sₓ = 17.08, s_y = 14.34.', {
    lq: 1, hint: 'Five sets of data, five doors into the same two formulas.', book: '(i) 2.06, 0.47 (ii) 0.54, 0.66 (iii) 0.16, 0.04 (iv) 0.64, 1.5 (v) 0.81, 1.16', steps: [
      { t: '(i) Totals', l: [R`$b_{yx}=\frac{8(94.7)-(17.6)(32.8)}{8(49.64)-(17.6)^2}=\frac{${nt(A)}}{${nt(B)}}$`, R`$b_{xy}=\frac{${nt(A)}}{8(182)-(32.8)^2}=\frac{${nt(A)}}{${nt(C)}}$`], a: R`$b_{yx}=${fx(A / B, 2)},\;\;b_{xy}=${fx(A / C, 2)}$`, w: 'Work out the top once and use it twice.' },
      ...byDev('(ii)', 92, 170, 140), ...bySd('(iii)', 148, 15, 7.933, 16.627),
      { t: '(iv) Mixed', l: [R`Top: $\sum xy-n\bar{x}\bar{y}=364-8(7)(5)=84$`, R`$b_{yx}=\frac{84}{132},\quad b_{xy}=\frac{84}{56}$`], a: R`$b_{yx}=${fx(84 / 132, 2)},\;\;b_{xy}=${fx(1.5, 2)}$`, w: 'A slope may be bigger than 1. Only r is limited to 1, and the **product** of the two slopes cannot exceed 1.' },
      { t: '(v) From r', l: [R`$b_{yx}=r\frac{s_y}{s_x}=0.97\times\frac{14.34}{17.08}$`, R`$b_{xy}=r\frac{s_x}{s_y}=0.97\times\frac{17.08}{14.34}$`], a: R`$b_{yx}=${fx(.97 * 14.34 / 17.08, 2)},\;\;b_{xy}=${fx(.97 * 17.08 / 14.34, 2)}$`, w: 'The variable you predict goes on top: for y, use $\\frac{s_y}{s_x}$.' }]
  });
}
add(14, '14.2', '9(a)', 'Why is the line of Y on X not the same as the line of X on Y? Which one should be used? (i) When do they coincide? (ii) When are they at right angles?', { kind: 'theory', hint: 'Each line makes a different kind of error small.', steps: theory([
  ['Why they differ', 'Y on X makes the **vertical** distances small. X on Y makes the **horizontal** distances small. Different aims give different lines.', 'See both in the lab: two lines crossing at the means.'], ['Which to use', 'To estimate y, use Y on X. To estimate x, use X on Y. If one variable is fixed by us, only the other can be predicted.', 'The predicted variable is named first.'], ['(i) Coincide', R`When the relation is exact: $r=\pm1$.`, 'All errors are zero for both lines.'], ['(ii) Right angles', R`When the variables are uncorrelated: $r=0$.`, 'One line is horizontal, the other is vertical.']]) });
{
  const g = both({ x: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], y: [25, 24, 20, 20, 19, 17, 16, 13, 10, 6], xl: 'Price', yl: 'Demand' });
  add(14, '14.2', '9(b)', 'Price x = 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 and demand y = 25, 24, 20, 20, 19, 17, 16, 13, 10, 6. Find r and both regression lines.', { lq: 1, hint: 'Demand falls when price rises, so everything is negative.', book: 'r = −0.98; ŷ = 31.45 − 1.93x; x̂ = 16 − 0.5y', steps: g.steps });
}
add(14, '14.2', '9(c)', 'n = 100, Σx = 5000, Σy = 6000, Σxy = 300300, Σx² = 250400, Σy² = 360900. Find (i) sₓ, s_y and r (ii) both regression lines (iii) y when x = 55.', {
  lq: 1, hint: 'Means are 50 and 60.', book: '2, 3, 0.5; ŷ = 22.5 + 0.75x; x̂ = 30.2 + 0.33y; 63.75', steps: [{ t: '(i) Means and standard deviations', l: [R`$\bar{x}=50,\quad\bar{y}=60$`, R`$s_x=\sqrt{\frac{250400}{100}-(50)^2}=\sqrt{4}=2$`, R`$s_y=\sqrt{\frac{360900}{100}-(60)^2}=\sqrt{9}=3$`], w: 'Mean of squares minus square of mean, then root.' }, { t: '(i) Covariance and r', l: [R`$s_{xy}=\frac{300300}{100}-(50)(60)=3$`, R`$r=\frac{s_{xy}}{s_x s_y}=\frac{3}{(2)(3)}$`], a: '$r=0.5$', w: W14.r }, { t: '(ii) Y on X', l: [R`$b_{yx}=\frac{s_{xy}}{s_x^2}=\frac{3}{4}=0.75$`, R`$a=60-0.75(50)=22.5$`], a: R`$\hat{y}=22.5+0.75\,x$`, w: W14.b }, { t: '(ii) X on Y', l: [R`$b_{xy}=\frac{s_{xy}}{s_y^2}=\frac{3}{9}=0.3333$`, R`$a=50-0.3333(60)=30$`], a: R`$\hat{x}=30+0.33\,y$`, w: W14.bxy }, { t: '(iii) Estimate', l: [R`$\hat{y}=22.5+0.75(55)$`], a: R`$\hat{y}=63.75$`, w: W14.est }], note: 'The book writes x̂ = 30.2 + 0.33y because it rounds 1/3 to 0.33 before finding a. With 1/3 exactly, a = 30.'
});
{
  const c = 307.07 - 300, b1 = +fx(c / 12.25, 4), b2 = +fx(c / 51.84, 4), A = meanA(25, b1, 12), B = meanA(12, b2, 25, 'x', 'y');
  add(14, '14.2', '10(a)', 'n = 10, Σx = 120, Σy = 250, Σxy = 3070.7, sₓ = 3.5, s_y = 7.2. Find both regression lines.', { lq: 1, hint: 'Covariance first, then divide by each variance.', book: 'ŷ = 18.04 + 0.58x; x̂ = 8.50 + 0.14y', note: 'The book rounds the slopes to 0.58 and 0.14 before finding a, so its intercepts are slightly different. Both are accepted.', steps: [{ t: 'Means and covariance', l: [R`$\bar{x}=12,\quad\bar{y}=25$`, R`$s_{xy}=\frac{3070.7}{10}-(12)(25)=7.07$`], w: 'Standard deviations are given, so use the covariance route.' }, { t: 'Slope of Y on X', l: [R`$b_{yx}=\frac{s_{xy}}{s_x^2}=\frac{7.07}{(3.5)^2}$`], a: R`$b_{yx}=${b1}$`, w: W14.b }, A.step, lineS(A.a, b1), { t: 'Slope of X on Y', l: [R`$b_{xy}=\frac{s_{xy}}{s_y^2}=\frac{7.07}{(7.2)^2}$`], a: R`$b_{xy}=${b2}$`, w: W14.bxy }, B.step, lineS(B.a, b2, 'x', 'y')] });
}
const fromR = (r, xb, yb, sx, sy, d = 4) => { const b1 = +fx(r * sy / sx, d), b2 = +fx(r * sx / sy, d), A = meanA(yb, b1, xb, 'y', 'x', 2), B = meanA(xb, b2, yb, 'x', 'y', 2); return { b1, b2, a: A.a, c: B.a, steps: [{ t: 'Slope of Y on X', l: [R`$b_{yx}=r\,\frac{s_y}{s_x}=${r}\times\frac{${sy}}{${sx}}$`], a: R`$b_{yx}=${dp(b1)}$`, w: 'r gives the strength and $\\frac{s_y}{s_x}$ changes it into units of y per unit of x. Predicted variable on top.' }, A.step, lineS(A.a, b1), { t: 'Slope of X on Y', l: [R`$b_{xy}=r\,\frac{s_x}{s_y}=${r}\times\frac{${sx}}{${sy}}$`], a: R`$b_{xy}=${dp(b2)}$`, w: 'Turn the fraction upside down, because now x is predicted.' }, B.step, lineS(B.a, b2, 'x', 'y')] }; };
{
  const f = fromR(.75, 25, 38, 5, 6);
  f.steps.unshift({ t: 'Standard deviations', l: [R`$s_x=\sqrt{25}=5,\quad s_y=\sqrt{36}=6$`], w: 'The table gives **variances**. Take roots first.' }); f.steps.splice(4, 0, estS(f.a, f.b1, 40, 'y', 'x')); f.steps.push(estS(f.c, f.b2, 58, 'x', 'y'));
  add(14, '14.2', '10(b)', 'X has mean 25 and variance 25. Y has mean 38 and variance 36. r = 0.75. Estimate Y when x = 40 and X when y = 58.', { lq: 1, hint: 'Each estimate needs its own line.', book: 'ŷ = 15.5 + 0.9x, 51.5; x̂ = 1.25 + 0.625y, 37.5', steps: f.steps });
  add(14, '14.2', '10(c)', 'Mean height of 500 fathers is 68.65 in (s = 2.8) and of their youngest sons 69.65 in (s = 2.85). r = 0.52. Find both regression lines.', { lq: 1, hint: 'n = 500 is not needed.', book: 'ŷ = 33.27 + 0.53x; x̂ = 33.13 + 0.51y', note: 'The book rounds both slopes to two decimals first, so its intercepts differ slightly.', steps: fromR(.52, 68.65, 69.65, 2.8, 2.85).steps });
  add(14, '14.2', '13(c)', 'r = 0.60, sₓ = 1.50, s_y = 2.00, x̄ = 10, ȳ = 20. Find both regression lines.', { lq: 1, hint: R`$b_{yx}=r\frac{s_y}{s_x}$`, book: 'ŷ = 12 + 0.8x; x̂ = 1 + 0.45y', steps: fromR(.6, 10, 20, 1.5, 2).steps });
}
add(14, '14.2', '11(a)', 'x̄ = 54, ȳ = 28, b_yx = −1.5, b_xy = −0.2. Show that the two lines meet at (x̄, ȳ). Estimate X when Y = 30 and Y when X = 55.', { lq: 1, hint: 'Write both lines, then put the means in.', book: '26.5; 53.6', steps: [{ t: 'Line of Y on X', l: [R`$a=28-(-1.5)(54)=28+81=109$`], a: R`$\hat{y}=109-1.5\,x$`, w: 'Minus times minus is plus.' }, { t: 'Line of X on Y', l: [R`$a=54-(-0.2)(28)=54+5.6=59.6$`], a: R`$\hat{x}=59.6-0.2\,y$`, w: 'Same rule with x and y swapped.' }, { t: 'Show they meet at (54, 28)', l: [R`Put $x=54$ in the first: $\hat{y}=109-1.5(54)=28=\bar{y}\;\checkmark$`, R`Put $y=28$ in the second: $\hat{x}=59.6-0.2(28)=54=\bar{x}\;\checkmark$`], w: 'A point that satisfies both equations is their meeting point.' }, { t: 'Estimates', l: [R`$y$ at $x=55$: $109-1.5(55)=26.5$`, R`$x$ at $y=30$: $59.6-0.2(30)=53.6$`], a: R`$\hat{y}=26.5,\;\;\hat{x}=53.6$`, w: 'Choose the line by what you are predicting.' }] });
add(14, '14.2', '11(b)', 'The regression lines are ŷ = 20.8 − 0.219x and x̂ = 16.2 − 0.785y. Find r.', { lq: 1, hint: 'The slopes are hiding in the equations.', book: '−0.415', steps: [{ t: 'Read the slopes', l: [R`$b_{yx}=-0.219,\quad b_{xy}=-0.785$`], w: 'The slope is the number multiplied by the variable on the right side. The constants 20.8 and 16.2 are not needed.' }, geo(-.219, -.785, 3)] });
{
  const x = [1000, 1012, 1009, 1007, 1010, 1015, 1010, 1011], y = [235, 240, 245, 250, 255, 260, 265, 270], u = x.map(v => v - 1000), v = y.map(k => (k - 250) / 5), t = tot(u, v), A = t.n * t.XY - t.X * t.Y, B = t.n * t.X2 - t.X ** 2, C = t.n * t.Y2 - t.Y ** 2, r = A / Math.sqrt(B * C), bvu = +fx(A / B, 4), buv = +fx(A / C, 4), b = +fx(bvu * 5, 4), c = +fx(buv / 5, 4), xb = mean(x), yb = mean(y);
  const a1 = +fx(yb - b * xb, 2), a2 = +fx(xb - c * yb, 2);
  add(14, '14.2', '12(a)', 'x = 1000, 1012, 1009, 1007, 1010, 1015, 1010, 1011 and y = 235, 240, 245, 250, 255, 260, 265, 270. Use u = x − 1000 and v = (y − 250)/5 to find r and both regression lines.', { lq: 1, hint: 'r stays the same. Slopes need h = 1 and k = 5.', book: '0.583; ŷ = −1386.13 + 1.6235x; x̂ = 956.326 + 0.2096y', steps: [
    { t: 'Make the coded table', l: ['$n=8$'], h: table(['$x$', '$y$', '$u$', '$v$', '$uv$', '$u^2$', '$v^2$'], x.map((k, i) => [k, y[i], u[i], v[i], u[i] * v[i], u[i] ** 2, v[i] ** 2]), [sum(x), sum(y), t.X, t.Y, t.XY, t.X2, t.Y2], 'num'), w: 'Squares of four-digit numbers would be painful. Coding removes the problem.' },
    { t: 'Correlation', l: [R`$r=\frac{n\sum uv-(\sum u)(\sum v)}{\sqrt{[n\sum u^2-(\sum u)^2][n\sum v^2-(\sum v)^2]}}=\frac{${A}}{\sqrt{(${B})(${C})}}$`], a: `$r_{xy}=r_{uv}=${fx(r, 3)}$`, w: 'r does not care about origin or scale, so no change back is needed.' },
    { t: 'Slope of Y on X', l: [R`$b_{vu}=\frac{${A}}{${B}}=${bvu}$`, R`$b_{yx}=\frac{k}{h}b_{vu}=\frac{5}{1}(${bvu})$`], a: R`$b_{yx}=${b}$`, w: 'Slopes **do** care about scale. y was divided by 5, so multiply by 5 to return.' },
    { t: 'Line of Y on X', l: [R`$\bar{x}=1000+\frac{${t.X}}{8}=${xb},\quad\bar{y}=250+5\left(\frac{${t.Y}}{8}\right)=${yb}$`, R`$a=${yb}-${b}(${xb})$`], a: `$${eqL(a1, b)}$`, w: 'A very negative intercept is fine. x = 0 is far away from the data.' },
    { t: 'Slope of X on Y', l: [R`$b_{uv}=\frac{${A}}{${C}}=${buv}$`, R`$b_{xy}=\frac{h}{k}b_{uv}=\frac{1}{5}(${buv})$`], a: R`$b_{xy}=${c}$`, w: 'For x on y the scale factor is upside down.' },
    { t: 'Line of X on Y', l: [R`$a=${xb}-${c}(${yb})$`], a: `$${eqL(a2, c, 'x', 'y')}$`, w: 'Small differences from the book come from rounding.' }] });
}
{
  const t = { n: 30, X: 15, Y: -6, X2: 61, Y2: 90, XY: 56 }, A = stepR(t), B = stepB(t), P = stepA(t, B.b), Q = stepBxy(t), S = stepAxy(t, Q.b);
  const b2 = +fx(2 * B.b, 4), a2 = +fx(P.a + B.b, 4), c2 = +fx(Q.b / 2, 4), k2 = +fx((S.a - 1) / 2, 4);
  add(14, '14.2', '12(b)', 'n = 30, Σx = 15, Σy = −6, Σx² = 61, Σy² = 90, Σxy = 56. Find r and both regression lines. Then let u = (x − 1)/2 and find r for U and Y and both regression lines of Y on U and U on Y.', { lq: 1, hint: 'x = 1 + 2u. Substitute it, no new table.', book: '0.856; ŷ = −0.751 + 1.10x; x̂ = 0.633 + 0.664y; 0.856; ŷ = 0.351 + 2.21u; û = −0.184 + 0.332y', steps: [A.step, B.step, P.step, lineS(P.a, B.b), Q.step, S.step, lineS(S.a, Q.b, 'x', 'y'), { t: 'r for U and Y', l: ['Changing origin and scale (positive) leaves r unchanged.'], a: `$r_{uy}=${fx(A.r, 3)}$`, w: 'u is just x moved and shrunk.' }, { t: 'Y on U', l: [R`Put $x=1+2u$: $\hat{y}=${dp(P.a)}+${dp(B.b)}(1+2u)$`], a: R`$\hat{y}=${dp(a2, 3)}+${dp(b2, 3)}\,u$`, w: 'Replace x in the finished line. Much faster than starting again.' }, { t: 'U on Y', l: [R`$\hat{u}=\frac{\hat{x}-1}{2}=\frac{${dp(S.a)}+${dp(Q.b)}y-1}{2}$`], a: R`$\hat{u}=${dp(k2, 3)}+${dp(c2, 3)}\,y$`, w: 'Apply the same change to $\\hat{x}$.' }] });
}
{
  const g = both({ x: [75, 80, 93, 65, 87, 71, 98, 68, 84, 77], y: [82, 78, 86, 72, 91, 80, 95, 72, 89, 74], xl: 'Stat.', yl: 'Maths', r: false });
  add(14, '14.2', '12(c)', 'Statistics marks x = 75, 80, 93, 65, 87, 71, 98, 68, 84, 77 and Mathematics marks y = 82, 78, 86, 72, 91, 80, 95, 72, 89, 74. Fit the regression taking (i) X as independent (ii) Y as independent.', { lq: 1, hint: '(i) is Y on X, (ii) is X on Y.', book: 'ŷ = 29.13 + 0.661x; x̂ = −14.39 + 1.15y', steps: g.steps });
}
add(14, '14.2', '13(a)', 'For 20 pairs: x̄ = 2, ȳ = 8, Σx² = 180, Σy² = 1424, Σxy = 404. Fit the regression taking (i) X as independent (ii) Y as independent.', { lq: 1, hint: 'Find the three parts with n x̄ ȳ, n x̄² and n ȳ².', book: 'ŷ = 6.32 + 0.84x; x̂ = −2.67 + 0.583y', steps: [{ t: 'Work out the three parts', l: [R`$\sum xy-n\bar{x}\bar{y}=404-20(2)(8)=84$`, R`$\sum x^2-n\bar{x}^2=180-20(4)=100$`, R`$\sum y^2-n\bar{y}^2=1424-20(64)=144$`], w: 'These three numbers give both slopes, and r too if it is asked.' }, { t: '(i) Y on X', l: [R`$b_{yx}=\frac{84}{100}=0.84$`, R`$a=8-0.84(2)=6.32$`], a: R`$\hat{y}=6.32+0.84\,x$`, w: W14.b }, { t: '(ii) X on Y', l: [R`$b_{xy}=\frac{84}{144}=0.5833$`, R`$a=2-0.5833(8)=-2.67$`], a: R`$\hat{x}=-2.67+0.583\,y$`, w: W14.bxy }] });
add(14, '14.2', '13(b)', 'n = 5, Σx = 15, Σy = 25, Σ(x−x̄)² = 10, Σ(y−ȳ)² = 26, Σ(x−x̄)(y−ȳ) = 13. Find both regression lines.', { lq: 1, hint: 'Means are 3 and 5.', book: 'ŷ = 1.1 + 1.3x; x̂ = 0.5 + 0.5y', steps: [{ t: 'Means', l: [R`$\bar{x}=\frac{15}{5}=3,\quad\bar{y}=\frac{25}{5}=5$`], w: 'Needed for both intercepts.' }, { t: 'Y on X', l: [R`$b_{yx}=\frac{13}{10}=1.3,\quad a=5-1.3(3)=1.1$`], a: R`$\hat{y}=1.1+1.3\,x$`, w: W14.b }, { t: 'X on Y', l: [R`$b_{xy}=\frac{13}{26}=0.5,\quad a=3-0.5(5)=0.5$`], a: R`$\hat{x}=0.5+0.5\,y$`, w: W14.bxy }] });
QS[14].sort((a, b) => a.ex.localeCompare(b.ex) || parseInt(a.no) - parseInt(b.no) || a.no.localeCompare(b.no));

/* ==================== Objective questions ==================== */
OBJ[14] = [
  ['The dependence of the average of one variable on given values of another is ___.', 'regression', 'It predicts an average.'],
  ['The variable used as the basis of estimation is the ___.', 'regressor', 'The x variable.'],
  ['The variable whose value depends on the other is the ___.', 'regressand', 'The y variable.'],
  ['A plot of paired observations as points is a ___ diagram.', 'scatter', 'One dot for each pair.'],
  ['Least squares is used to find the ___ a and b of α and β.', 'estimates', 'Sample values for unknown parameters.'],
  ['The ___ regression line always passes through (x̄, ȳ).', 'estimated', 'The fitted line.'],
  ['True or false: the simple linear regression model has only two parameters, α and β.', 'false', 'This book counts four.'],
  ['True or false: the model has four parameters: α, β, the mean of Y for given x, and σ².', 'true', 'The book’s count.'],
  ['True or false: the model is called simple because it has one independent variable.', 'true', 'One x only.'],
  ['True or false: α is the slope and β is the intercept.', 'false', 'α is the intercept and β is the slope.'],
  ['True or false: the regression coefficient is written α.', 'false', 'It is β.'],
  ['True or false: α is the y-intercept of the regression line.', 'true', 'Height of the line at x = 0.'],
  ['True or false: in regression, x is fixed beforehand and Y is random.', 'true', 'We choose x and observe Y.'],
  ['True or false: least squares makes the sum of squared residuals as small as possible.', 'true', 'That is its definition.'],
  ['True or false: least squares gives the estimates a and b.', 'true', 'For α and β.'],
  ['True or false: b estimates β, the slope.', 'true', 'b from the sample, β in the population.'],
  ['True or false: b does not change when origin and scale change.', 'false', 'Scale changes it. Origin does not.'],
  ['True or false: the line of Y on x estimates the mean of Y for a given x.', 'true', 'Average, not exact value.'],
  ['Correlation analysis needs both X and Y to be ___.', 'random', 'Neither is fixed.'],
  ['If two variables move in the ___ direction, correlation is positive.', 'same', 'Both up or both down.'],
  ['If two variables move in ___ directions, correlation is negative.', 'opposite', 'One up, one down.'],
  ['r is ___ of changes in origin and unit of measurement.', 'independent', 'Coding does not change r.'],
  ['r is the ___ mean of the two regression coefficients.', 'geometric', 'r = ±√(b_yx × b_xy).'],
  ['r = 0 means the two variables are linearly ___.', 'independent', 'A curve is still possible.'],
  ['True or false: correlation is the strength with which two random variables vary together.', 'true', 'The meaning of correlation.'],
  ['True or false: the sample coefficient r estimates the population coefficient ρ.', 'true', 'Statistic for a parameter.'],
  ['True or false: r is not symmetrical in X and Y.', 'false', 'r of X and Y equals r of Y and X.'],
  ['True or false: r changes when the origin changes.', 'false', 'It stays the same.'],
  ['True or false: r is not affected by a change of origin.', 'true', 'Sliding the dots changes nothing.'],
  ['True or false: r depends on the origin and the unit of measurement.', 'false', 'It is independent of both.'],
  ['True or false: r is a pure number without units.', 'true', 'Units cancel.'],
  ['True or false: r always lies between −1 and 1.', 'true', 'If not, recheck your work.'],
  ['True or false: r = 1 means perfect positive correlation and a positive slope.', 'true', 'All dots on a rising line.'],
  ['True or false: r = −1 means perfect negative correlation and a negative slope.', 'true', 'All dots on a falling line.'],
  ['True or false: when r = 0, one regression line is horizontal and the other vertical.', 'true', 'They are at right angles.'],
  ['True or false: r is the geometric mean of the two regression coefficients.', 'true', 'With their common sign.'],
  ['True or false: both estimated regression lines pass through (x̄, ȳ).', 'true', 'That is where they cross.'],
  ['True or false: both X and Y can be estimated from the line of Y on X.', 'false', 'It estimates Y only.'],
  ['True or false: b_xy = −1.2 and b_yx = 0.3 is possible.', 'false', 'Both must have the same sign.'],
  ['True or false: b_xy = −1.2 and b_yx = −0.3 is possible.', 'true', 'Same sign, product 0.36 is below 1.'],
  ['True or false: b_xy, b_yx and r always have the same sign.', 'true', 'All copy the sign of the covariance.'],
  ['True or false: if b_xy = −1.2 and b_yx = −0.3, then r = 0.6.', 'false', 'r = −0.6, because the slopes are negative.'],
  ['True or false: b_xy always equals b_yx.', 'false', 'Only when the two variances are equal.']
];
