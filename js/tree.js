/* tree.js: every formula of a chapter as one family tree, for the Formulas page.
   m = a formula that already lives in MAPS (its story is reused), n + f + u = an extra form (name, formula, when to use it),
   by = what you do to the formula above to get this one, k = what grows out of it */
const TREE = {
  10: [
    { m: 'pdf', by: 'Everything in this chapter comes from this curve', k: [
      { m: 'z', by: 'It is the bracket inside the power', k: [
        { m: 'Phi', by: 'Add up the area from the far left up to z', k: [
          { n: 'Negative z', f: R`\Phi(-z)=1-\Phi(z)`, by: 'The two sides of the curve mirror each other', u: 'When your table shows only positive z, or to check a negative value quickly.' },
          { m: 'right', by: 'Whole area 1, minus the left area' },
          { m: 'btw', by: 'Big left area minus small left area', k: [
            { m: 'mid', by: 'Use −a and a, then symmetry', k: [
              { n: 'Both tails', f: R`P(|Z|>a)=2\Phi(-a)`, by: 'What the middle leaves out', u: '"Differs from the mean by more than ...". Two equal tails, so find one and double it.' },
              { m: 'emp', by: 'Put a = 1, 2, 3' }
            ] },
            { n: 'Values to the nearest unit', f: R`P(a-0.5<X<b+0.5)`, by: 'Move each limit out by half a unit', u: 'When the question says the values were recorded "to the nearest" kg, cm and so on.' }
          ] }
        ] },
        { m: 'inv', by: 'Solve for X and read the table backwards', k: [
          { m: 'quart', by: 'Use areas 0.25 and 0.75', k: [
            { n: 'μ and σ from quartiles', f: R`\mu=\frac{Q_1+Q_3}{2},\;\sigma=\frac{Q_3-Q_1}{1.349}`, by: 'Add the two quartiles, then subtract them', u: 'When both quartiles are given and μ and σ are missing.' },
            { n: 'Quartile deviation', f: R`Q.D.=\frac{Q_3-Q_1}{2}=0.6745\sigma`, by: 'Half of the gap between the quartiles', u: 'When Q.D. is asked, or when Q.D. is given and you need σ.' }
          ] },
          { m: 'two', by: 'Write it twice, then subtract' }
        ] },
        { m: 'phi', by: 'Put μ = 0 and σ = 1 in the curve', k: [
          { m: 'ord', by: 'Divide the Z height by σ', k: [
            { n: 'Highest point', f: R`\frac{0.3989}{\sigma}\;\text{at}\;x=\mu`, by: 'Put a = μ', u: '"Find the maximum ordinate". 0.3989 is the height of the Z curve at 0.' }
          ] }
        ] }
      ] },
      { m: 'mom', by: 'Symmetry makes every odd moment 0', k: [
        { n: 'Shape ratios', f: R`\beta_1=\frac{\mu_3^2}{\mu_2^3}=0,\;\beta_2=\frac{\mu_4}{\mu_2^2}=3`, by: 'Divide the moments so that σ cancels', u: 'To show the curve is symmetrical and has normal peakedness.' },
        { n: 'Mean deviation', f: R`M.D.=0.7979\sigma`, by: 'Average distance from the mean', u: 'When M.D. is asked, or when M.D. is given and you need σ.' }
      ] },
      { n: 'New variable', f: R`Y=cX+d:\;\mu_Y=c\mu+d,\;\sigma_Y=|c|\sigma`, by: 'Stretch by c, move by d. It stays normal', u: 'When a new variable is made from X. The d moves the centre but never changes the spread.', k: [
        { n: 'Sum of two normals', f: R`X_1+X_2\sim N(\mu_1+\mu_2,\;\sigma_1^2+\sigma_2^2)`, by: 'Independent: means add, variances add', u: 'When two independent normal variables are added. Add variances, never standard deviations.' }
      ] }
    ] }
  ],
  11: [
    { m: 'pop', by: 'The targets every sample is trying to hit', k: [
      { n: 'One sample', f: R`\bar{x}=\frac{\sum x}{n},\;s^2=\frac{\sum x^2}{n}-\bar{x}^2`, by: 'Same two formulas, used on a sample', u: 'For every sample in your list. Here n is the sample size.', k: [
        { n: 'Shortcut for n = 2', f: R`s^2=\left(\frac{x_1-x_2}{2}\right)^2`, by: 'Half the gap, then square it', u: 'Samples of size 2. It is much faster than the full formula.' }
      ] },
      { m: 'mx', by: 'Same centre as the population' },
      { m: 'vx', by: 'Divide the population variance by n', k: [
        { m: 'se', by: 'Take the square root', k: [
          { m: 'clt', by: 'Put it in the bottom of the z-score' },
          { n: 'Sample size needed', f: R`n=\left(\frac{\sigma}{\sigma_{\bar{X}}}\right)^2`, by: 'Solve for n', u: '"What n gives this standard error?" Divide first, then square.' }
        ] },
        { m: 'fpc', by: 'Multiply by the correction factor', k: [
          { n: 'Standard error, without replacement', f: R`\sigma_{\bar{X}}=\frac{\sigma}{\sqrt{n}}\sqrt{\frac{N-n}{N-1}}`, by: 'Take the square root of both parts', u: 'N is given and sampling is without replacement.' }
        ] },
        { m: 'dm', by: 'One σ²/n from each population, added', k: [
          { n: 'Standard error of the difference', f: R`\sqrt{\frac{\sigma_1^2}{n_1}+\frac{\sigma_2^2}{n_2}}`, by: 'Add first, then take one root', u: 'Comparing two sample means. Never add two standard errors.' }
        ] }
      ] },
      { m: 'vp', by: 'Score yes = 1 and no = 0, so σ² = π(1 − π)', k: [
        { n: 'Standard error of a proportion', f: R`\sigma_P=\sqrt{\frac{\pi(1-\pi)}{n}}`, by: 'Take the square root', u: 'When a percentage or proportion and n are given.' },
        { n: 'Proportion, without replacement', f: R`\sigma_P^2=\frac{\pi(1-\pi)}{n}\left(\frac{N-n}{N-1}\right)`, by: 'Multiply by the correction factor', u: 'Samples of distinct units from a small population.' },
        { m: 'dp', by: 'One from each population, added' }
      ] },
      { m: 's2', by: 'Sample variance aims at σ² but falls short', k: [
        { m: 's2w', by: 'Multiply by N/(N − 1)' }
      ] }
    ] },
    { m: 'cnt', by: 'Tells you when your list of samples is complete', k: [
      { n: 'Probability of each value', f: R`p=\frac{f}{\text{number of samples}}`, by: 'Count how often each value repeats, then divide', u: 'The p column of the sampling distribution. The column must add to 1.', k: [
        { m: 'tab', by: 'Multiply by p and add' }
      ] }
    ] },
    { n: 'Sampling error', f: R`E=T-\theta`, by: 'Sample answer minus true answer', u: 'Short questions. T is the statistic from the sample and θ is the parameter of the population.', k: [
      { n: 'Bias', f: R`\text{Bias}=E(T)-\theta`, by: 'Average the error over all samples', u: 'If it is 0, the statistic is unbiased. The sample mean is unbiased.' }
    ] }
  ],
  14: [
    { m: 'tot', by: 'Six numbers from one table', k: [
      { n: 'Means', f: R`\bar{x}=\frac{\sum x}{n},\;\bar{y}=\frac{\sum y}{n}`, by: 'Divide the totals by n', u: 'You need both for every intercept.' },
      { m: 'sxx', by: 'Uses Σx² and Σx', k: [
        { n: 'Variance of x', f: R`s_x^2=\frac{S_{xx}}{n}=\frac{\sum x^2}{n}-\bar{x}^2`, by: 'Divide by n', u: 'Take the root to get the standard deviation of x.' }
      ] },
      { m: 'syy', by: 'Uses Σy² and Σy', k: [
        { n: 'Variance of y', f: R`s_y^2=\frac{S_{yy}}{n}=\frac{\sum y^2}{n}-\bar{y}^2`, by: 'Divide by n', u: 'Take the root to get the standard deviation of y.' }
      ] },
      { m: 'sxy', by: 'Uses Σxy, Σx and Σy', k: [
        { n: 'Covariance', f: R`s_{xy}=\frac{S_{xy}}{n}=\frac{\sum xy}{n}-\bar{x}\bar{y}`, by: 'Divide by n', u: 'When covariance is asked, or when only means and standard deviations are given.' },
        { m: 'byx', by: 'Divide by the spread of x', k: [
          { n: 'From totals', f: R`b_{yx}=\frac{n\sum xy-(\sum x)(\sum y)}{n\sum x^2-(\sum x)^2}`, by: 'Multiply top and bottom by n', u: 'Σx, Σy, Σxy and Σx² are known. This is the one to memorise.' },
          { n: 'From means', f: R`b_{yx}=\frac{\sum xy-n\bar{x}\bar{y}}{\sum x^2-n\bar{x}^2}`, by: 'Put Σx = nx̄ and Σy = nȳ', u: 'The means are given and they are easy numbers.' },
          { n: 'From deviations', f: R`b_{yx}=\frac{\sum(x-\bar{x})(y-\bar{y})}{\sum(x-\bar{x})^2}`, by: 'Same thing before it is multiplied out', u: 'The question gives sums of deviations from the mean.' },
          { n: 'From covariance', f: R`b_{yx}=\frac{s_{xy}}{s_x^2}`, by: 'Divide top and bottom by n', u: 'Covariance and variance of x are given.' },
          { m: 'a', by: 'Put b and the two means in', k: [
            { m: 'line', by: 'Write a and b together', k: [
              { m: 'err', by: 'Subtract the line from each real y', k: [
                { n: 'Same totals', f: R`\sum\hat{y}=\sum y`, by: 'Because the errors add to zero', u: 'To check your ŷ column in the long question.' }
              ] },
              { m: 'meet', by: 'Solve the two lines together' }
            ] }
          ] }
        ] },
        { m: 'bxy', by: 'Divide by the spread of y', k: [
          { n: 'From totals', f: R`b_{xy}=\frac{n\sum xy-(\sum x)(\sum y)}{n\sum y^2-(\sum y)^2}`, by: 'Multiply top and bottom by n', u: 'Same top as the other slope. Only the bottom changes to y.' },
          { n: 'Its intercept', f: R`a_{xy}=\bar{x}-b_{xy}\bar{y}`, by: 'x and y swap places', u: 'For the line of X on Y, used to estimate x.' }
        ] },
        { m: 'r', by: 'Divide by both spreads, under a root', k: [
          { n: 'From totals', f: R`r=\frac{n\sum xy-(\sum x)(\sum y)}{\sqrt{[n\sum x^2-(\sum x)^2][n\sum y^2-(\sum y)^2]}}`, by: 'Multiply top and bottom by n', u: 'The usual long question with a table of x and y.' },
          { n: 'From means', f: R`r=\frac{\sum xy-n\bar{x}\bar{y}}{\sqrt{(\sum x^2-n\bar{x}^2)(\sum y^2-n\bar{y}^2)}}`, by: 'Put Σx = nx̄ and Σy = nȳ', u: 'The means are given with Σxy, Σx² and Σy².' },
          { n: 'From covariance', f: R`r=\frac{s_{xy}}{s_x s_y}`, by: 'Divide top and bottom by n', u: 'Covariance and both standard deviations are given.' },
          { m: 'geo', by: 'Multiply the two slopes, then take the root' },
          { m: 'sd', by: 'Multiply r by the ratio of spreads' },
          { n: 'Limits of r', f: R`-1\le r\le 1,\;r_{xy}=r_{yx}`, by: 'Both spreads are divided out', u: 'A quick check. If r is outside these limits, look for a missing root.' }
        ] }
      ] },
      { n: 'Coded values', f: R`u=\frac{x-A}{h},\;v=\frac{y-B}{k}`, by: 'Subtract a middle value, divide by the gap', u: 'When x and y are large numbers. A and B are any handy values.', k: [
        { m: 'cod', by: 'Change the slope back. r needs no change' }
      ] },
      { n: 'Corrected total', f: R`\text{total}-\text{wrong}+\text{right}`, by: 'When a pair was copied wrongly', u: 'Correct Σx, Σy, Σx², Σy² and Σxy one by one. Square or multiply first, then subtract and add.' }
    ] },
    { m: 'ls', by: 'The rule that decides which line is best', k: [
      { n: 'Normal equations', f: R`\sum y=na+b\sum x,\;\sum xy=a\sum x+b\sum x^2`, by: 'Make that total as small as possible', u: 'Solve them together and you get the a and b written above.' }
    ] }
  ]
};
