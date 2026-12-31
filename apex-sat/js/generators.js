// Apex SAT question generators.
// Every SAT domain has seeded, deterministic generators, so a question bank is the same on every visit. Answers are
// computed from the same numbers that build the question, never typed in. Practice banks hold only distinct variations
// (see build()); variations are registered from js/variants-*.js.

const APEX_GEN = (() => {
  // ---------- Randomness (seeded, so the banks never change between visits) ----------
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  function mulberry(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function tools(r) {
    const int = (a, b) => a + Math.floor(r() * (b - a + 1));
    const pick = (arr) => arr[Math.floor(r() * arr.length)];
    const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const nonzero = (a, b) => { let v = 0; while (v === 0) v = int(a, b); return v; };
    return { r, int, pick, shuffle, nonzero };
  }

  // ---------- Formatting ----------
  const num = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
  const par = (n) => (n < 0 ? `(${num(n)})` : num(n));
  const NUMFMT = new Intl.NumberFormat('en-US', { maximumFractionDigits: 20 }); // one cached formatter: toLocaleString builds a new one per call
  const grp = (n) => NUMFMT.format(n);
  const money = (n) => `$${grp(n)}`;
  const v = (s) => `<i>${s}</i>`;
  // a·x + b as HTML ("3x − 7") and as Desmos LaTeX ("3x-7").
  function term(c, x, first) {
    const mag = Math.abs(c) === 1 && x ? '' : String(Math.abs(c));
    const body = `${mag}${x ? v(x) : ''}`;
    if (first) return c < 0 ? `−${body}` : body;
    return c < 0 ? ` − ${body}` : ` + ${body}`;
  }
  function poly(...pairs) { // pairs of [coef, varHtml]
    let out = '';
    for (const [c, x] of pairs) { if (c === 0) continue; out += term(c, x, out === ''); }
    return out || '0';
  }
  function lpoly(...pairs) {
    let out = '';
    for (const [c, x] of pairs) {
      if (c === 0) continue;
      const mag = Math.abs(c) === 1 && x ? '' : String(Math.abs(c));
      out += (c < 0 ? '-' : out === '' ? '' : '+') + mag + (x || '');
    }
    return out || '0';
  }
  const sq = (x) => `${v(x)}<sup>2</sup>`;
  const quad = (b, c) => `${sq('x')}${b ? term(b, 'x', false) : ''}${c ? term(c, '', false) : ''}`;
  const lquad = (b, c) => `x^2${b ? (b > 0 ? '+' : '') + lpoly([b, 'x']) : ''}${c ? (c > 0 ? `+${c}` : c) : ''}`;
  const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
  const frac = (n, d) => { const g = gcd(n, d); return `${n / g}/${d / g}`; };

  // Four unique choices with exactly one correct, shuffled. `wrongs` may contain duplicates or the answer.
  function mc(t, correct, wrongs, fill) {
    const seen = new Set([correct]);
    const list = [];
    for (const w of wrongs) if (!seen.has(w) && list.length < 3) { seen.add(w); list.push(w); }
    let k = 1;
    while (list.length < 3 && fill) { const w = fill(k++); if (!seen.has(w)) { seen.add(w); list.push(w); } }
    const choices = t.shuffle([correct, ...list]);
    return { choices, answer: choices.indexOf(correct) };
  }
  const mcNum = (t, ans, wrongs) => mc(t, num(ans), wrongs.map(num), (k) => num(ans + (k % 2 ? k : -k) * (Math.abs(ans) > 20 ? 5 : 1)));
  const spr = (ans) => ({ type: 'spr', answer: ans, answerText: String(ans) });

  // ---------- Shared English material ----------
  const FIELDS = [
    ['marine biologist', ['coral reefs off the coast of Belize', 'kelp forests along the California coast', 'sea turtle nesting sites in Costa Rica', 'deep-sea vents in the Pacific Ocean']],
    ['historian', ['trade records from medieval Venice', 'letters written by Civil War nurses', 'shipping logs from colonial Boston', 'newspapers from 1920s Chicago']],
    ['archaeologist', ['ancient irrigation canals in Peru', 'Bronze Age settlements in Greece', 'pottery fragments from the Indus Valley', 'burial sites along the Nile']],
    ['ecologist', ['wolf populations in Yellowstone', 'wetlands along the Gulf Coast', 'pollinator populations in rural Ohio', 'grassland fires in Kenya']],
    ['geologist', ['volcanic soils in Iceland', 'earthquake faults in central Chile', 'limestone caves in Kentucky', 'sediment layers in the Grand Canyon']],
    ['astronomer', ['distant star clusters', 'the atmospheres of nearby exoplanets', 'meteor showers over the Atacama Desert', 'sunspot cycles over three centuries']],
    ['economist', ['small-business loans in rural India', 'housing prices in Toronto', 'minimum-wage changes in Seattle', 'farmers markets in the Midwest']],
    ['linguist', ['endangered languages in Papua New Guinea', 'regional dialects in Appalachia', 'a sign language that developed in Nicaraguan schools', 'slang among teenagers in London']],
    ['urban planner', ['bike lanes in Copenhagen', 'public parks in Detroit', 'bus routes in Bogotá', 'rooftop gardens in Singapore']],
    ['climatologist', ['glacial meltwater in Greenland', 'monsoon rainfall in Bangladesh', 'summer heat in Phoenix', 'drought cycles in the American Southwest']],
    ['botanist', ['drought-resistant crops in Kenya', 'seed banks in Norway', 'rainforest orchids in Ecuador', 'desert cacti in Arizona']],
    ['sociologist', ['volunteer networks in small towns', 'commuting habits in Los Angeles', 'after-school programs in Atlanta', 'neighborhood libraries in Philadelphia']],
    ['chemist', ['biodegradable plastics', 'mineral deposits in hot springs', 'natural dyes used in West African textiles', 'pigments in Renaissance paintings']],
    ['psychologist', ['the sleep habits of college students', 'memory in older adults', 'decision-making under time pressure', 'how young children learn new words']],
  ];
  const fieldTopic = (t) => { const [role, topics] = t.pick(FIELDS); return { role, topic: t.pick(topics) }; };
  const article = (w) => (/^[aeiou]/i.test(w) ? 'an' : 'a');
  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  const FINDINGS = [
    'the changes had begun decades earlier than expected',
    'local conditions mattered more than broad regional trends',
    'small differences at the start led to large differences later',
    'earlier records had underestimated how much variation existed',
    'the most important factor was one that earlier studies had overlooked',
    'the pattern repeated itself roughly every few years',
    'the effects were strongest where researchers had looked the least',
    'two factors that seemed unrelated were closely connected',
    'conditions were improving faster than most experts had predicted',
    'the evidence supported a more gradual explanation than the popular one',
    'the results varied widely from one case to the next',
    'the long-term effects were larger than the short-term ones',
  ];
  const CONTRASTS = [
    ['the changes happened slowly over many centuries', 'most of the change occurred within just a few decades'],
    ['the effects were limited to a small area', 'the effects extended across a much wider region'],
    ['a single factor was responsible', 'several factors worked together'],
    ['the pattern was random', 'the pattern followed a predictable cycle'],
    ['the trend was steady', 'the trend sped up and slowed down unpredictably'],
    ['the effect was mostly harmful', 'the effect was helpful in several important ways'],
    ['the process had stopped long ago', 'the process was still under way'],
    ['outside forces drove most of the change', 'local factors drove most of the change'],
    ['the early data were reliable', 'the early data contained significant errors'],
    ['the differences between groups were small', 'the differences between groups were surprisingly large'],
  ];
  const CAUSES = [
    ['collected data at more than fifty sites', 'its conclusions rest on an unusually broad sample'],
    ['repeated every measurement three times', 'the results are unlikely to reflect simple measurement errors'],
    ['worked closely with local residents', 'the study includes knowledge that outside researchers often miss'],
    ['tracked the same cases for over a decade', 'the study can show changes that shorter projects could not detect'],
    ['used a new, more sensitive instrument', 'the study detected effects too small for earlier tools to measure'],
    ['shared all of its raw data publicly', 'other researchers have been able to check its conclusions'],
    ['compared its results with records from the 1800s', 'the study can place recent changes in a long historical context'],
  ];
  const CONDITIONS = [
    ['regular monitoring', 'faster recovery after setbacks'],
    ['strong community involvement', 'more stable conditions over time'],
    ['consistent long-term funding', 'fewer sudden declines'],
    ['legal protection', 'steadier growth'],
    ['detailed record keeping', 'earlier detection of problems'],
  ];
  const FIRST = ['Amara', 'Tomás', 'Mei', 'Kwame', 'Ingrid', 'Rafael', 'Priya', 'Jonah', 'Leilani', 'Dmitri', 'Sofia', 'Malik', 'Hana', 'Elias', 'Noor', 'Teodora'];
  const LAST = ['Lindqvist', 'Okonjo', 'Varga', 'Castellano', 'Haddad', 'Nakamura', 'Ferreira', 'Mbeki', 'Ostrowski', 'Quispe', 'Delacroix', 'Abernathy', 'Søndergaard', 'Ibarra', 'Whitlock', 'Rahimi'];
  const TRANS = {
    contrast: ['However', 'In contrast', 'By contrast'],
    result: ['As a result', 'Therefore', 'Consequently', 'For this reason'],
    addition: ['Moreover', 'Furthermore', 'In addition', 'Additionally'],
    example: ['For example', 'For instance'],
  };
  const TRANS_WHY = {
    contrast: 'The second sentence reports something that goes against the first, so the transition must signal <b>contrast</b>.',
    result: 'The second sentence describes a consequence of what the first sentence describes, so the transition must signal <b>cause and effect</b>.',
    addition: 'The second sentence adds another finding of the same kind, so the transition must signal <b>addition</b>.',
    example: 'The second sentence gives a specific case of the general statement in the first, so the transition must introduce an <b>example</b>.',
  };
  const WIC_FRAMES = [
    ['skeptical', ['enthusiastic', 'grateful', 'cheerful'], (f) => `Although many colleagues praised the new model of ${f.topic}, the ${f.role} remained ______, pointing out that it had been tested on only a handful of cases.`, 'The ${role} doubts the model ("pointing out" a weakness), so the word must mean <b>doubtful</b>.'],
    ['corroborated', ['contradicted', 'overlooked', 'postponed'], (f) => `Later studies of ${f.topic} ______ the ${f.role}'s original findings, producing nearly identical results.`, 'Studies that produce "nearly identical results" <b>confirm</b> the original findings.'],
    ['tentative', ['definitive', 'irrelevant', 'celebrated'], (f) => `Because the data on ${f.topic} were incomplete, the ${f.role} described the conclusions as ______ and likely to change as more evidence became available.`, 'Conclusions "likely to change" are <b>not final</b>, which is what "tentative" means.'],
    ['meticulous', ['careless', 'impulsive', 'secretive'], (f) => `The ${f.role} was known for being ______: every measurement related to ${f.topic} was recorded twice and checked against earlier notes.`, 'Recording everything twice and checking it shows someone who is <b>extremely careful</b>.'],
    ['unprecedented', ['routine', 'predictable', 'modest'], (f) => `No earlier study of ${f.topic} had ever gathered so much data; the ${f.role}'s project was truly ______.`, 'If nothing like it had ever been done before, the project was <b>without precedent</b>.'],
    ['refute', ['confirm', 'repeat', 'decorate'], (f) => `The new evidence from ${f.topic} appears to ______ a long-held assumption, showing that the assumption does not match what actually happens.`, 'Evidence that shows an assumption is wrong <b>disproves</b> it.'],
    ['ambiguous', ['decisive', 'fabricated', 'unanimous'], (f) => `The results from the study of ${f.topic} were ______: they could reasonably support either of two competing explanations.`, 'Results that support either of two explanations are <b>open to more than one interpretation</b>.'],
    ['underscore', ['obscure', 'reverse', 'minimize'], (f) => `The sharp differences the ${f.role} observed in ${f.topic} ______ how important local conditions can be, making the point impossible to ignore.`, 'Something that makes a point "impossible to ignore" <b>emphasizes</b> it.'],
    ['diverge', ['merge', 'stall', 'repeat'], (f) => `At first the two teams studying ${f.topic} agreed, but their conclusions began to ______ as each team collected more data.`, '"At first … agreed, but" signals the conclusions <b>moved apart</b>.'],
    ['pragmatic', ['theoretical', 'reckless', 'nostalgic'], (f) => `Rather than waiting for perfect data on ${f.topic}, the ${f.role} took a ______ approach, making practical decisions with the information available.`, '"Making practical decisions" describes a <b>practical</b> approach.'],
    ['comprehensive', ['cursory', 'biased', 'fictional'], (f) => `The ${f.role}'s survey of ${f.topic} was ______, covering every case that had been recorded since the 1950s.`, 'Covering "every case" means the survey was <b>complete</b>.'],
    ['novel', ['familiar', 'borrowed', 'outdated'], (f) => `The ${f.role} proposed a ______ explanation for patterns in ${f.topic}, one that no researcher had suggested before.`, 'An explanation "no researcher had suggested before" is <b>new</b>.'],
    ['negligible', ['dramatic', 'lasting', 'visible'], (f) => `The effect of the new policy on ${f.topic} turned out to be ______; the ${f.role} could barely detect any change at all.`, 'An effect that can "barely" be detected is <b>so small it hardly matters</b>.'],
    ['bolster', ['undermine', 'summarize', 'delay'], (f) => `Additional data on ${f.topic} helped ______ the ${f.role}'s argument, making it far more convincing to critics.`, 'Making an argument "more convincing" <b>strengthens</b> it.'],
    ['concede', ['deny', 'forget', 'celebrate'], (f) => `Although the ${f.role} defended the study of ${f.topic}, the ${f.role} was willing to ______ that the sample was smaller than ideal.`, '"Although … defended" signals the ${role} <b>admits</b> a weakness.'],
    ['inconsistent', ['identical', 'compatible', 'synonymous'], (f) => `The ${f.role} noticed that new measurements of ${f.topic} were ______ with earlier records, so the team rechecked every instrument.`, 'You only recheck every instrument if the numbers <b>do not match</b>.'],
  ];
  const RECOMMEND = ['track changes over longer periods', 'compare results from many more locations', 're-examine older records with newer methods', 'combine field observations with computer models'];
  const CAVEATS = ['the study examined only a few cases', 'more data from other regions are needed', 'the finding may not apply everywhere'];

  // ---------- English: Standard English Conventions ----------
  const VERBS = [['argues', 'argue', 'arguing', 'argued'], ['suggests', 'suggest', 'suggesting', 'suggested'], ['concludes', 'conclude', 'concluding', 'concluded'], ['maintains', 'maintain', 'maintaining', 'maintained'], ['reports', 'report', 'reporting', 'reported'], ['notes', 'note', 'noting', 'noted']];
  const POSS = ['team', 'scientist', 'student', 'museum', 'company', 'author', 'farmer', 'library'];
  const plural = (w) => (w === 'library' ? 'libraries' : w === 'company' ? 'companies' : `${w}s`);
  const conventions = [
    (t) => { // subject–verb agreement
      const f = fieldTopic(t); const pl = t.r() < 0.5; const [sg, p, ing, pp] = t.pick(VERBS); const finding = t.pick(FINDINGS);
      const subj = pl ? `The ${f.role}s` : `The ${f.role}`;
      const c = mc(t, pl ? p : sg, [pl ? sg : p, ing, `having ${pp}`]);
      return { skill: 'Form, Structure & Sense', difficulty: t.r() < 0.5 ? 'Easy' : 'Medium', passage: `${subj} who studied ${f.topic} ______ that ${finding}.`, prompt: 'Which choice completes the text so that it conforms to the conventions of Standard English?', ...c,
        explanation: `The subject is "${subj.toLowerCase()}," which is <b>${pl ? 'plural' : 'singular'}</b>; "${f.topic}" is part of the clause "who studied …" and doesn't affect the verb. A ${pl ? 'plural' : 'singular'} subject needs the ${pl ? 'plural' : 'singular'} verb <b>${pl ? p : sg}</b>. The -ing and "having" forms leave the sentence without a main verb.` };
    },
    (t) => { // sentence boundaries
      const f = fieldTopic(t); const n = t.int(3, 15); const finding = t.pick(FINDINGS);
      const rightPool = [['; the', 'a semicolon'], ['. The', 'a period'], [', and the', 'a comma plus "and"']];
      const [right, how] = t.pick(rightPool);
      const c = mc(t, `years${right}`, t.shuffle([`years, the`, `years the`, `years and, the`]));
      return { skill: 'Boundaries', difficulty: 'Medium', passage: `The ${f.role} studied ${f.topic} for ${n} ______ results showed that ${finding}.`, prompt: 'Which choice completes the text so that it conforms to the conventions of Standard English?', ...c,
        explanation: `Both "The ${f.role} studied ${f.topic} for ${n} years" and "the results showed …" are complete sentences. Two independent clauses must be joined by ${how} (or another correct boundary). A comma alone creates a <b>comma splice</b>, no punctuation creates a <b>run-on</b>, and "and," puts the comma in the wrong place.` };
    },
    (t) => { // apostrophes
      const w = t.pick(POSS); const many = t.r() < 0.5; const n = t.int(2, 9);
      const lead = many ? `The ${['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n - 2]} ${plural(w)} each wrote a report. The` : `Only one ${w} wrote a report. The`;
      const right = many ? `${plural(w)}'` : `${w}'s`;
      const pw = plural(w);
      const c = mc(t, right, [many ? `${w}'s` : `${pw}'`, pw, many ? `${pw}'s` : `${w}s's`]);
      return { skill: 'Form, Structure & Sense', difficulty: many ? 'Medium' : 'Easy', passage: `${lead} ______ conclusions were reviewed by an outside panel.`, prompt: 'Which choice completes the text so that it conforms to the conventions of Standard English?', ...c,
        explanation: `The conclusions belong to ${many ? `<b>several</b> ${pw}, so use the plural possessive: add an apostrophe after the s — <b>${right}</b>` : `<b>one</b> ${w}, so use the singular possessive: <b>${right}</b>`}. "${pw}" with no apostrophe is a plain plural and shows no ownership.` };
    },
    (t) => { // verb tense
      const f = fieldTopic(t);
      const [marker, right, why] = t.pick([
        [`In ${t.int(1960, 2005)}`, 'studied', 'a specific past date, so the action is finished: use the simple past'],
        [`Since ${t.int(2001, 2016)}`, 'has studied', '"since," which marks an action that began in the past and continues now: use the present perfect'],
        ['Next year', 'will study', 'a future time, so use the future tense'],
      ]);
      const c = mc(t, right, ['studied', 'has studied', 'will study', 'had studied'].filter((x) => x !== right));
      return { skill: 'Form, Structure & Sense', difficulty: 'Easy', passage: `${marker}, the ${f.role} ______ ${f.topic} as part of a long-term research project.`, prompt: 'Which choice completes the text so that it conforms to the conventions of Standard English?', ...c,
        explanation: `The sentence opens with ${why} — <b>${right}</b>. "Had studied" needs a second, later past event to refer to, and the sentence has none.` };
    },
    (t) => { // dangling modifiers
      const f = fieldTopic(t); const finding = t.pick(FINDINGS); const n = t.int(3, 12);
      const right = `the ${f.role} concluded that ${finding}.`;
      const c = mc(t, right, [`the conclusion was that ${finding}.`, `it was concluded by the ${f.role} that ${finding}.`, `${finding.replace(/^the /, 'the fact that the ')} was the ${f.role}'s conclusion.`]);
      return { skill: 'Form, Structure & Sense', difficulty: 'Hard', passage: `Having studied ${f.topic} for ${n} years, ______`, prompt: 'Which choice completes the text so that it conforms to the conventions of Standard English?', ...c,
        explanation: `The opening phrase "Having studied … for ${n} years" describes a person, so the word right after the comma must name who did the studying: <b>the ${f.role}</b>. The other choices make "the conclusion," "it," or a fact the thing that studied — a <b>dangling modifier</b>.` };
    },
    (t) => { // pronoun–antecedent agreement
      const [org, plOrg] = t.pick([['the museum', 'the museums'], ['the city council', 'the city councils'], ['the research institute', 'the research institutes'], ['the company', 'the companies'], ['the library', 'the libraries'], ['the school board', 'the school boards']]);
      const pl = t.r() < 0.5; const yr = t.int(2008, 2024);
      const c = mc(t, pl ? 'their' : 'its', pl ? ['its', "it's", "they're"] : ['their', "it's", "they're"]);
      return { skill: 'Form, Structure & Sense', difficulty: 'Medium', passage: `In ${yr}, ${pl ? plOrg : org} released ______ annual reports a month earlier than usual.`.replace('reports', pl ? 'reports' : 'report'), prompt: 'Which choice completes the text so that it conforms to the conventions of Standard English?', ...c,
        explanation: `The pronoun refers to "${pl ? plOrg : org}," which is <b>${pl ? 'plural' : 'singular'}</b>, so use <b>${pl ? 'their' : 'its'}</b>. "It's" means "it is" and "they're" means "they are"; neither shows possession.` };
    },
  ];

  // ---------- English: Expression of Ideas ----------
  const expression = [
    (t) => { // transitions
      const f = fieldTopic(t); const rel = t.pick(['contrast', 'result', 'addition', 'example']);
      let s1; let s2;
      if (rel === 'contrast') { const [x, nx] = t.pick(CONTRASTS); s1 = `Earlier studies of ${f.topic} had suggested that ${x}.`; s2 = `the ${f.role} found that ${nx}.`; }
      if (rel === 'result') { const [cause, effect] = t.pick(CAUSES); s1 = `The ${f.role}'s team, which studied ${f.topic}, ${cause}.`; s2 = `${effect}.`; }
      if (rel === 'addition') { const [a, b] = t.shuffle(FINDINGS); s1 = `The ${f.role}'s study of ${f.topic} found that ${a}.`; s2 = `it showed that ${b}.`; }
      if (rel === 'example') { s1 = `Research on ${f.topic} has produced some surprising results.`; s2 = `one ${f.role} found that ${t.pick(FINDINGS)}.`; }
      const right = t.pick(TRANS[rel]);
      const others = Object.keys(TRANS).filter((k) => k !== rel).map((k) => t.pick(TRANS[k]));
      const c = mc(t, right, others);
      return { skill: 'Transitions', difficulty: rel === 'addition' || rel === 'example' ? 'Easy' : 'Medium', passage: `${s1} ______, ${s2}`, prompt: 'Which choice completes the text with the most logical transition?', ...c,
        explanation: `${TRANS_WHY[rel]} <b>${right}</b> does that. The other choices signal a different relationship between the sentences.` };
    },
    (t) => { // rhetorical synthesis
      const f = fieldTopic(t); const first = t.pick(FIRST); const last = t.pick(LAST); const n = t.int(3, 14); const yr = t.int(2009, 2024); const finding = t.pick(FINDINGS);
      const options = {
        finding: [`emphasize the study's main finding`, `${last}'s study of ${f.topic} found that ${finding}.`],
        length: ['emphasize how long the study lasted', `${last}'s study of ${f.topic} lasted ${n} years, an unusually long time for such a project.`],
        year: ['indicate when the study was published', `${last}'s study of ${f.topic} was published in ${yr}.`],
        intro: [`introduce ${first} ${last} to an audience unfamiliar with ${last}'s work`, `${first} ${last}, ${article(f.role)} ${f.role}, has spent years studying ${f.topic}.`],
      };
      const key = t.pick(Object.keys(options));
      const c = mc(t, options[key][1], Object.keys(options).filter((k) => k !== key).map((k) => options[k][1]));
      return { skill: 'Rhetorical Synthesis', difficulty: key === 'intro' ? 'Medium' : 'Easy',
        passage: `<p>While researching a topic, a student has taken the following notes:</p><ul><li>${first} ${last} is ${article(f.role)} ${f.role}.</li><li>${last} studied ${f.topic}.</li><li>The study lasted ${n} years.</li><li>It was published in ${yr}.</li><li>${last} found that ${finding}.</li></ul>`,
        prompt: `The student wants to ${options[key][0]}. Which choice most effectively uses relevant information from the notes to accomplish this goal?`, ...c,
        explanation: `Match the goal, not the most detailed sentence. The goal is to <b>${options[key][0]}</b>, and only the correct choice does that. Each other choice is accurate but focuses on a different note.` };
    },
  ];

  // ---------- English: Craft & Structure ----------
  const craft = [
    (t) => { // words in context
      const f = fieldTopic(t); const [right, wrongs, frame, why] = t.pick(WIC_FRAMES);
      const c = mc(t, right, wrongs);
      return { skill: 'Words in Context', vk: right, difficulty: t.pick(['Easy', 'Medium', 'Medium', 'Hard']), passage: frame(f), prompt: 'Which choice completes the text with the most logical and precise word or phrase?', ...c,
        explanation: `${why.replace('${role}', f.role)} <b>${cap(right)}</b> fits. Predict your own word from the clue before looking at the choices.` };
    },
    (t) => { // text structure & purpose
      const f = fieldTopic(t); const [x, nx] = t.pick(CONTRASTS); const rec = t.pick(RECOMMEND);
      const passage = `Earlier studies of ${f.topic} suggested that ${x}. However, a recent study by ${article(f.role)} ${f.role} found that ${nx}. The ${f.role} argues that future research should ${rec}.`;
      const ask = t.pick(['purpose', 'second', 'third']);
      let right; let wrongs; let prompt; let why;
      if (ask === 'purpose') {
        prompt = 'Which choice best states the main purpose of the text?';
        right = `To present a finding that challenges an earlier view of ${f.topic}`;
        wrongs = [`To explain why earlier studies of ${f.topic} were widely accepted`, `To describe the methods used in early studies of ${f.topic}`, `To argue that ${f.topic} no longer needs to be studied`];
        why = 'The text sets up an earlier view, then uses "However" to introduce a finding that goes against it.';
      } else if (ask === 'second') {
        prompt = 'Which choice best describes the function of the second sentence in the overall structure of the text?';
        right = 'It presents a finding that contradicts the view described in the first sentence.';
        wrongs = ['It provides an example that supports the first sentence.', 'It summarizes the recommendation made in the third sentence.', 'It describes the methods used by earlier researchers.'];
        why = '"However" signals that the second sentence pushes back on the first.';
      } else {
        prompt = 'Which choice best describes the function of the third sentence in the overall structure of the text?';
        right = 'It offers a suggestion based on the finding described in the second sentence.';
        wrongs = ['It restates the earlier view described in the first sentence.', 'It questions the accuracy of the recent study.', 'It introduces an example that contradicts the second sentence.'];
        why = 'After reporting the new finding, the text ends with what the researcher thinks should happen next.';
      }
      const c = mc(t, right, wrongs);
      return { skill: 'Text Structure & Purpose', difficulty: ask === 'purpose' ? 'Easy' : 'Medium', passage, prompt, ...c, explanation: `${why} That matches <b>the correct choice</b>; the others describe things the text never does.` };
    },
    (t) => { // cross-text connections
      const f = fieldTopic(t); const [x, nx] = t.pick(CONTRASTS); const cav = t.pick(CAVEATS);
      const passage = `<p><b>Text 1</b><br>Many researchers have long held that, in ${f.topic}, ${x}. This view has shaped decades of research and policy.</p><p><b>Text 2</b><br>${cap(article(f.role))} ${f.role} who recently studied ${f.topic} found that ${nx}. The ${f.role} cautions, however, that ${cav}.</p>`;
      const right = 'They would likely say the view is not supported by recent evidence, while noting that more research is needed.';
      const c = mc(t, right, ['They would fully agree with the view and recommend no further study.', 'They would say the view is correct but has been explained poorly.', `They would argue that ${f.topic} cannot be studied scientifically.`]);
      return { skill: 'Cross-Text Connections', difficulty: 'Hard', passage, prompt: 'Based on the texts, how would the author of Text 2 most likely respond to the view described in Text 1?', ...c,
        explanation: `Text 2 reports a finding (${nx}) that conflicts with Text 1's view (${x}), but it also adds a caution: ${cav}. The correct choice captures <b>both</b> the disagreement and the caution.` };
    },
  ];

  // ---------- English: Information & Ideas ----------
  const SITE_SETS = [['North Ridge', 'Clear Lake', 'Pine Hollow', 'Stone Creek'], ['Site A', 'Site B', 'Site C', 'Site D'], ['Harbor', 'Valley', 'Mesa', 'Delta'], ['Elm Street', 'Bay Road', 'Mill Lane', 'Oak Avenue']];
  const MEASURES = ['Survey count', 'Index score', 'Number of observations', 'Average reading'];
  const info = [
    (t) => { // quantitative evidence
      const f = fieldTopic(t); const sites = t.pick(SITE_SETS); const measure = t.pick(MEASURES); const y1 = t.int(2008, 2016); const y2 = y1 + t.int(4, 9);
      let rows; let star;
      for (;;) {
        rows = sites.map((s) => { const a = t.int(20, 90); return { s, a, b: a + t.int(-15, 40) }; });
        const inc = rows.map((x) => x.b - x.a); const max = Math.max(...inc);
        star = inc.indexOf(max);
        const highestStart = rows.reduce((m, x, i) => (x.a > rows[m].a ? i : m), 0);
        if (inc.filter((d) => d === max).length === 1 && highestStart !== star && max > 0) break;
      }
      const S = rows[star]; const others = rows.filter((_, i) => i !== star);
      const table = `<table class="data-table"><caption>${measure} at four locations</caption><thead><tr><th>Location</th><th>${y1}</th><th>${y2}</th></tr></thead><tbody>${rows.map((x) => `<tr><td>${x.s}</td><td>${x.a}</td><td>${x.b}</td></tr>`).join('')}</tbody></table>`;
      const right = `At ${S.s}, the value rose from ${S.a} to ${S.b}, a larger increase than at any other location.`;
      const o = t.shuffle(others);
      const c = mc(t, right, [`In ${y1}, ${rows.reduce((m, x) => (x.a > m.a ? x : m)).s} had the highest value of any location.`, `At ${o[0].s}, the value was ${o[0].b} in ${y2}.`, `The value at ${o[1].s} ${o[1].b > o[1].a ? 'rose' : 'changed'} from ${o[1].a} to ${o[1].b}.`]);
      return { skill: 'Command of Evidence (Quantitative)', difficulty: 'Medium', passage: `${table}<p>${cap(article(f.role))} ${f.role} studying ${f.topic} recorded the values shown in the table and claims that ${S.s} showed the greatest increase between ${y1} and ${y2}.</p>`, prompt: 'Which choice most effectively uses data from the table to support the claim?', ...c,
        explanation: `Compute each change from ${y1} to ${y2}: ${rows.map((x) => `${x.s} ${x.b - x.a >= 0 ? '+' : '−'}${Math.abs(x.b - x.a)}`).join(', ')}. ${S.s} has the largest increase (+${S.b - S.a}), and only the correct choice <b>compares</b> it with the other locations. The rest are accurate details that don't address "greatest increase."` };
    },
    (t) => { // central ideas
      const f = fieldTopic(t); const [x, nx] = t.pick(CONTRASTS); const [cause] = t.pick(CAUSES);
      const passage = `For years, studies of ${f.topic} suggested that ${x}. But ${article(f.role)} ${f.role} whose team ${cause} reached a different conclusion: ${nx}.`;
      const c = mc(t, `Recent research suggests that, contrary to earlier studies, ${nx}.`, [`Earlier studies correctly showed that ${x}.`, `Researchers disagree about which methods should be used to study ${f.topic}.`, `The ${f.role} plans to stop studying ${f.topic} after the current project.`]);
      return { skill: 'Central Ideas & Details', difficulty: 'Easy', passage, prompt: 'Which choice best states the main idea of the text?', ...c,
        explanation: `The text's turn comes at "But": a newer study finds that ${nx}, overturning the older view. The main idea is that <b>new research contradicts the earlier view</b>. The other choices repeat the old view, invent a debate about methods, or add a detail the text never mentions.` };
    },
    (t) => { // inferences
      const f = fieldTopic(t); const [cond, res] = t.pick(CONDITIONS);
      const passage = `${cap(article(f.role))} ${f.role} studying ${f.topic} compared cases with and without ${cond}. Every case with ${cond} showed ${res}, while the cases without it did not. If this pattern holds more generally, it follows that ______`;
      const c = mc(t, `adding ${cond} to other, similar cases would likely lead to ${res}.`, [`cases without ${cond} would show ${res} more often than other cases.`, `${cond} is the only factor that has ever affected ${f.topic}.`, `the pattern applied only before the ${f.role} began the study.`]);
      return { skill: 'Inferences', difficulty: 'Hard', passage, prompt: 'Which choice most logically completes the text?', ...c,
        explanation: `The study links ${cond} with ${res}. If the pattern holds, <b>giving other cases ${cond} should produce ${res}</b>. One choice reverses the finding, one overstates it ("the only factor"), and one contradicts "holds more generally."` };
    },
    (t) => { // textual evidence
      const f = fieldTopic(t); const [cond, res] = t.pick(CONDITIONS);
      const passage = `${cap(article(f.role))} ${f.role} hypothesizes that, in ${f.topic}, ${cond} leads to ${res}.`;
      const c = mc(t, `Cases that gained ${cond} later showed ${res}, while comparable cases without it did not.`, [`${res.replace(/^./, (m) => m.toUpperCase())} occurred just as often in cases with and without ${cond}.`, `Researchers disagree about the best way to measure ${cond}.`, `${cap(cond)} is more common today than it was fifty years ago.`]);
      return { skill: 'Command of Evidence (Textual)', difficulty: 'Medium', passage, prompt: "Which finding, if true, would most directly support the hypothesis?", ...c,
        explanation: `To support "${cond} leads to ${res}," you need evidence that <b>adding ${cond} is followed by ${res}</b>, compared with cases that lack it. One choice would weaken the hypothesis; the other two don't connect ${cond} to ${res} at all.` };
    },
  ];

  // ---------- Math: Algebra ----------
  const CONTEXTS = [
    { what: 'A gym membership', fee: 'a one-time sign-up fee', rate: 'per month', unit: 'months', x: 'm', F: [20, 80], R: [15, 45] },
    { what: 'A phone plan', fee: 'a one-time activation fee', rate: 'per month', unit: 'months', x: 'm', F: [25, 60], R: [20, 70] },
    { what: 'A taxi ride', fee: 'a base fare', rate: 'per mile', unit: 'miles', x: 'd', F: [3, 9], R: [2, 4] },
    { what: 'Renting a moving truck', fee: 'a flat fee', rate: 'per mile', unit: 'miles', x: 'd', F: [30, 90], R: [1, 3] },
    { what: 'A tutoring program', fee: 'a registration fee', rate: 'per session', unit: 'sessions', x: 's', F: [40, 100], R: [25, 60] },
    { what: 'A parking garage', fee: 'an entry fee', rate: 'per hour', unit: 'hours', x: 'h', F: [4, 12], R: [2, 6] },
    { what: 'Renting skis', fee: 'a deposit', rate: 'per day', unit: 'days', x: 'd', F: [20, 60], R: [15, 40] },
    { what: 'A pottery class', fee: 'a materials fee', rate: 'per class', unit: 'classes', x: 'k', F: [15, 45], R: [18, 35] },
  ];
  const ITEMS = [['notebooks', 'a shipping fee'], ['museum tickets', 'a booking fee'], ['paint sets', 'a shipping fee'], ['bus passes', 'a card fee'], ['plant seedlings', 'a delivery fee'], ['concert posters', 'a service fee']];
  const algebra = [
    (t) => { // linear equations in one variable
      const a = t.int(2, 9); const x = t.nonzero(-6, 12); const b = t.nonzero(-15, 15); const c = a * x + b;
      const desmos = [`${lpoly([a, 'x'], [b, ''])}=${c}`];
      if (t.r() < 0.5) {
        const m = mcNum(t, x, [c - b, -x, x + 1, x - 1]);
        return { skill: 'Linear equations in one variable', difficulty: 'Easy', prompt: `If ${poly([a, 'x'], [b, ''])} = ${num(c)}, what is the value of ${v('x')}?`, ...m, desmos,
          explanation: `${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)} on both sides: ${a}${v('x')} = ${num(c - b)}. Divide by ${a}: ${v('x')} = <b>${num(x)}</b>.<br><b>Desmos:</b> type the equation and Desmos draws the vertical line ${v('x')} = ${num(x)}.` };
      }
      const k = t.int(2, 3); const m0 = t.nonzero(-9, 9); const ans = k * a * x + m0;
      const m = mcNum(t, ans, [x, k * a * x, k * a * x - m0, c - b + m0]);
      return { skill: 'Linear equations in one variable', difficulty: 'Medium', prompt: `If ${poly([a, 'x'], [b, ''])} = ${num(c)}, what is the value of ${poly([k * a, 'x'], [m0, ''])}?`, ...m, desmos,
        explanation: `${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)}: ${a}${v('x')} = ${num(c - b)}. Then ${k * a}${v('x')} = ${k}(${a}${v('x')}) = ${num(k * (c - b))}, so ${poly([k * a, 'x'], [m0, ''])} = ${num(k * (c - b))} ${m0 < 0 ? '−' : '+'} ${Math.abs(m0)} = <b>${num(ans)}</b>. Watch the trap: ${v('x')} = ${num(x)} is not what was asked.` };
    },
    (t) => { // linear functions
      const mm = t.nonzero(-6, 7); const b = t.int(-12, 12); const k = t.nonzero(-6, 8);
      const ask = t.int(0, 2);
      if (ask === 0) {
        return { skill: 'Linear functions', difficulty: 'Easy', prompt: `The function ${v('f')} is defined by ${v('f')}(${v('x')}) = ${poly([mm, 'x'], [b, ''])}. What is the value of ${v('f')}(${num(k)})?`, ...spr(mm * k + b), desmos: [`f(x)=${lpoly([mm, 'x'], [b, ''])}`, `f(${k})`],
          explanation: `Substitute ${num(k)} for ${v('x')}: ${num(mm)}(${num(k)}) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = <b>${num(mm * k + b)}</b>.<br><b>Desmos:</b> define ${v('f')}(${v('x')}), then type f(${k}) on the next line.` };
      }
      if (ask === 1) {
        const val = mm * k + b;
        return { skill: 'Linear functions', difficulty: 'Medium', prompt: `The function ${v('f')} is defined by ${v('f')}(${v('x')}) = ${poly([mm, 'x'], [b, ''])}. For what value of ${v('x')} does ${v('f')}(${v('x')}) = ${num(val)}?`, ...spr(k), desmos: [`y=${lpoly([mm, 'x'], [b, ''])}`, `y=${val}`],
          explanation: `Set ${poly([mm, 'x'], [b, ''])} = ${num(val)}, so ${num(mm)}${v('x')} = ${num(val - b)} and ${v('x')} = <b>${num(k)}</b>.<br><b>Desmos:</b> graph both sides and click the intersection.` };
      }
      const x1 = t.int(-5, 5); const d = t.int(1, 5); const y1 = t.int(-8, 8);
      return { skill: 'Linear functions', difficulty: 'Easy', prompt: `A line in the ${v('xy')}-plane passes through the points (${num(x1)}, ${num(y1)}) and (${num(x1 + d)}, ${num(y1 + mm * d)}). What is the slope of the line?`, ...spr(mm), desmos: [`(${x1},${y1})`, `(${x1 + d},${y1 + mm * d})`],
        explanation: `Slope = change in ${v('y')} ÷ change in ${v('x')} = (${num(y1 + mm * d)} − ${par(y1)}) ÷ (${num(x1 + d)} − ${par(x1)}) = ${num(mm * d)} ÷ ${d} = <b>${num(mm)}</b>.` };
    },
    (t) => { // linear equations in two variables (models)
      const c = t.pick(CONTEXTS); const F = t.int(...c.F); const R = t.int(...c.R); const ask = t.int(0, 2);
      const intro = `${c.what} costs ${money(F)} for ${c.fee} plus ${money(R)} ${c.rate}.`;
      if (ask === 0) {
        const x = v(c.x);
        const m = mc(t, `${v('C')} = ${R}${x} + ${F}`, [`${v('C')} = ${F}${x} + ${R}`, `${v('C')} = ${F + R}${x}`, `${v('C')} = ${R}(${x} + ${F})`]);
        return { skill: 'Linear equations in two variables', difficulty: 'Easy', prompt: `${intro} Which equation gives the total cost ${v('C')}, in dollars, for ${x} ${c.unit}?`, ...m,
          explanation: `The amount that repeats (${money(R)} ${c.rate}) multiplies ${x}; the one-time amount (${money(F)}) is the constant. So <b>${v('C')} = ${R}${x} + ${F}</b>.` };
      }
      const n = t.int(3, 14); const T = F + R * n;
      if (ask === 1) {
        return { skill: 'Linear equations in two variables', difficulty: 'Easy', prompt: `${intro} What is the total cost, in dollars, for ${n} ${c.unit}?`, ...spr(T), desmos: [`C=${R}x+${F}`, `x=${n}`],
          explanation: `${money(F)} + ${money(R)} × ${n} = ${money(F)} + ${money(R * n)} = <b>${money(T)}</b>.` };
      }
      return { skill: 'Linear equations in two variables', difficulty: 'Medium', prompt: `${intro} If the total cost was ${money(T)}, for how many ${c.unit} was the customer charged?`, ...spr(n), desmos: [`y=${R}x+${F}`, `y=${T}`],
        explanation: `Solve ${R}${v('x')} + ${F} = ${T}: ${R}${v('x')} = ${T - F}, so ${v('x')} = <b>${n}</b>.<br><b>Desmos:</b> graph ${v('y')} = ${R}${v('x')} + ${F} and ${v('y')} = ${T}; the intersection's ${v('x')}-value is the answer.` };
    },
    (t) => { // systems of linear equations
      const x = t.int(-6, 9); const y = t.int(-6, 9);
      let a1; let b1; let a2; let b2;
      do { a1 = t.nonzero(-5, 5); b1 = t.nonzero(-5, 5); a2 = t.nonzero(-5, 5); b2 = t.nonzero(-5, 5); } while (a1 * b2 - a2 * b1 === 0);
      const c1 = a1 * x + b1 * y; const c2 = a2 * x + b2 * y;
      const [what, val, diff] = t.pick([[v('x'), x, 'Medium'], [v('y'), y, 'Medium'], [`${v('x')} + ${v('y')}`, x + y, 'Medium'], [`${v('x')}${v('y')}`, x * y, 'Hard']]);
      return { skill: 'Systems of linear equations', difficulty: diff, prompt: `<span class="math-block">${poly([a1, 'x'], [b1, 'y'])} = ${num(c1)}<br>${poly([a2, 'x'], [b2, 'y'])} = ${num(c2)}</span>If (${v('x')}, ${v('y')}) is the solution to the system of equations above, what is the value of ${what}?`, ...spr(val),
        desmos: [`${lpoly([a1, 'x'], [b1, 'y'])}=${c1}`, `${lpoly([a2, 'x'], [b2, 'y'])}=${c2}`],
        explanation: `Solve by elimination or substitution to get ${v('x')} = ${num(x)} and ${v('y')} = ${num(y)}, so ${what} = <b>${num(val)}</b>.<br><b>Desmos:</b> type both equations and click where the lines cross: (${num(x)}, ${num(y)}).` };
    },
    (t) => { // linear inequalities
      if (t.r() < 0.5) {
        const [item, fee] = t.pick(ITEMS); const p = t.int(3, 18); const f = t.int(4, 15); const B = t.int(f + 3 * p, f + 20 * p);
        const ans = Math.floor((B - f) / p);
        return { skill: 'Linear inequalities', difficulty: 'Medium', prompt: `A student has ${money(B)} to spend on ${item} that cost ${money(p)} each, plus ${fee} of ${money(f)} for the whole order. What is the greatest number of ${item} the student can buy?`, ...spr(ans), desmos: [`${p}x+${f}\\le ${B}`],
          explanation: `Write ${p}${v('n')} + ${f} ≤ ${B}, so ${p}${v('n')} ≤ ${B - f} and ${v('n')} ≤ ${((B - f) / p).toFixed(2).replace(/\.00$/, '')}. The number must be a whole number, so the greatest is <b>${ans}</b>.` };
      }
      const a = t.int(2, 7); const b = t.int(-10, 10); const c = t.int(-10, 30);
      const th = Math.floor((c - b) / a); // a·x + b > c ⇔ x > (c − b)/a
      const right = th + t.int(1, 3);
      const m = mcNum(t, right, [th, th - 1, th - 2]);
      return { skill: 'Linear inequalities', difficulty: 'Easy', prompt: `Which of the following values of ${v('x')} satisfies the inequality ${poly([a, 'x'], [b, ''])} > ${num(c)}?`, ...m, desmos: [`${lpoly([a, 'x'], [b, ''])}>${c}`],
        explanation: `Solve: ${a}${v('x')} > ${num(c - b)}, so ${v('x')} > ${((c - b) / a).toFixed(2).replace(/\.?0+$/, '')}. Only <b>${num(right)}</b> is greater than that.` };
    },
  ];


  // ---------- Regression questions (table → Desmos regression) ----------
  const dk = (x) => `<code class="dk">${x}</code>`;
  const dtable = (xs, ys) => ({ type: 'table', columns: [{ latex: 'x_1', values: xs.map(String) }, { latex: 'y_1', values: ys.map(String) }] });
  const htmlTable = (xl, yl, xs, ys) => `<table class="data-table"><thead><tr><th>${xl}</th>${xs.map((x) => `<td>${x}</td>`).join('')}</tr></thead><tbody><tr><th>${yl}</th>${ys.map((y) => `<td>${y}</td>`).join('')}</tr></tbody></table>`;
  const fmtDec = (n) => String(Math.round(n * 1000) / 1000);
  const TABLE_STEP = (n) => `Click <b>+</b> → <b>table</b> in Desmos (or press <b>Load this into Desmos</b>). Type the ${n} inputs into the <i>x</i>₁ column and the outputs into the <i>y</i>₁ column.`;
  const LIN_DATA = [['Hours of practice, <i>x</i>', 'Free throws made, <i>y</i>'], ['Weeks, <i>x</i>', 'Savings ($), <i>y</i>'], ['Minutes, <i>x</i>', 'Water in tank (gallons), <i>y</i>'], ['Tickets sold, <i>x</i>', 'Profit ($), <i>y</i>'], ['Day, <i>x</i>', 'Plant height (cm), <i>y</i>'], ['Temperature (°F), <i>x</i>', 'Drinks sold, <i>y</i>']];
  const EXP_DATA = [['Hour, <i>x</i>', 'Bacteria, <i>y</i>'], ['Year, <i>x</i>', 'App users (thousands), <i>y</i>'], ['Week, <i>x</i>', 'Followers, <i>y</i>'], ['Day, <i>x</i>', 'Algae (grams), <i>y</i>']];
  function linearRegression(t) {
    const m = t.pick([2, 3, 4, 5, 6, -2, -3, -4, 1.5, 2.5, 0.5]); const b = t.int(-10, 40); const step = m % 1 ? 2 : t.int(1, 3); const x0 = t.int(0, 3);
    const xs = Array.from({ length: t.int(4, 5) }, (_, k) => x0 + k * step); const ys = xs.map((x) => m * x + b);
    const [xl, yl] = t.pick(LIN_DATA);
    const table = htmlTable(xl, yl, xs, ys);
    const reg = 'y_1\\sim mx_1+b';
    const base = [TABLE_STEP(xs.length), `On a new line type ${dk('y1~mx1+b')}. The <b>~</b> (Shift + \`) tells Desmos to find the best-fit line instead of graphing an equation.`];
    const ask = t.int(0, 2);
    if (ask === 0) {
      const eq = (mm, bb) => `${v('y')} = ${poly([mm, 'x'], [bb, ''])}`;
      const c = mc(t, eq(m, b), [eq(b === 0 ? m + 1 : b, m), eq(m, -b === b ? b + 3 : -b), eq(m + 1, b)]);
      return { skill: 'Two-variable data', difficulty: 'Medium', regression: true, prompt: `${table}Which equation best models the relationship between ${v('x')} and ${v('y')} shown in the table?`, ...c,
        explanation: `Each time ${v('x')} goes up by ${step}, ${v('y')} changes by ${num(m * step)}, so the slope is ${num(m * step)} ÷ ${step} = ${num(m)}. Then ${v('b')} = ${num(ys[0])} − ${par(m)}(${num(xs[0])}) = ${num(b)}. So <b>${eq(m, b)}</b>.`,
        desmos: [dtable(xs, ys), reg], how: { steps: [...base, `Desmos shows the results: <b>m = ${fmtDec(m)}</b> and <b>b = ${fmtDec(b)}</b>, with <i>r</i>² = 1 (a perfect fit). Plug them in: ${v('y')} = ${poly([m, 'x'], [b, ''])}.`], exprs: [dtable(xs, ys), reg, 'm', 'b'], check: [2, m] } };
    }
    if (ask === 1) {
      const X = xs[xs.length - 1] + step * t.int(2, 6); const Y = m * X + b;
      return { skill: 'Two-variable data', difficulty: 'Medium', regression: true, prompt: `${table}The table shows a linear relationship. Based on a linear model of the data, what is the value of ${v('y')} when ${v('x')} = ${X}?`, ...spr(Y),
        explanation: `Find the line: slope = ${num(m * step)} ÷ ${step} = ${num(m)}, and ${v('y')}-intercept ${v('b')} = ${num(b)}, so ${v('y')} = ${poly([m, 'x'], [b, ''])}. At ${v('x')} = ${X}: ${num(m)}(${X}) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = <b>${num(Y)}</b>.`,
        desmos: [dtable(xs, ys), reg], how: { steps: [...base, `Desmos saves the results as <i>m</i> and <i>b</i>. On the next line type ${dk(`m*${X}+b`)} and Desmos shows <b>${num(Y)}</b>.`], exprs: [dtable(xs, ys), reg, `m\\cdot${X}+b`], check: [2, Y] } };
    }
    return { skill: 'Two-variable data', difficulty: 'Easy', regression: true, prompt: `${table}The data in the table can be modeled by a line. What is the slope of the line?`, ...spr(m),
      explanation: `Slope = change in ${v('y')} ÷ change in ${v('x')} = (${num(ys[1])} − ${par(ys[0])}) ÷ (${num(xs[1])} − ${par(xs[0])}) = ${num(m * step)} ÷ ${step} = <b>${num(m)}</b>.`,
      desmos: [dtable(xs, ys), reg], how: { steps: [...base, `Read the slope under the regression: <b>m = ${fmtDec(m)}</b>.`], exprs: [dtable(xs, ys), reg, 'm'], check: [2, m] } };
  }
  function exponentialRegression(t) {
    const a = t.pick([2, 3, 4, 5, 10, 20, 25, 50, 100]); const g = t.pick([2, 3, 4]); const n = t.int(4, 5);
    const xs = Array.from({ length: n }, (_, k) => k); const ys = xs.map((x) => a * g ** x);
    const [xl, yl] = t.pick(EXP_DATA);
    const table = htmlTable(xl, yl, xs, ys);
    const reg = 'y_1\\sim ab^{x_1}';
    const base = [TABLE_STEP(n), `The outputs multiply by the same number each time, so use an <b>exponential</b> regression: type ${dk('y1~ab^x1')}.`];
    const fn = (A, B) => `${v('y')} = ${A}(${B})<sup>${v('x')}</sup>`;
    if (t.r() < 0.5) {
      const c = mc(t, fn(a, g), [fn(g, a), `${v('y')} = ${a} + ${g}${v('x')}`, `${v('y')} = ${a}${v('x')}<sup>${g}</sup>`]);
      return { skill: 'Nonlinear functions', difficulty: 'Medium', regression: true, prompt: `${table}Which equation best models the data in the table?`, ...c,
        explanation: `Each output is ${g} times the one before (${ys[0]} → ${ys[1]} → ${ys[2]}), so the model is exponential with growth factor ${g}. The starting value at ${v('x')} = 0 is ${a}. So <b>${fn(a, g)}</b>.`,
        desmos: [dtable(xs, ys), reg], how: { steps: [...base, `Desmos shows <b>a = ${a}</b> (the starting value) and <b>b = ${g}</b> (the growth factor). So ${fn(a, g)}.`], exprs: [dtable(xs, ys), reg, 'b'], check: [2, g] } };
    }
    const X = n + t.int(0, 2); const Y = a * g ** X;
    return { skill: 'Nonlinear functions', difficulty: 'Hard', regression: true, prompt: `${table}The relationship in the table is exponential. Based on an exponential model of the data, what is the value of ${v('y')} when ${v('x')} = ${X}?`, ...spr(Y),
      explanation: `The values multiply by ${g} each step and start at ${a}, so ${fn(a, g)}. At ${v('x')} = ${X}: ${a}(${g})<sup>${X}</sup> = ${a} × ${grp(g ** X)} = <b>${grp(Y)}</b>.`,
      desmos: [dtable(xs, ys), reg], how: { steps: [...base, `Desmos saves <i>a</i> and <i>b</i>. Type ${dk(`a*b^${X}`)} on a new line and Desmos shows <b>${grp(Y)}</b>.`], exprs: [dtable(xs, ys), reg, `a\\cdot b^{${X}}`], check: [2, Y] } };
  }

  // ---------- Math: Advanced Math ----------
  const advanced = [
    exponentialRegression,
    (t) => { // quadratics: sum / product / positive root
      let r1; let r2; do { r1 = t.int(-9, 9); r2 = t.int(-9, 9); } while (r1 === r2 || r1 === 0 || r2 === 0);
      const s = r1 + r2; const p = r1 * r2;
      const html = `${quad(-s, p)} = 0`;
      const desmos = [`y=${lquad(-s, p)}`];
      const ask = t.int(0, 2);
      if (ask === 0) return { skill: 'Nonlinear equations & systems', difficulty: 'Medium', prompt: `What is the sum of the solutions to the equation ${html}?`, ...spr(s), desmos,
        explanation: `Factor: (${v('x')} ${r1 < 0 ? '+' : '−'} ${Math.abs(r1)})(${v('x')} ${r2 < 0 ? '+' : '−'} ${Math.abs(r2)}) = 0, so the solutions are ${num(r1)} and ${num(r2)}. Their sum is <b>${num(s)}</b>.<br><b>Desmos:</b> graph the left side as ${v('y')} = … and click the two ${v('x')}-intercepts.` };
      if (ask === 1) return { skill: 'Nonlinear equations & systems', difficulty: 'Medium', prompt: `What is the product of the solutions to the equation ${html}?`, ...spr(p), desmos,
        explanation: `The solutions are ${num(r1)} and ${num(r2)}, so the product is <b>${num(p)}</b>. Shortcut: for ${sq('x')} + ${v('b')}${v('x')} + ${v('c')} = 0, the product of the solutions is ${v('c')}.` };
      const big = Math.max(r1, r2);
      return { skill: 'Nonlinear equations & systems', difficulty: 'Easy', prompt: `What is the greater of the two solutions to the equation ${html}?`, ...spr(big), desmos,
        explanation: `Factor to get solutions ${num(r1)} and ${num(r2)}. The greater one is <b>${num(big)}</b>.<br><b>Desmos:</b> graph ${v('y')} = (left side) and read the ${v('x')}-intercepts.` };
    },
    (t) => { // line–parabola system
      let r1; let r2; do { r1 = t.int(-6, 6); r2 = t.int(-6, 6); } while (r1 === r2);
      const c = t.int(-8, 8); const m = r1 + r2; const nn = c - r1 * r2; // x² + c = mx + nn ⇔ x² − mx + r1·r2 = 0
      return { skill: 'Nonlinear equations & systems', difficulty: 'Hard', prompt: `<span class="math-block">${v('y')} = ${quad(0, c)}<br>${v('y')} = ${poly([m, 'x'], [nn, ''])}</span>The graphs of the equations above intersect at two points, (${v('x')}<sub>1</sub>, ${v('y')}<sub>1</sub>) and (${v('x')}<sub>2</sub>, ${v('y')}<sub>2</sub>). What is the value of ${v('x')}<sub>1</sub> + ${v('x')}<sub>2</sub>?`,
        ...spr(m), desmos: [`y=${lquad(0, c)}`, `y=${lpoly([m, 'x'], [nn, ''])}`],
        explanation: `Set them equal: ${quad(0, c)} = ${poly([m, 'x'], [nn, ''])}, so ${quad(-m, c - nn)} = 0, which factors with solutions ${num(r1)} and ${num(r2)}. Their sum is <b>${num(m)}</b>.<br><b>Desmos:</b> graph both and click the two intersection points.` };
    },
    (t) => { // radical equation
      const b = t.int(2, 9); const a = t.int(-10, 15); const x = b * b - a;
      return { skill: 'Nonlinear equations & systems', difficulty: 'Medium', prompt: `What value of ${v('x')} satisfies the equation √(${poly([1, 'x'], [a, ''])}) = ${b}?`, ...spr(x), desmos: [`\\sqrt{x${a === 0 ? '' : a > 0 ? `+${a}` : a}}=${b}`],
        explanation: `Square both sides: ${poly([1, 'x'], [a, ''])} = ${b * b}, so ${v('x')} = <b>${num(x)}</b>. Check: √(${num(x)} ${a < 0 ? '−' : '+'} ${Math.abs(a)}) = √${b * b} = ${b} ✓.` };
    },
    (t) => { // function evaluation / vertex form
      if (t.r() < 0.5) {
        const a = t.nonzero(-4, 4); const b = t.int(-8, 8); const c = t.int(-10, 10); const k = t.nonzero(-4, 4); const val = a * k * k + b * k + c;
        const f = `${a === 1 ? '' : a === -1 ? '−' : num(a)}${sq('x')}${b ? term(b, 'x', false) : ''}${c ? term(c, '', false) : ''}`;
        return { skill: 'Nonlinear functions', difficulty: 'Easy', prompt: `The function ${v('f')} is defined by ${v('f')}(${v('x')}) = ${f}. What is the value of ${v('f')}(${num(k)})?`, ...spr(val),
          desmos: [`f(x)=${a === 1 ? '' : a === -1 ? '-' : a}x^2${b ? (b > 0 ? `+${b}x` : `${b}x`) : ''}${c ? (c > 0 ? `+${c}` : c) : ''}`, `f(${k})`],
          explanation: `Substitute carefully: ${num(a)}(${num(k)})<sup>2</sup> ${b < 0 ? '−' : '+'} ${Math.abs(b)}(${num(k)}) ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${num(a * k * k)} ${b * k < 0 ? '−' : '+'} ${Math.abs(b * k)} ${c < 0 ? '−' : '+'} ${Math.abs(c)} = <b>${num(val)}</b>. Square the input before multiplying by ${num(a)}.` };
      }
      const a = t.pick([1, 2, 3, -1, -2, -3]); const h = t.nonzero(-7, 7); const k = t.int(-12, 12);
      const kind = a > 0 ? 'minimum' : 'maximum';
      return { skill: 'Nonlinear functions', difficulty: 'Medium', prompt: `The function ${v('f')} is defined by ${v('f')}(${v('x')}) = ${a === 1 ? '' : a === -1 ? '−' : num(a)}(${v('x')} ${h > 0 ? '−' : '+'} ${Math.abs(h)})<sup>2</sup>${k ? term(k, '', false) : ''}. What is the ${kind} value of ${v('f')}(${v('x')})?`, ...spr(k),
        desmos: [`f(x)=${a === 1 ? '' : a === -1 ? '-' : a}(x${h > 0 ? `-${h}` : `+${-h}`})^2${k ? (k > 0 ? `+${k}` : k) : ''}`],
        explanation: `In vertex form ${v('a')}(${v('x')} − ${v('h')})<sup>2</sup> + ${v('k')}, the vertex is (${v('h')}, ${v('k')}) = (${num(h)}, ${num(k)}). Since ${v('a')} ${a > 0 ? '> 0, the parabola opens up' : '< 0, the parabola opens down'}, so the ${kind} value is <b>${num(k)}</b>.<br><b>Desmos:</b> graph it and click the vertex.` };
    },
    (t) => { // exponential models
      if (t.r() < 0.5) {
        const N = t.pick([50, 80, 100, 120, 150, 200, 250, 300, 400, 500]); const d = t.int(2, 8); const n = t.int(2, 5);
        const thing = t.pick(['A bacteria population', 'The number of users of an app', 'A colony of yeast cells', 'The number of views of a video']);
        return { skill: 'Nonlinear functions', difficulty: 'Medium', prompt: `${thing} is ${N} at time ${v('t')} = 0 and doubles every ${d} hours. What will it be after ${n * d} hours?`, ...spr(N * 2 ** n), desmos: [`P(t)=${N}\\cdot2^{t/${d}}`, `P(${n * d})`],
          explanation: `${n * d} hours is ${n} doubling periods, so the amount is ${N} × 2<sup>${n}</sup> = ${N} × ${2 ** n} = <b>${grp(N * 2 ** n)}</b>.` };
      }
      const A = t.pick([800, 1200, 1500, 2000, 2500, 5000, 12000, 20000]); const r = t.pick([2, 3, 4, 5, 6, 8, 10, 12, 15]); const up = t.r() < 0.5;
      const g = up ? (1 + r / 100).toFixed(2) : (1 - r / 100).toFixed(2); const bad = up ? (1 - r / 100).toFixed(2) : (1 + r / 100).toFixed(2);
      const what = up ? `The value of an investment is ${money(A)} and increases by ${r}% each year.` : `A car is worth ${money(A)} and its value decreases by ${r}% each year.`;
      const m = mc(t, `${v('V')} = ${grp(A)}(${g})<sup>${v('t')}</sup>`, [`${v('V')} = ${grp(A)}(${bad})<sup>${v('t')}</sup>`, `${v('V')} = ${grp(A)}(0.${String(r).padStart(2, '0')})<sup>${v('t')}</sup>`, `${v('V')} = ${grp(A)} ${up ? '+' : '−'} ${r}${v('t')}`]);
      return { skill: 'Nonlinear functions', difficulty: 'Medium', prompt: `${what} Which equation gives the value ${v('V')}, in dollars, after ${v('t')} years?`, ...m,
        explanation: `A constant percent change each year is exponential: multiply by 1 ${up ? '+' : '−'} ${r / 100} = <b>${g}</b> every year, so ${v('V')} = ${grp(A)}(${g})<sup>${v('t')}</sup>. Multiplying by 0.${String(r).padStart(2, '0')} would keep only ${r}% each year, and the linear choice adds a fixed amount instead of a percent.` };
    },
    (t) => { // equivalent expressions
      const a = t.int(1, 6); const b = t.nonzero(-9, 9); const c = t.int(1, 6); const d = t.nonzero(-9, 9);
      const q = a * d + b * c;
      const f1 = `(${poly([a, 'x'], [b, ''])})`; const f2 = `(${poly([c, 'x'], [d, ''])})`;
      if (t.r() < 0.5) {
        return { skill: 'Equivalent expressions', difficulty: 'Medium', prompt: `The expression ${f1}${f2} is equivalent to ${v('a')}${sq('x')} + ${v('b')}${v('x')} + ${v('c')}, where ${v('a')}, ${v('b')}, and ${v('c')} are constants. What is the value of ${v('b')}?`, ...spr(q),
          explanation: `Multiply out (FOIL). The ${v('x')} terms come from the outer and inner products: ${par(a)}·${par(d)} + ${par(b)}·${par(c)} = ${num(a * d)} ${b * c < 0 ? '−' : '+'} ${Math.abs(b * c)} = <b>${num(q)}</b>.` };
      }
      const A = a * a; const B = 2 * a * b; const C = b * b;
      const m = mc(t, `${A === 1 ? '' : A}${sq('x')}${term(B, 'x', false)} + ${C}`, [`${A === 1 ? '' : A}${sq('x')} + ${C}`, `${A === 1 ? '' : A}${sq('x')}${term(a * b, 'x', false)} + ${C}`, `${a === 1 ? '' : a}${sq('x')}${term(B, 'x', false)} + ${C}`]);
      return { skill: 'Equivalent expressions', difficulty: 'Easy', prompt: `Which expression is equivalent to ${f1}<sup>2</sup>?`, ...m,
        explanation: `${f1}<sup>2</sup> = ${f1}${f1}. Using (${v('p')} + ${v('q')})<sup>2</sup> = ${v('p')}<sup>2</sup> + 2${v('p')}${v('q')} + ${v('q')}<sup>2</sup>: ${A === 1 ? '' : A}${sq('x')} + 2(${a === 1 ? '' : a}${v('x')})(${num(b)}) + ${C} = <b>${A === 1 ? '' : A}${sq('x')}${term(B, 'x', false)} + ${C}</b>. Don't forget the middle term.` };
    },
  ];

  // ---------- Math: Problem-Solving & Data Analysis ----------
  const GROUPS = [['10th graders', '11th graders'], ['morning shoppers', 'evening shoppers'], ['first-year members', 'returning members'], ['city residents', 'rural residents']];
  const PREFS = [['robotics club', 'debate club'], ['the bus', 'a bike'], ['online classes', 'in-person classes'], ['the new design', 'the old design']];
  const psda = [
    linearRegression,
    (t) => { // percentages
      const kind = t.int(0, 2);
      if (kind === 0) {
        const p = t.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 75, 80]); const N = t.int(2, 40) * 20; const ans = (p * N) / 100;
        return { skill: 'Percentages', difficulty: 'Easy', how: DS.calc([`${p / 100}\\cdot${N}`], ans), prompt: `What is ${p}% of ${N}?`, ...mcNum(t, ans, [N - ans, ans * 10, ans / 2]),
          explanation: `${p}% = ${p / 100}, and ${p / 100} × ${N} = <b>${ans}</b>.` };
      }
      if (kind === 1) {
        const P = t.int(4, 60) * 10; const r = t.pick([10, 15, 20, 25, 30, 40, 50]); const up = t.r() < 0.5; const ans = up ? P + (P * r) / 100 : P - (P * r) / 100;
        const item = t.pick(['jacket', 'bicycle', 'concert ticket', 'pair of headphones', 'textbook', 'tent']);
        return { skill: 'Percentages', difficulty: 'Easy', how: DS.calc([`${P}(1${up ? '+' : '-'}${r / 100})`], ans), prompt: `The price of a ${item} was ${money(P)}. The price was then ${up ? 'increased' : 'decreased'} by ${r}%. What is the new price, in dollars?`, ...spr(ans),
          explanation: `${up ? 'Increasing' : 'Decreasing'} by ${r}% means multiplying by ${up ? 1 + r / 100 : 1 - r / 100}: ${P} × ${up ? 1 + r / 100 : 1 - r / 100} = <b>${ans}</b>.` };
      }
      const a = t.int(2, 20) * 20; const r = t.pick([5, 10, 15, 20, 25, 30, 40, 50, 75]); const b = a + (a * r) / 100;
      return { skill: 'Percentages', difficulty: 'Medium', how: DS.calc([`\\frac{${b}-${a}}{${a}}\\cdot100`], r, 'Change ÷ original, times 100:'), prompt: `The number of members in a club grew from ${a} to ${b}. By what percent did the number of members increase?`, ...spr(r),
        explanation: `Percent change = (new − old) ÷ old × 100 = (${b} − ${a}) ÷ ${a} × 100 = ${b - a} ÷ ${a} × 100 = <b>${r}</b>%. Always divide by the <b>original</b> amount.` };
    },
    (t) => { // ratios, rates & proportions
      if (t.r() < 0.5) {
        const s = t.int(2, 8); const a = t.int(1, 5); const k = t.int(2, 6); const T = s * k;
        if (a === s) return null;
        const ing = t.pick(['cups of flour', 'cups of rice', 'tablespoons of honey', 'ounces of cheese', 'cups of broth']);
        return { skill: 'Ratios, rates & proportions', difficulty: 'Easy', how: DS.solve(`\\frac{${a}}{${s}}`, `\\frac{c}{${T}}`, a * k, { p: 'c' }), prompt: `A recipe uses ${a} ${ing} to make ${s} servings. At this rate, how many ${ing} are needed to make ${T} servings?`, ...spr(a * k),
          explanation: `${T} servings is ${k} times ${s} servings, so use ${k} × ${a} = <b>${a * k}</b> ${ing}. (Or set up ${a}/${s} = ${v('x')}/${T}.)` };
      }
      const sp = t.int(20, 70); const h = t.int(2, 6); const h2 = t.int(2, 9);
      if (h2 === h) return null;
      const mode = t.pick(['A car', 'A train', 'A cyclist', 'A delivery van']);
      return { skill: 'Ratios, rates & proportions', difficulty: 'Medium', how: DS.calc([`\\frac{${sp * h}}{${h}}\\cdot${h2}`], sp * h2, 'Speed (miles ÷ hours), times the new time:'), prompt: `${mode} travels ${sp * h} miles in ${h} hours at a constant speed. At this speed, how many miles will it travel in ${h2} hours?`, ...spr(sp * h2),
        explanation: `Speed = ${sp * h} ÷ ${h} = ${sp} miles per hour. In ${h2} hours: ${sp} × ${h2} = <b>${sp * h2}</b> miles.` };
    },
    (t) => { // one-variable data
      const kind = t.int(0, 2);
      if (kind === 0) {
        const mean = t.int(10, 60); let vals; do { vals = Array.from({ length: 4 }, () => mean + t.int(-12, 12)); } while (Math.abs(5 * mean - vals.reduce((s, x) => s + x, 0) - mean) > 12);
        const last = 5 * mean - vals.reduce((s, x) => s + x, 0); const list = t.shuffle([...vals, last]);
        return { skill: 'One-variable data', difficulty: 'Easy', how: DS.calc([`\\operatorname{mean}([${list.join(',')}])`], mean), prompt: `What is the mean of the data set ${list.join(', ')}?`, ...mcNum(t, mean, [[...list].sort((a, b) => a - b)[2], mean + 2, Math.max(...list) - Math.min(...list)]),
          explanation: `Add the values: ${list.join(' + ')} = ${5 * mean}. Divide by 5: <b>${mean}</b>.` };
      }
      if (kind === 1) {
        const mean = t.int(70, 92); const vals = Array.from({ length: 4 }, () => mean + t.int(-9, 9)); const missing = 5 * mean - vals.reduce((s, x) => s + x, 0);
        if (missing < 40 || missing > 100) return null;
        return { skill: 'One-variable data', difficulty: 'Medium', how: DS.solve(`\\frac{${vals.join('+')}+s}{5}`, `${mean}`, missing, { p: 's' }), prompt: `A student's scores on four quizzes are ${vals.join(', ')}. What score does the student need on a fifth quiz so that the mean of all five scores is ${mean}?`, ...spr(missing),
          explanation: `A mean of ${mean} over 5 quizzes needs a total of 5 × ${mean} = ${5 * mean}. The first four add to ${vals.reduce((s, x) => s + x, 0)}, so the fifth must be ${5 * mean} − ${vals.reduce((s, x) => s + x, 0)} = <b>${missing}</b>.` };
      }
      const vals = Array.from({ length: 7 }, () => t.int(1, 40)); const sorted = [...vals].sort((a, b) => a - b); const med = sorted[3];
      return { skill: 'One-variable data', difficulty: 'Easy', how: DS.calc([`\\operatorname{median}([${vals.join(',')}])`], med), prompt: `What is the median of the data set ${vals.join(', ')}?`, ...mcNum(t, med, [vals[3], Math.round(vals.reduce((s, x) => s + x, 0) / 7), sorted[2]]),
        explanation: `Put the values in order: ${sorted.join(', ')}. With 7 values, the median is the 4th: <b>${med}</b>. Don't take the middle of the unsorted list.` };
    },
    (t) => { // probability from a two-way table
      const [g1, g2] = t.pick(GROUPS); const [p1, p2] = t.pick(PREFS);
      const a = t.int(8, 60); const b = t.int(8, 60); const c = t.int(8, 60); const d = t.int(8, 60);
      const row = a + b; const col = a + c; const all = a + b + c + d;
      const table = `<table class="data-table"><thead><tr><th></th><th>Prefer ${p1}</th><th>Prefer ${p2}</th><th>Total</th></tr></thead><tbody><tr><td>${cap(g1)}</td><td>${a}</td><td>${b}</td><td>${row}</td></tr><tr><td>${cap(g2)}</td><td>${c}</td><td>${d}</td><td>${c + d}</td></tr><tr><td>Total</td><td>${col}</td><td>${b + d}</td><td>${all}</td></tr></tbody></table>`;
      const m = mc(t, frac(a, row), [frac(a, col), frac(a, all), frac(row, all)]);
      return { skill: 'Probability', difficulty: 'Medium', prompt: `${table}The table shows the results of a survey. If one of the ${g1} surveyed is chosen at random, what is the probability that this person prefers ${p1}?`, ...m,
        explanation: `"One of the ${g1}" limits you to that row: ${row} people. Of them, ${a} prefer ${p1}, so the probability is ${a}/${row} = <b>${frac(a, row)}</b>. Dividing by ${col} or ${all} uses the wrong group.` };
    },
    (t) => { // two-variable data: line of best fit
      const m = t.pick([0.5, 1.5, 2, 2.5, 3, 4, 1.2, 0.8]); const b = t.int(2, 40); const x = t.int(2, 20) * (m % 1 ? 10 : 1);
      const ans = Math.round((m * x + b) * 100) / 100;
      if (!Number.isInteger(ans)) return null;
      const [xs, ys] = t.pick([['hours studied', 'test score'], ['temperature, in °F', 'number of drinks sold'], ['minutes of practice', 'free throws made'], ['age of a tree, in years', 'height, in feet']]);
      return { skill: 'Two-variable data', difficulty: 'Easy', prompt: `A scatterplot compares ${xs} (${v('x')}) with ${ys} (${v('y')}). The line of best fit is ${v('y')} = ${m}${v('x')} + ${b}. Based on the line, what is the predicted ${ys.replace(/, in .*/, '')} when ${v('x')} = ${x}?`, ...spr(ans), desmos: [`y=${m}x+${b}`, `x=${x}`],
        explanation: `Substitute ${v('x')} = ${x}: ${m}(${x}) + ${b} = ${m * x} + ${b} = <b>${ans}</b>.` };
    },
  ];

  // ---------- Math: Geometry & Trigonometry ----------
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
  const pi = (k) => `${k === 1 ? '' : k}π`;
  const geometry = [
    (t) => { // triangle angles / angles on a line
      if (t.r() < 0.5) {
        const A = t.int(25, 95); const B = t.int(20, 150 - A);
        return { skill: 'Lines, angles & triangles', difficulty: 'Easy', how: DS.calc([`180-${A}-${B}`], 180 - A - B), prompt: `In triangle ${v('ABC')}, the measure of angle ${v('A')} is ${A}° and the measure of angle ${v('B')} is ${B}°. What is the measure, in degrees, of angle ${v('C')}?`, ...spr(180 - A - B),
          explanation: `The angles of a triangle add to 180°: 180 − ${A} − ${B} = <b>${180 - A - B}</b>.` };
      }
      const k = t.int(2, 6); const x = t.int(8, 30); const c = t.int(-10, 20); const other = 180 - (k * x + c);
      if (other <= 10 || other >= 170) return null;
      return { skill: 'Lines, angles & triangles', difficulty: 'Medium', how: DS.solve(`${other}+${k}a${SL(c)}`, '180', x), prompt: `Two angles form a straight line. One angle measures ${other}° and the other measures (${poly([k, 'x'], [c, ''])})°. What is the value of ${v('x')}?`, ...spr(x),
        explanation: `Angles that form a straight line add to 180°: ${other} + ${poly([k, 'x'], [c, ''])} = 180, so ${k}${v('x')} = ${180 - other - c} and ${v('x')} = <b>${x}</b>.` };
    },
    (t) => { // right triangles & trigonometry
      const [a, b, c] = t.pick(TRIPLES); const k = t.int(1, 4);
      const kind = t.int(0, 2);
      if (kind === 0) return { skill: 'Right triangles & trigonometry', difficulty: 'Easy', prompt: `A right triangle has legs of length ${a * k} and ${b * k}. What is the length of the hypotenuse?`, ...spr(c * k),
        explanation: `Pythagorean theorem: √(${a * k}<sup>2</sup> + ${b * k}<sup>2</sup>) = √(${(a * k) ** 2 + (b * k) ** 2}) = <b>${c * k}</b>. (This is a ${a}-${b}-${c} triangle scaled by ${k}.)` };
      if (kind === 1) return { skill: 'Right triangles & trigonometry', difficulty: 'Medium', prompt: `The hypotenuse of a right triangle has length ${c * k}, and one leg has length ${a * k}. What is the length of the other leg?`, ...spr(b * k),
        explanation: `√(${c * k}<sup>2</sup> − ${a * k}<sup>2</sup>) = √(${(c * k) ** 2 - (a * k) ** 2}) = <b>${b * k}</b>.` };
      const fn = t.pick(['sin', 'cos', 'tan']);
      const right = fn === 'sin' ? frac(a, c) : fn === 'cos' ? frac(b, c) : frac(a, b);
      const m = mc(t, right, [frac(a, c), frac(b, c), frac(a, b), frac(b, a)]);
      return { skill: 'Right triangles & trigonometry', difficulty: 'Medium', prompt: `In right triangle ${v('PQR')}, angle ${v('R')} is the right angle, ${v('QR')} = ${a * k}, ${v('PR')} = ${b * k}, and ${v('PQ')} = ${c * k}. What is ${fn}(${v('P')})?`, ...m,
        explanation: `From angle ${v('P')}: the opposite side is ${v('QR')} = ${a * k}, the adjacent side is ${v('PR')} = ${b * k}, and the hypotenuse is ${c * k}. SOH-CAH-TOA gives ${fn}(${v('P')}) = ${fn === 'sin' ? `${a * k}/${c * k}` : fn === 'cos' ? `${b * k}/${c * k}` : `${a * k}/${b * k}`} = <b>${right}</b>.` };
    },
    (t) => { // area & volume
      const kind = t.int(0, 2);
      if (kind === 0) {
        const w = t.int(2, 20); const l = t.int(w + 1, 30); const P = 2 * (w + l);
        return { skill: 'Area & volume', difficulty: 'Medium', how: DS.solve(`2(${w}+l)`, `${P}`, l, { p: 'l', then: `${w}l`, thenVal: w * l }), prompt: `A rectangle has a perimeter of ${P} and a width of ${w}. What is the area of the rectangle?`, ...spr(w * l),
          explanation: `2(${w} + ${v('l')}) = ${P}, so ${w} + ${v('l')} = ${P / 2} and ${v('l')} = ${l}. Area = ${w} × ${l} = <b>${w * l}</b>.` };
      }
      if (kind === 1) {
        const r = t.int(2, 9); const h = t.int(2, 15); const V = r * r * h;
        const m = mc(t, pi(V), [pi(2 * r * h), pi(r * h), pi(r * r * h * 2)]);
        return { skill: 'Area & volume', difficulty: 'Easy', prompt: `A right circular cylinder has a radius of ${r} and a height of ${h}. What is the volume of the cylinder?`, ...m,
          explanation: `${v('V')} = π${v('r')}<sup>2</sup>${v('h')} = π(${r}<sup>2</sup>)(${h}) = <b>${pi(V)}</b>. (The formula is on the reference sheet.)` };
      }
      const s = t.int(2, 12);
      return { skill: 'Area & volume', difficulty: 'Easy', how: DS.solve('6s^2', `${6 * s * s}`, s, { p: 's', then: 's^3', thenVal: s ** 3 }), prompt: `A cube has a surface area of ${6 * s * s} square units. What is the volume of the cube, in cubic units?`, ...spr(s ** 3),
        explanation: `A cube has 6 equal faces, so each face has area ${6 * s * s} ÷ 6 = ${s * s} and each edge is ${s}. Volume = ${s}<sup>3</sup> = <b>${s ** 3}</b>.` };
    },
    (t) => { // circles
      const kind = t.int(0, 2);
      if (kind === 0) {
        const r = t.int(2, 15);
        const m = mc(t, pi(r * r), [pi(2 * r), pi(r), pi(4 * r * r)]);
        return { skill: 'Circles', difficulty: 'Easy', how: DS.solve('2r', `${2 * r}`, r, { p: 'r', note: 'π cancels from 2πr.', then: 'r^2', thenVal: r * r }), prompt: `A circle has a circumference of ${pi(2 * r)}. What is the area of the circle?`, ...m,
          explanation: `Circumference = 2π${v('r')} = ${pi(2 * r)}, so ${v('r')} = ${r}. Area = π${v('r')}<sup>2</sup> = <b>${pi(r * r)}</b>.` };
      }
      if (kind === 1) {
        const theta = t.pick([30, 40, 45, 60, 72, 90, 120, 135, 150]); const r = t.int(2, 18);
        const arc = (theta / 360) * 2 * r;
        if (!Number.isInteger(arc)) return null;
        const m = mc(t, pi(arc), [pi(arc * 2), pi(theta / 10), pi((theta / 360) * r * r)].filter((s) => !s.includes('.')));
        return { skill: 'Circles', difficulty: 'Medium', how: DS.calc([`\\frac{${theta}}{360}\\cdot2\\cdot${r}`], arc, 'Arc = (angle/360) × 2πr. Leave out π, since the choices are written with π:'), prompt: `A circle has a radius of ${r}. What is the length of an arc of the circle that has a central angle of ${theta}°?`, ...m,
          explanation: `Arc length = (${theta}/360) × 2π(${r}) = ${frac(theta, 360)} × ${pi(2 * r)} = <b>${pi(arc)}</b>.` };
      }
      const h = t.int(-6, 6); const k = t.int(-6, 6); const r = t.int(2, 9); const D = -2 * h; const E = -2 * k; const F = r * r - h * h - k * k;
      const lx = D ? `${D > 0 ? '+' : ''}${D}x` : ''; const ly = E ? `${E > 0 ? '+' : ''}${E}y` : '';
      return { skill: 'Circles', difficulty: 'Hard', prompt: `The equation of a circle in the ${v('xy')}-plane is ${sq('x')}${D ? term(D, 'x', false) : ''} + ${sq('y')}${E ? term(E, 'y', false) : ''} = ${num(F)}. What is the radius of the circle?`, ...spr(r),
        desmos: [`x^2${lx}+y^2${ly}=${F}`],
        explanation: `Complete the square for ${v('x')} and ${v('y')}: (${v('x')} ${h >= 0 ? '−' : '+'} ${Math.abs(h)})<sup>2</sup> + (${v('y')} ${k >= 0 ? '−' : '+'} ${Math.abs(k)})<sup>2</sup> = ${num(F)} + ${h * h} + ${k * k} = ${r * r}. So ${v('r')}<sup>2</sup> = ${r * r} and ${v('r')} = <b>${r}</b>.<br><b>Desmos:</b> graph the equation and read the radius off the grid.` };
    },
    (t) => { // similar triangles
      const a = t.int(3, 12); const b = t.int(3, 12); const k = t.pick([2, 3, 4, 1.5, 2.5]); const B = b * k;
      if (!Number.isInteger(a * k) || !Number.isInteger(B)) return null;
      return { skill: 'Lines, angles & triangles', difficulty: 'Medium', prompt: `Triangle ${v('ABC')} is similar to triangle ${v('DEF')}, where ${v('A')} corresponds to ${v('D')} and ${v('B')} corresponds to ${v('E')}. If ${v('AB')} = ${a}, ${v('BC')} = ${b}, and ${v('DE')} = ${a * k}, what is the length of ${v('EF')}?`, ...spr(B),
        explanation: `Similar triangles have proportional sides. The scale factor is ${v('DE')}/${v('AB')} = ${a * k}/${a} = ${k}, so ${v('EF')} = ${k} × ${b} = <b>${B}</b>.` };
    },
  ];

  // ======================================================================================================
  // Subtopic families. Each SAT skill is split into the subtopics the College Board question bank tests
  // (see SUBTOPICS below), and each family here writes questions for exactly one subtopic.
  // ======================================================================================================
  const Q = (skill, sub, difficulty, o) => ({ skill, sub, difficulty, ...o });
  const sgn = (n) => (n < 0 ? ` − ${Math.abs(n)}` : ` + ${n}`); // " + 3" / " − 3"
  const shift = (h) => (h > 0 ? `${v('x')} − ${h}` : `${v('x')} + ${-h}`); // x − h
  const fracHtml = (n, d) => { const g = gcd(n, d); let a = n / g; let b = d / g; if (b < 0) { a = -a; b = -b; } return b === 1 ? num(a) : `${a < 0 ? '−' : ''}${Math.abs(a)}/${b}`; };

  // ---------- Algebra ----------
  const algebraSubs = [
    (t) => { // variables on both sides
      const x = t.int(-8, 12); let a; let c; do { a = t.int(2, 9); c = t.int(-6, 9); } while (a === c || c === 0);
      const kind = t.int(0, 2);
      if (kind === 0) {
        const b = t.int(-15, 15); const d = (a - c) * x + b;
        return Q('Linear equations in one variable', 'Variables on both sides', 'Easy', { prompt: `What value of ${v('x')} satisfies the equation ${poly([a, 'x'], [b, ''])} = ${poly([c, 'x'], [d, ''])}?`, ...spr(x),
          desmos: [`${lpoly([a, 'x'], [b, ''])}=${lpoly([c, 'x'], [d, ''])}`],
          explanation: `Get the ${v('x')} terms on one side: ${poly([a, 'x'])} − (${poly([c, 'x'])}) = ${num(d)} − ${par(b)}, so ${num(a - c)}${v('x')} = ${num(d - b)} and ${v('x')} = <b>${num(x)}</b>.` });
      }
      if (kind === 1) {
        const p = t.int(2, 6); const h = t.nonzero(-7, 7); const d = p * (x - h) - c * x; // p(x − h) = cx + d
        return Q('Linear equations in one variable', 'Variables on both sides', 'Medium', { prompt: `What value of ${v('x')} satisfies the equation ${p}(${shift(h)}) = ${poly([c, 'x'], [d, ''])}?`, ...spr(x),
          desmos: [`${p}(x${h > 0 ? `-${h}` : `+${-h}`})=${lpoly([c, 'x'], [d, ''])}`],
          explanation: `Distribute first: ${p}${v('x')}${sgn(-p * h)} = ${poly([c, 'x'], [d, ''])}. Then ${num(p - c)}${v('x')} = ${num(d + p * h)}, so ${v('x')} = <b>${num(x)}</b>. Forgetting to multiply ${num(-h)} by ${p} is the most common mistake here.` });
      }
      const [m, n] = t.pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 6]]); const L = (m * n) / gcd(m, n); const xx = L * t.int(1, 6); const s = xx / m + xx / n;
      return Q('Linear equations in one variable', 'Variables on both sides', 'Hard', { prompt: `What value of ${v('x')} satisfies the equation ${v('x')}/${m} + ${v('x')}/${n} = ${s}?`, ...spr(xx),
        explanation: `Multiply every term by ${L} (the least common multiple of ${m} and ${n}) to clear fractions: ${L / m}${v('x')} + ${L / n}${v('x')} = ${s * L}, so ${L / m + L / n}${v('x')} = ${s * L} and ${v('x')} = <b>${xx}</b>.` });
    },
    (t) => { // number of solutions
      const a = t.int(2, 7); const b = t.nonzero(-6, 6); const c = t.nonzero(-9, 9);
      const kind = t.pick(['none', 'infinite', 'one', 'k']);
      if (kind === 'k') {
        const p = t.nonzero(-9, 9); let q; do { q = t.nonzero(-9, 9); } while (q === p);
        return Q('Linear equations in one variable', 'Number of solutions', 'Hard', { prompt: `In the equation ${a}${v('x')}${sgn(p)} = ${v('k')}${v('x')}${sgn(q)}, ${v('k')} is a constant. If the equation has no solution, what is the value of ${v('k')}?`, ...spr(a),
          explanation: `A linear equation has <b>no solution</b> when the ${v('x')} terms cancel but the constants don't. That happens when the coefficients of ${v('x')} match: ${v('k')} = <b>${a}</b>. Then the equation becomes ${num(p)} = ${num(q)}, which is never true.` });
      }
      const K = a * b + c; // a(x + b) + c = ax + K for infinitely many
      const right = kind === 'none' ? `${a}${v('x')}${sgn(K + t.nonzero(-5, 5))}` : kind === 'infinite' ? `${a}${v('x')}${sgn(K)}` : `${a + t.nonzero(-2, 2) || a + 3}${v('x')}${sgn(K)}`;
      const ans = { none: 'Zero', infinite: 'Infinitely many', one: 'Exactly one' }[kind];
      const m = mc(t, ans, ['Zero', 'Exactly one', 'Exactly two', 'Infinitely many'].filter((x) => x !== ans));
      return Q('Linear equations in one variable', 'Number of solutions', 'Medium', { prompt: `How many solutions does the equation ${a}(${v('x')}${sgn(b)})${sgn(c)} = ${right} have?`, ...m,
        explanation: `Simplify the left side: ${a}${v('x')}${sgn(a * b)}${sgn(c)} = ${a}${v('x')}${sgn(K)}. ${kind === 'infinite' ? 'Both sides are identical, so every value of <i>x</i> works: <b>infinitely many</b> solutions.' : kind === 'none' ? 'The <i>x</i> terms match but the constants differ, so the equation can never be true: <b>zero</b> solutions.' : 'The <i>x</i> coefficients are different, so the lines cross once: <b>exactly one</b> solution.'}` });
    },
    (t) => { // equations in context
      if (t.r() < 0.5) {
        const [n1, n2] = t.pick([['Ana', 'Ben'], ['Kai', 'Lena'], ['Omar', 'Priya'], ['Sam', 'Tia']]);
        const w = t.int(3, 12); let a1; let a2; let s1; let s2;
        do { a1 = t.int(5, 25); a2 = t.int(5, 25); s1 = t.int(20, 200); } while (a1 === a2);
        if (a1 > a2) { s2 = s1 + (a1 - a2) * w; } else { s2 = s1 - (a2 - a1) * w; }
        if (s2 <= 0) return null;
        return Q('Linear equations in one variable', 'Equations in context', 'Medium', { prompt: `${n1} has ${money(s1)} saved and adds ${money(a1)} each week. ${n2} has ${money(s2)} saved and adds ${money(a2)} each week. After how many weeks will they have the same amount saved?`, ...spr(w),
          desmos: [`y=${s1}+${a1}x`, `y=${s2}+${a2}x`],
          explanation: `Set the amounts equal: ${s1} + ${a1}${v('w')} = ${s2} + ${a2}${v('w')}. Then ${num(a1 - a2)}${v('w')} = ${num(s2 - s1)}, so ${v('w')} = <b>${w}</b>.` });
      }
      const n = t.int(-20, 60); const k = t.pick([3, 4, 5]); const step = t.pick([1, 2]);
      const sum = Array.from({ length: k }, (_, i) => n + i * step).reduce((s, x) => s + x, 0);
      const word = step === 1 ? 'consecutive integers' : t.pick(['consecutive even integers', 'consecutive odd integers']);
      if (step === 2 && ((word.includes('even') && n % 2) || (word.includes('odd') && !(n % 2)))) return null;
      return Q('Linear equations in one variable', 'Equations in context', 'Easy', { how: DS.solve(`${k}n+${(step * k * (k - 1)) / 2}`, `${sum}`, n, { p: 'n', note: 'Write the integers as n, n + step, … and add them.' }), prompt: `The sum of ${['', '', '', 'three', 'four', 'five'][k]} ${word} is ${num(sum)}. What is the least of these integers?`, ...spr(n),
        explanation: `Call the least one ${v('n')}. The sum is ${Array.from({ length: k }, (_, i) => (i ? `(${v('n')} + ${i * step})` : v('n'))).join(' + ')} = ${k}${v('n')} + ${(step * k * (k - 1)) / 2} = ${num(sum)}, so ${k}${v('n')} = ${num(sum - (step * k * (k - 1)) / 2)} and ${v('n')} = <b>${num(n)}</b>.` });
    },
    (t) => { // interpreting slope & intercept
      const c = t.pick(CONTEXTS); const F = t.int(...c.F); const R = t.int(...c.R); const x = v(c.x);
      if (R < 2) return null;
      if (t.r() < 0.35) {
        const start = t.int(20, 90) * 10; const rate = t.int(5, 40);
        const [what, unit, thing] = t.pick([['the amount of water, in gallons, in a tank', 'minutes', 'gallons of water'], ['the balance, in dollars, on a gift card', 'purchases', 'dollars'], ['the height, in feet, of a hot-air balloon above the ground', 'minutes', 'feet']]);
        const m = mc(t, `It decreases by ${rate} ${thing} each ${unit.replace(/s$/, '')}.`, [`It starts at ${rate} ${thing}.`, `It reaches zero after ${rate} ${unit}.`, `It decreases by ${start} ${thing} each ${unit.replace(/s$/, '')}.`]);
        return Q('Linear functions', 'Interpreting slope & intercept', 'Medium', { prompt: `The function ${v('f')}(${v('t')}) = ${start} − ${rate}${v('t')} gives ${what} after ${v('t')} ${unit}. What is the best interpretation of ${rate} in this context?`, ...m,
          explanation: `${rate} is the coefficient of ${v('t')}, the <b>slope</b>: the rate of change. Because it is subtracted, the quantity <b>goes down by ${rate} ${thing} for each ${unit.replace(/s$/, '')}</b>. ${start} is the starting value.` });
      }
      const askRate = t.r() < 0.5; const target = askRate ? R : F;
      const m = mc(t, askRate ? `The cost ${c.rate}` : `The cost of ${c.fee}`, askRate ? [`The cost of ${c.fee}`, `The total cost for ${R} ${c.unit}`, `The number of ${c.unit}`] : [`The cost ${c.rate}`, `The total cost for ${F} ${c.unit}`, `The number of ${c.unit}`]);
      return Q('Linear functions', 'Interpreting slope & intercept', askRate ? 'Easy' : 'Medium', { prompt: `${c.what} costs ${c.fee} plus a charge ${c.rate}. The total cost, in dollars, for ${x} ${c.unit} is given by ${v('C')}(${x}) = ${R}${x} + ${F}. What is the best interpretation of ${target} in this context?`, ...m,
        explanation: askRate ? `${R} multiplies ${x}, so it is the amount added for each one of the ${c.unit}: <b>the cost ${c.rate}</b> (the slope).` : `${F} is the value of ${v('C')} when ${x} = 0, before any ${c.unit} are counted: <b>the cost of ${c.fee}</b> (the ${v('y')}-intercept).` });
    },
    (t) => { // writing linear functions
      const m = t.nonzero(-6, 6); const b = t.int(-10, 10);
      const x1 = t.int(-4, 3); const x2 = x1 + t.int(1, 4);
      const f = (x) => m * x + b; const eq = (mm, bb) => `${v('f')}(${v('x')}) = ${poly([mm, 'x'], [bb, ''])}`;
      if (t.r() < 0.5) {
        const c = mc(t, eq(m, b), [eq(b === 0 ? m + 2 : b, m), eq(m, b + m), eq(-m, b)]);
        return Q('Linear functions', 'Writing linear functions', 'Medium', { prompt: `For the linear function ${v('f')}, ${v('f')}(${num(x1)}) = ${num(f(x1))} and ${v('f')}(${num(x2)}) = ${num(f(x2))}. Which equation defines ${v('f')}?`, ...c,
          desmos: [`(${x1},${f(x1)})`, `(${x2},${f(x2)})`],
          explanation: `Slope = (${num(f(x2))} − ${par(f(x1))}) ÷ (${num(x2)} − ${par(x1)}) = ${num(m * (x2 - x1))} ÷ ${x2 - x1} = ${num(m)}. Then ${num(f(x1))} = ${num(m)}(${num(x1)}) + ${v('b')} gives ${v('b')} = ${num(b)}. So <b>${eq(m, b)}</b>.` });
      }
      const xs = [0, 1, 2, 3].map((k) => x1 + k * (x2 - x1));
      const table = `<table class="data-table"><thead><tr><th>${v('x')}</th>${xs.map((x) => `<td>${num(x)}</td>`).join('')}</tr></thead><tbody><tr><th>${v('f')}(${v('x')})</th>${xs.map((x) => `<td>${num(f(x))}</td>`).join('')}</tr></tbody></table>`;
      return Q('Linear functions', 'Writing linear functions', 'Hard', { prompt: `${table}The table shows four values of ${v('x')} and their corresponding values of ${v('f')}(${v('x')}) for the linear function ${v('f')}. What is the value of ${v('f')}(0)?`, ...spr(b),
        explanation: `Each step of ${x2 - x1} in ${v('x')} changes ${v('f')}(${v('x')}) by ${num(m * (x2 - x1))}, so the slope is ${num(m)}. Work back to ${v('x')} = 0: ${v('f')}(0) = ${num(f(x1))} − ${par(m)}(${num(x1)}) = <b>${num(b)}</b>.` });
    },
    (t) => { // transformations of linear functions
      const m = t.nonzero(-5, 6); const b = t.int(-9, 9); const k = t.nonzero(-8, 8); const h = t.nonzero(-5, 5);
      const kind = t.int(0, 2);
      if (kind === 0) {
        const eq = (bb) => `${v('g')}(${v('x')}) = ${poly([m, 'x'], [bb, ''])}`;
        const c = mc(t, eq(b + k), [eq(b - k), `${v('g')}(${v('x')}) = ${poly([m + k, 'x'], [b, ''])}`, eq(b * k)]);
        return Q('Linear functions', 'Transformations of linear functions', 'Easy', { prompt: `The function ${v('f')} is defined by ${v('f')}(${v('x')}) = ${poly([m, 'x'], [b, ''])}. The graph of ${v('y')} = ${v('g')}(${v('x')}) is the graph of ${v('y')} = ${v('f')}(${v('x')}) shifted ${k > 0 ? 'up' : 'down'} ${Math.abs(k)} units. Which equation defines ${v('g')}?`, ...c,
          desmos: [`f(x)=${lpoly([m, 'x'], [b, ''])}`, `g(x)=f(x)${k > 0 ? '+' : ''}${k}`],
          explanation: `Shifting ${k > 0 ? 'up' : 'down'} ${Math.abs(k)} ${k > 0 ? 'adds' : 'subtracts'} ${Math.abs(k)} to every output: ${v('g')}(${v('x')}) = ${v('f')}(${v('x')})${sgn(k)} = <b>${poly([m, 'x'], [b + k, ''])}</b>. The slope doesn't change.` });
      }
      if (kind === 1) {
        const c0 = t.int(-5, 6); const val = m * (c0 - h) + b;
        return Q('Linear functions', 'Transformations of linear functions', 'Medium', { prompt: `The function ${v('f')} is defined by ${v('f')}(${v('x')}) = ${poly([m, 'x'], [b, ''])}. If ${v('g')}(${v('x')}) = ${v('f')}(${shift(h)}), what is the value of ${v('g')}(${num(c0)})?`, ...spr(val),
          desmos: [`f(x)=${lpoly([m, 'x'], [b, ''])}`, `g(x)=f(x${h > 0 ? `-${h}` : `+${-h}`})`, `g(${c0})`],
          explanation: `${v('g')}(${num(c0)}) = ${v('f')}(${num(c0)}${sgn(-h)}) = ${v('f')}(${num(c0 - h)}) = ${num(m)}(${num(c0 - h)})${sgn(b)} = <b>${num(val)}</b>.` });
      }
      const a = t.pick([2, 3, -1, -2]); const bb = b * a;
      const eq = (mm, b2) => `${v('y')} = ${poly([mm, 'x'], [b2, ''])}`;
      const c = mc(t, eq(m * a, bb), [eq(m * a, b), eq(m, bb), eq(m + a, b + a)]);
      return Q('Linear functions', 'Transformations of linear functions', 'Hard', { prompt: `The function ${v('f')} is defined by ${v('f')}(${v('x')}) = ${poly([m, 'x'], [b, ''])}. Which equation represents the graph of ${v('y')} = ${a === -1 ? '−' : a}${v('f')}(${v('x')})?`, ...c,
        explanation: `Multiplying the whole function by ${num(a)} multiplies <b>every</b> term: ${num(a)}(${poly([m, 'x'], [b, ''])}) = <b>${poly([m * a, 'x'], [bb, ''])}</b>. ${a < 0 ? 'A negative factor also reflects the line across the x-axis.' : 'It stretches the graph vertically.'}` });
    },
    (t) => { // slope & intercepts from standard form
      let A; let B; do { A = t.nonzero(-6, 6); B = t.nonzero(-6, 6); } while (Math.abs(A) === Math.abs(B) && t.r() < 0.5);
      const k = t.nonzero(-5, 5); const C = A * B * k; // intercepts are integers: x-int = Bk, y-int = Ak
      const eqn = `${poly([A, 'x'], [B, 'y'])} = ${num(C)}`;
      const ask = t.int(0, 2);
      if (ask === 0) {
        const right = fracHtml(-A, B);
        const c = mc(t, right, [fracHtml(A, B), fracHtml(-B, A), fracHtml(B, A), fracHtml(C, B)]);
        return Q('Linear equations in two variables', 'Slope & intercepts from equations', 'Medium', { prompt: `What is the slope of the line with equation ${eqn}?`, ...c, desmos: [`${lpoly([A, 'x'], [B, 'y'])}=${C}`],
          explanation: `Solve for ${v('y')}: ${num(B)}${v('y')} = ${poly([-A, 'x'], [C, ''])}, so ${v('y')} = (${fracHtml(-A, B)})${v('x')} + ${fracHtml(C, B)}. The slope is <b>${right}</b>. Shortcut: for ${v('Ax')} + ${v('By')} = ${v('C')}, slope = −${v('A')}/${v('B')}.` });
      }
      const xi = ask === 1;
      return Q('Linear equations in two variables', 'Slope & intercepts from equations', 'Easy', { prompt: `The graph of ${eqn} in the ${v('xy')}-plane crosses the ${xi ? v('x') : v('y')}-axis at the point (${xi ? v('a') : '0'}, ${xi ? '0' : v('b')}). What is the value of ${xi ? v('a') : v('b')}?`, ...spr(xi ? B * k : A * k),
        desmos: [`${lpoly([A, 'x'], [B, 'y'])}=${C}`],
        explanation: `On the ${xi ? v('x') : v('y')}-axis, ${xi ? v('y') : v('x')} = 0. Then ${xi ? `${num(A)}${v('x')} = ${num(C)}, so ${v('x')} = <b>${num(B * k)}</b>` : `${num(B)}${v('y')} = ${num(C)}, so ${v('y')} = <b>${num(A * k)}</b>`}.` });
    },
    (t) => { // parallel & perpendicular lines
      const m = t.nonzero(-5, 5); const b = t.int(-9, 9);
      const kind = t.int(0, 2);
      if (kind === 0) {
        const b2 = b + t.nonzero(-6, 6); const eq = (mm, bb) => `${v('y')} = ${poly([mm, 'x'], [bb, ''])}`;
        const c = mc(t, eq(m, b2), [eq(-m, b), eq(m === 1 ? 2 : 1, b), eq(b2 || 3, m)]);
        return Q('Linear equations in two variables', 'Parallel & perpendicular lines', 'Easy', { prompt: `Line ${v('k')} is defined by ${eq(m, b)}. Which equation could define a line parallel to line ${v('k')}?`, ...c,
          explanation: `Parallel lines have the <b>same slope</b> and different ${v('y')}-intercepts. Line ${v('k')} has slope ${num(m)}, and only <b>${eq(m, b2)}</b> also has slope ${num(m)}.` });
      }
      if (kind === 1) {
        return Q('Linear equations in two variables', 'Parallel & perpendicular lines', 'Medium', { prompt: `Line ${v('k')} is defined by ${v('y')} = ${m < 0 ? '' : '−'}(1/${Math.abs(m)})${v('x')}${sgn(b)}. Line ${v('j')} is perpendicular to line ${v('k')}. What is the slope of line ${v('j')}?`, ...spr(m),
          explanation: `Perpendicular slopes are negative reciprocals. Line ${v('k')} has slope ${fracHtml(-1, m)}, so line ${v('j')} has slope <b>${num(m)}</b>. (Check: ${fracHtml(-1, m)} × ${num(m)} = −1.)` });
      }
      const p = t.int(-4, 4) * Math.abs(m); const q = t.int(-8, 8); // perpendicular slope −1/m through (p, q): intercept q + p/m
      const yint = q + p / m;
      return Q('Linear equations in two variables', 'Parallel & perpendicular lines', 'Hard', { prompt: `In the ${v('xy')}-plane, line ${v('j')} is perpendicular to the line ${v('y')} = ${poly([m, 'x'], [b, ''])} and passes through the point (${num(p)}, ${num(q)}). What is the ${v('y')}-coordinate of the ${v('y')}-intercept of line ${v('j')}?`, ...spr(yint),
        desmos: [`y=${lpoly([m, 'x'], [b, ''])}`, `y-${q}=${-1 / m}(x-${p})`.replace('--', '+')],
        explanation: `Line ${v('j')} has slope ${fracHtml(-1, m)} (the negative reciprocal of ${num(m)}). Using the point: ${num(q)} = (${fracHtml(-1, m)})(${num(p)}) + ${v('b')}, so ${v('b')} = ${num(q)} + ${fracHtml(p, m)} = <b>${num(yint)}</b>.` });
    },
    (t) => { // systems: number of solutions
      const a = t.nonzero(-5, 5); const b = t.nonzero(-5, 5); const c = t.int(-12, 12); const k = t.pick([2, 3, -2, 4]);
      const kind = t.int(0, 2);
      if (kind === 0) {
        return Q('Systems of linear equations', 'Number of solutions', 'Hard', { prompt: `<span class="math-block">${poly([a, 'x'], [b, 'y'])} = ${num(c)}<br>${v('r')}${v('x')}${sgn(k * b).replace(String(Math.abs(k * b)), `${Math.abs(k * b)}${v('y')}`)} = ${num(k * c + t.nonzero(1, 9))}</span>In the system of equations above, ${v('r')} is a constant. If the system has no solution, what is the value of ${v('r')}?`, ...spr(k * a),
          explanation: `No solution means the lines are parallel: same slope, different intercepts. The ${v('y')}-coefficient was multiplied by ${k} (${num(b)} → ${num(k * b)}), so the ${v('x')}-coefficient must be too: ${v('r')} = ${k} × ${par(a)} = <b>${num(k * a)}</b>. The constants don't scale the same way, so the lines never meet.` });
      }
      if (kind === 1) {
        return Q('Systems of linear equations', 'Number of solutions', 'Hard', { prompt: `<span class="math-block">${poly([a, 'x'], [b, 'y'])} = ${num(c)}<br>${poly([k * a, 'x'], [k * b, 'y'])} = ${v('d')}</span>In the system of equations above, ${v('d')} is a constant. If the system has infinitely many solutions, what is the value of ${v('d')}?`, ...spr(k * c),
          explanation: `Infinitely many solutions means the two equations describe the <b>same line</b>. The second equation is the first multiplied by ${k}, so ${v('d')} = ${k} × ${par(c)} = <b>${num(k * c)}</b>.` });
      }
      const type = t.pick(['none', 'one', 'infinite']);
      const c2 = type === 'infinite' ? k * c : k * c + t.nonzero(1, 6);
      const a2 = type === 'one' ? k * a + t.nonzero(1, 3) : k * a;
      const ans = { none: 'Zero', one: 'Exactly one', infinite: 'Infinitely many' }[type];
      const m = mc(t, ans, ['Zero', 'Exactly one', 'Exactly two', 'Infinitely many'].filter((x) => x !== ans));
      return Q('Systems of linear equations', 'Number of solutions', 'Medium', { prompt: `<span class="math-block">${poly([a, 'x'], [b, 'y'])} = ${num(c)}<br>${poly([a2, 'x'], [k * b, 'y'])} = ${num(c2)}</span>How many solutions does the system of equations above have?`, ...m,
        desmos: [`${lpoly([a, 'x'], [b, 'y'])}=${c}`, `${lpoly([a2, 'x'], [k * b, 'y'])}=${c2}`],
        explanation: `Compare the second equation with ${k} times the first: ${poly([k * a, 'x'], [k * b, 'y'])} = ${num(k * c)}. ${type === 'infinite' ? 'They are identical, so the lines coincide: <b>infinitely many</b> solutions.' : type === 'none' ? 'Same left side, different constant, so the lines are parallel: <b>zero</b> solutions.' : 'The slopes are different, so the lines cross exactly once: <b>exactly one</b> solution.'}` });
    },
    (t) => { // systems in context
      const [itemA, itemB, place] = t.pick([['adult tickets', 'student tickets', 'A school play'], ['large pizzas', 'small pizzas', 'A pizza shop'], ['hardcover books', 'paperback books', 'A bookstore'], ['kayak rentals', 'canoe rentals', 'A lake outfitter']]);
      const pA = t.int(8, 25); let pB; do { pB = t.int(4, 20); } while (pB >= pA);
      const nA = t.int(10, 80); const nB = t.int(10, 80); const N = nA + nB; const R = pA * nA + pB * nB;
      if (t.r() < 0.4) {
        const sys = (x, y) => `${v('a')} + ${v('s')} = ${x}<br>${pA}${v('a')} + ${pB}${v('s')} = ${y}`;
        const c = mc(t, `<span class="math-block">${sys(N, R)}</span>`, [`<span class="math-block">${sys(R, N)}</span>`, `<span class="math-block">${v('a')} + ${v('s')} = ${N}<br>${pB}${v('a')} + ${pA}${v('s')} = ${R}</span>`, `<span class="math-block">${pA}${v('a')} + ${pB}${v('s')} = ${N}<br>${v('a')} + ${v('s')} = ${R}</span>`]);
        return Q('Systems of linear equations', 'Systems in context', 'Easy', { prompt: `${place} sold ${N} ${itemA.split(' ').pop()} in all: ${itemA} for ${money(pA)} each and ${itemB} for ${money(pB)} each, for a total of ${money(R)}. Which system of equations can be used to find the number of ${itemA}, ${v('a')}, and ${itemB}, ${v('s')}?`, ...c,
          explanation: `One equation counts items: ${v('a')} + ${v('s')} = ${N}. The other counts money, with each price multiplying its own item: ${pA}${v('a')} + ${pB}${v('s')} = ${R}.` });
      }
      return Q('Systems of linear equations', 'Systems in context', 'Medium', { prompt: `${place} sold ${N} ${itemA.split(' ').pop()} in all: ${itemA} for ${money(pA)} each and ${itemB} for ${money(pB)} each. The total from these sales was ${money(R)}. How many ${itemA} were sold?`, ...spr(nA),
        desmos: [`x+y=${N}`, `${pA}x+${pB}y=${R}`],
        explanation: `Let ${v('a')} and ${v('s')} be the numbers sold: ${v('a')} + ${v('s')} = ${N} and ${pA}${v('a')} + ${pB}${v('s')} = ${R}. Substitute ${v('s')} = ${N} − ${v('a')}: ${pA}${v('a')} + ${pB}(${N} − ${v('a')}) = ${R}, so ${pA - pB}${v('a')} = ${R - pB * N} and ${v('a')} = <b>${nA}</b>.<br><b>Desmos:</b> graph both equations and click the intersection.` });
    },
    (t) => { // two-variable inequalities
      const kind = t.int(0, 2);
      if (kind === 0) {
        const m = t.nonzero(-4, 4); const b = t.int(-6, 6); const gt = t.r() < 0.5;
        const pts = []; const good = [];
        for (let i = 0; i < 40 && (pts.length < 3 || !good.length); i++) {
          const x = t.int(-5, 5); const y = t.int(-9, 9); const ok = gt ? y > m * x + b : y < m * x + b;
          if (ok && !good.length) good.push(`(${num(x)}, ${num(y)})`); else if (!ok && pts.length < 3 && y !== m * x + b) pts.push(`(${num(x)}, ${num(y)})`);
        }
        if (!good.length || pts.length < 3) return null;
        const c = mc(t, good[0], pts);
        return Q('Linear inequalities', 'Two-variable inequalities', 'Easy', { prompt: `Which point (${v('x')}, ${v('y')}) is a solution to the inequality ${v('y')} ${gt ? '>' : '<'} ${poly([m, 'x'], [b, ''])}?`, ...c, desmos: [`y${gt ? '>' : '<'}${lpoly([m, 'x'], [b, ''])}`],
          explanation: `Test each point: plug in ${v('x')} and check whether ${v('y')} is ${gt ? 'greater' : 'less'} than ${poly([m, 'x'], [b, ''])}. Only <b>${good[0]}</b> works.<br><b>Desmos:</b> graph the inequality and see which point lands in the shaded region.` });
      }
      if (kind === 1) {
        const [A, B] = t.pick([['shirts', 'hats'], ['notebooks', 'binders'], ['small plants', 'large plants'], ['muffins', 'pies']]); const item1 = A; const item2 = B;
        const a = t.int(3, 15); let b; do { b = t.int(4, 25); } while (b === a);
        const Bud = t.int(10, 40) * 10;
        const right = `${a}${v('x')} + ${b}${v('y')} ≤ ${Bud}`;
        const c = mc(t, right, [`${a}${v('x')} + ${b}${v('y')} ≥ ${Bud}`, `${b}${v('x')} + ${a}${v('y')} ≤ ${Bud}`, `${v('x')} + ${v('y')} ≤ ${Bud}`]);
        return Q('Linear inequalities', 'Two-variable inequalities', 'Medium', { prompt: `A club is buying ${item1} for ${money(a)} each and ${item2} for ${money(b)} each, and can spend at most ${money(Bud)}. Which inequality represents this situation, where ${v('x')} is the number of ${A} and ${v('y')} is the number of ${B}?`, ...c,
          explanation: `Cost of ${A}: ${a}${v('x')}. Cost of ${B}: ${b}${v('y')}. "At most ${money(Bud)}" means the total is less than or equal to ${Bud}: <b>${right}</b>.` });
      }
      const m1 = t.nonzero(-3, 3); const b1 = t.int(-4, 6); const m2 = t.nonzero(-3, 3); const b2 = t.int(-6, 4);
      if (m1 === m2) return null;
      const ok = (x, y) => y <= m1 * x + b1 && y >= m2 * x + b2;
      let good = null; const bad = [];
      for (let i = 0; i < 80 && (!good || bad.length < 3); i++) { const x = t.int(-5, 5); const y = t.int(-8, 8); const s = `(${num(x)}, ${num(y)})`; if (ok(x, y)) { if (!good) good = s; } else if (bad.length < 3 && !bad.includes(s)) bad.push(s); }
      if (!good || bad.length < 3) return null;
      const c = mc(t, good, bad);
      return Q('Linear inequalities', 'Two-variable inequalities', 'Hard', { prompt: `<span class="math-block">${v('y')} ≤ ${poly([m1, 'x'], [b1, ''])}<br>${v('y')} ≥ ${poly([m2, 'x'], [b2, ''])}</span>Which point (${v('x')}, ${v('y')}) is a solution to the system of inequalities above?`, ...c,
        desmos: [`y\\le ${lpoly([m1, 'x'], [b1, ''])}`, `y\\ge ${lpoly([m2, 'x'], [b2, ''])}`],
        explanation: `A solution must satisfy <b>both</b> inequalities. Check each point in both; only <b>${good}</b> passes.<br><b>Desmos:</b> graph both inequalities; the answer sits where the shadings overlap.` });
    },
  ];
  // ---------- Advanced Math ----------
  const fx = (inner) => `${v('f')}(${inner})`;
  const vertexForm = (a, h, k, name = 'x') => `${a === 1 ? '' : a === -1 ? '−' : num(a)}(${h > 0 ? `${v(name)} − ${h}` : h < 0 ? `${v(name)} + ${-h}` : v(name)})<sup>2</sup>${k ? sgn(k) : ''}`;
  const advancedSubs = [
    (t) => { // factoring
      const kind = t.int(0, 2);
      if (kind === 0) {
        let r; let s; do { r = t.nonzero(-9, 9); s = t.nonzero(-9, 9); } while (r === s || r === -s);
        const f = (p, q) => `(${v('x')}${sgn(p)})(${v('x')}${sgn(q)})`;
        const c = mc(t, f(r, s), [f(-r, -s), f(r * s, 1), f(r + s, r * s === 1 ? 2 : 1)]);
        return Q('Equivalent expressions', 'Factoring', 'Easy', { prompt: `Which expression is equivalent to ${quad(r + s, r * s)}?`, ...c,
          explanation: `Find two numbers that multiply to ${num(r * s)} and add to ${num(r + s)}: ${num(r)} and ${num(s)}. So the expression factors as <b>${f(r, s)}</b>. Check by expanding.` });
      }
      if (kind === 1) {
        const a = t.int(2, 9); const b = t.int(1, 11); if (gcd(a, b) !== 1) return null;
        const c = mc(t, `(${a}${v('x')} − ${b})(${a}${v('x')} + ${b})`, [`(${a}${v('x')} − ${b})<sup>2</sup>`, `(${a * a}${v('x')} − ${b})(${v('x')} + ${b})`, `(${a}${v('x')} + ${b})<sup>2</sup>`]);
        return Q('Equivalent expressions', 'Factoring', 'Medium', { prompt: `Which expression is equivalent to ${a * a}${sq('x')} − ${b * b}?`, ...c,
          explanation: `This is a <b>difference of squares</b>: ${a * a}${sq('x')} = (${a}${v('x')})<sup>2</sup> and ${b * b} = ${b}<sup>2</sup>, and ${v('p')}<sup>2</sup> − ${v('q')}<sup>2</sup> = (${v('p')} − ${v('q')})(${v('p')} + ${v('q')}). So <b>(${a}${v('x')} − ${b})(${a}${v('x')} + ${b})</b>.` });
      }
      let r; let n; do { r = t.int(2, 9); n = t.int(2, 12); } while (r === n);
      return Q('Equivalent expressions', 'Factoring', 'Hard', { prompt: `The expression ${sq('x')} − ${v('k')}${v('x')} + ${r * n} is equivalent to (${v('x')} − ${r})(${v('x')} − ${v('n')}), where ${v('k')} and ${v('n')} are constants. What is the value of ${v('k')}?`, ...spr(r + n),
        explanation: `The constant term ${r * n} must equal ${r} × ${v('n')}, so ${v('n')} = ${n}. Expanding (${v('x')} − ${r})(${v('x')} − ${n}) gives ${sq('x')} − ${r + n}${v('x')} + ${r * n}, so ${v('k')} = <b>${r + n}</b>.` });
    },
    (t) => { // exponent rules & radicals
      const kind = t.int(0, 2);
      if (kind === 0) {
        const a = t.int(2, 9); const b = t.int(2, 9); const c = t.int(1, 6); const e = a + b - c;
        const pw = (k) => `${v('x')}<sup>${num(k)}</sup>`;
        const m = mc(t, pw(e), [pw(a * b - c), pw(a + b + c), pw((a * b) / c === Math.floor((a * b) / c) ? (a * b) / c : a - b + c)]);
        return Q('Equivalent expressions', 'Exponent rules & radicals', 'Easy', { prompt: `For ${v('x')} > 0, which expression is equivalent to (${pw(a)})(${pw(b)}) / ${pw(c)}?`, ...m,
          explanation: `Multiplying powers with the same base adds exponents, and dividing subtracts them: ${a} + ${b} − ${c} = ${e}. So <b>${pw(e)}</b>.` });
      }
      if (kind === 1) {
        const [p, q] = t.pick([[3, 4], [2, 3], [5, 2], [3, 5], [4, 3], [7, 4]]);
        const root = (n, d) => `${d === 2 ? '' : `<sup>${d}</sup>`}√(${v('x')}<sup>${n}</sup>)`;
        const m = mc(t, root(p, q), [root(q, p), `${v('x')}<sup>${p}</sup> / ${q}`, `${v('x')}<sup>${p * q}</sup>`]);
        return Q('Equivalent expressions', 'Exponent rules & radicals', 'Medium', { prompt: `For ${v('x')} > 0, which expression is equivalent to ${v('x')}<sup>${p}/${q}</sup>?`, ...m,
          explanation: `A fractional exponent ${v('m')}/${v('n')} means "take the ${v('n')}th root of ${v('x')}<sup>${v('m')}</sup>." The denominator ${q} is the root and the numerator ${p} is the power: <b>${root(p, q)}</b>.` });
      }
      const a = t.pick([2, 3, 5]); const b = t.int(2, 4); const k = t.int(2, 5);
      const base = a ** b; // (a^b)^x = a^(k)  → find x with a^(bx) = a^(k·b)? use 4^x = 2^(k)
      const total = b * k;
      return Q('Equivalent expressions', 'Exponent rules & radicals', 'Hard', { prompt: `If ${base}<sup>${v('x')}</sup> = ${a}<sup>${total}</sup>, what is the value of ${v('x')}?`, ...spr(k),
        explanation: `Rewrite with the same base: ${base} = ${a}<sup>${b}</sup>, so ${base}<sup>${v('x')}</sup> = ${a}<sup>${b}${v('x')}</sup>. Set the exponents equal: ${b}${v('x')} = ${total}, so ${v('x')} = <b>${k}</b>.` });
    },
    (t) => { // rational expressions
      const kind = t.int(0, 2);
      if (kind === 0) {
        const a = t.int(1, 9); const b = t.int(1, 9); const h = t.nonzero(-6, 6);
        const den = `${shift(h)}`;
        const c = mc(t, `${a + b}/(${den})`, [`${a + b}/(2${v('x')}${sgn(-2 * h)})`, `${a * b}/(${den})`, `${a + b}/(${den})<sup>2</sup>`]);
        return Q('Equivalent expressions', 'Rational expressions', 'Easy', { prompt: `For ${v('x')} ≠ ${num(h)}, which expression is equivalent to ${a}/(${den}) + ${b}/(${den})?`, ...c,
          explanation: `The fractions already share the denominator ${den}, so add the numerators and keep the denominator: <b>${a + b}/(${den})</b>. Don't add the denominators.` });
      }
      if (kind === 1) {
        const r = t.int(1, 9);
        const c = mc(t, `${v('x')} + ${r}`, [`${v('x')} − ${r}`, `${v('x')}`, `${sq('x')} + ${r}`]);
        return Q('Equivalent expressions', 'Rational expressions', 'Medium', { prompt: `For ${v('x')} ≠ ${r}, which expression is equivalent to (${sq('x')} − ${r * r}) / (${v('x')} − ${r})?`, ...c,
          explanation: `Factor the numerator as a difference of squares: (${v('x')} − ${r})(${v('x')} + ${r}). Cancel the common factor (${v('x')} − ${r}) to get <b>${v('x')} + ${r}</b>.` });
      }
      const a = t.int(1, 6); const b = t.int(1, 6);
      const c = mc(t, `(${a + b}${v('x')} + ${a})/(${v('x')}(${v('x')} + 1))`, [`${a + b}/(2${v('x')} + 1)`, `${a + b}/(${v('x')}(${v('x')} + 1))`, `(${a + b}${v('x')} + ${b})/(${v('x')}(${v('x')} + 1))`]);
      return Q('Equivalent expressions', 'Rational expressions', 'Hard', { prompt: `For ${v('x')} > 0, which expression is equivalent to ${a}/${v('x')} + ${b}/(${v('x')} + 1)?`, ...c,
        explanation: `Use the common denominator ${v('x')}(${v('x')} + 1): ${a}(${v('x')} + 1)/(${v('x')}(${v('x')} + 1)) + ${b}${v('x')}/(${v('x')}(${v('x')} + 1)) = (${a}${v('x')} + ${a} + ${b}${v('x')})/(${v('x')}(${v('x')} + 1)) = <b>(${a + b}${v('x')} + ${a})/(${v('x')}(${v('x')} + 1))</b>.` });
    },
    (t) => { // discriminant / number of solutions
      const kind = t.int(0, 2);
      if (kind === 0) {
        const b = t.nonzero(-9, 9); const type = t.pick(['two', 'one', 'zero']);
        let c; if (type === 'one') { if (b % 2) return null; c = (b * b) / 4; } else if (type === 'two') c = Math.floor((b * b) / 4) - t.int(1, 12); else c = Math.floor((b * b) / 4) + t.int(1, 12);
        const ans = { two: 'Exactly two', one: 'Exactly one', zero: 'Zero' }[type];
        const m = mc(t, ans, ['Zero', 'Exactly one', 'Exactly two', 'Infinitely many'].filter((x) => x !== ans));
        const D = b * b - 4 * c;
        return Q('Nonlinear equations & systems', 'Number of solutions & the discriminant', 'Medium', { prompt: `How many distinct real solutions does the equation ${quad(b, c)} = 0 have?`, ...m, desmos: [`y=${lquad(b, c)}`],
          explanation: `Use the discriminant ${v('b')}<sup>2</sup> − 4${v('ac')} = ${par(b)}<sup>2</sup> − 4(1)(${num(c)}) = ${num(D)}. ${D > 0 ? 'Positive' : D === 0 ? 'Zero' : 'Negative'} means <b>${ans.toLowerCase()}</b> real solution${type === 'one' ? '' : 's'}.<br><b>Desmos:</b> count where the parabola touches the ${v('x')}-axis.` });
      }
      if (kind === 1) {
        const k = t.int(1, 9);
        return Q('Nonlinear equations & systems', 'Number of solutions & the discriminant', 'Hard', { how: DS.slider(`y=x^2+bx+${k * k}`, 'b', 1, `Drag b to the right. The parabola drops until it just touches the x-axis at one point; that happens at <b>b = ${2 * k}</b>. Past that it crosses twice.`, { line: `b^2-4\\cdot${k * k}\\sim0`, val: 2 * k }), prompt: `In the equation ${sq('x')} + ${v('b')}${v('x')} + ${k * k} = 0, ${v('b')} is a positive constant. If the equation has exactly one real solution, what is the value of ${v('b')}?`, ...spr(2 * k),
          explanation: `Exactly one solution means the discriminant is 0: ${v('b')}<sup>2</sup> − 4(1)(${k * k}) = 0, so ${v('b')}<sup>2</sup> = ${4 * k * k} and ${v('b')} = <b>${2 * k}</b> (positive).` });
      }
      const h = t.nonzero(-8, 8);
      return Q('Nonlinear equations & systems', 'Number of solutions & the discriminant', 'Medium', { how: DS.slider(`y=x^2${SL(-2 * h)}x+c`, 'c', 0, `Drag c until the parabola just <b>touches</b> the x-axis at one point (its vertex sits on the axis). That happens at <b>c = ${h * h}</b>. Smaller c crosses twice; larger c misses.`, { line: `(${-2 * h})^2-4c\\sim0`, val: h * h }), prompt: `For what value of ${v('c')} does the equation ${sq('x')}${sgn(-2 * h)}${v('x')} + ${v('c')} = 0 have exactly one real solution?`, ...spr(h * h),
        explanation: `Discriminant = 0: ${par(-2 * h)}<sup>2</sup> − 4${v('c')} = 0, so ${4 * h * h} = 4${v('c')} and ${v('c')} = <b>${h * h}</b>. (Then the left side is the perfect square (${shift(h)})<sup>2</sup>.)` });
    },
    (t) => { // rational equations
      if (t.r() < 0.5) {
        const x = t.int(-5, 9); const a = t.nonzero(-6, 6); const k = t.int(2, 5); if (x + a === 0) return null; const n = k * (x + a);
        return Q('Nonlinear equations & systems', 'Radical & rational equations', 'Medium', { how: DS.solve(`\\frac{${n}}{t${SL(a)}}`, `${k}`, x, { p: 't' }), prompt: `What value of ${v('x')} satisfies the equation ${n}/(${v('x')}${sgn(a)}) = ${k}?`, ...spr(x),
          explanation: `Multiply both sides by (${v('x')}${sgn(a)}): ${n} = ${k}(${v('x')}${sgn(a)}). Then ${v('x')}${sgn(a)} = ${n / k}, so ${v('x')} = <b>${num(x)}</b>.` });
      }
      const k = t.int(2, 5); const a = t.int(1, 6); const x = (k * a) / (k - 1);
      if (!Number.isInteger(x)) return null;
      return Q('Nonlinear equations & systems', 'Radical & rational equations', 'Hard', { how: DS.solve(`\\frac{t}{t-${a}}`, `${k}`, x, { p: 't' }), prompt: `What is the solution to the equation ${v('x')}/(${v('x')} − ${a}) = ${k}?`, ...spr(x),
        explanation: `Multiply both sides by (${v('x')} − ${a}): ${v('x')} = ${k}${v('x')} − ${k * a}. Then ${k * a} = ${k - 1}${v('x')}, so ${v('x')} = <b>${x}</b>. Check that it doesn't make the denominator 0: ${x} − ${a} = ${x - a} ✓.` });
    },
    (t) => { // absolute value equations
      const kind = t.int(0, 2);
      if (kind === 0) {
        const a = t.nonzero(-9, 9); const b = t.int(1, 12);
        return Q('Nonlinear equations & systems', 'Absolute value equations', 'Medium', { how: DS.graph([`y=\\left|x${SL(-a)}\\right|`, `y=${b}`], `Click both crossings: x = ${a - b} and x = ${a + b}. Their sum is <b>${2 * a}</b>.`), prompt: `What is the sum of the solutions to the equation |${shift(a)}| = ${b}?`, ...spr(2 * a),
          explanation: `|${shift(a)}| = ${b} means ${shift(a)} = ${b} or ${shift(a)} = −${b}, so ${v('x')} = ${num(a + b)} or ${v('x')} = ${num(a - b)}. The sum is <b>${num(2 * a)}</b>.` });
      }
      if (kind === 1) {
        const a = t.int(2, 5); const x = t.int(1, 10); const c = t.int(-9, 9); const b = Math.abs(a * x + c);
        if (a * x + c <= 0) return null;
        return Q('Nonlinear equations & systems', 'Absolute value equations', 'Easy', { how: DS.graph([`y=\\left|${a}x${SL(c)}\\right|`, `y=${b}`], `Click both crossings. The one with positive x is <b>(${x}, ${b})</b>.`), prompt: `What is the positive solution to the equation |${poly([a, 'x'], [c, ''])}| = ${b}?`, ...spr(x),
          explanation: `Split into two cases: ${poly([a, 'x'], [c, ''])} = ${b} gives ${v('x')} = ${x}; ${poly([a, 'x'], [c, ''])} = −${b} gives ${v('x')} = ${fracHtml(-b - c, a)}. The positive solution is <b>${x}</b>.` });
      }
      const a = t.nonzero(-6, 6); const b = t.int(1, 9);
      const m = mc(t, 'Zero', ['Exactly one', 'Exactly two', 'Infinitely many']);
      return Q('Nonlinear equations & systems', 'Absolute value equations', 'Hard', { prompt: `How many solutions does the equation |${shift(a)}| + ${b} = ${b - t.int(1, 5)} have?`, ...m,
        explanation: `Subtract ${b}: the absolute value would have to equal a <b>negative</b> number. An absolute value is never negative, so there are <b>zero</b> solutions.` });
    },
    (t) => { // composing functions
      const a = t.nonzero(-4, 5); const b = t.int(-8, 8); const c = t.int(-6, 6); const k = t.nonzero(-4, 4);
      const g = `${sq('x')}${c ? sgn(c) : ''}`;
      if (t.r() < 0.6) {
        const val = a * (k * k + c) + b;
        return Q('Nonlinear functions', 'Evaluating & composing functions', 'Medium', { prompt: `The functions ${v('f')} and ${v('g')} are defined by ${v('f')}(${v('x')}) = ${poly([a, 'x'], [b, ''])} and ${v('g')}(${v('x')}) = ${g}. What is the value of ${v('f')}(${v('g')}(${num(k)}))?`, ...spr(val),
          desmos: [`f(x)=${lpoly([a, 'x'], [b, ''])}`, `g(x)=x^2${c ? (c > 0 ? `+${c}` : c) : ''}`, `f(g(${k}))`],
          explanation: `Work from the inside out: ${v('g')}(${num(k)}) = ${par(k)}<sup>2</sup>${c ? sgn(c) : ''} = ${k * k + c}. Then ${v('f')}(${k * k + c}) = ${num(a)}(${k * k + c})${sgn(b)} = <b>${num(val)}</b>.` });
      }
      const exp = (A, B) => `${A === 1 ? '' : A === -1 ? '−' : num(A)}${sq('x')}${B ? sgn(B) : ''}`;
      const right = exp(a, a * c + b);
      const m = mc(t, right, [exp(a, c + b), `${poly([a, 'x'], [b, ''])}<sup>2</sup>${c ? sgn(c) : ''}`, exp(a * a, c + b)]);
      return Q('Nonlinear functions', 'Evaluating & composing functions', 'Hard', { prompt: `The functions ${v('f')} and ${v('g')} are defined by ${v('f')}(${v('x')}) = ${poly([a, 'x'], [b, ''])} and ${v('g')}(${v('x')}) = ${g}. Which expression is equivalent to ${v('f')}(${v('g')}(${v('x')}))?`, ...m,
        explanation: `Replace ${v('x')} in ${v('f')} with the whole expression ${v('g')}(${v('x')}): ${num(a)}(${g})${sgn(b)} = ${exp(a, a * c)}${sgn(b)} = <b>${right}</b>.` });
    },
    (t) => { // graphs of quadratics
      const kind = t.int(0, 2);
      if (kind === 0) {
        let p; let q; do { p = t.int(-8, 8); q = t.int(-8, 8); } while (p === q || (p + q) % 2);
        const a = t.pick([1, 2, -1, 3, -2]);
        return Q('Nonlinear functions', 'Graphs of quadratics', 'Medium', { prompt: `The function ${v('f')} is defined by ${v('f')}(${v('x')}) = ${a === 1 ? '' : a === -1 ? '−' : num(a)}(${shift(p)})(${shift(q)}). In the ${v('xy')}-plane, the graph of ${v('y')} = ${v('f')}(${v('x')}) is a parabola. What is the ${v('x')}-coordinate of its vertex?`, ...spr((p + q) / 2),
          desmos: [`f(x)=${a}(x-${p})(x-${q})`.replace(/--/g, '+')],
          explanation: `The ${v('x')}-intercepts are ${num(p)} and ${num(q)}. A parabola is symmetric, so the vertex sits halfway between them: (${num(p)} + ${par(q)}) ÷ 2 = <b>${num((p + q) / 2)}</b>.` });
      }
      if (kind === 1) {
        const h = t.nonzero(-7, 7); const c = t.int(-12, 12); const b = -2 * h;
        return Q('Nonlinear functions', 'Graphs of quadratics', 'Medium', { prompt: `In the ${v('xy')}-plane, the graph of ${v('y')} = ${quad(b, c)} is a parabola. What is the ${v('x')}-coordinate of the vertex of the parabola?`, ...spr(h),
          desmos: [`y=${lquad(b, c)}`],
          explanation: `For ${v('y')} = ${v('a')}${sq('x')} + ${v('b')}${v('x')} + ${v('c')}, the vertex is at ${v('x')} = −${v('b')}/(2${v('a')}) = −${par(b)}/2 = <b>${num(h)}</b>.<br><b>Desmos:</b> graph it and click the vertex.` });
      }
      const a = t.nonzero(-3, 3); const b = t.int(-9, 9); const c = t.int(-15, 15);
      const m = mc(t, `(0, ${num(c)})`, [`(${num(c)}, 0)`, `(0, ${num(b)})`, `(0, ${num(a)})`]);
      return Q('Nonlinear functions', 'Graphs of quadratics', 'Easy', { prompt: `What is the ${v('y')}-intercept of the graph of ${v('y')} = ${a === 1 ? '' : a === -1 ? '−' : num(a)}${sq('x')}${b ? term(b, 'x', false) : ''}${c ? sgn(c) : ''} in the ${v('xy')}-plane?`, ...m,
        explanation: `The ${v('y')}-intercept is where ${v('x')} = 0. Every term with ${v('x')} becomes 0, leaving the constant: <b>(0, ${num(c)})</b>.` });
    },
    (t) => { // function transformations
      const kind = t.int(0, 4);
      if (kind === 0) {
        const h = t.nonzero(-6, 6); const k = t.nonzero(-7, 7);
        const g = (hh, kk) => `${v('g')}(${v('x')}) = (${shift(hh)})<sup>2</sup>${sgn(kk)}`;
        const c = mc(t, g(h, k), [g(-h, k), g(h, -k), g(k, h)]);
        return Q('Nonlinear functions', 'Function transformations', 'Medium', { prompt: `The function ${v('f')} is defined by ${v('f')}(${v('x')}) = ${sq('x')}. The graph of ${v('y')} = ${v('g')}(${v('x')}) is the graph of ${v('y')} = ${v('f')}(${v('x')}) shifted ${Math.abs(h)} units ${h > 0 ? 'right' : 'left'} and ${Math.abs(k)} units ${k > 0 ? 'up' : 'down'}. Which equation defines ${v('g')}?`, ...c,
          desmos: ['f(x)=x^2', `g(x)=f(x${h > 0 ? `-${h}` : `+${-h}`})${k > 0 ? '+' : ''}${k}`],
          explanation: `A horizontal shift goes <b>inside</b> the function with the opposite sign: ${h > 0 ? 'right' : 'left'} ${Math.abs(h)} means ${v('x')} → ${shift(h)}. A vertical shift goes <b>outside</b>: ${k > 0 ? 'up' : 'down'} ${Math.abs(k)} means ${k > 0 ? '+' : '−'} ${Math.abs(k)}. So <b>${g(h, k)}</b>.` });
      }
      if (kind === 1) {
        const a = t.pick([1, 2, 3]); const h0 = t.int(-5, 5); const k0 = t.int(-8, 8); const h = t.nonzero(-4, 4); const k = t.nonzero(-6, 6);
        const ask = t.r() < 0.5 ? 'min' : 'x';
        return Q('Nonlinear functions', 'Function transformations', 'Hard', { prompt: `The function ${v('f')} is defined by ${v('f')}(${v('x')}) = ${vertexForm(a, h0, k0)}. The function ${v('g')} is defined by ${v('g')}(${v('x')}) = ${v('f')}(${h > 0 ? `${v('x')} + ${h}` : `${v('x')} − ${-h}`})${sgn(k)}. ${ask === 'min' ? `What is the minimum value of ${v('g')}(${v('x')})?` : `For what value of ${v('x')} does ${v('g')}(${v('x')}) reach its minimum?`}`, ...spr(ask === 'min' ? k0 + k : h0 - h),
          desmos: [`f(x)=${a === 1 ? '' : a}(x${h0 > 0 ? `-${h0}` : h0 < 0 ? `+${-h0}` : ''})^2${k0 ? (k0 > 0 ? `+${k0}` : k0) : ''}`, `g(x)=f(x${h > 0 ? `+${h}` : `-${-h}`})${k > 0 ? '+' : ''}${k}`],
          explanation: `${v('f')} has its vertex (minimum) at (${num(h0)}, ${num(k0)}). Replacing ${v('x')} with ${h > 0 ? `${v('x')} + ${h}` : `${v('x')} − ${-h}`} shifts the graph ${Math.abs(h)} units ${h > 0 ? 'left' : 'right'}, and ${k > 0 ? 'adding' : 'subtracting'} ${Math.abs(k)} shifts it ${k > 0 ? 'up' : 'down'}. The new vertex is (${num(h0 - h)}, ${num(k0 + k)}), so ${ask === 'min' ? `the minimum value is <b>${num(k0 + k)}</b>` : `the minimum occurs at ${v('x')} = <b>${num(h0 - h)}</b>`}.` });
      }
      if (kind === 2) {
        const a = t.int(-6, 6); const b = t.int(-8, 8); const h = t.nonzero(-5, 5); const k = t.nonzero(-6, 6);
        const P = (x, y) => `(${num(x)}, ${num(y)})`;
        const c = mc(t, P(a + h, b + k), [P(a - h, b + k), P(a + h, b - k), P(a + k, b + h)]);
        return Q('Nonlinear functions', 'Function transformations', 'Medium', { prompt: `The point ${P(a, b)} lies on the graph of ${v('y')} = ${v('f')}(${v('x')}) in the ${v('xy')}-plane. Which point must lie on the graph of ${v('y')} = ${v('f')}(${shift(h)})${sgn(k)}?`, ...c,
          explanation: `${v('f')}(${shift(h)}) moves every point ${Math.abs(h)} units ${h > 0 ? 'right' : 'left'} (add ${num(h)} to ${v('x')}), and ${sgn(k).trim()} moves it ${Math.abs(k)} units ${k > 0 ? 'up' : 'down'} (add ${num(k)} to ${v('y')}). So ${P(a, b)} → <b>${P(a + h, b + k)}</b>.` });
      }
      if (kind === 3) {
        const a = t.nonzero(-7, 7); const b = t.nonzero(-9, 9); const refl = t.pick(['x', 'y']);
        const P = (x, y) => `(${num(x)}, ${num(y)})`; const right = refl === 'x' ? P(a, -b) : P(-a, b);
        const c = mc(t, right, [refl === 'x' ? P(-a, b) : P(a, -b), P(-a, -b), P(b, a)]);
        return Q('Nonlinear functions', 'Function transformations', 'Medium', { prompt: `The point ${P(a, b)} lies on the graph of ${v('y')} = ${v('f')}(${v('x')}). The function ${v('g')} is defined by ${v('g')}(${v('x')}) = ${refl === 'x' ? `−${v('f')}(${v('x')})` : `${v('f')}(−${v('x')})`}. Which point must lie on the graph of ${v('y')} = ${v('g')}(${v('x')})?`, ...c,
          explanation: refl === 'x' ? `−${v('f')}(${v('x')}) negates every <b>output</b>, reflecting the graph across the ${v('x')}-axis: ${P(a, b)} → <b>${right}</b>.` : `${v('f')}(−${v('x')}) negates every <b>input</b>, reflecting the graph across the ${v('y')}-axis: ${P(a, b)} → <b>${right}</b>.` });
      }
      const s = t.pick([2, 3, 4, -2, 0.5]); const c0 = t.int(-5, 5); const val = t.nonzero(-9, 9);
      return Q('Nonlinear functions', 'Function transformations', 'Easy', { prompt: `For the function ${v('f')}, ${v('f')}(${num(c0)}) = ${num(val)}. If ${v('g')}(${v('x')}) = ${s === 0.5 ? '(1/2)' : num(s)}${v('f')}(${v('x')}), what is the value of ${v('g')}(${num(c0)})?`, ...spr(s * val),
        explanation: `${v('g')} multiplies each output of ${v('f')} by ${s === 0.5 ? '1/2' : num(s)} (a vertical ${Math.abs(s) >= 1 ? 'stretch' : 'shrink'}${s < 0 ? ' and reflection' : ''}): ${v('g')}(${num(c0)}) = ${s === 0.5 ? '(1/2)' : num(s)} × ${par(val)} = <b>${num(s * val)}</b>.` });
    },
  ];
  // ---------- Problem-Solving & Data Analysis ----------
  const fmtN2 = (n) => grp(n);
  const psdaSubs = [
    (t) => { // unit conversion
      const kind = t.int(0, 2);
      if (kind === 0) {
        const mph = t.pick([15, 30, 45, 60, 75]); const fps = (mph * 22) / 15;
        return Q('Ratios, rates & proportions', 'Unit conversion', 'Hard', { prompt: `A car is traveling at a constant speed of ${fps} feet per second. What is this speed in miles per hour? (1 mile = 5,280 feet)`, ...spr(mph),
          explanation: `${fps} ft/s × 3,600 s/hr = ${fmtN2(fps * 3600)} ft/hr. Divide by 5,280 ft/mile: ${fmtN2(fps * 3600)} ÷ 5,280 = <b>${mph}</b> miles per hour. Set the units up so the ones you don't want cancel.` });
      }
      if (kind === 1) {
        const [big, small, f] = t.pick([['feet', 'inches', 12], ['yards', 'feet', 3], ['meters', 'centimeters', 100], ['kilograms', 'grams', 1000], ['hours', 'minutes', 60]]);
        const n = t.int(2, 40) * (f >= 100 ? 1 : 1);
        return Q('Ratios, rates & proportions', 'Unit conversion', 'Easy', { prompt: `How many ${small} are in ${n} ${big}?`, ...mcNum(t, n * f, [n + f, Math.round((n / f) * 100) / 100, n * f * 10]),
          explanation: `Each of the ${big} is ${f} ${small}, so ${n} × ${f} = <b>${fmtN2(n * f)}</b> ${small}.` });
      }
      const gpm = t.int(2, 12); const hrs = t.int(2, 6); const G = gpm * 60 * hrs;
      return Q('Ratios, rates & proportions', 'Unit conversion', 'Medium', { prompt: `A pump moves water at a constant rate of ${gpm} gallons per minute. How many hours will it take the pump to move ${fmtN2(G)} gallons?`, ...spr(hrs),
        explanation: `${fmtN2(G)} ÷ ${gpm} = ${fmtN2(G / gpm)} minutes. Convert to hours: ${fmtN2(G / gpm)} ÷ 60 = <b>${hrs}</b> hours.` });
    },
    (t) => { // scale & density
      const kind = t.int(0, 2);
      if (kind === 0) {
        const s = t.pick([10, 20, 25, 40, 50]); const d = t.pick([1.5, 2, 2.5, 3, 3.5, 4, 6]);
        return Q('Ratios, rates & proportions', 'Scale & density', 'Easy', { prompt: `On a map, 1 inch represents ${s} miles. Two towns are ${d} inches apart on the map. What is the actual distance between the towns, in miles?`, ...spr(s * d),
          explanation: `Multiply the map distance by the scale: ${d} × ${s} = <b>${s * d}</b> miles.` });
      }
      if (kind === 1) {
        const den = t.pick([2, 3, 5, 8, 11]); const e = t.int(2, 5);
        return Q('Ratios, rates & proportions', 'Scale & density', 'Medium', { prompt: `A metal has a density of ${den} grams per cubic centimeter. What is the mass, in grams, of a solid cube of this metal with edges of length ${e} centimeters?`, ...spr(den * e ** 3),
          explanation: `Volume = ${e}<sup>3</sup> = ${e ** 3} cm<sup>3</sup>. Mass = density × volume = ${den} × ${e ** 3} = <b>${den * e ** 3}</b> grams.` });
      }
      const area = t.int(4, 30) * 5; const dens = t.int(20, 400);
      return Q('Ratios, rates & proportions', 'Scale & density', 'Medium', { how: DS.calc([`${area}\\cdot${dens}`], area * dens), prompt: `A county has an area of ${area} square miles and a population density of ${dens} people per square mile. What is the population of the county?`, ...spr(area * dens),
        explanation: `Population = density × area = ${dens} × ${area} = <b>${fmtN2(area * dens)}</b>.` });
    },
    (t) => { // reverse & successive percents
      const kind = t.int(0, 2);
      if (kind === 0) {
        const P = t.int(4, 40) * 10; const r = t.pick([10, 20, 25, 30, 40, 50]); const sale = P * (1 - r / 100);
        return Q('Percentages', 'Reverse & successive percents', 'Medium', { how: DS.solve(`${1 - r / 100}p`, `${sale}`, P, { p: 'p' }), prompt: `After a ${r}% discount, the sale price of a jacket is ${money(sale)}. What was the original price, in dollars?`, ...spr(P),
          explanation: `The sale price is ${100 - r}% of the original: ${(100 - r) / 100}${v('p')} = ${sale}, so ${v('p')} = ${sale} ÷ ${(100 - r) / 100} = <b>${P}</b>. Adding ${r}% back to ${sale} is a trap: the discount was ${r}% of the original, not of the sale price.` });
      }
      if (kind === 1) {
        const r = t.pick([10, 20, 25, 30, 40, 50]);
        const res = Math.round((1 + r / 100) * (1 - r / 100) * 10000) / 100;
        return Q('Percentages', 'Reverse & successive percents', 'Hard', { how: DS.calc([`(${1 + r / 100})(${1 - r / 100})\\cdot100`], res), prompt: `The price of a stock increased by ${r}% and then decreased by ${r}%. The final price is what percent of the original price?`, ...spr(res),
          explanation: `Multiply the factors: ${1 + r / 100} × ${1 - r / 100} = ${res / 100}, so the final price is <b>${res}</b>% of the original. The ${r}% decrease applies to the larger price, so it doesn't return to 100%.` });
      }
      const a = t.pick([120, 150, 200, 250, 80]); const b = t.pick([20, 40, 50, 60, 75]); const ans = (a * b) / 100;
      return Q('Percentages', 'Reverse & successive percents', 'Hard', { prompt: `The number ${v('p')} is ${a}% of ${v('q')}, and ${v('q')} is ${b}% of ${v('r')}. The number ${v('p')} is what percent of ${v('r')}?`, ...spr(ans),
        explanation: `${v('p')} = ${a / 100}${v('q')} and ${v('q')} = ${b / 100}${v('r')}, so ${v('p')} = ${a / 100} × ${b / 100}${v('r')} = ${ans / 100}${v('r')}. That is <b>${ans}</b>%.` });
    },
    (t) => { // spread & outliers
      const kind = t.int(0, 2);
      if (kind === 0) {
        const vals = Array.from({ length: 7 }, () => t.int(10, 60)); const lo = Math.min(...vals); const hi = Math.max(...vals);
        return Q('One-variable data', 'Spread & outliers', 'Easy', { how: DS.calc([`\\max([${vals.join(',')}])-\\min([${vals.join(',')}])`], hi - lo), prompt: `What is the range of the data set ${vals.join(', ')}?`, ...spr(hi - lo),
          explanation: `Range = greatest value − least value = ${hi} − ${lo} = <b>${hi - lo}</b>.` });
      }
      if (kind === 1) {
        const base = Array.from({ length: 6 }, () => t.int(20, 30)); const out = t.int(80, 120);
        const m = mc(t, 'The mean will decrease more than the median.', ['The median will decrease more than the mean.', 'The mean and median will decrease by the same amount.', 'Neither the mean nor the median will change.']);
        return Q('One-variable data', 'Spread & outliers', 'Medium', { how: DS.calc([`\\operatorname{mean}([${[...base, out].join(',')}])`, `\\operatorname{mean}([${base.join(',')}])`, `\\operatorname{median}([${[...base, out].join(',')}])`, `\\operatorname{median}([${base.join(',')}])`], Math.round((base.slice().sort((p, q) => p - q)[2] + base.slice().sort((p, q) => p - q)[3]) / 2 * 1000) / 1000, 'Compare the mean and median with and without the outlier: the mean drops a lot, the median barely moves. The last line shows the new median:'), prompt: `A data set consists of the values ${t.shuffle([...base, out]).join(', ')}. If the value ${out} is removed from the data set, which statement is true?`, ...m,
          explanation: `${out} is an <b>outlier</b>, far above the other values. The mean uses every value, so removing ${out} pulls it down a lot. The median only depends on the middle value(s), which barely move. So the <b>mean decreases more</b>.` });
      }
      const c = t.int(20, 60); const tight = [c - 1, c, c, c + 1, c, c - 1, c + 1]; const wide = [c - 15, c - 8, c, c, c, c + 8, c + 15];
      const m = mc(t, 'Data set B', ['Data set A', 'The standard deviations are equal.', 'There is not enough information to compare them.']);
      return Q('One-variable data', 'Spread & outliers', 'Medium', { prompt: `Data set A: ${tight.join(', ')}<br>Data set B: ${wide.join(', ')}<br>Both data sets have the same mean. Which data set has the greater standard deviation?`, ...m,
        explanation: `Standard deviation measures how spread out values are from the mean. Data set B's values sit much farther from ${c} than data set A's, so <b>data set B</b> has the greater standard deviation. No calculation needed.` });
    },
    (t) => { // data in tables & plots
      const vals = t.shuffle([...new Set(Array.from({ length: 6 }, () => t.int(1, 9)))]).slice(0, 4).sort((a, b) => a - b);
      if (vals.length < 4) return null;
      const freq = vals.map(() => t.int(1, 6)); const n = freq.reduce((s, x) => s + x, 0);
      const table = `<table class="data-table"><thead><tr><th>Value</th>${vals.map((x) => `<td>${x}</td>`).join('')}</tr></thead><tbody><tr><th>Frequency</th>${freq.map((x) => `<td>${x}</td>`).join('')}</tr></tbody></table>`;
      const list = vals.flatMap((x, i) => Array(freq[i]).fill(x));
      if (t.r() < 0.5) {
        const sum = list.reduce((s, x) => s + x, 0); const mean = sum / n;
        if (!Number.isInteger(mean * 10)) return null;
        return Q('One-variable data', 'Data in tables & plots', 'Medium', { how: DS.calc([`\\operatorname{mean}([${list.join(',')}])`], mean, 'List every value as many times as its frequency:'), prompt: `${table}The frequency table summarizes a data set. What is the mean of the data set?`, ...spr(mean),
          explanation: `Multiply each value by its frequency and add: ${vals.map((x, i) => `${x}·${freq[i]}`).join(' + ')} = ${sum}. There are ${freq.join(' + ')} = ${n} values, so the mean is ${sum} ÷ ${n} = <b>${mean}</b>.` });
      }
      if (n % 2 === 0) return null;
      const med = list[(n - 1) / 2];
      return Q('One-variable data', 'Data in tables & plots', 'Medium', { how: DS.calc([`\\operatorname{median}([${list.join(',')}])`], med, 'List every value as many times as its frequency:'), prompt: `${table}The frequency table summarizes a data set. What is the median of the data set?`, ...spr(med),
        explanation: `There are ${n} values, so the median is value number ${(n + 1) / 2} in order. Count through the frequencies: the ${(n + 1) / 2}th value is <b>${med}</b>.` });
    },
    (t) => { // linear vs. exponential
      const kind = t.int(0, 1);
      const r = t.int(2, 9); const N = t.pick([100, 200, 500, 1000, 2500]);
      const lin = t.r() < 0.5;
      const desc = lin ? `increases by ${r * 10} each year` : `increases by ${r}% each year`;
      if (kind === 0) {
        const m = mc(t, lin ? 'Increasing linear' : 'Increasing exponential', ['Increasing linear', 'Increasing exponential', 'Decreasing linear', 'Decreasing exponential'].filter((x) => x !== (lin ? 'Increasing linear' : 'Increasing exponential')));
        return Q('Two-variable data', 'Linear vs. exponential', 'Easy', { prompt: `The number of members of an online group was ${N} at the start of 2020 and ${desc}. Which type of model best describes the number of members over time?`, ...m,
          explanation: lin ? `Adding the <b>same amount</b> (${r * 10}) each year is a constant rate of change: <b>increasing linear</b>.` : `Growing by the <b>same percent</b> (${r}%) each year multiplies by ${1 + r / 100} each year: <b>increasing exponential</b>.` });
      }
      const xs = [0, 1, 2, 3]; const g = t.pick([2, 3]); const d = t.int(3, 12);
      const ys = lin ? xs.map((x) => N / 100 + d * x) : xs.map((x) => (N / 100) * g ** x);
      const table = htmlTable(v('x'), v('y'), xs, ys);
      const m = mc(t, lin ? 'Linear, because y increases by the same amount each time x increases by 1' : `Exponential, because y is multiplied by ${g} each time x increases by 1`, [lin ? `Exponential, because y is multiplied by ${g} each time x increases by 1` : 'Linear, because y increases by the same amount each time x increases by 1', 'Linear, because x increases by 1 each time', 'Neither, because the values of y are all positive']);
      return Q('Two-variable data', 'Linear vs. exponential', 'Medium', { prompt: `${table}Which statement best describes the relationship between ${v('x')} and ${v('y')} in the table?`, ...m,
        explanation: `Look at how ${v('y')} changes: ${ys.join(' → ')}. ${lin ? `It goes up by ${d} each time, a constant difference: <b>linear</b>.` : `Each value is ${g} times the one before, a constant ratio: <b>exponential</b>.`}` });
    },
    (t) => { // simple probability
      const kind = t.int(0, 1);
      if (kind === 0) {
        const r = t.int(2, 12); const b = t.int(2, 12); const g = t.int(2, 12); const all = r + b + g; const [col, n] = t.pick([['red', r], ['blue', b], ['green', g]]);
        const m = mc(t, frac(n, all), [frac(n, all - n), frac(1, 3), frac(all - n, all)]);
        return Q('Probability', 'Simple probability', 'Easy', { how: DS.calc([`\\frac{${n}}{${all}}`], Math.round((n / all) * 1000) / 1000, 'Favorable ÷ total. Compare the decimal with each choice:'), prompt: `A bag contains ${r} red marbles, ${b} blue marbles, and ${g} green marbles. If one marble is selected at random, what is the probability that it is ${col}?`, ...m,
          explanation: `There are ${r} + ${b} + ${g} = ${all} marbles, and ${n} are ${col}, so the probability is ${frac(n, all) === `${n}/${all}` ? '' : `${n}/${all} = `}<b>${frac(n, all)}</b>.` });
      }
      const sides = t.pick([6, 8, 10, 12]); const k = t.int(2, sides - 2); const n = sides - k;
      const m = mc(t, frac(n, sides), [frac(k, sides), frac(n + 1, sides), frac(n, sides + 1)]);
      return Q('Probability', 'Simple probability', 'Easy', { how: DS.calc([`\\frac{${n}}{${sides}}`], Math.round((n / sides) * 1000) / 1000, 'Favorable faces ÷ all faces. Compare the decimal with each choice:'), prompt: `A fair ${sides}-sided die has faces numbered 1 through ${sides}. If the die is rolled once, what is the probability of rolling a number greater than ${k}?`, ...m,
        explanation: `The numbers greater than ${k} are ${k + 1} through ${sides}: that's ${n} outcomes out of ${sides}, so the probability is <b>${frac(n, sides)}</b>.` });
    },
    (t) => { // two-way tables (fraction of the whole)
      const [g1, g2] = t.pick(GROUPS); const [p1, p2] = t.pick(PREFS);
      const a = t.int(8, 60); const b = t.int(8, 60); const c = t.int(8, 60); const d = t.int(8, 60); const all = a + b + c + d;
      const table = `<table class="data-table"><thead><tr><th></th><th>Prefer ${p1}</th><th>Prefer ${p2}</th><th>Total</th></tr></thead><tbody><tr><td>${cap(g1)}</td><td>${a}</td><td>${b}</td><td>${a + b}</td></tr><tr><td>${cap(g2)}</td><td>${c}</td><td>${d}</td><td>${c + d}</td></tr><tr><td>Total</td><td>${a + c}</td><td>${b + d}</td><td>${all}</td></tr></tbody></table>`;
      if (t.r() < 0.5) {
        const m = mc(t, frac(d, all), [frac(d, c + d), frac(d, b + d), frac(c + d, all)]);
        return Q('Probability', 'Two-way tables', 'Medium', { prompt: `${table}The table shows the results of a survey. If one person is chosen at random from all the people surveyed, what is the probability that the person is one of the ${g2} who prefer ${p2}?`, ...m,
          explanation: `"From all the people surveyed" means the denominator is the grand total, ${all}. The cell for ${g2} who prefer ${p2} is ${d}, so the probability is <b>${frac(d, all)}</b>.` });
      }
      const m = mc(t, frac(c, a + c), [frac(c, c + d), frac(c, all), frac(a, a + c)]);
      return Q('Probability', 'Two-way tables', 'Hard', { how: DS.calc([`\\frac{${c}}{${a + c}}`], Math.round((c / (a + c)) * 1000) / 1000, 'Only the column you are told about counts in the denominator. Compare the decimal with each choice:'), prompt: `${table}The table shows the results of a survey. If one of the people who prefer ${p1} is chosen at random, what is the probability that the person is one of the ${g2}?`, ...m,
        explanation: `"One of the people who prefer ${p1}" limits you to that column: ${a + c} people. Of them, ${c} are ${g2}, so the probability is <b>${frac(c, a + c)}</b>. Using the row total or the grand total is the trap.` });
    },
    (t) => { // estimating from a sample
      const n = t.pick([40, 50, 80, 100, 200, 250]); const k = t.int(2, 9) * (n / 10); const N = t.pick([2000, 4000, 5000, 10000, 12000, 20000]);
      const est = (k / n) * N;
      const [who, what] = t.pick([['students at a high school', 'take the bus to school'], ['residents of a town', 'support a new library'], ['customers of a store', 'use the mobile app'], ['employees of a company', 'work from home at least one day a week']]);
      return Q('Inference & margin of error', 'Estimating from a sample', 'Medium', { how: DS.solve(`\\frac{${k}}{${n}}`, `\\frac{n}{${N}}`, est, { p: 'n' }), prompt: `In a random sample of ${n} ${who}, ${k} said they ${what}. There are ${fmtN2(N)} ${who} in all. Based on the sample, what is the best estimate of the number of ${who} who ${what}?`, ...mcNum(t, est, [k, est * 2, est / 2, N - k]),
        explanation: `In the sample, ${k}/${n} = ${(100 * k) / n}% said yes. A random sample represents the whole group, so estimate ${(100 * k) / n}% of ${fmtN2(N)}: <b>${fmtN2(est)}</b>.` });
    },
    (t) => { // margin of error
      const mean = t.int(30, 90) / 10; const moe = t.pick([0.2, 0.3, 0.4, 0.5, 0.6]); const lo = Math.round((mean - moe) * 10) / 10; const hi = Math.round((mean + moe) * 10) / 10;
      const [who, what] = t.pick([['students at a university', 'hours of sleep per night'], ['adults in a city', 'hours of exercise per week'], ['teenagers in a state', 'hours spent online per day']]);
      if (t.r() < 0.6) {
        const m = mc(t, `It is plausible that the mean number of ${what} for all ${who} is between ${lo} and ${hi}.`, [`The mean number of ${what} for all ${who} is exactly ${mean}.`, `Every one of the ${who} reports between ${lo} and ${hi} ${what}.`, `It is plausible that the mean for all ${who} is less than ${Math.round((lo - 0.5) * 10) / 10}.`]);
        return Q('Inference & margin of error', 'Margin of error', 'Medium', { prompt: `A random sample of ${who} found a mean of ${mean} ${what}, with an associated margin of error of ${moe}. Which statement is the most appropriate conclusion?`, ...m,
          explanation: `The margin of error gives a range of plausible values for the <b>population mean</b>: ${mean} ± ${moe}, or ${lo} to ${hi}. It doesn't make the estimate exact, and it says nothing about individual people.` });
      }
      const m = mc(t, 'Survey a larger random sample', ['Survey a smaller random sample', 'Survey only people who volunteer', `Report the result as ${mean} with no margin of error`]);
      return Q('Inference & margin of error', 'Margin of error', 'Easy', { prompt: `A random sample of ${who} found a mean of ${mean} ${what}, with a margin of error of ${moe}. Which change would most likely produce a smaller margin of error?`, ...m,
        explanation: `With more data, a random sample gives a more precise estimate, so the margin of error shrinks: <b>use a larger random sample</b>. Volunteers would add bias instead.` });
    },
    (t) => { // sampling & generalizing
      const [pop, at] = t.pick([['students', 'at Lincoln High School'], ['members', 'at a city gym'], ['residents', 'in Maple County'], ['employees', 'at a large hospital']]); const place = at.replace(/^(at|in) /, '');
      const random = t.r() < 0.6; const n = t.pick([100, 150, 200, 300]);
      const right = random ? `All ${pop} ${at}` : `No conclusion can be generalized beyond the ${pop} who responded`;
      const m = mc(t, right, [random ? `All ${pop} in the country` : `All ${pop} ${at}`, `Only the ${n} ${pop} who were surveyed`.replace('Only', random ? 'Only' : 'Every one of'), random ? `No ${pop} beyond the sample` : `All ${pop} in the country`]);
      return Q('Evaluating statistical claims', 'Sampling & generalizing', random ? 'Medium' : 'Hard', { prompt: `A researcher wanted to know how many hours per week ${pop} ${at} spend reading. ${random ? `The researcher selected ${n} ${pop} at random from a list of all ${pop} ${at}` : `The researcher posted an online survey, and ${n} ${pop} ${at} chose to respond`}. To which population can the results most appropriately be generalized?`, ...m,
        explanation: random ? `A random sample from all ${pop} ${at} represents that group, so the results generalize to <b>all ${pop} ${at}</b>, but no further.` : `People who choose to respond (a <b>voluntary response</b> sample) may differ from everyone else, so the results can't be generalized beyond those who responded.` });
    },
    (t) => { // experiments & causation
      const [trt, out, subj] = t.pick([['a new study app', 'quiz scores', 'students'], ['a daily stretching routine', 'flexibility scores', 'office workers'], ['a new fertilizer', 'tomato yield', 'garden plots'], ['a reading program', 'reading speed', 'third graders']]);
      const assigned = t.r() < 0.5;
      const right = assigned ? `Using ${trt} caused the improvement in ${out} for ${subj} like those in the study.` : `There is an association between using ${trt} and higher ${out}, but it can't be concluded that ${trt} caused it.`;
      const m = mc(t, right, [assigned ? `There is an association, but no cause-and-effect conclusion can be made.` : `Using ${trt} caused higher ${out}.`, `Using ${trt} causes higher ${out} for all ${subj} everywhere.`, `There is no relationship between ${trt} and ${out}.`]);
      return Q('Evaluating statistical claims', 'Experiments & causation', assigned ? 'Medium' : 'Hard', { prompt: `In a study of 200 ${subj}, ${assigned ? `the researchers randomly assigned half to use ${trt} and half not to` : `the researchers compared those who chose to use ${trt} with those who did not`}. The group that used ${trt} showed significantly higher ${out}. Which conclusion is most appropriate?`, ...m,
        explanation: assigned ? `<b>Random assignment</b> to treatment makes the groups alike except for the treatment, so a cause-and-effect conclusion is justified for ${subj} like those studied.` : `Without random assignment, the ${subj} who chose ${trt} might differ in other ways, so only an <b>association</b> can be concluded, not causation.` });
    },
  ];

  // ---------- Geometry & Trigonometry ----------
  const geometrySubs = [
    (t) => { // parallel lines & transversals
      const kind = t.int(0, 1);
      if (kind === 0) {
        const x = t.int(8, 30); const k = t.int(2, 5); const c = t.int(-10, 20); const ang = k * x + c;
        if (ang <= 20 || ang >= 160) return null;
        return Q('Lines, angles & triangles', 'Parallel lines & transversals', 'Easy', { prompt: `Parallel lines ${v('ℓ')} and ${v('m')} are cut by a transversal. One of the angles formed measures ${ang}°, and its corresponding angle measures (${poly([k, 'x'], [c, ''])})°. What is the value of ${v('x')}?`, ...spr(x),
          explanation: `When parallel lines are cut by a transversal, <b>corresponding angles are equal</b>: ${poly([k, 'x'], [c, ''])} = ${ang}, so ${k}${v('x')} = ${ang - c} and ${v('x')} = <b>${x}</b>.` });
      }
      const x = t.int(10, 30); const a = t.int(2, 4); const b = t.int(1, 3); const c = 180 - (a + b) * x;
      if (c < -40 || c > 60) return null;
      return Q('Lines, angles & triangles', 'Parallel lines & transversals', 'Medium', { prompt: `Two parallel lines are cut by a transversal. Two same-side interior angles measure ${a}${v('x')}° and (${poly([b, 'x'], [c, ''])})°. What is the value of ${v('x')}?`, ...spr(x),
        explanation: `Same-side interior angles are <b>supplementary</b> (they add to 180°): ${a}${v('x')} + ${poly([b, 'x'], [c, ''])} = 180, so ${a + b}${v('x')} = ${180 - c} and ${v('x')} = <b>${x}</b>.` });
    },
    (t) => { // isosceles & equilateral triangles
      const kind = t.int(0, 2);
      if (kind === 0) {
        const vtx = t.pick([20, 30, 40, 50, 60, 70, 80, 100, 110, 120, 140]);
        return Q('Lines, angles & triangles', 'Isosceles & equilateral triangles', 'Easy', { how: DS.calc([`\\frac{180-${vtx}}{2}`], (180 - vtx) / 2), prompt: `In isosceles triangle ${v('ABC')}, ${v('AB')} = ${v('AC')} and the measure of angle ${v('A')} is ${vtx}°. What is the measure, in degrees, of angle ${v('B')}?`, ...spr((180 - vtx) / 2),
          explanation: `Equal sides ${v('AB')} and ${v('AC')} mean the angles opposite them, ${v('B')} and ${v('C')}, are equal. They share 180 − ${vtx} = ${180 - vtx}°, so each is <b>${(180 - vtx) / 2}</b>°.` });
      }
      if (kind === 1) {
        const s = t.int(2, 12) * 2;
        const m = mc(t, `${s / 2}√3`, [`${s}√3`, `${s / 2}√2`, `${s / 2}`]);
        return Q('Lines, angles & triangles', 'Isosceles & equilateral triangles', 'Hard', { how: DS.calc([`\\sqrt{${s}^2-${s / 2}^2}`, `${s / 2}\\sqrt{3}`], Math.round(Math.sqrt(3) * (s / 2) * 1000) / 1000, `Each side is ${s}; the height splits the base into ${s / 2} and ${s / 2}. Both lines match:`), prompt: `An equilateral triangle has a perimeter of ${3 * s}. What is the height of the triangle?`, ...m,
          explanation: `Each side is ${3 * s} ÷ 3 = ${s}. The height splits the triangle into two 30°-60°-90° triangles with hypotenuse ${s} and short leg ${s / 2}. The height is the long leg: <b>${s / 2}√3</b>.` });
      }
      const base = t.int(30, 75); const x = t.int(5, 20); const c = base - 2 * x;
      return Q('Lines, angles & triangles', 'Isosceles & equilateral triangles', 'Medium', { how: DS.solve(`2a${SL(c)}`, `${base}`, x, { note: 'Equal sides mean equal opposite angles.' }), prompt: `In triangle ${v('PQR')}, ${v('PQ')} = ${v('PR')}. The measure of angle ${v('Q')} is ${base}° and the measure of angle ${v('R')} is (2${v('x')}${sgn(c)})°. What is the value of ${v('x')}?`, ...spr(x),
        explanation: `${v('PQ')} = ${v('PR')}, so the base angles ${v('Q')} and ${v('R')} are equal: 2${v('x')}${sgn(c)} = ${base}, so 2${v('x')} = ${base - c} and ${v('x')} = <b>${x}</b>.` });
    },
    (t) => { // scale factors
      const k = t.pick([2, 3, 4, 5]); const kind = t.int(0, 2);
      if (kind === 0) {
        const m = mc(t, `${k * k}`, [`${k}`, `${2 * k}`, `${k ** 3}`]);
        return Q('Area & volume', 'Scale factors', 'Medium', { how: DS.calc([`${k}^2`], k * k, 'Areas scale by the square of the length factor:'), prompt: `The length and the width of a rectangle are each multiplied by ${k}. The area of the new rectangle is how many times the area of the original rectangle?`, ...m,
          explanation: `Area multiplies by the scale factor <b>squared</b>: (${k}${v('l')})(${k}${v('w')}) = ${k * k}${v('lw')}. So the area is <b>${k * k}</b> times as large.` });
      }
      if (kind === 1) {
        const m = mc(t, `${k ** 3}`, [`${k}`, `${k * k}`, `${3 * k}`]);
        return Q('Area & volume', 'Scale factors', 'Medium', { how: DS.calc([`${k}^3`], k ** 3, 'Volumes scale by the cube of the length factor:'), prompt: `Each edge of a cube is multiplied by ${k}. The volume of the new cube is how many times the volume of the original cube?`, ...m,
          explanation: `Volume multiplies by the scale factor <b>cubed</b>: (${k}${v('s')})<sup>3</sup> = ${k ** 3}${v('s')}<sup>3</sup>. So the volume is <b>${k ** 3}</b> times as large.` });
      }
      const A = t.int(3, 20);
      return Q('Area & volume', 'Scale factors', 'Hard', { prompt: `Triangle ${v('DEF')} is similar to triangle ${v('ABC')}, and each side of ${v('DEF')} is ${k} times the length of the corresponding side of ${v('ABC')}. If the area of triangle ${v('ABC')} is ${A} square units, what is the area, in square units, of triangle ${v('DEF')}?`, ...spr(A * k * k),
        explanation: `Lengths scale by ${k}, so areas scale by ${k}<sup>2</sup> = ${k * k}: ${A} × ${k * k} = <b>${A * k * k}</b>.` });
    },
    (t) => { // special right triangles
      const kind = t.int(0, 2); const k = t.int(2, 12);
      if (kind === 0) {
        const m = mc(t, `${k}√2`, [`${2 * k}`, `${k}√3`, `${k}`]);
        return Q('Right triangles & trigonometry', 'Special right triangles', 'Easy', { how: DS.calc([`\\sqrt{${k}^2+${k}^2}`, `${k}\\sqrt{2}`], Math.round(k * Math.SQRT2 * 1000) / 1000, 'Both lines match:'), prompt: `An isosceles right triangle has legs of length ${k}. What is the length of the hypotenuse?`, ...m,
          explanation: `An isosceles right triangle is a 45°-45°-90° triangle, with sides in the ratio 1 : 1 : √2. The hypotenuse is <b>${k}√2</b>. (Both 45°-45°-90° and 30°-60°-90° ratios are on the reference sheet.)` });
      }
      if (kind === 1) {
        return Q('Right triangles & trigonometry', 'Special right triangles', 'Easy', { prompt: `In a right triangle, one angle measures 30°, and the side opposite the 30° angle has length ${k}. What is the length of the hypotenuse?`, ...spr(2 * k),
          explanation: `In a 30°-60°-90° triangle the sides are in the ratio 1 : √3 : 2, so the hypotenuse is twice the side opposite 30°: 2 × ${k} = <b>${2 * k}</b>.` });
      }
      const m = mc(t, `${k}√3`, [`${2 * k}`, `${k}√2`, `${k}/√3`]);
      return Q('Right triangles & trigonometry', 'Special right triangles', 'Medium', { how: DS.calc([`${2 * k}\\sin(60\\cdot\\frac{\\pi}{180})`, `${k}\\sqrt{3}`], Math.round(k * Math.sqrt(3) * 1000) / 1000, 'Opposite side = hypotenuse × sin 60°. Both lines match:'), prompt: `In a right triangle, one angle measures 60°, and the hypotenuse has length ${2 * k}. What is the length of the side opposite the 60° angle?`, ...m,
        explanation: `30°-60°-90° ratio 1 : √3 : 2. The hypotenuse ${2 * k} = 2 × ${k}, so the short side is ${k} and the side opposite 60° is <b>${k}√3</b>.` });
    },
    (t) => { // complementary angles (sin/cos)
      const kind = t.int(0, 2);
      if (kind === 0) {
        const a = t.int(2, 6); const b = t.int(1, 5); const c = t.int(-10, 20); const x = (90 - c) / (a + b);
        if (!Number.isInteger(x) || x <= 0) return null;
        return Q('Right triangles & trigonometry', 'Complementary angles', 'Hard', { prompt: `In the equation sin(${a}${v('x')})° = cos(${poly([b, 'x'], [c, ''])})°, the angle measures are between 0° and 90°. What is the value of ${v('x')}?`, ...spr(x),
          explanation: `sin θ = cos(90° − θ), so if a sine equals a cosine the two angles are <b>complementary</b>: ${a}${v('x')} + ${poly([b, 'x'], [c, ''])} = 90. Then ${a + b}${v('x')} = ${90 - c} and ${v('x')} = <b>${x}</b>.` });
      }
      const [p, q, r] = t.pick(TRIPLES);
      if (kind === 1) {
        const m = mc(t, frac(p, r), [frac(q, r), frac(p, q), frac(r, p)]);
        return Q('Right triangles & trigonometry', 'Complementary angles', 'Medium', { prompt: `In right triangle ${v('ABC')}, angle ${v('C')} is the right angle and sin(${v('A')}) = ${frac(p, r)}. What is the value of cos(${v('B')})?`, ...m,
          explanation: `Angles ${v('A')} and ${v('B')} are the two acute angles of a right triangle, so they are complementary. The side opposite ${v('A')} is adjacent to ${v('B')}, so cos(${v('B')}) = sin(${v('A')}) = <b>${frac(p, r)}</b>.` });
      }
      const ang = t.int(10, 80);
      return Q('Right triangles & trigonometry', 'Complementary angles', 'Easy', { how: DS.solve('\\cos(k\\cdot\\frac{\\pi}{180})', `\\sin(${ang}\\cdot\\frac{\\pi}{180})`, 90 - ang, { p: 'k', note: 'Multiplying by π/180 turns degrees into radians, which Desmos uses by default (or switch Desmos to degrees in the wrench menu).' }), prompt: `If sin(${ang}°) = cos(${v('k')}°) and 0 &lt; ${v('k')} &lt; 90, what is the value of ${v('k')}?`, ...spr(90 - ang),
        explanation: `sin θ = cos(90° − θ), so ${v('k')} = 90 − ${ang} = <b>${90 - ang}</b>.` });
    },
    (t) => { // radians
      const kind = t.int(0, 2);
      const [n, d] = t.pick([[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6], [5, 4], [3, 2], [7, 6]]);
      const deg = (180 * n) / d; const rad = `${n === 1 ? '' : n}π/${d}`;
      if (kind === 0) return Q('Circles', 'Radians', 'Easy', { prompt: `An angle measures ${rad} radians. What is the measure of the angle in degrees?`, ...spr(deg),
        explanation: `π radians = 180°, so multiply by 180/π: (${rad}) × 180/π = <b>${deg}</b>°.` });
      if (kind === 1) {
        const piFrac = (a, b) => { const g = gcd(a, b); const A = a / g; const B = b / g; return `${A === 1 ? '' : A}π${B === 1 ? '' : `/${B}`}`; };
        const m = mc(t, rad, [`${deg}π`, piFrac(n, 2 * d), piFrac(2 * n, d), piFrac(d, n)]);
        return Q('Circles', 'Radians', 'Medium', { prompt: `An angle measures ${deg}°. What is the measure of the angle in radians?`, ...m,
          explanation: `Multiply by π/180: ${deg} × π/180 = <b>${rad}</b>.` });
      }
      const r = d * t.int(1, 4);
      return Q('Circles', 'Radians', 'Hard', { prompt: `A circle has a radius of ${r}. A central angle of the circle measures ${rad} radians. What is the length of the arc intercepted by the angle?`, ...mc(t, `${(r * n) / d === 1 ? '' : (r * n) / d}π`, [`${2 * r * n / d === 1 ? '' : (2 * r * n) / d}π`, `${r * n * 180 / d}π`, `${(r * r * n) / d}π`]),
        explanation: `With the angle in radians, arc length = ${v('r')}θ = ${r} × ${rad} = <b>${(r * n) / d === 1 ? '' : (r * n) / d}π</b>.` });
    },
    (t) => { // sector area
      const theta = t.pick([30, 45, 60, 90, 120, 135, 150, 180]); const r = t.int(2, 12); const A = (theta / 360) * r * r;
      if (!Number.isInteger(A)) return null;
      const m = mc(t, pi(A), [pi((theta / 360) * 2 * r), pi(r * r), pi(2 * A)]);
      return Q('Circles', 'Arcs & sectors', 'Medium', { how: DS.calc([`\\frac{${theta}}{360}\\cdot${r}^2`], A, 'Sector = (angle/360) × πr². Leave out π, since the choices are written with π:'), prompt: `A circle has a radius of ${r}. What is the area of a sector of the circle with a central angle of ${theta}°?`, ...m,
        explanation: `A sector is a fraction of the whole circle: (${theta}/360) × π(${r})<sup>2</sup> = ${frac(theta, 360)} × ${pi(r * r)} = <b>${pi(A)}</b>.` });
    },
  ];
  // ---------- English ----------
  const MEANING = [
    ['address', (f) => `At its next meeting, the city council plans to <u>address</u> concerns raised by residents about ${f.topic}, beginning with a public hearing.`, 'deal with', ['speak to', 'send', 'locate'], 'The council is going to handle the concerns, so "address" means <b>deal with</b>.'],
    ['sound', (f) => `Although the ${f.role}'s proposal was unusual, reviewers agreed that its reasoning was <u>sound</u>: each step followed logically from the evidence about ${f.topic}.`, 'valid', ['loud', 'healthy', 'deep'], 'Reasoning in which each step follows logically is reliable, so "sound" means <b>valid</b>.'],
    ['novel', (f) => `The ${f.role} took a <u>novel</u> approach to studying ${f.topic}, using a method no one in the field had tried before.`, 'new', ['fictional', 'lengthy', 'popular'], '"No one had tried before" tells you the approach was <b>new</b>.'],
    ['qualified', (f) => `The ${f.role} offered only <u>qualified</u> support for the plan, agreeing with its goals while raising several concerns about its effects on ${f.topic}.`, 'limited', ['trained', 'eligible', 'enthusiastic'], 'Support that comes with concerns is partial, so "qualified" means <b>limited</b>.'],
    ['arrest', (f) => `Researchers hoped the new policy would <u>arrest</u> the decline in ${f.topic}, which had been worsening for more than a decade.`, 'stop', ['detain', 'attract', 'record'], 'A policy meant to end a worsening decline is meant to <b>stop</b> it.'],
    ['check', (f) => `Strict review procedures act as a <u>check</u> on errors, ensuring that mistakes in studies of ${f.topic} are caught before publication.`, 'restraint', ['payment', 'mark', 'test'], 'Something that keeps errors from slipping through holds them back, so "check" means <b>restraint</b>.'],
    ['reflect', (f) => `The ${f.role} noted that the survey results may not <u>reflect</u> the views of everyone affected by changes in ${f.topic}, since few young people responded.`, 'accurately represent', ['think about', 'bounce back', 'shine on'], 'Results that miss part of the group may not <b>accurately represent</b> everyone\'s views.'],
    ['command', (f) => `Few ${f.role}s <u>command</u> as much respect as Dr. Ortiz, whose decades of work on ${f.topic} have shaped the entire field.`, 'earn', ['order', 'control', 'request'], 'Respect that comes from decades of influential work is something one <b>earns</b>.'],
  ];
  const englishSubs = [
    (t) => { // words in context: meaning
      const f = fieldTopic(t); const [word, frame, right, wrongs, why] = t.pick(MEANING);
      const c = mc(t, right, wrongs);
      return Q('Words in Context', 'Meaning in context', t.pick(['Easy', 'Medium', 'Hard']), { vk: word, passage: frame(f), prompt: `As used in the text, what does the word "${word}" most nearly mean?`, ...c,
        explanation: `${why} The other choices are other meanings of "${word}" that don't fit this sentence. Substitute each choice into the sentence to check.` });
    },
    (t) => { // central ideas: supporting details
      const f = fieldTopic(t); const n = t.int(3, 12); const [fa, fb, fc] = t.shuffle(FINDINGS);
      const passage = `For ${n} years, ${article(f.role)} ${f.role} studied ${f.topic}, collecting measurements every season. Early on, the team expected little to change. Instead, the data showed that ${fa}. The ${f.role} plans to repeat the study elsewhere to see whether the pattern holds.`;
      const c = mc(t, `It found that ${fa}.`, [`It found that ${fb}.`, `It found that ${fc}.`, `It found that nothing changed during the ${n} years.`]);
      return Q('Central Ideas & Details', 'Supporting details', 'Easy', { passage, prompt: `According to the text, what did the ${f.role}'s study find?`, ...c,
        explanation: `This is a detail question: the answer is stated directly. The text says "the data showed that ${fa}." The other findings never appear in the text, and the team <i>expected</i> little change but found otherwise.` });
    },
    (t) => { // textual evidence: weaken a claim
      const f = fieldTopic(t); const [cond, res] = t.pick(CONDITIONS);
      const passage = `${cap(article(f.role))} ${f.role} claims that, in ${f.topic}, ${cond} leads to ${res}.`;
      const c = mc(t, `Cases with ${cond} showed ${res} no more often than comparable cases without it.`, [`Cases that gained ${cond} later showed ${res}, while comparable cases without it did not.`, `Most cases with ${cond} showed ${res}.`, `The ${f.role} has studied ${f.topic} for many years.`]);
      return Q('Command of Evidence (Textual)', 'Weakening a claim', 'Hard', { passage, prompt: "Which finding, if true, would most directly weaken the claim?", ...c,
        explanation: `To <b>weaken</b> "${cond} leads to ${res}," find evidence that ${res} happens <b>just as often without ${cond}</b>. If so, ${cond} isn't making a difference. Two choices support the claim, and one is about the researcher, not the evidence.` });
    },
    (t) => { // boundaries: supplements & lists
      const f = fieldTopic(t);
      if (t.r() < 0.5) {
        const first = t.pick(FIRST); const last = t.pick(LAST); const n = t.int(3, 15);
        const c = mc(t, `${f.topic},`, [`${f.topic};`, `${f.topic}`, `${f.topic}:`]);
        return Q('Boundaries', 'Supplements & lists', 'Medium', { passage: `${first} ${last}, ${article(f.role)} ${f.role} who has spent ${n} years studying ______ will present new findings at a conference next month.`, prompt: 'Which choice completes the text so that it conforms to the conventions of Standard English?', ...c,
          explanation: `"${article(f.role)} ${f.role} who has spent ${n} years studying ${f.topic}" is extra information about ${first} ${last}. It opens with a comma, so it must <b>close with a comma</b> too. A semicolon or colon would cut the subject off from its verb "will present."` });
      }
      const items = t.pick([['temperature', 'rainfall', 'soil depth'], ['age', 'height', 'diet'], ['cost', 'speed', 'durability'], ['color', 'size', 'texture']]);
      const c = mc(t, 'variables:', ['variables;', 'variables, such as:', 'variables, which']);
      return Q('Boundaries', 'Supplements & lists', 'Medium', { passage: `The ${f.role} recorded three ______ ${items[0]}, ${items[1]}, and ${items[2]}.`, prompt: 'Which choice completes the text so that it conforms to the conventions of Standard English?', ...c,
        explanation: `"The ${f.role} recorded three variables" is a complete sentence, and a <b>colon</b> correctly introduces the list that explains it. A semicolon needs a full sentence after it, "such as:" puts a colon after an incomplete phrase, and "which" doesn't fit the list.` });
    },
  ];
  // ---------- Subtopics: how each skill breaks down, in practice-page order ----------
  // Modeled on the skill descriptions in the College Board's SAT Suite Question Bank.
  const SUBTOPICS = {
    'Linear equations in one variable': ['Solving linear equations', 'Solving for an expression', 'Variables on both sides', 'Number of solutions', 'Equations in context'],
    'Linear functions': ['Evaluating linear functions', 'Slope from points & tables', 'Writing linear functions', 'Interpreting slope & intercept', 'Transformations of linear functions'],
    'Linear equations in two variables': ['Writing linear models', 'Using linear models', 'Slope & intercepts from equations', 'Parallel & perpendicular lines'],
    'Systems of linear equations': ['Solving systems', 'Systems in context', 'Number of solutions'],
    'Linear inequalities': ['Solving inequalities', 'Inequalities in context', 'Two-variable inequalities'],
    'Equivalent expressions': ['Expanding polynomials', 'Factoring', 'Exponent rules & radicals', 'Rational expressions'],
    'Nonlinear equations & systems': ['Quadratic equations', 'Number of solutions & the discriminant', 'Radical & rational equations', 'Absolute value equations', 'Linear–quadratic systems'],
    'Nonlinear functions': ['Evaluating & composing functions', 'Graphs of quadratics', 'Function transformations', 'Exponential growth & decay', 'Exponential models from data'],
    'Ratios, rates & proportions': ['Proportions', 'Rates', 'Unit conversion', 'Scale & density'],
    'Percentages': ['Percent of a quantity', 'Percent increase & decrease', 'Percent change', 'Reverse & successive percents'],
    'One-variable data': ['Mean & median', 'Missing values & changing data', 'Spread & outliers', 'Data in tables & plots'],
    'Two-variable data': ['Lines of best fit', 'Linear models from data', 'Linear vs. exponential'],
    'Probability': ['Simple probability', 'Two-way tables', 'Conditional probability'],
    'Inference & margin of error': ['Estimating from a sample', 'Margin of error'],
    'Evaluating statistical claims': ['Sampling & generalizing', 'Experiments & causation'],
    'Area & volume': ['Area & perimeter', 'Volume', 'Surface area', 'Scale factors'],
    'Lines, angles & triangles': ['Angles on lines', 'Parallel lines & transversals', 'Triangle angle sums', 'Isosceles & equilateral triangles', 'Similar triangles'],
    'Right triangles & trigonometry': ['Pythagorean theorem', 'Special right triangles', 'Trig ratios', 'Complementary angles'],
    'Circles': ['Circumference & area', 'Arcs & sectors', 'Radians', 'Circle equations'],
    'Words in Context': ['Precise word choice', 'Meaning in context'],
    'Text Structure & Purpose': ['Main purpose', 'Function of a sentence'],
    'Cross-Text Connections': ['Responding to another text'],
    'Central Ideas & Details': ['Main idea', 'Supporting details'],
    'Command of Evidence (Textual)': ['Supporting a claim', 'Weakening a claim'],
    'Command of Evidence (Quantitative)': ['Data from tables & graphs'],
    'Inferences': ['Logical completion'],
    'Boundaries': ['Linking independent clauses', 'Supplements & lists'],
    'Form, Structure & Sense': ['Subject–verb agreement', 'Pronoun agreement', 'Verb tense', 'Possessives', 'Modifier placement'],
    'Transitions': ['Contrast', 'Cause & effect', 'Addition & example'],
    'Rhetorical Synthesis': ['Emphasizing a point', 'Introducing a person or topic'],
  };
  // Questions that don't name their subtopic (hand-written ones, and the older multi-template families) are sorted by
  // what they ask. Rules are checked in order; the first match wins, otherwise the skill's first subtopic.
  const SUB_RULES = {
    'Linear equations in one variable': [[/how many solutions|no solution|infinitely many/i, 'Number of solutions'], [/\$|dollar|per |each week|saved|consecutive|ticket|costs?\b/i, 'Equations in context'], [/value of \d+x\s*[−+-]|value of \d+x\?/i, 'Solving for an expression']],
    'Linear functions': [[/shifted|g\(x\) = f\(|= ?−?\d*f\(x\)/i, 'Transformations of linear functions'], [/interpretation|represents?\b/i, 'Interpreting slope & intercept'], [/which equation defines|f\(0\)|table shows/i, 'Writing linear functions'], [/slope|passes through the points/i, 'Slope from points & tables']],
    'Linear equations in two variables': [[/parallel|perpendicular/i, 'Parallel & perpendicular lines'], [/slope of the line with equation|-axis|intercept/i, 'Slope & intercepts from equations'], [/which equation (gives|represents|models|could)/i, 'Writing linear models'], [/what is the total|for how many|how many .* (was|were)/i, 'Using linear models']],
    'Systems of linear equations': [[/no solution|infinitely many|how many solutions/i, 'Number of solutions'], [/\$|sold|tickets|each|costs?\b|total/i, 'Systems in context']],
    'Linear inequalities': [[/\(x, y\)|point|y [<>≤≥]/i, 'Two-variable inequalities'], [/\$|greatest number|at most|at least|spend|costs?\b/i, 'Inequalities in context']],
    'Equivalent expressions': [[/≠|\)\s*\/\s*\(|\/\(/, 'Rational expressions'], [/√|exponent/i, 'Exponent rules & radicals'], [/factor/i, 'Factoring']],
    'Nonlinear equations & systems': [[/\|/, 'Absolute value equations'], [/how many (distinct )?(real )?solutions|exactly one (real )?solution|discriminant/i, 'Number of solutions & the discriminant'], [/intersect|system/i, 'Linear–quadratic systems'], [/√|\/\(x|radical/i, 'Radical & rational equations']],
    'Nonlinear functions': [[/shifted|reflect|g\(x\) = −?\d*f\(|f\(−x\)|y = f\(x [−+]/i, 'Function transformations'], [/f\(g\(|g\(f\(/i, 'Evaluating & composing functions'], [/table|models the data|exponential model/i, 'Exponential models from data'], [/doubles|halves|percent|%|decay|growth|grows/i, 'Exponential growth & decay'], [/vertex|minimum|maximum|intercept|parabola/i, 'Graphs of quadratics']],
    'Ratios, rates & proportions': [[/density|map|scale/i, 'Scale & density'], [/how many \w+ are in|per second|1 mile =|convert/i, 'Unit conversion'], [/speed|travels|miles per|per hour|per minute/i, 'Rates']],
    'Percentages': [[/original price|% and then|is what percent of/i, 'Reverse & successive percents'], [/by what percent|percent (increase|decrease|change)/i, 'Percent change'], [/increased by|decreased by|discount|tax|tip|markup/i, 'Percent increase & decrease']],
    'One-variable data': [[/frequency|histogram|dot plot|box plot/i, 'Data in tables & plots'], [/range|standard deviation|outlier|removed|spread/i, 'Spread & outliers'], [/fifth|missing|what score|added to/i, 'Missing values & changing data']],
    'Two-variable data': [[/type of model|best describes the relationship/i, 'Linear vs. exponential'], [/table/i, 'Linear models from data']],
    'Probability': [[/if one of the|given that/i, 'Conditional probability'], [/table|survey/i, 'Two-way tables']],
    'Inference & margin of error': [[/margin of error/i, 'Margin of error']],
    'Evaluating statistical claims': [[/random(ly)? assign|experiment|caus|treatment/i, 'Experiments & causation']],
    'Area & volume': [[/multiplied by|times the (area|volume)|similar/i, 'Scale factors'], [/surface area/i, 'Surface area'], [/volume/i, 'Volume']],
    'Lines, angles & triangles': [[/parallel|transversal/i, 'Parallel lines & transversals'], [/similar/i, 'Similar triangles'], [/isosceles|equilateral|AB = AC|PQ = PR/i, 'Isosceles & equilateral triangles'], [/straight line|vertical angles|supplementary|intersect/i, 'Angles on lines'], [/triangle/i, 'Triangle angle sums']],
    'Right triangles & trigonometry': [[/sin[^?]*= ?cos|cos\(B\)|complementary/i, 'Complementary angles'], [/30°|60°|45°|isosceles right|√2|√3/i, 'Special right triangles'], [/sin|cos|tan/i, 'Trig ratios']],
    'Circles': [[/radian/i, 'Radians'], [/equation of (a|the) circle|center/i, 'Circle equations'], [/arc|sector|central angle/i, 'Arcs & sectors']],
    'Words in Context': [[/most nearly mean/i, 'Meaning in context']],
    'Text Structure & Purpose': [[/function of/i, 'Function of a sentence']],
    'Central Ideas & Details': [[/according to the text|based on the text, what/i, 'Supporting details']],
    'Command of Evidence (Textual)': [[/weaken|undermine/i, 'Weakening a claim']],
    'Rhetorical Synthesis': [[/introduce|unfamiliar/i, 'Introducing a person or topic']],
  };
  const plainText = (s) => String(s || '').replace(/<sup>2<\/sup>/g, '2').replace(/<[^>]+>/g, '');
  function classify(q) {
    if (q.sub) return q.sub;
    const subs = SUBTOPICS[q.skill];
    if (!subs) return null;
    const right = q.choices ? plainText(q.choices[q.answer]) : '';
    const all = q.choices ? q.choices.map(plainText).join(' | ') : '';
    if (q.skill === 'Transitions') {
      if (/however|nevertheless|nonetheless|in contrast|by contrast|on the other hand|instead|conversely|even so|still|yet|rather/i.test(right)) return 'Contrast';
      if (/therefore|thus|consequently|as a result|hence|accordingly|for this reason|so\b/i.test(right)) return 'Cause & effect';
      return 'Addition & example';
    }
    if (q.skill === 'Boundaries') return /[;.]\s|; |, and|, but|, so\b|—/.test(right) || /[;.]$/.test(right) ? 'Linking independent clauses' : 'Supplements & lists';
    if (q.skill === 'Form, Structure & Sense') {
      if (right.length > 28) return 'Modifier placement';
      if (/\b(its|their|it's|they're)\b/i.test(all) && /^(its|their|it's|they're|his|her|them|it|they)$/i.test(right.trim())) return 'Pronoun agreement';
      if (/'s\b|s'/.test(all)) return 'Possessives';
      if (/\bwill \w+|\bhad \w+|\bhas \w+ed\b|\bhave \w+ed\b/i.test(all)) return 'Verb tense';
      return 'Subject–verb agreement';
    }
    const txt = plainText(`${q.passage || ''} ${q.prompt}`);
    for (const [re, sub] of SUB_RULES[q.skill] || []) if (re.test(txt)) return sub;
    return subs[0];
  }

    const GENS = {
    conventions: [...conventions, englishSubs[3]],
    expression,
    craft: [...craft, englishSubs[0]],
    info: [...info, englishSubs[1], englishSubs[2]],
    algebra: [...algebra, ...algebraSubs],
    advanced: [...advanced, ...advancedSubs],
    psda: [...psda, ...psdaSubs],
    geometry: [...geometry, ...geometrySubs],
  };
  const SUBJECT_OF = { conventions: 'e', expression: 'e', craft: 'e', info: 'e', algebra: 'm', advanced: 'm', psda: 'm', geometry: 'm' };

  // Banks are built Bedrock-style: every question in a subtopic is a different variation, never the same setup with new
  // numbers. A subtopic's questions come from (1) its hand-written questions, (2) its registered variants (js/variants*.js,
  // each one a distinct problem written once), then (3) one question per distinct question shape the older template
  // families can write. A shape is the asked sentence with numbers and short words removed (or a family's own `vk`), so
  // "radius 4, height 14" and "radius 7, height 11" count as the same question and only the first is kept.
  const slug = (x) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const valid = (q) => !!q && (q.type === 'spr' || (Array.isArray(q.choices) && q.choices.length === 4));
  const keyOf = (q) => `${q.passage || ''}|${q.prompt}|${(q.choices || []).join('|')}`;
  function shapesOf(q) { // [the asked sentence's key, the opening words' key]
    if (q.vk) return [`vk:${q.vk}`];
    const full = plainText(q.prompt).replace(/\s+/g, ' ').trim();
    const txt = plainText(String(q.prompt).replace(/<table[\s\S]*?<\/table>|<span class="math-block">[\s\S]*?<\/span>/g, ' ')).replace(/\s+/g, ' ').trim();
    const sents = txt.split(/(?<=[.?!])\s+/);
    const ask = [...sents].reverse().find((x) => x.includes('?')) || sents[sents.length - 1] || txt;
    const ctx = new Set(full.replace(ask, ' ').toLowerCase().match(/[a-z]{3,}/g) || []); // context nouns ("pizzas") don't make a new question
    const words = (x) => x.toLowerCase().match(/[a-z]{3,}/g) || [];
    return [`a:${words(ask).filter((w) => !ctx.has(w)).slice(0, 4).join(' ') || ask}`, `p:${words(`${plainText(q.passage || '')} ${full}`).slice(0, 6).join(' ')}`];
  }
  const shapeOf = (q) => shapesOf(q)[0];
  const famsFor = {};
  function subFamilies(domain) { // which families can write each subtopic, found by sampling each family
    if (famsFor[domain]) return famsFor[domain];
    const map = {};
    GENS[domain].forEach((f, fi) => {
      for (let i = 0; i < 30; i++) {
        const q = f(tools(mulberry(hash(`probe:${domain}:${fi}:${i}`))));
        if (!valid(q)) continue;
        const k = `${q.skill}::${classify(q)}`;
        (map[k] ||= new Set()).add(f);
      }
    });
    return (famsFor[domain] = map);
  }
  // Variants: APEX_GEN.variants(domain, (h) => ({ [skill]: { [subtopic]: [(t) => question, ...] } })). Each function is one
  // variation; it runs with its own seed and is retried (new seed) until it returns a valid question.
  const variantSrc = {};
  let helpers = null;
  function variantsFor(domain) {
    const out = {};
    for (const fn of variantSrc[domain] || []) {
      const reg = fn(helpers);
      for (const [skill, subs] of Object.entries(reg)) for (const [sub, list] of Object.entries(subs)) (out[`${skill}::${sub}`] ||= []).push(...list);
    }
    return out;
  }
  // Coefficient clean-up for text built from numbers: 1x → x, −1x → −x, "+ −3" → "− 3", "− −3" → "+ 3".
  const tidy = (h) => (typeof h === 'string' ? h.replace(/(^|[^\d.\/])1(<i>[a-zA-Z]<\/i>)/g, '$1$2').replace(/−1(<i>[a-zA-Z]<\/i>)/g, '−$1').replace(/\+ −\s?/g, '− ').replace(/− −\s?/g, '+ ') : h);
  const tidyQ = (q) => ({ ...q, passage: tidy(q.passage), prompt: tidy(q.prompt), explanation: tidy(q.explanation), ...(q.choices ? { choices: q.choices.map(tidy) } : {}) });
  const cache = {};
  function build(domain, existing = []) {
    if (cache[domain]) return cache[domain];
    const fams = subFamilies(domain); const vars = variantsFor(domain);
    const seenText = new Set(existing.map(keyOf));
    const list = [];
    const usedIds = new Set(); // two topics can share a subtopic name (e.g. "Number of solutions"); keep their ids apart
    for (const skill of SKILL_ORDER[domain]) for (const sub of SUBTOPICS[skill] || []) {
      const k = `${skill}::${sub}`;
      const base = usedIds.has(slug(sub)) ? `${slug(skill)}-${slug(sub)}` : slug(sub);
      usedIds.add(slug(sub));
      const shapes = new Set(existing.filter((q) => q.skill === skill && q.sub === sub).flatMap(shapesOf));
      let n = 0;
      const add = (q0) => { const q = tidyQ(q0); n++; seenText.add(keyOf(q)); shapesOf(q).forEach((k2) => shapes.add(k2)); list.push({ ...q, id: `${SUBJECT_OF[domain]}v-${domain}-${base}-${n}`, domain, skill, sub, generated: true }); };
      (vars[k] || []).forEach((fn, vi) => {
        for (let s = 0; s < 80; s++) {
          const q = fn(tools(mulberry(hash(`v|${domain}|${sub}|${vi}|${s}`))));
          if (!valid(q) || seenText.has(keyOf(q))) continue;
          add({ ...q, skill, sub }); return;
        }
        console.warn('variant gave no question', k, vi);
      });
      for (const f of fams[k] || []) { // at most two shapes from each older family, so its near-copies stay out
        let took = 0;
        for (let s = 0; s < 60 && took < 2; s++) {
          const q = f(tools(mulberry(hash(`h|${domain}|${sub}|${GENS[domain].indexOf(f)}|${s}`))));
          if (!valid(q) || q.skill !== skill || classify(q) !== sub || seenText.has(keyOf(q)) || shapesOf(q).some((k2) => shapes.has(k2))) continue;
          add(q); if (!q.vk) took++; // each word-in-context word is its own question
        }
      }
    }
    return (cache[domain] = list);
  }

  // Full-length test n: four modules in the digital SAT's shape (27 + 27 Reading and Writing, 22 + 22 Math).
  // Seeded separately from the practice banks, so a test's questions are its own and stay the same every visit.
  const RW_MIX = [['craft', 8], ['info', 7], ['conventions', 7], ['expression', 5]];
  const MATH_MIX = [['algebra', 8], ['advanced', 8], ['psda', 3], ['geometry', 3]];
  const RANK = { Easy: 0, Medium: 1, Hard: 2 };
  const fullCache = {};
  function fullTest(n) {
    if (fullCache[n]) return fullCache[n];
    const seen = new Set();
    const draw = (domain, count, tag) => {
      const out = [];
      for (let i = 0; out.length < count && i < count * 60; i++) {
        const t = tools(mulberry(hash(`full:${n}:${tag}:${domain}:${i}`)));
        const q = t.pick(GENS[domain])(t);
        if (!q || (q.type !== 'spr' && (!q.choices || q.choices.length !== 4))) continue;
        const key = `${q.passage || ''}|${q.prompt}|${(q.choices || []).join('|')}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ domain, generated: true, ...q });
      }
      return out.sort((a, b) => RANK[a.difficulty] - RANK[b.difficulty]);
    };
    const module = (mix, tag, math) => {
      let qs = mix.flatMap(([d, c]) => draw(d, c, tag));
      if (math) qs = qs.sort((a, b) => RANK[a.difficulty] - RANK[b.difficulty]); // Math runs easy to hard across domains
      return qs.map((q, i) => ({ ...q, id: `f${n}${tag}q${i + 1}` }));
    };
    const sec = (label, subject, m, minutes, mix) => ({ name: `${label}, Module ${m}`, label, subject, minutes, questions: module(mix, `${subject[0]}${m}`, subject === 'math') });
    return (fullCache[n] = [
      sec('Reading and Writing', 'english', 1, 32, RW_MIX), sec('Reading and Writing', 'english', 2, 32, RW_MIX),
      sec('Math', 'math', 1, 35, MATH_MIX), sec('Math', 'math', 2, 35, MATH_MIX),
    ]);
  }

  // ---------- Desmos walkthroughs for variations ----------
  // Each builder returns a `how` object: { steps, exprs, check?, bounds? }. exprs are LaTeX lines that "Graph it here"
  // loads; steps show what to type (dk) using the same keyboard form the app shows (typeable below).
  const typ = (l) => String(l).replace(/\\operatorname\{([^}]*)\}/g, '$1').replace(/\^\{\\circ\}/g, 'deg').replace(/\\sqrt\{([^}]*)\}/g, 'sqrt($1)').replace(/\^\{([^}]*)\}/g, '^($1)').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)')
    .replace(/\\cdot/g, '*').replace(/\\le\s?/g, '<=').replace(/\\ge\s?/g, '>=').replace(/\\sim/g, '~').replace(/_1/g, '1').replace(/\\pi/g, 'pi').replace(/\\left|\\right/g, '').replace(/\\/g, '').replace(/\s+/g, '');
  const TIL = 'The <b>~</b> key is Shift + ` (top-left of the keyboard). It tells Desmos to <b>solve</b> for the letter, and it shows the value under the line.';
  const ans = (x) => (typeof x === 'number' ? num(Math.round(x * 1000) / 1000) : x);
  const SL = (n) => (n < 0 ? `${n}` : `+${n}`);
  const r3 = (n) => Math.round(n * 1000) / 1000;
  const DS = {
    // Solve an equation in one unknown with ~. `l` is the left side and `r` the right side, written with letter `p`.
    solve(l, r, val, { p = 'a', then, thenVal, note } = {}) {
      const steps = [`Write the equation with <i>${p}</i> as the unknown and type ${dk(typ(`${l}\\sim ${r}`))}. ${TIL}`, `Desmos shows <b>${p} = ${ans(val)}</b>.${note ? ` ${note}` : ''}`];
      const exprs = [`${l}\\sim ${r}`, p];
      if (then) { steps.push(`The question asks for something else, so on the next line type ${dk(typ(then))}. Desmos plugs in ${p} and shows <b>${ans(thenVal)}</b>.`); exprs.push(then); }
      return { steps, exprs, check: then ? [2, thenVal] : [1, val] };
    },
    // Graph lines/curves and read a labeled point.
    graph(lines, read, { bounds, extra } = {}) {
      const steps = [`Type ${lines.map((e) => dk(typ(e))).join(lines.length > 2 ? ', ' : ' and ')}${lines.length > 1 ? ', each on its own line' : ''}.`, read];
      if (extra) steps.push(extra);
      return { steps, exprs: lines, ...(bounds ? { bounds } : {}) };
    },
    // Define a function and evaluate it.
    evalf(def, calls, vals, read) {
      return { steps: [`Define the function: type ${dk(typ(def))}.`, `On the next line${calls.length > 1 ? 's' : ''} type ${calls.map((c) => dk(typ(c))).join(' and ')}. Desmos shows ${vals.map((x) => `<b>${ans(x)}</b>`).join(' and ')} on the right.`, ...(read ? [read] : [])], exprs: [def, ...calls], check: [1, vals[0]] };
    },
    // Use Desmos as a calculator.
    calc(lines, val, intro) {
      return { steps: [`${intro ? `${intro} ` : ''}Type ${lines.map((e) => dk(typ(e))).join(', then ')}.`, `Desmos shows <b>${ans(val)}</b>.`], exprs: lines, check: [lines.length - 1, val] };
    },
    // Equivalent-expression questions: the matching graph lands exactly on the original.
    match(orig, choices, right) {
      return { steps: [`Graph the original: type ${dk(typ(`y=${orig}`))}.`, `Graph each answer choice on its own line, like ${dk(typ(`y=${choices[0]}`))}.`, `The equivalent expression's graph lands <b>exactly on top</b> of the original. Here that's ${dk(typ(right))}. A choice whose graph splits away anywhere is not equivalent.`], exprs: [`y=${orig}`, ...choices.map((c) => `y=${c}`)] };
    },
    // A constant you can drag with a slider, plus an exact ~ solve when one exists.
    slider(line, p, start, drag, exact) {
      const steps = [`Type ${dk(typ(line))}. Desmos offers a slider for <i>${p}</i>; click it.`, drag];
      if (!exact) return { steps, exprs: [line, `${p}=${start}`] };
      // A slider fixes the letter, so the ~ line can only solve for it once the slider is gone.
      steps.push(`For the exact value, delete the <i>${p}</i> slider line and type ${dk(typ(exact.line))}. Desmos solves for <i>${p}</i>, shows <b>${p} = ${ans(exact.val)}</b>, and redraws the graph with it.`);
      return { steps, exprs: [line, exact.line] };
    },
  };

  helpers = { DS, typ, grp, Q, num, par, money, v, term, poly, lpoly, sq, quad, lquad, gcd, frac, fracHtml, mc, mcNum, spr, sgn, shift, pi, cap, article, dk, dtable, htmlTable, fmtDec, fmtN2, fx, vertexForm, FIRST, LAST, TRIPLES };
  const variants = (domain, fn) => { (variantSrc[domain] ||= []).push(fn); delete cache[domain]; };
  const variantCount = (domain) => Object.values(variantsFor(domain)).reduce((n, l) => n + l.length, 0);
  return { build, fullTest, classify, shapeOf, shapesOf, variants, variantCount, SUBTOPICS, domains: Object.keys(GENS) };
})();

// Ten full-length practice tests, built the first time each one is opened.
const FULL_TESTS = 10;
for (let n = 1; n <= FULL_TESTS; n++) {
  PRACTICE_TESTS.push({
    id: `full-${n}`, name: `Full-Length Test ${n}`, full: true, questionCount: 98, minutes: 134,
    blurb: 'Two Reading and Writing modules, then two Math modules.',
    get sections() { return APEX_GEN.fullTest(n); },
  });
}

const SUBTOPICS = APEX_GEN.SUBTOPICS;

// Hand-written questions get their subtopic now; the generated variations are built on demand (APEX_GEN.fill), so the
// landing page doesn't pay for them. The app calls fill() before any page that uses the banks, and again in idle time
// after the landing page renders.
for (const q of [...ENGLISH_PRACTICE, ...MATH_PRACTICE]) if (!q.sub) q.sub = APEX_GEN.classify(q) || undefined;
const PRACTICE_DOMAINS = [[ENGLISH_PRACTICE, ['info', 'craft', 'expression', 'conventions']], [MATH_PRACTICE, ['algebra', 'advanced', 'psda', 'geometry']]];
APEX_GEN.filled = false;
APEX_GEN.fill = () => {
  if (APEX_GEN.filled) return;
  APEX_GEN.filled = true;
  for (const [bank, domains] of PRACTICE_DOMAINS) for (const d of domains) bank.push(...APEX_GEN.build(d, bank.filter((q) => q.domain === d)));
};
// Size of a practice bank for counts shown before fill(): exact once the banks are built, otherwise a quick estimate
// (hand-written questions plus registered variations; the landing page corrects it after the idle-time fill).
APEX_GEN.size = (bank) => {
  const entry = PRACTICE_DOMAINS.find(([b]) => b === bank);
  if (!entry || APEX_GEN.filled) return bank.length;
  return bank.length + entry[1].reduce((n, d) => n + APEX_GEN.variantCount(d), 0);
};
