// "Explanation Button" content.
// Math: a step-by-step Desmos walkthrough per question. `exprs` is what "Load this into Desmos"
// types for you (strings are LaTeX; objects are tables). `check` = [expression index, expected
// value] is used by tests to confirm the walkthrough really produces the answer.
// English: the matching strategy comes from Coach Ace's power-ups (see js/coach.js).

const K = (s) => `<code class="dk">${s}</code>`;
const TILDE = 'The <b>~</b> key is Shift + ` (top-left of your keyboard). It tells Desmos to <b>solve</b> for the letter, then shows its value under the line.';
const tbl = (xs, ys) => ({ type: 'table', columns: [{ latex: 'x_1', values: xs.map(String) }, { latex: 'y_1', values: ys.map(String) }] });

const DESMOS_HOW = {
  m1: {
    steps: [`Use a letter like <i>a</i> instead of <i>x</i> and type ${K('3a+7~25')}. ${TILDE} Desmos shows <b>a = 6</b>.`, `On the next line type ${K('6a-4')}. Desmos plugs in a = 6 and shows <b>32</b>.`],
    exprs: ['3a+7\\sim25', '6a-4'], check: [1, 32],
  },
  m2: {
    steps: ['Click <b>+</b> → <b>table</b>. Enter the points: x₁ = 2, 6 and y₁ = 5, 13.', `Type the linear regression ${K('y1~mx1+b')} (Desmos turns 1 into a subscript). Or click the regression icon on the table and choose <b>linear</b>.`, 'Desmos lists the regression parameters: <b>m = 2</b> is the slope.'],
    exprs: [tbl([2, 6], [5, 13]), 'y_1\\sim mx_1+b', 'm'], check: [2, 2],
  },
  m3: {
    steps: [`Type each equation on its own line: ${K('x+y=10')} and ${K('2x-y=11')}.`, 'Click where the two lines cross. Desmos shows the intersection <b>(7, 3)</b>.', `The question wants <i>xy</i>, so type ${K('7*3')} to get <b>21</b>.`],
    exprs: ['x+y=10', '2x-y=11', '7\\cdot3'], check: [2, 21],
  },
  m4: {
    steps: ['Build a table from the story. Months x₁ = 0, 1, 2, 3 and cost y₁ = 40, 65, 90, 115 (start at $40, add $25 each month).', `Type ${K('y1~mx1+b')}. Desmos finds <b>m = 25</b> and <b>b = 40</b>.`, 'So C = 25m + 40, which is choice B.'],
    exprs: [tbl([0, 1, 2, 3], [40, 65, 90, 115]), 'y_1\\sim mx_1+b', 'm'], check: [2, 25], bounds: { left: -1, right: 5, bottom: -10, top: 140 },
  },
  m5: {
    steps: [`Money left after <i>n</i> tickets is 120 − 8n. Type ${K('120-8n~40')} to find when she has exactly $40 left. ${TILDE}`, 'Desmos shows <b>n = 10</b>. Any more tickets drops her below $40, so the maximum is <b>10</b>.', `To see it, graph ${K('y=120-8x')} and ${K('y=40')} and click the intersection (10, 40).`],
    exprs: ['120-8n\\sim40', 'n', 'y=120-8x', 'y=40'], check: [1, 10], bounds: { left: -2, right: 18, bottom: -10, top: 130 },
  },
  m6: {
    steps: [`Type ${K('y=x^2-5x+6')}.`, 'Click the curve. Gray dots appear where it crosses the x-axis: <b>(2, 0)</b> and <b>(3, 0)</b>. Those are the solutions.', `Add them with ${K('2+3')} to get <b>5</b>.`],
    exprs: ['y=x^2-5x+6', '2+3'], check: [1, 5],
  },
  m7: {
    steps: [`Type ${K('f(x)=2(x-3)^2+4')}.`, 'Click the bottom of the parabola. Desmos marks the vertex <b>(3, 4)</b>.', 'The minimum value is the y-value of the vertex: <b>4</b>.'],
    exprs: ['f(x)=2(x-3)^2+4'], bounds: { left: -4, right: 10, bottom: -2, top: 20 },
  },
  m8: {
    steps: ['Make a table from the story. Hours x₁ = 0, 3, 6 and bacteria y₁ = 500, 1000, 2000 (doubling every 3 hours).', `Graph a choice, such as ${K('y=500(2)^(x/3)')}, and ${K('y=500(2)^(3x)')}.`, 'Only <b>500(2)^(t/3)</b> passes through every point in the table. That\'s choice A.'],
    exprs: [tbl([0, 3, 6], [500, 1000, 2000]), 'y=500(2)^{x/3}', 'y=500(2)^{3x}'], bounds: { left: -1, right: 8, bottom: -100, top: 2600 },
  },
  m9: {
    steps: [`Graph ${K('y=x^2')} and ${K('y=49')}.`, 'Click the two intersections: (−7, 49) and (7, 49). The question says x &lt; 0, so x = <b>−7</b>.', `Type ${K('(-7)^3')} to get <b>−343</b>.`],
    exprs: ['y=x^2', 'y=49', '(-7)^3'], check: [2, -343], bounds: { left: -10, right: 10, bottom: -5, top: 60 },
  },
  m10: {
    steps: [`Graph the original expression: ${K('y=(x+3)(x-3)-(x^2-2x)')}.`, `Graph each answer choice on its own line, starting with ${K('y=2x-9')}.`, 'Equivalent expressions graph as the <b>same line</b>. Choice A lands exactly on top of the original.'],
    exprs: ['y=(x+3)(x-3)-(x^2-2x)', 'y=2x-9'],
  },
  m11: {
    steps: [`Graph ${K('y=x^2')} and ${K('y=2x+3')}.`, 'Count the places where they cross. Desmos marks <b>(−1, 1)</b> and <b>(3, 9)</b>.', 'Two crossings means <b>2</b> points of intersection.'],
    exprs: ['y=x^2', 'y=2x+3'], bounds: { left: -6, right: 6, bottom: -2, top: 14 },
  },
  m12: {
    steps: [`Set up the proportion flour/sugar with <i>s</i> as the unknown: ${K('3/2~12/s')}. ${TILDE}`, 'Desmos solves it: <b>s = 8</b> cups of sugar.'],
    exprs: ['\\frac{3}{2}\\sim\\frac{12}{s}', 's'], check: [1, 8],
  },
  m13: {
    steps: ['A 25% discount leaves 75% of the price (×0.75). An 8% tax multiplies by 1.08.', `Type ${K('60*0.75*1.08')}. Desmos shows <b>48.6</b>, so the answer is $48.60.`],
    exprs: ['60\\cdot0.75\\cdot1.08'], check: [0, 48.6],
  },
  m14: {
    steps: [`Write the mean with a letter for the unknown: ${K('(4+8+10+12+a)/5~9')}. ${TILDE}`, 'Desmos shows <b>a = 11</b>.'],
    exprs: ['\\frac{4+8+10+12+a}{5}\\sim9', 'a'], check: [1, 11],
  },
  m15: {
    steps: [`Type both data sets as lists: ${K('A=[3,5,7,9,11]')} and ${K('B=[3,5,7,9,11,50]')}.`, `Type ${K('mean(A)')}, ${K('median(A)')}, ${K('mean(B)')}, and ${K('median(B)')}.`, 'The mean jumps from 7 to about 14.2, but the median only moves from 7 to 8. Both increase, and the mean increases by much more.'],
    exprs: ['A=[3,5,7,9,11]', 'B=[3,5,7,9,11,50]', '\\operatorname{mean}(A)', '\\operatorname{median}(A)', '\\operatorname{mean}(B)', '\\operatorname{median}(B)'], check: [5, 8],
  },
  m16: {
    steps: ['Only the 120 students who prefer online classes count, and 45 of them are seniors.', `Type ${K('45/120')}. Desmos shows <b>0.375</b>, which is 3/8.`],
    exprs: ['\\frac{45}{120}'], check: [0, 0.375],
  },
  m17: {
    steps: [`Pythagorean theorem: type ${K('sqrt(9^2+12^2)')}.`, 'Desmos shows <b>15</b>.'],
    exprs: ['\\sqrt{9^2+12^2}'], check: [0, 15],
  },
  m18: {
    steps: [`Type the equation exactly as given: ${K('x^2+y^2-6x+4y-12=0')}. Desmos draws the circle.`, 'The circle stretches from x = −2 to x = 8. That diameter is 10, so the radius is <b>5</b>.', `Algebra check: completing the square gives r = √(3² + 2² + 12). Type ${K('sqrt(3^2+2^2+12)')} to get <b>5</b>.`],
    exprs: ['x^2+y^2-6x+4y-12=0', '(3,-2)', '\\sqrt{3^2+2^2+12}'], check: [2, 5],
  },
  m19: {
    steps: [`Find angle A from its sine: ${K('A=arcsin(3/5)')}.`, `In a right triangle, the two other angles add to 90°, so ${K('B=pi/2-A')}.`, `Type ${K('cos(B)')}. Desmos shows <b>0.6</b>, which is 3/5.`],
    exprs: ['A=\\arcsin\\left(\\frac{3}{5}\\right)', 'B=\\frac{\\pi}{2}-A', '\\cos\\left(B\\right)'], check: [2, 0.6],
  },
  m20: {
    steps: [`Volume = πr²h. Type ${K('pi*3^2*10')} to get about 282.7.`, `The choices are written with π, so divide it out: ${K('pi*3^2*10/pi')} gives <b>90</b>, so the answer is 90π.`],
    exprs: ['\\pi\\cdot3^2\\cdot10', '\\frac{\\pi\\cdot3^2\\cdot10}{\\pi}'], check: [1, 90],
  },

  ma1: {
    steps: [`Type ${K('(2/3)a+4~10')}. ${TILDE}`, 'Desmos shows <b>a = 9</b>.'],
    exprs: ['\\frac{2}{3}a+4\\sim10', 'a'], check: [1, 9],
  },
  ma2: {
    steps: [`Graph both sides as lines: ${K('y=3(x-2)')} and ${K('y=3x+k')}.`, 'Desmos offers a slider for <i>k</i>. Click "add slider."', 'Drag <i>k</i>. The lines are parallel (no solutions) until <b>k = −6</b>, when they sit exactly on top of each other (infinitely many solutions).'],
    exprs: ['y=3(x-2)', 'y=3x+k', 'k=1'],
  },
  ma3: {
    steps: [`Graph ${K('y=50x+75')}, with x as hours and y as the charge.`, 'Click where the line meets the y-axis: <b>(0, 75)</b>. At zero hours of work you already pay $75.', 'So 75 is a fixed charge that applies before any hours are worked.'],
    exprs: ['y=50x+75'], bounds: { left: -1, right: 6, bottom: -30, top: 400 },
  },
  ma4: {
    steps: ['Make a table: x₁ = 1, 5 and y₁ = 7, 19.', `Type ${K('y1~mx1+b')}. Desmos finds m = 3 and b = 4.`, `Type ${K('m*10+b')} to get f(10) = <b>34</b>.`],
    exprs: [tbl([1, 5], [7, 19]), 'y_1\\sim mx_1+b', 'm\\cdot10+b'], check: [2, 34], bounds: { left: -2, right: 12, bottom: -5, top: 40 },
  },
  ma5: {
    steps: [`Graph the line ${K('2x+3y=12')}.`, 'Type each answer choice as a point: (3,2), (2,3), (6,1), (0,6).', 'Only <b>(3, 2)</b> sits on the line.'],
    exprs: ['2x+3y=12', '(3,2)', '(2,3)', '(6,1)', '(0,6)'],
  },
  ma6: {
    steps: [`3 adults cost 3 · 12. Let <i>c</i> be the number of child tickets: ${K('3*12+8c~76')}. ${TILDE}`, 'Desmos shows <b>c = 5</b>.'],
    exprs: ['3\\cdot12+8c\\sim76', 'c'], check: [1, 5],
  },
  ma7: {
    steps: [`Let x be adult tickets and y be student tickets. Type ${K('x+y=200')} and ${K('15x+10y=2600')}.`, 'Click the intersection. It\'s <b>(120, 80)</b>, so 120 adult tickets were sold.'],
    exprs: ['x+y=200', '15x+10y=2600'], bounds: { left: -20, right: 280, bottom: -20, top: 280 },
  },
  ma8: {
    steps: [`Type ${K('2x+4y=10')} and ${K('x+ay=7')}, then add a slider for <i>a</i>.`, 'No solution means the lines are <b>parallel</b> and never cross.', 'Drag <i>a</i> until the lines are parallel. That happens at <b>a = 2</b>.'],
    exprs: ['2x+4y=10', 'x+ay=7', 'a=1'],
  },
  ma9: {
    steps: [`Type the inequality as written: ${K('4x-7&gt;9')}.`, 'Desmos shades everything to the right of x = 4, with a dashed edge, so x = 4 itself isn\'t included.', 'Of the choices, only <b>5</b> is in the shaded region.'],
    exprs: ['4x-7>9'],
  },
  ma10: {
    steps: [`Graph the total weight ${K('y=40x+180')} (x = boxes) and the limit ${K('y=1500')}.`, 'The intersection is at x = 33. Every point <b>at or below</b> the limit is safe.', 'So the total weight must be ≤ 1,500: <b>40b + 180 ≤ 1,500</b>.'],
    exprs: ['y=40x+180', 'y=1500'], bounds: { left: -5, right: 50, bottom: -100, top: 2200 },
  },
  ma11: {
    steps: [`Graph ${K('y=3(2x-5)-4x')}.`, `Graph each choice, starting with ${K('y=2x-15')}.`, 'Choice A sits exactly on the original line, so they\'re equivalent.'],
    exprs: ['y=3(2x-5)-4x', 'y=2x-15'],
  },
  ma12: {
    steps: [`The x² terms must match: 2a = 6. Type ${K('2a~6')} to get a = 3. ${TILDE}`, `The x terms give b = −5a + 6. Type ${K('b=-5a+6')} and Desmos shows <b>b = −9</b>.`, `Check: graph ${K('y=(ax+3)(2x-5)')} and ${K('y=6x^2+bx-15')}. They overlap perfectly.`],
    exprs: ['2a\\sim6', 'b=-5a+6', 'y=(ax+3)(2x-5)', 'y=6x^2+bx-15', 'b'], check: [4, -9], bounds: { left: -6, right: 8, bottom: -30, top: 30 },
  },
  ma13: {
    steps: [`Type the model with x for years: ${K('V(x)=24000(0.85)^x')}.`, `Type ${K('V(0)')} and ${K('V(1)')} to get 24,000, then 20,400.`, `Type ${K('1-V(1)/V(0)')} to get <b>0.15</b>. The car loses 15% of its value each year.`],
    exprs: ['V(x)=24000(0.85)^x', 'V(0)', 'V(1)', '1-\\frac{V(1)}{V(0)}'], check: [3, 0.15], bounds: { left: -1, right: 12, bottom: -1000, top: 27000 },
  },
  ma14: {
    steps: [`Each inch is 25 miles. Type ${K('3.5*25')}.`, 'Desmos shows <b>87.5</b> miles.'],
    exprs: ['3.5\\cdot25'], check: [0, 87.5],
  },
  ma15: {
    steps: [`One day has 86,400 seconds. Type ${K('3/10*86400')} to get 25,920 milliliters.`, `Convert to liters: ${K('3/10*86400/1000')} gives <b>25.92</b>.`],
    exprs: ['\\frac{3}{10}\\cdot86400', '\\frac{3}{10}\\cdot\\frac{86400}{1000}'], check: [1, 25.92],
  },
  ma16: {
    steps: [`15% is 0.15. Type ${K('0.15*240')}.`, 'Desmos shows <b>36</b>.'],
    exprs: ['0.15\\cdot240'], check: [0, 36],
  },
  ma17: {
    steps: ['A 20% increase is ×1.2 and a 20% decrease is ×0.8.', `Type ${K('1.2*0.8')}. Desmos shows <b>0.96</b>, which is 96%.`],
    exprs: ['1.2\\cdot0.8'], check: [0, 0.96],
  },
  ma18: {
    steps: [`Enter the lists ${K('A=[10,10,10,10,10]')} and ${K('B=[2,6,10,14,18]')}.`, `Type ${K('mean(A)')} and ${K('mean(B)')}. Both are 10.`, `Type ${K('stdev(A)')} and ${K('stdev(B)')}. A is 0 and B is about 6.3, so B is more spread out.`],
    exprs: ['A=[10,10,10,10,10]', 'B=[2,6,10,14,18]', '\\operatorname{mean}(A)', '\\operatorname{mean}(B)', '\\operatorname{stdev}(A)', '\\operatorname{stdev}(B)'], check: [3, 10],
  },
  ma19: {
    steps: [`Type ${K('f(x)=4.2x+61')}.`, `Type ${K('f(1)-f(0)')}. One extra hour adds <b>4.2</b> points, so the slope is the increase in predicted score per hour.`],
    exprs: ['f(x)=4.2x+61', 'f(1)-f(0)'], check: [1, 4.2],
  },
  ma20: {
    steps: [`Type ${K('f(x)=4.2x+61')}.`, `Type ${K('f(5)')}. Desmos shows <b>82</b>.`],
    exprs: ['f(x)=4.2x+61', 'f(5)'], check: [1, 82],
  },
  ma21: {
    steps: ['Copy the table into Desmos: x₁ = 0, 1, 2, 3 and y₁ = 5, 10, 20, 40.', `Run an exponential regression: ${K('y1~ab^x1')}. Or click the table\'s regression icon and choose <b>exponential</b>.`, 'Desmos finds <b>a = 5, b = 2</b> with R² = 1, a perfect fit. So y = 5(2)^x, choice A.'],
    exprs: [tbl([0, 1, 2, 3], [5, 10, 20, 40]), 'y_1\\sim ab^{x_1}', 'b'], check: [2, 2], bounds: { left: -1, right: 5, bottom: -5, top: 50 },
  },
  ma22: {
    steps: ['There are 4 + 6 + 10 = 20 marbles, and 6 are blue.', `Type ${K('6/20')}. Desmos shows <b>0.3</b>, which is 3/10.`],
    exprs: ['\\frac{6}{20}'], check: [0, 0.3],
  },
  ma23: {
    steps: ['"A student who dislikes the schedule" means only the Dislikes column counts: 20 juniors + 5 seniors.', `Type ${K('20/(20+5)')}. Desmos shows <b>0.8</b>.`],
    exprs: ['\\frac{20}{20+5}'], check: [0, 0.8],
  },
  ma24: {
    steps: [`Find the interval: ${K('0.52-0.03')} and ${K('0.52+0.03')} give 0.49 to 0.55.`, 'A margin of error describes the <b>whole population</b> (all registered voters), and it gives a plausible range, not a certainty. That\'s choice A.'],
    exprs: ['0.52-0.03', '0.52+0.03'], check: [0, 0.49],
  },
  ma25: {
    steps: ['No Desmos needed. This is a reasoning question.', 'Margin of error shrinks when the <b>random sample gets bigger</b>.', 'Smaller samples, volunteers, or one neighborhood make the estimate worse or biased. So the answer is A.'],
    exprs: [],
  },
  ma26: {
    steps: ['No Desmos needed. Ask: <b>who was sampled?</b>', 'Only people at a gym, who are more likely to exercise than adults in general.', 'A non-random sample can\'t be generalized to the whole city. That\'s choice A.'],
    exprs: [],
  },
  ma27: {
    steps: ['No Desmos needed. Look for <b>random assignment</b>: it\'s there, so a cause-and-effect conclusion is allowed.', 'The participants were volunteers, not a random sample of all people, so the result only applies to people <b>like the volunteers</b>. That\'s choice A.'],
    exprs: [],
  },
  ma28: {
    steps: [`Area = ½ · base · height. Type ${K('1/2*10*6')}.`, 'Desmos shows <b>30</b>.'],
    exprs: ['\\frac{1}{2}\\cdot10\\cdot6'], check: [0, 30],
  },
  ma29: {
    steps: [`A cube has 6 square faces, so 6s² = 150. Type ${K('6s^2~150')}. ${TILDE}`, 'Desmos shows s = 5.', `Type ${K('s^3')} for the volume: <b>125</b>.`],
    exprs: ['6s^2\\sim150', 's^3'], check: [1, 125],
  },
  ma30: {
    steps: [`A linear pair adds to 180°. Type ${K('180-115')}.`, 'Desmos shows <b>65</b>.'],
    exprs: ['180-115'], check: [0, 65],
  },
  ma31: {
    steps: ['Similar triangles scale by the same factor: DE/AB = 9/6.', `Type ${K('8*9/6')}. Desmos shows <b>12</b>.`],
    exprs: ['8\\cdot\\frac{9}{6}'], check: [0, 12],
  },
  ma32: {
    steps: [`Corresponding angles are equal. Use <i>a</i> for x: ${K('3a+10~5a-30')}. ${TILDE}`, 'Desmos shows <b>a = 20</b>.'],
    exprs: ['3a+10\\sim5a-30', 'a'], check: [1, 20],
  },
  ma33: {
    steps: ['The smallest angle is opposite the shortest leg (5). Tangent = opposite / adjacent = 5/12.', `Type ${K('5/12')} to get about 0.4167, which matches 5/12, choice A.`],
    exprs: ['\\frac{5}{12}'], check: [0, 5 / 12],
  },
  ma34: {
    steps: [`Type ${K('(x-2)^2+(y+5)^2=16')}.`, `Add the point ${K('(2,-5)')}. It sits right in the middle of the circle.`, 'Watch the signs: (x − 2) means +2 and (y + 5) means −5, so the center is <b>(2, −5)</b>.'],
    exprs: ['(x-2)^2+(y+5)^2=16', '(2,-5)'], bounds: { left: -6, right: 10, bottom: -12, top: 4 },
  },
  ma35: {
    steps: [`Arc length = (angle/360) · 2πr. Type ${K('60/360*2*6')} (leave π off).`, 'Desmos shows <b>2</b>, so the arc length is <b>2π</b>.'],
    exprs: ['\\frac{60}{360}\\cdot2\\cdot6'], check: [0, 2],
  },
};
