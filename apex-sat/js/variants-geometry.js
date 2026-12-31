// Geometry & Trigonometry variations (one distinct problem each; see js/variants-algebra.js).
APEX_GEN.variants('geometry', (h) => {
  const { Q, num, v, mc, spr, gcd, fracHtml, pi } = h;
  const AV = 'Area & volume'; const LA = 'Lines, angles & triangles'; const RT = 'Right triangles & trigonometry'; const CI = 'Circles';
  const X = v('x'); const Y = v('y');
  const dec = (n) => String(Math.round(n * 100) / 100);
  const fr = (n, d) => fracHtml(n, d);
  const sh = (a, name = X) => (a > 0 ? `${name} − ${a}` : a < 0 ? `${name} + ${-a}` : name);
  const circ = (a, b, r2) => `(${sh(a)})<sup>2</sup> + (${sh(b, Y)})<sup>2</sup> = ${r2}`;
  // Desmos walkthrough helpers (LaTeX uses plain - signs, never num()).
  const { DS, dtable, dk } = h;
  const sl = (n) => (n < 0 ? `${n}` : `+${n}`);
  const r3 = (n) => Math.round(n * 1000) / 1000;
  const OP = (f, list) => `\\operatorname{${f}}([${list.join(',')}])`;

  return {
    [AV]: {
      'Area & perimeter': [
        (t) => { const a = t.int(4, 14); const b = a + t.int(2, 10); const hh = t.int(3, 12); if (((a + b) * hh) % 2) return null;
          return Q(AV, 'Area & perimeter', 'Medium', { how: DS.calc([`\\frac{1}{2}(${a}+${b})\\cdot${hh}`], ((a + b) * hh) / 2), prompt: `A trapezoid has parallel sides of length ${a} meters and ${b} meters, and a height of ${hh} meters. What is the area of the trapezoid, in square meters?`, ...spr(((a + b) * hh) / 2),
            explanation: `Area of a trapezoid = (1/2)(${v('b')}<sub>1</sub> + ${v('b')}<sub>2</sub>)${v('h')}.<br>(1/2)(${a} + ${b})(${hh}) = <b>${((a + b) * hh) / 2}</b>.` }); },
        (t) => { const w = t.int(3, 12); const k = t.int(2, 4); const P = 2 * (w + k * w);
          return Q(AV, 'Area & perimeter', 'Medium', { how: DS.solve(`2(w+${k}w)`, `${P}`, w, { p: 'w', then: `w\\cdot${k}w`, thenVal: k * w * w }), prompt: `The length of a rectangle is ${k} times its width, and its perimeter is ${P} inches. What is the area of the rectangle, in square inches?`, ...spr(k * w * w),
            explanation: `Let the width be ${v('w')}: 2(${v('w')} + ${k}${v('w')}) = ${P}, so ${2 * (k + 1)}${v('w')} = ${P} and ${v('w')} = ${w}.<br>Length = ${k * w}, so area = ${w} × ${k * w} = <b>${k * w * w}</b>.` }); },
        (t) => { const s = t.int(3, 12);
          return Q(AV, 'Area & perimeter', 'Medium', { how: DS.calc([`\\frac{(${s}\\sqrt{2})^2}{2}`], s * s, 'A square\'s area is its diagonal squared ÷ 2:'), prompt: `A square has a diagonal of length ${s}√2 centimeters. What is the area of the square, in square centimeters?`, ...spr(s * s),
            explanation: `A square's diagonal is side × √2, so the side is ${s}.<br>Area = ${s}<sup>2</sup> = <b>${s * s}</b>. (Or: area = diagonal<sup>2</sup>/2 = ${2 * s * s}/2.)` }); },
        (t) => { const a = t.int(2, 12); const b = t.int(2, 12); if ((a * b) % 2) return null;
          return Q(AV, 'Area & perimeter', 'Easy', { how: DS.calc([`\\frac{1}{2}\\cdot${a}\\cdot${b}`], (a * b) / 2, 'Half of base times height:'), prompt: `In the ${X}${Y}-plane, a triangle has vertices at (0, 0), (${a}, 0), and (0, ${b}). What is the area of the triangle?`, ...spr((a * b) / 2),
            explanation: `It's a right triangle with legs along the axes: base ${a} and height ${b}.<br>Area = (1/2)(${a})(${b}) = <b>${(a * b) / 2}</b>.` }); },
      ],
      Volume: [
        (t) => { const l = t.int(3, 12); const w = t.int(2, 9); const hh = t.int(2, 10);
          return Q(AV, 'Volume', 'Easy', { how: DS.calc([`${l}\\cdot${w}\\cdot${hh}`], l * w * hh), prompt: `A rectangular storage box is ${l} inches long, ${w} inches wide, and ${hh} inches tall. What is the volume of the box, in cubic inches?`, ...spr(l * w * hh),
            explanation: `Volume of a rectangular prism = length × width × height.<br>${l} × ${w} × ${hh} = <b>${l * w * hh}</b>.` }); },
        (t) => { const r = t.int(2, 9); const hh = 3 * t.int(1, 5); const k = (r * r * hh) / 3; const right = pi(k);
          const c = mc(t, right, [pi(r * r * hh), pi((r * hh) / 3 % 1 ? r * hh : (r * hh) / 3), pi((2 * r * hh) / 3 % 1 ? 2 * r * hh : (2 * r * hh) / 3)]);
          return Q(AV, 'Volume', 'Medium', { how: DS.calc([`\\frac{1}{3}\\cdot${r}^2\\cdot${hh}`], k, 'Use V = (1/3)πr²h but leave out π, since the choices are written with π:'), prompt: `A right circular cone has a radius of ${r} and a height of ${hh}. What is the volume of the cone?`, ...c,
            explanation: `Volume of a cone = (1/3)π${v('r')}<sup>2</sup>${v('h')} (the formula is on the SAT reference sheet).<br>(1/3)π(${r * r})(${hh}) = <b>${right}</b>.` }); },
        (t) => { const r = t.pick([3, 6, 9]); const k = (4 * r ** 3) / 3; const right = pi(k);
          const c = mc(t, right, [pi(4 * r * r), pi(r ** 3), pi((4 * r * r) / 3 % 1 ? 2 * r * r : (4 * r * r) / 3)]);
          return Q(AV, 'Volume', 'Medium', { how: DS.calc([`\\frac{4}{3}\\cdot${r}^3`], k, 'Use V = (4/3)πr³ but leave out π, since the choices are written with π:'), prompt: `A sphere has a radius of ${r} centimeters. What is the volume of the sphere, in cubic centimeters?`, ...c,
            explanation: `Volume of a sphere = (4/3)π${v('r')}<sup>3</sup>.<br>(4/3)π(${r ** 3}) = <b>${right}</b>.` }); },
        (t) => { const l = t.int(6, 12); const w = t.int(4, 10); const hh = 2 * t.int(2, 5);
          return Q(AV, 'Volume', 'Medium', { how: DS.calc([`\\frac{${l}\\cdot${w}\\cdot${hh}}{2}`], (l * w * hh) / 2), prompt: `A fish tank shaped like a rectangular prism is ${l} feet long, ${w} feet wide, and ${hh} feet tall. It is currently half full of water. How many more cubic feet of water are needed to fill the tank completely?`, ...spr((l * w * hh) / 2),
            explanation: `Full volume: ${l} × ${w} × ${hh} = ${l * w * hh} cubic feet.<br>Half full means half is missing: ${l * w * hh} ÷ 2 = <b>${(l * w * hh) / 2}</b>.` }); },
        (t) => { const r = t.int(2, 6); const hh = t.int(3, 12);
          return Q(AV, 'Volume', 'Medium', { how: DS.solve(`${r}^2h`, `${r * r * hh}`, hh, { p: 'h', note: 'π appears on both sides of V = πr²h, so it cancels.' }), prompt: `A right circular cylinder has a volume of ${pi(r * r * hh)} cubic inches and a radius of ${r} inches. What is the height of the cylinder, in inches?`, ...spr(hh),
            explanation: `${v('V')} = π${v('r')}<sup>2</sup>${v('h')}: ${pi(r * r * hh)} = π(${r * r})${v('h')}.<br>${v('h')} = ${r * r * hh} ÷ ${r * r} = <b>${hh}</b>.` }); },
      ],
      'Surface area': [
        (t) => { const l = t.int(2, 10); const w = t.int(2, 8); const hh = t.int(2, 9);
          return Q(AV, 'Surface area', 'Medium', { how: DS.calc([`2(${l}\\cdot${w}+${l}\\cdot${hh}+${w}\\cdot${hh})`], 2 * (l * w + l * hh + w * hh)), prompt: `A rectangular prism has a length of ${l}, a width of ${w}, and a height of ${hh}. What is the total surface area of the prism?`, ...spr(2 * (l * w + l * hh + w * hh)),
            explanation: `A prism has three pairs of matching faces: ${l} × ${w}, ${l} × ${hh}, and ${w} × ${hh}.<br>2(${l * w} + ${l * hh} + ${w * hh}) = <b>${2 * (l * w + l * hh + w * hh)}</b>.` }); },
        (t) => { const s = t.int(2, 8);
          return Q(AV, 'Surface area', 'Medium', { how: DS.solve('s^3', `${s ** 3}`, s, { p: 's', then: '6s^2', thenVal: 6 * s * s }), prompt: `A cube has a volume of ${s ** 3} cubic centimeters. What is the total surface area of the cube, in square centimeters?`, ...spr(6 * s * s),
            explanation: `Edge length: the cube root of ${s ** 3} is ${s}.<br>A cube has 6 square faces: 6 × ${s}<sup>2</sup> = <b>${6 * s * s}</b>.` }); },
        (t) => { const r = t.int(2, 6); const hh = t.int(3, 10); const right = pi(2 * r * r + 2 * r * hh);
          const c = mc(t, right, [pi(r * r * hh), pi(2 * r * hh), pi(r * r + 2 * r * hh)]);
          return Q(AV, 'Surface area', 'Hard', { how: DS.calc([`2\\cdot${r}^2+2\\cdot${r}\\cdot${hh}`], 2 * r * r + 2 * r * hh, 'Use 2πr² + 2πrh but leave out π, since the choices are written with π:'), prompt: `A closed right circular cylinder has a radius of ${r} and a height of ${hh}. What is the total surface area of the cylinder?`, ...c,
            explanation: `Two circular ends: 2π(${r})<sup>2</sup> = ${pi(2 * r * r)}. The curved side unrolls to a rectangle: 2π(${r})(${hh}) = ${pi(2 * r * hh)}.<br>Total: <b>${right}</b>.` }); },
      ],
      'Scale factors': [
        (t) => { const k = t.int(2, 5); const A = t.int(3, 20);
          return Q(AV, 'Scale factors', 'Medium', { how: DS.calc([`${A}\\cdot${k}^2`], A * k * k, 'Areas scale by the square of the length factor:'), prompt: `Two cylinders are similar, and every length of the larger cylinder is ${k} times the corresponding length of the smaller one. The smaller cylinder has a surface area of ${A} square inches. What is the surface area of the larger cylinder, in square inches?`, ...spr(A * k * k),
            explanation: `Areas scale by the <b>square</b> of the length factor: ${k}<sup>2</sup> = ${k * k}.<br>${A} × ${k * k} = <b>${A * k * k}</b>.` }); },
        (t) => { let a; let b; do { a = t.int(1, 4); b = t.int(2, 6); } while (a >= b || gcd(a, b) !== 1); const right = `${a}:${b}`;
          const c = mc(t, right, [`${a ** 3}:${b ** 3}`, `${a * a}:${b * b}`, `${b}:${a}`]);
          return Q(AV, 'Scale factors', 'Hard', { how: DS.calc([`(${a ** 3})^{\\frac{1}{3}}`, `(${b ** 3})^{\\frac{1}{3}}`], b, `Take the cube root of each volume number. The first line shows ${a};`), prompt: `Two similar cones have volumes in the ratio ${a ** 3}:${b ** 3}. What is the ratio of their heights?`, ...c,
            explanation: `Volumes scale by the <b>cube</b> of the length ratio.<br>Take cube roots: ∛${a ** 3} : ∛${b ** 3} = <b>${right}</b>.` }); },
      ],
    },
    [LA]: {
      'Angles on lines': [
        (t) => { const x = t.int(10, 35); const a = t.int(2, 4); const c = t.int(a + 1, 6); const b = t.int(-10, 30); const d = (a - c) * x + b; const ang = a * x + b; if (ang <= 10 || ang >= 170) return null;
          return Q(LA, 'Angles on lines', 'Easy', { how: DS.solve(`${a}a${sl(b)}`, `${c}a${sl(d)}`, x), prompt: `Two lines intersect, forming a pair of vertical angles that measure (${a}${X}${b < 0 ? ` − ${-b}` : ` + ${b}`})° and (${c}${X}${d < 0 ? ` − ${-d}` : ` + ${d}`})°. What is the value of ${X}?`, ...spr(x),
            explanation: `Vertical angles are equal: ${a}${X}${b < 0 ? ` − ${-b}` : ` + ${b}`} = ${c}${X}${d < 0 ? ` − ${-d}` : ` + ${d}`}.<br>${c - a}${X} = ${num(b - d)}, so ${X} = <b>${x}</b>.` }); },
        (t) => { const [p, q, r] = t.pick([[1, 2, 3], [2, 3, 4], [1, 3, 5], [3, 4, 5], [1, 4, 7]]); const k = 180 / (p + q + r); if (!Number.isInteger(k)) return null;
          return Q(LA, 'Angles on lines', 'Easy', { how: DS.solve(`${p}k+${q}k+${r}k`, '180', k, { p: 'k', then: `${r}k`, thenVal: r * k }), prompt: `Three angles together form a straight line. Their measures are in the ratio ${p}:${q}:${r}. What is the measure, in degrees, of the largest angle?`, ...spr(r * k),
            explanation: `Angles on a straight line add to 180°. There are ${p} + ${q} + ${r} = ${p + q + r} parts, so each part is 180 ÷ ${p + q + r} = ${k}°.<br>Largest: ${r} × ${k} = <b>${r * k}</b>°.` }); },
        (t) => { const a = t.int(60, 110); const b = t.int(50, 100); const c = t.int(40, 80); const d = 360 - a - b - c; if (d <= 20) return null;
          return Q(LA, 'Angles on lines', 'Medium', { how: DS.calc([`360-${a}-${b}-${c}`], d), prompt: `Four rays share an endpoint and divide the full turn around that point into four angles. Three of the angles measure ${a}°, ${b}°, and ${c}°. What is the measure, in degrees, of the fourth angle?`, ...spr(d),
            explanation: `Angles all the way around a point add to 360°.<br>360 − ${a} − ${b} − ${c} = <b>${d}</b>°.` }); },
      ],
      'Parallel lines & transversals': [
        (t) => { const x = t.int(15, 40); const a = t.int(3, 6); const c = t.int(1, a - 1); const b = t.int(-30, 10); const d = (a - c) * x + b; const ang = a * x + b; if (ang <= 15 || ang >= 165) return null;
          return Q(LA, 'Parallel lines & transversals', 'Medium', { how: DS.solve(`${a}a${sl(b)}`, `${c}a${sl(d)}`, x), prompt: `Two parallel lines are cut by a transversal. A pair of alternate interior angles measure (${a}${X}${b < 0 ? ` − ${-b}` : ` + ${b}`})° and (${c === 1 ? '' : c}${X}${d < 0 ? ` − ${-d}` : ` + ${d}`})°. What is the value of ${X}?`, ...spr(x),
            explanation: `Alternate interior angles are equal when lines are parallel.<br>${a}${X}${b < 0 ? ` − ${-b}` : ` + ${b}`} = ${c === 1 ? '' : c}${X}${d < 0 ? ` − ${-d}` : ` + ${d}`}, so ${a - c === 1 ? '' : a - c}${X} = ${num(d - b)} and ${X} = <b>${x}</b>.` }); },
        (t) => { const a = t.int(35, 80); const right = 180 - a;
          return Q(LA, 'Parallel lines & transversals', 'Easy', { prompt: `Lines ${v('p')} and ${v('q')} are parallel and are cut by a transversal. One of the acute angles formed measures ${a}°. What is the measure, in degrees, of each obtuse angle formed?`, ...spr(right),
            explanation: `A transversal across parallel lines makes only two angle sizes, and an acute and an obtuse angle form a linear pair.<br>180 − ${a} = <b>${right}</b>°.` }); },
      ],
      'Triangle angle sums': [
        (t) => { const [p, q, r] = t.pick([[2, 3, 4], [1, 2, 3], [3, 4, 5], [1, 1, 2], [2, 3, 5], [4, 5, 6]]); const k = 180 / (p + q + r); if (!Number.isInteger(k)) return null;
          return Q(LA, 'Triangle angle sums', 'Medium', { how: DS.solve(`${p}k+${q}k+${r}k`, '180', k, { p: 'k', then: `${r}k`, thenVal: r * k }), prompt: `The measures of the angles of a triangle are in the ratio ${p}:${q}:${r}. What is the measure, in degrees, of the largest angle?`, ...spr(r * k),
            explanation: `The angles add to 180°, split into ${p + q + r} equal parts of ${k}°.<br>Largest: ${r} × ${k} = <b>${r * k}</b>°.` }); },
        (t) => { const ext = t.int(100, 150); const a = t.int(30, ext - 30);
          return Q(LA, 'Triangle angle sums', 'Medium', { how: DS.calc([`${ext}-${a}`], ext - a), prompt: `An exterior angle of a triangle measures ${ext}°. One of the two interior angles not adjacent to it measures ${a}°. What is the measure, in degrees, of the other non-adjacent interior angle?`, ...spr(ext - a),
            explanation: `An exterior angle equals the sum of the two remote interior angles.<br>${ext} − ${a} = <b>${ext - a}</b>°.` }); },
        (t) => { const x = t.int(20, 45); const k = t.int(5, 30); if (x + 2 * x + x + k !== 180) { const kk = 180 - 4 * x; if (kk <= 0 || kk > 60) return null;
          return Q(LA, 'Triangle angle sums', 'Easy', { how: DS.solve(`a+2a+a+${kk}`, '180', x), prompt: `The angles of a triangle measure ${X}°, 2${X}°, and (${X} + ${kk})°. What is the value of ${X}?`, ...spr(x),
            explanation: `${X} + 2${X} + ${X} + ${kk} = 180, so 4${X} = ${180 - kk}.<br>${X} = <b>${x}</b>.` }); } return null; },
      ],
      'Isosceles & equilateral triangles': [
        (t) => { const b = t.pick([35, 40, 45, 50, 55, 65, 70, 75]);
          return Q(LA, 'Isosceles & equilateral triangles', 'Easy', { how: DS.calc([`180-2\\cdot${b}`], 180 - 2 * b), prompt: `In an isosceles triangle, each base angle measures ${b}°. What is the measure, in degrees, of the vertex angle?`, ...spr(180 - 2 * b),
            explanation: `The two base angles are equal, so together they use 2 × ${b} = ${2 * b}°.<br>Vertex angle: 180 − ${2 * b} = <b>${180 - 2 * b}</b>°.` }); },
        (t) => { const x = t.int(3, 9); const a = t.int(2, 4); const b = t.int(1, 6); const c = a + 1; const d = c * x - (a * x + b); if (d <= 0) return null; const leg = a * x + b; const base = t.int(2, 2 * leg - 1);
          return Q(LA, 'Isosceles & equilateral triangles', 'Medium', { how: DS.solve(`${a}a+${b}`, `${c}a-${d}`, x, { then: `2(${a}a+${b})+${base}`, thenVal: 2 * leg + base }), prompt: `In isosceles triangle ${v('ABC')}, the two equal sides ${v('AB')} and ${v('AC')} have lengths ${a}${X} + ${b} and ${c}${X} − ${d}. The base ${v('BC')} has length ${base}. What is the perimeter of the triangle?`, ...spr(2 * leg + base),
            explanation: `Set the equal sides equal: ${a}${X} + ${b} = ${c}${X} − ${d}, so ${X} = ${x}.<br>Each equal side is ${leg}, so the perimeter is ${leg} + ${leg} + ${base} = <b>${2 * leg + base}</b>.` }); },
      ],
      'Similar triangles': [
        (t) => { const hP = t.pick([5, 6]); const sP = t.pick([3, 4, 8]); const sT = sP * t.int(3, 7); const hT = (hP * sT) / sP;
          return Q(LA, 'Similar triangles', 'Easy', { how: DS.solve(`\\frac{${hP}}{${sP}}`, `\\frac{h}{${sT}}`, hT, { p: 'h' }), prompt: `At the same time of day, a ${hP}-foot-tall person casts a shadow ${sP} feet long and a tree casts a shadow ${sT} feet long. How tall is the tree, in feet?`, ...spr(hT),
            explanation: `The sun makes similar right triangles, so height/shadow is the same: ${hP}/${sP} = ${v('h')}/${sT}.<br>${v('h')} = ${hP} × ${sT} ÷ ${sP} = <b>${hT}</b>.` }); },
        (t) => { const ad = t.int(2, 6); const db = t.int(2, 8); const de = t.int(3, 9); const bc = (de * (ad + db)) / ad; if (!Number.isInteger(bc * 2)) return null;
          return Q(LA, 'Similar triangles', 'Hard', { how: DS.solve(`\\frac{${ad}}{${ad + db}}`, `\\frac{${de}}{b}`, bc, { p: 'b', note: 'Similar triangles ADE and ABC: AD/AB = DE/BC.' }), prompt: `In triangle ${v('ABC')}, point ${v('D')} is on side ${v('AB')} and point ${v('E')} is on side ${v('AC')} so that ${v('DE')} is parallel to ${v('BC')}. If ${v('AD')} = ${ad}, ${v('DB')} = ${db}, and ${v('DE')} = ${de}, what is the length of ${v('BC')}?`, ...spr(bc),
            explanation: `${v('DE')} ∥ ${v('BC')} makes triangle ${v('ADE')} similar to triangle ${v('ABC')}.<br>${v('AB')} = ${ad} + ${db} = ${ad + db}, so the scale factor is ${ad + db}/${ad}.<br>${v('BC')} = ${de} × ${ad + db}/${ad} = <b>${dec(bc)}</b>. (Using ${v('DB')} instead of ${v('AB')} is the trap.)` }); },
        (t) => { let a; let b; do { a = t.int(1, 4); b = t.int(2, 6); } while (a >= b || gcd(a, b) !== 1); const A = a * a * t.int(2, 6);
          return Q(LA, 'Similar triangles', 'Hard', { how: DS.calc([`${A}\\cdot\\frac{${b}^2}{${a}^2}`], (A * b * b) / (a * a)), prompt: `Two similar triangles have corresponding sides in the ratio ${a}:${b}. The area of the smaller triangle is ${A}. What is the area of the larger triangle?`, ...spr((A * b * b) / (a * a)),
            explanation: `Areas of similar figures are in the ratio of the <b>squares</b> of the sides: ${a * a}:${b * b}.<br>${A} × ${b * b}/${a * a} = <b>${(A * b * b) / (a * a)}</b>.` }); },
      ],
    },
    [RT]: {
      'Pythagorean theorem': [
        (t) => { const [a, b, c] = t.pick([[5, 12, 13], [6, 8, 10], [9, 12, 15], [8, 15, 17], [7, 24, 25]]);
          return Q(RT, 'Pythagorean theorem', 'Easy', { how: DS.calc([`\\sqrt{${c}^2-${a}^2}`], b), prompt: `A ${c}-foot ladder leans against a vertical wall. The bottom of the ladder is ${a} feet from the base of the wall. How high up the wall, in feet, does the top of the ladder reach?`, ...spr(b),
            explanation: `The ladder is the hypotenuse: ${a}<sup>2</sup> + ${v('h')}<sup>2</sup> = ${c}<sup>2</sup>.<br>${v('h')}<sup>2</sup> = ${c * c} − ${a * a} = ${b * b}, so ${v('h')} = <b>${b}</b>.` }); },
        (t) => { const [a, b, c] = t.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10]]); const x1 = t.int(-5, 4); const y1 = t.int(-5, 4); const sx = t.pick([1, -1]); const sy = t.pick([1, -1]);
          return Q(RT, 'Pythagorean theorem', 'Medium', { how: DS.calc([`\\sqrt{(${x1 + sx * a}-(${x1}))^2+(${y1 + sy * b}-(${y1}))^2}`], c), prompt: `What is the distance between the points (${num(x1)}, ${num(y1)}) and (${num(x1 + sx * a)}, ${num(y1 + sy * b)}) in the ${X}${Y}-plane?`, ...spr(c),
            explanation: `The horizontal change is ${a} and the vertical change is ${b}.<br>Distance = √(${a}<sup>2</sup> + ${b}<sup>2</sup>) = √${c * c} = <b>${c}</b>.` }); },
        (t) => { const [w, hh, d] = t.pick([[40, 30, 50], [48, 36, 60], [32, 24, 40], [24, 18, 30]]);
          return Q(RT, 'Pythagorean theorem', 'Medium', { how: DS.calc([`\\sqrt{${d}^2-${w}^2}`], hh), prompt: `A rectangular TV screen has a diagonal of ${d} inches and a width of ${w} inches. What is the height of the screen, in inches?`, ...spr(hh),
            explanation: `The width, height, and diagonal form a right triangle: ${w}<sup>2</sup> + ${v('h')}<sup>2</sup> = ${d}<sup>2</sup>.<br>${v('h')}<sup>2</sup> = ${d * d} − ${w * w} = ${hh * hh}, so ${v('h')} = <b>${hh}</b>.` }); },
        (t) => { const [half, hh, leg] = t.pick([[6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
          return Q(RT, 'Pythagorean theorem', 'Medium', { how: DS.calc([`\\sqrt{${leg}^2-${half}^2}`], hh, 'The height splits the base in half:'), prompt: `An isosceles triangle has two sides of length ${leg} and a base of length ${2 * half}. What is the height of the triangle drawn to the base?`, ...spr(hh),
            explanation: `The height splits the base in half, making a right triangle with legs ${half} and ${v('h')} and hypotenuse ${leg}.<br>${v('h')} = √(${leg * leg} − ${half * half}) = <b>${hh}</b>.` }); },
      ],
      'Special right triangles': [
        (t) => { const s = t.int(3, 15); const right = `${s}√2`;
          const c = mc(t, right, [`${s}√3`, `${2 * s}`, `${s * s}`]);
          return Q(RT, 'Special right triangles', 'Easy', { how: DS.calc([`\\sqrt{${s}^2+${s}^2}`, `${s}\\sqrt{2}`], r3(s * Math.SQRT2), 'Both lines show the same decimal, so the diagonal is the matching choice:'), prompt: `What is the length of a diagonal of a square with side length ${s}?`, ...c,
            explanation: `A diagonal splits the square into two 45°-45°-90° triangles, where the hypotenuse is leg × √2.<br>Diagonal = <b>${right}</b>.` }); },
        (t) => { const s = t.int(2, 12);
          return Q(RT, 'Special right triangles', 'Medium', { how: DS.calc([`2\\cdot\\frac{${s}\\sqrt{3}}{\\sqrt{3}}`], 2 * s, 'Short leg = long leg ÷ √3, and the hypotenuse is twice the short leg:'), prompt: `In a 30°-60°-90° triangle, the side opposite the 60° angle has length ${s}√3. What is the length of the hypotenuse?`, ...spr(2 * s),
            explanation: `In a 30°-60°-90° triangle the sides are ${v('x')}, ${v('x')}√3, and 2${v('x')}.<br>${v('x')}√3 = ${s}√3, so ${v('x')} = ${s} and the hypotenuse is <b>${2 * s}</b>.` }); },
        (t) => { const s = 2 * t.int(1, 6); const right = `${(s * s) / 4}√3`;
          const c = mc(t, right, [`${(s * s) / 2}√3`, `${s * s}`, `${(s * s) / 2}`]);
          return Q(RT, 'Special right triangles', 'Hard', { how: DS.calc([`\\frac{\\sqrt{3}}{4}\\cdot${s}^2`, `${(s * s) / 4}\\sqrt{3}`], r3((Math.sqrt(3) / 4) * s * s), 'Both lines match, so that is the area:'), prompt: `What is the area of an equilateral triangle with side length ${s}?`, ...c,
            explanation: `The height splits it into two 30°-60°-90° triangles, so the height is ${s / 2}√3.<br>Area = (1/2)(${s})(${s / 2}√3) = <b>${right}</b>.` }); },
      ],
      'Trig ratios': [
        (t) => { const [o, a, hyp] = t.pick([[3, 4, 5], [4, 3, 5], [7, 24, 25], [24, 7, 25]]); const k = t.int(2, 4); const ratio = dec(o / hyp); // sin values that are exact decimals
          return Q(RT, 'Trig ratios', 'Medium', { how: DS.calc([`${ratio}\\cdot${hyp * k}`], o * k, 'Opposite = sin(A) × hypotenuse:'), prompt: `In right triangle ${v('ABC')}, angle ${v('C')} is the right angle, the hypotenuse ${v('AB')} has length ${hyp * k}, and sin(${v('A')}) = ${ratio}. What is the length of ${v('BC')}?`, ...spr(o * k),
            explanation: `sin(${v('A')}) = opposite/hypotenuse = ${v('BC')}/${hyp * k}.<br>${v('BC')} = ${ratio} × ${hyp * k} = <b>${o * k}</b>.` }); },
        (t) => { const [o, a, hyp] = t.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]); const right = fr(o, hyp);
          const c = mc(t, right, [fr(a, hyp), fr(hyp, o), fr(a, o)]);
          return Q(RT, 'Trig ratios', 'Medium', { how: DS.calc([`\\sin(\\arctan(\\frac{${o}}{${a}}))`, `\\frac{${o}}{${hyp}}`], r3(o / hyp), 'arctan turns the tangent back into the angle, and sin of that angle is the answer. Both lines match:'), prompt: `In a right triangle, angle ${v('A')} is acute and tan(${v('A')}) = ${fr(o, a)}. What is sin(${v('A')})?`, ...c,
            explanation: `tan = opposite/adjacent, so take opposite = ${o} and adjacent = ${a}.<br>Hypotenuse = √(${o * o} + ${a * a}) = ${hyp}.<br>sin(${v('A')}) = opposite/hypotenuse = <b>${right}</b>.` }); },
        (t) => { const r = t.int(1, 4); const run = r * t.int(3, 6); const right = fr(r, run);
          const c = mc(t, right, [fr(run, r), fr(r, run + r), fr(run - r, run)]);
          return Q(RT, 'Trig ratios', 'Easy', { how: DS.calc([`\\frac{${r}}{${run}}`], r3(r / run), 'tan = rise ÷ run. Compare the decimal with each choice:'), prompt: `A wheelchair ramp rises ${r} feet over a horizontal distance of ${run} feet. What is the tangent of the angle the ramp makes with the ground?`, ...c,
            explanation: `tan = opposite/adjacent = rise/run.<br>${r}/${run} = <b>${right}</b>.` }); },
      ],
      'Complementary angles': [
        (t) => { const a = t.int(2, 4); const b = t.int(1, 3); const x = t.int(8, 20); const p = t.int(-10, 10); const q = 90 - (a * x + p) - b * x; const A = a * x + p; const B = b * x + q; if (A <= 5 || B <= 5) return null;
          return Q(RT, 'Complementary angles', 'Medium', { how: DS.solve(`${a}a${sl(p)}+${b}a${sl(q)}`, '90', x, { note: 'The two acute angles of a right triangle add to 90°.' }), prompt: `In right triangle ${v('ABC')}, angle ${v('C')} is the right angle, angle ${v('A')} measures (${a}${X}${p < 0 ? ` − ${-p}` : p > 0 ? ` + ${p}` : ''})°, and angle ${v('B')} measures (${b === 1 ? '' : b}${X}${q < 0 ? ` − ${-q}` : q > 0 ? ` + ${q}` : ''})°. What is the value of ${X}?`, ...spr(x),
            explanation: `The two acute angles of a right triangle add to 90°.<br>${a + b}${X}${p + q < 0 ? ` − ${-(p + q)}` : p + q > 0 ? ` + ${p + q}` : ''} = 90, so ${X} = <b>${x}</b>.` }); },
        (t) => { const a = t.int(15, 75); if (a === 45) return null; const right = `cos(${90 - a}°)`;
          const c = mc(t, right, [`cos(${a}°)`, `sin(${90 - a}°)`, `cos(${180 - a}°)`]);
          return Q(RT, 'Complementary angles', 'Easy', { how: DS.calc([`\\sin(${a}\\cdot\\frac{\\pi}{180})`, `\\cos(${90 - a}\\cdot\\frac{\\pi}{180})`], r3(Math.sin((a * Math.PI) / 180)), 'Both lines show the same value:'), prompt: `Which of the following is equal to sin(${a}°)?`, ...c,
            explanation: `The sine of an angle equals the cosine of its complement: sin(${v('x')}°) = cos(90° − ${v('x')}°).<br>sin(${a}°) = <b>${right}</b>.` }); },
      ],
    },
    [CI]: {
      'Circumference & area': [
        (t) => { const d = 2 * t.int(2, 10); const right = pi((d / 2) ** 2);
          const c = mc(t, right, [pi(d * d), pi(d), pi(d / 2)]);
          return Q(CI, 'Circumference & area', 'Easy', { how: DS.calc([`(\\frac{${d}}{2})^2`], (d / 2) ** 2, 'Area = πr² with r = half the diameter. Leave out π, since the choices are written with π:'), prompt: `A circle has a diameter of ${d}. What is the area of the circle?`, ...c,
            explanation: `The radius is half the diameter: ${d / 2}.<br>Area = π${v('r')}<sup>2</sup> = π(${d / 2})<sup>2</sup> = <b>${right}</b>. Using the diameter as the radius gives ${pi(d * d)}.` }); },
        (t) => { const r = t.int(3, 12); const right = pi(2 * r);
          const c = mc(t, right, [pi(r), pi(r * r / 2 % 1 ? r * r : r * r / 2), pi(4 * r)]);
          return Q(CI, 'Circumference & area', 'Medium', { how: DS.solve('r^2', `${r * r}`, r, { p: 'r', note: 'π cancels from πr² = (number)π.', then: '2r', thenVal: 2 * r }), prompt: `A circle has an area of ${pi(r * r)} square units. What is the circumference of the circle?`, ...c,
            explanation: `π${v('r')}<sup>2</sup> = ${pi(r * r)}, so ${v('r')}<sup>2</sup> = ${r * r} and ${v('r')} = ${r}.<br>Circumference = 2π${v('r')} = <b>${right}</b>.` }); },
        (t) => { const d = t.pick([2, 3, 4]); const n = t.pick([25, 40, 50, 100]);
          return Q(CI, 'Circumference & area', 'Medium', { how: DS.calc([`\\frac{${d * n}\\pi}{${d}\\pi}`], n, 'Distance ÷ circumference:'), prompt: `A bicycle wheel has a diameter of ${d} feet. How many complete turns does the wheel make while the bicycle travels ${pi(d * n)} feet?`, ...spr(n),
            explanation: `One turn covers one circumference: π × ${d} = ${pi(d)} feet.<br>${pi(d * n)} ÷ ${pi(d)} = <b>${n}</b> turns.` }); },
      ],
      'Arcs & sectors': [
        (t) => { const r = t.pick([6, 9, 12, 18]); const ang = t.pick([30, 40, 60, 120]); const k = (2 * r * ang) / 360; if (!Number.isInteger(k)) return null;
          return Q(CI, 'Arcs & sectors', 'Medium', { how: DS.solve(`\\frac{a}{360}\\cdot2\\pi\\cdot${r}`, `${k}\\pi`, ang), prompt: `In a circle with radius ${r}, an arc has length ${pi(k)}. What is the measure, in degrees, of the central angle that intercepts the arc?`, ...spr(ang),
            explanation: `The full circumference is ${pi(2 * r)}. The arc is ${pi(k)}/${pi(2 * r)} = ${fr(k, 2 * r)} of the circle.<br>${fr(k, 2 * r)} × 360° = <b>${ang}</b>°.` }); },
        (t) => { const r = t.pick([4, 6, 8, 12]); const ang = t.pick([45, 60, 90, 120]); const k = (r * r * ang) / 360; if (!Number.isInteger(k)) return null;
          return Q(CI, 'Arcs & sectors', 'Medium', { how: DS.solve(`\\frac{a}{360}\\cdot\\pi\\cdot${r}^2`, `${k}\\pi`, ang), prompt: `A sector of a circle with radius ${r} has an area of ${pi(k)}. What is the measure, in degrees, of the sector's central angle?`, ...spr(ang),
            explanation: `The whole circle's area is ${pi(r * r)}. The sector is ${pi(k)}/${pi(r * r)} = ${fr(k, r * r)} of it.<br>${fr(k, r * r)} × 360° = <b>${ang}</b>°.` }); },
      ],
      Radians: [
        (t) => { const [deg, n, d] = t.pick([[135, 3, 4], [150, 5, 6], [120, 2, 3], [225, 5, 4], [300, 5, 3], [210, 7, 6]]); const right = `${n}π/${d}`;
          const c = mc(t, right, [`${d}π/${n}`, `${n}π/${d * 2}`, `${deg}π`]);
          return Q(CI, 'Radians', 'Easy', { how: DS.calc([`${deg}\\cdot\\frac{\\pi}{180}`, `\\frac{${n}\\pi}{${d}}`], r3((deg * Math.PI) / 180), 'Both lines show the same decimal:'), prompt: `What is ${deg}° in radians?`, ...c,
            explanation: `Multiply by π/180: ${deg} × π/180 = ${deg}π/180.<br>Simplify: <b>${right}</b>.` }); },
        (t) => { const r = t.int(3, 12); const th = t.pick([0.5, 1.2, 1.5, 2, 2.5]);
          return Q(CI, 'Radians', 'Easy', { how: DS.calc([`${r}\\cdot${th}`], r3(r * th), 'Arc length = radius × angle (in radians):'), prompt: `A circle has a radius of ${r} centimeters. What is the length, in centimeters, of an arc intercepted by a central angle of ${th} radians?`, ...spr(Math.round(r * th * 100) / 100),
            explanation: `With the angle in radians, arc length = ${v('r')}θ.<br>${r} × ${th} = <b>${dec(r * th)}</b>.` }); },
      ],
      'Circle equations': [
        (t) => { const a = t.nonzero(-6, 6); const b = t.nonzero(-6, 6); const r = t.int(2, 9); const right = circ(a, b, r * r);
          const c = mc(t, right, [circ(-a, -b, r * r), circ(a, b, r), circ(-a, b, r * r)]);
          return Q(CI, 'Circle equations', 'Easy', { how: DS.graph([`(x${sl(-a)})^2+(y${sl(-b)})^2=${r * r}`, `(${a},${b})`, `(${a + r},${b})`], `This is the correct choice: the circle is centered on the point (${a}, ${b}) and passes through (${a + r}, ${b}), ${r} units away.`), prompt: `Which equation represents a circle in the ${X}${Y}-plane with center (${num(a)}, ${num(b)}) and radius ${r}?`, ...c,
            explanation: `A circle with center (${v('h')}, ${v('k')}) and radius ${v('r')} is (${X} − ${v('h')})<sup>2</sup> + (${Y} − ${v('k')})<sup>2</sup> = ${v('r')}<sup>2</sup>.<br>So <b>${right}</b>. The signs inside flip, and the right side is ${r}<sup>2</sup> = ${r * r}, not ${r}.` }); },
        (t) => { const a = t.int(-4, 4); const b = t.int(-4, 4); const [p, q, r] = t.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10]]); const on = `(${num(a + p)}, ${num(b + q)})`;
          const c = mc(t, on, [`(${num(a + r)}, ${num(b + r)})`, `(${num(a + p)}, ${num(b - p)})`, `(${num(a - q)}, ${num(b + q + 1)})`]);
          return Q(CI, 'Circle equations', 'Medium', { how: DS.graph([`(x${sl(-a)})^2+(y${sl(-b)})^2=${r * r}`, `(${a + p},${b + q})`], `The point (${a + p}, ${b + q}) sits exactly on the circle. Plot the other choices to see they miss it.`), prompt: `Which point lies on the circle ${circ(a, b, r * r)}?`, ...c,
            explanation: `A point is on the circle if its distance from the center (${num(a)}, ${num(b)}) is ${r}.<br>For ${on}: the changes are ${p} and ${q}, and √(${p * p} + ${q * q}) = ${r} ✓. The other points are not ${r} units from the center.` }); },
        (t) => { const a = t.nonzero(-6, 6); const b = t.nonzero(-6, 6); const r = t.int(2, 8); const D = -2 * a; const E = -2 * b; const F = a * a + b * b - r * r; const right = `(${num(a)}, ${num(b)})`;
          const c = mc(t, right, [`(${num(-a)}, ${num(-b)})`, `(${num(D)}, ${num(E)})`, `(${num(b)}, ${num(a)})`]);
          const lin = (k, name) => (k ? (k > 0 ? ` + ${k}${name}` : ` − ${-k}${name}`) : '');
          return Q(CI, 'Circle equations', 'Hard', { how: DS.graph([`x^2+y^2${D ? `${sl(D)}x` : ''}${E ? `${sl(E)}y` : ''}=${-F}`, `(${a},${b})`], `Desmos draws the circle, and the point (${a}, ${b}) sits right at its center.`), prompt: `What is the center of the circle ${X}<sup>2</sup> + ${Y}<sup>2</sup>${lin(D, X)}${lin(E, Y)} = ${num(-F)} in the ${X}${Y}-plane?`, ...c,
            explanation: `Complete the square in each variable: half of ${num(D)} is ${num(D / 2)} and half of ${num(E)} is ${num(E / 2)}.<br>(${sh(a)})<sup>2</sup> + (${sh(b, Y)})<sup>2</sup> = ${r * r}.<br>Center: <b>${right}</b> (radius ${r}).` }); },
        (t) => { const a = t.nonzero(-6, 6); const b = t.nonzero(-6, 6); const right = circ(a, b, b * b);
          const c = mc(t, right, [circ(a, b, a * a), circ(a, b, Math.abs(b)), circ(-a, -b, b * b)]); if (Math.abs(a) === Math.abs(b)) return null;
          return Q(CI, 'Circle equations', 'Hard', { how: DS.graph([`(x${sl(-a)})^2+(y${sl(-b)})^2=${b * b}`], `This is the correct choice: the circle just touches the x-axis at (${a}, 0).`), prompt: `A circle in the ${X}${Y}-plane has its center at (${num(a)}, ${num(b)}) and is tangent to the ${X}-axis (it touches the ${X}-axis at exactly one point). Which equation represents the circle?`, ...c,
            explanation: `Touching the ${X}-axis means the radius equals the distance from the center to the ${X}-axis, which is |${num(b)}| = ${Math.abs(b)}.<br>So ${v('r')}<sup>2</sup> = ${b * b}: <b>${right}</b>.` }); },
      ],
    },
  };
});
