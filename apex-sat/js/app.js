(() => {
  const app = document.getElementById('app');
  const header = document.getElementById('site-header');
  const LETTERS = 'ABCD';
  const SUBJECTS = {
    english: { name: 'English', full: 'Reading & Writing', bank: ENGLISH_PRACTICE, lede: 'Short passages, one question each. Master the four domains of the Reading and Writing section.' },
    math: { name: 'Math', full: 'Math', bank: MATH_PRACTICE, lede: 'Algebra through trigonometry, with the Desmos graphing calculator built right in, just like test day.' },
  };
  // Every practice set runs in the same exam interface.
  const BANKS = {
    english: { key: 'english', subject: 'english', title: 'English Practice', questions: ENGLISH_PRACTICE, groups: DOMAINS.english, exit: '#/english/practice' },
    math: { key: 'math', subject: 'math', title: 'Math Practice', questions: MATH_PRACTICE, groups: DOMAINS.math, exit: '#/math/practice' },
    vocab: { key: 'vocab', subject: 'english', title: 'Vocab Practice', questions: VOCAB_PRACTICE, groups: VOCAB_GROUPS, exit: '#/english/vocab/practice' },
    grammar: { key: 'grammar', subject: 'english', title: 'Grammar Practice', questions: GRAMMAR_PRACTICE, groups: GRAMMAR_GROUPS, exit: '#/english/grammar/practice' },
  };
  const CREATOR_LINKEDIN = 'https://www.linkedin.com/in/joe-mach-485171398/'; // paste Joe's LinkedIn profile URL here to show it in the About card
  const fmtN = (n) => n.toLocaleString('en-US');
  const subjectOf = (d) => (DOMAINS.math.some((g) => g.id === d) ? 'math' : DOMAINS.english.some((g) => g.id === d) ? 'english' : null);

  const DIFF_RANK = { Easy: 0, Medium: 1, Hard: 2 };
  // Questions ordered domain → topic → part, which is also the picker's order. Inside a topic the question types
  // (subtopics) and difficulties are mixed (mixTopic) so the same type doesn't come twice in a row. A topic keeps
  // the same number of parts on the path as before (one per ~PART_SIZE questions of each type). Banks without
  // subtopics (vocab, grammar) are split by size alone.
  const PART_SIZE = 10;
  // Shuffle a topic (seeded, so the order is the same every visit): question types never twice in a row where
  // avoidable, difficulty keeps changing, and look-alike prompts stay apart.
  const seedRand = (str) => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; };
  const promptKey = (q) => String(q.prompt || '').replace(/<[^>]+>/g, ' ').replace(/[^a-z ]/gi, ' ').toLowerCase().split(/\s+/).filter(Boolean).slice(-8).join(' ');
  function mixTopic(run, key) {
    const rnd = seedRand(key);
    const left = run.map((q) => ({ q, t: q.sub || '', k: promptKey(q), r: rnd() }));
    const count = {}; for (const x of left) count[x.t] = (count[x.t] || 0) + 1;
    const out = [];
    while (left.length) {
      const p1 = out[out.length - 1], p2 = out[out.length - 2];
      const recent = out.slice(-4);
      let best = 0, bestScore = Infinity;
      left.forEach((x, i) => {
        let sc = x.r;
        if (p1 && p1.t === x.t) sc += 10;
        if (p2 && p2.t === x.t) sc += 3;
        if (p1 && p1.q.difficulty === x.q.difficulty) sc += 3;
        if (p2 && p2.q.difficulty === x.q.difficulty) sc += 1;
        if (recent.some((y) => y.k === x.k)) sc += 6;
        sc -= 6 * count[x.t] / run.length; // the biggest type goes first so it doesn't pile up at the end
        if (sc < bestScore) { bestScore = sc; best = i; }
      });
      const [x] = left.splice(best, 1);
      count[x.t]--;
      out.push(x);
    }
    return out.map((x) => x.q);
  }
  // Math and English practice run like the real digital SAT: modules of 22 (Math) or 27 (Reading & Writing)
  // questions. Each module draws from every domain in SAT proportions with a spread of difficulty. Math modules mix
  // all domains and run Easy → Hard; Reading & Writing modules group questions by type in the test's order
  // (Craft & Structure → Information & Ideas → Conventions → Expression of Ideas), each type Easy → Hard.
  const SAT_MODULE = { math: { size: 22, order: ['algebra', 'advanced', 'psda', 'geometry'] }, english: { size: 27, order: ['craft', 'info', 'conventions', 'expression'] } };
  function satModules(bank, spec) {
    const rnd = seedRand(bank.key);
    const M = Math.max(1, Math.round(bank.questions.length / spec.size));
    const mods = Array.from({ length: M }, () => []);
    let turn = 0;
    for (const d of spec.order) { // deal each domain round-robin, Easy → Hard, so every module gets a share of each level
      const qs = mixTopic(bank.questions.filter((q) => q.domain === d), bank.key + d)
        .sort((a, b) => DIFF_RANK[a.difficulty] - DIFF_RANK[b.difficulty]);
      for (const q of qs) mods[turn++ % M].push(q);
    }
    const TEST_ORDER = { expression: ['Transitions', 'Rhetorical Synthesis'] }; // the notes questions close a real module
    const skillRank = (q) => (TEST_ORDER[q.domain] || bank.skills[q.domain]).indexOf(q.skill);
    return mods.map((qs, k) => {
      let order;
      if (bank.key === 'math') { // Easy → Hard; inside a level, no two of the same topic/type back to back
        order = ['Easy', 'Medium', 'Hard'].flatMap((d) => mixTopic(qs.filter((q) => q.difficulty === d).map((q) => ({ ...q, sub: q.skill + '|' + (q.sub || '') })), `${bank.key}${k}${d}`))
          .map((x) => qs.find((q) => q.id === x.id));
      } else {
        order = [...qs].sort((a, b) => spec.order.indexOf(a.domain) - spec.order.indexOf(b.domain) || skillRank(a) - skillRank(b) || DIFF_RANK[a.difficulty] - DIFF_RANK[b.difficulty] || rnd() - 0.5);
      }
      return { module: k + 1, count: M, qs: order };
    });
  }
  function orderedBank(bank) {
    if (bank.ordered) return bank.ordered;
    const gi = (id) => bank.groups.findIndex((g) => g.id === id);
    const skills = {};
    for (const g of bank.groups) skills[g.id] = [...(SKILL_ORDER[g.id] || [])];
    for (const q of bank.questions) {
      const s = (skills[q.domain] ||= []);
      if (!s.includes(q.skill)) s.push(q.skill);
    }
    bank.skills = skills;
    const sorted = [...bank.questions].sort((a, b) =>
      gi(a.domain) - gi(b.domain)
      || skills[a.domain].indexOf(a.skill) - skills[b.domain].indexOf(b.skill)
      || DIFF_RANK[a.difficulty] - DIFF_RANK[b.difficulty]);
    bank.parts = []; // [{ domain, skill, part, count, types, qs: [question] }]
    for (let i = 0; i < sorted.length;) { // one topic at a time
      let j = i;
      while (j < sorted.length && sorted[j].domain === sorted[i].domain && sorted[j].skill === sorted[i].skill) j++;
      const run = sorted.slice(i, j);
      const subs = SUBTOPICS[run[0].skill];
      let qs = run, n = Math.ceil(run.length / PART_SIZE);
      if (subs) {
        const per = {}; for (const q of run) per[q.sub || ''] = (per[q.sub || ''] || 0) + 1;
        n = Object.values(per).reduce((t, c) => t + Math.ceil(c / PART_SIZE), 0); // same path as before
        qs = mixTopic(run, run[0].domain + '|' + run[0].skill);
      }
      for (let k = 0; k < n; k++) {
        const part = qs.slice(Math.round(k * qs.length / n), Math.round((k + 1) * qs.length / n));
        bank.parts.push({ domain: run[0].domain, skill: run[0].skill, part: k + 1, count: n, types: new Set(part.map((q) => q.sub).filter(Boolean)).size, qs: part });
      }
      i = j;
    }
    if (SAT_MODULE[bank.key]) bank.parts = satModules(bank, SAT_MODULE[bank.key]);
    bank.ordered = bank.parts.flatMap((p) => p.qs);
    return bank.ordered;
  }
  const groupName = (bank, id) => (bank.groups.find((g) => g.id === id) || {}).name || id;
  const diffPill = (d) => (d ? `<span class="diff diff-${d}">${d}</span>` : '');

  const TIPS = {
    english: [
      'Read the question prompt before the passage. Every passage has exactly one question, so knowing what you\'re hunting for saves time.',
      'For Words in Context, cover the choices and predict your own word from the clues in the sentence, then pick the closest match.',
      'For boundary questions, first find the independent clauses. Two of them need a period, a semicolon, a colon, or a comma plus a conjunction.',
      'For Rhetorical Synthesis, ignore which choice is "most true" and pick the one that does exactly what the stated goal asks.',
      'Use the ABC tool to cross out choices you\'ve ruled out. Narrowing to two answers makes the final decision much easier.',
    ],
    math: [
      'Desmos is available on every Math question. Graph systems to find intersections, and click a parabola to see its vertex and zeros.',
      'Circle what the question actually asks for. Many traps are the value of x when the question wants 6x − 4.',
      'Grid-in answers can be fractions or decimals, and negatives are allowed. Never type a % or $ sign.',
      'Open the Reference sheet for area, volume, the Pythagorean theorem, and the special right triangles.',
      'When the algebra gets messy, try plugging in the answer choices or picking easy numbers.',
    ],
  };
  const ICON = {
    calc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/></svg>',
    ref: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 8h7M9 12h5"/></svg>',
    fs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/></svg>',
    fsExit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v4a1 1 0 0 1-1 1H4M20 9h-4a1 1 0 0 1-1-1V4M15 20v-4a1 1 0 0 1 1-1h4M4 15h4a1 1 0 0 1 1 1v4"/></svg>',
    exit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10"/></svg>',
    bookmark: '<svg viewBox="0 0 16 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2 2.5A1.5 1.5 0 0 1 3.5 1h9A1.5 1.5 0 0 1 14 2.5V19l-6-4-6 4z"/></svg>',
    expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>',
    popout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="12" height="12" rx="2"/><path d="M11 3h10v10M21 3l-9 9"/></svg>',
    dock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 8.5h.01M11 8.5h5M8 12h.01M11 12h5M8 15.5h.01M11 15.5h5"/></svg>',
    arrowL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    chevD: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    arrowR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    arrowUR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5.5" width="3.4" height="13" rx="1.2"/><rect x="13.6" y="5.5" width="3.4" height="13" rx="1.2"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.8v12.4a1 1 0 0 0 1.5.86l10-6.2a1 1 0 0 0 0-1.72l-10-6.2A1 1 0 0 0 8 5.8z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-2.8 3.6M6.6 6.6C3.7 8.5 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
    retry: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.6M4 4v4.6h4.6"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3z"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>',
    graph: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v16h16M7 15c2-6 4-8 6-4s4 2 6-4"/></svg>',
    collapse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h6v6M20 10h-6V4M10 14l-7 7M14 10l7-7"/></svg>',
  };
  const SPR_DIRECTIONS = `<div class="spr-directions">
    <h3>Student-produced response directions</h3>
    <ul>
      <li>If you find more than one correct answer, enter only one answer.</li>
      <li>You can enter up to 5 characters for a positive answer and up to 6 characters (including the negative sign) for a negative answer.</li>
      <li>If your answer is a fraction that doesn't fit in the space, enter the decimal equivalent.</li>
      <li>If your answer is a decimal that doesn't fit, you can truncate or round at the fourth digit.</li>
      <li>Enter a mixed number (such as 3½) as an improper fraction (7/2) or its decimal (3.5).</li>
      <li>Don't enter symbols such as a percent sign, comma, or dollar sign.</li>
    </ul>
    <table class="spr-table">
      <tr><th>Answer</th><th>Acceptable</th><th>Not acceptable</th></tr>
      <tr><td>3.5</td><td>3.5, 3.50, 7/2</td><td>31/2, 3 1/2</td></tr>
      <tr><td>2/3</td><td>2/3, .6666, .6667, 0.666, 0.667</td><td>0.66, .66, 0.67, .67</td></tr>
      <tr><td>−1/3</td><td>−1/3, −.3333, −0.333</td><td>−.33, −0.33</td></tr>
    </table>
  </div>`;
  const REFERENCE = `
    <div class="ref-grid">
      <div><b>Circle</b>A = πr²<br>C = 2πr</div>
      <div><b>Rectangle</b>A = ℓw</div>
      <div><b>Triangle</b>A = ½bh</div>
      <div><b>Pythagorean</b>c² = a² + b²</div>
      <div><b>30°-60°-90°</b>x, x√3, 2x</div>
      <div><b>45°-45°-90°</b>s, s, s√2</div>
      <div><b>Rectangular prism</b>V = ℓwh</div>
      <div><b>Cylinder</b>V = πr²h</div>
      <div><b>Sphere</b>V = (4/3)πr³</div>
      <div><b>Cone</b>V = (1/3)πr²h</div>
      <div><b>Pyramid</b>V = (1/3)ℓwh</div>
    </div>
    <ul class="ref-notes">
      <li>The number of degrees of arc in a circle is 360.</li>
      <li>The number of radians of arc in a circle is 2π.</li>
      <li>The sum of the measures in degrees of the angles of a triangle is 180.</li>
    </ul>`;

  let cleanup = null;

  // ---------- Utilities ----------
  // Progress lives only in memory, so every visit (open or refresh) starts fresh.
  // Values are stored as JSON copies so callers can't mutate saved state by accident.
  const FIREBASE_VERSION = '10.12.2';
  const account = { enabled: !!window.APEX_FIREBASE_CONFIG, user: null, db: null, saveTimer: null, menu: false, note: '', error: '', syncing: false };
  const GOOGLE_G = '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  const STASH_KEY = 'apexsat:signin-stash';
  const memory = new Map();
  const store = {
    get(k, d) { return memory.has(k) ? JSON.parse(memory.get(k)) : d; },
    set(k, v) { memory.set(k, JSON.stringify(v)); if (account.user) scheduleSave(); },
  };
  // Clear anything an earlier version saved to the browser.
  try { Object.keys(localStorage).filter((k) => k.startsWith('apex:')).forEach((k) => localStorage.removeItem(k)); } catch { /* storage unavailable */ }
  for (const k in ICON) ICON[k] = ICON[k].replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
  const announce = (msg) => { const el = document.getElementById('sr-live'); if (el) { el.textContent = ''; setTimeout(() => { el.textContent = msg; }, 50); } };
  document.querySelector('[data-skip]')?.addEventListener('click', (e) => { e.preventDefault(); document.getElementById('app').focus(); });
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const domainName = (subj, id) => (DOMAINS[subj].find((d) => d.id === id) || {}).name || id;
  const isBlank = (r) => r === undefined || r === null || r === '';
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  function parseNum(s) {
    s = String(s).trim().replace(/\s+/g, '').replace(/[−–]/g, '-');
    if (!s) return NaN;
    if (s.includes('/')) {
      const [a, b] = s.split('/');
      return Number(a) / Number(b);
    }
    return Number(s);
  }
  function isCorrect(q, r) {
    if (isBlank(r)) return false;
    if (q.type === 'spr') {
      const v = parseNum(r);
      return Number.isFinite(v) && Math.abs(v - q.answer) < 0.001;
    }
    return r === q.answer;
  }
  const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const scaled = (c, n) => 200 + Math.round((600 * c) / n / 10) * 10;

  // ---------- Smooth scrolling ----------
  let lenis = null;
  try {
    if (window.Lenis && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      lenis = new Lenis({ lerp: 0.16, smoothWheel: true, wheelMultiplier: 1.05 }); // quick to follow the wheel, still smooth
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  } catch { lenis = null; }
  function jumpTop() {
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }

  // ---------- Exam mode + full screen ----------
  const ui = {
    calcOpen: false,
    refOpen: false,
    navOpen: false,
    elim: false,
    split: store.get('split', 50),
    calcMode: store.get('calcMode', 'split'),
    calcSplit: store.get('calcSplit', 50),
    calcPos: store.get('calcPos', null),
    calcPrev: null,
  };
  const crossed = {};
  const crossSet = (key) => (crossed[key] ||= new Set());

  function setHeaderH() { document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px'); }
  window.addEventListener('resize', setHeaderH);
  setHeaderH();

  function enterExamMode() {
    document.body.classList.add('exam-mode');
    setHeaderH();
    jumpTop();
    lenis?.stop();
  }
  function leaveExamMode() {
    document.body.classList.remove('exam-mode');
    lenis?.start();
  }
  const isFs = () => document.body.classList.contains('exam-fs');
  function refreshFsButtons() {
    document.querySelectorAll('[data-tool-fs]').forEach((b) => {
      b.innerHTML = `${isFs() ? ICON.fsExit : ICON.fs}<span>${isFs() ? 'Exit full screen' : 'Full screen'}</span>`;
      b.classList.toggle('on', isFs());
    });
  }
  function setFs(on) {
    document.body.classList.toggle('exam-fs', on);
    if (on) {
      document.documentElement.requestFullscreen?.().catch(() => { /* CSS focus mode still applies */ });
    } else if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    refreshFsButtons();
    requestAnimationFrame(() => calc?.resize());
  }
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && isFs()) {
      document.body.classList.remove('exam-fs');
      refreshFsButtons();
      requestAnimationFrame(() => calc?.resize());
    }
  });

  // ---------- Desmos ----------
  let calcEl = null;
  let calc = null;
  function mountCalc(slot) {
    if (!slot) return;
    if (!calcEl) {
      calcEl = document.createElement('div');
      calcEl.className = 'desmos-host';
      slot.appendChild(calcEl);
      try {
        if (window.Desmos) calc = Desmos.GraphingCalculator(calcEl, { keypad: true, expressions: true, settingsMenu: true, zoomButtons: true, border: false, regressionTemplates: true, customRegressions: true, pasteTableData: true, zoomFit: true, distributions: true });
      } catch { calc = null; }
      if (!calc) calcEl.innerHTML = '<iframe src="https://www.desmos.com/calculator" title="Desmos graphing calculator"></iframe>';
    } else {
      slot.appendChild(calcEl);
    }
    if (calc) requestAnimationFrame(() => calc.resize());
  }
  // Strings are LaTeX lines; objects are full Desmos expressions (e.g. tables). Optional bounds frame the graph.
  function loadIntoCalc(exprs, bounds) {
    if (!calc) return;
    calc.setBlank();
    exprs.forEach((e, i) => calc.setExpression(typeof e === 'string' ? { id: 'q' + i, latex: e } : { id: 'q' + i, ...e }));
    if (bounds) calc.setMathBounds(bounds);
  }
  function defaultCalcPos() {
    const w = Math.min(460, innerWidth - 32);
    const h = Math.min(600, innerHeight - 180);
    return { x: innerWidth - w - 24, y: Math.min(140, innerHeight - h - 16), w, h };
  }
  function calcFloatHtml() {
    const p = ui.calcPos || defaultCalcPos();
    p.w = clamp(p.w, 300, innerWidth - 16);
    p.h = clamp(p.h, 320, innerHeight - 16);
    p.x = clamp(p.x, 8, innerWidth - p.w - 8);
    p.y = clamp(p.y, 8, innerHeight - 60);
    ui.calcPos = p;
    return `<div class="calc-float" id="calc-float" style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px" role="dialog" aria-label="Desmos graphing calculator">
      <div class="calc-head" data-calc-drag title="Drag to move">
        <span class="grip"><i></i>${ICON.calc}Calculator</span>
        <span class="btns">
          <button data-calc-dock aria-label="Dock calculator in split view" title="Split view">${ICON.dock}</button>
          <button data-calc-expand aria-label="${ui.calcPrev ? 'Collapse' : 'Expand'} calculator" title="${ui.calcPrev ? 'Collapse' : 'Expand'}">${ui.calcPrev ? ICON.collapse : ICON.expand}</button>
          <button data-calc-close aria-label="Close calculator" title="Close">${ICON.x}</button>
        </span>
      </div>
      <div class="calc-slot" id="calc-slot"></div>
      <div class="calc-shield"></div>
      <div class="calc-resize" data-calc-resize title="Drag to resize"></div>
    </div>`;
  }
  function wireCalcFloat() {
    const win = document.getElementById('calc-float');
    if (!win) return;
    mountCalc(document.getElementById('calc-slot'));
    const head = win.querySelector('[data-calc-drag]');
    const grip = win.querySelector('[data-calc-resize]');
    const drag = (handle, onMove) => handle.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      e.preventDefault();
      const start = { x: e.clientX, y: e.clientY, ...ui.calcPos };
      handle.setPointerCapture(e.pointerId);
      win.classList.add('busy');
      handle.classList.add('dragging');
      const move = (ev) => onMove(ev.clientX - start.x, ev.clientY - start.y, start);
      const up = () => {
        handle.removeEventListener('pointermove', move);
        handle.removeEventListener('pointerup', up);
        handle.removeEventListener('pointercancel', up);
        win.classList.remove('busy');
        handle.classList.remove('dragging');
        store.set('calcPos', ui.calcPos);
        calc?.resize();
      };
      handle.addEventListener('pointermove', move);
      handle.addEventListener('pointerup', up);
      handle.addEventListener('pointercancel', up);
    });
    drag(head, (dx, dy, s) => {
      ui.calcPos.x = clamp(s.x + dx, 8, innerWidth - s.w - 8);
      ui.calcPos.y = clamp(s.y + dy, 8, innerHeight - 60);
      win.style.left = ui.calcPos.x + 'px';
      win.style.top = ui.calcPos.y + 'px';
    });
    drag(grip, (dx, dy, s) => {
      ui.calcPos.w = clamp(s.w + dx, 300, innerWidth - s.x - 8);
      ui.calcPos.h = clamp(s.h + dy, 320, innerHeight - s.y - 8);
      win.style.width = ui.calcPos.w + 'px';
      win.style.height = ui.calcPos.h + 'px';
      calc?.resize();
    });
  }

  // ---------- Question rendering ----------
  // ---------- "Stuck? Find out how we did it" ----------
  // LaTeX → what a student actually types into Desmos.
  const typeable = (latex) => latex.replace(/\\operatorname\{([^}]*)\}/g, '$1').replace(/\\left|\\right/g, '').replace(/\\sqrt\{([^}]*)\}/g, 'sqrt($1)').replace(/\^\{([^}]*)\}/g, '^($1)')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)').replace(/\\cdot/g, '*').replace(/\\le\s?/g, '<=').replace(/\\ge\s?/g, '>=').replace(/\\sim/g, '~').replace(/_1/g, '1')
    .replace(/\\pi/g, 'pi').replace(/\\(sin|cos|tan|arctan|max|min)/g, '$1');
  function howTo(q) {
    if (q.domain && subjectOf(q.domain) === 'math' || /^m/.test(q.id)) {
      const h = q.how || (typeof DESMOS_HOW !== 'undefined' && DESMOS_HOW[q.id]);
      const regression = !!q.regression || !!h?.exprs?.some((e) => typeof e === 'string' && e.includes('\\sim') && /_1/.test(e));
      if (h && h.exprs.length) return { title: regression ? 'How to get there with a Desmos regression' : 'How to get there with Desmos', steps: h.steps, exprs: h.exprs, bounds: h.bounds, regression };
      if (h) return { title: 'How to get there', steps: h.steps };
      if (q.desmos?.length) {
        const lines = q.desmos.filter((e) => typeof e === 'string');
        return { title: 'How to get there with Desmos', exprs: q.desmos, steps: [
          `Open the calculator and type ${lines.map((e) => K(esc(typeable(e)))).join(lines.length > 2 ? ', ' : ' and ')}${lines.length > 1 ? ', each on its own line' : ''}. Or press <b>Load this into Desmos</b> below.`,
          lines.length > 1 ? 'Click where the graphs cross or touch. Desmos labels the point with its coordinates, and any line like <i>f</i>(3) shows its value on the right.' : 'Click the graph to see labeled points: intercepts, the vertex, or the value on the line.',
          'Compare what Desmos shows with exactly what the question asks for, then answer.',
        ] };
      }
      return { title: 'How to get there', steps: ['Underline exactly what the question asks for, since traps often answer a different question.', 'Follow the solution above one line at a time, writing each step down.', 'Check your answer: plug it back into the problem, or open the reference sheet for any formula.'] };
    }
    const L = COACH_LEVELS.find((l) => l.pool(q));
    if (L) return { title: `How to get there: ${L.power.name}`, steps: L.power.steps };
    return { title: 'How to get there', steps: ['Read the question first so you know what to look for.', 'Predict an answer in your own words from the text before looking at the choices.', 'Eliminate choices that are off-topic, too extreme, or not supported by the text.'] };
  }
  // Shown under any question solved with a table + regression.
  const REGRESSION_GUIDE = `<details class="howto-block reg-guide" open>
    <summary><h4>How regressions work</h4></summary>
    <p>A <b>regression</b> finds the equation that best fits a set of points. Reach for it whenever the SAT gives you a <b>table of <i>x</i> and <i>y</i> values</b> and asks for an equation, a slope, a growth rate, or a prediction. Desmos does the algebra for you.</p>
    <ol class="howto-steps">
      <li><b>Make a table.</b> Click <b>+</b> → <b>table</b>. Inputs go in <i>x</i>₁, outputs in <i>y</i>₁. (Typing <code class="dk">x1</code> works; Desmos turns the 1 into a subscript.)</li>
      <li><b>Pick a model by how <i>y</i> changes.</b> Type it on a new line with <b>~</b> (Shift + \`), not =. The ~ means "find the best fit."</li>
      <li><b>Read the results</b> under the line: the parameters (like <i>m</i> and <i>b</i>) and <i>r</i>². An <i>r</i>² near 1 means the model fits the data well.</li>
      <li><b>Use the parameters.</b> Desmos remembers them, so <code class="dk">m*10+b</code> or <code class="dk">a*b^10</code> predicts the value at <i>x</i> = 10.</li>
    </ol>
    <div class="reg-wrap"><table class="reg-table">
      <thead><tr><th>If <i>y</i>…</th><th>Model</th><th>Type in Desmos</th></tr></thead>
      <tbody>
        <tr><td>changes by the same <b>amount</b> each step</td><td>Linear</td><td><code class="dk">y1~mx1+b</code></td></tr>
        <tr><td>is multiplied by the same <b>factor</b> each step</td><td>Exponential</td><td><code class="dk">y1~ab^x1</code></td></tr>
        <tr><td>goes up then down (or down then up)</td><td>Quadratic</td><td><code class="dk">y1~ax1^2+bx1+c</code></td></tr>
      </tbody>
    </table></div>
  </details>`;
  function howHtml(q, showWhy) {
    const h = howTo(q);
    const ans = q.type === 'spr' ? esc(q.answerText) : LETTERS[q.answer];
    return `<section class="howto" aria-label="How we did it">
      <div class="howto-head"><span class="howto-ico">${ICON.bulb}</span><h3>How we did it</h3></div>
      ${showWhy ? `<div class="howto-block"><h4>Why the answer is ${ans}</h4><div class="ex-body">${q.explanation}</div></div>` : ''}
      <div class="howto-block"><h4>${h.title}</h4><ol class="howto-steps">${h.steps.map((x) => `<li>${x}</li>`).join('')}</ol>
        ${h.exprs?.length ? `<button class="pill-btn" data-load-how>${ICON.graph}Load this into Desmos</button>` : ''}</div>
      ${h.regression ? REGRESSION_GUIDE : ''}
    </section>`;
  }

  // Light math typesetting: variables and numbers in a math face (CSS), and √(…) drawn with a real radical bar.
  const typeset = (html) => String(html ?? '').replace(/√\(([^()]*)\)/g, '<span class="rad">√<span class="rad-in">$1</span></span>');

  // The solution card: numbered steps, then the Desmos way with the exact lines to type.
  function solutionHtml(q, resp, graded) {
    const h = howTo(q);
    const math = (q.domain && subjectOf(q.domain) === 'math') || /^m/.test(q.id);
    const correct = q.type === 'spr' ? esc(q.answerText).replace(/^-/, '−') : LETTERS[q.answer];
    let steps = String(q.explanation || '').split(/<br\s*\/?>/i).map((x) => x.trim()).filter(Boolean);
    const pretty = (x) => esc(x).replace(/\s*([+=~]|&lt;=|&gt;=|&lt;|&gt;)\s*/g, ' $1 ').replace(/(\S)\s*-\s*/g, '$1 − ').replace(/^-/, '−');
    const lines = (h.exprs || []).map((e) => (typeof e === 'string' ? pretty(typeable(e)) : e && e.type === 'table' ? `table: ${e.columns.map((c) => `${typeable(c.latex)} = ${c.values.join(', ')}`).join(' · ')}` : null)).filter(Boolean);
    if (lines.length) steps = steps.filter((x) => !/^<b>Desmos:<\/b>/.test(x));
    const desmos = math && lines.length ? h.steps : [];
    const all = [...steps.map((x) => ({ x })), ...desmos.map((x, i) => ({ x, desmos: i === 0 }))];
    const ok = graded && isCorrect(q, resp);
    return `<section class="solution" aria-label="Solution">
      <div class="sol-head">
        <span class="tri open" aria-hidden="true"></span><h3>Solution</h3>
        ${graded ? `<span class="sol-verdict ${ok ? 'ok' : 'no'}">${ok ? ICON.check : ICON.x}${ok ? 'Correct' : 'Not quite'}</span>` : ''}
        <span class="sol-ans">Answer: <b>${correct}</b></span>
        <button class="sol-min" data-sol aria-label="Hide solution" title="Hide solution">−</button>
      </div>
      <div class="sol-body">
        <ol class="sol-steps">${all.map((st, i) => `<li>${st.desmos ? '<p class="sol-sub">With Desmos</p>' : ''}<b class="step-n">Step ${i + 1}.</b> ${typeset(st.x)}</li>`).join('')}</ol>
        ${lines.length ? `<div class="sol-exprs"><ol>${lines.map((l) => `<li><span>${l}</span></li>`).join('')}</ol>
          <div class="sol-exprs-foot"><button class="mini-btn" data-load-how>${ICON.graph}Graph it here</button></div></div>` : ''}
        ${!math && h.steps?.length ? `<div class="sol-strategy"><h4>${esc(h.title.replace('How to get there', 'Strategy'))}</h4><ul>${h.steps.map((x) => `<li>${x}</li>`).join('')}</ul></div>` : ''}
        ${h.regression ? REGRESSION_GUIDE : ''}
      </div>
    </section>`;
  }
  function historyHtml(q, hist) {
    const show = (r) => (q.type === 'spr' ? esc(String(r)) : LETTERS[r] ?? '–');
    return `<ol class="hist-list">${hist.map((a, i) => `<li class="${a.correct ? 'ok' : 'no'}"><b>Attempt ${i + 1}</b><span>${show(a.resp)}</span><span>${a.correct ? 'Correct' : 'Incorrect'}</span><span>${fmtClock(a.t || 0)}</span><span>${new Date(a.at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span></li>`).join('')}</ol>`;
  }

  function explanationHtml(q, selected) {
    const ok = isCorrect(q, selected);
    const verdict = ok ? 'Correct!' : isBlank(selected) ? 'Not answered' : 'Not quite';
    const correct = q.type === 'spr' ? q.answerText : LETTERS[q.answer];
    return `<div class="explanation ${ok ? 'ok' : 'no'}">
      <div class="verdict"><span class="v-ico">${ok ? ICON.check : ICON.x}</span>${verdict}<span class="v-ans">Answer: ${correct}${!ok && !isBlank(selected) && q.type === 'spr' ? ` · You entered ${esc(selected)}` : ''}</span></div>
      <div class="ex-body">${q.explanation}</div>
    </div>`;
  }

  function answersHtml(q, o) {
    if (q.type === 'spr') {
      const cls = o.reveal ? (isCorrect(q, o.selected) ? 'correct' : 'wrong') : '';
      const v = o.selected ?? '';
      return `<div class="spr">
        <label for="spr-${q.id}">Your answer</label>
        <input id="spr-${q.id}" class="${cls}" data-spr inputmode="decimal" autocomplete="off" maxlength="6" placeholder="e.g. 3/4 or 0.75…" value="${esc(v)}" ${o.reveal ? 'disabled' : ''}>
        <span class="spr-preview" data-spr-preview>${v ? `Answer preview: <b>${esc(v)}</b>` : ''}</span>
      </div>`;
    }
    const set = o.crossed || new Set();
    return `<div class="choices" role="radiogroup">${q.choices.map((c, i) => {
      const isX = !o.reveal && set.has(i);
      let cls = 'choice';
      if (o.reveal) { if (i === q.answer) cls += ' correct'; else if (i === o.selected) cls += ' wrong'; }
      else if (i === o.selected) cls += ' selected';
      const elimBtn = o.elim && !o.reveal
        ? (isX ? `<button class="elim undo" data-elim="${i}" aria-label="Restore choice ${LETTERS[i]}">Undo</button>`
               : `<button class="elim" data-elim="${i}" aria-label="Cross out choice ${LETTERS[i]}" title="Cross out ${LETTERS[i]}">${LETTERS[i]}</button>`)
        : '';
      return `<div class="choice-row ${isX ? 'crossed' : ''}">
        <button class="${cls}" data-choice="${i}" role="radio" aria-checked="${i === o.selected}" ${o.reveal ? 'disabled' : ''}><span class="letter">${o.reveal && i === q.answer ? ICON.check : o.reveal && i === o.selected ? ICON.x : LETTERS[i]}</span><span class="c-text">${typeset(c)}</span></button>${elimBtn}
      </div>`;
    }).join('')}</div>`;
  }

  // Question layout: tag pills, numbered title, prompt, answer cards, then inline actions.
  // Passages (or grid-in directions) get their own pane; Desmos can dock as the right half.
  function questionMain(q, o) {
    const left = q.passage || (q.type === 'spr' ? SPR_DIRECTIONS : '');
    const qhead = `<div class="qtags">
        ${o.tag ? (o.tagHref ? `<a class="tag-pill tag-link" href="${o.tagHref}" title="See all ${o.tag} questions">${o.tag}${ICON.arrowUR}</a>` : `<span class="tag-pill">${o.tag}</span>`) : ''}${q.difficulty ? `<span class="tag-pill diff-pill diff-${q.difficulty}">${q.difficulty}</span>` : ''}
        <span class="spacer"></span>
        ${o.graph && q.desmos ? `<button class="mini-btn" data-graph title="Load this question's equations into Desmos">${ICON.graph}Graph it</button>` : ''}
        ${q.type !== 'spr' && !o.reveal ? `<button class="mini-btn abc-btn ${ui.elim ? 'on' : ''}" data-abc aria-pressed="${ui.elim}" title="Cross out answer choices"><s>ABC</s></button>` : ''}
      </div>
      <div class="qtitle">
        <span class="qnum">${o.num}</span>
        <h2>${o.title || 'Question ' + o.num}</h2>
        <button class="mark-btn ${o.flagged ? 'on' : ''}" data-flag aria-pressed="${!!o.flagged}" aria-label="${o.flagged ? 'Marked for review' : 'Mark for review'}" title="${o.flagged ? 'Marked for review' : 'Mark for review'}">${ICON.bookmark}</button>
        ${o.report ? `<a class="mark-btn" href="mailto:joehmmach@gmail.com?subject=${encodeURIComponent(`Apex SAT: problem with question ${q.id}`)}" aria-label="Report a problem with this question" title="Report a problem with this question">${ICON.flag}</a>` : ''}
      </div>`;
    const qInner = `<div class="qbody${o.mathFont ? ' math-q' : ''}">${qhead}<div class="prompt">${typeset(q.prompt)}</div>${answersHtml(q, { ...o, elim: ui.elim })}${o.actions ? `<div class="q-actions">${o.actions}</div>` : ''}${o.reveal && o.showSol !== false ? explanationHtml(q, o.selected) : ''}${o.footer || ''}</div>`;
    if (o.calcSplit) {
      const dirs = q.type === 'spr' ? `<details class="spr-dirs"><summary>Student-produced response directions</summary>${SPR_DIRECTIONS}</details>` : '';
      return `<div class="exam-main split calc-split" style="--split:${ui.calcSplit}%">
        <div class="pane question" data-scroll-key="q-${q.id}" data-lenis-prevent><div class="q-inner">${dirs}${qInner}</div></div>
        <div class="divider" data-divider data-split-key="calcSplit" role="separator" aria-orientation="vertical" aria-label="Drag to resize question and calculator"><span></span></div>
        <div class="calc-dock" aria-label="Desmos graphing calculator">
          <div class="calc-head docked">
            <span class="grip">${ICON.calc}Calculator</span>
            <span class="btns">
              <button data-calc-float aria-label="Pop out into a floating window" title="Pop out">${ICON.popout}</button>
              <button data-calc-close aria-label="Close calculator" title="Close">${ICON.x}</button>
            </span>
          </div>
          <div class="calc-slot" id="calc-slot"></div>
        </div>
      </div>`;
    }
    if (left) {
      return `<div class="exam-main split" style="--split:${ui.split}%">
        <div class="pane passage" data-scroll-key="p-${q.id}" data-lenis-prevent><div class="passage-card">${left}</div></div>
        <div class="divider" data-divider role="separator" aria-orientation="vertical" aria-label="Drag to resize panes"><span></span></div>
        <div class="pane question" data-scroll-key="q-${q.id}" data-lenis-prevent><div class="q-inner">${qInner}</div></div>
      </div>`;
    }
    return `<div class="exam-main"><div class="pane question" data-scroll-key="q-${q.id}" data-lenis-prevent><div class="single-inner q-inner">${qInner}</div></div></div>`;
  }

  function toolsHtml(isMath) {
    return `${isMath ? `<button class="ico-btn ref ${ui.refOpen ? 'on' : ''}" data-tool-ref aria-pressed="${ui.refOpen}" title="Reference sheet">${ICON.ref}<span>Reference</span></button>
      <button class="ico-btn calc ${ui.calcOpen ? 'on' : ''}" data-tool-calc aria-pressed="${ui.calcOpen}" title="Desmos calculator">${ICON.calc}<span>Calculator</span></button>` : ''}
      <button class="ico-btn fs ${isFs() ? 'on' : ''}" data-tool-fs title="Full screen">${isFs() ? ICON.fsExit : ICON.fs}<span>${isFs() ? 'Exit full screen' : 'Full screen'}</span></button>`;
  }

  function navPopoverHtml(title, items) {
    return `<div class="popover nav-pop" role="dialog" aria-label="Question navigator">
      <h4>${title}<button data-nav-close aria-label="Close">${ICON.x}</button></h4>
      <div class="legend">${items.legend}</div>
      <div class="q-grid">${items.cells.map((c, i) => `<button data-goto="${i}" class="${c}" aria-label="Question ${i + 1}">${i + 1}</button>`).join('')}</div>
      ${items.extra || ''}
    </div>`;
  }

  function examHtml(o) {
    // The question screen matches where the question sits in the climb: clouds in the sky, stars in space.
    const clouds = (list) => list.map(([x, y, w]) => `<span class="sc-cloud" style="left:${x}%;top:${y}%;width:${w}px">${CLOUD}</span>`).join('');
    const scenery = o.space
      ? '<div class="sc-stars"></div><div class="sc-stars sc-stars-2"></div>'
      : clouds([[-3, 20, 210], [86, 12, 240], [90, 58, 190], [-4, 68, 230], [80, 86, 170]]);
    return `<div class="exam ${o.space ? 'space' : ''}" id="exam">
      <div class="exam-scenery" aria-hidden="true">${scenery}</div>
      <div class="exam-top">
        <div class="exam-left">
          ${o.listBtn ? `<button class="sq-btn ${o.listOpen ? 'on' : ''}" data-list aria-expanded="${!!o.listOpen}" aria-label="${o.listBtn}" title="${o.listBtn}">${ICON.list}</button>` : ''}
          <a class="back-link" href="${o.exitHref}">${ICON.arrowL}${o.exitLabel}</a>
          ${o.title ? `<span class="exam-title">${o.title}</span>` : ''}
        </div>
        <div class="exam-center">${o.center || ''}</div>
        <div class="exam-tools">${o.tools}</div>
      </div>
      ${o.main}
      ${o.nav || ''}
      ${o.extra || ''}
      ${o.isMath && ui.refOpen ? `<div class="popover ref-sheet" data-lenis-prevent role="dialog" aria-label="Reference sheet"><h4>Reference<button data-ref-close aria-label="Close">${ICON.x}</button></h4>${REFERENCE}</div>` : ''}
      ${o.isMath && ui.calcOpen && (ui.calcMode === 'float' || o.noSplit) ? calcFloatHtml() : ''}
    </div>`;
  }

  // Re-render without losing the reader's place in any scrolling pane.
  function captureScroll() {
    const m = {};
    app.querySelectorAll('[data-scroll-key]').forEach((el) => { m[el.dataset.scrollKey] = el.scrollTop; });
    return m;
  }
  function restoreScroll(m) {
    app.querySelectorAll('[data-scroll-key]').forEach((el) => {
      const v = m[el.dataset.scrollKey];
      if (v != null) { el.style.scrollBehavior = 'auto'; el.scrollTop = v; el.style.scrollBehavior = ''; }
    });
  }

  function wireExam(h) {
    const $ = (s) => app.querySelector(s);
    app.querySelectorAll('[data-choice]').forEach((b) => b.addEventListener('click', () => h.select?.(Number(b.dataset.choice))));
    app.querySelectorAll('[data-elim]').forEach((b) => b.addEventListener('click', () => h.elim?.(Number(b.dataset.elim))));
    $('[data-abc]')?.addEventListener('click', () => { ui.elim = !ui.elim; h.rerender(); });
    $('[data-flag]')?.addEventListener('click', () => h.flag?.());
    const spr = $('[data-spr]');
    if (spr && !spr.disabled) {
      const preview = $('[data-spr-preview]');
      spr.addEventListener('input', () => {
        const v = spr.value.trim();
        preview.innerHTML = v ? `Answer preview: <b>${esc(v)}</b>` : '';
        h.spr?.(v);
      });
      spr.addEventListener('keydown', (e) => { if (e.key === 'Enter') h.enter?.(); });
    }
    $('[data-list]')?.addEventListener('click', () => h.list?.());
    $('[data-nav-close]')?.addEventListener('click', () => { ui.navOpen = false; h.rerender(); });
    app.querySelectorAll('[data-goto]').forEach((b) => b.addEventListener('click', () => { ui.navOpen = false; h.goto?.(Number(b.dataset.goto)); }));
    $('[data-tool-calc]')?.addEventListener('click', () => { ui.calcOpen = !ui.calcOpen; h.rerender(); });
    $('[data-tool-ref]')?.addEventListener('click', () => { ui.refOpen = !ui.refOpen; h.rerender(); });
    $('[data-ref-close]')?.addEventListener('click', () => { ui.refOpen = false; h.rerender(); });
    $('[data-tool-fs]')?.addEventListener('click', () => setFs(!isFs()));
    $('[data-calc-close]')?.addEventListener('click', () => { ui.calcOpen = false; h.rerender(); });
    $('[data-calc-expand]')?.addEventListener('click', () => {
      if (ui.calcPrev) { ui.calcPos = ui.calcPrev; ui.calcPrev = null; }
      else {
        ui.calcPrev = { ...ui.calcPos };
        const w = Math.min(960, innerWidth - 48), hgt = innerHeight - 140;
        ui.calcPos = { x: (innerWidth - w) / 2, y: 70, w, h: hgt };
      }
      store.set('calcPos', ui.calcPos);
      h.rerender();
    });
    $('[data-graph]')?.addEventListener('click', () => {
      const exprs = h.graphExprs?.();
      if (!ui.calcOpen) { ui.calcOpen = true; h.rerender(); }
      if (exprs) loadIntoCalc(exprs);
    });

    $('[data-calc-float]')?.addEventListener('click', () => { ui.calcMode = 'float'; store.set('calcMode', 'float'); h.rerender(); });
    $('[data-calc-dock]')?.addEventListener('click', () => { ui.calcMode = 'split'; ui.calcPrev = null; store.set('calcMode', 'split'); h.rerender(); });

    // Drag the divider to resize either split: passage | question, or Desmos | question.
    const div = $('[data-divider]');
    div?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const key = div.dataset.splitKey || 'split';
      const main = div.parentElement;
      const rect = main.getBoundingClientRect();
      div.setPointerCapture(e.pointerId);
      div.classList.add('dragging');
      main.classList.add('resizing');
      const move = (ev) => {
        ui[key] = clamp(((ev.clientX - rect.left) / rect.width) * 100, 20, 80);
        main.style.setProperty('--split', ui[key] + '%');
        if (key === 'calcSplit') calc?.resize();
      };
      const up = () => {
        div.classList.remove('dragging');
        main.classList.remove('resizing');
        div.removeEventListener('pointermove', move);
        div.removeEventListener('pointerup', up);
        store.set(key, ui[key]);
        calc?.resize();
      };
      div.addEventListener('pointermove', move);
      div.addEventListener('pointerup', up);
    });

    if (app.querySelector('.calc-dock')) mountCalc(document.getElementById('calc-slot'));
    wireCalcFloat();
  }

  // ---------- Stats ----------
  function practiceLog(subj) { return store.get('practice:' + subj, {}); }
  function overallStats() {
    let answered = 0, correct = 0;
    for (const s of Object.keys(BANKS)) {
      for (const r of Object.values(practiceLog(s))) { answered++; if (r.correct) correct++; }
    }
    const tests = store.get('tests', {});
    const best = Math.max(0, ...Object.values(tests).map((t) => t.best || 0));
    return { answered, accuracy: answered ? Math.round((100 * correct) / answered) : null, best: best || null };
  }

  // ---------- Profile + study plan ----------
  const DAY = 864e5;
  const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const addDays = (d, n) => new Date(d.getTime() + n * DAY);
  const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parseDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtDate = (d, long) => d.toLocaleDateString(undefined, long ? { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' } : { month: 'short', day: 'numeric' });
  const round10 = (n) => Math.round(n / 10) * 10;
  const getProfile = () => store.get('profile', null);

  // Rough study-hours guide for a total score gain, interpolated between common benchmarks
  // (≈10 hrs for 30 pts, 20 for 70, 40 for 130, 80 for 200, 150 for 330).
  const HOURS_FOR_GAIN = [[0, 0], [30, 10], [70, 20], [130, 40], [200, 80], [330, 150], [600, 400], [1200, 1000]];
  function hoursForGain(g) {
    for (let i = 1; i < HOURS_FOR_GAIN.length; i++) {
      const [x0, y0] = HOURS_FOR_GAIN[i - 1], [x1, y1] = HOURS_FOR_GAIN[i];
      if (g <= x1) return y0 + ((y1 - y0) * (g - x0)) / (x1 - x0);
    }
    return HOURS_FOR_GAIN.at(-1)[1];
  }

  function makePlan(p) {
    const today = startOfToday();
    const test = parseDate(p.date);
    const days = Math.round((test - today) / DAY);
    const goalEng = Math.max(p.goalEng, p.eng), goalMath = Math.max(p.goalMath, p.math);
    const gainE = goalEng - p.eng, gainM = goalMath - p.math, gain = gainE + gainM;
    const cur = p.eng + p.math, goal = goalEng + goalMath;
    // Points are harder to earn near the top of the scale.
    const topFactor = 1 + 0.6 * Math.max(0, cur + gain / 2 - 1200) / 400;
    const hours = hoursForGain(gain) * topFactor;
    const studyDays = Math.max(1, Math.floor((Math.max(days, 1) * 6) / 7));
    const minutes = gain === 0 ? 20 : Math.max(15, Math.ceil((hours * 60) / studyDays / 5) * 5);
    let level = gain === 0 || minutes <= 45 ? 'easy' : minutes <= 100 ? 'medium' : 'hard';
    if (days <= 0) level = 'hard';
    const wE = gainE + 10, wM = gainM + 10;
    const engMin = Math.round((minutes * wE) / (wE + wM) / 5) * 5;
    const mathMin = Math.max(0, minutes - engMin);
    const engQ = Math.max(3, Math.round((engMin * 0.6) / 1.2));
    const mathQ = Math.max(3, Math.round((mathMin * 0.6) / 1.6));
    const focusEng = gainE > gainM || (gainE === gainM && p.eng <= p.math);
    const focus = focusEng ? { name: 'Reading & Writing', key: 'english', min: engMin } : { name: 'Math', key: 'math', min: mathMin };
    const at = (f) => addDays(today, Math.round(days * f));
    const range = (a, b) => (isoDate(a) === isoDate(b) ? fmtDate(a) : `${fmtDate(a)} – ${fmtDate(b)}`);
    const milestone = (f) => round10(cur + gain * f);

    const messages = {
      easy: gain === 0 ? 'You\'re already at your goal. A short daily session will keep your skills sharp.' : 'Very doable. A short, steady session most days will get you there.',
      medium: 'Achievable with consistent work. Protect a daily study block and you\'ll stay on track.',
      hard: days <= 0 ? 'Your test date is today or has passed. Update it to get a plan.' : 'This is a stretch. It takes a big daily commitment, so consider a later test date or a slightly lower goal for a more comfortable pace.',
    };
    let message = messages[level];
    if (days > 0 && minutes > 180) message += ' At more than 3 hours a day, burnout is a real risk, so a later date is strongly recommended.';

    const steps = [];
    steps.push({ title: 'Take a diagnostic test', when: 'Today', items: ['Take Practice Test 1 under timed conditions, in full screen.', 'If your result differs from the scores you entered, update your plan.'], link: ['#/tests/test-1', 'Start Practice Test 1'] });
    if (days >= 10) {
      steps.push({
        title: `Build your ${focus.name} foundation`, when: range(addDays(today, 1), at(0.4)), target: milestone(0.4),
        items: [
          `Give ${focus.name} the bigger share of your time (about ${focus.min} min/day), starting with Easy and Medium questions.`,
          focusEng ? 'Learn one grammar rule a day in the Grammar tab, then drill it.' : 'Work through every Math domain. Algebra and Advanced Math are about 70% of the section.',
          'Learn 5 vocab words a day and practice them in context.',
        ],
        link: [focus.key === 'english' ? '#/english/grammar' : '#/math/practice', focusEng ? 'Open Grammar' : 'Open Math practice'],
      });
    }
    if (days >= 4) {
      steps.push({
        title: 'Targeted practice', when: range(days >= 10 ? addDays(at(0.4), 1) : addDays(today, 1), days >= 10 ? at(0.75) : addDays(test, -2)), target: milestone(0.75),
        items: ['Mix English and Math every day.', 'Shift toward Medium and Hard questions in your weakest concepts.', 'Redo every missed question until you can explain why the answer is right.', 'Use Desmos for every Math question you can graph.'],
        link: ['#/english/practice', 'Open English practice'],
      });
    }
    if (days >= 10) {
      steps.push({ title: 'Full practice test', when: fmtDate(addDays(at(0.75), 1)), target: milestone(0.85), items: ['Take Practice Test 2, timed and in full screen.', 'Review every miss and note which concept it tested.'], link: ['#/tests/test-2', 'Start Practice Test 2'] });
    }
    if (days >= 2) {
      steps.push({ title: 'Final review', when: range(days >= 10 ? addDays(at(0.75), 2) : addDays(test, -1), addDays(test, -1)), items: ['Keep it light: grammar rules, vocab cards, and your missed questions.', 'No new material in the last two days.', 'Get a full night of sleep before test day.'] });
    }
    steps.push({ title: 'Test day', when: fmtDate(test, true), target: goal, items: [`Go get that ${goal}!`, 'Bring your admission ticket, an acceptable photo ID, and a fully charged testing device with Bluebook installed.'] });

    return { days, test, gainE, gainM, gain, cur, goal, goalEng, goalMath, minutes, level, message, engMin, mathMin, engQ, mathQ, steps, hours: Math.round(hours) };
  }
  const LEVEL_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

  let ob = null;
  function onboarding() {
    const p = getProfile();
    const today = startOfToday();
    ob = {
      step: 0,
      name: p?.name || '',
      eng: p?.eng ?? 500, math: p?.math ?? 500,
      goalEng: p?.goalEng ?? 600, goalMath: p?.goalMath ?? 600,
      date: p?.date || isoDate(addDays(today, 56)),
      editing: !!(p && !p.skipped),
    };
    renderOnboarding();
  }

  function sliderHtml(key, label, min) {
    const v = ob[key];
    const pct = ((v - min) / (800 - min)) * 100;
    return `<div class="slider-row">
      <div class="slider-top"><label for="sl-${key}">${label}</label><output data-out="${key}">${v}</output></div>
      <input type="range" id="sl-${key}" min="${min}" max="800" step="10" value="${v}" data-slider="${key}" style="--pct:${pct}%">
      <div class="slider-scale"><span>${min}</span><span>800</span></div>
    </div>`;
  }

  function renderOnboarding() {
    const s = ob;
    const dots = [0, 1, 2].map((i) => `<i class="${i <= s.step ? 'on' : ''}"></i>`).join('');
    let body = '';
    let canNext = true;
    if (s.step === 0) {
      body = `<p class="eyebrow">Welcome to Apex SAT</p>
        <h1>Hi there! What should we call you?</h1>
        <p class="lede">We'll use your name to personalize your study plan.</p>
        <input class="onb-input" data-name maxlength="30" placeholder="Your first name" value="${esc(s.name)}" autocomplete="given-name" aria-label="Your name">`;
      canNext = !!s.name.trim();
    } else if (s.step === 1) {
      body = `<p class="eyebrow">Step 2 of 3</p>
        <h1>Nice to meet you, ${esc(s.name.trim())}. Where are your scores now?</h1>
        <p class="lede">Drag the sliders to your most recent SAT or PSAT scores. If you haven't taken one, make your best guess. You can update it after a practice test.</p>
        ${sliderHtml('eng', 'Reading & Writing', 200)}
        ${sliderHtml('math', 'Math', 200)}
        <div class="onb-total">Current total: <b data-total="cur">${s.eng + s.math}</b> / 1600</div>`;
    } else {
      if (s.goalEng < s.eng) s.goalEng = s.eng;
      if (s.goalMath < s.math) s.goalMath = s.math;
      const minDate = isoDate(addDays(startOfToday(), 1));
      body = `<p class="eyebrow">Step 3 of 3</p>
        <h1>Where do you want to be, and by when?</h1>
        <p class="lede">Set your goal scores and your next SAT date. We'll estimate how much daily practice it takes to get there.</p>
        ${sliderHtml('goalEng', 'Goal: Reading & Writing', s.eng)}
        ${sliderHtml('goalMath', 'Goal: Math', s.math)}
        <div class="onb-total">Goal total: <b data-total="goal">${s.goalEng + s.goalMath}</b> / 1600 <span class="small" data-gain>(+${s.goalEng + s.goalMath - s.eng - s.math} points)</span></div>
        <div class="date-row">
          <label for="test-date">Next SAT date</label>
          <input type="date" id="test-date" data-date min="${minDate}" value="${s.date}">
          <div class="chips">${[4, 8, 12, 16].map((w) => `<button class="chip" data-weeks="${w}">In ${w} weeks</button>`).join('')}</div>
        </div>
        <div class="live-est" data-live></div>`;
    }
    app.innerHTML = `<section class="onb">
      <div class="blob b1"></div><div class="blob b2"></div>
      <div class="onb-card">
        <div class="onb-dots">${dots}</div>
        ${body}
        <div class="onb-actions">
          ${s.step > 0 ? '<button class="btn btn-ghost btn-lg" data-ob-back>Back</button>' : '<span></span>'}
          <button class="btn btn-lg" data-ob-next ${canNext ? '' : 'disabled'}>${s.step === 2 ? 'Build my plan' : 'Continue'}</button>
        </div>
        ${s.step === 0 && !s.editing ? '<button class="skip-link" data-ob-skip>Skip for now</button>' : ''}
        ${s.editing && s.step === 0 ? '<a class="skip-link" href="#/plan">Cancel</a>' : ''}
      </div>
    </section>`;

    const next = app.querySelector('[data-ob-next]');
    const name = app.querySelector('[data-name]');
    if (name) {
      if (matchMedia('(pointer: fine)').matches) {
        name.focus();
        name.setSelectionRange(name.value.length, name.value.length);
      }
      name.addEventListener('input', () => { s.name = name.value; next.disabled = !s.name.trim(); });
      name.addEventListener('keydown', (e) => { if (e.key === 'Enter' && s.name.trim()) next.click(); });
    }
    const updateLive = () => {
      const live = app.querySelector('[data-live]');
      if (!live) return;
      const plan = makePlan({ eng: s.eng, math: s.math, goalEng: s.goalEng, goalMath: s.goalMath, date: s.date });
      live.className = `live-est level-${plan.level}`;
      live.innerHTML = plan.days > 0
        ? `<span class="level-pill">${LEVEL_LABEL[plan.level]}</span> About <b>${plan.minutes} min/day</b> for ${plan.days} days`
        : '<span class="level-pill">Hard</span> Pick a date in the future';
    };
    app.querySelectorAll('[data-slider]').forEach((r) => r.addEventListener('input', () => {
      const key = r.dataset.slider;
      s[key] = Number(r.value);
      const min = Number(r.min);
      r.style.setProperty('--pct', ((s[key] - min) / (800 - min)) * 100 + '%');
      app.querySelector(`[data-out="${key}"]`).textContent = s[key];
      const cur = app.querySelector('[data-total="cur"]');
      if (cur) cur.textContent = s.eng + s.math;
      const goal = app.querySelector('[data-total="goal"]');
      if (goal) {
        goal.textContent = s.goalEng + s.goalMath;
        app.querySelector('[data-gain]').textContent = `(+${s.goalEng + s.goalMath - s.eng - s.math} points)`;
      }
      updateLive();
    }));
    const date = app.querySelector('[data-date]');
    date?.addEventListener('change', () => { if (date.value) { s.date = date.value; updateLive(); } });
    app.querySelectorAll('[data-weeks]').forEach((b) => b.addEventListener('click', () => {
      s.date = isoDate(addDays(startOfToday(), Number(b.dataset.weeks) * 7));
      date.value = s.date;
      updateLive();
    }));
    updateLive();
    app.querySelector('[data-ob-back]')?.addEventListener('click', () => { s.step--; renderOnboarding(); });
    app.querySelector('[data-ob-skip]')?.addEventListener('click', () => { store.set('profile', { skipped: true }); location.hash = '#/home'; });
    next.addEventListener('click', () => {
      if (s.step < 2) { s.step++; renderOnboarding(); return; }
      store.set('profile', { name: s.name.trim(), eng: s.eng, math: s.math, goalEng: s.goalEng, goalMath: s.goalMath, date: s.date, updated: Date.now() });
      location.hash = '#/plan';
    });
  }

  function planBanner() {
    const p = getProfile();
    if (!p || p.skipped) {
      return `<a class="plan-banner" href="#/setup"><span><b>Get a personalized study plan.</b> Tell us your scores and test date.</span><span class="go">Create my plan →</span></a>`;
    }
    const plan = makePlan(p);
    return `<a class="plan-banner level-${plan.level}" href="#/plan">
      <span class="level-pill">${LEVEL_LABEL[plan.level]}</span>
      <span><b>${p.name}'s plan:</b> about ${plan.minutes} min/day · ${plan.days > 0 ? `${plan.days} days until your SAT` : 'update your test date'} · goal ${plan.goal}</span>
      <span class="go">View plan →</span>
    </a>`;
  }

  // How many questions to do and where to go in a subject's Practice page, from the student's current score.
  function practiceRoute(subj, score, perDay) {
    const bank = BANKS[subj];
    const total = orderedBank(bank).length;
    const done = Object.keys(practiceLog(subj)).length;
    const left = Math.max(0, total - done);
    const weeks = Math.max(1, Math.ceil(left / (perDay * 6)));
    const tier = score < 500 ? 0 : score < 650 ? 1 : 2;
    const colors = [
      ['<b class="rt-e">green (Easy)</b> squares', 'Answer every green square in a part before the yellow ones. Come back for red later.'],
      ['<b class="rt-m">yellow (Medium)</b> squares', 'Warm up with one or two green squares, then spend most of each session on yellow. Try a red one when you get four yellows in a row.'],
      ['<b class="rt-h">red (Hard)</b> squares', 'Skim the green squares quickly, clear the yellow ones, and save your best focus for red.'],
    ][tier];
    const weight = (d) => parseInt(d.weight.replace(/\D/g, ''), 10) || 0;
    const order = [...DOMAINS[subj]].sort((a, b) => weight(b) - weight(a));
    return `<div class="card route-card">
      <h3>${SUBJECTS[subj].name}</h3>
      <div class="route-nums"><div><b>${perDay}</b><span>questions a day</span></div><div><b>${perDay * 6}</b><span>a week</span></div><div><b>${weeks}</b><span>week${weeks === 1 ? '' : 's'} to finish all ${total}</span></div></div>
      <ol class="route-steps">
        <li>Open <a href="#/${subj}">${SUBJECTS[subj].name} practice</a>. It opens at the gold <b>YOU</b> flag, just past the furthest question you've answered.</li>
        <li>Climb upward ${perDay} squares each study day. At your current ${score}, focus on the ${colors[0]}. ${colors[1]}</li>
        <li>Work the sections in this order, biggest share of the test first: ${order.map((d) => `<a href="#/${subj}?d=${d.id}">${d.name}</a> (${d.weight})`).join(', ')}.</li>
        <li>Miss one? Press <b>Stuck? Find out how we did it</b>, then <b>Solve a Similar Problem</b> before moving on.</li>
      </ol>
    </div>`;
  }
  function planPage() {
    const p = getProfile();
    if (!p || p.skipped) { onboarding(); return; }
    const plan = makePlan(p);
    const bar = (label, cur, goal) => `<div class="score-bar">
      <div class="sb-top"><span>${label}</span><span><b>${cur}</b> → <b>${goal}</b> ${goal > cur ? `<em>+${goal - cur}</em>` : ''}</span></div>
      <div class="sb-track"><i class="sb-cur" style="width:${((cur - 200) / 600) * 100}%"></i><i class="sb-goal" style="left:${((cur - 200) / 600) * 100}%;width:${((goal - cur) / 600) * 100}%"></i></div>
    </div>`;
    app.innerHTML = `
      <section class="page-head" style="padding-bottom:44px"><div class="container">
        <p class="eyebrow">Your study plan</p>
        <h1>${esc(p.name)}'s path to ${plan.goal}</h1>
        <p class="lede" style="margin:0">${plan.days > 0 ? `<b>${plan.days} day${plan.days === 1 ? '' : 's'}</b> until your SAT on ${fmtDate(plan.test, true)}.` : 'Your test date is today or has passed.'} Here's how to get there.</p>
      </div></section>
      <section class="section"><div class="container">
        <div class="plan-grid">
          <div class="card plan-rating level-${plan.level}">
            <span class="level-pill">${LEVEL_LABEL[plan.level]}</span>
            <div class="big">${plan.days > 0 ? `${plan.minutes} min` : '—'}</div>
            <div class="per">of practice per day, 6 days a week</div>
            <p>${plan.message}</p>
          </div>
          <div class="card">
            <h3>Score path</h3>
            ${bar('Reading & Writing', p.eng, plan.goalEng)}
            ${bar('Math', p.math, plan.goalMath)}
            <div class="sb-total"><span>Total</span><span><b>${plan.cur}</b> → <b>${plan.goal}</b>${plan.gain ? ` <em>+${plan.gain}</em>` : ''}</span></div>
            <p class="small" style="margin:10px 0 0">Estimated total study time: about ${plan.hours} hours.</p>
          </div>
          <div class="card">
            <h3>Each study day</h3>
            <div class="daily">
              <div><b>${plan.engMin} min</b><span>Reading & Writing</span><em>≈ ${plan.engQ} questions + 5 vocab words</em></div>
              <div><b>${plan.mathMin} min</b><span>Math</span><em>≈ ${plan.mathQ} questions with Desmos</em></div>
            </div>
            <div class="btn-row" style="margin-top:16px">
              <a class="btn btn-sm" href="#/english/practice">English practice</a>
              <a class="btn btn-sm" href="#/math/practice">Math practice</a>
            </div>
          </div>
        </div>

        <h2 class="section-title" style="margin:48px 0 20px">Your practice route</h2>
        <div class="route-grid">${practiceRoute('math', p.math, plan.mathQ)}${practiceRoute('english', p.eng, plan.engQ)}</div>

        <h2 class="section-title" style="margin:48px 0 20px">Steps to get there</h2>
        <ol class="timeline">
          ${plan.steps.map((st) => `<li>
            <div class="tl-when">${st.when}</div>
            <div class="tl-card">
              <div class="tl-head"><h3>${st.title}</h3>${st.target ? `<span class="tl-target">Target ≈ ${st.target}</span>` : ''}</div>
              <ul>${st.items.map((i) => `<li>${i}</li>`).join('')}</ul>
              ${st.link ? `<a class="btn btn-ghost btn-sm" href="${st.link[0]}">${st.link[1]} →</a>` : ''}
            </div>
          </li>`).join('')}
        </ol>

        <div class="btn-row" style="margin-top:32px">
          <a class="btn" href="#/setup">Edit my scores & date</a>
          <a class="btn btn-ghost" href="#/home">Go to dashboard</a>
        </div>
        <p class="small" style="margin-top:20px;max-width:720px">How we estimate: daily minutes come from common study-hour guidelines for score gains (roughly 10 hours for 30 points, 40 hours for 130, and 80 hours for 200), adjusted upward for high scores, where points are harder to earn. They're spread over 6 study days a week. Easy is 45 minutes a day or less, Medium is up to 100, and Hard is more. Everyone learns differently, so treat this as a starting point and retake a practice test to check your progress.</p>
      </div></section>`;
  }

  // "Coded by Joe": the creator card on the main page (the fixed credit link scrolls here).
  function creatorCard() {
    return `
      <section class="section lp-about" id="about"><div class="container">
        <div class="about-card">
          <img class="about-photo" src="img/joe.jpg" alt="Joe Mach" width="112" height="112" loading="lazy">
          <div>
            <h2>Coded by Joe</h2>
            <p>Hi, I'm <b>Joe Mach</b>. I'm a high school student at Saigon South International School in Ho Chi Minh City, and I teach math at KAV (Khan Academy Vietnam). I designed and coded Apex SAT to make SAT prep free, fast, and a little more fun: practice that feels like the real test, Desmos shortcuts for math, and an explanation whenever you're stuck.</p>
            <p>Have a question, an idea, or a bug to report? I'd love to hear from you.</p>
            <ul class="about-links">
              <li><span>Instagram</span><a href="https://www.instagram.com/joemachh/" target="_blank" rel="noopener">@joemachh</a></li>
              ${CREATOR_LINKEDIN ? `<li><span>LinkedIn</span><a href="${CREATOR_LINKEDIN}" target="_blank" rel="noopener">Joe Mach</a></li>` : ''}
              <li><span>Email</span><a href="mailto:joehmmach@gmail.com">joehmmach@gmail.com</a></li>
            </ul>
          </div>
        </div>
      </div></section>`;
  }

  // ---------- Welcome ----------
  function welcome() {
    const prof = getProfile();
    const hi = prof && prof.name ? esc(prof.name) : '';
    const start = prof && !prof.skipped ? '#/home' : '#/setup';
    const shot = (file, alt, eager, drift = 0.12) => `<figure class="shot"${drift ? ` data-drift="${drift}"` : ''}><img src="img/${file}.jpg?v=2" alt="${alt}" width="1600" height="1000" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></figure>`;
    const englishCount = APEX_GEN.size(ENGLISH_PRACTICE) + GRAMMAR_PRACTICE.length;
    const totalCount = englishCount + VOCAB_PRACTICE.length + APEX_GEN.size(MATH_PRACTICE);
    app.innerHTML = `
      <section class="lp-hero">
        <div class="lp-hero-clouds" aria-hidden="true">${[[3, 9, 240, 0.08, 0.16], [80, 5, 280, 0.14, 0.13], [-4, 38, 200, 0.2, 0.1], [86, 33, 230, 0.1, 0.12], [10, 62, 260, 0.16, 0.5], [74, 58, 300, 0.12, 0.55]]
          .map(([x, y, w, d, o]) => `<span class="sc-cloud" data-drift="${d}" style="left:${x}%;top:${y}%;width:${w}px;opacity:${o}">${CLOUD}</span>`).join('')}</div>
        <div class="container lp-hero-inner" data-hero-fade>
          <h1 class="reveal">Practice the SAT<br class="lp-br"> the way you'll take it.</h1>
          <p class="lp-lede reveal" style="--d:.16s">Free, real-format English and Math practice with a built-in Desmos calculator, timed practice tests, and an explanation for every answer. No account needed. Nothing to install.</p>
          <div class="btn-row lp-ctas reveal" style="--d:.24s">
            <a class="btn btn-cream btn-lg" href="${start}">${hi ? 'Go to Dashboard' : 'Get Started'}</a>
            <a class="btn btn-outline-light btn-lg" href="#/tests">Try a Practice Test</a>
          </div>
          ${hi ? `<div class="reveal" style="--d:.3s">${planBanner()}</div>` : ''}
        </div>
        <div class="container lp-hero-shot reveal reveal-rise" style="--d:.3s">
          ${shot('test', 'Apex SAT practice test: a Reading and Writing question with the question navigator open, a timer, and a marked-for-review flag', true, 0)}
        </div>
        <div class="lp-cloudbank" aria-hidden="true">${[[-6, 46, 360], [12, 30, 300], [26, 52, 340], [42, 34, 320], [57, 54, 360], [72, 28, 300], [86, 48, 360]]
          .map(([x, b, w]) => `<span style="left:${x}%;bottom:${b - 90}px;width:${w}px">${CLOUD}</span><span class="under" style="left:${x + 3}%;bottom:${b - 128}px;width:${Math.round(w * 0.7)}px">${CLOUD}</span>`).join('')}</div>
      </section>

      <section class="lp-feature lp-climb">
        <div class="container">
          <div class="lp-copy lp-center reveal">
            <h2>Every question is a step up.</h2>
            <p>Practice is a climb. Math rises from the forest through the sky into space; English scales a mountain to its snowy peak. Each square is a question, colored by difficulty, and the page opens right where you left off.</p>
          </div>
          <div class="lp-pair">
            <div class="reveal reveal-rise" style="--d:.05s">${shot('practice-math', 'The Math practice page: numbered question squares rising out of a pine forest, with a progress ring and topic filter on the left', false, 0.06)}</div>
            <div class="reveal reveal-rise" style="--d:.2s">${shot('practice-english', 'The English practice page: numbered question squares climbing a rocky mountain beside a blue sky', false, 0.2)}</div>
          </div>
        </div>
      </section>

      <section class="lp-feature">
        <div class="container lp-row">
          <div class="lp-copy reveal">
            <h2>Solve it the fast way.</h2>
            <p>The same Desmos graphing calculator you get on test day sits right next to every math question. Hit <b>Graph it</b> to load the equations, then read the answer straight off the graph.</p>
            <ul class="lp-points">
              <li>Dock it beside the question or float it anywhere</li>
              <li>Regressions, tables, and the <code>~</code> trick built in</li>
              <li><span data-count="math">${fmtN(APEX_GEN.size(MATH_PRACTICE))}</span> math questions, Easy to Hard</li>
            </ul>
          </div>
          <div class="lp-media reveal reveal-rise" style="--d:.1s">${shot('math-desmos', 'A math question about x squared minus 5x plus 6, with the Desmos calculator docked on the right showing the parabola')}</div>
        </div>
      </section>

      <section class="lp-feature lp-flip">
        <div class="container lp-row">
          <div class="lp-copy reveal">
            <h2>Stuck? See why, not just what.</h2>
            <p>Check your answer and Apex SAT shows the right choice, why it's right, and why the trap answers are wrong. Then retry it or jump to a similar problem.</p>
            <ul class="lp-points">
              <li>Passage and question side by side, like the real test</li>
              <li>Cross out choices you've ruled out</li>
              <li><span data-count="english">${fmtN(englishCount)}</span> Reading, Writing, and grammar questions</li>
            </ul>
          </div>
          <div class="lp-media reveal reveal-rise" style="--d:.1s">${shot('explain', 'An English Words in Context question answered correctly, with the explanation panel below the choices')}</div>
        </div>
      </section>

      <section class="lp-feature lp-dark">
        <div class="container">
          <div class="lp-copy lp-center reveal">
            <h2>English, played like a game.</h2>
            <p>Learn one power-up at a time, then beat a five-question battle to earn XP and stars. ${COACH_LEVELS.length} levels across ${COACH_WORLDS.length} worlds, from the Punctuation Dungeon to the Boss Rush.</p>
          </div>
          <div class="lp-pair">
            <div class="reveal reveal-rise" style="--d:.05s">${shot('coach-map', 'The Coach Ace page: the coach greeting the student, a player card with level and XP, and the first world of levels', false, 0.06)}</div>
            <div class="reveal reveal-rise" style="--d:.2s">${shot('coach-battle', 'A Coach Ace battle: hearts, a combo counter, and a correct answer earning 20 XP', false, 0.2)}</div>
          </div>
        </div>
      </section>

      <section class="lp-feature">
        <div class="container lp-row">
          <div class="lp-copy reveal">
            <h2>A plan built around your test date.</h2>
            <p>Tell Apex SAT your current scores, your goal, and when you're testing. You'll get daily minutes, a score path for each section, and the steps to get there.</p>
          </div>
          <div class="lp-media reveal reveal-rise" style="--d:.1s">${shot('plan', 'A study plan for a student named Jordan: 25 minutes a day, a score path from 1100 to 1200, and a daily breakdown')}</div>
        </div>
      </section>

      <section class="lp-stats">
        <div class="container lp-stat-row">
          <div class="reveal"><b data-count="total">${fmtN(totalCount)}</b><span>free practice questions</span></div>
          <div class="reveal" style="--d:.08s"><b>${PRACTICE_TESTS.length}</b><span>timed practice tests</span></div>
          <div class="reveal" style="--d:.16s"><b>${COACH_LEVELS.length}</b><span>Coach Ace levels</span></div>
          <div class="reveal" style="--d:.24s"><b>$0</b><span>no account needed</span></div>
        </div>
      </section>

${creatorCard()}

      <section class="section"><div class="container">
        <div class="cta-band reveal">
          <h2>Ready to climb?</h2>
          <p>Sign in with Google to save your progress, or just jump in. Without an account, every visit starts fresh.</p>
          <div class="btn-row">
            <a class="btn btn-lg" href="#/english/practice">Practice English</a>
            <a class="btn btn-lg" href="#/math/practice">Practice Math</a>
            <a class="btn btn-ghost btn-lg" href="${start}">${hi ? 'Go to Dashboard' : 'Build My Plan'}</a>
          </div>
        </div>
      </div></section>`;
  }

  // ---------- Dashboard ----------
  // Dashboard: one tile per subject, the subject's climb scenery behind a solved gauge; the tile opens its practice page.
  function solvedStats(bankKey) {
    const log = practiceLog(bankKey);
    const stats = { Easy: { total: 0, solved: 0 }, Medium: { total: 0, solved: 0 }, Hard: { total: 0, solved: 0 } };
    for (const q of BANKS[bankKey].questions) { stats[q.difficulty].total++; if (log[q.id]?.correct) stats[q.difficulty].solved++; }
    const solved = stats.Easy.solved + stats.Medium.solved + stats.Hard.solved;
    const total = BANKS[bankKey].questions.length;
    return { stats, solved, total, answered: Object.keys(log).length };
  }
  function progressTile(subj) {
    const p = solvedStats(subj);
    const pct = p.total ? Math.round((100 * p.solved) / p.total) : 0;
    const pctText = p.solved && pct === 0 ? '<1' : String(pct);
    const name = subj === 'math' ? 'Math' : 'Reading & Writing';
    const scene = subj === 'math'
      ? `<div class="sc-stars"></div><span class="sc-cloud" style="left:6%;top:44%;width:120px">${CLOUD}</span><span class="sc-cloud" style="left:72%;top:52%;width:140px">${CLOUD}</span>
         <div class="dt-trees">${pineRow(22, 120, '#2f5535', 19)}</div><div class="dt-trees dt-near">${pineRow(14, 120, '#1f3a26', 31)}</div>`
      : `<span class="sc-cloud" style="left:4%;top:14%;width:130px">${CLOUD}</span><span class="sc-cloud" style="left:30%;top:34%;width:100px">${CLOUD}</span>
         <svg class="dt-mountain" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="rock-d" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#6f6a63"/><stop offset=".45" stop-color="#8f949b"/><stop offset=".78" stop-color="#cfd6de"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>
           <polygon points="30,100 42,70 39,64 52,40 49,34 62,14 60,10 74,2 90,8 100,14 100,100" fill="url(#rock-d)"/></svg>
         <div class="dt-trees">${pineRow(22, 120, '#3d6a41', 7)}</div><div class="dt-trees dt-near">${pineRow(14, 120, '#1f3a26', 31)}</div>`;
    return `<a class="dash-tile dt-${subj} reveal" href="#/${subj}/practice" aria-label="${name} practice: ${p.solved} of ${p.total} solved, ${pctText}% complete">
      <div class="dt-scene" aria-hidden="true">${scene}</div>
      <div class="dt-card">
        <p class="dt-name">${name}</p>
        ${solvedGauge(p.stats, p.solved, p.total, { inner: true })}
        <p class="dt-pct"><b>${pctText}%</b> complete</p>
        <span class="dt-go">${p.answered ? 'Keep climbing' : 'Start climbing'} ${ICON.arrowR}</span>
      </div>
    </a>`;
  }

  function dashboard() {
    const s = overallStats();
    app.innerHTML = `
      <section class="hero"><div class="blob b1"></div><div class="container">
        <p class="eyebrow">Dashboard</p>
        <h1>${getProfile()?.name ? `Hi, ${esc(getProfile().name)}.<br>` : ''}Climb to your <em>peak</em> score.</h1>
        <p class="lede">Pick up where you left off, or take a full practice test to see where you stand.</p>
        <div class="btn-row">
          <a class="btn btn-cream" href="#/tests">Take a practice test</a>
          <a class="btn btn-outline-light" href="#/english/practice">Start practicing</a>
        </div>
        ${planBanner()}
        <div class="stat-row">
          <div class="stat"><b>${s.answered}</b><span>Practice questions answered</span></div>
          <div class="stat"><b>${s.accuracy === null ? '—' : s.accuracy + '%'}</b><span>Practice accuracy</span></div>
          <div class="stat"><b>${s.best ?? '—'}</b><span>Best practice test score</span></div>
        </div>
      </div></section>

      <section class="section dash-progress"><div class="container">
        <p class="eyebrow">Your progress</p>
        <h2 class="section-title">How far you've climbed</h2>
        <div class="dash-tiles">${progressTile('math')}${progressTile('english')}</div>
        <p class="dt-key"><span><i class="k-ring"></i><span>Outer ring: solved by difficulty (<em class="k-e">Easy</em>, <em class="k-m">Medium</em>, <em class="k-h">Hard</em>)</span></span><span><i class="k-inner"></i><span>Inner ring: share of all questions solved</span></span></p>
      </div></section>

      <section class="section" style="padding-top:0"><div class="container">
        <p class="eyebrow">Your path</p>
        <h2 class="section-title">Three ways to train</h2>
        <div class="grid grid-3">
          <a class="card feature-card" href="#/english">
            <div class="icon">E</div><h3>English</h3>
            <p>Reading and Writing practice across all four domains, from words in context to sentence boundaries.</p>
            <span class="go">${fmtN(ENGLISH_PRACTICE.length)} practice questions →</span>
          </a>
          <a class="card feature-card" href="#/math">
            <div class="icon">M</div><h3>Math</h3>
            <p>Algebra, advanced math, data analysis, and geometry, with the Desmos calculator one click away.</p>
            <span class="go">${fmtN(MATH_PRACTICE.length)} practice questions →</span>
          </a>
          <a class="card feature-card" href="#/tests">
            <div class="icon">T</div><h3>Practice Tests</h3>
            <p>Timed, sectioned tests with Mark for Review, a question navigator, and a scaled score report.</p>
            <span class="go">${PRACTICE_TESTS.length} practice tests →</span>
          </a>
        </div>
      </div></section>

      <section class="section" style="padding-top:0"><div class="container">
        <p class="eyebrow">Know the test</p>
        <h2 class="section-title">The digital SAT at a glance</h2>
        <div class="format-strip">
          <div><b>2h 14m</b><span>Total testing time, with a 10-minute break between sections</span></div>
          <div><b>54</b><span>Reading &amp; Writing questions in two 32-minute modules</span></div>
          <div><b>44</b><span>Math questions in two 35-minute modules</span></div>
          <div><b>400–1600</b><span>Score range: 200–800 for each section</span></div>
        </div>
      </div></section>`;
  }

  // ---------- Subject pages ----------
  function subjectHeader(subj, tab) {
    const S = SUBJECTS[subj];
    const tabs = [['practice', 'Practice', `#/${subj}`], ['overview', 'Overview', `#/${subj}/overview`]];
    if (subj === 'math') tabs.push(['calculator', 'Desmos Calculator', '#/math/calculator']);
    if (subj === 'english') tabs.push(['vocab', 'Vocab', '#/english/vocab'], ['grammar', 'Grammar', '#/english/grammar'], ['coach', 'Coach Ace', '#/english/coach']);
    return `<section class="page-head"><div class="container">
      <p class="eyebrow">${S.full}</p>
      <h1>${S.name}</h1>
      <p class="lede">${S.lede}</p>
      <nav class="tabs">${tabs.map(([id, label, href]) => `<a href="${href}" class="${id === tab ? 'active' : ''}">${label}</a>`).join('')}</nav>
    </div></section>`;
  }

  function domainProgress(subj, domainId) {
    const log = practiceLog(subj);
    const qs = SUBJECTS[subj].bank.filter((q) => domainId === 'all' || q.domain === domainId);
    const done = qs.filter((q) => log[q.id]);
    const correct = done.filter((q) => log[q.id].correct).length;
    return { total: qs.length, done: done.length, correct };
  }

  function overview(subj) {
    app.innerHTML = subjectHeader(subj, 'overview') + `
      <section class="section"><div class="container">
        <p class="eyebrow">Content domains</p>
        <h2 class="section-title">What the ${SUBJECTS[subj].full} section tests</h2>
        <div class="grid grid-4">
          ${DOMAINS[subj].map((d) => {
            const p = domainProgress(subj, d.id);
            return `<div class="card domain-card">
              <div class="weight">${d.weight}</div>
              <h3 style="font-size:1.3rem">${d.name}</h3>
              <p>${d.desc}</p>
              <div class="progress"><i style="--p:${p.done / p.total}"></i></div>
              <div class="small" style="margin-bottom:14px">${p.done}/${p.total} answered${p.done ? ` · ${Math.round((100 * p.correct) / p.done)}% correct` : ''}</div>
              <div class="btn-row" style="gap:8px"><a class="btn btn-sm" href="#/${subj}/practice?d=${d.id}">Practice →</a></div>
            </div>`;
          }).join('')}
        </div>
      </div></section>
      <section class="section" style="padding-top:0"><div class="container"><div style="max-width:820px">
        <p class="eyebrow">Strategy</p>
        <h2 class="section-title" style="margin-bottom:20px">Five habits of high scorers</h2>
        <ol class="tips">${TIPS[subj].map((t) => `<li>${t}</li>`).join('')}</ol>
        <div class="btn-row" style="margin-top:28px">
          <a class="btn" href="#/${subj}/practice">Start ${SUBJECTS[subj].name} practice</a>
          ${subj === 'math' ? '<a class="btn btn-ghost" href="#/math/calculator">Open Desmos</a>' : ''}
        </div>
      </div></div></section>`;
  }

  function bankProgress(bankKey, groupId) {
    const log = practiceLog(bankKey);
    const qs = BANKS[bankKey].questions.filter((q) => !groupId || q.domain === groupId);
    const done = qs.filter((q) => log[q.id]);
    return { total: qs.length, done: done.length, correct: done.filter((q) => log[q.id].correct).length };
  }
  const progressLine = (p) => `<div class="progress"><i style="--p:${p.done / p.total}"></i></div>
    <div class="small">${p.done}/${p.total} answered${p.done ? ` · ${p.correct} correct` : ''}</div>`;

  function vocabPage() {
    app.innerHTML = subjectHeader('english', 'vocab') + `
      <section class="section"><div class="container">
        <p class="eyebrow">Vocabulary</p>
        <h2 class="section-title" style="margin-bottom:12px">SAT words, in context</h2>
        <p class="lede" style="margin:0 0 22px">The SAT doesn't ask you to define obscure words. It asks you to choose the most <i>precise</i> word for a sentence, and it often tests familiar words in unfamiliar senses. Flip the cards to learn each word, then practice it in SAT-style questions.</p>
        <div class="btn-row" style="margin-bottom:36px">
          <a class="btn" href="#/english/vocab/practice">Practice all vocab (${VOCAB_PRACTICE.length} questions)</a>
          <button class="btn btn-ghost" data-flip-all>Show all definitions</button>
        </div>
        ${VOCAB_GROUPS.map((g) => `
          <div class="vocab-group card">
            <div class="vg-head">
              <div><h3>${g.name}</h3><p>${g.desc}</p></div>
              <div class="vg-side">${progressLine(bankProgress('vocab', g.id))}<a class="btn btn-sm" href="#/english/vocab/practice?d=${g.id}">Practice this set →</a></div>
            </div>
            <div class="word-grid">${VOCAB_WORDS.filter((w) => w.group === g.id).map((w) => `
              <button class="word-card" data-flip aria-label="${w.word}: show definition">
                <span class="face front"><b>${w.word}</b><i>${w.pos}</i><span class="hint">Tap to flip</span></span>
                <span class="face back"><b>${w.word}</b> <i>${w.pos}</i><span class="def">${w.def}</span><em>${w.ex}</em></span>
              </button>`).join('')}
            </div>
          </div>`).join('')}
      </div></section>`;
    app.querySelectorAll('[data-flip]').forEach((c) => c.addEventListener('click', () => c.classList.toggle('flipped')));
    const all = app.querySelector('[data-flip-all]');
    all.addEventListener('click', () => {
      const cards = [...app.querySelectorAll('[data-flip]')];
      const show = cards.some((c) => !c.classList.contains('flipped'));
      cards.forEach((c) => c.classList.toggle('flipped', show));
      all.textContent = show ? 'Hide all definitions' : 'Show all definitions';
    });
  }

  function grammarPage() {
    app.innerHTML = subjectHeader('english', 'grammar') + `
      <section class="section"><div class="container">
        <p class="eyebrow">Grammar & punctuation</p>
        <h2 class="section-title" style="margin-bottom:12px">Every rule the SAT tests</h2>
        <p class="lede" style="margin:0 0 22px">About a quarter of the Reading and Writing section is Standard English Conventions. Read each rule, then drill it with practice questions that explain every answer.</p>
        <div class="btn-row" style="margin-bottom:36px"><a class="btn" href="#/english/grammar/practice">Practice all grammar (${GRAMMAR_PRACTICE.length} questions)</a></div>
        <div class="grammar-grid">
          ${GRAMMAR_GROUPS.map((g, i) => `
            <div class="card grammar-card">
              <div class="gc-num">${i + 1}</div>
              <h3>${g.name}</h3>
              <p>${g.desc}</p>
              <details ${i === 0 ? 'open' : ''}><summary>Show the rules</summary><div class="lesson">${g.lesson}</div></details>
              <div class="gc-foot">${progressLine(bankProgress('grammar', g.id))}<a class="btn btn-sm" href="#/english/grammar/practice?d=${g.id}">Practice →</a></div>
            </div>`).join('')}
        </div>
      </div></section>`;
  }

  function calculatorPage() {
    app.innerHTML = subjectHeader('math', 'calculator') + `
      <div class="container"><div class="calc-full" id="calc-slot" data-lenis-prevent></div></div>`;
    mountCalc(document.getElementById('calc-slot'));
  }

  // ---------- Coach Ace (game-style English coach) ----------
  const COACH_AVATAR = `<svg class="coach-avatar" viewBox="0 0 64 64" aria-hidden="true">
    <rect x="8" y="12" width="48" height="44" rx="16" fill="#1f2d4f"/>
    <path d="M10 32a22 22 0 0 1 44 0" fill="none" stroke="#c19a52" stroke-width="4" stroke-linecap="round"/>
    <rect x="4" y="28" width="8" height="14" rx="4" fill="#c19a52"/><rect x="52" y="28" width="8" height="14" rx="4" fill="#c19a52"/>
    <circle cx="24" cy="34" r="5" fill="#fdfaf2"/><circle cx="40" cy="34" r="5" fill="#fdfaf2"/>
    <circle cx="25" cy="35" r="2.2" fill="#1f2d4f"/><circle cx="41" cy="35" r="2.2" fill="#1f2d4f"/>
    <path d="M24 45q8 6 16 0" fill="none" stroke="#fdfaf2" stroke-width="3" stroke-linecap="round"/>
    <path d="M32 12V5" stroke="#1f2d4f" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="5" r="3.5" fill="#c19a52"/>
  </svg>`;
  const coachBank = (id) => ({ e: 'english', g: 'grammar', v: 'vocab' })[id[0]];
  const coachPool = () => [...ENGLISH_PRACTICE, ...GRAMMAR_PRACTICE, ...VOCAB_PRACTICE];
  const getCoach = () => store.get('coach', { xp: 0, stars: {}, streak: { last: null, count: 0 } });
  // Player level n spans 50n(n-1) to 50n(n+1) XP: 100 XP for level 2, then 200 more, 300 more...
  function coachLevelInfo(xp) {
    let n = 1;
    while (50 * n * (n + 1) <= xp) n++;
    const lo = 50 * n * (n - 1), hi = 50 * n * (n + 1);
    return { n, rank: COACH_RANKS[Math.min(Math.floor((n - 1) / 2), COACH_RANKS.length - 1)], into: xp - lo, need: hi - lo, pct: Math.round((100 * (xp - lo)) / (hi - lo)) };
  }
  const coachUnlocked = (c, i) => i === 0 || (c.stars[COACH_LEVELS[i - 1].id] || 0) > 0;
  const starsHtml = (n, max = 3) => `<span class="stars" aria-label="${n} of ${max} stars">${'★'.repeat(n)}<i>${'★'.repeat(max - n)}</i></span>`;
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const COACH_CREDIT = `<p class="coach-credit">Coach Ace's game-style approach is inspired by <a href="https://www.youtube.com/@satgamified" target="_blank" rel="noopener">The SAT Gamified</a> on YouTube. Go check out the channel! Apex SAT and Coach Ace aren't affiliated with it.</p>`;

  function playerCard(c) {
    const L = coachLevelInfo(c.xp);
    const totalStars = Object.values(c.stars).reduce((a, b) => a + b, 0);
    return `<div class="player-card">
      <div class="pc-level"><b>${L.n}</b><span>Level</span></div>
      <div class="pc-main">
        <div class="pc-rank">${L.rank}</div>
        <div class="xp-bar" role="progressbar" aria-valuenow="${L.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="XP to next level"><i style="--p:${L.pct / 100}"></i></div>
        <div class="pc-sub">${L.into} / ${L.need} XP to level ${L.n + 1}</div>
      </div>
      <div class="pc-stats">
        <span title="Day streak"><b>🔥 ${c.streak.count || 0}</b>day streak</span>
        <span title="Stars earned"><b>⭐ ${totalStars}/${COACH_LEVELS.length * 3}</b>stars</span>
        <span title="Total XP"><b>${c.xp}</b>total XP</span>
      </div>
    </div>`;
  }

  function coachHome() {
    const c = getCoach();
    const name = getProfile()?.name;
    const next = COACH_LEVELS.findIndex((l, i) => coachUnlocked(c, i) && !c.stars[l.id]);
    const nextLvl = COACH_LEVELS[next >= 0 ? next : 0];
    app.innerHTML = subjectHeader('english', 'coach') + `
      <section class="section"><div class="container">
        <div class="coach-hero">
          <div class="coach-intro">
            ${COACH_AVATAR}
            <div class="bubble">
              <b>Coach Ace</b>
              <p>${name ? `Yo, ${esc(name)}!` : 'Yo!'} I'm your English coach. We treat the Reading &amp; Writing section like a game: learn a power-up, beat the battle, earn XP, level up.
              ${c.xp ? `Your next quest is <b>${nextLvl.name}</b>. Let's run it.` : 'Start with World 1. Punctuation is the fastest way to stack points.'}</p>
              <a class="pill-btn" href="#/english/coach/${nextLvl.id}">▶ ${c.xp ? 'Continue' : 'Start'}: ${nextLvl.name}</a>
            </div>
          </div>
          ${playerCard(c)}
        </div>
        <div class="how-play">
          <span><b>❤️ 3 hearts</b> per battle. Each miss costs one.</span>
          <span><b>🔥 Combos</b> add bonus XP for answers in a row.</span>
          <span><b>⭐ Stars</b>: 3 for a flawless clear. Earn 1 to unlock the next level.</span>
        </div>
        ${COACH_WORLDS.map((w, wi) => `
          <div class="world">
            <div class="world-head"><span class="world-num">World ${wi + 1}</span><h3>${w.name}</h3><p>${w.desc}</p></div>
            <div class="level-row">${COACH_LEVELS.map((l, i) => ({ l, i })).filter(({ l }) => l.world === w.id).map(({ l, i }) => {
              const open = coachUnlocked(c, i);
              const st = c.stars[l.id] || 0;
              return open
                ? `<a class="level-node ${st ? 'cleared' : 'open'}" href="#/english/coach/${l.id}"><span class="ln-num">${i + 1}</span><span class="ln-name">${l.name}</span>${starsHtml(st)}</a>`
                : `<span class="level-node locked" aria-disabled="true"><span class="ln-num" aria-hidden="true">🔒</span><span class="ln-name">${l.name}</span><span class="ln-lock">Clear level ${i} to unlock</span></span>`;
            }).join('')}</div>
          </div>`).join('')}
        ${COACH_CREDIT}
      </div></section>`;
  }

  let cb = null;
  function coachLevel(id) {
    const i = COACH_LEVELS.findIndex((l) => l.id === id);
    if (i < 0 || !coachUnlocked(getCoach(), i)) { location.hash = '#/english/coach'; return; }
    const level = COACH_LEVELS[i];
    cb = { level, index: i, phase: 'brief', step: 0, qs: [], q: 0, hearts: 3, combo: 0, best: 0, xp: 0, misses: 0, sel: null, revealed: false };
    app.innerHTML = subjectHeader('english', 'coach') + `
      <section class="section"><div class="container coach-wrap">
        <div class="coach-top"><a class="back-link" href="#/english/coach">${ICON.arrowL}Quest map</a><span class="coach-lvl-tag">World ${COACH_WORLDS.findIndex((w) => w.id === level.world) + 1} · Level ${i + 1}</span></div>
        <div id="coach-stage"></div>
      </div></section>`;
    renderStage();
  }

  function stageFocus() {
    const st = document.getElementById('coach-stage');
    if (!st) return;
    const top = st.getBoundingClientRect().top;
    if (top < header.offsetHeight || top > innerHeight * 0.6) {
      const y = scrollY + top - header.offsetHeight - 16;
      if (lenis) lenis.scrollTo(y); else scrollTo({ top: y, behavior: 'smooth' });
    }
  }

  function coachSay(text, mood = '') {
    return `<div class="coach-line ${mood}">${COACH_AVATAR}<div class="bubble"><b>Coach Ace</b><p>${text}</p></div></div>`;
  }

  function renderStage() {
    const stage = document.getElementById('coach-stage');
    if (!stage || !cb) return;
    const L = cb.level;

    if (cb.phase === 'brief') {
      const lines = L.brief.slice(0, cb.step + 1);
      const done = cb.step >= L.brief.length - 1;
      stage.innerHTML = `<h2 class="coach-title">${L.name}</h2>
        <div class="chat">${lines.map((t, i) => coachSay(t, i === lines.length - 1 && !done ? 'new' : '')).join('')}</div>
        ${done ? `<div class="power-card">
            <div class="pw-head"><span class="pw-badge">⚡ Power-up unlocked</span><h3>${L.power.name}</h3></div>
            <ol>${L.power.steps.map((x) => `<li>${x}</li>`).join('')}</ol>
            <div class="pw-example"><b>Example</b><p>${L.example}</p></div>
          </div>
          <div class="q-actions"><button class="pill-btn" data-start>⚔ Start battle</button><button class="text-link" data-restart-brief>Replay briefing</button></div>`
        : `<div class="q-actions"><button class="pill-btn" data-brief-next>Next ${ICON.arrowR}</button><button class="text-link" data-brief-skip>Skip to power-up</button></div>`}`;
      stage.querySelector('[data-brief-next]')?.addEventListener('click', () => { cb.step++; renderStage(); });
      stage.querySelector('[data-brief-skip]')?.addEventListener('click', () => { cb.step = L.brief.length - 1; renderStage(); });
      stage.querySelector('[data-restart-brief]')?.addEventListener('click', () => { cb.step = 0; renderStage(); stageFocus(); });
      stage.querySelector('[data-start]')?.addEventListener('click', () => {
        const pool = coachPool().filter(L.pool);
        cb.qs = shuffle(pool).slice(0, Math.min(5, pool.length));
        Object.assign(cb, { phase: 'battle', q: 0, hearts: 3, combo: 0, best: 0, xp: 0, misses: 0, right: 0, sel: null, revealed: false });
        renderStage();
        stageFocus();
      });
      return;
    }

    if (cb.phase === 'battle') {
      const q = cb.qs[cb.q];
      const hud = `<div class="hud">
        <span class="hearts" aria-label="${cb.hearts} hearts left">${'❤️'.repeat(cb.hearts)}<i>${'🖤'.repeat(3 - cb.hearts)}</i></span>
        <span class="combo ${cb.combo >= 2 ? 'hot' : ''}">🔥 Combo x${cb.combo}</span>
        <span class="hud-xp">+${cb.xp} XP</span>
        <span class="hud-prog">Q ${cb.q + 1} / ${cb.qs.length}</span>
        <div class="hud-bar"><i style="--p:${(cb.q + (cb.revealed ? 1 : 0)) / cb.qs.length}"></i></div>
      </div>`;
      const ok = cb.revealed && isCorrect(q, cb.sel);
      const reaction = cb.revealed
        ? coachSay(ok ? `${pick(COACH_CHEERS.right)} <b>+${cb.lastGain} XP</b>${cb.combo >= 2 ? ` (combo x${cb.combo})` : ''}` : pick(COACH_CHEERS.wrong), ok ? 'good' : 'bad')
        : '';
      stage.innerHTML = `${hud}
        <div class="battle">
          ${q.passage ? `<div class="passage-card">${q.passage}</div>` : ''}
          <div class="battle-q">
            <div class="qtags"><span class="tag-pill">${esc(coachTag(q))}</span><span class="tag-pill diff-pill diff-${q.difficulty}">${q.difficulty}</span></div>
            <div class="prompt">${q.prompt}</div>
            ${answersHtml(q, { selected: cb.sel, reveal: cb.revealed, crossed: new Set(), elim: false })}
            ${reaction}
            ${cb.revealed ? explanationHtml(q, cb.sel) : ''}
            <div class="q-actions">${cb.revealed
              ? `<button class="pill-btn" data-continue>${cb.hearts === 0 ? 'See results' : cb.q === cb.qs.length - 1 ? 'Finish level' : 'Next question'} ${ICON.arrowR}</button>`
              : `<button class="pill-btn" data-lock ${cb.sel == null ? 'disabled' : ''}>${ICON.check}Lock In</button>`}</div>
          </div>
        </div>`;
      stage.querySelectorAll('[data-choice]').forEach((b) => b.addEventListener('click', () => { cb.sel = Number(b.dataset.choice); renderStage(); }));
      stage.querySelector('[data-lock]')?.addEventListener('click', () => {
        const right = isCorrect(q, cb.sel);
        announce(right ? 'Correct.' : 'Incorrect. You lost a heart.');
        if (right) cheer('bird');
        const l = practiceLog(coachBank(q.id));
        l[q.id] = { resp: cb.sel, correct: right };
        store.set('practice:' + coachBank(q.id), l);
        if (right) {
          cb.lastGain = { Easy: 10, Medium: 15, Hard: 20 }[q.difficulty] + 5 * Math.min(cb.combo, 4);
          cb.xp += cb.lastGain;
          cb.combo++;
          cb.right++;
          cb.best = Math.max(cb.best, cb.combo);
        } else { cb.combo = 0; cb.hearts--; cb.misses++; }
        cb.revealed = true;
        renderStage();
      });
      stage.querySelector('[data-continue]')?.addEventListener('click', () => {
        if (cb.hearts === 0 || cb.q === cb.qs.length - 1) finishLevel();
        else { cb.q++; cb.sel = null; cb.revealed = false; }
        renderStage();
        stageFocus();
      });
      return;
    }

    // Results
    const r = cb.result;
    const nextL = COACH_LEVELS[cb.index + 1];
    stage.innerHTML = `<div class="results-card ${r.win ? 'win' : 'lose'}">
        <p class="eyebrow">${L.name}</p>
        <h2>${r.win ? (r.stars === 3 ? 'Flawless victory!' : 'Level cleared!') : 'Defeated… for now.'}</h2>
        ${starsHtml(r.stars)}
        <div class="res-stats">
          <span><b>+${r.gain}</b>XP earned</span>
          <span><b>${r.correct}/${cb.qs.length}</b>correct</span>
          <span><b>x${cb.best}</b>best combo</span>
        </div>
        ${r.levelUp ? `<div class="level-up">⬆ LEVEL UP! You're now level ${r.levelUp.n}: <b>${r.levelUp.rank}</b></div>` : ''}
      </div>
      ${coachSay(r.win
        ? (r.stars === 3 ? 'No hearts lost. That power-up is officially yours. On to the next one!' : 'Cleared! Replay it for 3 stars, or push forward. Your call.')
        : `You ran out of hearts, but every miss showed you a trap. Reread the <b>${L.power.name}</b> steps and run it back.`, r.win ? 'good' : '')}
      <div class="q-actions">
        ${r.win && nextL ? `<a class="pill-btn" href="#/english/coach/${nextL.id}">Next level: ${nextL.name} ${ICON.arrowR}</a>` : ''}
        <button class="${r.win && nextL ? 'text-link strong' : 'pill-btn'}" data-replay>${ICON.retry}${r.win ? 'Replay level' : 'Try again'}</button>
        <a class="text-link" href="#/english/coach">Quest map</a>
      </div>
      ${playerCard(getCoach())}`;
    stage.querySelector('[data-replay]').addEventListener('click', () => { cb.phase = 'brief'; cb.step = L.brief.length - 1; renderStage(); stageFocus(); });
  }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const coachTag = (q) => ({ e: q.skill, g: (GRAMMAR_GROUPS.find((g) => g.id === q.domain) || {}).name, v: 'Vocab · ' + (VOCAB_GROUPS.find((g) => g.id === q.domain) || {}).name })[q.id[0]] || q.skill;

  function finishLevel() {
    const c = getCoach();
    const before = coachLevelInfo(c.xp).n;
    const win = cb.hearts > 0;
    const stars = win ? 3 - cb.misses : 0;
    const gain = cb.xp + (win ? 25 + 10 * stars : 0);
    c.xp += gain;
    c.stars[cb.level.id] = Math.max(c.stars[cb.level.id] || 0, stars);
    const today = isoDate(startOfToday());
    const yest = isoDate(addDays(startOfToday(), -1));
    if (c.streak.last !== today) c.streak = { last: today, count: c.streak.last === yest ? c.streak.count + 1 : 1 };
    store.set('coach', c);
    const after = coachLevelInfo(c.xp);
    cb.phase = 'results';
    cb.result = { win, stars, gain, correct: cb.right, levelUp: after.n > before ? after : null };
  }

  // ---------- Practice (exam interface) ----------
  const pstate = {};
  const pending = {};
  const pflags = {};
  let selectorOpen = false;

  function practice(bankKey, params) {
    if (!params.q) { practiceHub(bankKey, params); return; }
    const list = orderedBank(BANKS[bankKey]);
    const st = (pstate[bankKey] ||= { idx: 0 });
    if (params.d) { const i = list.findIndex((q) => q.domain === params.d); if (i >= 0) st.idx = i; }
    if (params.q) { const i = list.findIndex((q) => q.id === params.q); if (i >= 0) st.idx = i; }
    ui.navOpen = false;
    ui.refOpen = false;
    selectorOpen = false;
    enterExamMode();
    renderPractice(bankKey);
  }

  // Problem grid: one row of numbered tiles per topic part, colored by difficulty. Used by the Practice page
  // (tiles are links that open the question) and by the in-exam picker (tiles are buttons).
  const qShown = (topic, q) => topic === 'all' || topic === `${q.domain}::*` || topic === `${q.domain}::${q.skill}`;
  const topicShown = (topic, p) => topic === 'all' || topic === `${p.domain}::*` || topic === `${p.domain}::${p.skill}`;
  function problemsGrid(bank, log, topic, { cur = -1, href = null, here = null, camps = false } = {}) {
    const list = orderedBank(bank);
    const index = new Map(list.map((q, i) => [q.id, i]));
    const tile = (q) => {
      const i = index.get(q.id); const r = log[q.id];
      const label = `Question ${i + 1}, ${q.difficulty}${r ? (r.correct ? ', correct' : ', incorrect') : ''}`;
      const inner = `${i + 1}${r ? `<span class="qs-badge ${r.correct ? 'ok' : 'no'}">${r.correct ? ICON.check : ICON.x}</span>` : ''}`;
      return href
        ? `<a class="qs-tile d-${q.difficulty}${q.id === here ? ' here' : ''}" href="${href}?q=${encodeURIComponent(q.id)}" aria-label="${label}${q.id === here ? ', next up' : ''}">${inner}${q.id === here ? '<span class="here-flag" aria-hidden="true">You</span>' : ''}</a>`
        : `<button class="qs-tile d-${q.difficulty} ${i === cur ? 'current' : ''}" data-pick="${i}" aria-label="${label}"${i === cur ? ' aria-current="true"' : ''}>${inner}</button>`;
    };
    if (bank.parts[0]?.module) {
      if (topic !== 'all') { // one question type picked: just its question numbers, no module headings
        const qs = list.filter((q) => qShown(topic, q));
        return `<div class="qs-part"><div class="qs-tiles">${qs.map(tile).join('')}</div></div>`;
      }
      return bank.parts.map((p) => {
        const qs = p.qs.filter((q) => qShown(topic, q));
        if (!qs.length) return '';
        const done = p.qs.filter((q) => log[q.id]).length;
        return `<div class="qs-part qs-module">
          <h5>Module ${p.module} <span>· ${p.qs.length} questions · ${done}/${p.qs.length} done</span></h5>
          <div class="qs-tiles">${qs.map(tile).join('')}</div>
        </div>`;
      }).join('');
    }
    return bank.groups.map((g, gi) => {
      const camp = camps ? CAMPS[Math.min(gi, CAMPS.length - 1)] : null;
      const all = bank.parts.filter((p) => p.domain === g.id);
      const parts = all.filter((p) => topicShown(topic, p));
      if (!parts.length) return '';
      const total = all.reduce((n, p) => n + p.qs.length, 0);
      const done = all.reduce((n, p) => n + p.qs.filter((q) => log[q.id]).length, 0);
      return `<section class="qs-domain">
        ${bank.groups.length > 1 ? `<h4>${camp ? `<b class="camp-name">${camp}</b>` : ''}${g.name}<span>${done}/${total} done</span></h4>` : ''}
        ${parts.map((p) => `<div class="qs-part">
          <h5>${esc(p.skill)}${p.count > 1 ? ` <span>· Part ${p.part}</span>` : ''}${p.types > 1 ? ` <span class="qs-sub">Mixed · ${p.types} question types</span>` : ''}</h5>
          <div class="qs-tiles">${p.qs.map(tile).join('')}</div>
        </div>`).join('')}
      </section>`;
    }).join('');
  }
  const CAMPS = ['Base Camp', 'Camp 1', 'Camp 2', 'Camp 3', 'Camp 4', 'Camp 5', 'High Camp'];
  // Topic filter: a listbox drawn in the app's own style (a native <select> opens the OS menu instead).
  function topicSelect(bank, topic) {
    const groups = bank.groups.map((g) => ({ g, skills: bank.skills[g.id].filter((sk) => bank.questions.some((q) => q.domain === g.id && q.skill === sk)) })).filter((x) => x.skills.length);
    let current = 'All topics';
    const opt = (v, label, cls = '') => {
      if (topic === v) current = label;
      return `<button type="button" role="option" class="ts-opt ${cls}" data-value="${esc(v)}" aria-selected="${topic === v}">${esc(label)}</button>`;
    };
    const items = `${opt('all', 'All topics', 'ts-all')}${groups.map(({ g, skills }) =>
      `<div class="ts-group" role="group" aria-label="${esc(g.name)}"><p>${esc(g.name)}</p>${groups.length > 1 ? opt(`${g.id}::*`, `All of ${g.name}`, 'ts-all') : ''}${skills.map((sk) => opt(`${g.id}::${sk}`, sk)).join('')}</div>`).join('')}`;
    return `<div class="qs-topic" data-qs-topic>
      <button type="button" class="ts-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Topic: ${esc(current)}"><span>${esc(current)}</span>${ICON.chevD}</button>
      <div class="ts-menu" role="listbox" aria-label="Topic" data-lenis-prevent hidden>${items}</div>
    </div>`;
  }
  function wireTopicSelect(onChange) {
    const root = app.querySelector('[data-qs-topic]');
    if (!root) return;
    const btn = root.querySelector('.ts-btn'); const menu = root.querySelector('.ts-menu');
    const opts = [...menu.querySelectorAll('.ts-opt')];
    const close = (refocus) => {
      menu.hidden = true; btn.setAttribute('aria-expanded', 'false');
      document.removeEventListener('pointerdown', outside, true);
      if (refocus) btn.focus();
    };
    const outside = (e) => { if (!root.isConnected || !root.contains(e.target)) close(false); };
    const open = () => {
      menu.hidden = false; btn.setAttribute('aria-expanded', 'true');
      document.addEventListener('pointerdown', outside, true);
      const sel = menu.querySelector('[aria-selected="true"]') || opts[0];
      menu.scrollTop = sel.offsetTop - menu.clientHeight / 2 + sel.offsetHeight / 2;
      sel.focus({ preventScroll: true });
    };
    btn.addEventListener('click', () => (menu.hidden ? open() : close(false)));
    btn.addEventListener('keydown', (e) => { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && menu.hidden) { e.preventDefault(); open(); } });
    menu.addEventListener('click', (e) => {
      const o = e.target.closest('.ts-opt');
      if (o) { close(false); onChange(o.dataset.value); }
    });
    menu.addEventListener('keydown', (e) => {
      const i = opts.indexOf(document.activeElement);
      const to = { ArrowDown: Math.min(opts.length - 1, i + 1), ArrowUp: Math.max(0, i - 1), Home: 0, End: opts.length - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); opts[to].focus(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); } else if (e.key === 'Tab') close(false);
    });
  }
  const qsLegend = '<span class="qs-legend"><i class="d-Easy"></i>Easy<i class="d-Medium"></i>Medium<i class="d-Hard"></i>Hard</span>';

  function selectorHtml(bank, list, cur, log, topic) {
    return `<div class="q-selector" role="dialog" aria-label="Choose a question">
      <div class="qs-head"><h3>Problems</h3>${qsLegend}${topicSelect(bank, topic)}<button data-qselect-close aria-label="Close">${ICON.x}</button></div>
      <div class="qs-body" data-lenis-prevent>${problemsGrid(bank, log, topic, { cur })}</div>
    </div>`;
  }

  // ---------- Practice page: the problem set at a glance ----------
  function solvedGauge(stats, solved, total, opts = {}) {
    // A 270° ring split into Easy / Medium / Hard arcs sized by question count; solved questions fill each arc.
    const R = 70; const C = 2 * Math.PI * R; const span = 0.75 * C; const gap = 10;
    const usable = span - gap * 2;
    let offset = 0;
    const arcs = ['Easy', 'Medium', 'Hard'].map((d) => {
      const len = total ? (usable * stats[d].total) / total : 0;
      const fill = stats[d].total ? (len * stats[d].solved) / stats[d].total : 0;
      const seg = `<circle class="g-track d-${d}" r="${R}" cx="90" cy="90" stroke-dasharray="${len} ${C}" stroke-dashoffset="${-offset}"/>`
        + (fill ? `<circle class="g-fill d-${d}" r="${R}" cx="90" cy="90" stroke-dasharray="${fill} ${C}" stroke-dashoffset="${-offset}"/>` : '');
      offset += len + gap;
      return seg;
    }).join('');
    // Inner ring (dashboard): one continuous arc for the share of the whole set solved.
    const r2 = 50; const c2 = 2 * Math.PI * r2; const span2 = 0.75 * c2; const pct = total ? solved / total : 0;
    const inner = opts.inner ? `<circle class="g-inner-track" r="${r2}" cx="90" cy="90" stroke-dasharray="${span2} ${c2}"/>`
      + (pct ? `<circle class="g-inner-fill" r="${r2}" cx="90" cy="90" stroke-dasharray="${Math.max(2, span2 * pct)} ${c2}"/>` : '') : '';
    return `<div class="gauge${opts.inner ? ' gauge-2' : ''}"><svg viewBox="0 0 180 180" aria-hidden="true"><g transform="rotate(135 90 90)">${arcs}${inner}</g></svg>
      <div class="gauge-label"><div><b>${solved}</b><span>/${total}</span></div><small>Solved</small></div></div>`;
  }
  // ---------- Practice page: the climb ----------
  // The problem set is a mountain. Question 1 sits at base camp in the forest; parts stack upward through the
  // treeline and mountains into the clouds, and the summit holds the set's title. The page opens at your
  // high point (just past the furthest answered question), so you always start where you left off and climb up.
  function pineRow(n, h, color, seed, opacity = 1) {
    let r = seed; const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    const W = 1200; let out = '';
    for (let i = 0; i < n; i++) {
      const cx = ((i + 0.5) * W) / n + (rnd() - 0.5) * (W / n) * 0.8;
      const th = h * (0.5 + 0.5 * rnd()); const tw = th * 0.46; const t = h - th;
      const P = [[0, 0], [0.3, 0.3], [0.17, 0.3], [0.4, 0.6], [0.24, 0.6], [0.5, 0.9]];
      const pts = [...P, ...P.slice(1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => `${(cx + x * tw).toFixed(1)},${(t + y * th).toFixed(1)}`).join(' ');
      out += `<polygon points="${pts}"/><rect x="${(cx - tw * 0.05).toFixed(1)}" y="${(h - th * 0.1).toFixed(1)}" width="${(tw * 0.1).toFixed(1)}" height="${(th * 0.1).toFixed(1)}"/>`;
    }
    return `<svg viewBox="0 0 ${W} ${h}" preserveAspectRatio="xMidYMax slice" fill="${color}" opacity="${opacity}">${out}</svg>`;
  }
  const CLOUD = '<svg viewBox="0 0 220 90"><g fill="#fff"><circle cx="58" cy="56" r="30"/><circle cx="102" cy="40" r="38"/><circle cx="150" cy="54" r="30"/><rect x="40" y="56" width="132" height="30" rx="15"/></g></svg>';
  function climbScenery(peakMode) {
    if (peakMode) return `<div class="climb-scenery" aria-hidden="true">
      <div class="sc-clouds"></div>
      <svg class="sc-mountain" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs><linearGradient id="rock" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#6f6a63"/><stop offset=".35" stop-color="#858a90"/><stop offset=".7" stop-color="#a3aab4"/><stop offset=".82" stop-color="#e6ebf1"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>
        <polygon points="52,100 60,70 57,64 70,40 67,35 82,16 100,30 100,100" fill="#9db4c8" opacity=".75"/>
        <polygon points="22,100 31,82 28,76 39,56 36,50 48,30 46,25 54,12 52,8 70,0.6 88,4 86,7 100,12 100,100" fill="url(#rock)"/>
        <polygon points="22,100 31,82 28,76 39,56 36,50 48,30 46,25 54,12 52,8 70,0.6 66,14 60,30 54,52 48,74 44,100" fill="#16213b" opacity=".12"/>
      </svg>
      <div class="sc-forest"></div>
      <div class="sc-band sc-trees sc-treeline">${pineRow(34, 150, '#3d6a41', 7)}</div>
      <div class="sc-band sc-trees sc-trees-mid">${pineRow(22, 190, '#2f5535', 19)}</div>
      <div class="sc-band sc-trees sc-trees-near">${pineRow(16, 230, '#1f3a26', 31)}</div>
    </div>
    <div class="sky-fx" aria-hidden="true"></div>`;
    return `<div class="climb-scenery" aria-hidden="true">
      <div class="sc-space"><div class="sc-stars"></div><div class="sc-stars sc-stars-2"></div><div class="sc-planet"></div></div>
      <div class="sc-clouds"></div>
      <div class="sc-band sc-trees sc-trees-far">${pineRow(30, 150, '#6f9467', 7, 0.75)}</div>
      <div class="sc-band sc-trees sc-trees-mid">${pineRow(22, 190, '#4a6f47', 19)}</div>
      <div class="sc-band sc-trees sc-trees-near">${pineRow(16, 230, '#2a4430', 31)}</div>
    </div>
    <div class="sky-fx" aria-hidden="true"></div>`;
  }
  // Size the zones to the real layout: forest only up to Part 2 of the first topic, then a long sky with
  // clouds, then space (stars) for the top stretch around the summit.
  function layoutClimb() {
    const page = app.querySelector('.climb-page');
    if (!page) return;
    const H = page.offsetHeight;
    const parts = page.querySelectorAll('.climb .qs-part');
    const pageTop = page.getBoundingClientRect().top + scrollY;
    const peak = page.classList.contains('climb-peak'); // forest at the foot, then one mountain under open sky (no space zone)
    const marker = parts[1] || parts[0];
    const forest = marker ? Math.max(260, pageTop + H - (marker.getBoundingClientRect().top + scrollY) + 24) : 320;
    const space = peak ? 0 : Math.max(900, Math.round(H * 0.22));
    page.style.setProperty('--forest', `${Math.round(forest)}px`);
    page.style.setProperty('--space', `${space}px`);
    const sky = H - forest - space;
    let seed = 11; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const n = Math.max(3, Math.round(sky / 420));
    page.querySelector('.sc-clouds').innerHTML = Array.from({ length: n }, (_, i) => {
      const top = space + 140 + ((i + rnd() * 0.8) * (sky - 500)) / n;
      return `<div class="sc-cloud" data-drift="${(0.08 + rnd() * 0.22).toFixed(2)}" style="left:${Math.round(-6 + rnd() * 88)}%;top:${Math.round(top)}px;width:${Math.round(150 + rnd() * 170)}px;opacity:${(0.7 + rnd() * 0.3).toFixed(2)}">${CLOUD}</div>`;
    }).join('');
    climbZones = { top: pageTop, space, forest, H };
  }
  let climbZones = null;
  function scrollToClimber() {
    requestAnimationFrame(() => {
      layoutClimb();
      revealScan();
      const el = app.querySelector('.qs-tile.here') || app.querySelector('.climb-base');
      if (!el) return;
      const y = Math.max(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.55);
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      window.scrollTo(0, y);
      onScrollMotion();
    });
  }
  addEventListener('resize', () => { if (app.querySelector('.climb-page')) { layoutClimb(); revealScan(); } });

  // ---------- Cheers: a bird (or rocket) flies past with a word of praise after a correct answer ----------
  const CHEERS = ['Nice!', 'Great job!', 'Nailed it!', 'You got it!', 'Correct!', 'Sharp!', 'Boom!', 'Well done!', 'On a roll!'];
  let cheerDir = 1;
  function cheer(kind) {
    document.querySelectorAll('.cheer').forEach((el) => el.remove());
    const dir = (cheerDir = -cheerDir);
    const el = document.createElement('div');
    el.className = `cheer cheer-${kind} ${dir < 0 ? 'rtl' : ''}`;
    el.setAttribute('aria-hidden', 'true'); // screen readers already hear "Correct."
    el.style.top = `${Math.round(innerHeight * (0.16 + Math.random() * 0.2))}px`;
    const flyer = kind === 'ship' ? `<span class="ship">${SHIP}</span>` : `<span class="bird">${BIRD}</span>`;
    el.innerHTML = `<span class="cheer-inner">${flyer}<b class="cheer-bubble">${CHEERS[Math.floor(Math.random() * CHEERS.length)]}</b></span>`;
    document.body.appendChild(el);
    el.addEventListener('animationend', (e) => { if (e.target === el) el.remove(); });
    setTimeout(() => el.remove(), 5000);
  }

  // ---------- Birds (and shooting stars up in space) ----------
  // Scrolling up launches a flock that crosses the screen. Its flight is scrubbed by the scroll (scroll more,
  // it flies further) plus a slow glide of its own, so it always finishes crossing.
  const BIRD = '<svg viewBox="0 0 40 20"><g fill="none" stroke="#16213b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path class="w-up" d="M1 12 Q 9 1 20 11 Q 31 1 39 12"/><path class="w-down" d="M2 6 Q 10 17 20 11 Q 30 17 38 6"/></g></svg>';
  // A small rocket, drawn pointing right; flipped for right-to-left flights.
  const SHIP = '<svg viewBox="0 0 96 40"><g stroke="#0b1026" stroke-width="2.2" stroke-linejoin="round"><path class="ship-flame" d="M14 20 L-4 12 L2 20 L-4 28 Z" fill="#f2a43a" stroke="none"/><path d="M14 11 h44 q20 0 34 9 q-14 9 -34 9 h-44 z" fill="#f4f1ea"/><path d="M20 11 L10 2 h14 l10 9 z M20 29 L10 38 h14 l10 -9 z" fill="#c19a52"/><circle cx="62" cy="20" r="6" fill="#7fb2e3"/><path d="M14 11 v18" /></g></svg>';
  const flocks = [];
  // Which part of the climb is in the middle of the screen: 'forest', 'sky' or 'space'.
  function climbZone() {
    if (!climbZones || !app.querySelector('.climb-page')) return null;
    const mid = scrollY + innerHeight / 2 - climbZones.top;
    if (mid < climbZones.space) return 'space';
    if (mid > climbZones.H - climbZones.forest) return 'forest';
    return 'sky';
  }
  // Birds belong to the sky and rockets to space: anything in the wrong zone fades out right away.
  function clearStrays() {
    const zone = climbZone();
    for (let i = flocks.length - 1; i >= 0; i--) {
      const f = flocks[i];
      if (f.zone === zone) continue;
      f.el.classList.add('leaving');
      setTimeout(() => f.el.remove(), 260);
      flocks.splice(i, 1);
    }
    if (zone !== 'space') app.querySelectorAll('.shooting-star').forEach((el) => el.remove());
  }
  let lastScrollY = scrollY; let lastSpawn = 0; let lastStar = 0; let birdLoop = 0; let flightDir = 1;
  function spawnFlock() {
    const fx = app.querySelector('.sky-fx');
    if (!fx) return;
    const dir = (flightDir = -flightDir);
    const size = 4 + Math.floor(Math.random() * 4);
    const el = document.createElement('div');
    el.className = 'flock';
    el.style.top = `${Math.round(innerHeight * (0.14 + Math.random() * 0.4))}px`;
    el.innerHTML = Array.from({ length: size }, (_, i) => {
      const row = Math.ceil(i / 2); const side = i % 2 ? -1 : 1;
      const scale = 0.7 + Math.random() * 0.5;
      return `<span class="bird" style="left:${-row * 46 * dir}px;top:${row * 24 * side}px;--s:${scale.toFixed(2)};animation-delay:-${(Math.random() * 0.5).toFixed(2)}s">${BIRD}</span>`;
    }).join('');
    fx.appendChild(el);
    flocks.push({ el, dir, zone: 'sky', x: dir > 0 ? -140 : innerWidth + 140, bob: Math.random() * 6, speed: 110 });
    if (!birdLoop) birdLoop = requestAnimationFrame(flyBirds);
  }
  let lastFrame = 0;
  function flyBirds(t) {
    const dt = lastFrame ? Math.min(0.05, (t - lastFrame) / 1000) : 0.016;
    lastFrame = t;
    for (let i = flocks.length - 1; i >= 0; i--) {
      const f = flocks[i];
      f.x += f.dir * (f.speed || 70) * dt;
      f.bob += dt;
      f.el.style.transform = `translate3d(${f.x.toFixed(1)}px, ${(Math.sin(f.bob * 1.6) * 8).toFixed(1)}px, 0)`;
      if (!f.el.isConnected || f.x < -260 || f.x > innerWidth + 260) { f.el.remove(); flocks.splice(i, 1); }
    }
    if (flocks.length) birdLoop = requestAnimationFrame(flyBirds);
    else { birdLoop = 0; lastFrame = 0; }
  }
  let lastShip = 0;
  function spawnShip() {
    const fx = app.querySelector('.sky-fx');
    if (!fx) return;
    const dir = (flightDir = -flightDir);
    const el = document.createElement('div');
    el.className = 'flock ship-flight';
    el.style.top = `${Math.round(innerHeight * (0.15 + Math.random() * 0.45))}px`;
    const scale = (0.8 + Math.random() * 0.6).toFixed(2);
    el.innerHTML = `<span class="ship" style="--s:${scale};${dir < 0 ? 'transform:scaleX(-1)' : ''}">${SHIP}</span>`;
    fx.appendChild(el);
    flocks.push({ el, dir, zone: 'space', x: dir > 0 ? -160 : innerWidth + 160, bob: Math.random() * 6, speed: 170 });
    if (!birdLoop) birdLoop = requestAnimationFrame(flyBirds);
  }
  function shootingStar() {
    const fx = app.querySelector('.sky-fx');
    if (!fx) return;
    const el = document.createElement('span');
    el.className = 'shooting-star';
    el.style.top = `${Math.round(innerHeight * (0.1 + Math.random() * 0.35))}px`;
    el.style.left = `${Math.round(innerWidth * (0.2 + Math.random() * 0.6))}px`;
    fx.appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }
  addEventListener('scroll', () => {
    const dy = scrollY - lastScrollY;
    lastScrollY = scrollY;
    if (!climbZones || !app.querySelector('.climb-page') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    clearStrays();
    if (dy < 0) for (const f of flocks) f.x += f.dir * -dy * 0.9;
    if (dy >= -3) return;
    const now = performance.now();
    const zone = climbZone();
    if (zone === 'space') {
      if (now - lastShip > 3200 && flocks.length < 2) { lastShip = now; spawnShip(); }
      else if (now - lastStar > 1800) { lastStar = now; shootingStar(); }
    } else if (zone === 'sky' && now - lastSpawn > 2600 && flocks.length < 2) { lastSpawn = now; spawnFlock(); }
  }, { passive: true });

  function practiceHub(bankKey, params) {
    const bank = BANKS[bankKey];
    const list = orderedBank(bank);
    const st = (pstate[bankKey] ||= { idx: 0 });
    if (params.d) st.topic = params.t ? `${params.d}::${params.t}` : `${params.d}::*`;
    const topic = st.topic || 'all';
    const log = practiceLog(bankKey);
    const stats = { Easy: { total: 0, solved: 0 }, Medium: { total: 0, solved: 0 }, Hard: { total: 0, solved: 0 } };
    for (const q of list) { stats[q.difficulty].total++; if (log[q.id]?.correct) stats[q.difficulty].solved++; }
    const solved = stats.Easy.solved + stats.Medium.solved + stats.Hard.solved;
    const topics = bank.groups.reduce((n, g) => n + bank.skills[g.id].filter((sk) => list.some((q) => q.domain === g.id && q.skill === sk)).length, 0);
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
    const shownList = list.filter((q) => qShown(topic, q));
    // YOU marks their high point on the climb: the first unanswered question above the furthest one they've answered
    // (skipped questions below stay on the map to come back to). Before any answer it's question 1.
    let top = -1; shownList.forEach((q, i) => { if (log[q.id]) top = i; });
    const next = shownList.slice(top + 1).find((q) => !log[q.id]) || shownList.find((q) => !log[q.id]) || shownList[0] || list[0];
    const subjName = bank.subject === 'math' ? 'Math' : 'Reading & Writing';
    const peakMode = bank.subject === 'english'; // English climbs one mountain to its peak; Math rises forest → sky → space
    const links = { math: [['Overview', '#/math/overview'], ['Desmos Calculator', '#/math/calculator']], english: [['Overview', '#/english/overview'], ['Vocab', '#/english/vocab'], ['Grammar', '#/english/grammar'], ['Coach Ace', '#/english/coach']],
      vocab: [['Vocab Words', '#/english/vocab'], ['English Practice', '#/english']], grammar: [['Grammar Lessons', '#/english/grammar'], ['English Practice', '#/english']] }[bank.key] || [['Apex Pro', '#/pro']];
    app.innerHTML = `
      <section class="climb-page ${peakMode ? 'climb-peak' : ''}">${climbScenery(peakMode)}<div class="container ph-grid">
        <aside class="ph-side">
          ${solvedGauge(stats, solved, list.length)}
          <dl class="ph-diff">${['Easy', 'Medium', 'Hard'].map((d) => `<div class="d-${d}"><dt>${d === 'Medium' ? 'Med' : d}</dt><dd>${stats[d].solved}/${stats[d].total}</dd></div>`).join('')}</dl>
          <div class="ph-filter">${qsLegend}${topicSelect(bank, topic)}</div>
          <nav class="ph-links" aria-label="${esc(bank.title)} sections">${links.map(([label, href]) => `<a class="btn btn-sm btn-ghost" href="${href}">${label}</a>`).join('')}</nav>
          <details class="ph-help"><summary>${ICON.help} Which difficulty is right for me?</summary>
            <p><b>Easy</b> builds the core skill. Start here if the topic is new or your section score is below about 500.</p>
            <p><b>Medium</b> is most of the test. Spend most of your time here once Easy feels automatic.</p>
            <p><b>Hard</b> separates 700+ scores. Mix these in when you're getting most Mediums right.</p>
          </details>
          <form class="ph-jump" data-jump><label for="jump-num">Jump to problem</label><div><input id="jump-num" name="n" type="number" inputmode="numeric" min="1" max="${list.length}" placeholder="#" autocomplete="off"><button class="btn btn-sm" type="submit">Go</button></div></form>
          <p class="ph-hint">Press <kbd>${isMac ? '⌘⇧F' : 'Ctrl+Shift+F'}</kbd> to jump to a problem by number.</p>
        </aside>
        <div class="climb">
          <header class="climb-summit">
            <span class="summit-flag" aria-hidden="true"><svg viewBox="0 0 40 48"><path d="M8 46V4" stroke="#16213b" stroke-width="3" stroke-linecap="round"/><path d="M9 5h24l-6 8 6 8H9z" fill="#c19a52" stroke="#16213b" stroke-width="2.5" stroke-linejoin="round"/></svg></span>
            <div class="ph-title">
              <span class="ph-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
              <div><p class="ph-kicker">${esc(bank.title)}</p><p class="ph-count">${fmtN(list.length)}</p></div>
            </div>
            <p class="ph-sub">${peakMode ? `The peak. ${fmtN(list.length)} ${subjName} questions across ${topics} topics, from the valley floor to the snow line and up.` : `The summit. ${fmtN(list.length)} ${subjName} questions across ${topics} topics, from base camp to the stars.`} Every part runs Easy to Hard.</p>
          </header>
          <div class="climb-route">${problemsGrid(bank, log, topic, { href: bank.exit, here: next.id, camps: peakMode })}</div>
          <div class="climb-base"><span>${peakMode ? 'Trailhead' : 'Base camp'}</span> Start here and climb ↑ <a class="ph-go" href="${bank.exit}?q=${encodeURIComponent(next.id)}">Next up: #${list.indexOf(next) + 1} ${ICON.arrowR}</a></div>
        </div>
      </div></section>`;
    wireTopicSelect((v) => { st.topic = v; practiceHub(bankKey, {}); revealScan(); });
    app.querySelector('[data-jump]').addEventListener('submit', (e) => {
      e.preventDefault();
      const n = Number(new FormData(e.target).get('n'));
      if (n >= 1 && n <= list.length) location.hash = `${bank.exit}?q=${encodeURIComponent(list[n - 1].id)}`.slice(1);
    });
    scrollToClimber();
  }
  // ⌘⇧F / Ctrl+Shift+F on a Practice page focuses "Jump to problem".
  // Text size on question screens, like Bluebook: Cmd/Ctrl + and − zoom the question and passage, Cmd/Ctrl 0 resets.
  const ZOOMS = [0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.6, 1.8, 2];
  let zoomToast = null;
  const applyZoom = (z) => document.documentElement.style.setProperty('--tz', String(z));
  applyZoom(store.get('textZoom', 1));
  document.addEventListener('keydown', (e) => {
    if (!(e.metaKey || e.ctrlKey) || e.altKey || !document.body.classList.contains('exam-mode')) return;
    const k = e.key;
    const dir = k === '=' || k === '+' ? 1 : k === '-' || k === '_' ? -1 : k === '0' ? 0 : null;
    if (dir === null) return;
    e.preventDefault(); // keep the browser's page zoom out of it: only the test content grows
    const cur = store.get('textZoom', 1);
    const i = ZOOMS.indexOf(cur) < 0 ? 2 : ZOOMS.indexOf(cur);
    const z = dir === 0 ? 1 : ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, i + dir))];
    store.set('textZoom', z);
    applyZoom(z);
    if (!zoomToast) { zoomToast = document.createElement('div'); zoomToast.className = 'zoom-toast'; zoomToast.setAttribute('role', 'status'); document.body.append(zoomToast); }
    zoomToast.textContent = `Text size ${Math.round(z * 100)}%${dir === 0 ? '' : z === ZOOMS[0] ? ' (smallest)' : z === ZOOMS[ZOOMS.length - 1] ? ' (largest)' : ''}`;
    zoomToast.classList.add('show');
    clearTimeout(zoomToast.t);
    zoomToast.t = setTimeout(() => zoomToast.classList.remove('show'), 1400);
  });

  document.addEventListener('keydown', (e) => {
    const box = document.getElementById('jump-num');
    if (box && (e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'f') { e.preventDefault(); box.focus(); }
  });

  // Per-question stopwatch for practice (pause / hide like the screenshot's timer).
  const ptimer = { qid: null, base: 0, since: 0, paused: false, hidden: store.get('timerHidden', false) };
  const fmtClock = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  const elapsed = () => Math.floor((ptimer.base + (ptimer.paused || !ptimer.since ? 0 : Date.now() - ptimer.since)) / 1000);

  function renderPractice(bankKey) {
    if (cleanup) { cleanup(); cleanup = null; }
    const bank = BANKS[bankKey];
    const list = orderedBank(bank);
    const st = pstate[bankKey];
    const isMath = bank.subject === 'math';
    if (st.idx >= list.length) st.idx = 0;
    const q = list[st.idx];
    const log = practiceLog(bankKey);
    const rec = log[q.id];
    const selected = rec ? rec.resp : pending[q.id];
    const rerender = () => renderPractice(bankKey);
    const go = (i) => { st.idx = (i + list.length) % list.length; selectorOpen = false; rerender(); };

    if (ptimer.qid !== q.id) Object.assign(ptimer, { qid: q.id, base: 0, since: Date.now(), paused: false });
    const frozen = !!rec;
    const shown = rec ? (rec.t ?? 0) : elapsed();
    const showSol = rec ? st.sol !== false : false;
    const inSpace = bank.subject === 'math' && st.idx / list.length > 0.78; // the top stretch of the Math climb is space

    // "Similar problem": the next question on the same concept, preferring ones not yet answered.
    const sameSub = list.map((x, i) => ({ x, i })).filter(({ x, i }) => i !== st.idx && x.skill === q.skill && q.sub && x.sub === q.sub);
    const same = sameSub.length ? sameSub : list.map((x, i) => ({ x, i })).filter(({ x, i }) => i !== st.idx && x.skill === q.skill);
    const order = (arr) => [...arr.filter(({ i }) => i > st.idx), ...arr.filter(({ i }) => i < st.idx)];
    const similar = (order(same).find(({ x }) => !log[x.id]) || order(same)[0]
      || order(list.map((x, i) => ({ x, i })).filter(({ x, i }) => i !== st.idx && x.domain === q.domain && !log[x.id]))[0]);

    const center = `
      ${frozen ? '' : `<button class="round-btn" data-tpause aria-label="${ptimer.paused ? 'Resume timer' : 'Pause timer'}" title="${ptimer.paused ? 'Resume' : 'Pause'}">${ptimer.paused ? ICON.play : ICON.pause}</button>`}
      <span class="clock ${ptimer.hidden ? 'hidden' : ''} ${frozen ? 'frozen' : ''}" id="pclock">${ptimer.hidden ? '––:––' : fmtClock(shown)}</span>
      <button class="eye-btn" data-thide aria-label="${ptimer.hidden ? 'Show timer' : 'Hide timer'}" title="${ptimer.hidden ? 'Show timer' : 'Hide timer'}">${ptimer.hidden ? ICON.eye : ICON.eyeOff}</button>`;

    // First visit to the very first question: point out the Next button once.
    const nextTip = st.idx === 0 && !rec && !Object.keys(log).length && !store.get('nextTipSeen', false);
    const links = `
      ${st.idx === 0 ? '' : `<button class="text-link" data-prev>${ICON.arrowL}Prev</button>`}
      <span class="next-wrap"><button class="text-link" data-next>Next${ICON.arrowR}</button>${nextTip ? `<span class="next-tip" role="note">
        <b>Tip:</b> Answer, then press <b>Check Answer</b>. Or press <b>Next</b> to move on to the next question.
        <button class="next-tip-x" data-tip-close aria-label="Dismiss tip">${ICON.x}</button></span>` : ''}</span>`;
    // Solution: open by default once answered; before that, "See solution" peeks without grading.
    const solOpen = rec ? showSol : st.peek === q.id;
    const hist = store.get('hist:' + bankKey, {})[q.id] || [];
    const actions = `${rec
      ? `<button class="pill-btn retry" data-retry>${ICON.retry}Retry problem</button>`
      : `<button class="pill-btn" data-check ${isBlank(selected) ? 'disabled' : ''}>${ICON.check}Check answer</button>`}${links}
      <button class="text-link sol-link" data-sol aria-expanded="${solOpen}"><span class="tri${solOpen ? ' open' : ''}" aria-hidden="true"></span>${solOpen ? 'Hide solution' : 'See solution'}</button>
      ${similar ? `<button class="text-link strong similar" data-similar>Solve a similar problem${ICON.arrowUR}</button>` : ''}`;
    const footer = `${hist.length ? `<button class="hist-link" data-hist aria-expanded="${!!st.hist}">${st.hist ? 'Hide history' : 'Show history'}</button>${st.hist ? historyHtml(q, hist) : ''}` : ''}${solOpen ? solutionHtml(q, rec?.resp, !!rec) : ''}`;

    const scroll = captureScroll();
    app.innerHTML = examHtml({
      isMath,
      listBtn: 'Choose a question',
      listOpen: selectorOpen,
      space: inSpace,
      exitHref: bank.exit,
      exitLabel: 'All',
      title: bank.title,
      center,
      tools: toolsHtml(isMath),
      main: questionMain(q, {
        num: st.idx + 1, selected, reveal: !!rec, crossed: crossSet('p:' + q.id), flagged: pflags[q.id], graph: isMath,
        tag: esc(q.skill), tagHref: `${bank.exit}?d=${encodeURIComponent(q.domain)}&t=${encodeURIComponent(q.skill)}`, title: esc(q.sub || q.skill), actions, footer, showSol: false, report: true, mathFont: isMath,
        calcSplit: isMath && ui.calcOpen && ui.calcMode === 'split',
      }),
      extra: selectorOpen ? selectorHtml(bank, list, st.idx, log, st.topic || 'all') : '',
    });
    restoreScroll(scroll);

    if (!frozen && !ptimer.paused && !ptimer.hidden) {
      const id = setInterval(() => { const el = document.getElementById('pclock'); if (el) el.textContent = fmtClock(elapsed()); }, 250);
      cleanup = () => clearInterval(id);
    }

    const check = () => {
      const resp = pending[q.id];
      if (isBlank(resp)) return;
      const l = practiceLog(bankKey);
      l[q.id] = { resp, correct: isCorrect(q, resp), t: elapsed() };
      store.set('practice:' + bankKey, l);
      const H = store.get('hist:' + bankKey, {});
      (H[q.id] ||= []).push({ resp, correct: l[q.id].correct, t: l[q.id].t, at: Date.now() });
      store.set('hist:' + bankKey, H);
      st.sol = true;
      if (st.peek === q.id) st.peek = null;
      rerender();
      announce(l[q.id].correct ? 'Correct. The explanation is below.' : 'Incorrect. The correct answer and explanation are below.');
      // Near the top of the Math climb you're in space, so a rocket brings the cheer instead of a bird.
      if (l[q.id].correct) cheer(inSpace ? 'ship' : 'bird');
    };
    const checkBtn = app.querySelector('[data-check]');
    wireExam({
      rerender,
      list: () => { selectorOpen = !selectorOpen; rerender(); },
      select: (i) => { pending[q.id] = i; crossSet('p:' + q.id).delete(i); rerender(); },
      elim: (i) => {
        const set = crossSet('p:' + q.id);
        if (set.has(i)) set.delete(i); else { set.add(i); if (pending[q.id] === i) delete pending[q.id]; }
        rerender();
      },
      flag: () => { pflags[q.id] = !pflags[q.id]; rerender(); },
      spr: (v) => { pending[q.id] = v; if (checkBtn) checkBtn.disabled = isBlank(v); },
      enter: check,
      graphExprs: () => q.desmos,
    });
    const on = (sel, fn) => app.querySelector(sel)?.addEventListener('click', fn);
    on('[data-check]', check);
    on('[data-qselect-close]', () => { selectorOpen = false; rerender(); });
    app.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.pick))));
    wireTopicSelect((v) => { st.topic = v; rerender(); });
    const cur = app.querySelector('.qs-tile.current');
    if (cur) { const body = cur.closest('.qs-body'); body.scrollTop = cur.offsetTop - body.clientHeight / 2; }
    on('[data-retry]', () => {
      const l = practiceLog(bankKey);
      delete l[q.id];
      delete pending[q.id];
      crossSet('p:' + q.id).clear();
      store.set('practice:' + bankKey, l);
      Object.assign(ptimer, { base: 0, since: Date.now(), paused: false });
      rerender();
    });
    app.querySelectorAll('[data-sol]').forEach((b) => b.addEventListener('click', () => {
      if (rec) st.sol = !solOpen; else st.peek = solOpen ? null : q.id;
      rerender();
      if (!solOpen) app.querySelector('.solution')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
    }));
    on('[data-hist]', () => { st.hist = !st.hist; rerender(); });
    on('[data-load-how]', () => {
      const h = howTo(q);
      if (!ui.calcOpen) { ui.calcOpen = true; rerender(); }
      loadIntoCalc(h.exprs, h.bounds);
    });
    on('[data-similar]', () => go(similar.i));
    on('[data-prev]', () => go(st.idx - 1));
    on('[data-next]', () => { if (nextTip) store.set('nextTipSeen', true); go(st.idx + 1); });
    on('[data-tip-close]', () => { store.set('nextTipSeen', true); app.querySelector('.next-tip')?.remove(); });
    on('[data-tpause]', () => {
      if (ptimer.paused) { ptimer.paused = false; ptimer.since = Date.now(); }
      else { ptimer.base += Date.now() - ptimer.since; ptimer.paused = true; }
      rerender();
    });
    on('[data-thide]', () => { ptimer.hidden = !ptimer.hidden; store.set('timerHidden', ptimer.hidden); rerender(); });
  }

  // ---------- Practice tests ----------
  let run = null;

  function testsList() {
    const results = store.get('tests', {});
    const card = (t) => {
      const r = results[t.id];
      const tags = t.full ? ['Reading and Writing · 54 q · 64 min', 'Math · 44 q · 70 min'] : t.sections.map((s) => `${s.name} · ${s.questions.length} q · ${s.minutes} min`);
      return `<div class="card test-card">
        <p class="eyebrow" style="margin-bottom:10px">${r ? 'Best score' : 'Not attempted'}</p>
        <div class="best">${r ? r.best : '—'}</div>
        <h3 style="margin-top:14px">${t.name}</h3>
        <p>${t.blurb}</p>
        <div class="meta">${tags.map((x) => `<span class="tag">${x}</span>`).join('')}</div>
        ${r ? `<p class="small">Last attempt: ${r.last} on ${fmtDate(new Date(r.date), true)}</p>` : ''}
        <a class="btn" href="#/tests/${t.id}">${run && run.test.id === t.id && run.phase !== 'results' ? 'Resume Test' : r ? 'Retake Test' : 'Start Test'}</a>
      </div>`;
    };
    app.innerHTML = `
      <section class="page-head" style="padding-bottom:44px"><div class="container">
        <p class="eyebrow">Full simulation</p>
        <h1>Practice Tests</h1>
        <p class="lede" style="margin:0">Timed, sectioned tests that follow the digital SAT format: Reading and Writing first, then Math with Desmos available. Take a full-length test for the real 2-hour experience or a quick test when you only have half an hour. Both are scored on an estimated 400–1600 scale.</p>
      </div></section>
      <section class="section"><div class="container">
        <h2 class="tests-h">Full-length tests</h2>
        <p class="tests-sub">The real thing: 98 questions in four timed modules, 2 hours 14 minutes of testing.</p>
        <div class="grid grid-3">${PRACTICE_TESTS.filter((t) => t.full).map(card).join('')}</div>
        <h2 class="tests-h" style="margin-top:44px">Quick tests</h2>
        <p class="tests-sub">Short on time? 20 questions in under half an hour.</p>
        <div class="grid grid-3">${PRACTICE_TESTS.filter((t) => !t.full).map(card).join('')}</div>
        <div class="card" style="margin-top:28px">
          <h3>How practice tests work</h3>
          <ol class="tips" style="margin-top:14px">
            <li>Each section is timed separately. When time runs out, the section is submitted automatically.</li>
            <li>Use <b>Mark for Review</b> to flag questions, the <b>ABC</b> tool to cross out choices, and the question navigator to jump around.</li>
            <li>You can't return to a section after submitting it, just like on the real test.</li>
            <li>In Math, open the Desmos calculator and drag it wherever you like. The reference sheet is one click away.</li>
            <li>At the end you get an estimated score plus a full review with explanations for every question.</li>
          </ol>
        </div>
      </div></section>`;
  }

  function testRoute(id) {
    const test = PRACTICE_TESTS.find((t) => t.id === id);
    if (!test) { location.hash = '#/tests'; return; }
    if (!run || run.test.id !== id) {
      run = { test, sec: 0, q: 0, answers: {}, flags: {}, phase: 'intro', endTime: 0, hideTimer: false };
    }
    renderRun();
  }

  const section = () => run.test.sections[run.sec];
  const remaining = () => Math.max(0, Math.round((run.endTime - Date.now()) / 1000));

  function startTimer() {
    const id = setInterval(() => {
      if (!run || (run.phase !== 'question' && run.phase !== 'review')) return;
      const left = remaining();
      const el = document.getElementById('timer');
      if (el && !run.hideTimer) { el.textContent = fmtTime(left); el.classList.toggle('low', left <= 60); }
      if (left <= 0) submitSection();
    }, 500);
    cleanup = () => clearInterval(id);
  }

  function beginSection() {
    run.phase = 'question';
    run.q = 0;
    ui.navOpen = false;
    ui.refOpen = false;
    ui.calcOpen = false;
    run.endTime = Date.now() + section().minutes * 60 * 1000;
    if (section().subject === 'math' && calc) calc.setBlank();
    renderRun();
  }

  function submitSection() {
    ui.navOpen = false;
    if (run.sec < run.test.sections.length - 1) run.phase = 'break';
    else finishTest();
    renderRun();
  }

  function finishTest() {
    run.phase = 'results';
    const secScores = []; // one 200–800 score per subject, so a full test's two modules share a score
    for (const s of run.test.sections) {
      let g = secScores.find((x) => x.subject === s.subject);
      if (!g) secScores.push(g = { subject: s.subject, name: s.label || s.name, correct: 0, total: 0 });
      g.correct += s.questions.filter((q) => isCorrect(q, run.answers[q.id])).length;
      g.total += s.questions.length;
    }
    for (const g of secScores) g.score = scaled(g.correct, g.total);
    const total = secScores.reduce((a, s) => a + s.score, 0);
    run.result = { secScores, total };
    const all = store.get('tests', {});
    const prev = all[run.test.id];
    all[run.test.id] = { best: Math.max(total, prev?.best || 0), last: total, date: Date.now() };
    store.set('tests', all);
  }

  function renderRun() {
    if (cleanup) { cleanup(); cleanup = null; }
    const t = run.test;
    if (run.phase === 'intro' || run.phase === 'break' || run.phase === 'results') {
      leaveExamMode();
      jumpTop();
    }
    if (run.phase === 'intro') {
      app.innerHTML = `<div class="interstitial">
        <p class="eyebrow">${t.name}</p>
        <h2>Ready when you are.</h2>
        <p class="lede">${t.sections.map((s, i) => `Section ${i + 1}: <b>${s.name}</b>, ${s.questions.length} questions in ${s.minutes} minutes`).join('<br>')}</p>
        ${t.full ? '<p class="small" style="margin-top:16px">This is a full-length test: about 2 hours 14 minutes of testing. If you leave partway, your place is kept until you close or reload the page.</p>' : ''}
        <p class="small" style="margin-top:16px">The timer starts as soon as you begin. Tip: click <b>Full screen</b> in the top right once you're in.</p>
        <div class="btn-row"><a class="btn btn-ghost" href="#/tests">Back</a><button class="btn" data-begin>Begin Section 1</button></div>
      </div>`;
      app.querySelector('[data-begin]').addEventListener('click', beginSection);
      return;
    }
    if (run.phase === 'break') {
      const next = t.sections[run.sec + 1];
      app.innerHTML = `<div class="interstitial">
        <p class="eyebrow">Section ${run.sec + 1} submitted</p>
        <h2>Take a breath.</h2>
        <p class="lede">${next.subject !== section().subject && t.full ? 'On test day you get a 10-minute break here. ' : ''}Next up is Section ${run.sec + 2}: <b>${next.name}</b>, with ${next.questions.length} questions in ${next.minutes} minutes.${next.subject === 'math' ? ' The Desmos calculator and reference sheet are available for every question.' : ''}</p>
        <div class="btn-row"><button class="btn" data-next-sec>Begin Section ${run.sec + 2}</button></div>
      </div>`;
      app.querySelector('[data-next-sec]').addEventListener('click', () => { run.sec++; beginSection(); });
      return;
    }
    if (run.phase === 'results') { if (isFs()) setFs(false); renderResults(); return; }

    if (remaining() <= 0) { submitSection(); return; }
    if (!document.body.classList.contains('exam-mode')) enterExamMode();
    startTimer();
    const s = section();
    const isMath = s.subject === 'math';
    const q = s.questions[run.q];
    const isLast = run.q === s.questions.length - 1;
    const rerender = () => renderRun();

    const center = `<span class="clock ${run.hideTimer ? 'hidden' : ''} ${remaining() <= 60 ? 'low' : ''}" id="timer">${run.hideTimer ? '––:––' : fmtTime(remaining())}</span>
      <button class="eye-btn" data-hide-timer aria-label="${run.hideTimer ? 'Show timer' : 'Hide timer'}" title="${run.hideTimer ? 'Show timer' : 'Hide timer'}">${run.hideTimer ? ICON.eye : ICON.eyeOff}</button>`;

    const cells = s.questions.map((x, i) => [isBlank(run.answers[x.id]) ? '' : 'answered', run.flags[x.id] ? 'flagged' : '', run.phase === 'question' && i === run.q ? 'current' : ''].join(' '));
    const legend = '<span><i style="background:var(--navy)"></i>Answered</span><span><i style="border:2px dashed var(--navy)"></i>Unanswered</span><span><i style="background:var(--gold);border-radius:50%"></i>Marked for review</span>';
    const nav = navPopoverHtml(`Section ${run.sec + 1}: ${s.name}`, {
      legend, cells,
      extra: '<div class="btn-row" style="margin-top:18px;justify-content:center"><button class="btn btn-ghost btn-sm" data-go-review>Go to Review Page</button></div>',
    });

    let main;
    if (run.phase === 'review') {
      const unanswered = s.questions.filter((x) => isBlank(run.answers[x.id])).length;
      main = `<div class="exam-main"><div class="pane" data-lenis-prevent><div class="review-pane">
        <h2>Check your work</h2>
        <p class="lede" style="margin:0 auto">${unanswered ? `You have <b>${unanswered}</b> unanswered question${unanswered > 1 ? 's' : ''}. There's no penalty for guessing, so answer everything.` : 'Every question has an answer. Click any number to revisit it, or submit when you\'re ready.'}</p>
        <div class="card"><h4 style="margin-bottom:12px;color:var(--navy)">Section ${run.sec + 1}: ${s.name}</h4><div class="legend">${legend}</div>
          <div class="q-grid">${cells.map((c, i) => `<button data-goto="${i}" class="${c}">${i + 1}</button>`).join('')}</div></div>
        <div class="q-actions" style="justify-content:center;margin-top:28px"><button class="text-link" data-back-q>${ICON.arrowL}Back to Questions</button><button class="pill-btn" data-submit>Submit Section ${run.sec + 1}</button></div>
      </div></div></div>`;
    } else {
      const actions = `${run.q === 0 ? '' : `<button class="text-link" data-back>${ICON.arrowL}Back</button>`}
        <button class="pill-btn" data-fwd>${isLast ? 'Review Section' : 'Next'}${ICON.arrowR}</button>
        <span class="q-count">${run.q + 1} of ${s.questions.length}</span>`;
      main = questionMain(q, {
        num: run.q + 1, selected: run.answers[q.id], reveal: false, crossed: crossSet('t:' + q.id), flagged: run.flags[q.id],
        tag: esc(s.name), title: `Question ${run.q + 1}`, actions,
        calcSplit: isMath && ui.calcOpen && ui.calcMode === 'split',
      });
    }

    const scroll = captureScroll();
    app.innerHTML = examHtml({
      isMath,
      noSplit: run.phase === 'review',
      listBtn: 'Question navigator',
      listOpen: ui.navOpen,
      exitHref: '#/tests',
      exitLabel: 'Pause & exit',
      title: `${t.name} · Section ${run.sec + 1}`,
      center,
      tools: toolsHtml(isMath),
      main,
      nav: ui.navOpen && run.phase === 'question' ? nav : '',
    });
    restoreScroll(scroll);

    wireExam({
      rerender,
      list: () => { ui.navOpen = !ui.navOpen; if (run.phase === 'review') { run.phase = 'question'; } rerender(); },
      select: (i) => {
        run.answers[q.id] = run.answers[q.id] === i ? undefined : i;
        crossSet('t:' + q.id).delete(i);
        rerender();
      },
      elim: (i) => {
        const set = crossSet('t:' + q.id);
        if (set.has(i)) set.delete(i); else { set.add(i); if (run.answers[q.id] === i) run.answers[q.id] = undefined; }
        rerender();
      },
      flag: () => { run.flags[q.id] = !run.flags[q.id]; rerender(); },
      spr: (v) => { run.answers[q.id] = v; },
      goto: (i) => { run.q = i; run.phase = 'question'; rerender(); },
    });
    const $ = (sel) => app.querySelector(sel);
    $('[data-hide-timer]').addEventListener('click', () => { run.hideTimer = !run.hideTimer; rerender(); });
    $('[data-back]')?.addEventListener('click', () => { run.q--; ui.navOpen = false; rerender(); });
    $('[data-fwd]')?.addEventListener('click', () => {
      ui.navOpen = false;
      if (isLast) run.phase = 'review'; else run.q++;
      rerender();
    });
    $('[data-back-q]')?.addEventListener('click', () => { run.phase = 'question'; ui.navOpen = false; rerender(); });
    $('[data-go-review]')?.addEventListener('click', () => { run.phase = 'review'; ui.navOpen = false; rerender(); });
    $('[data-submit]')?.addEventListener('click', submitSection);
  }

  function renderResults() {
    const { secScores, total } = run.result;
    const t = run.test;
    app.innerHTML = `
      <section class="score-hero"><div class="container">
        <p class="eyebrow">${t.name} · Estimated score</p>
        <div class="total">${total}</div>
        <p style="color:rgba(253,250,242,.7);margin:6px 0 0">out of 1600</p>
        <div class="sub">${secScores.map((s) => `<div class="stat"><b>${s.score}</b><span>${s.name} · ${s.correct}/${s.total} correct</span></div>`).join('')}</div>
        <div class="btn-row" style="justify-content:center;margin-top:28px">
          <button class="btn btn-cream" data-retake>Retake test</button>
          <a class="btn btn-outline-light" href="#/tests">All practice tests</a>
        </div>
      </div></section>
      <section class="section"><div class="container" style="max-width:960px">
        <p class="small" style="margin:0 0 24px">Scores are estimates scaled linearly from your raw score${t.full ? '' : ' on this shortened test'}. The real SAT uses adaptive modules and equating, so treat this as a progress marker rather than a prediction.</p>
        ${t.sections.map((s, si) => `
          <h2 style="font-size:1.9rem;color:var(--navy);margin:${si ? '40px' : '0'} 0 14px">Section ${si + 1}: ${s.name}</h2>
          <div class="review-list">
            ${s.questions.map((q, i) => {
              const a = run.answers[q.id];
              const st = isBlank(a) ? 'skip' : isCorrect(q, a) ? 'ok' : 'no';
              return `<details class="review-item">
                <summary><span class="mark ${st}">${st === 'ok' ? '✓' : st === 'no' ? '✕' : '–'}</span>
                  <b>Question ${i + 1}</b><span class="small">${domainName(s.subject, q.domain)} · ${q.skill}</span></summary>
                <div class="body">
                  ${q.passage ? `<div class="r-passage">${q.passage}</div>` : ''}
                  <div class="prompt">${q.prompt}</div>
                  ${answersHtml(q, { selected: a, reveal: true })}
                  ${explanationHtml(q, a)}
                </div>
              </details>`;
            }).join('')}
          </div>`).join('')}
      </div></section>`;
    app.querySelector('[data-retake]').addEventListener('click', () => { run = null; testRoute(t.id); });
  }

  // ---------- Router ----------
  // Apple-style scroll motion: content fades/rises in as it enters the viewport and fades back out as it
  // leaves; screenshots drift at their own speed (parallax) and the landing hero copy fades as you scroll past.
  const REVEAL_AUTO = '.section-title, .card, .feature, .step, .cta-band, .world, .player-card, .stat, .daily, .plan-step, .climb .qs-part, .climb .qs-domain h4';
  const motionOK = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window;
  let revealObs = null;
  let drift = [];
  let heroFade = null;
  function revealScan() {
    revealObs?.disconnect();
    drift = [];
    heroFade = null;
    if (!motionOK()) { app.querySelectorAll('.reveal').forEach((el) => el.classList.add('in')); return; }
    revealObs = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle('in', e.isIntersecting));
    }, { rootMargin: '-4% 0px -10% 0px', threshold: 0 });
    app.querySelectorAll(REVEAL_AUTO).forEach((el) => { if (!el.closest('.reveal')) el.classList.add('reveal'); });
    app.querySelectorAll('.reveal').forEach((el) => revealObs.observe(el));
    drift = [...app.querySelectorAll('[data-drift]')];
    heroFade = app.querySelector('[data-hero-fade]');
    onScrollMotion();
  }
  let motionQueued = false;
  function onScrollMotion() {
    if (motionQueued) return;
    motionQueued = true;
    requestAnimationFrame(() => {
      motionQueued = false;
      const vh = innerHeight;
      drift.forEach((el) => {
        const r = el.getBoundingClientRect();
        const off = (r.top + r.height / 2 - vh / 2) / vh; // -1..1 around the viewport center
        el.style.transform = `translate3d(0, ${(off * Number(el.dataset.drift) * 100).toFixed(1)}px, 0)`;
      });
      if (heroFade) {
        const p = Math.min(1, Math.max(0, scrollY / (heroFade.offsetHeight * 0.9)));
        heroFade.style.opacity = String(1 - p);
        heroFade.style.transform = `translate3d(0, ${(p * 60).toFixed(1)}px, 0) scale(${(1 - p * 0.06).toFixed(3)})`;
      }
    });
  }
  addEventListener('scroll', () => { if (drift.length || heroFade) onScrollMotion(); }, { passive: true });
  addEventListener('resize', () => { if (drift.length || heroFade) onScrollMotion(); });

  function router() {
    if (cleanup) { cleanup(); cleanup = null; }
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, qs] = raw.split('?');
    const params = Object.fromEntries(new URLSearchParams(qs || ''));
    const parts = path.split('/').filter(Boolean);
    const navKey = parts[0] === 'setup' ? 'plan' : parts[0];
    document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === navKey));

    const examRoute = (parts.includes('practice') && !!params.q) || (parts[0] === 'tests' && parts[1]);
    if (!examRoute) {
      if (isFs()) setFs(false);
      leaveExamMode();
      jumpTop();
    }

    // Practice banks are built on first use; the landing page shows first and builds them in idle time.
    if (parts.length && parts[0] !== 'about') APEX_GEN.fill();
    if (!parts.length || parts[0] === 'about') {
      welcome();
      (window.requestIdleCallback || ((f) => setTimeout(f, 400)))(() => { // build the banks, then show their exact sizes
        APEX_GEN.fill();
        const english = ENGLISH_PRACTICE.length + GRAMMAR_PRACTICE.length;
        const counts = { english, math: MATH_PRACTICE.length, total: english + VOCAB_PRACTICE.length + MATH_PRACTICE.length };
        document.querySelectorAll('[data-count]').forEach((el) => { el.textContent = fmtN(counts[el.dataset.count]); });
      });
      if (parts[0] === 'about') requestAnimationFrame(() => { // "Coded by Joe" lands on the creator card
        const y = document.getElementById('about').getBoundingClientRect().top + scrollY - 90;
        if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
        window.scrollTo(0, y);
      });
    }
    else if (parts[0] === 'setup') onboarding();
    else if (parts[0] === 'plan') planPage();
    else if (parts[0] === 'home') {
      if (parts[1] === 'about') { location.replace('#/about'); return; }
      dashboard();
    }
    else if (parts[0] === 'pro') { location.replace('#/'); return; } // Apex Pro was retired: everything is free
    else if (parts[0] === 'english' && parts[1] === 'coach') parts[2] ? coachLevel(parts[2]) : coachHome();
    else if (parts[0] === 'english' && (parts[1] === 'vocab' || parts[1] === 'grammar')) {
      if (parts[2] === 'practice') practice(parts[1], params);
      else parts[1] === 'vocab' ? vocabPage() : grammarPage();
    } else if (parts[0] === 'english' || parts[0] === 'math') {
      const tab = parts[1] || 'practice'; // Practice is the subject's front page; Overview is a button inside it
      if (tab === 'practice') practice(parts[0], params);
      else if (tab === 'calculator' && parts[0] === 'math') calculatorPage();
      else overview(parts[0]);
    } else if (parts[0] === 'tests') {
      parts[1] ? testRoute(parts[1]) : testsList();
    } else welcome();
    if (!examRoute) revealScan();
  }

  // ---------- Accounts: optional Google sign-in (Firebase Auth + Firestore) ----------
  // Signed out, progress lives only in memory and every visit starts fresh. Signed in, the whole store is
  // mirrored to users/{uid} in Firestore and restored on the next visit.
  function loadScript(src) {
    return new Promise((res, rej) => { const el = document.createElement('script'); el.src = src; el.onload = res; el.onerror = rej; document.head.appendChild(el); });
  }
  async function initAccounts() {
    renderAccount();
    if (!account.enabled) return;
    try {
      for (const m of ['app', 'auth', 'firestore']) await loadScript(`https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-${m}-compat.js`);
      firebase.initializeApp(window.APEX_FIREBASE_CONFIG);
      // Coming back from Google: restore what was done this visit before leaving, and the page you were on.
      try {
        const stash = JSON.parse(sessionStorage.getItem(STASH_KEY) || 'null');
        sessionStorage.removeItem(STASH_KEY);
        if (stash) { for (const [k, v] of stash.memory) if (!memory.has(k)) memory.set(k, v); if (stash.hash && stash.hash !== location.hash) location.hash = stash.hash; }
      } catch { /* storage unavailable */ }
      firebase.auth().getRedirectResult().catch((e) => { account.note = `Sign-in didn't finish (${e?.code || 'unknown error'}). Please try again.`; renderAccount(); });
      account.db = firebase.firestore();
      firebase.auth().onAuthStateChanged(onAuthChange);
    } catch {
      account.enabled = false;
      account.error = "Sign-in couldn't load. Check your connection and refresh.";
      renderAccount();
    }
  }
  const userDoc = () => account.db.collection('users').doc(account.user.uid);
  // Combine what was saved with anything done this visit before signing in.
  function mergeProgress(saved) {
    for (const [k, raw] of Object.entries(saved || {})) {
      if (!memory.has(k)) { memory.set(k, raw); continue; }
      const a = JSON.parse(raw); const b = JSON.parse(memory.get(k));
      if (k.startsWith('practice:') || k === 'tests') memory.set(k, JSON.stringify({ ...a, ...b }));
      else if (k === 'coach' && (a.xp || 0) > (b.xp || 0)) memory.set(k, raw);
    }
  }
  async function onAuthChange(user) {
    const wasSignedIn = !!account.user;
    account.user = user;
    if (user) {
      account.syncing = true; renderAccount();
      try {
        const snap = await userDoc().get();
        mergeProgress(snap.exists ? snap.data().progress : null);
        await saveNow();
      } catch { account.error = "Couldn't load your saved progress."; }
      account.syncing = false;
      router();
    } else if (wasSignedIn) {
      memory.clear();
      router();
    }
    renderAccount();
  }
  function scheduleSave() {
    clearTimeout(account.saveTimer);
    account.saveTimer = setTimeout(saveNow, 1200);
  }
  async function saveNow() {
    if (!account.user) return;
    try {
      await userDoc().set({ progress: Object.fromEntries(memory), updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
      account.error = '';
    } catch { account.error = "Couldn't save your progress. We'll try again on your next answer."; }
    renderAccount();
  }
  function renderAccount() {
    const el = document.getElementById('account');
    if (!el) return;
    const u = account.user;
    const first = u ? esc((u.displayName || u.email || 'You').split(' ')[0]) : '';
    el.innerHTML = u
      ? `<button class="acct-btn" data-acct-toggle aria-expanded="${account.menu}" aria-haspopup="true">${u.photoURL ? `<img src="${esc(u.photoURL)}" alt="" width="28" height="28" referrerpolicy="no-referrer">` : `<span class="acct-initial">${first[0] || '?'}</span>`}<span>${first}</span></button>`
      : `<button class="acct-btn acct-signin" data-acct-signin>${GOOGLE_G}<span>Sign in</span></button>`;
    if (account.menu || account.note) {
      el.insertAdjacentHTML('beforeend', `<div class="acct-menu" role="dialog" aria-label="Account">
        ${u ? `<p><b>${esc(u.displayName || '')}</b><br><span class="small">${esc(u.email || '')}</span></p>
          <p class="small">${account.syncing ? 'Syncing your progress…' : account.error || 'Your progress saves to your Google account automatically.'}</p>
          <button class="btn btn-sm btn-ghost" data-acct-signout>Sign out</button>`
        : `<p class="small">${esc(account.note)}</p>`}
      </div>`);
    }
    el.querySelector('[data-acct-signin]')?.addEventListener('click', signIn);
    el.querySelector('[data-acct-toggle]')?.addEventListener('click', () => { account.menu = !account.menu; renderAccount(); });
    el.querySelector('[data-acct-signout]')?.addEventListener('click', async () => { account.menu = false; await saveNow(); firebase.auth().signOut(); });
  }
  async function signIn() {
    if (!account.enabled) {
      account.note = account.error || "Google sign-in isn't switched on for this site yet. You can still practice; progress just won't be saved after you leave.";
      renderAccount();
      return;
    }
    const provider = new firebase.auth.GoogleAuthProvider();
    try { await firebase.auth().signInWithPopup(provider); }
    catch (e) {
      if (e?.code === 'auth/popup-closed-by-user' || e?.code === 'auth/cancelled-popup-request') return;
      // Pop-up blocked (very common): go to Google in this tab instead and come straight back.
      if (e?.code === 'auth/popup-blocked' || e?.code === 'auth/operation-not-supported-in-this-environment') {
        try { sessionStorage.setItem(STASH_KEY, JSON.stringify({ hash: location.hash, memory: [...memory] })); } catch { /* storage unavailable */ }
        account.note = 'Taking you to Google to sign in…'; renderAccount();
        try { await firebase.auth().signInWithRedirect(provider); return; } catch { /* fall through */ }
      }
      account.note = `Sign-in didn't finish (${e?.code || 'unknown error'}). Please try again.`; renderAccount();
    }
  }
  document.addEventListener('click', (e) => {
    if ((account.menu || account.note) && e.target.isConnected && !e.target.closest('#account')) { account.menu = false; account.note = ''; renderAccount(); }
  });

  // Site-wide sky: the fixed clouds drift a little as the page scrolls.
  let skyQueued = false;
  addEventListener('scroll', () => {
    if (skyQueued) return;
    skyQueued = true;
    requestAnimationFrame(() => { skyQueued = false; document.documentElement.style.setProperty('--sy', String(Math.round(scrollY))); });
  }, { passive: true });

  window.addEventListener('hashchange', router);
  // A fresh visit always opens on the introduction. Reloading a tab left on the name/setup screen (or on
  // My Plan, which falls back to setup when there is no profile yet) would otherwise greet you with "Hi there!".
  if (/^#\/?(setup|plan)(\/|\?|$)/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + '#/');
  router();
  initAccounts();
})();
