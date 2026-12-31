// Problem-Solving & Data Analysis variations (one distinct problem each; see js/variants-algebra.js).
APEX_GEN.variants('psda', (h) => {
  const { Q, num, money, v, mc, spr, gcd, fracHtml, FIRST } = h;
  const RR = 'Ratios, rates & proportions'; const PC = 'Percentages'; const OV = 'One-variable data'; const TV = 'Two-variable data';
  const PR = 'Probability'; const IM = 'Inference & margin of error'; const EV = 'Evaluating statistical claims';
  const X = v('x'); const Y = v('y');
  const dec = (n) => String(Math.round(n * 100) / 100);
  const usd = (n) => `$${n.toFixed(2)}`;
  const fr = (n, d) => fracHtml(n, d);
  const fmt = (n) => h.grp(n);
  // Desmos walkthrough helpers (LaTeX uses plain - signs, never num()).
  const { DS, dtable, dk } = h;
  const sl = (n) => (n < 0 ? `${n}` : `+${n}`);
  const r3 = (n) => Math.round(n * 1000) / 1000;
  const OP = (f, list) => `\\operatorname{${f}}([${list.join(',')}])`;
  const sortN = (a) => [...a].sort((p, q) => p - q);
  const median = (a) => { const s = sortN(a); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const twoWay = (rows, cols, cells) => { const rt = cells.map((r) => r[0] + r[1]); const ct = [0, 1].map((j) => cells[0][j] + cells[1][j]); const tot = rt[0] + rt[1];
    return `<table class="data-table"><thead><tr><th></th><th>${cols[0]}</th><th>${cols[1]}</th><th>Total</th></tr></thead><tbody>${rows.map((r, i) => `<tr><th>${r}</th><td>${cells[i][0]}</td><td>${cells[i][1]}</td><td>${rt[i]}</td></tr>`).join('')}<tr><th>Total</th><td>${ct[0]}</td><td>${ct[1]}</td><td>${tot}</td></tr></tbody></table>`; };

  return {
    [RR]: {
      Proportions: [
        (t) => { const s0 = t.pick([4, 6, 8]); const c0 = t.pick([1.5, 2, 2.5, 3]); const s1 = t.pick([10, 12, 14, 18, 20]); const ans = (c0 * s1) / s0; if (!Number.isInteger(ans * 4) || s1 === s0) return null;
          return Q(RR, 'Proportions', 'Easy', { how: DS.solve(`\\frac{${c0}}{${s0}}`, `\\frac{a}{${s1}}`, ans), prompt: `A recipe that makes ${s0} servings uses ${dec(c0)} cups of rice. At this rate, how many cups of rice are needed to make ${s1} servings?`, ...spr(ans),
            explanation: `Rice per serving: ${dec(c0)} ÷ ${s0} = ${dec(c0 / s0)} cup.<br>For ${s1} servings: ${dec(c0 / s0)} × ${s1} = <b>${dec(ans)}</b> cups. (Or set up ${dec(c0)}/${s0} = ${X}/${s1}.)` }); },
        (t) => { let a; let b; do { a = t.int(2, 7); b = t.int(2, 9); } while (a === b || gcd(a, b) !== 1); const k = t.int(4, 12); const tot = (a + b) * k;
          return Q(RR, 'Proportions', 'Medium', { how: DS.solve(`${a}k+${b}k`, `${tot}`, k, { p: 'k', note: 'k is the size of one part of the ratio.', then: `${b}k`, thenVal: b * k }), prompt: `The ratio of boys to girls in a school band is ${a} to ${b}. There are ${tot} students in the band. How many girls are in the band?`, ...spr(b * k),
            explanation: `The ratio has ${a} + ${b} = ${a + b} parts in all, so each part is ${tot} ÷ ${a + b} = ${k} students.<br>Girls are ${b} parts: ${b} × ${k} = <b>${b * k}</b>.` }); },
        (t) => { const [p, q] = t.pick([[3, 4], [5, 8], [2, 5], [7, 10], [4, 9], [3, 8]]); const d = q * t.int(2, 5); const x = (p * d) / q;
          return Q(RR, 'Proportions', 'Easy', { how: DS.solve(`\\frac{a}{${d}}`, `\\frac{${p}}{${q}}`, x), prompt: `If ${X}/${d} = ${p}/${q}, what is the value of ${X}?`, ...spr(x),
            explanation: `Cross-multiply: ${q}${X} = ${p} × ${d} = ${p * d}.<br>${X} = ${p * d} ÷ ${q} = <b>${x}</b>.` }); },
        (t) => { const a = t.int(2, 4); const b = t.int(a + 1, 6); const add = t.int(2, 5) * (b - a); const k = add / (b - a); if (gcd(a, b) !== 1) return null;
          return Q(RR, 'Proportions', 'Hard', { how: DS.solve(`${a}k+${add}`, `${b}k`, k, { p: 'k', then: `${b}k`, thenVal: b * k }), prompt: `A bag holds red and blue marbles in a ratio of ${a} to ${b}. After ${add} red marbles are added (and no blue marbles), the numbers of red and blue marbles are equal. How many blue marbles are in the bag?`, ...spr(b * k),
            explanation: `Write red = ${a}${v('k')} and blue = ${b}${v('k')}. After adding: ${a}${v('k')} + ${add} = ${b}${v('k')}.<br>${b - a}${v('k')} = ${add}, so ${v('k')} = ${k}.<br>Blue = ${b} × ${k} = <b>${b * k}</b>.` }); },
        (t) => { const n0 = t.int(3, 6); const unit = t.pick([1.25, 1.75, 2.5, 3.5]); const n1 = t.int(8, 15);
          return Q(RR, 'Proportions', 'Medium', { how: DS.calc([`\\frac{${(n0 * unit).toFixed(2)}}{${n0}}\\cdot${n1}`], r3(n1 * unit), 'Price of one notebook, times the number you want:'), prompt: `If ${n0} notebooks cost ${usd(n0 * unit)}, how much do ${n1} notebooks cost, in dollars, at the same price per notebook?`, ...spr(Math.round(n1 * unit * 100) / 100),
            explanation: `One notebook costs ${usd(n0 * unit)} ÷ ${n0} = ${usd(unit)}.<br>${n1} × ${usd(unit)} = <b>${usd(n1 * unit)}</b>.` }); },
      ],
      Rates: [
        (t) => { const p = t.pick([30, 36, 45, 48]); const m = t.pick([2, 3, 4]); const T = t.int(10, 25);
          return Q(RR, 'Rates', 'Easy', { how: DS.calc([`\\frac{${p}}{${m}}\\cdot${T}`], (p / m) * T, 'Pages per minute, times the minutes:'), prompt: `A printer prints ${p} pages in ${m} minutes. At this rate, how many pages can it print in ${T} minutes?`, ...spr((p / m) * T),
            explanation: `Rate: ${p} ÷ ${m} = ${dec(p / m)} pages per minute.<br>${dec(p / m)} × ${T} = <b>${dec((p / m) * T)}</b> pages.` }); },
        (t) => { const [a, b] = t.pick([[60, 40], [30, 60], [40, 60], [45, 90], [50, 75]]); const d = t.pick([60, 90, 120, 180]); const avg = (2 * a * b) / (a + b); if (!Number.isInteger(avg) || (d % a) || (d % b)) return null;
          return Q(RR, 'Rates', 'Hard', { how: DS.calc([`\\frac{${2 * d}}{\\frac{${d}}{${a}}+\\frac{${d}}{${b}}}`], avg, 'Average speed is total distance ÷ total time:'), prompt: `A driver travels ${d} miles to a town at an average speed of ${a} miles per hour and returns along the same road at ${b} miles per hour. What is the average speed, in miles per hour, for the whole round trip?`, ...spr(avg),
            explanation: `Time out: ${d}/${a} = ${d / a} h. Time back: ${d}/${b} = ${d / b} h.<br>Average speed = total distance ÷ total time = ${2 * d} ÷ ${d / a + d / b} = <b>${avg}</b>.<br>It is not (${a} + ${b})/2, because more time is spent at the slower speed.` }); },
        (t) => { const [a, b] = t.pick([[6, 3], [4, 12], [10, 15], [12, 6], [3, 6], [20, 5]]); const T = (a * b) / (a + b);
          return Q(RR, 'Rates', 'Hard', { how: DS.solve(`\\frac{t}{${a}}+\\frac{t}{${b}}`, '1', r3(T), { p: 't', note: 'In t hours the pipes fill t/A + t/B of the tank, and the tank is full at 1.' }), prompt: `Pipe A alone can fill a tank in ${a} hours. Pipe B alone can fill the same tank in ${b} hours. Working together at these rates, how many hours will the two pipes take to fill the tank?`, ...spr(T),
            explanation: `Rates add: Pipe A fills 1/${a} of the tank per hour and Pipe B fills 1/${b}.<br>Together: 1/${a} + 1/${b} = ${fr(a + b, a * b)} of the tank per hour.<br>Time = 1 ÷ ${fr(a + b, a * b)} = <b>${dec(T)}</b> hours.` }); },
        (t) => { const pa = t.pick([1.8, 2.4, 3.0]); const pb = Math.round((pa - t.pick([0.1, 0.2, 0.3])) * 100) / 100; const la = t.int(2, 4); const lb = la + t.int(1, 3);
          return Q(RR, 'Rates', 'Medium', { how: DS.calc([`\\left(\\frac{${(pa * la).toFixed(2)}}{${la}}-\\frac{${(pb * lb).toFixed(2)}}{${lb}}\\right)\\cdot100`], Math.round((pa - pb) * 100), 'Price per pound at A minus price per pound at B, times 100 cents:'), prompt: `Store A sells ${la} pounds of apples for ${usd(pa * la)}. Store B sells ${lb} pounds of the same apples for ${usd(pb * lb)}. How many cents less per pound are the apples at Store B?`, ...spr(Math.round((pa - pb) * 100)),
            explanation: `Unit prices: Store A ${usd(pa * la)} ÷ ${la} = ${usd(pa)} per pound; Store B ${usd(pb * lb)} ÷ ${lb} = ${usd(pb)} per pound.<br>Difference: ${usd(pa - pb)}, which is <b>${Math.round((pa - pb) * 100)}</b> cents.` }); },
        (t) => { const d = t.pick([300, 400]); const s = t.pick([60, 75, 80]); const km = t.pick([3, 6, 9]); const sec = (km * 1000) / (d / s); if (sec % 60) return null;
          return Q(RR, 'Rates', 'Medium', { how: DS.calc([`\\frac{${km * 1000}\\cdot${s}}{${d}\\cdot60}`], sec / 60, 'Total meters ÷ meters per second gives seconds; divide by 60 for minutes:'), prompt: `A runner covers ${d} meters in ${s} seconds. If the runner keeps this pace, how many minutes will it take to run ${km} kilometers?`, ...spr(sec / 60),
            explanation: `Speed: ${d} ÷ ${s} = ${dec(d / s)} meters per second.<br>${km} km = ${km * 1000} m, so the time is ${km * 1000} ÷ ${dec(d / s)} = ${sec} seconds.<br>${sec} ÷ 60 = <b>${sec / 60}</b> minutes.` }); },
      ],
      'Unit conversion': [
        (t) => { const a = t.pick([9, 12, 15, 18]); const b = t.pick([12, 15, 21, 24]); if ((a * b) % 9) return null;
          return Q(RR, 'Unit conversion', 'Hard', { how: DS.calc([`\\frac{${a}}{3}\\cdot\\frac{${b}}{3}`], (a * b) / 9, 'Convert each side to yards first:'), prompt: `A rectangular room measures ${a} feet by ${b} feet. What is the area of the room in square yards? (1 yard = 3 feet)`, ...spr((a * b) / 9),
            explanation: `Convert each side first: ${a} ft = ${a / 3} yd and ${b} ft = ${b / 3} yd.<br>Area = ${a / 3} × ${b / 3} = <b>${(a * b) / 9}</b> square yards.<br>Dividing ${a * b} square feet by 3 (instead of 9) is the common mistake: 1 square yard = 9 square feet.` }); },
        (t) => { const price = t.pick([3.2, 3.6, 4]); const mpg = t.pick([25, 30, 32, 40]); const miles = mpg * t.int(8, 16);
          return Q(RR, 'Unit conversion', 'Medium', { how: DS.calc([`\\frac{${miles}}{${mpg}}\\cdot${price}`], Math.round((miles / mpg) * price * 100) / 100, 'Gallons needed, times the price per gallon:'), prompt: `A car travels ${mpg} miles per gallon of gas, and gas costs ${usd(price)} per gallon. What is the cost, in dollars, of the gas needed for a ${miles}-mile trip?`, ...spr(Math.round((miles / mpg) * price * 100) / 100),
            explanation: `Gallons needed: ${miles} ÷ ${mpg} = ${miles / mpg}.<br>Cost: ${miles / mpg} × ${usd(price)} = <b>${usd((miles / mpg) * price)}</b>.` }); },
        (t) => { const kmh = t.pick([36, 54, 72, 90, 108]);
          return Q(RR, 'Unit conversion', 'Medium', { how: DS.calc([`\\frac{${kmh}\\cdot1000}{3600}`], kmh / 3.6, 'Meters per hour ÷ seconds per hour:'), prompt: `A train travels at ${kmh} kilometers per hour. What is this speed in meters per second?`, ...spr(kmh / 3.6),
            explanation: `${kmh} km/h = ${kmh} × 1,000 meters per 3,600 seconds.<br>${kmh * 1000} ÷ 3,600 = <b>${kmh / 3.6}</b> m/s.` }); },
        (t) => { const r = t.pick([0.8, 0.9, 1.25]); const usdAmt = t.int(4, 20) * 20; const foreign = Math.round(usdAmt * r * 100) / 100;
          return Q(RR, 'Unit conversion', 'Easy', { how: DS.solve(`${r}d`, `${foreign}`, usdAmt, { p: 'd' }), prompt: `On a certain day, 1 US dollar can be exchanged for ${r} euros. At this rate, how many US dollars can be exchanged for ${dec(foreign)} euros?`, ...spr(usdAmt),
            explanation: `Dollars = euros ÷ ${r}.<br>${dec(foreign)} ÷ ${r} = <b>${usdAmt}</b> dollars.` }); },
      ],
      'Scale & density': [
        (t) => { const s = t.pick([2, 4, 5, 8]); const a = t.int(2, 6); const b = t.int(3, 8);
          return Q(RR, 'Scale & density', 'Hard', { how: DS.calc([`(${a}\\cdot${s})(${b}\\cdot${s})`], a * s * b * s, 'Scale each side, then multiply:'), prompt: `On a floor plan, 1 inch represents ${s} feet. A rectangular room on the plan measures ${a} inches by ${b} inches. What is the actual area of the room, in square feet?`, ...spr(a * s * b * s),
            explanation: `Scale each side: ${a} in → ${a * s} ft and ${b} in → ${b * s} ft.<br>Area = ${a * s} × ${b * s} = <b>${a * s * b * s}</b> square feet. (Multiplying the plan's area by ${s} instead of ${s}<sup>2</sup> = ${s * s} is the trap.)` }); },
        (t) => { const aP = t.int(6, 15) * 1000; const aA = t.pick([20, 25, 30]); const bP = t.int(4, 12) * 1000; const bA = t.pick([8, 10, 16]); const da = aP / aA; const db = bP / bA; if (!Number.isInteger(da) || !Number.isInteger(db) || da === db) return null; const [hi, lo] = da > db ? ['A', 'B'] : ['B', 'A'];
          return Q(RR, 'Scale & density', 'Medium', { how: DS.calc([da > db ? `\\frac{${aP}}{${aA}}-\\frac{${bP}}{${bA}}` : `\\frac{${bP}}{${bA}}-\\frac{${aP}}{${aA}}`], Math.abs(da - db), 'Each density is people ÷ area:'), prompt: `Town A has ${fmt(aP)} residents in ${aA} square miles. Town B has ${fmt(bP)} residents in ${bA} square miles. How many more residents per square mile does Town ${hi} have than Town ${lo}?`, ...spr(Math.abs(da - db)),
            explanation: `Town A: ${fmt(aP)} ÷ ${aA} = ${da} per square mile. Town B: ${fmt(bP)} ÷ ${bA} = ${db} per square mile.<br>Difference: <b>${Math.abs(da - db)}</b>.` }); },
        (t) => { const [name, d] = t.pick([['gold', 19.3], ['silver', 10.5], ['copper', 8.9], ['aluminum', 2.7]]); const vol = t.pick([20, 40, 50, 60]);
          return Q(RR, 'Scale & density', 'Medium', { how: DS.solve(`${d}v`, `${Math.round(d * vol * 10) / 10}`, vol, { p: 'v', note: 'Mass = density × volume.' }), prompt: `The density of ${name} is ${d} grams per cubic centimeter. A solid ${name} bar has a mass of ${fmt(Math.round(d * vol * 10) / 10)} grams. What is the volume of the bar, in cubic centimeters?`, ...spr(vol),
            explanation: `Density = mass ÷ volume, so volume = mass ÷ density.<br>${Math.round(d * vol * 10) / 10} ÷ ${d} = <b>${vol}</b> cubic centimeters.` }); },
      ],
    },
    [PC]: {
      'Percent of a quantity': [
        (t) => { const w = t.pick([40, 50, 80, 120, 160, 200]); const p = t.pick([15, 20, 35, 45, 65]); const part = (p * w) / 100; if (!Number.isInteger(part)) return null;
          return Q(PC, 'Percent of a quantity', 'Easy', { how: DS.calc([`\\frac{${part}}{${w}}\\cdot100`], p), prompt: `${part} is what percent of ${w}?`, ...spr(p),
            explanation: `Percent = part ÷ whole × 100: ${part} ÷ ${w} = ${p / 100}.<br>${p / 100} × 100 = <b>${p}</b>%.` }); },
        (t) => { const p = t.pick([8, 12, 15, 24, 30]); const w = t.pick([150, 200, 250, 300, 400]); const part = (p * w) / 100; if (!Number.isInteger(part)) return null;
          return Q(PC, 'Percent of a quantity', 'Medium', { how: DS.solve(`${p / 100}n`, `${part}`, w, { p: 'n' }), prompt: `${part} is ${p}% of what number?`, ...spr(w),
            explanation: `${p}% of ${v('n')} is ${part}: ${p / 100}${v('n')} = ${part}.<br>${v('n')} = ${part} ÷ ${p / 100} = <b>${w}</b>.` }); },
        (t) => { const n = t.pick([20, 25, 30, 40]); const p = t.pick([60, 70, 75, 80, 85]); const pass = (n * p) / 100; if (!Number.isInteger(pass)) return null;
          return Q(PC, 'Percent of a quantity', 'Easy', { how: DS.calc([`${n}-${p / 100}\\cdot${n}`], n - pass), prompt: `In a class of ${n} students, ${p}% passed a quiz. How many students did <b>not</b> pass?`, ...spr(n - pass),
            explanation: `${100 - p}% did not pass: ${(100 - p) / 100} × ${n} = <b>${n - pass}</b>. (Or: ${pass} passed, and ${n} − ${pass} = ${n - pass}.)` }); },
        (t) => { const p = t.pick([120, 125, 150, 175, 250]); const yv = t.pick([20, 40, 60, 80]); const xv = (p * yv) / 100; if (!Number.isInteger(xv)) return null;
          return Q(PC, 'Percent of a quantity', 'Medium', { how: DS.calc([`${p / 100}\\cdot${yv}`], xv), prompt: `The value of ${X} is ${p}% of the value of ${Y}. If ${Y} = ${yv}, what is the value of ${X}?`, ...spr(xv),
            explanation: `${p}% means ${p / 100} times.<br>${X} = ${p / 100} × ${yv} = <b>${xv}</b>. A percent over 100 gives a value larger than ${Y}.` }); },
        (t) => { const a = t.pick([20, 40, 50, 60]); const b = t.pick([10, 25, 50, 75]); const n = t.pick([400, 800, 1200, 2000]); const ans = (a / 100) * (b / 100) * n; if (!Number.isInteger(ans)) return null;
          return Q(PC, 'Percent of a quantity', 'Medium', { how: DS.calc([`${a / 100}\\cdot${b / 100}\\cdot${n}`], ans), prompt: `What is ${a}% of ${b}% of ${fmt(n)}?`, ...spr(ans),
            explanation: `Work from the inside: ${b}% of ${fmt(n)} = ${(b / 100) * n}.<br>${a}% of that: ${a / 100} × ${(b / 100) * n} = <b>${ans}</b>.` }); },
      ],
      'Percent increase & decrease': [
        (t) => { const p = t.pick([8, 15, 20, 35]); const right = `${1 + p / 100}${v('p')}`;
          const c = mc(t, right, [`${p / 100}${v('p')}`, `${v('p')} + ${p}`, `${1 - p / 100}${v('p')}`]);
          return Q(PC, 'Percent increase & decrease', 'Easy', { how: DS.calc([`100+${p / 100}\\cdot100`, `${1 + p / 100}\\cdot100`], 100 + p, 'Test with an original price of $100: the new price and the correct expression give the same value.'), prompt: `A store raises the price of a jacket by ${p}%. If the original price is ${v('p')} dollars, which expression gives the new price, in dollars?`, ...c,
            explanation: `New price = original + ${p}% of original = ${v('p')} + ${p / 100}${v('p')}.<br>That simplifies to <b>${right}</b>.` }); },
        (t) => { const bill = t.int(25, 80); const tax = t.pick([6, 8, 10]); const tip = t.pick([15, 18, 20]); const tot = Math.round(bill * (1 + tax / 100 + tip / 100) * 100) / 100;
          return Q(PC, 'Percent increase & decrease', 'Medium', { how: DS.calc([`${bill}+${tax / 100}\\cdot${bill}+${tip / 100}\\cdot${bill}`], tot), prompt: `A restaurant bill is ${money(bill)} before tax. A ${tax}% sales tax is added, and the diner also leaves a tip equal to ${tip}% of the <b>pre-tax</b> bill. What is the total amount paid, in dollars?`, ...spr(tot),
            explanation: `Tax: ${tax / 100} × ${bill} = ${dec(bill * tax / 100)}. Tip: ${tip / 100} × ${bill} = ${dec(bill * tip / 100)}.<br>Total: ${bill} + ${dec(bill * tax / 100)} + ${dec(bill * tip / 100)} = <b>${dec(tot)}</b>.` }); },
        (t) => { const n = t.pick([1250, 1500, 2000, 2400]); const p = t.pick([4, 8, 12, 15]); const ans = n * (1 - p / 100); if (!Number.isInteger(ans)) return null;
          return Q(PC, 'Percent increase & decrease', 'Easy', { how: DS.calc([`${n}(1-${p / 100})`], ans), prompt: `A school had ${fmt(n)} students last year. This year, enrollment decreased by ${p}%. How many students are enrolled this year?`, ...spr(ans),
            explanation: `A ${p}% decrease leaves ${100 - p}%: ${(100 - p) / 100} × ${fmt(n)} = <b>${fmt(ans)}</b>.` }); },
      ],
      'Percent change': [
        (t) => { const a = t.pick([40, 60, 80, 120, 200]); const p = t.pick([10, 15, 20, 25, 30]); const b = a * (1 - p / 100); if (!Number.isInteger(b)) return null;
          return Q(PC, 'Percent change', 'Easy', { how: DS.calc([`\\frac{${a}-${b}}{${a}}\\cdot100`], p, 'Change ÷ original, times 100:'), prompt: `The number of birds counted at a lake fell from ${a} to ${b}. By what percent did the number decrease?`, ...spr(p),
            explanation: `Change ÷ original: (${a} − ${b}) ÷ ${a} = ${a - b}/${a} = ${p / 100}.<br>That is a <b>${p}</b>% decrease. Always divide by the <b>original</b> amount.` }); },
        (t) => { const a = t.pick([2000, 2400, 3200, 4000]); const p = t.pick([15, 20, 25, 40]); const b = (a * (100 + p)) / 100; const [m1, m2] = t.pick([['May', 'June'], ['March', 'April'], ['July', 'August']]);
          return Q(PC, 'Percent change', 'Medium', { how: DS.calc([`\\frac{${b}-${a}}{${a}}\\cdot100`], p, 'Change ÷ original, times 100:'), prompt: `A bakery's sales were ${money(a)} in ${m1} and ${money(b)} in ${m2}. By what percent did sales increase from ${m1} to ${m2}?`, ...spr(p),
            explanation: `Increase: ${fmt(b)} − ${fmt(a)} = ${fmt(b - a)}.<br>Percent increase: ${fmt(b - a)} ÷ ${fmt(a)} = ${p / 100} = <b>${p}</b>%.` }); },
        (t) => { const [a1, a2, b1, b2] = t.pick([[20, 25, 40, 48], [10, 13, 50, 60], [16, 20, 30, 39], [40, 50, 25, 30]]); const pa = ((a2 - a1) / a1) * 100; const pb = ((b2 - b1) / b1) * 100; if (pa === pb) return null;
          const right = pa > pb ? `Plant A had the greater percent increase (${pa}% compared with ${pb}%).` : `Plant B had the greater percent increase (${pb}% compared with ${pa}%).`;
          const c = mc(t, right, [pa > pb ? `Plant B had the greater percent increase (${pb}% compared with ${pa}%).` : `Plant A had the greater percent increase (${pa}% compared with ${pb}%).`, 'The plants had the same percent increase.', `Plant ${b2 - b1 > a2 - a1 ? 'B' : 'A'} had the greater percent increase because it grew more centimeters.`]);
          return Q(PC, 'Percent change', 'Medium', { how: DS.calc([`\\frac{${a2}-${a1}}{${a1}}\\cdot100`, `\\frac{${b2}-${b1}}{${b1}}\\cdot100`], pb, `Compute each percent increase (change ÷ start × 100). The first line shows ${pa} for Plant A;`), prompt: `Plant A grew from ${a1} cm to ${a2} cm. Plant B grew from ${b1} cm to ${b2} cm. Which statement is true?`, ...c,
            explanation: `Plant A: ${a2 - a1}/${a1} = ${pa}%. Plant B: ${b2 - b1}/${b1} = ${pb}%.<br>Percent change compares growth with the starting size, so <b>${right.split(' (')[0]}</b>.` }); },
        (t) => { const [a, b] = t.pick([[40, 50], [20, 30], [50, 60], [25, 30], [60, 45]]); const p = ((b - a) / a) * 100;
          return Q(PC, 'Percent change', 'Hard', { how: DS.calc([`\\frac{${b}-${a}}{${a}}\\cdot100`], r3(p), 'Change ÷ original, times 100:'), prompt: `In a poll, support for a proposal ${b > a ? 'rose' : 'fell'} from ${a}% of voters to ${b}% of voters. By what percent did the level of support ${b > a ? 'increase' : 'decrease'}?`, ...spr(Math.abs(p)),
            explanation: `The change is ${Math.abs(b - a)} <i>percentage points</i>, but the question asks for the <i>percent</i> change.<br>${Math.abs(b - a)} ÷ ${a} = ${dec(Math.abs(p) / 100)}, a <b>${dec(Math.abs(p))}</b>% ${b > a ? 'increase' : 'decrease'}.` }); },
      ],
      'Reverse & successive percents': [
        (t) => { const p = t.pick([25, 30, 40, 50, 60, 80]); const r = t.pick([5, 6, 8, 10]); const tot = (p * (100 + r)) / 100;
          return Q(PC, 'Reverse & successive percents', 'Medium', { how: DS.solve(`${1 + r / 100}c`, `${tot}`, p, { p: 'c' }), prompt: `After a ${r}% sales tax is added, the total cost of a pair of shoes is ${usd(tot)}. What was the price, in dollars, before tax?`, ...spr(p),
            explanation: `Total = ${1 + r / 100} × price.<br>Price = ${dec(tot)} ÷ ${1 + r / 100} = <b>${p}</b>. Subtracting ${r}% of ${dec(tot)} would give the wrong answer.` }); },
        (t) => { const [a, b] = t.pick([[10, 20], [20, 25], [10, 10], [50, 20], [20, 50]]); const ans = Math.round(((1 + a / 100) * (1 + b / 100) - 1) * 10000) / 100;
          return Q(PC, 'Reverse & successive percents', 'Medium', { how: DS.calc([`(${1 + a / 100})(${1 + b / 100})`], r3(1 + ans / 100), `Multiply the growth factors. Subtract 1 and multiply by 100 for the percent: ${ans}%.`), prompt: `A town's population increased by ${a}% in one year and by ${b}% the next year. By what percent did the population increase over the two years?`, ...spr(ans),
            explanation: `Multiply the factors: ${1 + a / 100} × ${1 + b / 100} = ${dec(1 + ans / 100)}.<br>That is a <b>${ans}</b>% increase, more than ${a + b}% because the second increase applies to a larger population.` }); },
        (t) => { const [a, b] = t.pick([[30, 10], [20, 25], [40, 10], [25, 20], [50, 20]]); const ans = 100 - (100 - a) * (100 - b) / 100;
          return Q(PC, 'Reverse & successive percents', 'Hard', { how: DS.calc([`(${1 - a / 100})(${1 - b / 100})`], r3(((100 - a) * (100 - b)) / 10000), `Multiply the factors to get the fraction of the price that is left. 1 minus that, times 100, is the total discount: ${ans}%.`), prompt: `A coat is marked ${a}% off. At the register, a coupon takes an additional ${b}% off the sale price. The final price is what percent less than the original price?`, ...spr(ans),
            explanation: `The price is multiplied by ${(100 - a) / 100} and then by ${(100 - b) / 100}: ${(100 - a) / 100} × ${(100 - b) / 100} = ${dec(((100 - a) * (100 - b)) / 10000)}.<br>The coat costs ${dec(((100 - a) * (100 - b)) / 100)}% of the original, a total discount of <b>${ans}</b>% (not ${a + b}%).` }); },
      ],
    },
    [OV]: {
      'Mean & median': [
        (t) => { const n1 = t.pick([20, 25, 30]); const n2 = t.pick([20, 30, 40]); const m1 = t.int(70, 85); const m2 = t.int(m1 + 2, 95); const tot = n1 * m1 + n2 * m2; if (n1 === n2 || tot % (n1 + n2)) return null;
          return Q(OV, 'Mean & median', 'Medium', { how: DS.calc([`\\frac{${n1}\\cdot${m1}+${n2}\\cdot${m2}}{${n1 + n2}}`], tot / (n1 + n2), 'Total points ÷ total students:'), prompt: `Class A has ${n1} students with a mean test score of ${m1}. Class B has ${n2} students with a mean test score of ${m2}. What is the mean test score of all ${n1 + n2} students combined?`, ...spr(tot / (n1 + n2)),
            explanation: `Total points: ${n1} × ${m1} + ${n2} × ${m2} = ${n1 * m1} + ${n2 * m2} = ${tot}.<br>Combined mean = ${tot} ÷ ${n1 + n2} = <b>${tot / (n1 + n2)}</b>. Averaging ${m1} and ${m2} ignores the different class sizes.` }); },
        (t) => { const vals = Array.from({ length: 6 }, () => t.int(1, 30)); const md = median(vals); if (new Set(vals).size < 6) return null;
          return Q(OV, 'Mean & median', 'Easy', { how: DS.calc([OP('median', vals)], md), prompt: `What is the median of the data set ${vals.join(', ')}?`, ...spr(md),
            explanation: `Order the values: ${sortN(vals).join(', ')}.<br>With 6 values, the median is the mean of the 3rd and 4th: (${sortN(vals)[2]} + ${sortN(vals)[3]})/2 = <b>${dec(md)}</b>.` }); },
        (t) => { const c = mc(t, 'The mean is greater than the median.', ['The median is greater than the mean.', 'The mean and the median are equal.', 'The mean is less than the smallest price.']);
          return Q(OV, 'Mean & median', 'Medium', { prompt: 'Most homes on a street sold for between $300,000 and $400,000, but two homes sold for more than $2,000,000. Which statement about the sale prices of all the homes on the street is most likely true?', ...c,
            explanation: `The two very expensive homes pull the <b>mean</b> up, while the median (the middle price) barely moves.<br>Data skewed to the right usually has <b>mean > median</b>.` }); },
      ],
      'Missing values & changing data': [
        (t) => { const n = t.pick([5, 6, 8]); const m1 = t.int(12, 20); const m2 = m1 - t.int(1, 3); const rem = n * m1 - (n - 1) * m2;
          return Q(OV, 'Missing values & changing data', 'Hard', { how: DS.calc([`${n}\\cdot${m1}-${n - 1}\\cdot${m2}`], rem, 'Old total minus new total:'), prompt: `The mean of ${n} numbers is ${m1}. When one number is removed, the mean of the remaining ${n - 1} numbers is ${m2}. What number was removed?`, ...spr(rem),
            explanation: `Sum of all ${n}: ${n} × ${m1} = ${n * m1}. Sum of the remaining ${n - 1}: ${n - 1} × ${m2} = ${(n - 1) * m2}.<br>Removed number: ${n * m1} − ${(n - 1) * m2} = <b>${rem}</b>.` }); },
        (t) => { const k = t.int(3, 10); const right = `The mean increases by ${k}, and the standard deviation does not change.`;
          const c = mc(t, right, [`The mean and the standard deviation both increase by ${k}.`, `The mean does not change, and the standard deviation increases by ${k}.`, 'Neither the mean nor the standard deviation changes.']);
          return Q(OV, 'Missing values & changing data', 'Medium', { prompt: `Each value in a data set is increased by ${k}. Which statement describes how the mean and the standard deviation of the data change?`, ...c,
            explanation: `Adding ${k} to every value shifts the whole data set, so the center moves up ${k}.<br>The values stay the same distance from each other (and from the mean), so the <b>spread is unchanged</b>.` }); },
        (t) => { const n = t.pick([4, 5, 6]); const m = t.int(10, 20); const d = t.int(1, 3); const fifth = (n + 1) * (m + d) - n * m;
          return Q(OV, 'Missing values & changing data', 'Medium', { how: DS.calc([`${n + 1}\\cdot${m + d}-${n}\\cdot${m}`], fifth, 'New total minus old total:'), prompt: `The mean of ${n} numbers is ${m}. After one more number is added, the mean of all ${n + 1} numbers is ${m + d}. What number was added?`, ...spr(fifth),
            explanation: `Old sum: ${n} × ${m} = ${n * m}. New sum: ${n + 1} × ${m + d} = ${(n + 1) * (m + d)}.<br>Added number: ${(n + 1) * (m + d)} − ${n * m} = <b>${fifth}</b>.` }); },
        (t) => { const base = sortN(Array.from({ length: 5 }, () => t.int(10, 40))); if (new Set(base).size < 5) return null; const lo = base[0] - t.int(3, 8); const hi = base[4] + t.int(15, 40); const newSet = [...base, lo, hi];
          const oldMean = base.reduce((s, x) => s + x, 0) / 5; const newMean = newSet.reduce((s, x) => s + x, 0) / 7; const right = newMean > oldMean ? 'The median stays the same, and the mean increases.' : 'The median stays the same, and the mean decreases.';
          const c = mc(t, right, ['The median and the mean both stay the same.', 'The median increases, and the mean stays the same.', newMean > oldMean ? 'The median stays the same, and the mean decreases.' : 'The median stays the same, and the mean increases.']);
          return Q(OV, 'Missing values & changing data', 'Medium', { how: DS.calc([OP('median', base), OP('median', newSet), OP('mean', base), OP('mean', newSet)], r3(newMean), 'Compare the median and the mean before and after: the medians match, and the mean changes.'), prompt: `The data set ${base.join(', ')} has two values added: ${lo} and ${hi}. Which statement describes how the median and mean change?`, ...c,
            explanation: `One value is added below the median and one above, so the middle value is still ${base[2]}: the median stays the same.<br>${hi} is much farther above the mean (${dec(oldMean)}) than ${lo} is below it, so the mean ${newMean > oldMean ? 'rises' : 'falls'} to ${dec(newMean)}.` }); },
      ],
      'Spread & outliers': [
        (t) => { const vals = Array.from({ length: 7 }, () => t.int(5, 60)); const s = sortN(vals); const r1 = s[6] - s[0]; const r2 = s[6] - s[1];
          return Q(OV, 'Spread & outliers', 'Easy', { how: DS.calc([`\\max([${s.slice(1).join(',')}])-\\min([${s.slice(1).join(',')}])`], r2, 'Use the list without its smallest value:'), prompt: `The data set ${vals.join(', ')} has its smallest value removed. What is the range of the new data set?`, ...spr(r2),
            explanation: `Without ${s[0]}, the smallest value is ${s[1]} and the largest is ${s[6]}.<br>Range = ${s[6]} − ${s[1]} = <b>${r2}</b> (it was ${r1}).` }); },
        (t) => { const s = sortN(Array.from({ length: 8 }, () => t.int(10, 60))); if (new Set(s).size < 8) return null; const q1 = (s[1] + s[2]) / 2; const q3 = (s[5] + s[6]) / 2;
          return Q(OV, 'Spread & outliers', 'Medium', { prompt: `What is the interquartile range of the data set ${t.shuffle(s).join(', ')}?`, ...spr(q3 - q1),
            explanation: `Order: ${s.join(', ')}. The lower half is ${s.slice(0, 4).join(', ')} and the upper half is ${s.slice(4).join(', ')}.<br>Q1 = (${s[1]} + ${s[2]})/2 = ${dec(q1)}, Q3 = (${s[5]} + ${s[6]})/2 = ${dec(q3)}.<br>IQR = ${dec(q3)} − ${dec(q1)} = <b>${dec(q3 - q1)}</b>.` }); },
        (t) => { const m = t.int(20, 50); const set = [m - 4, m - 2, m, m, m + 2, m + 4];
          const right = `Adding the value ${m + 30}`;
          const c = mc(t, right, [`Adding the value ${m}`, 'Adding 5 to every value', `Removing one of the values equal to ${m}`]);
          return Q(OV, 'Spread & outliers', 'Medium', { how: DS.calc([OP('stdev', set), OP('stdev', [...set, m]), OP('stdev', [...set, m + 30])], r3(((A) => { const mu = A.reduce((u, y) => u + y, 0) / A.length; return Math.sqrt(A.reduce((q, x) => q + (x - mu) ** 2, 0) / (A.length - 1)); })([...set, m + 30])), 'Compare the standard deviation of the original list with the list after each change. Adding the far-away value raises it the most.'), prompt: `The data set ${set.join(', ')} has a mean of ${m}. Which change would increase the standard deviation the most?`, ...c,
            explanation: `Standard deviation measures how far values sit from the mean.<br>Adding ${m + 30}, far from the mean, increases the spread the most. Adding ${m} pulls values toward the center, adding 5 to everything shifts without spreading, and removing a value at the mean slightly increases the spread at most.` }); },
      ],
      'Data in tables & plots': [
        (t) => { const vals = [0, 1, 2, 3, 4, 5]; const fr2 = vals.map(() => t.int(1, 9)); const k = t.int(2, 3); const ans = fr2.slice(k + 1).reduce((s, x) => s + x, 0);
          const table = `<table class="data-table"><thead><tr><th>Books read</th>${vals.map((x) => `<td>${x}</td>`).join('')}</tr></thead><tbody><tr><th>Number of students</th>${fr2.map((x) => `<td>${x}</td>`).join('')}</tr></tbody></table>`;
          return Q(OV, 'Data in tables & plots', 'Easy', { how: DS.calc([fr2.slice(k + 1).join('+')], ans), prompt: `${table}The table shows how many books each student in a club read over the summer. How many students read more than ${k} books?`, ...spr(ans),
            explanation: `"More than ${k}" means ${vals.slice(k + 1).join(', ')} books.<br>Add those frequencies: ${fr2.slice(k + 1).join(' + ')} = <b>${ans}</b>.` }); },
        (t) => { const mn = t.int(5, 15); const q1 = mn + t.int(3, 8); const md = q1 + t.int(2, 7); const q3 = md + t.int(2, 8); const mx = q3 + t.int(4, 15);
          return Q(OV, 'Data in tables & plots', 'Easy', { how: DS.calc([`${q3}-${q1}`], q3 - q1, 'IQR is Q3 − Q1:'), prompt: `A box plot of the ages of members of a hiking club shows a minimum of ${mn}, a first quartile of ${q1}, a median of ${md}, a third quartile of ${q3}, and a maximum of ${mx}. What is the interquartile range of the ages?`, ...spr(q3 - q1),
            explanation: `The interquartile range is the width of the box: Q3 − Q1.<br>${q3} − ${q1} = <b>${q3 - q1}</b>. (${mx} − ${mn} = ${mx - mn} would be the range.)` }); },
        (t) => { const bins = ['0–9', '10–19', '20–29', '30–39', '40–49']; const f = bins.map(() => t.int(2, 9)); const n = f.reduce((s, x) => s + x, 0); if (n % 2 === 0) return null; const mid = (n + 1) / 2; let cum = 0; let bi = 0; for (; bi < 5; bi++) { cum += f[bi]; if (cum >= mid) break; }
          const table = `<table class="data-table"><thead><tr><th>Minutes</th>${bins.map((b) => `<td>${b}</td>`).join('')}</tr></thead><tbody><tr><th>Frequency</th>${f.map((x) => `<td>${x}</td>`).join('')}</tr></tbody></table>`;
          const c = mc(t, bins[bi], bins.filter((b, i) => i !== bi).slice(0, 3));
          return Q(OV, 'Data in tables & plots', 'Medium', { prompt: `${table}The table summarizes how many minutes ${n} students spent on homework last night. Which interval contains the median?`, ...c,
            explanation: `With ${n} values, the median is the ${mid}th value in order.<br>Running totals: ${f.map((x, i) => f.slice(0, i + 1).reduce((s, y) => s + y, 0)).join(', ')}. The ${mid}th value first falls in <b>${bins[bi]}</b>.` }); },
      ],
    },
    [TV]: {
      'Lines of best fit': [
        (t) => { const m = t.pick([1.5, 2, 2.5, 3]); const b = t.int(5, 20); const x = t.int(4, 12); const pred = m * x + b; const res = t.nonzero(-6, 6); const actual = pred + res;
          return Q(TV, 'Lines of best fit', 'Medium', { how: DS.evalf(`f(x)=${m}x+${b}`, [`${r3(actual)}-f(${x})`], [res], 'Actual minus predicted is the residual.'), prompt: `A line of best fit for a scatterplot is ${Y} = ${m}${X} + ${b}. One data point is (${x}, ${dec(actual)}). What is the residual for this point (actual value minus predicted value)?`, ...spr(res),
            explanation: `Predicted ${Y} at ${X} = ${x}: ${m}(${x}) + ${b} = ${dec(pred)}.<br>Residual = ${dec(actual)} − ${dec(pred)} = <b>${num(res)}</b>. ${res > 0 ? 'Positive: the point is above the line.' : 'Negative: the point is below the line.'}` }); },
        (t) => { const b = t.int(30, 80); const m = t.pick([0.5, 1.2, 2.4, 3]);
          const c = mc(t, `The predicted number of visitors when the temperature is 0°F is ${b}.`, [`The number of visitors increases by ${b} for each degree.`, `The temperature increases by ${m} degrees for each visitor.`, `The predicted temperature when there are no visitors is ${b}°F.`]);
          return Q(TV, 'Lines of best fit', 'Easy', { prompt: `The line of best fit ${Y} = ${m}${X} + ${b} models the number of visitors ${Y} to a city pool on a day with a high temperature of ${X} degrees Fahrenheit. Which is the best interpretation of ${b} in this context?`, ...c,
            explanation: `${b} is the value of ${Y} when ${X} = 0.<br>So the model predicts <b>${b} visitors at 0°F</b>. (It is a prediction from the model, possibly outside the data's range.)` }); },
        (t) => { const b = t.int(40, 90); const m = t.pick([1.5, 2, 3]); const right = `${Y} = −${m}${X} + ${b}`;
          const c = mc(t, right, [`${Y} = ${m}${X} + ${b}`, `${Y} = −${m}${X} − ${b}`, `${Y} = ${m}${X} − ${b}`]);
          return Q(TV, 'Lines of best fit', 'Medium', { prompt: `A scatterplot shows the price ${X}, in dollars, of a concert T-shirt and the number ${Y} sold. The points show a strong negative association, and the line of best fit crosses the ${Y}-axis near ${b}. Which equation could be the line of best fit?`, ...c,
            explanation: `A negative association needs a <b>negative slope</b>, and the ${Y}-intercept should be about ${b}.<br>Only <b>${right}</b> has both.` }); },
      ],
      'Linear models from data': [
        (t) => { const m = t.nonzero(-4, 6); const b = t.int(-5, 15); const xs = [0, 2, 4, 6]; const right = `${Y} = ${m === 1 ? '' : m === -1 ? '−' : num(m)}${X}${b ? (b > 0 ? ` + ${b}` : ` − ${-b}`) : ''}`;
          const table = `<table class="data-table"><thead><tr><th>${X}</th>${xs.map((x) => `<td>${x}</td>`).join('')}</tr></thead><tbody><tr><th>${Y}</th>${xs.map((x) => `<td>${num(m * x + b)}</td>`).join('')}</tr></tbody></table>`;
          const c = mc(t, right, [`${Y} = ${num(2 * m)}${X}${b ? (b > 0 ? ` + ${b}` : ` − ${-b}`) : ''}`, `${Y} = ${num(b || 1)}${X} + ${m}`, `${Y} = ${num(m)}${X}${sgnS(b + m)}`]);
          return Q(TV, 'Linear models from data', 'Medium', { how: ({ steps: [`Click <b>+</b> → <b>table</b> and enter the table's values in x₁ and y₁.`, `Type ${dk('y1~mx1+b')}.`, `Desmos shows <b>m = ${m}</b> and <b>b = ${b}</b>.`], exprs: [dtable(xs, xs.map((x) => m * x + b)), 'y_1\\sim mx_1+b'] }), prompt: `${table}Which equation represents the linear relationship shown in the table?`, ...c,
            explanation: `When ${X} goes up by 2, ${Y} changes by ${num(2 * m)}, so the slope is ${num(2 * m)}/2 = ${num(m)}.<br>At ${X} = 0, ${Y} = ${num(b)}.<br>So <b>${right}</b>.` }); },
        (t) => { const r = t.pick([2.5, 3.5, 4, 6]); const s = t.int(20, 60); const ds = [2, 5, 8, 11];
          const table = `<table class="data-table"><thead><tr><th>Day</th>${ds.map((x) => `<td>${x}</td>`).join('')}</tr></thead><tbody><tr><th>Height (cm)</th>${ds.map((x) => `<td>${dec(s + r * x)}</td>`).join('')}</tr></tbody></table>`;
          return Q(TV, 'Linear models from data', 'Easy', { how: ({ steps: [`Click <b>+</b> → <b>table</b> and enter days in x₁ and heights in y₁.`, `Type ${dk('y1~mx1+b')}.`, `Desmos shows <b>m = ${r}</b>: the height grows ${r} cm per day.`], exprs: [dtable(ds, ds.map((x) => r3(s + r * x))), 'y_1\\sim mx_1+b', 'm'], check: [2, r] }), prompt: `${table}A sunflower's height grows linearly, as shown in the table. By how many centimeters does it grow each day?`, ...spr(r),
            explanation: `Between day 2 and day 5, the height grows ${dec(s + 5 * r)} − ${dec(s + 2 * r)} = ${dec(3 * r)} cm over 3 days.<br>${dec(3 * r)} ÷ 3 = <b>${dec(r)}</b> cm per day.` }); },
      ],
      'Linear vs. exponential': [
        (t) => { const right = `A colony of bacteria triples every ${t.int(2, 6)} hours.`;
          const c = mc(t, right, ['A plant grows 2 centimeters each week.', 'A tank loses 5 gallons of water every hour.', `A worker earns $${t.int(14, 22)} for each hour worked.`]);
          return Q(TV, 'Linear vs. exponential', 'Easy', { prompt: 'Which situation is best modeled by an exponential function?', ...c,
            explanation: `Exponential change multiplies by the same factor over equal intervals. Linear change adds the same amount.<br>Tripling is multiplying, so <b>the bacteria</b> are exponential; the other three add or subtract a fixed amount.` }); },
        (t) => { const a = t.int(10, 40); const d = t.int(3, 9); const f = t.pick([1.5, 2]); const b = t.pick([16, 32, 64]); const xs = [0, 1, 2, 3];
          const row = (name, vals) => `<tr><th>${name}</th>${vals.map((x) => `<td>${x}</td>`).join('')}</tr>`;
          const table = `<table class="data-table"><thead><tr><th>${X}</th>${xs.map((x) => `<td>${x}</td>`).join('')}</tr></thead><tbody>${row('Model A', xs.map((x) => a + d * x))}${row('Model B', xs.map((x) => b * f ** x))}</tbody></table>`;
          const right = `Model A is linear, and Model B is exponential.`;
          const c = mc(t, right, ['Model A is exponential, and Model B is linear.', 'Both models are linear.', 'Both models are exponential.']);
          return Q(TV, 'Linear vs. exponential', 'Medium', { prompt: `${table}Which statement best describes the two models in the table?`, ...c,
            explanation: `Model A adds ${d} each step: constant differences, so linear.<br>Model B multiplies by ${f} each step: constant ratios, so exponential.` }); },
        (t) => { const p = t.pick([3, 5, 8, 12]); const c = mc(t, 'Decreasing exponential', ['Decreasing linear', 'Increasing exponential', 'Increasing linear']);
          return Q(TV, 'Linear vs. exponential', 'Easy', { prompt: `The value of a computer decreases by ${p}% of its value each year. Which type of function best models the value of the computer over time?`, ...c,
            explanation: `Losing ${p}% each year multiplies the value by ${(100 - p) / 100} each year: a constant <b>factor</b>, so exponential.<br>The value goes down, so it is <b>decreasing</b> exponential.` }); },
      ],
    },
    [PR]: {
      'Simple probability': [
        (t) => { const r = t.int(3, 12); const b = t.int(3, 12); const g = t.int(3, 12); const tot = r + b + g; const right = fr(b + g, tot);
          const c = mc(t, right, [fr(r, tot), fr(r, b + g), fr(b, tot)]);
          return Q(PR, 'Simple probability', 'Easy', { how: DS.calc([`\\frac{${b + g}}{${r + b + g}}`], r3((b + g) / (r + b + g)), 'Favorable ÷ total. Compare the decimal with each choice:'), prompt: `A box contains ${r} red, ${b} blue, and ${g} green pens. One pen is chosen at random. What is the probability that it is <b>not</b> red?`, ...c,
            explanation: `Not red means blue or green: ${b} + ${g} = ${b + g} of the ${tot} pens.<br>Probability = <b>${right}</b>. (Or 1 − ${fr(r, tot)}.)` }); },
        (t) => { const n = t.pick([20, 24, 30, 36]); const k = t.pick([3, 4, 5]); const cnt = Math.floor(n / k); const right = fr(cnt, n);
          const c = mc(t, right, [fr(1, k + 1), fr(cnt + 1, n), fr(k, n)]);
          return Q(PR, 'Simple probability', 'Medium', { prompt: `Cards numbered 1 through ${n} are placed in a hat, and one card is drawn at random. What is the probability that the number on the card is a multiple of ${k}?`, ...c,
            explanation: `Multiples of ${k} from 1 to ${n}: ${k}, ${2 * k}, …, ${cnt * k}, which is ${cnt} cards.<br>Probability = ${cnt}/${n} = <b>${right}</b>.` }); },
        (t) => { const p = t.pick([0.02, 0.03, 0.04, 0.05]); const n = t.pick([1500, 2000, 2500, 3000]);
          return Q(PR, 'Simple probability', 'Easy', { how: DS.calc([`${p}\\cdot${n}`], Math.round(p * n)), prompt: `A factory finds that the probability a randomly chosen phone case is defective is ${p}. Out of ${fmt(n)} phone cases, how many would be expected to be defective?`, ...spr(Math.round(p * n)),
            explanation: `Expected number = probability × total.<br>${p} × ${fmt(n)} = <b>${Math.round(p * n)}</b>.` }); },
      ],
      'Two-way tables': [
        (t) => { const cells = [[t.int(10, 40), t.int(10, 40)], [t.int(10, 40), t.int(10, 40)]]; const tot = cells.flat().reduce((s, x) => s + x, 0); const right = fr(cells[1][0], tot);
          const table = twoWay(['Juniors', 'Seniors'], ['Walk to school', 'Ride to school'], cells);
          const c = mc(t, right, [fr(cells[1][0], cells[1][0] + cells[1][1]), fr(cells[1][0], cells[0][0] + cells[1][0]), fr(cells[0][0], tot)]);
          return Q(PR, 'Two-way tables', 'Medium', { how: DS.calc([`\\frac{${cells[1][0]}}{${tot}}`], r3(cells[1][0] / tot), 'Seniors who walk ÷ all students. Compare the decimal with each choice:'), prompt: `${table}The table shows how a group of students get to school. What fraction of all the students in the table are seniors who walk to school?`, ...c,
            explanation: `The question is about <b>all</b> students, so divide by the grand total, ${tot}.<br>Seniors who walk: ${cells[1][0]}. Fraction: <b>${right}</b>.` }); },
        (t) => { const a = t.int(15, 40); const b = t.int(15, 40); const c2 = t.int(15, 40); const d = t.int(15, 40); const rt = c2 + d;
          const table = `<table class="data-table"><thead><tr><th></th><th>Cats</th><th>Dogs</th><th>Total</th></tr></thead><tbody><tr><th>Owners under 30</th><td>${a}</td><td>${b}</td><td>${a + b}</td></tr><tr><th>Owners 30 or older</th><td>${c2}</td><td>${v('k')}</td><td>${rt}</td></tr><tr><th>Total</th><td>${a + c2}</td><td>${b + d}</td><td>${a + b + rt}</td></tr></tbody></table>`;
          return Q(PR, 'Two-way tables', 'Easy', { how: DS.solve(`${c2}+k`, `${rt}`, d, { p: 'k' }), prompt: `${table}A survey asked pet owners whether their pet is a cat or a dog. What is the value of ${v('k')}?`, ...spr(d),
            explanation: `Use the "30 or older" row: ${c2} + ${v('k')} = ${rt}, so ${v('k')} = <b>${d}</b>. (Check with the Dogs column: ${b} + ${d} = ${b + d} ✓.)` }); },
      ],
      'Conditional probability': [
        (t) => { const cells = [[t.int(10, 40), t.int(10, 40)], [t.int(10, 40), t.int(10, 40)]]; const colTot = cells[0][1] + cells[1][1]; const right = fr(cells[1][1], colTot);
          const table = twoWay(['9th graders', '10th graders'], ['Chose art', 'Chose music'], cells);
          const c = mc(t, right, [fr(cells[1][1], cells[1][0] + cells[1][1]), fr(cells[1][1], cells.flat().reduce((s, x) => s + x, 0)), fr(cells[0][1], colTot)]);
          return Q(PR, 'Conditional probability', 'Medium', { how: DS.calc([`\\frac{${cells[1][1]}}{${colTot}}`], r3(cells[1][1] / colTot), '10th graders who chose music ÷ everyone who chose music. Compare the decimal with each choice:'), prompt: `${table}Students chose one elective, as shown. If a student who chose music is selected at random, what is the probability that the student is a 10th grader?`, ...c,
            explanation: `"A student who chose music" restricts you to the Music column: ${colTot} students.<br>10th graders in that column: ${cells[1][1]}. Probability = <b>${right}</b>.` }); },
        (t) => { const r = t.int(3, 6); const b = t.int(3, 7); const n = r + b; const right = fr(r * (r - 1), n * (n - 1));
          const c = mc(t, right, [fr(r * r, n * n), fr(r, n), fr(r - 1, n - 1)]);
          return Q(PR, 'Conditional probability', 'Hard', { how: DS.calc([`\\frac{${r}}{${n}}\\cdot\\frac{${r - 1}}{${n - 1}}`], r3((r * (r - 1)) / (n * (n - 1))), 'Multiply the two draws. Compare the decimal with each choice:'), prompt: `A jar contains ${r} red marbles and ${b} blue marbles. Two marbles are drawn at random, one after the other, <b>without</b> replacement. What is the probability that both marbles are red?`, ...c,
            explanation: `First red: ${r}/${n}. Given that, ${r - 1} red marbles remain out of ${n - 1}: ${r - 1}/${n - 1}.<br>Multiply: (${r}/${n})(${r - 1}/${n - 1}) = <b>${right}</b>.` }); },
      ],
    },
    [IM]: {
      'Estimating from a sample': [
        (t) => { const tag = t.pick([40, 50, 60, 80]); const catchN = t.pick([50, 60, 80, 100]); const k = t.pick([4, 5, 8, 10]); const N = (tag * catchN) / k; if (!Number.isInteger(N)) return null;
          return Q(IM, 'Estimating from a sample', 'Hard', { how: DS.solve(`\\frac{${k}}{${catchN}}`, `\\frac{${tag}}{N}`, N, { p: 'N' }), prompt: `To estimate the number of fish in a lake, a biologist catches, tags, and releases ${tag} fish. A week later, the biologist catches ${catchN} fish and finds that ${k} of them are tagged. Based on this, what is the best estimate of the number of fish in the lake?`, ...spr(N),
            explanation: `The tagged share of the second catch should match the tagged share of the lake: ${k}/${catchN} = ${tag}/${v('N')}.<br>${v('N')} = ${tag} × ${catchN} ÷ ${k} = <b>${fmt(N)}</b>.` }); },
        (t) => { const m = t.pick([2.4, 3.2, 3.5, 4.5]); const N = t.pick([800, 1200, 1500, 2000]);
          return Q(IM, 'Estimating from a sample', 'Medium', { how: DS.calc([`${m}\\cdot${N}`], Math.round(m * N)), prompt: `A random sample of students at a school of ${fmt(N)} students read a mean of ${m} books over the summer. Based on the sample, what is the best estimate of the total number of books read over the summer by all students at the school?`, ...spr(Math.round(m * N)),
            explanation: `Apply the sample mean to the whole school: ${m} × ${fmt(N)} = <b>${fmt(Math.round(m * N))}</b> books.` }); },
      ],
      'Margin of error': [
        (t) => { const p = t.int(35, 65); const e = t.pick([2, 3, 4, 5]); const right = `Between ${p - e}% and ${p + e}%`;
          const c = mc(t, right, [`Exactly ${p}%`, `Between ${p}% and ${p + e}%`, `Between ${p - 2 * e}% and ${p - e}%`]);
          return Q(IM, 'Margin of error', 'Easy', { prompt: `A poll of a random sample of a city's residents estimates that ${p}% support a new park, with a margin of error of ${e} percentage points. Which is the most plausible range for the percent of <b>all</b> residents who support the park?`, ...c,
            explanation: `The estimate plus or minus the margin of error gives a plausible range: ${p} − ${e} to ${p} + ${e}.<br><b>${right}</b>. The true value isn't guaranteed to be exactly ${p}%.` }); },
        (t) => { const n1 = t.pick([200, 300, 400]); const n2 = n1 * 4;
          const c = mc(t, `Survey B, because it used a larger random sample`, ['Survey A, because it used a smaller random sample', 'Both surveys will have the same margin of error', 'Survey B, because it asked more questions']);
          return Q(IM, 'Margin of error', 'Medium', { prompt: `Survey A asked a random sample of ${n1} adults a question, and Survey B asked the same question of a random sample of ${fmt(n2)} adults from the same population. Which survey is likely to have the smaller margin of error?`, ...c,
            explanation: `For random samples from the same population, a larger sample gives a smaller margin of error.<br>So <b>Survey B</b> (${fmt(n2)} adults) is likely more precise.` }); },
      ],
    },
    [EV]: {
      'Sampling & generalizing': [
        (t) => { const n = t.pick([100, 150, 200]); const c = mc(t, 'Only to students at that one high school', ['To all high school students in the state', 'To all students at that school and nearby schools', 'To no one, because the sample was random']);
          return Q(EV, 'Sampling & generalizing', 'Medium', { prompt: `A researcher selected ${n} students at random from one large high school and asked how many hours they sleep on school nights. To which group can the results most appropriately be generalized?`, ...c,
            explanation: `A random sample represents the population it was drawn from: <b>that one high school</b>.<br>Students at other schools weren't sampled, so the results can't be extended to them.` }); },
        (t) => { const c = mc(t, 'People who chose to respond may have stronger opinions than the town\'s residents as a whole.', ['The sample size was too small to give any information.', 'Online polls always produce accurate results.', 'Every resident had an equal chance of responding.']);
          return Q(EV, 'Sampling & generalizing', 'Medium', { prompt: `A town's newspaper posted an online poll asking readers whether the town should build a new stadium. Of the ${t.int(400, 900)} people who responded, ${t.int(65, 85)}% said yes. Why might this result not represent the opinion of all town residents?`, ...c,
            explanation: `This is a <b>voluntary response</b> sample: people choose whether to answer, and those with strong opinions are more likely to.<br>So the result may not reflect all residents.` }); },
        (t) => { const c = mc(t, 'Select 10th graders at random from a list of all 10th graders in the district', ['Measure the 10th graders on the district\'s basketball teams', 'Ask for 10th-grade volunteers at one school', 'Measure the first 50 10th graders who arrive at school one morning']);
          return Q(EV, 'Sampling & generalizing', 'Easy', { prompt: 'A school district wants to estimate the average height of all its 10th graders. Which sampling method is most likely to give an unbiased estimate?', ...c,
            explanation: `An unbiased estimate needs every 10th grader to have an equal chance of being chosen: a <b>random sample from the whole district</b>.<br>Basketball players, volunteers, and early arrivals are convenience samples that may differ from typical students.` }); },
      ],
      'Experiments & causation': [
        (t) => { const c = mc(t, 'There is an association between coffee drinking and lifespan, but the study cannot show that coffee causes longer life.', ['Drinking coffee causes people to live longer.', 'Drinking coffee has no effect on lifespan.', 'Everyone who drinks coffee will live longer than people who do not.']);
          return Q(EV, 'Experiments & causation', 'Medium', { prompt: `An observational study of ${fmt(t.int(5, 20) * 1000)} adults found that people who drank more coffee tended to live longer. Which conclusion is best supported by the study?`, ...c,
            explanation: `In an observational study, people choose their own habits, so other differences (diet, income, health) could explain the pattern.<br>Without random assignment, the study shows an <b>association</b>, not cause and effect.` }); },
        (t) => { const n = t.pick([300, 400, 600]); const c = mc(t, 'The program likely caused the improvement for students in the district.', ['The program likely caused the improvement, but only for the students in the study.', 'The results show an association only, because the students were randomly selected.', 'No conclusion is possible because the sample was random.']);
          return Q(EV, 'Experiments & causation', 'Hard', { prompt: `Researchers randomly selected ${n} students from all the students in a large school district. They then randomly assigned half to a new reading program and half to the usual program. The new-program group improved significantly more. Which conclusion is most appropriate?`, ...c,
            explanation: `<b>Random assignment</b> to programs supports a cause-and-effect conclusion.<br><b>Random selection</b> from the whole district lets that conclusion extend to the district's students. With both, the program likely caused the improvement for students in the district.` }); },
      ],
    },
  };
  function sgnS(n) { return n < 0 ? ` − ${-n}` : n > 0 ? ` + ${n}` : ''; }
});
