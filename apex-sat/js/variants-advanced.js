// Advanced Math variations (one distinct problem each; see js/variants-algebra.js).
APEX_GEN.variants('advanced', (h) => {
  const { Q, num, par, v, poly, mc, mcNum, spr, sgn, gcd, fracHtml } = h;
  const X = v('x'); const Y = v('y'); const F = v('f'); const G = v('g');
  const EE = 'Equivalent expressions'; const NE = 'Nonlinear equations & systems'; const NF = 'Nonlinear functions';
  const s2 = (b) => `${b}<sup>2</sup>`; const x2 = s2(X); const sup = (b, e) => `${b}<sup>${e}</sup>`;
  const co = (n) => (n === 1 ? '' : n === -1 ? '−' : num(n));
  const quadx = (a, b, c) => poly([a, x2], [b, 'x'], [c, '']); // ax² + bx + c
  const lt = '&lt;';
  const sh = (hh) => (hh > 0 ? `${X} − ${hh}` : hh < 0 ? `${X} + ${-hh}` : X);
  // Desmos walkthrough helpers (LaTeX uses plain - signs, never num()).
  const { DS, dtable, dk, lpoly } = h;
  const sl = (n) => (n < 0 ? `${n}` : `+${n}`);
  const lq = (a, b, c) => lpoly([a, 'x^2'], [b, 'x'], [c, '']);
  const XS = (x, y) => `Click where the graphs cross. Desmos labels the point <b>(${x}, ${y})</b>.`;
  const r3 = (n) => Math.round(n * 1000) / 1000;

  return {
    [EE]: {
      'Expanding polynomials': [
        (t) => { const a = t.int(2, 5); const b = t.nonzero(-7, 7); const right = quadx(a * a, 2 * a * b, b * b);
          const c = mc(t, right, [quadx(a * a, 0, b * b), quadx(a, 2 * a * b, b * b), quadx(a * a, a * b, b * b)]);
          return Q(EE, 'Expanding polynomials', 'Medium', { how: DS.match(`(${a}x${sl(b)})^2`, [lq(a * a, 2 * a * b, b * b), lq(a * a, 0, b * b), lq(a, 2 * a * b, b * b), lq(a * a, a * b, b * b)], lq(a * a, 2 * a * b, b * b)), prompt: `Which expression is equivalent to (${a}${X}${sgn(b)})<sup>2</sup>?`, ...c,
            explanation: `Square a binomial with (${v('p')} + ${v('q')})<sup>2</sup> = ${s2(v('p'))} + 2${v('p')}${v('q')} + ${s2(v('q'))}.<br>(${a}${X})<sup>2</sup> = ${a * a}${x2}, 2(${a}${X})(${num(b)}) = ${num(2 * a * b)}${X}, (${num(b)})<sup>2</sup> = ${b * b}.<br>So the answer is <b>${right}</b>. Forgetting the middle term gives ${quadx(a * a, 0, b * b)}.` }); },
        (t) => { const [a1, b1, c1, a2, b2, c2] = [t.int(1, 4), t.nonzero(-6, 6), t.nonzero(-9, 9), t.int(1, 5), t.nonzero(-6, 6), t.nonzero(-9, 9)]; if (a1 === a2) return null; const right = quadx(a1 - a2, b1 - b2, c1 - c2);
          const c = mc(t, right, [quadx(a1 - a2, b1 + b2, c1 + c2), quadx(a1 + a2, b1 - b2, c1 - c2), quadx(a1 - a2, b1 - b2, c1 + c2)]);
          return Q(EE, 'Expanding polynomials', 'Easy', { how: DS.match(`(${lq(a1, b1, c1)})-(${lq(a2, b2, c2)})`, [lq(a1 - a2, b1 - b2, c1 - c2), lq(a1 - a2, b1 + b2, c1 + c2), lq(a1 + a2, b1 - b2, c1 - c2), lq(a1 - a2, b1 - b2, c1 + c2)], lq(a1 - a2, b1 - b2, c1 - c2)), prompt: `Which expression is equivalent to (${quadx(a1, b1, c1)}) − (${quadx(a2, b2, c2)})?`, ...c,
            explanation: `Distribute the minus sign to <b>every</b> term in the second polynomial: ${quadx(-a2, -b2, -c2)}.<br>Combine like terms: <b>${right}</b>.` }); },
        (t) => { const a = t.int(2, 5); const b = t.nonzero(-6, 6); const c = t.int(2, 6); const d = t.nonzero(-5, 5);
          return Q(EE, 'Expanding polynomials', 'Medium', { how: (() => { const fv = (x) => a * x * (x + b) + c * (x + d); return { steps: [`Click <b>+</b> → <b>table</b>. Put x₁ = 0, 1, 2 and, for y₁, the expression's values there: ${fv(0)}, ${fv(1)}, ${fv(2)} (or type ${dk(`f(x)=${a}x(x${sl(b)})+${c}(x${sl(d)})`)} and read f(0), f(1), f(2)).`, `Type ${dk('y1~px1^2+qx1+r')} to fit the quadratic.`, `Desmos shows <b>q = ${a * b + c}</b>.`], exprs: [`f(x)=${a}x(x${sl(b)})+${c}(x${sl(d)})`, dtable([0, 1, 2], [fv(0), fv(1), fv(2)]), 'y_1\\sim px_1^2+qx_1+r', 'q'], check: [3, a * b + c] }; })(), prompt: `The expression ${a}${X}(${X}${sgn(b)}) + ${c}(${X}${sgn(d)}) can be written as ${v('p')}${x2} + ${v('q')}${X} + ${v('r')}, where ${v('p')}, ${v('q')}, and ${v('r')} are constants. What is the value of ${v('q')}?`, ...spr(a * b + c),
            explanation: `Distribute: ${a}${x2}${sgn(a * b)}${X} + ${c}${X}${sgn(c * d)}.<br>The ${X} terms combine to ${num(a * b + c)}${X}, so ${v('q')} = <b>${num(a * b + c)}</b>.` }); },
      ],
      Factoring: [
        (t) => { const a = t.int(2, 7); const b = t.int(1, 9); if (gcd(a, b) !== 1) return null; const right = `(${a}${X} − ${b})(${a}${X} + ${b})`;
          const c = mc(t, right, [`(${a}${X} − ${b})<sup>2</sup>`, `(${a * a}${X} − ${b})(${X} + ${b})`, `(${a}${X} + ${b})<sup>2</sup>`]);
          return Q(EE, 'Factoring', 'Easy', { how: DS.match(`${a * a}x^2-${b * b}`, [`(${a}x-${b})(${a}x+${b})`, `(${a}x-${b})^2`, `(${a * a}x-${b})(x+${b})`, `(${a}x+${b})^2`], `(${a}x-${b})(${a}x+${b})`), prompt: `Which expression is equivalent to ${a * a}${x2} − ${b * b}?`, ...c,
            explanation: `This is a difference of squares: (${a}${X})<sup>2</sup> − ${b}<sup>2</sup>.<br>${s2(v('p'))} − ${s2(v('q'))} = (${v('p')} − ${v('q')})(${v('p')} + ${v('q')}), so it is <b>${right}</b>.` }); },
        (t) => { const g = t.int(2, 6); const p = t.int(2, 5); const q = t.nonzero(-7, 7); if (gcd(p, Math.abs(q)) !== 1) return null; const right = `${g}${x2}(${p}${X}${sgn(q)})`;
          const c = mc(t, right, [`${g}${X}(${p}${x2}${sgn(q)})`, `${g * p}${x2}(${X}${sgn(q)})`, `${g}${x2}(${p}${X}${sgn(-q)})`]);
          return Q(EE, 'Factoring', 'Easy', { how: DS.match(`${g * p}x^3${sl(g * q)}x^2`, [`${g}x^2(${p}x${sl(q)})`, `${g}x(${p}x^2${sl(q)})`, `${g * p}x^2(x${sl(q)})`, `${g}x^2(${p}x${sl(-q)})`], `${g}x^2(${p}x${sl(q)})`), prompt: `Which expression is equivalent to ${g * p}${sup(X, 3)}${sgn(g * q)}${x2}?`, ...c,
            explanation: `Both terms share the factor ${g}${x2} (the GCF of ${g * p} and ${Math.abs(g * q)} is ${g}, and the lower power of ${X} is ${x2}).<br>Factor it out: <b>${right}</b>. Check by distributing.` }); },
        (t) => { const r = t.nonzero(-6, 6); const s = t.nonzero(-6, 6); const a = 2; const b = a * s + r; const c = r * s; if (b === 0) return null; const right = `(2${X}${sgn(r)})(${X}${sgn(s)})`;
          const ch = mc(t, right, [`(2${X}${sgn(s)})(${X}${sgn(r)})`, `(2${X}${sgn(-r)})(${X}${sgn(-s)})`, `(${X}${sgn(r)})(${X}${sgn(s)})`]);
          return Q(EE, 'Factoring', 'Medium', { how: DS.match(lq(a, b, c), [`(2x${sl(r)})(x${sl(s)})`, `(2x${sl(s)})(x${sl(r)})`, `(2x${sl(-r)})(x${sl(-s)})`, `(x${sl(r)})(x${sl(s)})`], `(2x${sl(r)})(x${sl(s)})`), prompt: `Which expression is equivalent to ${quadx(a, b, c)}?`, ...ch,
            explanation: `Multiply out each choice and compare with ${quadx(a, b, c)}.<br>${right} = 2${x2}${sgn(2 * s)}${X}${sgn(r)}${X}${sgn(r * s)} = ${quadx(2, b, c)} ✓.<br>The swapped version gives a different middle term, which is the usual trap.` }); },
        (t) => { const k = t.nonzero(-9, 9); const right = `(${X}${sgn(k)})<sup>2</sup>`;
          const c = mc(t, right, [`(${X}${sgn(-k)})<sup>2</sup>`, `(${X}${sgn(k)})(${X}${sgn(-k)})`, `(${X}${sgn(2 * k)})<sup>2</sup>`]);
          return Q(EE, 'Factoring', 'Medium', { how: DS.match(lq(1, 2 * k, k * k), [`(x${sl(k)})^2`, `(x${sl(-k)})^2`, `(x${sl(k)})(x${sl(-k)})`, `(x${sl(2 * k)})^2`], `(x${sl(k)})^2`), prompt: `Which expression is equivalent to ${quadx(1, 2 * k, k * k)}?`, ...c,
            explanation: `${quadx(1, 2 * k, k * k)} is a perfect square: the last term is ${k * k} = ${Math.abs(k)}<sup>2</sup> and the middle term is 2(${num(k)})${X}.<br>So it equals <b>${right}</b>.` }); },
        (t) => { const p = t.int(1, 7); const q = t.int(1, 9); if (p === q) return null;
          return Q(EE, 'Factoring', 'Hard', { how: DS.slider(`y=x^2+kx+${p * q}`, 'k', 0, `A factor of x + ${p} means the parabola crosses the x-axis at x = −${p}. Drag k until it does: that happens at <b>k = ${p + q}</b>.`, { line: `(-${p})^2+k(-${p})+${p * q}\\sim0`, val: p + q }), prompt: `In the expression ${x2} + ${v('k')}${X} + ${p * q}, ${v('k')} is a constant. If ${X} + ${p} is a factor of the expression, what is the value of ${v('k')}?`, ...spr(p + q),
            explanation: `If ${X} + ${p} is a factor, the expression is (${X} + ${p})(${X} + ${v('m')}) with ${p}${v('m')} = ${p * q}, so ${v('m')} = ${q}.<br>Then ${v('k')} = ${p} + ${q} = <b>${p + q}</b>.` }); },
      ],
      'Exponent rules & radicals': [
        (t) => { const a = t.int(2, 5); const b = t.int(2, 4); const c = t.int(2, 6); const right = sup(X, a * b + c);
          const ch = mc(t, right, [sup(X, a + b + c), sup(X, a * b * c), sup(X, a * (b + c))]);
          return Q(EE, 'Exponent rules & radicals', 'Easy', { how: DS.calc([`(2^{${a}})^{${b}}\\cdot2^{${c}}`, `2^{${a * b + c}}`], 2 ** (a * b + c), 'Test with x = 2: compare the original with the choice.'), prompt: `Which expression is equivalent to (${sup(X, a)})<sup>${b}</sup> · ${sup(X, c)}?`, ...ch,
            explanation: `Power to a power multiplies: (${sup(X, a)})<sup>${b}</sup> = ${sup(X, a * b)}.<br>Same base multiplied adds exponents: ${sup(X, a * b)} · ${sup(X, c)} = <b>${right}</b>.` }); },
        (t) => { const [n, out, inn] = t.pick([[50, 5, 2], [72, 6, 2], [48, 4, 3], [75, 5, 3], [98, 7, 2], [45, 3, 5], [27, 3, 3], [80, 4, 5]]); const right = `${out}√${inn}`;
          const c = mc(t, right, [`${inn}√${out}`, `${out * inn}√2`, `${Math.floor(n / 2)}`]);
          return Q(EE, 'Exponent rules & radicals', 'Medium', { how: DS.calc([`\\sqrt{${n}}`, `${out}\\sqrt{${inn}}`], r3(Math.sqrt(n)), 'Compare decimals: the equivalent choice gives the same value.'), prompt: `Which expression is equivalent to √${n}?`, ...c,
            explanation: `Look for the largest perfect-square factor: ${n} = ${out * out} × ${inn}.<br>√${n} = √${out * out} · √${inn} = <b>${right}</b>.` }); },
        (t) => { const n = t.int(2, 5); const right = `1/${sup(X, n)}`;
          const c = mc(t, right, [`−${sup(X, n)}`, `${sup(X, `1/${n}`)}`, `−${n}${X}`]);
          return Q(EE, 'Exponent rules & radicals', 'Easy', { how: DS.calc([`2^{-${n}}`, `\\frac{1}{2^{${n}}}`], r3(2 ** -n), 'Test with x = 2: compare the original with the choice.'), prompt: `For ${X} > 0, which expression is equivalent to ${sup(X, `−${n}`)}?`, ...c,
            explanation: `A negative exponent means a reciprocal, not a negative number: ${sup(X, `−${n}`)} = <b>1/${sup(X, n)}</b>.` }); },
        (t) => { const [b, root, pw] = t.pick([[8, 3, 2], [27, 3, 2], [16, 4, 3], [32, 5, 2], [9, 2, 3], [64, 3, 2], [125, 3, 2], [4, 2, 5]]); const base = Math.round(b ** (1 / root)); const ans = base ** pw;
          return Q(EE, 'Exponent rules & radicals', 'Medium', { how: DS.calc([`${b}^{\\frac{${pw}}{${root}}}`], ans, 'Use parentheses around the fraction exponent.'), prompt: `What is the value of ${b}<sup>${pw}/${root}</sup>?`, ...spr(ans),
            explanation: `The denominator is a root and the numerator is a power: ${b}<sup>${pw}/${root}</sup> = (${root === 2 ? '√' : `<sup>${root}</sup>√`}${b})<sup>${pw}</sup>.<br>${root === 2 ? 'The square root' : `The ${root === 3 ? 'cube' : `${root}th`} root`} of ${b} is ${base}, and ${base}<sup>${pw}</sup> = <b>${ans}</b>.` }); },
        (t) => { const a = t.int(2, 4); const p = t.int(2, 4); const q = t.int(1, 3); const n = t.int(2, 3); const right = `${a ** n}${sup(X, p * n)}${sup(Y, q * n)}`.replace(/<sup>1<\/sup>/g, '');
          const c = mc(t, right, [`${a * n}${sup(X, p * n)}${sup(Y, q * n)}`, `${a ** n}${sup(X, p + n)}${sup(Y, q + n)}`, `${a}${sup(X, p * n)}${sup(Y, q * n)}`]);
          return Q(EE, 'Exponent rules & radicals', 'Medium', { how: DS.calc([`(${a}\\cdot2^{${p}}\\cdot3^{${q}})^{${n}}`, `${a ** n}\\cdot2^{${p * n}}\\cdot3^{${q * n}}`], (a * 2 ** p * 3 ** q) ** n, 'Test with x = 2 and y = 3: compare the original with the choice.'), prompt: `Which expression is equivalent to (${a}${sup(X, p)}${q === 1 ? Y : sup(Y, q)})<sup>${n}</sup>?`, ...c,
            explanation: `Raise <b>each</b> factor to the ${n === 2 ? 'second' : 'third'} power: ${a}<sup>${n}</sup> = ${a ** n}, (${sup(X, p)})<sup>${n}</sup> = ${sup(X, p * n)}, ${q === 1 ? Y : `(${sup(Y, q)})`}<sup>${n}</sup> = ${sup(Y, q * n)}.<br>So it is <b>${right}</b>.` }); },
      ],
      'Rational expressions': [
        (t) => { const a = t.int(1, 9); const right = `${X} + ${a}`;
          const c = mc(t, right, [`${X} − ${a}`, `${X}`, `${x2} + ${a}`]);
          return Q(EE, 'Rational expressions', 'Easy', { how: DS.match(`\\frac{x^2-${a * a}}{x-${a}}`, [`x+${a}`, `x-${a}`, 'x', `x^2+${a}`], `x+${a}`), prompt: `For ${X} ≠ ${a}, which expression is equivalent to (${x2} − ${a * a})/(${X} − ${a})?`, ...c,
            explanation: `Factor the numerator as a difference of squares: (${X} − ${a})(${X} + ${a}).<br>Cancel ${X} − ${a} (allowed because ${X} ≠ ${a}): <b>${right}</b>.` }); },
        (t) => { const p = t.int(1, 5); const q = t.int(2, 4); const n = p * q + p; const g = gcd(n, q);
          const rr = q / g === 1 ? `${n / g}/${X}` : `${n / g}/(${q / g}${X})`;
          const c = mc(t, rr, [`${2 * p}/(${q + 1}${X})`, `${p + 1}/(${q}${X})`, `${p}/(${q + 1}${X})`]);
          return Q(EE, 'Rational expressions', 'Medium', { how: DS.match(`\\frac{${p}}{x}+\\frac{${p}}{${q}x}`, [q / g === 1 ? `\\frac{${n / g}}{x}` : `\\frac{${n / g}}{${q / g}x}`, `\\frac{${2 * p}}{${q + 1}x}`, `\\frac{${p + 1}}{${q}x}`, `\\frac{${p}}{${q + 1}x}`], q / g === 1 ? `\\frac{${n / g}}{x}` : `\\frac{${n / g}}{${q / g}x}`), prompt: `Which expression is equivalent to ${p}/${X} + ${p}/(${q}${X}), where ${X} ≠ 0?`, ...c,
            explanation: `Use the common denominator ${q}${X}: ${p}/${X} = ${p * q}/(${q}${X}).<br>${p * q}/(${q}${X}) + ${p}/(${q}${X}) = ${n}/(${q}${X})${g === 1 ? '' : `, which simplifies to ${rr}`}.<br>Answer: <b>${rr}</b>. Adding numerators and denominators separately is the classic mistake.` }); },
        (t) => { const a = t.nonzero(-6, 6); const right = `${num(a)}/${X}`;
          const c = mc(t, right, [`${X}${sgn(a)}`, `1/${X}`, `${num(a)}/(${X}${sgn(a)})`]);
          return Q(EE, 'Rational expressions', 'Medium', { how: DS.match(`\\frac{x${sl(a)}}{x}-1`, [`\\frac{${a}}{x}`, `x${sl(a)}`, '\\frac{1}{x}', `\\frac{${a}}{x${sl(a)}}`], `\\frac{${a}}{x}`), prompt: `For ${X} ≠ 0, which expression is equivalent to (${X}${sgn(a)})/${X} − 1?`, ...c,
            explanation: `Split the fraction: (${X}${sgn(a)})/${X} = 1 + ${par(a)}/${X}.<br>Subtract 1: <b>${right}</b>.` }); },
        (t) => { const k = t.int(2, 5); const a = t.int(1, 4); const b = t.nonzero(-6, 6); const right = poly([a, x2], [b, 'x']);
          const c = mc(t, right, [poly([a * k, x2], [b * k, 'x']), poly([a, sup(X, 3)], [b, x2]), poly([a, x2], [b, ''])]);
          return Q(EE, 'Rational expressions', 'Easy', { how: DS.match(`\\frac{${a * k}x^3${sl(b * k)}x^2}{${k}x}`, [lq(a, b, 0), lq(a * k, b * k, 0), `${a}x^3${sl(b)}x^2`, lq(a, 0, b)], lq(a, b, 0)), prompt: `For ${X} ≠ 0, which expression is equivalent to (${poly([a * k, sup(X, 3)], [b * k, x2])})/(${k}${X})?`, ...c,
            explanation: `Divide each term by ${k}${X}: ${a * k}${sup(X, 3)} ÷ ${k}${X} = ${co(a)}${x2} and ${num(b * k)}${x2} ÷ ${k}${X} = ${num(b)}${X}.<br>Answer: <b>${right}</b>.` }); },
      ],
    },
    [NE]: {
      'Quadratic equations': [
        (t) => { const r = t.int(1, 6); const s = t.int(1, 5); const b = -(2 * r - s); const c = -r * s; // (2x + s)(x − r) = 2x² + (s − 2r)x − rs
          if (s % 2 === 0) return null; const right = `${X} = ${r} and ${X} = −${s}/2`;
          const ch = mc(t, right, [`${X} = −${r} and ${X} = ${s}/2`, `${X} = ${r} and ${X} = −${s}`, `${X} = 2 and ${X} = −${r * s}`]);
          return Q(NE, 'Quadratic equations', 'Medium', { how: DS.graph([`y=${lq(2, b, c)}`], `Click where the parabola crosses the x-axis. Desmos labels <b>(${-s / 2}, 0)</b> and <b>(${r}, 0)</b>, so x = −${s}/2 and x = ${r}.`), prompt: `What are the solutions to ${quadx(2, -b === 0 ? 0 : b, c)} = 0?`, ...ch,
            explanation: `Factor: (2${X} + ${s})(${X} − ${r}) = 0.<br>Set each factor to 0: ${X} = −${s}/2 or ${X} = ${r}.<br>Answer: <b>${right}</b>.` }); },
        (t) => { const hh = t.nonzero(-6, 6); const k = t.int(2, 9);
          return Q(NE, 'Quadratic equations', 'Easy', { how: DS.graph([`y=(x${sl(-hh)})^2`, `y=${k * k}`], `Click both crossings: x = ${hh - k} and x = ${hh + k}. Their sum is <b>${2 * hh}</b>.`), prompt: `What is the sum of the solutions to (${sh(hh)})<sup>2</sup> = ${k * k}?`, ...spr(2 * hh),
            explanation: `Take square roots: ${sh(hh)} = ${k} or ${sh(hh)} = −${k}.<br>${X} = ${num(hh + k)} or ${X} = ${num(hh - k)}. The sum is <b>${num(2 * hh)}</b>.` }); },
        (t) => { const p = t.int(1, 5); const q = t.pick([2, 3, 5, 6, 7]); const c = p * p - q; const right = `${p} ± √${q}`;
          const ch = mc(t, right, [`−${p} ± √${q}`, `${p} ± ${q}`, `${2 * p} ± √${q}`]);
          return Q(NE, 'Quadratic equations', 'Hard', { how: ({ steps: [`Type ${dk(`y=${lq(1, -2 * p, c)}`)}.`, `Click where the parabola crosses the x-axis. Desmos labels (${r3(p - Math.sqrt(q))}, 0) and (${r3(p + Math.sqrt(q))}, 0).`, `Type ${dk(`${p}+sqrt(${q})`)} and ${dk(`${p}-sqrt(${q})`)}: they match, so the solutions are <b>${p} ± √${q}</b>.`], exprs: [`y=${lq(1, -2 * p, c)}`, `${p}+\\sqrt{${q}}`, `${p}-\\sqrt{${q}}`] }), prompt: `What are the solutions to ${quadx(1, -2 * p, c)} = 0?`, ...ch,
            explanation: `It doesn't factor nicely, so complete the square: ${x2} − ${2 * p}${X} + ${p * p} = ${q}, giving (${X} − ${p})<sup>2</sup> = ${q}.<br>${X} − ${p} = ±√${q}, so <b>${right}</b>.` }); },
        (t) => { const v0 = t.pick([32, 48, 64, 80, 96]); const T = v0 / 16;
          return Q(NE, 'Quadratic equations', 'Medium', { how: DS.graph([`y=-16x^2+${v0}x`], `Click where the curve comes back down to the x-axis. Desmos labels <b>(${T}, 0)</b>.`, { bounds: { left: -1, right: T + 2, bottom: -10, top: (v0 * v0) / 64 + 20 } }), prompt: `A ball is kicked straight up from the ground. Its height, in feet, ${v('t')} seconds after it is kicked is given by ${v('h')} = −16${s2(v('t'))} + ${v0}${v('t')}. How many seconds after it is kicked does the ball hit the ground?`, ...spr(T),
            explanation: `The ball hits the ground when ${v('h')} = 0: −16${v('t')}(${v('t')} − ${T}) = 0.<br>${v('t')} = 0 is the kick itself, so the answer is <b>${T}</b> seconds.` }); },
        (t) => { const w = t.int(3, 12); const e = t.int(2, 6); const A = w * (w + e);
          return Q(NE, 'Quadratic equations', 'Medium', { how: DS.graph([`y=x(x+${e})`, `y=${A}`], `${XS(w, A)} Use the crossing with positive x: the width is <b>${w}</b>.`, { bounds: { left: -(w + e + 4), right: w + 6, bottom: -20, top: A * 1.4 } }), prompt: `A rectangle's length is ${e} centimeters more than its width, and its area is ${A} square centimeters. What is the width, in centimeters?`, ...spr(w),
            explanation: `${v('w')}(${v('w')} + ${e}) = ${A}, so ${s2(v('w'))} + ${e}${v('w')} − ${A} = 0.<br>Factor: (${v('w')} − ${w})(${v('w')} + ${w + e}) = 0.<br>A width can't be negative, so ${v('w')} = <b>${w}</b>.` }); },
      ],
      'Number of solutions & the discriminant': [
        (t) => { const eqs = t.shuffle([[1, 2, 5], [1, -4, 4], [1, 3, -4], [2, 1, -3]]).map(([a, b, c]) => ({ a, b, c, d: b * b - 4 * a * c }));
          const right = eqs.find((e) => e.d < 0); const txt = (e) => `${quadx(e.a, e.b, e.c)} = 0`;
          const c = mc(t, txt(right), eqs.filter((e) => e !== right).map(txt));
          return Q(NE, 'Number of solutions & the discriminant', 'Medium', { how: DS.graph(eqs.map((e) => `y=${lq(e.a, e.b, e.c)}`), `Look for the parabola that never touches the x-axis: <b>y = ${lq(right.a, right.b, right.c)}</b>. A graph that never meets the x-axis means no real solutions.`), prompt: 'Which equation has no real solutions?', ...c,
            explanation: `Use the discriminant ${s2(v('b'))} − 4${v('a')}${v('c')}: ${eqs.map((e) => `${txt(e)} → ${num(e.d)}`).join('; ')}.<br>A negative discriminant means no real solutions: <b>${txt(right)}</b>.` }); },
        (t) => { const b = t.pick([4, 6, 8, 10]); const lim = (b * b) / 4; const right = num(lim - t.int(1, 6));
          const c = mc(t, right, [num(lim), num(lim + t.int(1, 4)), num(lim + 10)]);
          return Q(NE, 'Number of solutions & the discriminant', 'Hard', { how: DS.slider(`y=x^2+${b}x+c`, 'c', 0, `Drag c upward. The parabola crosses the x-axis twice while c is below ${lim}, just touches it at c = ${lim}, and misses it after that. So c must be less than ${lim}: only <b>${right}</b> works.`, { line: `${b}^2-4c\\sim0`, val: lim }), prompt: `The equation ${x2} + ${b}${X} + ${v('c')} = 0 has two distinct real solutions, where ${v('c')} is a constant. Which of the following could be the value of ${v('c')}?`, ...c,
            explanation: `Two distinct real solutions need ${b}<sup>2</sup> − 4${v('c')} > 0, so ${v('c')} ${lt} ${lim}.<br>Only <b>${right}</b> is less than ${lim}. ${v('c')} = ${lim} gives exactly one solution.` }); },
        (t) => { const a = t.int(1, 4); const b = t.nonzero(-6, 6); const c = t.int(-8, 9); const d = b * b - 4 * a * c; const ans = d > 0 ? 'Two' : d === 0 ? 'One' : 'Zero';
          const ch = mc(t, ans, ['Zero', 'One', 'Two', 'Infinitely many'].filter((x) => x !== ans));
          return Q(NE, 'Number of solutions & the discriminant', 'Medium', { how: DS.graph([`y=${lq(a, b, c)}`], `Count where the parabola meets the x-axis: ${d > 0 ? 'it crosses <b>twice</b>' : d === 0 ? 'it touches <b>once</b>, at the vertex' : 'it <b>never</b> reaches it'}.`), prompt: `At how many points does the graph of ${Y} = ${quadx(a, b, c)} intersect the ${X}-axis?`, ...ch,
            explanation: `The ${X}-intercepts are the real solutions of ${quadx(a, b, c)} = 0.<br>Discriminant: (${num(b)})<sup>2</sup> − 4(${a})(${num(c)}) = ${num(d)}, which is ${d > 0 ? 'positive' : d === 0 ? 'zero' : 'negative'}.<br>So the graph crosses at <b>${ans.toLowerCase()}</b> point${d > 0 ? 's' : d === 0 ? '' : 's'}.` }); },
      ],
      'Radical & rational equations': [
        (t) => { const r = t.int(2, 7); const s = -t.int(1, r - 1); const a = r + s; const b = -r * s; // x² − ax − b = (x − r)(x − s); s < 0 is extraneous
          return Q(NE, 'Radical & rational equations', 'Hard', { how: DS.graph([`y=\\sqrt{${a}x+${b}}`, 'y=x'], `${XS(r, r)} That's the only crossing: the other algebra answer, ${s}, is extraneous.`), prompt: `What is the solution to the equation √(${co(a)}${X} + ${b}) = ${X}?`, ...spr(r),
            explanation: `Square both sides: ${co(a)}${X} + ${b} = ${x2}, so ${quadx(1, -a, -b)} = 0 and (${X} − ${r})(${X} + ${-s}) = 0.<br>Check both in the original equation. ${X} = ${r}: √${a * r + b} = ${r} ✓. ${X} = ${num(s)}: the right side would be negative, but a square root can't be, so ${num(s)} is <b>extraneous</b>.<br>Answer: <b>${r}</b>.` }); },
        (t) => { const a = t.int(1, 5); const b = t.int(2, 6); const k = t.int(1, 6); if (a === b) return null; const x = (a * k) / (b - a); if (!Number.isInteger(x) || x <= 0) return null;
          return Q(NE, 'Radical & rational equations', 'Medium', { how: DS.graph([`y=\\frac{${a}}{x}`, `y=\\frac{${b}}{x+${k}}`], `${XS(x, r3(a / x))} So x = <b>${x}</b>.`), prompt: `What value of ${X} satisfies ${a}/${X} = ${b}/(${X} + ${k})?`, ...spr(x),
            explanation: `Cross-multiply: ${a}(${X} + ${k}) = ${b}${X}.<br>${a}${X} + ${a * k} = ${b}${X}, so ${b - a}${X} = ${a * k}.<br>${X} = <b>${x}</b> (it doesn't make a denominator 0).` }); },
        (t) => { const r = t.int(2, 12); const c = t.int(1, 9);
          return Q(NE, 'Radical & rational equations', 'Easy', { how: DS.solve(`\\sqrt{a}+${c}`, `${r + c}`, r * r), prompt: `If √${X} + ${c} = ${r + c}, what is the value of ${X}?`, ...spr(r * r),
            explanation: `Subtract ${c}: √${X} = ${r}.<br>Square: ${X} = <b>${r * r}</b>.` }); },
        (t) => { const [p, q, x] = t.pick([[3, 2, 6], [4, 2, 4], [6, 3, 6], [4, 3, 12], [5, 4, 20], [6, 2, 3]]);
          return Q(NE, 'Radical & rational equations', 'Medium', { how: DS.solve(`\\frac{1}{a}+\\frac{1}{${p}}`, `\\frac{1}{${q}}`, x), prompt: `What value of ${X} satisfies 1/${X} + 1/${p} = 1/${q}?`, ...spr(x),
            explanation: `Subtract 1/${p}: 1/${X} = 1/${q} − 1/${p} = ${p - q}/${p * q}.<br>Flip both sides: ${X} = ${p - q === 1 ? `<b>${x}</b>` : `${p * q}/${p - q} = <b>${x}</b>`}.` }); },
      ],
      'Absolute value equations': [
        (t) => { const a = t.int(2, 4); const b = t.nonzero(-9, 9); const c = a * t.int(2, 6); const s1 = (c - b) / a; const s2v = (-c - b) / a; if (!Number.isInteger(s1) || !Number.isInteger(s2v)) return null; const right = `${num(s2v)} and ${num(s1)}`;
          const ch = mc(t, right, [`${num(-s1)} and ${num(-s2v)}`, `${num(s1)} only`, `${num((c + b) / a)} and ${num(s1)}`]);
          return Q(NE, 'Absolute value equations', 'Medium', { how: DS.graph([`y=\\left|${a}x${sl(b)}\\right|`, `y=${c}`], `Click both crossings: x = <b>${s2v}</b> and x = <b>${s1}</b>.`), prompt: `What are the solutions to |${a}${X}${sgn(b)}| = ${c}?`, ...ch,
            explanation: `Split into two equations: ${a}${X}${sgn(b)} = ${c} or ${a}${X}${sgn(b)} = −${c}.<br>${X} = ${num(s1)} or ${X} = ${num(s2v)}.<br>Answer: <b>${right}</b>.` }); },
        (t) => { const c = t.int(-5, 8); const r = t.int(2, 6); const right = `${num(c - r)} ≤ ${X} ≤ ${num(c + r)}`;
          const ch = mc(t, right, [`${X} ≤ ${num(c - r)} or ${X} ≥ ${num(c + r)}`, `${num(-r)} ≤ ${X} ≤ ${r}`, `${num(c - r)} ≤ ${X} ≤ ${num(c)}`]);
          return Q(NE, 'Absolute value equations', 'Medium', { how: DS.graph([`\\left|x${sl(-c)}\\right|\\le${r}`], `Desmos shades a vertical band from x = ${c - r} to x = ${c + r}: those are all the solutions.`), prompt: `Which of the following describes all solutions to |${sh(c)}| ≤ ${r}?`, ...ch,
            explanation: `|${sh(c)}| ≤ ${r} means ${X} is within ${r} of ${num(c)}: −${r} ≤ ${sh(c)} ≤ ${r}.<br>${c >= 0 ? 'Add' : 'Subtract'} ${Math.abs(c)} throughout: <b>${right}</b>.` }); },
        (t) => { const a = t.int(-6, 4); const b = a + 2 * t.int(1, 6);
          return Q(NE, 'Absolute value equations', 'Hard', { how: DS.graph([`y=\\left|x${sl(-a)}\\right|`, `y=\\left|x${sl(-b)}\\right|`], `${XS((a + b) / 2, Math.abs(b - a) / 2)} So x = <b>${(a + b) / 2}</b>.`), prompt: `What value of ${X} satisfies |${sh(a)}| = |${sh(b)}|?`, ...spr((a + b) / 2),
            explanation: `|${sh(a)}| is the distance from ${X} to ${num(a)} and |${sh(b)}| is the distance to ${num(b)}.<br>Equal distances means ${X} is the midpoint: (${num(a)} + ${num(b)})/2 = <b>${num((a + b) / 2)}</b>.` }); },
        (t) => { const T = t.pick([68, 70, 72, 75]); const d = t.pick([2, 3, 4, 5]); const right = `|${v('t')} − ${T}| ≤ ${d}`;
          const c = mc(t, right, [`|${v('t')} + ${T}| ≤ ${d}`, `|${v('t')} − ${d}| ≤ ${T}`, `|${v('t')} − ${T}| ≥ ${d}`]);
          return Q(NE, 'Absolute value equations', 'Medium', { how: DS.graph([`\\left|x-${T}\\right|\\le${d}`], `Desmos shades the band from ${T - d} to ${T + d}: every temperature within ${d} degrees of ${T}. That is |t − ${T}| ≤ ${d}.`), prompt: `A thermostat keeps a room's temperature ${v('t')}, in degrees Fahrenheit, within ${d} degrees of ${T}°F. Which inequality describes all possible temperatures of the room?`, ...c,
            explanation: `"Within ${d} of ${T}" means the distance between ${v('t')} and ${T} is at most ${d}.<br>Distance is |${v('t')} − ${T}|, so <b>${right}</b>.` }); },
      ],
      'Linear–quadratic systems': [
        (t) => { const p = t.int(1, 6); const q = t.int(1, 5); const m = p - q; const k = p * q; // x² − k = m x → (x − p)(x + q)
          const right = `(${p}, ${num(m * p)}) and (−${q}, ${num(-m * q)})`;
          const c = mc(t, right, [`(−${p}, ${num(-m * p)}) and (${q}, ${num(m * q)})`, `(${p}, 0) and (−${q}, 0)`, `(${p}, ${num(m * p)}) only`]);
          return Q(NE, 'Linear–quadratic systems', 'Medium', { how: DS.graph([`y=x^2-${k}`, `y=${m}x`], `Click both crossings. Desmos labels <b>(${p}, ${m * p})</b> and <b>(${-q}, ${-m * q})</b>.`), prompt: `<span class="math-block">${Y} = ${x2} − ${k}<br>${Y} = ${co(m) === '' && m === 0 ? '0' : `${co(m)}${X}`}</span>Which ordered pairs (${X}, ${Y}) are the solutions to the system above?`, ...c,
            explanation: `Set them equal: ${x2} − ${k} = ${m === 0 ? '0' : `${co(m)}${X}`}, so ${quadx(1, -m, -k)} = 0.<br>Factor: (${X} − ${p})(${X} + ${q}) = 0, so ${X} = ${p} or ${X} = −${q}.<br>Find ${Y} from the line: <b>${right}</b>.` }); },
        (t) => { const r = t.int(2, 6); const m = t.int(1, 5); const c = r * r; // y = x² + m x, y = m x + c → x² = c
          return Q(NE, 'Linear–quadratic systems', 'Medium', { how: DS.graph([`y=x^2+${m}x`, `y=${m}x+${c}`], `${XS(r, m * r + c)} (the crossing with x > 0). So y = <b>${m * r + c}</b>.`, { bounds: { left: -r - 3, right: r + 3, bottom: -10, top: m * r + c + 10 } }), prompt: `<span class="math-block">${Y} = ${x2} + ${co(m)}${X}<br>${Y} = ${co(m)}${X} + ${c}</span>If (${X}, ${Y}) is a solution to the system above and ${X} > 0, what is the value of ${Y}?`, ...spr(m * r + c),
            explanation: `Set equal: ${x2} + ${co(m)}${X} = ${co(m)}${X} + ${c}, so ${x2} = ${c} and ${X} = ${r} (positive).<br>${Y} = ${m}(${r}) + ${c} = <b>${m * r + c}</b>.` }); },
        (t) => { const m = t.nonzero(-6, 6); const k = -(m * m) / 4; if (!Number.isInteger(k * 4)) return null;
          return Q(NE, 'Linear–quadratic systems', 'Hard', { how: DS.graph(['y=x^2', `y=${m}x+k`, 'k=0'], `Drag the k slider until the line just touches the parabola at one point. That happens at <b>k = ${k}</b>.`), prompt: `In the ${X}${Y}-plane, the line ${Y} = ${co(m)}${X} + ${v('k')} and the parabola ${Y} = ${x2} intersect at exactly one point, where ${v('k')} is a constant. What is the value of ${v('k')}?`, ...spr(k),
            explanation: `Set equal: ${x2} = ${co(m)}${X} + ${v('k')}, so ${x2}${sgn(-m)}${X} − ${v('k')} = 0.<br>Exactly one intersection means the discriminant is 0: (${num(-m)})<sup>2</sup> + 4${v('k')} = 0.<br>${v('k')} = −${m * m}/4 = <b>${num(k)}</b>.` }); },
      ],
    },
    [NF]: {
      'Evaluating & composing functions': [
        (t) => { const a = t.nonzero(-4, 5); const c = t.nonzero(-9, 9); const m = t.int(2, 4); const n = t.nonzero(-5, 5); const g = m * a + n;
          return Q(NF, 'Evaluating & composing functions', 'Medium', { how: ({ steps: [`Type ${dk(`f(x)=x^2${sl(c)}`)} and ${dk(`g(x)=${m}x${sl(n)}`)}.`, `On a new line type ${dk(`f(g(${a}))`)}. Desmos shows <b>${g * g + c}</b>.`], exprs: [`f(x)=x^2${sl(c)}`, `g(x)=${m}x${sl(n)}`, `f(g(${a}))`], check: [2, g * g + c] }), prompt: `The functions ${F} and ${G} are defined by ${F}(${X}) = ${x2}${sgn(c)} and ${G}(${X}) = ${m}${X}${sgn(n)}. What is the value of ${F}(${G}(${num(a)}))?`, ...spr(g * g + c),
            explanation: `Work from the inside out: ${G}(${num(a)}) = ${m}(${num(a)})${sgn(n)} = ${num(g)}.<br>${F}(${num(g)}) = (${num(g)})<sup>2</sup>${sgn(c)} = <b>${num(g * g + c)}</b>.` }); },
        (t) => { const xs = [1, 2, 3, 4]; const fv = t.shuffle([2, 3, 4, 1]); const gv = xs.map(() => t.int(-5, 9)); const k = t.pick(xs);
          const row = (name, vals) => `<tr><th>${name}</th>${vals.map((x) => `<td>${num(x)}</td>`).join('')}</tr>`;
          const table = `<table class="data-table"><thead><tr><th>${X}</th>${xs.map((x) => `<td>${x}</td>`).join('')}</tr></thead><tbody>${row(`${F}(${X})`, fv)}${row(`${G}(${X})`, gv)}</tbody></table>`;
          const inner = fv[k - 1]; const ans = gv[inner - 1];
          return Q(NF, 'Evaluating & composing functions', 'Medium', { prompt: `${table}The table shows some values of the functions ${F} and ${G}. What is the value of ${G}(${F}(${k}))?`, ...spr(ans),
            explanation: `Inside first: ${F}(${k}) = ${inner} (from the ${F} row).<br>Then ${G}(${inner}) = <b>${num(ans)}</b> (from the ${G} row).` }); },
        (t) => { const a = t.int(2, 7); const c = t.int(1, 9);
          return Q(NF, 'Evaluating & composing functions', 'Easy', { how: DS.graph([`y=x^2+${c}`, `y=${a * a + c}`], `${XS(a, a * a + c)} (the crossing with x > 0). So a = <b>${a}</b>.`), prompt: `The function ${F} is defined by ${F}(${X}) = ${x2} + ${c}. If ${F}(${v('a')}) = ${a * a + c} and ${v('a')} > 0, what is the value of ${v('a')}?`, ...spr(a),
            explanation: `${s2(v('a'))} + ${c} = ${a * a + c}, so ${s2(v('a'))} = ${a * a}.<br>${v('a')} = ±${a}, and ${v('a')} > 0 gives <b>${a}</b>.` }); },
        (t) => { const g = t.pick([5, 4.9]); const v0 = t.int(10, 30); const h0 = t.int(1, 40); const tt = t.int(1, 3); const val = Math.round((-g * tt * tt + v0 * tt + h0) * 10) / 10;
          return Q(NF, 'Evaluating & composing functions', 'Easy', { how: DS.evalf(`h(t)=-${g}t^2+${v0}t+${h0}`, [`h(${tt})`], [val]), prompt: `The height, in meters, of a ball ${v('t')} seconds after it is thrown is ${v('h')}(${v('t')}) = −${g}${s2(v('t'))} + ${v0}${v('t')} + ${h0}. What is the height of the ball, in meters, at ${v('t')} = ${tt}?`, ...spr(val),
            explanation: `Substitute ${tt}: −${g}(${tt * tt}) + ${v0}(${tt}) + ${h0}.<br>${num(Math.round(-g * tt * tt * 10) / 10)} + ${v0 * tt} + ${h0} = <b>${val}</b>.` }); },
        (t) => { const a = t.int(1, 6); const b = t.nonzero(-5, 5); const k = t.int(2, 8); if (k === -b || k + b === 0) return null; const n = k + a; const d = k + b; if (d === 0) return null; const g = gcd(n, d);
          const ans = fracHtml(n, d); const isInt = Number.isInteger(n / d);
          return Q(NF, 'Evaluating & composing functions', 'Medium', { how: DS.evalf(`f(x)=\\frac{x+${a}}{x${sl(b)}}`, [`f(${k})`], [r3(n / d)]), prompt: `The function ${F} is defined by ${F}(${X}) = (${X} + ${a})/(${X}${sgn(b)}). What is the value of ${F}(${k})?`, ...(isInt ? spr(n / d) : mc(t, ans, [`${d}/${n}`, `${k + a}`, `${a}/${num(b)}`])),
            explanation: `Substitute ${k}: (${k} + ${a})/(${k}${sgn(b)}) = ${n}/${d}${isInt ? ` = <b>${num(n / d)}</b>` : `, which simplifies to <b>${ans}</b>`}.` }); },
      ],
      'Graphs of quadratics': [
        (t) => { const p = t.int(1, 7); const q = t.int(1, 7); const right = `(−${q}, 0)`;
          const c = mc(t, right, [`(${q}, 0)`, `(0, −${p * q})`, `(−${p}, 0)`]);
          return Q(NF, 'Graphs of quadratics', 'Easy', { how: DS.graph([`y=(x-${p})(x+${q})`], `Click where the parabola crosses the x-axis. Desmos labels (${p}, 0) and <b>(−${q}, 0)</b>.`), prompt: `The graph of ${Y} = (${X} − ${p})(${X} + ${q}) in the ${X}${Y}-plane is a parabola. Which of the following is an ${X}-intercept of the graph?`, ...c,
            explanation: `${X}-intercepts make ${Y} = 0, so ${X} − ${p} = 0 or ${X} + ${q} = 0.<br>${X} = ${p} or ${X} = −${q}. Of the choices, only <b>${right}</b> matches. (0, −${p * q}) is the ${Y}-intercept.` }); },
        (t) => { const hh = t.nonzero(-5, 6); const k = t.int(-6, 9); const right = `(${num(hh)}, ${num(k)})`;
          const c = mc(t, right, [`(${num(-hh)}, ${num(k)})`, `(${num(hh)}, ${num(hh * hh + k)})`, `(${num(-2 * hh)}, ${num(k)})`]);
          return Q(NF, 'Graphs of quadratics', 'Medium', { how: DS.graph([`y=${lq(1, -2 * hh, hh * hh + k)}`], `Click the lowest point of the parabola. Desmos labels the vertex <b>(${hh}, ${k})</b>.`), prompt: `What is the vertex of the graph of ${Y} = ${quadx(1, -2 * hh, hh * hh + k)} in the ${X}${Y}-plane?`, ...c,
            explanation: `The vertex's ${X}-coordinate is −${v('b')}/(2${v('a')}) = ${num(2 * hh)}/2 = ${num(hh)}.<br>Substitute: ${Y} = ${num(hh * hh)} − ${par(2 * hh * hh)} + ${num(hh * hh + k)} = ${num(k)}.<br>Vertex: <b>${right}</b>.` }); },
        (t) => { const p = t.int(-8, 4); const q = p + 2 * t.int(1, 6);
          return Q(NF, 'Graphs of quadratics', 'Medium', { how: DS.graph([`y=(x${sl(-p)})(x${sl(-q)})`], `This is a parabola through (${p}, 0) and (${q}, 0). Click its vertex: the x-coordinate is <b>${(p + q) / 2}</b>, halfway between.`), prompt: `A parabola in the ${X}${Y}-plane crosses the ${X}-axis at (${num(p)}, 0) and (${num(q)}, 0). What is the ${X}-coordinate of its vertex?`, ...spr((p + q) / 2),
            explanation: `A parabola is symmetric about the vertical line through its vertex, which sits halfway between the ${X}-intercepts.<br>(${num(p)} + ${num(q)})/2 = <b>${num((p + q) / 2)}</b>.` }); },
        (t) => { const hh = t.nonzero(-5, 5); const k = t.int(1, 9); const right = `${Y} = −2(${sh(hh)})<sup>2</sup> + ${k}`;
          const c = mc(t, right, [`${Y} = 2(${sh(hh)})<sup>2</sup> + ${k}`, `${Y} = −2(${sh(-hh)})<sup>2</sup> + ${k}`, `${Y} = −2(${sh(hh)})<sup>2</sup> − ${k}`]);
          return Q(NF, 'Graphs of quadratics', 'Medium', { how: DS.graph([`y=-2(x${sl(-hh)})^2+${k}`], `This is the correct choice. Click its highest point: Desmos labels <b>(${hh}, ${k})</b>, and it opens down. Graph the other choices to see their vertex is somewhere else or they open up.`), prompt: `A parabola in the ${X}${Y}-plane opens downward and has its vertex at (${num(hh)}, ${k}). Which equation could define the parabola?`, ...c,
            explanation: `Vertex form ${Y} = ${v('a')}(${X} − ${v('h')})<sup>2</sup> + ${v('k')} has vertex (${v('h')}, ${v('k')}), and ${v('a')} ${lt} 0 opens downward.<br>With (${num(hh)}, ${k}) and ${v('a')} = −2: <b>${right}</b>.` }); },
      ],
      'Function transformations': [
        (t) => { const a = t.nonzero(-5, 5); const b = t.int(-6, 6); const c = t.nonzero(-4, 4); if (a === c) return null; const right = `(${num(a - c)}, ${num(b)})`;
          const ch = mc(t, right, [`(${num(a + c)}, ${num(b)})`, `(${num(a)}, ${num(b + c)})`, `(${num(a)}, ${num(b - c)})`]);
          return Q(NF, 'Function transformations', 'Medium', { how: DS.graph([`f(x)=(x${sl(-a)})^2${b ? sl(b) : ''}`, `g(x)=f(x${sl(c)})`], `Click the lowest point of g's graph. Desmos labels <b>(${a - c}, ${b})</b>.`), prompt: `The function ${F} is defined by ${F}(${X}) = (${sh(a)})<sup>2</sup>${b ? sgn(b) : ''}. The function ${G} is defined by ${G}(${X}) = ${F}(${X}${sgn(c)}). What is the vertex of the graph of ${Y} = ${G}(${X})?`, ...ch,
            explanation: `The graph of ${F} has vertex (${num(a)}, ${num(b)}).<br>Replacing ${X} with ${X}${sgn(c)} shifts the graph ${Math.abs(c)} units ${c > 0 ? 'left' : 'right'} (the opposite of the sign).<br>New vertex: (${num(a)} ${c > 0 ? '−' : '+'} ${Math.abs(c)}, ${num(b)}) = <b>${right}</b>.` }); },
        (t) => { const a = t.int(-5, 6); const b = t.nonzero(-8, 9); const m = t.pick([2, 3, -1, -2]); const right = `(${num(a)}, ${num(m * b)})`;
          const c = mc(t, right, [`(${num(m * a)}, ${num(b)})`, `(${num(a)}, ${num(b + m)})`, `(${num(a / m === Math.round(a / m) ? a / m : a + m)}, ${num(b)})`]);
          return Q(NF, 'Function transformations', 'Easy', { prompt: `The point (${num(a)}, ${num(b)}) lies on the graph of ${Y} = ${F}(${X}). Which point must lie on the graph of ${Y} = ${co(m)}${F}(${X})?`, ...c,
            explanation: `Multiplying the function by ${num(m)} multiplies every ${Y}-value by ${num(m)} and leaves ${X} alone.<br>(${num(a)}, ${num(b)}) becomes <b>${right}</b>.` }); },
        (t) => { const k = t.int(2, 12);
          return Q(NF, 'Function transformations', 'Medium', { how: DS.graph([`f(x)=x^2-${k}`, 'g(x)=-f(x)'], `Click the highest point of g's graph. Desmos labels <b>(0, ${k})</b>.`), prompt: `The function ${F} is defined by ${F}(${X}) = ${x2} − ${k}. The function ${G} is defined by ${G}(${X}) = −${F}(${X}). What is the maximum value of ${G}(${X})?`, ...spr(k),
            explanation: `${G}(${X}) = −(${x2} − ${k}) = −${x2} + ${k}, a parabola opening downward.<br>Its highest point is at ${X} = 0: ${G}(0) = <b>${k}</b>.` }); },
      ],
      'Exponential growth & decay': [
        (t) => { const V = t.pick([16000, 20000, 24000, 30000]); const r = t.pick([10, 15, 20]); const n = 2; const val = Math.round(V * (1 - r / 100) ** n);
          return Q(NF, 'Exponential growth & decay', 'Medium', { how: DS.calc([`${V}(${1 - r / 100})^{${n}}`], val, `Each year keeps ${100 - r}% of the value.`), prompt: `A car is worth ${'$'}${h.grp(V)} and loses ${r}% of its value each year. What is the car's value, in dollars, after ${n} years?`, ...spr(val),
            explanation: `Losing ${r}% leaves ${100 - r}% each year, a factor of ${(100 - r) / 100}.<br>${h.grp(V)} × ${(100 - r) / 100}<sup>${n}</sup> = <b>${h.grp(val)}</b>.` }); },
        (t) => { const P = t.pick([1200, 1500, 2000, 2500]); const r = t.pick([4, 6, 8, 12]); const f = (100 - r) / 100; const right = `${v('P')}(${v('t')}) = ${h.grp(P)}(${f})<sup>${v('t')}</sup>`;
          const c = mc(t, right, [`${v('P')}(${v('t')}) = ${h.grp(P)}(${(100 + r) / 100})<sup>${v('t')}</sup>`, `${v('P')}(${v('t')}) = ${h.grp(P)}(0.${String(r).padStart(2, '0')})<sup>${v('t')}</sup>`, `${v('P')}(${v('t')}) = ${h.grp(P)} − ${r}${v('t')}`]);
          return Q(NF, 'Exponential growth & decay', 'Easy', { how: DS.graph([`y=${P}(${f})^x`], `Click the point at x = 1: (1, ${r3(P * f)}). That is ${r}% less than ${P}, so the factor ${f} is right. A factor of 1.${String(r).padStart(2, '0')} would go up instead.`, { bounds: { left: -1, right: 10, bottom: 0, top: P * 1.3 } }), prompt: `A town's population is ${h.grp(P)} and decreases by ${r}% each year. Which function gives the population ${v('t')} years from now?`, ...c,
            explanation: `Decreasing by ${r}% keeps ${100 - r}% each year, so the growth factor is ${f}.<br><b>${right}</b>. A factor of 0.${String(r).padStart(2, '0')} would keep only ${r}%; subtracting ${r} each year is linear, not percent.` }); },
        (t) => { const m0 = t.pick([80, 96, 100, 160, 200]); const hl = t.pick([3, 5, 6, 8]); const n = t.pick([2, 3]); const ans = m0 / 2 ** n;
          return Q(NF, 'Exponential growth & decay', 'Medium', { how: DS.calc([`${m0}(0.5)^{\\frac{${hl * n}}{${hl}}}`], ans, `The exponent counts half-lives: ${hl * n} ÷ ${hl}.`), prompt: `A sample of a radioactive substance has a mass of ${m0} grams. Its half-life is ${hl} days, meaning half the mass decays every ${hl} days. What mass, in grams, remains after ${hl * n} days?`, ...spr(ans),
            explanation: `${hl * n} days is ${n} half-lives.<br>${m0} × (1/2)<sup>${n}</sup> = ${m0}/${2 ** n} = <b>${ans}</b> grams.` }); },
        (t) => { const a = t.int(2, 9); const b = t.pick([2, 3, 4, 5]);
          return Q(NF, 'Exponential growth & decay', 'Medium', { how: DS.evalf(`f(x)=${a}(${b})^x`, ['\\frac{f(4)}{f(3)}'], [b], 'Any two neighboring inputs give the same ratio.'), prompt: `For the function ${F}(${X}) = ${a}(${b})<sup>${X}</sup>, what is the value of ${F}(${X} + 1)/${F}(${X})?`, ...spr(b),
            explanation: `${F}(${X} + 1) = ${a}(${b})<sup>${X} + 1</sup> = ${a}(${b})<sup>${X}</sup> · ${b}.<br>Dividing by ${F}(${X}) leaves <b>${b}</b>: each step in ${X} multiplies the output by ${b}.` }); },
        (t) => { const P = t.int(2, 9) * 50; const r = t.pick([3, 4, 6, 7, 9, 12]);
          return Q(NF, 'Exponential growth & decay', 'Easy', { how: DS.calc([`(${1 + r / 100}-1)\\cdot100`], r, 'The growth factor minus 1, times 100, is the percent growth.'), prompt: `The number of members of an online club is modeled by ${v('M')}(${v('t')}) = ${P}(1.${String(r).padStart(2, '0')})<sup>${v('t')}</sup>, where ${v('t')} is the number of months since the club started. By what percent does the number of members increase each month?`, ...spr(r),
            explanation: `A growth factor of 1.${String(r).padStart(2, '0')} means 100% + ${r}%.<br>So membership grows by <b>${r}</b>% each month. (${P} is the starting number.)` }); },
      ],
      'Exponential models from data': [
        (t) => { const a = t.pick([16, 32, 40, 64]); const [f, pct] = t.pick([[1.5, 50], [1.25, 25], [2, 100]]); const ys = [0, 1, 2, 3].map((i) => a * f ** i); if (ys.some((y) => !Number.isInteger(y))) return null;
          const table = `<table class="data-table"><thead><tr><th>Year</th><td>0</td><td>1</td><td>2</td><td>3</td></tr></thead><tbody><tr><th>Population</th>${ys.map((y) => `<td>${y}</td>`).join('')}</tr></tbody></table>`;
          const right = `It increases by ${pct}% each year.`;
          const c = mc(t, right, [`It increases by ${ys[1] - ys[0]} each year.`, `It increases by ${pct / 2}% each year.`, `It is multiplied by ${pct} each year.`]);
          return Q(NF, 'Exponential models from data', 'Medium', { how: ({ steps: [`Click <b>+</b> → <b>table</b> and enter x₁ = 0, 1, 2, 3 and y₁ = ${ys.join(', ')}.`, `Type ${dk('y1~ab^x1')} for an exponential fit.`, `Desmos shows <b>b = ${f}</b>: the population is multiplied by ${f} each year, a ${pct}% increase.`], exprs: [dtable([0, 1, 2, 3], ys), 'y_1\\sim ab^{x_1}', 'b'], check: [2, f] }), prompt: `${table}The table shows a population of fish in a pond over 4 years. Which statement best describes how the population changes?`, ...c,
            explanation: `The differences (${ys[1] - ys[0]}, ${ys[2] - ys[1]}, ${ys[3] - ys[2]}) are not constant, so it isn't linear.<br>The ratios are constant: ${ys[1]}/${ys[0]} = ${f}. Multiplying by ${f} each year is <b>an increase of ${pct}%</b>.` }); },
        (t) => { const P0 = t.pick([400, 600, 800, 1200]); const d = t.pick([4, 5, 6, 8]); const yr = t.pick([2008, 2010, 2012]); const right = `${v('P')} = ${P0}(2)<sup>${v('t')}/${d}</sup>`;
          const c = mc(t, right, [`${v('P')} = ${P0}(2)<sup>${d}${v('t')}</sup>`, `${v('P')} = ${P0}(${d})<sup>${v('t')}/2</sup>`, `${v('P')} = ${P0} + ${P0}${v('t')}/${d}`]);
          return Q(NF, 'Exponential models from data', 'Hard', { how: DS.graph([`y=${P0}\\cdot2^{\\frac{x}{${d}}}`], `This is the correct choice. Click the point at x = ${d}: Desmos shows (${d}, ${2 * P0}), matching the data. At x = ${2 * d} it doubles again.`, { bounds: { left: -1, right: 3 * d, bottom: 0, top: P0 * 9 } }), prompt: `A city recorded ${P0} electric cars in ${yr} and ${P0 * 2} in ${yr + d}. If the number of electric cars doubles every ${d} years, which equation gives the number ${v('P')} of electric cars ${v('t')} years after ${yr}?`, ...c,
            explanation: `Doubling means a factor of 2; it happens once every ${d} years, so the exponent is ${v('t')}/${d}.<br><b>${right}</b>. Check: at ${v('t')} = ${d}, ${v('P')} = ${P0} × 2 = ${P0 * 2} ✓.` }); },
      ],
    },
  };
});
