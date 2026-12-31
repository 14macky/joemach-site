// Algebra variations. Each function below is one distinct problem (Bedrock-style): it is used once per bank, with
// seeded numbers, so no two questions in a subtopic share a setup. Explanations split into steps on <br>.
APEX_GEN.variants('algebra', (h) => {
  const { Q, num, par, money, v, poly, lpoly, mc, mcNum, spr, sgn, shift, fracHtml, gcd, FIRST } = h;
  const X = v('x'); const Y = v('y');
  const L1 = 'Linear equations in one variable'; const LF = 'Linear functions'; const L2 = 'Linear equations in two variables';
  const SY = 'Systems of linear equations'; const IN = 'Linear inequalities';
  const dec = (n) => String(Math.round(n * 100) / 100);
  const usd = (n) => `$${n.toFixed(2)}`;
  const co = (n) => (n === 1 ? '' : n === -1 ? '−' : num(n)); // coefficient in front of a variable
  const fco = (n, d) => { const g = gcd(n, d); const a = n / g; const b = d / g; return b === 1 || b === -1 ? co(a * b) : `(${fr(n, d)})`; }; // fractional coefficient
  const pm = (b) => (b > 0 ? ['Subtract', 'from'] : ['Add', 'to']);
  const fr = (n, d) => fracHtml(n, d);
  const lin = (m, b, name = 'x') => poly([m, name], [b, '']); // "3x − 7"
  const eqLine = (m, b) => `${Y} = ${lin(m, b)}`;
  // Desmos walkthrough helpers (LaTeX must use plain - signs, never num()).
  const { DS, dtable, dk } = h;
  const sl = (n) => (n < 0 ? `${n}` : `+${n}`); // signed term: "+3" / "-3"
  const LL = (m, b, x = 'x') => lpoly([m, x], [b, '']);
  const REG = (xs, ys, read, extra = []) => ({ steps: [`Click <b>+</b> → <b>table</b> and enter x₁ = ${xs.join(', ')} and y₁ = ${ys.join(', ')}.`, `Type ${dk('y1~mx1+b')} to fit a line through the points.`, read], exprs: [dtable(xs, ys), 'y_1\\sim mx_1+b', ...extra] });
  const XS = (x, y) => `Click where the graphs cross. Desmos labels the point <b>(${x}, ${y})</b>.`;

  return {
    [L1]: {
      'Solving linear equations': [
        (t) => { const a = t.int(2, 6); const b = t.nonzero(-8, 8); const x = t.int(-6, 12); const c = a * (x - b);
          return Q(L1, 'Solving linear equations', 'Easy', { how: DS.solve(`${a}(a${sl(-b)})`, `${c}`, x), prompt: `What is the solution to the equation ${a}(${shift(b)}) = ${num(c)}?`, ...spr(x),
            explanation: `Divide both sides by ${a}: ${shift(b)} = ${num(c / a)}.<br>${b > 0 ? `Add ${b} to` : `Subtract ${-b} from`} both sides: ${X} = <b>${num(x)}</b>.` }); },
        (t) => { const a = t.pick([0.2, 0.25, 0.4, 0.5, 0.75]); const x = t.pick([4, 8, 12, 16, 20, 24]) * (a === 0.4 ? 5 : 1); const b = t.int(-30, 30) / 10; const c = Math.round((a * x + b) * 100) / 100;
          if (b === 0) return null;
          return Q(L1, 'Solving linear equations', 'Medium', { how: DS.solve(`${a}a${sl(b)}`, `${c}`, x), prompt: `If ${dec(a)}${X} ${b < 0 ? '−' : '+'} ${dec(Math.abs(b))} = ${dec(c)}, what is the value of ${X}?`, ...spr(x),
            explanation: `${b < 0 ? 'Add' : 'Subtract'} ${dec(Math.abs(b))} on both sides: ${dec(a)}${X} = ${dec(c - b)}.<br>Divide by ${dec(a)}: ${X} = ${dec(c - b)} ÷ ${dec(a)} = <b>${x}</b>.` }); },
        (t) => { const b = t.int(2, 7); const c = t.int(-5, 9); const a = t.nonzero(-9, 9); const x = b * c - a;
          return Q(L1, 'Solving linear equations', 'Easy', { how: DS.solve(`\\frac{a${sl(a)}}{${b}}`, `${c}`, x), prompt: `What value of ${X} satisfies the equation (${X}${sgn(a)})/${b} = ${num(c)}?`, ...spr(x),
            explanation: `Multiply both sides by ${b}: ${X}${sgn(a)} = ${num(b * c)}.<br>So ${X} = ${num(b * c)} − ${par(a)} = <b>${num(x)}</b>.` }); },
        (t) => { const a = t.int(10, 40); const b = t.int(2, 6); const c = t.nonzero(-5, 5); const x = t.int(-4, 8); const d = a - b * (x + c);
          return Q(L1, 'Solving linear equations', 'Medium', { how: DS.solve(`${a}-${b}(a${sl(c)})`, `${d}`, x), prompt: `What is the solution to the equation ${a} − ${b}(${X}${sgn(c)}) = ${num(d)}?`, ...spr(x),
            explanation: `Subtract ${a} from both sides: −${b}(${X}${sgn(c)}) = ${num(d - a)}.<br>Divide by −${b}: ${X}${sgn(c)} = ${num((d - a) / -b)}.<br>So ${X} = <b>${num(x)}</b>. Watch the sign when you divide by a negative number.` }); },
        (t) => { const a = t.int(3, 7); const c = t.int(1, a - 1); const b = t.int(1, 6); const d = t.int(1, 6); const x = t.int(-5, 10); const r = a * (x + b) - c * (x - d);
          return Q(L1, 'Solving linear equations', 'Medium', { how: DS.solve(`${a}(a+${b})-${c}(a-${d})`, `${r}`, x), prompt: `If ${a}(${X} + ${b}) − ${c}(${X} − ${d}) = ${num(r)}, what is the value of ${X}?`, ...spr(x),
            explanation: `Distribute both products: ${a}${X} + ${a * b} − ${c}${X} + ${c * d} = ${num(r)}. The minus sign in front of ${c} makes −${c} · (−${d}) = +${c * d}.<br>Combine like terms: ${a - c === 1 ? '' : a - c}${X} + ${a * b + c * d} = ${num(r)}.<br>So ${a - c === 1 ? '' : `${a - c}`}${X} = ${num(r - a * b - c * d)} and ${X} = <b>${num(x)}</b>.` }); },
        (t) => { const q = t.pick([3, 4, 5, 6]); let p; let s; do { p = t.int(1, 2 * q); s = t.int(1, 2 * q); } while (p === s || gcd(p, q) !== 1 || gcd(s, q) !== 1); const x = q * t.int(1, 6) * (p > s ? 1 : -1); const r = t.int(1, 9); const u = ((p - s) * x) / q - r;
          return Q(L1, 'Solving linear equations', 'Hard', { how: DS.solve(`\\frac{${p}}{${q}}a-${r}`, `\\frac{${s}}{${q}}a${sl(u)}`, x), prompt: `What value of ${X} satisfies the equation (${p}/${q})${X} − ${r} = (${s}/${q})${X}${sgn(u)}?`, ...spr(x),
            explanation: `Multiply every term by ${q} to clear the fractions: ${p}${X} − ${r * q} = ${s}${X}${sgn(u * q)}.<br>Collect ${X} terms: ${num(p - s)}${X} = ${num(u * q + r * q)}.<br>So ${X} = <b>${num(x)}</b>.` }); },
      ],
      'Solving for an expression': [
        (t) => { const k = t.pick([2, 3, 4]); const a = k * t.int(2, 5); const x = t.int(-3, 6); const b = t.nonzero(-9, 9); const c = a * x + b * k; const d = t.nonzero(-9, 9);
          return Q(L1, 'Solving for an expression', 'Medium', { how: DS.solve(LL(a, b * k, 'a'), `${c}`, x, { then: LL(a / k, b + d, 'a'), thenVal: x * (a / k) + b + d }), prompt: `If ${a}${X}${sgn(b * k)} = ${num(c)}, what is the value of ${a / k === 1 ? '' : a / k}${X}${sgn(b + d)}?`, ...spr(x * (a / k) + b + d),
            explanation: `You don't need ${X}. Divide the whole equation by ${k}: ${a / k === 1 ? '' : a / k}${X}${sgn(b)} = ${num(c / k)}.<br>The target is ${Math.abs(d)} ${d > 0 ? 'more' : 'less'} than that: ${num(c / k)}${sgn(d)} = <b>${num(c / k + d)}</b>.` }); },
        (t) => { const k = t.int(2, 6); const s = t.int(3, 15);
          return Q(L1, 'Solving for an expression', 'Easy', { how: DS.calc([`${k * s}/${k}`], s, `Factor out ${k}: ${k}(a + b) = ${k * s}, so a + b is ${k * s} divided by ${k}.`), prompt: `If ${k}${v('a')} + ${k}${v('b')} = ${k * s}, what is the value of ${v('a')} + ${v('b')}?`, ...spr(s),
            explanation: `Factor out ${k}: ${k}(${v('a')} + ${v('b')}) = ${k * s}.<br>Divide by ${k}: ${v('a')} + ${v('b')} = <b>${s}</b>. You never need ${v('a')} or ${v('b')} separately.` }); },
        (t) => { let a; let b; do { a = t.int(2, 9); b = t.int(2, 9); } while (a === b || gcd(a, b) !== 1);
          const c = mc(t, `${b}/${a}`, [`${a}/${b}`, `${a * b}`, `${a + b}`]);
          return Q(L1, 'Solving for an expression', 'Medium', { how: DS.solve(`${a}r`, `${b}`, b / a, { p: 'r', note: `Here r stands for x/y: dividing ${a}x = ${b}y by y gives ${a}(x/y) = ${b}. ${b}/${a} ≈ ${(b / a).toFixed(3)}, so x/y = ${b}/${a}.` }), prompt: `If ${a}${X} = ${b}${Y} and ${Y} ≠ 0, what is the value of ${X}/${Y}?`, ...c,
            explanation: `Divide both sides by ${Y}: ${a}(${X}/${Y}) = ${b}.<br>Divide by ${a}: ${X}/${Y} = <b>${b}/${a}</b>. A common slip is flipping the fraction to ${a}/${b}.` }); },
        (t) => { const a = t.int(2, 8); const b = t.int(1, 9); const r = t.int(2, 9);
          return Q(L1, 'Solving for an expression', 'Easy', { how: DS.solve(`${a}n`, `${a * r}`, r, { p: 'n', note: `Here n stands for the whole quantity x − ${b}.` }), prompt: `If ${a}(${X} − ${b}) = ${a * r}, what is the value of ${X} − ${b}?`, ...spr(r),
            explanation: `Treat ${X} − ${b} as a single quantity. Dividing both sides by ${a} gives ${X} − ${b} = <b>${r}</b>, with no need to find ${X}.` }); },
        (t) => { const [f, ask, right, wrongs, how] = t.pick([
          [`${v('P')} = 2${v('l')} + 2${v('w')}`, v('w'), `${v('w')} = (${v('P')} − 2${v('l')})/2`, [`${v('w')} = ${v('P')} − ${v('l')}`, `${v('w')} = (${v('P')} + 2${v('l')})/2`, `${v('w')} = ${v('P')}/2 − 2${v('l')}`], `Subtract 2${v('l')}: 2${v('w')} = ${v('P')} − 2${v('l')}.<br>Divide by 2`],
          [`${v('v')} = ${v('u')} + ${v('a')}${v('t')}`, v('t'), `${v('t')} = (${v('v')} − ${v('u')})/${v('a')}`, [`${v('t')} = ${v('v')}/${v('a')} − ${v('u')}`, `${v('t')} = (${v('v')} + ${v('u')})/${v('a')}`, `${v('t')} = ${v('a')}(${v('v')} − ${v('u')})`], `Subtract ${v('u')}: ${v('a')}${v('t')} = ${v('v')} − ${v('u')}.<br>Divide by ${v('a')}`],
          [`${v('A')} = (1/2)${v('b')}${v('h')}`, v('h'), `${v('h')} = 2${v('A')}/${v('b')}`, [`${v('h')} = ${v('A')}/(2${v('b')})`, `${v('h')} = 2${v('A')}${v('b')}`, `${v('h')} = ${v('b')}/(2${v('A')})`], `Multiply by 2: 2${v('A')} = ${v('b')}${v('h')}.<br>Divide by ${v('b')}`],
          [`${v('F')} = (9/5)${v('C')} + 32`, v('C'), `${v('C')} = (5/9)(${v('F')} − 32)`, [`${v('C')} = (9/5)(${v('F')} − 32)`, `${v('C')} = (5/9)${v('F')} − 32`, `${v('C')} = (5/9)(${v('F')} + 32)`], `Subtract 32: ${v('F')} − 32 = (9/5)${v('C')}.<br>Multiply by 5/9`],
          [`${v('I')} = ${v('P')}${v('r')}${v('t')}`, v('r'), `${v('r')} = ${v('I')}/(${v('P')}${v('t')})`, [`${v('r')} = ${v('I')}${v('P')}${v('t')}`, `${v('r')} = ${v('P')}${v('t')}/${v('I')}`, `${v('r')} = ${v('I')} − ${v('P')}${v('t')}`], `${v('r')} is multiplied by ${v('P')}${v('t')}.<br>Divide both sides by ${v('P')}${v('t')}`],
          [`${v('y')} = ${v('m')}${v('x')} + ${v('b')}`, v('m'), `${v('m')} = (${v('y')} − ${v('b')})/${v('x')}`, [`${v('m')} = ${v('y')}/${v('x')} − ${v('b')}`, `${v('m')} = (${v('y')} + ${v('b')})/${v('x')}`, `${v('m')} = ${v('x')}(${v('y')} − ${v('b')})`], `Subtract ${v('b')}: ${v('m')}${v('x')} = ${v('y')} − ${v('b')}.<br>Divide by ${v('x')}`],
        ]); const c = mc(t, right, wrongs);
          return Q(L1, 'Solving for an expression', 'Medium', { vk: `lit-${ask}`, prompt: `The formula ${f} is used in a science class. Which equation correctly expresses ${ask} in terms of the other variables?`, ...c,
            explanation: `Undo operations in reverse order to isolate ${ask}.<br>${how}: <b>${right}</b>.` }); },
        (t) => { const r = t.int(2, 7); const k = t.int(2, 5); if (gcd(k, r) !== 1) return null;
          const c = mc(t, `${k}/${r}`, [`${r}/${k}`, `${k * r}`, `${k}`]);
          return Q(L1, 'Solving for an expression', 'Hard', { how: DS.calc([`${k}/${r}`], k / r, `Since x/y = ${r}, y/x = 1/${r}, so ${k}y/x = ${k}/${r}.`), prompt: `If ${X}/${Y} = ${r}, what is the value of ${k}${Y}/${X}?`, ...c,
            explanation: `Flip the given ratio: ${Y}/${X} = 1/${r}.<br>Multiply by ${k}: ${k}${Y}/${X} = <b>${k}/${r}</b>.` }); },
      ],
      'Variables on both sides': [
        (t) => { const x = t.int(-6, 10); let a; let c; do { a = t.int(2, 9); c = t.int(1, 8); } while (a === c); const b = t.nonzero(-12, 12); const d = (a - c) * x + b;
          return Q(L1, 'Variables on both sides', 'Easy', { how: DS.solve(LL(a, b, 'a'), LL(c, d, 'a'), x), prompt: `What value of ${X} satisfies the equation ${lin(a, b)} = ${lin(c, d)}?`, ...spr(x),
            explanation: `Subtract ${c === 1 ? '' : c}${X} from both sides: ${lin(a - c, b)} = ${num(d)}.<br>${pm(b)[0]} ${Math.abs(b)}: ${co(a - c)}${X} = ${num(d - b)}.<br>${X} = <b>${num(x)}</b>.` }); },
        (t) => { const x = t.int(-5, 9); let a; let c; do { a = t.int(2, 6); c = t.int(2, 7); } while (a === c); const b = t.nonzero(-6, 6); const r = a * (x - b); if (r % c) return null; const dd = x - r / c; if (dd === 0) return null;
          return Q(L1, 'Variables on both sides', 'Medium', { how: DS.solve(`${a}(a${sl(-b)})`, `${c}(a${sl(-dd)})`, x), prompt: `What value of ${X} satisfies the equation ${a}(${shift(b)}) = ${c}(${shift(dd)})?`, ...spr(x),
            explanation: `Distribute on both sides: ${lin(a, -a * b)} = ${lin(c, -c * dd)}.<br>Collect terms: ${num(a - c)}${X} = ${num(a * b - c * dd)}.<br>${X} = <b>${num(x)}</b>.` }); },
        (t) => { const a = t.pick([1.5, 2.5, 0.75, 1.25]); const c = t.pick([0.5, 0.25, 1]); if (a === c) return null; const x = t.pick([4, 8, 12, 16]); const b = t.int(1, 9); const d = (a - c) * x + b;
          return Q(L1, 'Variables on both sides', 'Medium', { how: DS.solve(`${a}a+${b}`, `${c}a+${d}`, x), prompt: `If ${dec(a)}${X} + ${b} = ${dec(c)}${X} + ${dec(d)}, what is the value of ${X}?`, ...spr(x),
            explanation: `Subtract ${dec(c)}${X} and ${b} from both sides: ${dec(a - c)}${X} = ${dec(d - b)}.<br>Divide: ${X} = <b>${x}</b>. Multiplying everything by 4 first clears the decimals if you prefer whole numbers.` }); },
        (t) => { const [b, d] = t.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 3]]); const x = t.int(-6, 14); const a = t.int(1, 9); const c = (d * (x + a)) / b - x; if (!Number.isInteger(c) || c === 0) return null;
          return Q(L1, 'Variables on both sides', 'Hard', { how: DS.solve(`\\frac{a+${a}}{${b}}`, `\\frac{a${sl(c)}}{${d}}`, x), prompt: `What value of ${X} satisfies the equation (${X} + ${a})/${b} = (${X}${sgn(c)})/${d}?`, ...spr(x),
            explanation: `Cross-multiply: ${d}(${X} + ${a}) = ${b}(${X}${sgn(c)}).<br>Distribute: ${lin(d, d * a)} = ${lin(b, b * c)}.<br>${d - b === 1 ? `${X} = <b>${num(x)}</b>` : `${num(d - b)}${X} = ${num(b * c - d * a)}, so ${X} = <b>${num(x)}</b>`}.` }); },
        (t) => { const x = t.int(-6, 8); const a = t.int(8, 30); const b = t.int(2, 7); let d; do { d = t.int(1, 9); } while (d === b); const c = a - b * x + d * x;
          return Q(L1, 'Variables on both sides', 'Easy', { how: DS.solve(`${a}-${b}a`, `${c}-${d}a`, x), prompt: `What is the solution to ${a} − ${b}${X} = ${num(c)} − ${d}${X}?`, ...spr(x),
            explanation: `Add ${d}${X} to both sides and subtract ${a}: ${num(d - b)}${X} = ${num(c - a)}.<br>${X} = <b>${num(x)}</b>.` }); },
      ],
      'Number of solutions': [
        (t) => { const a = t.int(2, 6); const b = t.nonzero(-5, 5); const k = t.nonzero(-7, 7); const K = a * b;
          const right = `${a}(${X}${sgn(b)}) = ${a}${X}${sgn(K + k)}`;
          const c = mc(t, right, [`${a}(${X}${sgn(b)}) = ${a}${X}${sgn(K)}`, `${a}(${X}${sgn(b)}) = ${a + 1}${X}${sgn(K + k)}`, `${a}(${X}${sgn(b)}) = ${a - 1 || a + 2}${X}${sgn(K)}`]);
          return Q(L1, 'Number of solutions', 'Medium', { how: DS.graph([`y=${a}(x${sl(b)})`, `y=${a}x${sl(K + k)}`], `Graph the two sides of a choice as two lines. For ${a}(x${sl(b)}) = ${a}x${sl(K + k)} the lines are <b>parallel</b> and never cross, so there is no solution. Lines that cross once mean one solution; lines on top of each other mean infinitely many.`), prompt: 'Which equation has no solution?', ...c,
            explanation: `Distribute: ${a}(${X}${sgn(b)}) = ${a}${X}${sgn(K)}.<br>No solution means <b>same ${X}-coefficient, different constant</b>. Only <b>${right}</b> does that: it simplifies to ${num(K)} = ${num(K + k)}, which is never true.<br>Same coefficient and constant gives infinitely many solutions; a different coefficient gives exactly one.` }); },
        (t) => { const a = t.int(2, 5); const b = t.int(1, 6); const c2 = t.int(1, 4); const right = `${a}(${X} + ${b}) − ${c2}${X} = ${a - c2 === 1 ? '' : a - c2}${X} + ${a * b}`;
          const ch = mc(t, right, [`${a}(${X} + ${b}) − ${c2}${X} = ${a - c2 === 1 ? '' : a - c2}${X} + ${b}`, `${a}(${X} + ${b}) − ${c2}${X} = ${a}${X} + ${a * b}`, `${a}(${X} + ${b}) − ${c2}${X} = ${a - c2 === 1 ? '' : a - c2}${X} − ${a * b}`]);
          return Q(L1, 'Number of solutions', 'Medium', { how: DS.graph([`y=${a}(x+${b})-${c2}x`, `y=${a - c2}x+${a * b}`], `Graph the two sides of a choice as two lines. For the correct choice the second line lands <b>exactly on top</b> of the first, so every x works: infinitely many solutions.`), prompt: 'Which equation has infinitely many solutions?', ...ch,
            explanation: `Simplify each left side: ${a}${X} + ${a * b} − ${c2}${X} = ${a - c2 === 1 ? '' : a - c2}${X} + ${a * b}.<br>Infinitely many solutions means both sides are <b>identical</b> after simplifying, which only <b>${right}</b> is.` }); },
        (t) => { const a = t.int(2, 6); const b = t.int(1, 9); const c = t.int(1, a - 1 || 1); const k = a - c; if (k <= 0) return null;
          return Q(L1, 'Number of solutions', 'Hard', { how: DS.graph([`y=${a}(x+1)-${c}x`, `y=kx-${b}`, 'k=1'], `Desmos makes a slider for k. Drag it until the two lines are <b>parallel</b> (they never meet). That happens at <b>k = ${k}</b>, and parallel lines mean no solution.`), prompt: `In the equation ${v('k')}${X} − ${b} = ${a}(${X} + 1) − ${c}${X}, ${v('k')} is a constant. If the equation has no solution, what is the value of ${v('k')}?`, ...spr(k),
            explanation: `Simplify the right side: ${a}${X} + ${a} − ${c}${X} = ${k === 1 ? '' : k}${X} + ${a}.<br>No solution needs equal ${X}-coefficients with different constants. The constants (−${b} and ${a}) already differ, so ${v('k')} = <b>${k}</b>.` }); },
        (t) => { const p = t.int(2, 9); const q = t.int(2, 9); const s = t.int(2, 4);
          return Q(L1, 'Number of solutions', 'Hard', { how: DS.graph([`y=${s * p}x+${s * q}`, `y=${s}(px+q)`, 'p=1', 'q=1'], `Drag the p and q sliders until the second line lands exactly on top of the first (the same line means infinitely many solutions). That happens at <b>p = ${p}</b> and <b>q = ${q}</b>, so p + q = <b>${p + q}</b>.`), prompt: `In the equation ${s}(${v('p')}${X} + ${v('q')}) = ${s * p}${X} + ${s * q}, ${v('p')} and ${v('q')} are constants. The equation has infinitely many solutions. What is the value of ${v('p')} + ${v('q')}?`, ...spr(p + q),
            explanation: `Distribute: ${s}${v('p')}${X} + ${s}${v('q')} = ${s * p}${X} + ${s * q}.<br>Infinitely many solutions means matching coefficients and constants: ${s}${v('p')} = ${s * p} and ${s}${v('q')} = ${s * q}, so ${v('p')} = ${p} and ${v('q')} = ${q}.<br>${v('p')} + ${v('q')} = <b>${p + q}</b>.` }); },
      ],
      'Equations in context': [
        (t) => { const w = t.int(4, 15); const k = t.int(2, 3); const e = t.int(1, 6); const l = k * w + e; const P = 2 * (l + w);
          return Q(L1, 'Equations in context', 'Medium', { how: DS.solve(`2(w+${k}w+${e})`, `${P}`, w, { p: 'w' }), prompt: `The length of a rectangle is ${e} inches more than ${k === 2 ? 'twice' : 'three times'} its width. The perimeter of the rectangle is ${P} inches. What is the width, in inches?`, ...spr(w),
            explanation: `Let the width be ${v('w')}. Then the length is ${k}${v('w')} + ${e}.<br>Perimeter: 2(${v('w')} + ${k}${v('w')} + ${e}) = ${P}, so ${2 * (k + 1)}${v('w')} + ${2 * e} = ${P}.<br>${v('w')} = ${P - 2 * e} ÷ ${2 * (k + 1)} = <b>${w}</b>.` }); },
        (t) => { const b = t.int(4, 14); const e = t.int(1, 6); const s = b + (2 * b + e); const [n1] = [t.pick(FIRST)];
          return Q(L1, 'Equations in context', 'Medium', { how: DS.solve(`c+2c+${e}`, `${s}`, b, { p: 'c' }), prompt: `${n1} is ${e} years older than twice the age of ${n1}'s younger cousin. The sum of their ages is ${s}. How old is the cousin?`, ...spr(b),
            explanation: `Let the cousin be ${v('c')} years old, so ${n1} is 2${v('c')} + ${e}.<br>${v('c')} + 2${v('c')} + ${e} = ${s}, so 3${v('c')} = ${s - e}.<br>${v('c')} = <b>${b}</b>.` }); },
        (t) => { const p = t.int(8, 20); const cost = t.int(40, 150); const n = t.int(10, 40); const profit = p * n - cost;
          return Q(L1, 'Equations in context', 'Easy', { how: DS.solve(`${p}n-${cost}`, `${profit}`, n, { p: 'n' }), prompt: `A school club sells T-shirts for ${money(p)} each. The club paid ${money(cost)} to set up the design. After selling ${X} shirts, the club's profit was ${money(profit)}. What is the value of ${X}?`, ...spr(n),
            explanation: `Profit = income − cost: ${p}${X} − ${cost} = ${profit}.<br>${p}${X} = ${profit + cost}, so ${X} = <b>${n}</b>.` }); },
        (t) => { const d = t.int(4, 15); const extra = t.int(2, 6); const q = d + extra; const cents = 10 * d + 25 * q;
          return Q(L1, 'Equations in context', 'Hard', { how: DS.solve(`10d+25(d+${extra})`, `${cents}`, d, { p: 'd', note: 'Work in cents so every number is whole.' }), prompt: `A jar contains only dimes and quarters. There are ${extra} more quarters than dimes, and the coins are worth ${usd(cents / 100)} in total. How many dimes are in the jar?`, ...spr(d),
            explanation: `Let ${v('d')} be the number of dimes, so there are ${v('d')} + ${extra} quarters.<br>Work in cents: 10${v('d')} + 25(${v('d')} + ${extra}) = ${cents}.<br>35${v('d')} + ${25 * extra} = ${cents}, so 35${v('d')} = ${cents - 25 * extra} and ${v('d')} = <b>${d}</b>.` }); },
        (t) => { const a = t.int(40, 70); const b = t.int(45, 80); const hrs = t.pick([2, 3, 4, 5]); const D = (a + b) * hrs;
          return Q(L1, 'Equations in context', 'Medium', { how: DS.solve(`${a}t+${b}t`, `${D}`, hrs, { p: 't' }), prompt: `Two cyclists' support vans start ${D} miles apart and drive toward each other on the same road, one at ${a} miles per hour and the other at ${b} miles per hour. After how many hours will they meet?`, ...spr(hrs),
            explanation: `Together they close the gap at ${a} + ${b} = ${a + b} miles per hour.<br>${a + b}${v('t')} = ${D}, so ${v('t')} = <b>${hrs}</b>.` }); },
        (t) => { const start = t.int(30, 90); const r = t.pick([1.5, 2.5, 3, 3.5, 4]); const m = t.int(4, 12); const left = start - r * m; if (left <= 0 || !Number.isInteger(left * 2)) return null;
          return Q(L1, 'Equations in context', 'Easy', { how: DS.solve(`${start}-${r}m`, `${left}`, m, { p: 'm' }), prompt: `A tank holds ${start} gallons of water and drains at a constant rate of ${dec(r)} gallons per minute. After how many minutes will the tank hold ${dec(left)} gallons?`, ...spr(m),
            explanation: `Write the amount after ${v('m')} minutes: ${start} − ${dec(r)}${v('m')}.<br>Set it equal to ${dec(left)}: ${dec(r)}${v('m')} = ${dec(start - left)}.<br>${v('m')} = <b>${m}</b>.` }); },
      ],
    },
    [LF]: {
      'Evaluating linear functions': [
        (t) => { const a = t.nonzero(-6, 6); const b = t.nonzero(-12, 12); const c = t.nonzero(-5, 5);
          return Q(LF, 'Evaluating linear functions', 'Easy', { how: DS.evalf(`f(x)=${LL(a, b)}`, [`f(${c})`], [a * c + b]), prompt: `The function ${v('f')} is defined by ${v('f')}(${X}) = ${lin(a, b)}. What is the value of ${v('f')}(${num(c)})?`, ...spr(a * c + b),
            explanation: `Substitute ${num(c)} for ${X}: ${v('f')}(${num(c)}) = ${co(a)}${par(c)}${sgn(b)}.<br>${num(a * c)}${sgn(b)} = <b>${num(a * c + b)}</b>.` }); },
        (t) => { const a = t.nonzero(-7, 7); const b = t.nonzero(-9, 9); const p = t.int(2, 9); const q = t.int(-5, 1);
          return Q(LF, 'Evaluating linear functions', 'Medium', { how: DS.evalf(`f(x)=${LL(a, b)}`, [`f(${p})-f(${q})`], [a * (p - q)]), prompt: `For the function ${v('f')}(${X}) = ${lin(a, b)}, what is the value of ${v('f')}(${p}) − ${v('f')}(${num(q)})?`, ...spr(a * (p - q)),
            explanation: `${v('f')}(${p}) = ${num(a * p + b)} and ${v('f')}(${num(q)}) = ${num(a * q + b)}.<br>The difference is ${num(a * p + b)} − ${par(a * q + b)} = <b>${num(a * (p - q))}</b>.<br>Shortcut: the constant cancels, so it's the slope times the change in ${X}: ${a} × ${p - q}.` }); },
        (t) => { const m = t.nonzero(-5, 6); const b = t.int(-10, 10); const xs = [0, 1, 2, 3]; const ask = t.int(5, 9);
          const table = `<table class="data-table"><thead><tr><th>${X}</th>${xs.map((x) => `<td>${x}</td>`).join('')}</tr></thead><tbody><tr><th>${v('f')}(${X})</th>${xs.map((x) => `<td>${num(m * x + b)}</td>`).join('')}</tr></tbody></table>`;
          return Q(LF, 'Evaluating linear functions', 'Medium', { how: REG(xs, xs.map((x) => m * x + b), `Desmos shows m = ${m} and b = ${b}. Type ${dk(`m*${ask}+b`)} and Desmos shows <b>${m * ask + b}</b>.`, [`m\\cdot${ask}+b`]), prompt: `${table}For the linear function ${v('f')}, the table shows several values of ${X} and ${v('f')}(${X}). What is the value of ${v('f')}(${ask})?`, ...spr(m * ask + b),
            explanation: `Each time ${X} goes up by 1, ${v('f')}(${X}) changes by ${num(m)}, so the slope is ${num(m)}. At ${X} = 0 the value is ${num(b)}.<br>${v('f')}(${X}) = ${lin(m, b)}, so ${v('f')}(${ask}) = ${num(m * ask)}${sgn(b)} = <b>${num(m * ask + b)}</b>.` }); },
        (t) => { const r = t.int(12, 45); const f = t.int(20, 90); const n = t.int(3, 12);
          return Q(LF, 'Evaluating linear functions', 'Easy', { how: DS.evalf(`C(h)=${r}h+${f}`, [`C(${n})`], [r * n + f]), prompt: `A bike shop uses the function ${v('C')}(${v('h')}) = ${r}${v('h')} + ${f} to find the cost, in dollars, of renting a bike for ${v('h')} hours. What is the cost, in dollars, of renting a bike for ${n} hours?`, ...spr(r * n + f),
            explanation: `Substitute ${n} for ${v('h')}: ${v('C')}(${n}) = ${r}(${n}) + ${f} = ${r * n} + ${f} = <b>${r * n + f}</b>.` }); },
        (t) => { let a; do { a = t.int(2, 6); } while (a === 1); const b = t.nonzero(-9, 9); const x = -b / (a - 1); if (!Number.isInteger(x)) return null;
          return Q(LF, 'Evaluating linear functions', 'Hard', { how: DS.graph([`y=${LL(a, b)}`, 'y=x'], `${XS(x, x)} So x = <b>${x}</b>.`), prompt: `The function ${v('f')} is defined by ${v('f')}(${X}) = ${lin(a, b)}. For what value of ${X} does ${v('f')}(${X}) = ${X}?`, ...spr(x),
            explanation: `Set the function equal to ${X}: ${lin(a, b)} = ${X}.<br>Subtract ${X}: ${lin(a - 1, b)} = 0.<br>${X} = <b>${num(x)}</b>.` }); },
        (t) => { const k = t.nonzero(-6, 7); const b = t.nonzero(-9, 9); const p = t.pick([2, 3, 4, -2, -3]);
          return Q(LF, 'Evaluating linear functions', 'Medium', { how: DS.solve(`k(${p})${sl(b)}`, `${k * p + b}`, k, { p: 'k' }), prompt: `The function ${v('f')} is defined by ${v('f')}(${X}) = ${v('k')}${X}${sgn(b)}, where ${v('k')} is a constant. If ${v('f')}(${num(p)}) = ${num(k * p + b)}, what is the value of ${v('k')}?`, ...spr(k),
            explanation: `Substitute: ${v('k')}${par(p)}${sgn(b)} = ${num(k * p + b)}.<br>${num(p)}${v('k')} = ${num(k * p)}, so ${v('k')} = <b>${num(k)}</b>.` }); },
        (t) => { const a = t.nonzero(-5, 6); const b = t.nonzero(-9, 9); const right = `${num(2 * a)}${v('a')}${sgn(b)}`;
          const c = mc(t, right, [`${num(2 * a)}${v('a')}${sgn(2 * b)}`, `${num(a)}${v('a')}${sgn(2 * b)}`, `${num(a + 2)}${v('a')}${sgn(b)}`]);
          return Q(LF, 'Evaluating linear functions', 'Hard', { how: DS.match(`${a}(2x)${sl(b)}`, [LL(2 * a, b), LL(2 * a, 2 * b), LL(a, 2 * b), LL(a + 2, b)], LL(2 * a, b)), prompt: `The function ${v('f')} is defined by ${v('f')}(${X}) = ${lin(a, b)}. Which expression is equal to ${v('f')}(2${v('a')})?`, ...c,
            explanation: `Replace every ${X} with 2${v('a')}: ${co(a)}(2${v('a')})${sgn(b)}.<br>That is <b>${right}</b>. Only the ${X} term doubles; the constant stays ${num(b)}.` }); },
      ],
      'Slope from points & tables': [
        (t) => { const m = t.nonzero(-5, 5); const b = t.int(-8, 8); const x0 = t.int(-3, 2); const s = t.pick([2, 3]); const xs = [0, 1, 2, 3].map((i) => x0 + i * s);
          const table = `<table class="data-table"><thead><tr><th>${X}</th>${xs.map((x) => `<td>${num(x)}</td>`).join('')}</tr></thead><tbody><tr><th>${Y}</th>${xs.map((x) => `<td>${num(m * x + b)}</td>`).join('')}</tr></tbody></table>`;
          return Q(LF, 'Slope from points & tables', 'Medium', { how: REG(xs, xs.map((x) => m * x + b), `Desmos shows <b>m = ${m}</b>, the slope.`, ['m']), prompt: `${table}The table shows four points on a line in the ${X}${Y}-plane. What is the slope of the line?`, ...spr(m),
            explanation: `Use any two rows: from (${num(xs[0])}, ${num(m * xs[0] + b)}) to (${num(xs[1])}, ${num(m * xs[1] + b)}), ${Y} changes by ${num(m * s)} while ${X} changes by ${s}.<br>Slope = ${num(m * s)}/${s} = <b>${num(m)}</b>. Notice ${X} goes up by ${s}, not 1.` }); },
        (t) => { const a = t.int(2, 9); const b = t.int(2, 12); const right = fr(-b, a);
          const c = mc(t, right, [fr(b, a), fr(-a, b), fr(a, b)]);
          return Q(LF, 'Slope from points & tables', 'Easy', { how: REG([a, 0], [0, b], `Desmos shows <b>m = ${(-b / a).toFixed(3)}</b>, which is −${b}/${a} as a fraction.`, ['m']), prompt: `A line in the ${X}${Y}-plane has an ${X}-intercept of (${a}, 0) and a ${Y}-intercept of (0, ${b}). What is the slope of the line?`, ...c,
            explanation: `Slope = (change in ${Y})/(change in ${X}) from (${a}, 0) to (0, ${b}): (${b} − 0)/(0 − ${a}).<br>That is <b>${right}</b>. The line falls from upper left to lower right, so the slope is negative.` }); },
        (t) => { const r = t.pick([1.5, 2, 2.5, 3, 4]); const h1 = t.int(1, 3); const h2 = h1 + t.int(2, 5); const L1v = t.int(25, 40); const L2v = L1v - r * (h2 - h1); if (L2v <= 0) return null;
          return Q(LF, 'Slope from points & tables', 'Medium', { how: REG([h1, h2], [L1v, L2v], `Desmos shows <b>m = ${-r}</b>: the height drops ${r} cm each hour.`, ['m']), prompt: `A candle burns at a constant rate. It is ${L1v} centimeters tall after ${h1} hour${h1 > 1 ? 's' : ''} of burning and ${dec(L2v)} centimeters tall after ${h2} hours. By how many centimeters does the candle's height decrease each hour?`, ...spr(r),
            explanation: `The rate is the slope between (${h1}, ${L1v}) and (${h2}, ${dec(L2v)}).<br>Height lost: ${L1v} − ${dec(L2v)} = ${dec(L1v - L2v)} cm over ${h2 - h1} hours.<br>${dec(L1v - L2v)} ÷ ${h2 - h1} = <b>${dec(r)}</b> cm per hour.` }); },
        (t) => { const m = t.nonzero(-4, 5); const x1 = t.int(-4, 4); const y1 = t.int(-6, 9); const dx = t.int(2, 6); const k = y1 + m * dx;
          return Q(LF, 'Slope from points & tables', 'Medium', { how: DS.solve(`\\frac{k-(${y1})}{${x1 + dx}-(${x1})}`, `${m}`, k, { p: 'k' }), prompt: `A line with a slope of ${num(m)} passes through the points (${num(x1)}, ${num(y1)}) and (${num(x1 + dx)}, ${v('k')}). What is the value of ${v('k')}?`, ...spr(k),
            explanation: `Slope = (${v('k')} − ${par(y1)})/(${num(x1 + dx)} − ${par(x1)}) = ${num(m)}.<br>The run is ${dx}, so the rise is ${num(m)} × ${dx} = ${num(m * dx)}.<br>${v('k')} = ${num(y1)}${sgn(m * dx)} = <b>${num(k)}</b>.` }); },
        (t) => { const y = t.int(-7, 9); const x1 = t.int(-8, -1); const x2 = t.int(2, 9);
          const c = mc(t, '0', ['1', 'Undefined', num(y)]);
          return Q(LF, 'Slope from points & tables', 'Easy', { how: REG([x1, x2], [y, y], 'Desmos shows <b>m = 0</b>: the line is flat.', ['m']), prompt: `What is the slope of the line that passes through the points (${num(x1)}, ${num(y)}) and (${x2}, ${num(y)})?`, ...c,
            explanation: `Both points have ${Y}-coordinate ${num(y)}, so the rise is 0.<br>Slope = 0/${x2 - x1} = <b>0</b>. The line is horizontal. A vertical line, where the ${X}-coordinates match, is the one with undefined slope.` }); },
      ],
      'Writing linear functions': [
        (t) => { const m = t.nonzero(-5, 5); const b = t.int(-9, 9); const p = t.int(1, 4); const right = `${v('f')}(${X}) = ${lin(m, b)}`;
          const c = mc(t, right, [`${v('f')}(${X}) = ${lin(m, m * p + b)}`, `${v('f')}(${X}) = ${lin(p, m * p + b - p * p)}`, `${v('f')}(${X}) = ${lin(-m, b + 2 * m * p)}`]);
          return Q(LF, 'Writing linear functions', 'Medium', { how: DS.solve(`${m}(${p})+b`, `${m * p + b}`, b, { p: 'b', note: `That is the y-intercept, so f(x) = ${m}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}.` }), prompt: `The graph of the linear function ${v('f')} has a slope of ${num(m)}, and ${v('f')}(${p}) = ${num(m * p + b)}. Which equation defines ${v('f')}?`, ...c,
            explanation: `Write ${v('f')}(${X}) = ${num(m)}${X} + ${v('b')} and use the point (${p}, ${num(m * p + b)}): ${num(m * p + b)} = ${num(m * p)} + ${v('b')}.<br>${v('b')} = ${num(b)}, so <b>${right}</b>.` }); },
        (t) => { const s = t.int(200, 600); const r = t.int(5, 25); const right = `${v('G')}(${v('t')}) = ${s} − ${r}${v('t')}`;
          const c = mc(t, right, [`${v('G')}(${v('t')}) = ${r} − ${s}${v('t')}`, `${v('G')}(${v('t')}) = ${s} + ${r}${v('t')}`, `${v('G')}(${v('t')}) = ${s}${v('t')} − ${r}`]);
          return Q(LF, 'Writing linear functions', 'Easy', { how: REG([0, 1, 2], [s, s - r, s - 2 * r], `Make the table from the story (minutes 0, 1, 2). Desmos shows <b>m = ${-r}</b> and <b>b = ${s}</b>, so G(t) = ${s} − ${r}t.`), prompt: `A water tank contains ${s} gallons. Water is pumped out at a constant rate of ${r} gallons per minute. Which function gives the number of gallons ${v('G')} left in the tank after ${v('t')} minutes?`, ...c,
            explanation: `The tank starts at ${s} (the constant) and loses ${r} every minute (slope −${r}).<br>So <b>${right}</b>.` }); },
        (t) => { const m = t.nonzero(-4, 6); const b = t.int(-9, 9); const p = t.int(1, 4); const q = p + t.int(2, 5); const right = `${v('f')}(${X}) = ${lin(m, b)}`;
          const c = mc(t, right, [`${v('f')}(${X}) = ${lin(m + 1, b - p)}`, `${v('f')}(${X}) = ${lin(m, m * p + b)}`, `${v('f')}(${X}) = ${lin(Math.round(1 / m) || 2, b)}`]);
          return Q(LF, 'Writing linear functions', 'Hard', { how: REG([p, q], [m * p + b, m * q + b], `Desmos shows <b>m = ${m}</b> and <b>b = ${b}</b>, so f(x) = ${m}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}.`), prompt: `For the linear function ${v('f')}, ${v('f')}(${p}) = ${num(m * p + b)} and ${v('f')}(${q}) = ${num(m * q + b)}. Which equation defines ${v('f')}?`, ...c,
            explanation: `Slope = (${num(m * q + b)} − ${par(m * p + b)})/(${q} − ${p}) = ${num(m * (q - p))}/${q - p} = ${num(m)}.<br>Use (${p}, ${num(m * p + b)}): ${num(m * p + b)} = ${num(m)}(${p}) + ${v('b')}, so ${v('b')} = ${num(b)}.<br><b>${right}</b>.` }); },
        (t) => { const xi = t.int(1, 6); const yi = t.int(2, 12) * (t.r() < 0.5 ? 1 : -1); const g = gcd(yi, xi); const right = `${v('f')}(${X}) = ${fco(-yi, xi)}${X}${sgn(yi)}`;
          const c = mc(t, right, [`${v('f')}(${X}) = ${fco(yi, xi)}${X}${sgn(yi)}`, `${v('f')}(${X}) = ${fco(-xi, yi)}${X}${sgn(yi)}`, `${v('f')}(${X}) = ${fco(-yi, xi)}${X}${sgn(xi)}`]);
          if (g === 0) return null;
          return Q(LF, 'Writing linear functions', 'Medium', { how: REG([0, xi], [yi, 0], `Desmos shows <b>m = ${(-yi / xi).toFixed(3)}</b> (that's ${-yi}/${xi}) and <b>b = ${yi}</b>.`), prompt: `The graph of the linear function ${v('f')} crosses the ${Y}-axis at (0, ${num(yi)}) and the ${X}-axis at (${xi}, 0). Which equation defines ${v('f')}?`, ...c,
            explanation: `The ${Y}-intercept gives the constant: ${num(yi)}.<br>Slope from (0, ${num(yi)}) to (${xi}, 0): (0 − ${par(yi)})/${xi} = ${fr(-yi, xi)}.<br>So <b>${right}</b>.` }); },
      ],
      'Interpreting slope & intercept': [
        (t) => { const s = t.int(80, 200); const r = t.int(3, 12); const thing = t.pick([['the height, in millimeters, of a candle', 'hours after it is lit', 'the height of the candle before it was lit'], ['the number of pages left to read in a novel', 'days after starting', 'the number of pages in the novel before reading began'], ['the fuel, in liters, in a generator', 'hours of running', 'the amount of fuel in the generator before it started running']]);
          const c = mc(t, cap1(thing[2]), [`The amount it decreases each ${thing[1].split(' ')[0].replace(/s$/, '')}`, `The number of ${thing[1].split(' ')[0]} until it reaches 0`, `The amount left after ${r} ${thing[1].split(' ')[0]}`]);
          return Q(LF, 'Interpreting slope & intercept', 'Easy', { prompt: `The function ${v('H')}(${v('t')}) = ${s} − ${r}${v('t')} gives ${thing[0]} ${v('t')} ${thing[1]}. What is the best interpretation of ${s} in this context?`, ...c,
            explanation: `${s} is the value of ${v('H')} when ${v('t')} = 0, the <b>starting amount</b>.<br>The ${r} is the rate of decrease, and the time to reach 0 would be ${s}/${r}.` }); },
        (t) => { const r = t.pick([0.05, 0.1, 0.15, 0.25]); const f = t.int(5, 30);
          const c = mc(t, `Each additional minute of calls adds ${usd(r)} to the monthly bill.`, [`The monthly bill is ${usd(r)} before any calls.`, `A customer makes ${dec(r * 100)} minutes of calls each month.`, `The monthly bill increases by ${f} dollars each minute.`]);
          return Q(LF, 'Interpreting slope & intercept', 'Easy', { prompt: `A phone plan's monthly bill, in dollars, is given by ${v('B')} = ${dec(r)}${v('m')} + ${f}, where ${v('m')} is the number of minutes of calls made that month. Which statement is the best interpretation of ${dec(r)} in this context?`, ...c,
            explanation: `${dec(r)} multiplies ${v('m')}, so it is the <b>rate</b>: dollars added per minute.<br>${f} is the fixed part of the bill paid even with no calls.` }); },
        (t) => { const r = t.int(2, 9); const b = t.int(20, 60); const dx = t.int(3, 8);
          return Q(LF, 'Interpreting slope & intercept', 'Medium', { how: DS.evalf(`h(x)=${r}x+${b}`, [`h(${dx + 1})-h(1)`], [r * dx], `Any ${dx}-week stretch gives the same answer, ${r * dx}, because the slope is constant.`), prompt: `The model ${Y} = ${r}${X} + ${b} estimates a plant's height ${Y}, in centimeters, ${X} weeks after it was planted. According to the model, by how many centimeters does the plant's height increase over any ${dx}-week period?`, ...spr(r * dx),
            explanation: `The slope ${r} means ${r} cm per week.<br>Over ${dx} weeks: ${r} × ${dx} = <b>${r * dx}</b> cm. The starting height ${b} doesn't matter for a change.` }); },
        (t) => { const r = t.int(25, 90); const n = t.int(8, 24); const s = r * n;
          return Q(LF, 'Interpreting slope & intercept', 'Medium', { how: DS.solve(`${s}-${r}w`, '0', n, { p: 'w' }), prompt: `The equation ${v('S')} = ${h.grp(s)} − ${r}${v('w')} models the amount ${v('S')}, in dollars, left in a student's savings account ${v('w')} weeks after the student begins withdrawing money. According to the model, after how many weeks will the account be empty?`, ...spr(n),
            explanation: `Empty means ${v('S')} = 0: ${h.grp(s)} − ${r}${v('w')} = 0.<br>${v('w')} = ${s} ÷ ${r} = <b>${n}</b>. This is the ${v('w')}-intercept of the model.` }); },
        (t) => { const r = t.int(15, 45); const b = t.int(40, 120); const k = t.int(3, 9); const val = r * k + b;
          const c = mc(t, `A ${k}-hour job costs a total of ${money(val)}.`, [`Each hour of work costs ${money(val)}.`, `A job costing ${money(k)} takes ${val} hours.`, `After ${val} hours, the cost increases by ${money(k)}.`]);
          return Q(LF, 'Interpreting slope & intercept', 'Medium', { how: DS.evalf(`f(h)=${r}h+${b}`, [`f(${k})`], [val], `The input ${k} is hours and the output ${val} is dollars.`), prompt: `An electrician's charge, in dollars, for a job lasting ${v('h')} hours is ${v('f')}(${v('h')}) = ${r}${v('h')} + ${b}. What is the meaning of ${v('f')}(${k}) = ${val} in this context?`, ...c,
            explanation: `The input ${k} is the number of hours, and the output ${val} is the total charge.<br>So <b>a ${k}-hour job costs ${money(val)}</b>.` }); },
      ],
      'Transformations of linear functions': [
        (t) => { const b = t.int(-6, 10); const k = t.int(2, 12);
          return Q(LF, 'Transformations of linear functions', 'Easy', { how: DS.calc([`${b}-${k}`], b - k, `Subtracting ${k} moves the y-intercept (0, ${b}) down ${k}.`), prompt: `The graph of the linear function ${v('f')} has a ${Y}-intercept at (0, ${num(b)}). What is the ${Y}-coordinate of the ${Y}-intercept of the graph of ${Y} = ${v('f')}(${X}) − ${k}?`, ...spr(b - k),
            explanation: `Subtracting ${k} from the output moves every point down ${k} units.<br>(0, ${num(b)}) moves to (0, ${num(b - k)}), so the answer is <b>${num(b - k)}</b>.` }); },
        (t) => { const m = t.nonzero(-5, 6); const b = t.nonzero(-9, 9); const right = `${v('g')}(${X}) = ${lin(2 * m, b)}`;
          const c = mc(t, right, [`${v('g')}(${X}) = ${lin(2 * m, 2 * b)}`, `${v('g')}(${X}) = ${lin(m, 2 * b)}`, `${v('g')}(${X}) = ${lin(m + 2, b)}`]);
          return Q(LF, 'Transformations of linear functions', 'Medium', { how: DS.match(`${m}(2x)${sl(b)}`, [LL(2 * m, b), LL(2 * m, 2 * b), LL(m, 2 * b), LL(m + 2, b)], LL(2 * m, b)), prompt: `The function ${v('f')} is defined by ${v('f')}(${X}) = ${lin(m, b)}. If ${v('g')}(${X}) = ${v('f')}(2${X}), which equation defines ${v('g')}?`, ...c,
            explanation: `Replace ${X} with 2${X} inside ${v('f')}: ${v('g')}(${X}) = ${num(m)}(2${X})${sgn(b)}.<br><b>${right}</b>. Only the ${X} term changes; the constant stays.` }); },
        (t) => { const m = t.int(2, 5); const b = t.nonzero(-8, 8); const s = t.int(2, 5);
          const c = mc(t, `Shifted down ${m * s} units`, [`Shifted down ${s} units`, `Shifted up ${m * s} units`, `Shifted right ${m * s} units`]);
          return Q(LF, 'Transformations of linear functions', 'Hard', { how: DS.graph([`f(x)=${LL(m, b)}`, `y=f(x-${s})`, `y=f(x)-${m * s}`], `The last two lines draw the <b>same</b> graph, so shifting right ${s} is the same as shifting down ${m * s}.`), prompt: `The function ${v('f')} is defined by ${v('f')}(${X}) = ${lin(m, b)}. The graph of ${Y} = ${v('f')}(${X} − ${s}) is the graph of ${Y} = ${v('f')}(${X}) shifted right ${s} units. Which other transformation of the graph of ${Y} = ${v('f')}(${X}) gives the same graph?`, ...c,
            explanation: `${v('f')}(${X} − ${s}) = ${m}(${X} − ${s})${sgn(b)} = ${lin(m, b - m * s)}.<br>That is ${v('f')}(${X}) − ${m * s}, so the graph is also <b>shifted down ${m * s} units</b>. For a line with slope ${m}, moving right ${s} drops it by ${m} × ${s}.` }); },
        (t) => { const m = t.nonzero(-5, 6); const b = t.nonzero(-9, 9); const p = t.int(1, 5);
          return Q(LF, 'Transformations of linear functions', 'Medium', { how: DS.evalf(`f(x)=${LL(m, b)}`, [`f(-${p})`], [-m * p + b], `g(${p}) means f(−${p}).`), prompt: `The function ${v('f')} is defined by ${v('f')}(${X}) = ${lin(m, b)}. The function ${v('g')} is defined by ${v('g')}(${X}) = ${v('f')}(−${X}). What is the value of ${v('g')}(${p})?`, ...spr(-m * p + b),
            explanation: `${v('g')}(${p}) = ${v('f')}(−${p}).<br>${v('f')}(−${p}) = ${num(m)}(−${p})${sgn(b)} = <b>${num(-m * p + b)}</b>.` }); },
        (t) => { const m = t.nonzero(-4, 5); const k = t.pick([-3, -2, -1, 2, 3, 4]); const c0 = t.int(-9, 9);
          return Q(LF, 'Transformations of linear functions', 'Medium', { how: REG([0, 1, 2], [c0, m * k + c0, 2 * m * k + c0], `Pick any line with slope ${m}, like f(x) = ${m}x; then g(x) = ${k}(${m}x)${c0 ? ` ${c0 < 0 ? '−' : '+'} ${Math.abs(c0)}` : ''}. Enter g's values at x = 0, 1, 2. Desmos shows <b>m = ${m * k}</b>.`, ['m']), prompt: `The graph of the linear function ${v('f')} in the ${X}${Y}-plane has a slope of ${num(m)}. The function ${v('g')} is defined by ${v('g')}(${X}) = ${k === 1 ? '' : k === -1 ? '−' : num(k)}${v('f')}(${X})${c0 ? sgn(c0) : ''}. What is the slope of the graph of ${v('g')}?`, ...spr(m * k),
            explanation: `Multiplying the output by ${num(k)} multiplies every rise by ${num(k)}, so the slope becomes ${num(m)} × ${par(k)}.<br>Adding a constant only shifts the graph, which doesn't change the slope.<br>Slope = <b>${num(m * k)}</b>.` }); },
      ],
    },
    [L2]: {
      'Writing linear models': [
        (t) => { const r = t.pick([5, 8, 10, 12, 15]); const right = `${v('P')} = 100 − ${r}${v('h')}`;
          const c = mc(t, right, [`${v('P')} = ${r} − 100${v('h')}`, `${v('P')} = 100 + ${r}${v('h')}`, `${v('P')} = 100${v('h')} − ${r}`]);
          return Q(L2, 'Writing linear models', 'Easy', { how: REG([0, 1, 2], [100, 100 - r, 100 - 2 * r], `Make the table from the story (hours 0, 1, 2). Desmos shows <b>m = ${-r}</b> and <b>b = 100</b>, so P = 100 − ${r}h.`), prompt: `A phone starts fully charged at 100% and loses ${r}% of its charge each hour of use. Which equation gives the charge ${v('P')}, as a percent, after ${v('h')} hours of use?`, ...c,
            explanation: `Start at 100, then subtract ${r} for each hour.<br><b>${right}</b>.` }); },
        (t) => { const a = t.int(2, 6); let b; do { b = t.int(3, 9); } while (b === a); const T = a * b * t.int(3, 6); const right = `${a}${v('p')} + ${b}${v('n')} = ${T}`;
          const c = mc(t, right, [`${b}${v('p')} + ${a}${v('n')} = ${T}`, `${a + b}(${v('p')} + ${v('n')}) = ${T}`, `${v('p')} + ${v('n')} = ${T}`]);
          return Q(L2, 'Writing linear models', 'Easy', { prompt: `At a school store, pens cost ${money(a)} each and notebooks cost ${money(b)} each. Jordan spent exactly ${money(T)} on ${v('p')} pens and ${v('n')} notebooks. Which equation represents this situation?`, ...c,
            explanation: `Cost of pens: ${a}${v('p')}. Cost of notebooks: ${b}${v('n')}.<br>Together they total ${T}: <b>${right}</b>.` }); },
        (t) => { const m = t.int(2, 5); const d1 = t.int(1, 3); const d2 = d1 + t.int(2, 4); const b = t.int(1, 6); const right = `${v('h')} = ${m}${v('d')} + ${b}`;
          const c = mc(t, right, [`${v('h')} = ${m}${v('d')} + ${m * d1 + b}`, `${v('h')} = ${m + 1}${v('d')} + ${b}`, `${v('h')} = ${m * d1 + b}${v('d')} + ${m}`]);
          return Q(L2, 'Writing linear models', 'Medium', { how: REG([d1, d2], [m * d1 + b, m * d2 + b], `Desmos shows <b>m = ${m}</b> and <b>b = ${b}</b>, so h = ${m}d + ${b}.`), prompt: `A seedling grows at a constant rate. It is ${m * d1 + b} centimeters tall on day ${d1} and ${m * d2 + b} centimeters tall on day ${d2}. Which equation gives its height ${v('h')}, in centimeters, on day ${v('d')}?`, ...c,
            explanation: `Growth rate: (${m * d2 + b} − ${m * d1 + b})/(${d2} − ${d1}) = ${m} cm per day.<br>Back up to day 0: ${m * d1 + b} − ${m} × ${d1} = ${b}.<br><b>${right}</b>.` }); },
        (t) => { const s = t.int(5, 20) * 100; const r = t.pick([10, 15, 20, 25, 30]); const right = `${v('G')} = ${h.grp(s)} + ${h.grp(r * 60)}${v('h')}`;
          const c = mc(t, right, [`${v('G')} = ${h.grp(s)} + ${r}${v('h')}`, `${v('G')} = ${h.grp(s + r)}${v('h')}`, `${v('G')} = ${h.grp(s)} + ${r / 60 < 1 ? `(${r}/60)` : r / 60}${v('h')}`]);
          return Q(L2, 'Writing linear models', 'Hard', { how: DS.calc([`${r}\\cdot60`], r * 60, 'Convert the rate to gallons per hour first.'), prompt: `A pool contains ${h.grp(s)} gallons of water. A hose adds water at a rate of ${r} gallons per <b>minute</b>. Which equation gives the number of gallons ${v('G')} in the pool after ${v('h')} <b>hours</b>?`, ...c,
            explanation: `Convert the rate to hours: ${r} gallons/minute × 60 minutes = ${r * 60} gallons per hour.<br><b>${right}</b>. Using ${r} directly mixes minutes with hours.` }); },
      ],
      'Using linear models': [
        (t) => { const fee = t.int(10, 30); const ra = t.pick([0.05, 0.1, 0.15]); const rb = Math.round((ra + t.pick([0.05, 0.1])) * 100) / 100; const m = Math.round((fee / (rb - ra)) * 1000) / 1000; if (!Number.isInteger(m)) return null;
          return Q(L2, 'Using linear models', 'Medium', { how: DS.graph([`y=${fee}+${ra}x`, `y=${rb}x`], `${XS(m, rb * m)} The plans cost the same at <b>${m}</b> minutes.`, { bounds: { left: 0, right: m * 1.6, bottom: 0, top: rb * m * 1.6 } }), prompt: `Plan A charges ${money(fee)} per month plus ${usd(ra)} per minute of calls. Plan B charges no monthly fee but ${usd(rb)} per minute. For how many minutes of calls in a month do the two plans cost the same?`, ...spr(Math.round(m)),
            explanation: `Set the costs equal: ${fee} + ${dec(ra)}${v('m')} = ${dec(rb)}${v('m')}.<br>${fee} = ${dec(rb - ra)}${v('m')}, so ${v('m')} = <b>${Math.round(m)}</b>.` }); },
        (t) => { const T0 = t.int(65, 85); const r = t.pick([1.5, 2, 2.5, 3.5, 4]); const hrs = t.int(2, 8); const T = T0 - r * hrs;
          return Q(L2, 'Using linear models', 'Easy', { how: DS.solve(`${T0}-${r}h`, `${T}`, hrs, { p: 'h' }), prompt: `After sunset, the temperature in a desert town is modeled by ${v('T')} = ${T0} − ${dec(r)}${v('h')}, where ${v('T')} is the temperature in degrees Fahrenheit ${v('h')} hours after sunset. According to the model, how many hours after sunset is the temperature ${dec(T)}°F?`, ...spr(hrs),
            explanation: `Set ${v('T')} = ${dec(T)}: ${T0} − ${dec(r)}${v('h')} = ${dec(T)}.<br>${dec(r)}${v('h')} = ${dec(T0 - T)}, so ${v('h')} = <b>${hrs}</b>.` }); },
        (t) => { const a = t.int(3, 9); const b = t.int(4, 12); const p = t.int(2, 10); const s = t.int(2, 10); const T = a * p + b * s;
          return Q(L2, 'Using linear models', 'Medium', { how: DS.solve(`${a}(${p})+${b}s`, `${T}`, s, { p: 's' }), prompt: `The equation ${a}${v('p')} + ${b}${v('s')} = ${T} represents the number of pizzas ${v('p')} and salads ${v('s')} a team can buy with its whole budget. If the team buys ${p} pizzas, how many salads can it buy?`, ...spr(s),
            explanation: `Substitute ${v('p')} = ${p}: ${a * p} + ${b}${v('s')} = ${T}.<br>${b}${v('s')} = ${T - a * p}, so ${v('s')} = <b>${s}</b>.` }); },
        (t) => { const r = t.int(45, 70); const b = t.int(10, 60); const t1 = t.int(1, 4); const t2 = t1 + t.int(1, 4);
          return Q(L2, 'Using linear models', 'Medium', { how: DS.evalf(`d(t)=${r}t+${b}`, [`d(${t2})-d(${t1})`], [r * (t2 - t1)]), prompt: `A driver's distance from home, in miles, is modeled by ${v('d')} = ${r}${v('t')} + ${b}, where ${v('t')} is the number of hours since noon. According to the model, how many more miles from home is the driver at ${v('t')} = ${t2} than at ${v('t')} = ${t1}?`, ...spr(r * (t2 - t1)),
            explanation: `The difference only depends on the slope: ${r} × (${t2} − ${t1}).<br>= <b>${r * (t2 - t1)}</b> miles. The ${b} cancels when you subtract.` }); },
      ],
      'Slope & intercepts from equations': [
        (t) => { const m = t.nonzero(-6, 6); const x0 = t.nonzero(-6, 6); const b = -m * x0;
          return Q(L2, 'Slope & intercepts from equations', 'Easy', { how: DS.graph([`y=${LL(m, b)}`], `Click where the line crosses the x-axis. Desmos labels <b>(${x0}, 0)</b>.`), prompt: `What is the ${X}-coordinate of the ${X}-intercept of the line ${eqLine(m, b)}?`, ...spr(x0),
            explanation: `The ${X}-intercept is where ${Y} = 0: 0 = ${lin(m, b)}.<br>${num(m)}${X} = ${num(-b)}, so ${X} = <b>${num(x0)}</b>.` }); },
        (t) => { const a = t.nonzero(-5, 6); const b = t.nonzero(-5, 5); const k = t.int(-6, 8); const y0 = t.int(-5, 6); const c = a * k + b * y0;
          return Q(L2, 'Slope & intercepts from equations', 'Medium', { how: DS.solve(`${a}k${sl(b)}(${y0})`.replace('+-', '-'), `${c}`, k, { p: 'k' }), prompt: `The point (${v('k')}, ${num(y0)}) lies on the line ${poly([a, 'x'], [b, 'y'])} = ${num(c)} in the ${X}${Y}-plane. What is the value of ${v('k')}?`, ...spr(k),
            explanation: `Substitute ${X} = ${v('k')} and ${Y} = ${num(y0)}: ${num(a)}${v('k')}${sgn(b * y0)} = ${num(c)}.<br>${num(a)}${v('k')} = ${num(c - b * y0)}, so ${v('k')} = <b>${num(k)}</b>.` }); },
        (t) => { const m = t.nonzero(-5, 5); const p = t.nonzero(-6, 6); const q = t.int(-8, 8);
          return Q(L2, 'Slope & intercepts from equations', 'Medium', { how: DS.graph([`y${sl(-q)}=${m}(x${sl(-p)})`], `Click where the line crosses the y-axis. Desmos labels <b>(0, ${q - m * p})</b>.`), prompt: `A line in the ${X}${Y}-plane has equation ${Y}${sgn(-q)} = ${num(m)}(${X}${sgn(-p)}). What is the ${Y}-coordinate of the line's ${Y}-intercept?`, ...spr(q - m * p),
            explanation: `This is point-slope form through (${num(p)}, ${num(q)}) with slope ${num(m)}.<br>Set ${X} = 0: ${Y}${sgn(-q)} = ${num(m)}(${num(-p)}) = ${num(-m * p)}.<br>${Y} = <b>${num(q - m * p)}</b>.` }); },
        (t) => { const x0 = t.nonzero(-6, 6); const b = t.int(1, 6) * x0 * (t.r() < 0.5 ? 1 : -1); const k = -b / x0; if (!Number.isInteger(k) || k === 0) return null;
          return Q(L2, 'Slope & intercepts from equations', 'Hard', { how: DS.solve(`k(${x0})${sl(b)}`, '0', k, { p: 'k' }), prompt: `In the ${X}${Y}-plane, the line ${Y} = ${v('k')}${X}${sgn(b)}, where ${v('k')} is a constant, crosses the ${X}-axis at (${num(x0)}, 0). What is the value of ${v('k')}?`, ...spr(k),
            explanation: `Substitute the ${X}-intercept: 0 = ${v('k')}(${num(x0)})${sgn(b)}.<br>${num(x0)}${v('k')} = ${num(-b)}, so ${v('k')} = <b>${num(k)}</b>.` }); },
        (t) => { const eqs = t.shuffle([[2, 1], [1, 3], [4, 2], [3, 6]]).map(([a, b]) => [a * (t.r() < 0.5 ? -1 : 1), b]); const slopes = eqs.map(([a, b]) => -a / b); const max = Math.max(...slopes); if (slopes.filter((s) => s === max).length > 1) return null;
          const txt = eqs.map(([a, b]) => `${poly([a, 'x'], [b, 'y'])} = ${t.int(1, 12)}`); const right = txt[slopes.indexOf(max)];
          const c = mc(t, right, txt.filter((x) => x !== right));
          return Q(L2, 'Slope & intercepts from equations', 'Medium', { prompt: 'The graph of which equation in the <i>xy</i>-plane has the greatest slope?', ...c,
            explanation: `For ${v('a')}${X} + ${v('b')}${Y} = ${v('c')}, the slope is −${v('a')}/${v('b')}.<br>${eqs.map(([a, b], i) => `${txt[i]}: ${fr(-a, b)}`).join('; ')}.<br>The greatest is <b>${right}</b>.` }); },
      ],
      'Parallel & perpendicular lines': [
        (t) => { const a = t.nonzero(-5, 5); const b = t.int(2, 5); const m = -a / b; const k = t.nonzero(-6, 9); if (gcd(a, b) !== 1) return null; const right = `${Y} = ${fco(-a, b)}${X}${sgn(k)}`;
          const c = mc(t, right, [`${Y} = ${fco(b, a)}${X}${sgn(k)}`, `${Y} = ${fco(a, b)}${X}${sgn(k)}`, `${Y} = ${fco(-b, a)}${X}${sgn(k)}`]);
          if (!m) return null;
          return Q(L2, 'Parallel & perpendicular lines', 'Hard', { prompt: `Line ${v('ℓ')} has equation ${poly([a, 'x'], [b, 'y'])} = ${t.int(1, 20)}. Line ${v('m')} is parallel to line ${v('ℓ')} and passes through (0, ${num(k)}). Which equation defines line ${v('m')}?`, ...c,
            explanation: `Solve line ${v('ℓ')} for ${Y} to get its slope: ${fr(-a, b)}.<br>Parallel lines share a slope, and line ${v('m')} has ${Y}-intercept ${num(k)}.<br><b>${right}</b>.` }); },
        (t) => { const a = t.int(1, 5); const b = t.int(2, 6); const s = t.int(2, 4); if (gcd(a, b) !== 1) return null;
          return Q(L2, 'Parallel & perpendicular lines', 'Hard', { how: DS.graph([`${a * s}x+${b * s}y=2`, `${a}x+ky=7`, 'k=1'], `Drag the k slider until the two lines are <b>parallel</b>. That happens at <b>k = ${b}</b>.`), prompt: `In the ${X}${Y}-plane, the lines ${a}${X} + ${v('k')}${Y} = 7 and ${a * s}${X} + ${b * s}${Y} = 2 are parallel, where ${v('k')} is a constant. What is the value of ${v('k')}?`, ...spr(b),
            explanation: `Parallel lines have equal slopes: −${a}/${v('k')} = −${a * s}/${b * s} = −${a}/${b}.<br>So ${v('k')} = <b>${b}</b>. (The second line's coefficients are ${s} times ${a} and ${b}.)` }); },
        (t) => { let p; let q; do { p = t.int(1, 5); q = t.int(2, 6); } while (gcd(p, q) !== 1 || p === q); const right = `${Y} = ${fco(-q, p)}${X} + ${t.int(1, 9)}`;
          const c = mc(t, right, [`${Y} = ${fco(q, p)}${X} − 2`, `${Y} = ${fco(-p, q)}${X} + 4`, `${Y} = ${fco(p, q)}${X} − 1`]);
          return Q(L2, 'Parallel & perpendicular lines', 'Medium', { prompt: `Which equation defines a line perpendicular to the line ${Y} = ${fco(p, q)}${X} − 3?`, ...c,
            explanation: `Perpendicular slopes are <b>negative reciprocals</b>: flip ${fr(p, q)} and change the sign to get ${fr(-q, p)}.<br>So the answer is <b>${right}</b>.` }); },
        (t) => { const m = t.nonzero(-4, 5); const x1 = t.int(-4, 3); const y1 = t.int(-5, 6); const dx = t.int(1, 4);
          return Q(L2, 'Parallel & perpendicular lines', 'Easy', { how: REG([x1, x1 + dx], [y1, y1 + m * dx], `Desmos shows <b>m = ${m}</b>. Parallel lines share that slope.`, ['m']), prompt: `Line ${v('p')} passes through (${num(x1)}, ${num(y1)}) and (${num(x1 + dx)}, ${num(y1 + m * dx)}). Line ${v('q')} is parallel to line ${v('p')}. What is the slope of line ${v('q')}?`, ...spr(m),
            explanation: `Slope of ${v('p')}: (${num(y1 + m * dx)} − ${par(y1)})/(${num(x1 + dx)} − ${par(x1)}) = ${num(m * dx)}/${dx} = ${num(m)}.<br>Parallel lines have equal slopes: <b>${num(m)}</b>.` }); },
      ],
    },
    [SY]: {
      'Solving systems': [
        (t) => { const m = t.nonzero(-4, 5); const b = t.nonzero(-6, 6); const x = t.int(-3, 6); const a = t.int(1, 5); const c = a * x + (m * x + b);
          return Q(SY, 'Solving systems', 'Easy', { how: DS.graph([`y=${LL(m, b)}`, `${a}x+y=${c}`], `${XS(x, m * x + b)} So x = <b>${x}</b>.`), prompt: `<span class="math-block">${Y} = ${lin(m, b)}<br>${a === 1 ? '' : a}${X} + ${Y} = ${num(c)}</span>The solution to the system of equations above is (${X}, ${Y}). What is the value of ${X}?`, ...spr(x),
            explanation: `Substitute the first equation into the second: ${a === 1 ? '' : a}${X} + ${lin(m, b)} = ${num(c)}.<br>${num(a + m)}${X} = ${num(c - b)}, so ${X} = <b>${num(x)}</b>.` }); },
        (t) => { const x = t.int(-3, 8); const y = t.int(-3, 8); const a = t.int(2, 6); let b; do { b = t.int(1, 6); } while (b === a);
          return Q(SY, 'Solving systems', 'Medium', { how: DS.graph([`${a}x+${b}y=${a * x + b * y}`, `${b}x+${a}y=${b * x + a * y}`], `${XS(x, y)} Then x + y = ${x} + ${y > 0 ? y : `(${y})`} = <b>${x + y}</b>.`), prompt: `<span class="math-block">${a}${X} + ${b}${Y} = ${num(a * x + b * y)}<br>${b}${X} + ${a}${Y} = ${num(b * x + a * y)}</span>If (${X}, ${Y}) is the solution to the system above, what is the value of ${X} + ${Y}?`, ...spr(x + y),
            explanation: `Add the two equations: ${a + b}${X} + ${a + b}${Y} = ${num((a + b) * (x + y))}.<br>Divide by ${a + b}: ${X} + ${Y} = <b>${num(x + y)}</b>. You never need ${X} and ${Y} separately.` }); },
        (t) => { const x = 2 * t.int(-3, 6); const y = t.int(-4, 6); const k = t.int(1, 3);
          return Q(SY, 'Solving systems', 'Medium', { how: DS.graph([`\\frac{x}{2}+y=${x / 2 + y}`, `x-${k}y=${x - k * y}`], `${XS(x, y)} So y = <b>${y}</b>.`), prompt: `<span class="math-block">${X}/2 + ${Y} = ${num(x / 2 + y)}<br>${X} − ${k === 1 ? '' : k}${Y} = ${num(x - k * y)}</span>What is the value of ${Y} in the solution to the system of equations above?`, ...spr(y),
            explanation: `Multiply the first equation by 2: ${X} + 2${Y} = ${num(x + 2 * y)}.<br>Subtract the second equation: ${2 + k}${Y} = ${num(x + 2 * y - (x - k * y))}.<br>${Y} = <b>${num(y)}</b>.` }); },
        (t) => { let m1; let m2; do { m1 = t.nonzero(-4, 5); m2 = t.nonzero(-4, 5); } while (m1 === m2); const x = t.int(-4, 5); const b1 = t.int(-8, 8); const yv = m1 * x + b1; const b2 = yv - m2 * x;
          return Q(SY, 'Solving systems', 'Easy', { how: DS.graph([`y=${LL(m1, b1)}`, `y=${LL(m2, b2)}`], `${XS(x, yv)} So y = <b>${yv}</b>.`), prompt: `<span class="math-block">${eqLine(m1, b1)}<br>${eqLine(m2, b2)}</span>The graphs of the equations above intersect at the point (${X}, ${Y}). What is the value of ${Y}?`, ...spr(yv),
            explanation: `Set the right sides equal: ${lin(m1, b1)} = ${lin(m2, b2)}.<br>${m1 - m2 === 1 ? `${X} = ${num(x)}` : `${num(m1 - m2)}${X} = ${num(b2 - b1)}, so ${X} = ${num(x)}`}.<br>Then ${Y} = ${num(m1)}(${num(x)})${sgn(b1)} = <b>${num(yv)}</b>.` }); },
        (t) => { const s = t.int(5, 14); const d = t.int(1, s - 1);
          return Q(SY, 'Solving systems', 'Hard', { how: ({ steps: [`Type ${dk(`x+y=${s}`)} and ${dk(`x-${'y'}=${d}`)}, each on its own line.`, XS((s + d) / 2, (s - d) / 2), `Type ${dk(`${(s + d) / 2}^2-${(s - d) / 2}^2`)}. Desmos shows <b>${s * d}</b>.`], exprs: [`x+y=${s}`, `x-y=${d}`, `${(s + d) / 2}^2-${(s - d) / 2}^2`], check: [2, s * d] }), prompt: `If ${X} + ${Y} = ${s} and ${X} − ${Y} = ${d}, what is the value of ${X}<sup>2</sup> − ${Y}<sup>2</sup>?`, ...spr(s * d),
            explanation: `Factor: ${X}<sup>2</sup> − ${Y}<sup>2</sup> = (${X} + ${Y})(${X} − ${Y}).<br>= ${s} × ${d} = <b>${s * d}</b>.` }); },
        (t) => { const x = t.int(-4, 6); const y = t.int(-4, 6); const a = t.int(1, 4); const b = t.nonzero(-3, 3); const c2 = t.nonzero(-3, 4); const d = t.int(1, 4); if (a * d - b * c2 === 0) return null;
          const right = `(${num(x)}, ${num(y)})`; const c = mc(t, right, [`(${num(y)}, ${num(x)})`, `(${num(x)}, ${num(-y)})`, `(${num(-x)}, ${num(y)})`]);
          return Q(SY, 'Solving systems', 'Easy', { how: DS.graph([`${lpoly([a, 'x'], [b, 'y'])}=${a * x + b * y}`, `${lpoly([c2, 'x'], [d, 'y'])}=${c2 * x + d * y}`], `${XS(x, y)} That is the answer.`), prompt: `<span class="math-block">${poly([a, 'x'], [b, 'y'])} = ${num(a * x + b * y)}<br>${poly([c2, 'x'], [d, 'y'])} = ${num(c2 * x + d * y)}</span>Which ordered pair (${X}, ${Y}) satisfies the system of equations above?`, ...c,
            explanation: `Test each pair in <b>both</b> equations. (${num(x)}, ${num(y)}): ${num(a * x + b * y)} ✓ and ${num(c2 * x + d * y)} ✓.<br>So the answer is <b>${right}</b>. Graphing both lines in Desmos and clicking the intersection works too.` }); },
      ],
      'Systems in context': [
        (t) => { const n = t.int(18, 40); const d = t.int(4, n - 4); const q = n - d; const cents = 5 * d + 10 * q;
          return Q(SY, 'Systems in context', 'Medium', { how: DS.graph([`x+y=${n}`, `5x+10y=${cents}`], `Let x be nickels and y be dimes (the second line counts cents). ${XS(d, q)} So there are <b>${d}</b> nickels.`, { bounds: { left: -2, right: n + 4, bottom: -2, top: n + 4 } }), prompt: `A collection of ${n} coins consists of only nickels and dimes. The total value of the coins is ${usd(cents / 100)}. How many nickels are in the collection?`, ...spr(d),
            explanation: `Let ${v('n')} = nickels and ${v('d')} = dimes: ${v('n')} + ${v('d')} = ${n} and 5${v('n')} + 10${v('d')} = ${cents} (in cents).<br>Substitute ${v('d')} = ${n} − ${v('n')}: 5${v('n')} + ${10 * n} − 10${v('n')} = ${cents}.<br>−5${v('n')} = ${num(cents - 10 * n)}, so ${v('n')} = <b>${d}</b>.` }); },
        (t) => { const T = t.int(60, 150); const c = t.int(20, 60); if (3 * T + 4 * c === 2 * T + 5 * c) return null;
          return Q(SY, 'Systems in context', 'Medium', { how: DS.graph([`3x+4y=${3 * T + 4 * c}`, `2x+5y=${2 * T + 5 * c}`], `Let x be the table price and y the chair price. ${XS(T, c)} A table costs <b>${T}</b>.`, { bounds: { left: 0, right: T * 1.5, bottom: 0, top: c * 3 } }), prompt: `A school bought 3 tables and 4 chairs for ${money(3 * T + 4 * c)}. Later, at the same prices, it bought 2 tables and 5 chairs for ${money(2 * T + 5 * c)}. What is the price, in dollars, of one table?`, ...spr(T),
            explanation: `3${v('t')} + 4${v('c')} = ${3 * T + 4 * c} and 2${v('t')} + 5${v('c')} = ${2 * T + 5 * c}.<br>Multiply the first by 2 and the second by 3, then subtract: 8${v('c')} − 15${v('c')} = ${2 * (3 * T + 4 * c)} − ${3 * (2 * T + 5 * c)}, so ${v('c')} = ${c}.<br>3${v('t')} = ${3 * T + 4 * c} − ${4 * c}, so ${v('t')} = <b>${T}</b>.` }); },
        (t) => { const total = t.pick([10, 20, 40]); const [pa, pb, target] = t.pick([[10, 30, 25], [20, 50, 35], [10, 40, 25], [15, 35, 30]]); const b = (total * (target - pa)) / (pb - pa); if (!Number.isInteger(b)) return null;
          return Q(SY, 'Systems in context', 'Hard', { how: DS.graph([`x+y=${total}`, `${pa / 100}x+${pb / 100}y=${(total * target) / 100}`], `Let x be liters of the ${pa}% solution and y liters of the ${pb}%. ${XS(total - b, b)} So y = <b>${b}</b>.`, { bounds: { left: -2, right: total + 4, bottom: -2, top: total + 4 } }), prompt: `A chemist mixes a ${pa}% salt solution with a ${pb}% salt solution to make ${total} liters of a ${target}% salt solution. How many liters of the ${pb}% solution does the chemist use?`, ...spr(b),
            explanation: `Let ${v('a')} and ${v('b')} be the liters of each: ${v('a')} + ${v('b')} = ${total}.<br>Salt: ${pa / 100}${v('a')} + ${pb / 100}${v('b')} = ${(total * target) / 100}.<br>Substitute ${v('a')} = ${total} − ${v('b')}: ${(total * pa) / 100} + ${(pb - pa) / 100}${v('b')} = ${(total * target) / 100}, so ${v('b')} = <b>${b}</b>.` }); },
        (t) => { const w = t.int(5, 20); const e = t.int(2, 10); const l = w + e; const P = 2 * (l + w);
          const right = `<span class="math-block">${v('l')} = ${v('w')} + ${e}<br>2${v('l')} + 2${v('w')} = ${P}</span>`;
          const c = mc(t, right, [`<span class="math-block">${v('w')} = ${v('l')} + ${e}<br>2${v('l')} + 2${v('w')} = ${P}</span>`, `<span class="math-block">${v('l')} = ${v('w')} + ${e}<br>${v('l')} + ${v('w')} = ${P}</span>`, `<span class="math-block">${v('l')} = ${e}${v('w')}<br>2${v('l')} + 2${v('w')} = ${P}</span>`]);
          return Q(SY, 'Systems in context', 'Easy', { prompt: `A rectangular garden's length ${v('l')} is ${e} feet longer than its width ${v('w')}, and its perimeter is ${P} feet. Which system of equations represents this situation?`, ...c,
            explanation: `"Length is ${e} longer than width" means ${v('l')} = ${v('w')} + ${e}.<br>Perimeter adds all four sides: 2${v('l')} + 2${v('w')} = ${P}.` }); },
      ],
      'Number of solutions': [
        (t) => { const a = t.int(1, 4); const b = t.nonzero(-4, 4); const s = t.int(2, 3); const cc = t.int(1, 9);
          const one = `<span class="math-block">${poly([a, 'x'], [b, 'y'])} = ${cc}<br>${poly([a * s, 'x'], [b * s + 1, 'y'])} = ${cc * s}</span>`;
          const c = mc(t, one, [`<span class="math-block">${poly([a, 'x'], [b, 'y'])} = ${cc}<br>${poly([a * s, 'x'], [b * s, 'y'])} = ${cc * s}</span>`, `<span class="math-block">${poly([a, 'x'], [b, 'y'])} = ${cc}<br>${poly([a * s, 'x'], [b * s, 'y'])} = ${cc * s + 1}</span>`, `<span class="math-block">${poly([a, 'x'], [b, 'y'])} = ${cc}<br>${poly([-a, 'x'], [-b, 'y'])} = ${cc + 2}</span>`]);
          return Q(SY, 'Number of solutions', 'Medium', { prompt: 'Which system of equations has exactly one solution?', ...c,
            explanation: `A system has exactly one solution when the lines have <b>different slopes</b>.<br>In three choices the second equation's ${X} and ${Y} coefficients are a multiple of the first's (same slope): those are parallel (no solution) or the same line (infinitely many).<br>Only the correct system breaks that pattern.` }); },
        (t) => { const a = t.int(1, 4) * 2; const b = t.int(1, 4) * 2; const c = t.nonzero(-6, 6) * 2; if (gcd(a, b) !== 2) return null;
          return Q(SY, 'Number of solutions', 'Hard', { how: DS.graph([`${a}x-${b}y=${c}`, `y=\\frac{${a}}{${b}}x+k`, 'k=0'], `Drag the k slider until the second line lands exactly on the first. That happens at <b>k = ${-c / b}</b>.`), prompt: `<span class="math-block">${a}${X} − ${b}${Y} = ${num(c)}<br>${Y} = (${fr(a, b)})${X} + ${v('k')}</span>In the system above, ${v('k')} is a constant. If the system has infinitely many solutions, what is the value of ${v('k')}?`, ...spr(-c / b),
            explanation: `Solve the first equation for ${Y}: −${b}${Y} = −${a}${X} + ${num(c)}, so ${Y} = (${fr(a, b)})${X}${sgn(-c / b)}.<br>Infinitely many solutions means the equations describe the same line, so ${v('k')} = <b>${num(-c / b)}</b>.` }); },
        (t) => { const a = t.int(1, 6); const b = t.int(1, 6); const s = t.int(2, 4); const cc = t.int(1, 9);
          return Q(SY, 'Number of solutions', 'Medium', { how: DS.graph([`${a * s}x+${b * s}y=${cc * s}`, `ax+${b}y=${cc}`, 'a=1'], `Drag the a slider until the second line lands exactly on the first (infinitely many solutions). That happens at <b>a = ${a}</b>.`), prompt: `<span class="math-block">${v('a')}${X} + ${b}${Y} = ${cc}<br>${a * s}${X} + ${b * s}${Y} = ${cc * s}</span>In the system above, ${v('a')} is a constant. For what value of ${v('a')} does the system have infinitely many solutions?`, ...spr(a),
            explanation: `The second equation is ${s} times (${a}${X} + ${b}${Y} = ${cc}).<br>For the same line, the first equation must match that: ${v('a')} = <b>${a}</b>.` }); },
        (t) => { const a = t.int(1, 6); const b = t.int(1, 6); const c1 = t.int(1, 9);
          return Q(SY, 'Number of solutions', 'Hard', { how: DS.graph([`${a}x-${b}y=${c1 + 3}`, `kx+${2 * b}y=${c1}`, 'k=1'], `Drag the k slider until the lines are <b>parallel</b> (they never meet). That happens at <b>k = ${-2 * a}</b>.`), prompt: `<span class="math-block">${v('k')}${X} + ${2 * b}${Y} = ${c1}<br>${a}${X} − ${b}${Y} = ${c1 + 3}</span>In the system above, ${v('k')} is a constant. If the system has no solution, what is the value of ${v('k')}?`, ...spr(-2 * a),
            explanation: `No solution means equal slopes (and different intercepts).<br>Slope of the second line: ${fr(a, b)}. Slope of the first: −${v('k')}/${2 * b}.<br>−${v('k')}/${2 * b} = ${fr(a, b)}, so ${v('k')} = <b>${num(-2 * a)}</b>.` }); },
      ],
    },
    [IN]: {
      'Solving inequalities': [
        (t) => { const a = t.int(2, 6); const b = t.int(-9, 15); const x0 = t.nonzero(-7, 7); const c = -a * x0 + b; const right = `${X} ≤ ${num(x0)}`;
          const ch = mc(t, right, [`${X} ≥ ${num(x0)}`, `${X} ≤ ${num(-x0)}`, `${X} ≥ ${num(-x0)}`]);
          return Q(IN, 'Solving inequalities', 'Medium', { how: DS.graph([`y=-${a}x${sl(b)}`, `y=${c}`], `${XS(x0, c)} The first line slopes <b>down</b>, so it is at or above y = ${c} to the <b>left</b> of that point: x ≤ ${x0}.`), prompt: `Which inequality is equivalent to −${a}${X}${sgn(b)} ≥ ${num(c)}?`, ...ch,
            explanation: `${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)}: −${a}${X} ≥ ${num(c - b)}.<br>Divide by −${a} and <b>flip the sign</b>: ${X} ≤ ${num(x0)}.` }); },
        (t) => { const a = t.int(2, 5); const b = t.int(-6, 6); const lo = t.int(-4, 0); const hi = t.int(2, 7);
          return Q(IN, 'Solving inequalities', 'Medium', { how: DS.solve(LL(a, b, 'a'), `${a * hi + b}`, hi, { note: `That is where the middle expression reaches its upper limit. The ≤ includes it, so the greatest integer is <b>${hi}</b>.` }), prompt: `What is the greatest integer ${X} that satisfies ${num(a * lo + b)} &lt; ${a}${X}${sgn(b)} ≤ ${num(a * hi + b)}?`, ...spr(hi),
            explanation: `${b >= 0 ? `Subtract ${b} from` : `Add ${-b} to`} all three parts, then divide by ${a}: ${num(lo)} &lt; ${X} ≤ ${num(hi)}.<br>The greatest integer allowed is <b>${num(hi)}</b> (the ≤ includes it).` }); },
        (t) => { let a; let c; do { a = t.int(3, 8); c = t.int(1, 6); } while (a <= c); const x0 = t.int(-5, 8); const b = t.int(-12, 12); const d = (a - c) * x0 + b;
          return Q(IN, 'Solving inequalities', 'Medium', { how: DS.solve(LL(a, b, 'a'), LL(c, d, 'a'), x0, { note: `That is where the sides are equal. The inequality is strict (>), so the least integer that works is <b>${x0 + 1}</b>.` }), prompt: `What is the least integer value of ${X} that satisfies ${lin(a, b)} > ${lin(c, d)}?`, ...spr(x0 + 1),
            explanation: `Collect terms: ${num(a - c)}${X} > ${num(d - b)}, so ${X} > ${num(x0)}.<br>${num(x0)} itself doesn't work (the inequality is strict), so the least integer is <b>${num(x0 + 1)}</b>.` }); },
        (t) => { const d = t.pick([3, 4, 5, 6]); const b = t.int(1, 8); const c = t.int(2, 9); const lim = d * (c + b);
          return Q(IN, 'Solving inequalities', 'Easy', { how: DS.solve(`\\frac{a}{${d}}-${b}`, `${c}`, lim, { note: `x must be less than ${lim}, so the greatest integer is <b>${lim - 1}</b>.` }), prompt: `What is the greatest integer that satisfies the inequality ${X}/${d} − ${b} &lt; ${c}?`, ...spr(lim - 1),
            explanation: `Add ${b}: ${X}/${d} &lt; ${b + c}.<br>Multiply by ${d}: ${X} &lt; ${lim}.<br>The greatest integer less than ${lim} is <b>${lim - 1}</b>.` }); },
      ],
      'Inequalities in context': [
        (t) => { const need = t.int(25, 40) * 10; const have = t.int(10, need / 10 - 5) * 10; const per = t.pick([15, 20, 25, 30]); const n = Math.ceil((need - have) / per); if ((need - have) % per === 0) return null;
          return Q(IN, 'Inequalities in context', 'Medium', { how: DS.solve(`${have}+${per}p`, `${need}`, (need - have) / per, { p: 'p', note: `Projects come in whole numbers, so round up to <b>${n}</b>.` }), prompt: `To earn a badge, a student needs at least ${need} points. The student has ${have} points and earns ${per} points for each extra project. What is the minimum number of extra projects the student must complete?`, ...spr(n),
            explanation: `${have} + ${per}${v('p')} ≥ ${need}, so ${v('p')} ≥ ${need - have}/${per} ≈ ${dec((need - have) / per)}.<br>Projects come in whole numbers, so round <b>up</b> to <b>${n}</b>.` }); },
        (t) => { const cap = t.pick([1800, 2000, 2400, 3000]); const n1 = t.int(8, 15); const w1 = t.pick([60, 75, 80, 90]); const w2 = t.pick([35, 40, 45, 50]); const max = Math.floor((cap - n1 * w1) / w2); if (max < 3) return null;
          return Q(IN, 'Inequalities in context', 'Medium', { how: DS.solve(`${n1}\\cdot${w1}+${w2}b`, `${cap}`, (cap - n1 * w1) / w2, { p: 'b', note: `Only whole boxes count, so round down to <b>${max}</b>.` }), prompt: `A truck can carry at most ${h.grp(cap)} pounds of cargo. It is already loaded with ${n1} crates that weigh ${w1} pounds each. What is the greatest number of ${w2}-pound boxes that can be added?`, ...spr(max),
            explanation: `${n1} × ${w1} + ${w2}${v('b')} ≤ ${cap}, so ${w2}${v('b')} ≤ ${cap - n1 * w1}.<br>${v('b')} ≤ ${dec((cap - n1 * w1) / w2)}, so the greatest whole number is <b>${max}</b>.` }); },
        (t) => { const base = t.pick([20, 25, 30]); const r = t.pick([0.05, 0.1, 0.2]); const max = t.pick([40, 45, 50]); const n = Math.floor(Math.round(((max - base) / r) * 1000) / 1000);
          return Q(IN, 'Inequalities in context', 'Medium', { how: DS.solve(`${base}+${r}m`, `${max}`, n, { p: 'm' }), prompt: `A messaging plan costs ${money(base)} per month plus ${dec(r * 100)} cents per text message. Ana wants her monthly bill to be at most ${money(max)}. What is the maximum number of text messages she can send in a month?`, ...spr(n),
            explanation: `${base} + ${dec(r)}${v('m')} ≤ ${max}, so ${dec(r)}${v('m')} ≤ ${max - base}.<br>${v('m')} ≤ ${n}, so the maximum is <b>${n}</b>.` }); },
        (t) => { const r1 = t.int(12, 20); const r2 = t.int(8, 11); const h1 = t.int(4, 12); const goal = t.int(25, 45) * 10; const need = Math.ceil((goal - r1 * h1) / r2); if (need < 1 || (goal - r1 * h1) % r2 === 0) return null;
          return Q(IN, 'Inequalities in context', 'Hard', { how: DS.solve(`${r1}\\cdot${h1}+${r2}g`, `${goal}`, (goal - r1 * h1) / r2, { p: 'g', note: `He needs at least that much, so round up to <b>${need}</b> hours.` }), prompt: `Lucas earns ${money(r1)} per hour tutoring and ${money(r2)} per hour at a grocery store. He wants to earn at least ${money(goal)} this month and will tutor for ${h1} hours. What is the least number of whole hours he must work at the grocery store?`, ...spr(need),
            explanation: `${r1}(${h1}) + ${r2}${v('g')} ≥ ${goal}, so ${r2}${v('g')} ≥ ${goal - r1 * h1}.<br>${v('g')} ≥ ${dec((goal - r1 * h1) / r2)}; round <b>up</b> to <b>${need}</b> hours.` }); },
      ],
      'Two-variable inequalities': [
        (t) => { const m = t.nonzero(-3, 3); const b = t.int(-4, 6); const x0 = t.int(-3, 4); const lim = m * x0 + b; const right = num(lim - t.int(1, 4));
          const c = mc(t, right, [num(lim), num(lim + 1), num(lim + t.int(2, 5))]);
          return Q(IN, 'Two-variable inequalities', 'Medium', { how: DS.graph([`y<${LL(m, b)}`, `x=${x0}`], `The shaded region is the solution set. Follow the vertical line x = ${x0}: it leaves the shading at y = ${lim}, so k must be less than ${lim}. Only <b>${right}</b> is.`), prompt: `For which value of ${v('k')} is the point (${num(x0)}, ${v('k')}) a solution to the inequality ${Y} &lt; ${lin(m, b)}?`, ...c,
            explanation: `At ${X} = ${num(x0)}, the right side is ${num(m)}(${num(x0)})${sgn(b)} = ${num(lim)}.<br>The point works only if ${v('k')} &lt; ${num(lim)} (strictly less). Only <b>${right}</b> is.` }); },
        (t) => { const s = t.int(12, 25); const hat = t.int(6, 12); const budget = t.int(15, 30) * 10; const opts = [[2, 3], [4, 5], [6, 4], [8, 7], [10, 9], [3, 12]].map(([a, b]) => [a, b, s * a + hat * b]); const ok = opts.filter((o) => o[2] <= budget); const bad = opts.filter((o) => o[2] > budget); if (!ok.length || bad.length < 3) return null;
          const best = ok.reduce((m, o) => (o[2] > m[2] ? o : m)); const fmt = (o) => `${o[0]} shirts and ${o[1]} hats`;
          const c = mc(t, fmt(best), t.shuffle(bad).slice(0, 3).map(fmt));
          return Q(IN, 'Two-variable inequalities', 'Medium', { how: DS.graph([`${s}x+${hat}y\\le${budget}`, `(${best[0]},${best[1]})`], `Let x be shirts and y be hats. The point (${best[0]}, ${best[1]}) sits inside the shaded region, so that purchase fits the budget. Plot the other choices to see they fall outside.`, { bounds: { left: -1, right: budget / s + 2, bottom: -1, top: budget / hat + 2 } }), prompt: `A club can spend at most ${money(budget)} on shirts that cost ${money(s)} each and hats that cost ${money(hat)} each. Which purchase can the club make?`, ...c,
            explanation: `Check ${s}${v('s')} + ${hat}${v('h')} ≤ ${budget} for each choice.<br>${fmt(best)}: ${s}(${best[0]}) + ${hat}(${best[1]}) = ${best[2]} ≤ ${budget} ✓. Each other choice costs more than ${money(budget)}.` }); },
        (t) => { const T = t.int(15, 25); const P = t.int(50, 90); const okP = []; const badP = [];
          for (let i = 0; i < 40; i++) { const x = t.int(0, T); const y = t.int(0, T); const fine = x + y <= T && 4 * x + 2 * y >= P; (fine ? okP : badP).push([x, y]); }
          if (!okP.length || badP.length < 3) return null; const g = okP[0]; const fmt = ([x, y]) => `(${x}, ${y})`; const bads = [...new Set(badP.map(fmt))].slice(0, 3); if (bads.length < 3) return null;
          const c = mc(t, fmt(g), bads);
          return Q(IN, 'Two-variable inequalities', 'Hard', { how: DS.graph([`x+y\\le${T}`, `4x+2y\\ge${P}`, `(${g[0]},${g[1]})`], `Both regions shade. The point (${g[0]}, ${g[1]}) sits where the shadings overlap, so it satisfies both.`, { bounds: { left: -1, right: T + 3, bottom: -1, top: T + 3 } }), prompt: `<span class="math-block">${X} + ${Y} ≤ ${T}<br>4${X} + 2${Y} ≥ ${P}</span>A volunteer can work at most ${T} hours in a week, ${X} hours sorting donations and ${Y} hours making deliveries, and must earn at least ${P} service points. The system above models these conditions. Which ordered pair (${X}, ${Y}) satisfies both conditions?`, ...c,
            explanation: `Check both inequalities. ${fmt(g)}: ${g[0]} + ${g[1]} = ${g[0] + g[1]} ≤ ${T} ✓ and 4(${g[0]}) + 2(${g[1]}) = ${4 * g[0] + 2 * g[1]} ≥ ${P} ✓.<br>Every other pair fails at least one condition.` }); },
      ],
    },
  };
  function cap1(s) { return s[0].toUpperCase() + s.slice(1); }
});
