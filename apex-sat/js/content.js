// Additional question content: more questions per SAT concept, vocab, and grammar.
// Loaded after data.js.

// Official SAT skill names, in the order they appear in the question selector.
const SKILL_ORDER = {
  info: ['Central Ideas & Details', 'Command of Evidence (Textual)', 'Command of Evidence (Quantitative)', 'Inferences'],
  craft: ['Words in Context', 'Text Structure & Purpose', 'Cross-Text Connections'],
  expression: ['Rhetorical Synthesis', 'Transitions'],
  conventions: ['Boundaries', 'Form, Structure & Sense'],
  algebra: ['Linear equations in one variable', 'Linear functions', 'Linear equations in two variables', 'Systems of linear equations', 'Linear inequalities'],
  advanced: ['Equivalent expressions', 'Nonlinear equations & systems', 'Nonlinear functions'],
  psda: ['Ratios, rates & proportions', 'Percentages', 'One-variable data', 'Two-variable data', 'Probability', 'Inference & margin of error', 'Evaluating statistical claims'],
  geometry: ['Area & volume', 'Lines, angles & triangles', 'Right triangles & trigonometry', 'Circles'],
};

// Re-label the original questions with official skill names.
(() => {
  const rename = {
    e10: 'Form, Structure & Sense', e11: 'Form, Structure & Sense', e12: 'Form, Structure & Sense', e18: 'Form, Structure & Sense', e19: 'Boundaries',
    m1: 'Linear equations in one variable', m2: 'Linear functions', m3: 'Systems of linear equations', m4: 'Linear equations in two variables',
    m5: 'Linear inequalities', m6: 'Nonlinear equations & systems', m7: 'Nonlinear functions', m8: 'Nonlinear functions',
    m9: 'Nonlinear equations & systems', m10: 'Equivalent expressions', m11: 'Nonlinear equations & systems',
    m12: 'Ratios, rates & proportions', m13: 'Percentages', m14: 'One-variable data', m15: 'One-variable data', m16: 'Probability',
    m17: 'Right triangles & trigonometry', m18: 'Circles', m19: 'Right triangles & trigonometry', m20: 'Area & volume',
  };
  for (const q of [...ENGLISH_PRACTICE, ...MATH_PRACTICE]) if (rename[q.id]) q.skill = rename[q.id];

  const testDifficulty = {
    t1r1: 'Easy', t1r2: 'Medium', t1r3: 'Hard', t1r4: 'Medium', t1r5: 'Easy', t1r6: 'Medium', t1r7: 'Easy', t1r8: 'Medium', t1r9: 'Medium', t1r10: 'Medium',
    t1m1: 'Easy', t1m2: 'Easy', t1m3: 'Medium', t1m4: 'Easy', t1m5: 'Medium', t1m6: 'Medium', t1m7: 'Medium', t1m8: 'Easy', t1m9: 'Medium', t1m10: 'Medium',
    t2r1: 'Easy', t2r2: 'Medium', t2r3: 'Medium', t2r4: 'Easy', t2r5: 'Hard', t2r6: 'Medium', t2r7: 'Medium', t2r8: 'Medium', t2r9: 'Medium', t2r10: 'Hard',
    t2m1: 'Easy', t2m2: 'Easy', t2m3: 'Easy', t2m4: 'Medium', t2m5: 'Hard', t2m6: 'Medium', t2m7: 'Hard', t2m8: 'Medium', t2m9: 'Medium', t2m10: 'Medium',
  };
  for (const t of PRACTICE_TESTS) for (const s of t.sections) for (const q of s.questions) q.difficulty = testDifficulty[q.id];
})();

const WIC2 = 'Which choice completes the text with the most logical and precise word or phrase?';
const SEC2 = 'Which choice completes the text so that it conforms to the conventions of Standard English?';

ENGLISH_PRACTICE.push(
  {
    id: 'e21', domain: 'craft', skill: 'Text Structure & Purpose', difficulty: 'Medium',
    passage: `Many people picture glaciers as motionless masses of ice. In fact, glaciers flow continuously, sliding over the ground on thin films of meltwater and slowly deforming under their own enormous weight. Greenland's Jakobshavn Glacier, one of the fastest on Earth, has been measured moving more than 40 meters in a single summer day.`,
    prompt: 'Which choice best describes the function of the third sentence in the overall structure of the text?',
    choices: [
      'It offers a specific example that illustrates the claim made in the second sentence.',
      'It introduces a view that the second sentence goes on to challenge.',
      'It questions the accuracy of the measurements described earlier in the text.',
      'It summarizes the contrasting positions presented in the first two sentences.',
    ],
    answer: 0,
    explanation: `The second sentence claims glaciers "flow continuously." The third sentence gives a concrete case, a glacier moving over 40 meters in a day, which <b>illustrates</b> that claim. It comes after the second sentence, so it can't be "challenged" by it (B). Nothing questions the measurements (C), and it's an example, not a summary (D).`,
  },
  {
    id: 'e22', domain: 'craft', skill: 'Cross-Text Connections', difficulty: 'Medium',
    passage: `<p><b>Text 1</b><br>For decades, many nutrition guides warned that eggs raise blood cholesterol and should be strictly limited, recommending no more than a few eggs per week for everyone.</p><p><b>Text 2</b><br>Several recent large studies have found that, for most healthy adults, eating up to one egg per day is not associated with a higher risk of heart disease. The researchers note, however, that people with certain conditions, such as diabetes, may respond differently.</p>`,
    prompt: 'Based on the texts, how would the researchers in Text 2 most likely respond to the recommendation in Text 1?',
    choices: [
      'They would suggest that the recommendation may be overly restrictive for most healthy adults.',
      'They would argue that everyone should eliminate eggs from their diet entirely.',
      'They would agree that the recommendation is appropriate for all people.',
      'They would claim that eating eggs lowers the risk of heart disease.',
    ],
    answer: 0,
    explanation: `Text 2 found that up to one egg a day isn't linked to heart disease risk for most healthy adults, so a blanket limit of a few per week is <b>more restrictive than necessary</b> for that group. B contradicts the findings. C ignores the findings. D overstates them: "not associated with a higher risk" doesn't mean eggs <i>lower</i> risk.`,
  },
  {
    id: 'e23', domain: 'craft', skill: 'Cross-Text Connections', difficulty: 'Hard',
    passage: `<p><b>Text 1</b><br>Some linguists have argued that young children acquire grammar mainly by imitation: they listen to the sentences adults produce and gradually learn to reproduce them.</p><p><b>Text 2</b><br>Researchers studying language development have observed that children regularly produce forms such as "goed" and "mouses," words they almost never hear from adults. Children seem to apply general rules they have inferred, such as adding "-ed" for the past tense, even to irregular words.</p>`,
    prompt: 'Based on the texts, how would the researchers in Text 2 most likely respond to the claim in Text 1?',
    choices: [
      'Children\'s use of forms they rarely hear suggests that imitation alone cannot fully explain how they learn grammar.',
      'Children imitate adults even more closely than the linguists in Text 1 believe.',
      'Adults frequently use forms like "goed," which explains why children use them.',
      'Children learn irregular words before they learn regular ones.',
    ],
    answer: 0,
    explanation: `If grammar came mainly from imitation, children wouldn't invent forms like "goed" that adults rarely say. Text 2 points to <b>rule-making</b>, so the researchers would say imitation can't be the whole story. B is the opposite, C contradicts "almost never hear from adults," and D isn't discussed.`,
  },
  {
    id: 'e24', domain: 'info', skill: 'Central Ideas & Details', difficulty: 'Easy',
    passage: `Cities are often several degrees warmer than the surrounding countryside, a phenomenon known as the urban heat island effect. Pavement and buildings absorb the sun's heat during the day and release it slowly at night, while trees, which cool the air through shade and evaporation, are often scarce. To counter the effect, a number of cities have begun planting more trees and installing reflective "cool roofs."`,
    prompt: 'Which choice best states the main idea of the text?',
    choices: [
      'Cities tend to be warmer than rural areas because of their building materials and lack of trees, and some cities are taking steps to reduce this effect.',
      'Trees are the primary cause of higher temperatures in cities.',
      'Reflective roofs have been shown to be ineffective at cooling cities.',
      'Rural areas are usually warmer than cities at night.',
    ],
    answer: 0,
    explanation: `The text explains the heat island effect (cause: pavement and buildings, few trees) and how cities respond (trees, cool roofs). A covers both parts. B reverses the role of trees, C contradicts the text, and D reverses the main claim.`,
  },
  {
    id: 'e25', domain: 'info', skill: 'Central Ideas & Details', difficulty: 'Hard',
    passage: `The following text is from Jane Austen's 1813 novel <i>Pride and Prejudice</i>.<br><br>It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered as the rightful property of some one or other of their daughters.`,
    prompt: 'Which choice best states the main idea of the text?',
    choices: [
      'Local families assume that a wealthy single newcomer will marry one of their daughters, whatever his own wishes may be.',
      'Wealthy single men are eager to marry as soon as they move to a new neighborhood.',
      'The narrator believes that wealthy men should avoid moving to new neighborhoods.',
      'The daughters of the neighborhood resent the arrival of wealthy newcomers.',
    ],
    answer: 0,
    explanation: `The key phrase is "However little known the feelings or views of such a man may be": the families decide he's "the rightful property" of their daughters <b>regardless of what he wants</b>. Austen is being ironic, so B takes the "universal truth" too literally. C and D aren't supported.`,
  },
  {
    id: 'e26', domain: 'info', skill: 'Command of Evidence (Quantitative)', difficulty: 'Easy',
    passage: `<table class="data-table"><caption>Average Test Score by Hours of Sleep the Night Before</caption><thead><tr><th>Hours of sleep</th><th>Average score</th></tr></thead><tbody><tr><td>5</td><td>68</td></tr><tr><td>6</td><td>74</td></tr><tr><td>7</td><td>81</td></tr><tr><td>8</td><td>85</td></tr></tbody></table><p>A student claims that, in the study, students who slept more the night before a test tended to score higher.</p>`,
    prompt: 'Which choice most effectively uses data from the table to support the student\'s claim?',
    choices: [
      'Students who slept 8 hours averaged a score of 85, compared with 68 for students who slept 5 hours.',
      'Students who slept 6 hours averaged a score of 74.',
      'The average score for students who slept 7 hours was 81.',
      'Most students in the study slept 7 hours the night before the test.',
    ],
    answer: 0,
    explanation: `The claim is a comparison (more sleep, higher scores), so the evidence must compare different amounts of sleep. Only A does. B and C give one data point each, and D uses information that isn't in the table.`,
  },
  {
    id: 'e27', domain: 'info', skill: 'Command of Evidence (Quantitative)', difficulty: 'Hard',
    passage: `<table class="data-table"><caption>Number of Bird Species Observed at Two Wetlands</caption><thead><tr><th>Year</th><th>Wetland A (restored in 2015)</th><th>Wetland B (not restored)</th></tr></thead><tbody><tr><td>2014</td><td>22</td><td>24</td></tr><tr><td>2018</td><td>35</td><td>23</td></tr><tr><td>2022</td><td>41</td><td>21</td></tr></tbody></table><p>An ecologist claims that restoring Wetland A increased the number of bird species living there.</p>`,
    prompt: 'Which choice most effectively uses data from the table to support the ecologist\'s claim?',
    choices: [
      'From 2014 to 2022, the number of species at Wetland A rose from 22 to 41, while the number at the unrestored Wetland B fell slightly, from 24 to 21.',
      'In 2014, Wetland B had more bird species than Wetland A did.',
      'Wetland A had 35 bird species in 2018.',
      'The number of bird species at Wetland B was 23 in 2018.',
    ],
    answer: 0,
    explanation: `To link the increase to <i>restoration</i>, the best evidence shows Wetland A improving after restoration while the unrestored comparison site didn't. A does exactly that. B, C, and D are accurate but don't show change over time against a control.`,
  },
  {
    id: 'e28', domain: 'info', skill: 'Command of Evidence (Textual)', difficulty: 'Easy',
    passage: `A historian claims that the telegraph dramatically changed how quickly news could travel across the United States in the nineteenth century.`,
    prompt: 'Which finding, if true, would most directly support the historian\'s claim?',
    choices: [
      'Before 1861, news from the East Coast took about ten days to reach California by horseback relay; after the transcontinental telegraph was completed that year, it could arrive within minutes.',
      'Telegraph operators had to memorize Morse code before they could send messages.',
      'Many nineteenth-century newspapers printed advertisements alongside the news.',
      'Building telegraph lines across the country was expensive.',
    ],
    answer: 0,
    explanation: `The claim is about the <b>speed</b> of news. A gives a before-and-after comparison: ten days versus minutes. The other choices are about the telegraph or newspapers but say nothing about speed.`,
  },
  {
    id: 'e29', domain: 'info', skill: 'Command of Evidence (Textual)', difficulty: 'Medium',
    passage: `The following text is adapted from a short story.<br><br>Nadia had waited all year for the move to the city. Now, standing on the crowded platform as the train pulled away, she found herself both thrilled by the noise and the lights and strangely homesick for the quiet fields she had left behind.`,
    prompt: 'The text suggests that Nadia has mixed feelings about her new surroundings. Which quotation from the text most effectively illustrates this claim?',
    choices: [
      '"both thrilled by the noise and the lights and strangely homesick for the quiet fields"',
      '"Nadia had waited all year for the move to the city"',
      '"standing on the crowded platform"',
      '"as the train pulled away"',
    ],
    answer: 0,
    explanation: `"Mixed feelings" means two different emotions at once. Choice A names both: she's <b>thrilled</b> and <b>homesick</b>. B shows only eagerness, and C and D describe the setting, not her feelings.`,
  },
  {
    id: 'e30', domain: 'info', skill: 'Inferences', difficulty: 'Easy',
    passage: `Early European mapmakers often filled unexplored regions of their maps with drawings of sea monsters and imaginary creatures. As explorers returned with accurate information about coastlines and oceans, these illustrations gradually ______`,
    prompt: 'Which choice most logically completes the text?',
    choices: [
      'disappeared from maps, replaced by real geographic details.',
      'became more numerous and elaborate.',
      'moved to regions that were already well known.',
      'were used to mark the locations of major cities.',
    ],
    answer: 0,
    explanation: `The creatures filled <i>unexplored</i> regions. Once those regions were explored and accurately mapped, there was no blank space left for them, so they <b>disappeared</b>. The other choices don't follow from the cause described.`,
  },
  {
    id: 'e31', domain: 'info', skill: 'Inferences', difficulty: 'Hard',
    passage: `Red-eyed tree frogs lay their eggs on leaves hanging over ponds; when the tadpoles hatch, they drop into the water below. In experiments, embryos exposed to vibrations resembling those made by an attacking snake hatched early and escaped, while embryos exposed to vibrations from falling rain did not hatch early. These findings suggest that the embryos ______`,
    prompt: 'Which choice most logically completes the text?',
    choices: [
      'can distinguish between vibrations that signal danger and vibrations that do not.',
      'hatch only during heavy rainstorms.',
      'are unaffected by vibrations of any kind.',
      'are safer from predators before hatching than after.',
    ],
    answer: 0,
    explanation: `Two kinds of vibration produced two different responses: early hatching for snake-like vibrations, none for rain. So the embryos must be able to <b>tell the difference</b>. B and C contradict the results, and D isn't supported (they escape <i>by</i> hatching).`,
  },
  {
    id: 'e32', domain: 'expression', skill: 'Transitions', difficulty: 'Hard',
    passage: `The de Havilland Comet, the world's first commercial jet airliner, entered service in 1952 and cut long-distance travel times dramatically. ______ a series of crashes revealed that the stress around the aircraft's nearly square windows was weakening the fuselage, and the entire fleet was grounded in 1954.`,
    prompt: 'Which choice completes the text with the most logical transition?',
    choices: ['Within two years, however,', 'As a result,', 'In addition,', 'Specifically,'],
    answer: 0,
    explanation: `The first sentence describes success; the second describes failure and grounding. That's a <b>contrast</b> with a time shift (1952 to 1954), so "Within two years, however" fits. The crashes weren't caused by the shorter travel times (B), they aren't an additional benefit (C), and they aren't a detail of the first sentence (D).`,
  },
  {
    id: 'e33', domain: 'expression', skill: 'Rhetorical Synthesis', difficulty: 'Easy',
    passage: `<p>While researching a topic, a student has taken the following notes:</p><ul><li>The Great Barrier Reef is located off the coast of Queensland, Australia.</li><li>It is the world's largest coral reef system.</li><li>It covers an area of about 344,400 square kilometers.</li><li>It is home to more than 1,500 species of fish.</li></ul>`,
    prompt: 'The student wants to emphasize the size of the Great Barrier Reef. Which choice most effectively uses relevant information from the notes to accomplish this goal?',
    choices: [
      'The Great Barrier Reef, the world\'s largest coral reef system, covers about 344,400 square kilometers.',
      'The Great Barrier Reef is located off the coast of Queensland, Australia.',
      'More than 1,500 species of fish live in the Great Barrier Reef.',
      'The Great Barrier Reef is a coral reef system near Queensland.',
    ],
    answer: 0,
    explanation: `The goal is <b>size</b>. Only A uses both size details: "world's largest" and the area. B and D give location, and C gives biodiversity.`,
  },
  {
    id: 'e34', domain: 'expression', skill: 'Rhetorical Synthesis', difficulty: 'Hard',
    passage: `<p>While researching a topic, a student has taken the following notes:</p><ul><li>Hedy Lamarr was a Hollywood film actress in the 1930s and 1940s.</li><li>With composer George Antheil, she co-invented a "frequency-hopping" communication system, patented in 1942.</li><li>The system was designed to keep radio-guided torpedoes from being jammed.</li><li>Frequency-hopping principles were later incorporated into technologies such as Wi-Fi and Bluetooth.</li></ul>`,
    prompt: 'The student wants to introduce Lamarr\'s invention to an audience unfamiliar with her, emphasizing the invention\'s lasting influence. Which choice most effectively uses relevant information from the notes to accomplish this goal?',
    choices: [
      'Hedy Lamarr, a 1930s and 1940s film actress, co-invented a frequency-hopping system whose principles were later incorporated into technologies such as Wi-Fi and Bluetooth.',
      'In 1942, Lamarr and Antheil patented a system designed to keep radio-guided torpedoes from being jammed.',
      'Frequency-hopping principles were later incorporated into technologies such as Wi-Fi and Bluetooth.',
      'Hedy Lamarr, who worked with composer George Antheil, was a Hollywood film actress.',
    ],
    answer: 0,
    explanation: `There are two goals: <b>introduce Lamarr</b> to people who don't know her, and show <b>lasting influence</b>. A does both. B lacks the introduction and the influence, C never mentions Lamarr, and D never mentions the invention.`,
  },
);

MATH_PRACTICE.push(
  { id: 'ma1', domain: 'algebra', skill: 'Linear equations in one variable', difficulty: 'Medium', type: 'spr',
    prompt: 'What value of <i>x</i> satisfies (2/3)<i>x</i> + 4 = 10?', answer: 9, answerText: '9',
    explanation: 'Subtract 4: (2/3)<i>x</i> = 6. Multiply both sides by 3/2: <i>x</i> = <b>9</b>.' },
  { id: 'ma2', domain: 'algebra', skill: 'Linear equations in one variable', difficulty: 'Hard',
    prompt: 'In the equation 3(<i>x</i> − 2) = 3<i>x</i> + <i>k</i>, <i>k</i> is a constant. For what value of <i>k</i> does the equation have infinitely many solutions?',
    choices: ['−6', '−2', '2', '6'], answer: 0,
    explanation: 'Distribute: 3<i>x</i> − 6 = 3<i>x</i> + <i>k</i>. The equation is true for every <i>x</i> only when both sides are identical, so <i>k</i> = <b>−6</b>. Any other value of <i>k</i> gives <i>no</i> solution.' },
  { id: 'ma3', domain: 'algebra', skill: 'Linear functions', difficulty: 'Easy',
    prompt: 'A plumber charges according to the function <i>f</i>(<i>h</i>) = 50<i>h</i> + 75, where <i>f</i>(<i>h</i>) is the total charge, in dollars, for <i>h</i> hours of work. What is the best interpretation of 75 in this context?',
    choices: ['A fixed charge that applies before any hours of work', 'The charge for each hour of work', 'The total charge for 1 hour of work', 'The number of hours worked'], answer: 0,
    explanation: 'When <i>h</i> = 0, <i>f</i>(0) = 75. The constant term is the charge before any hours are worked: a <b>fixed fee</b>. The 50 is the hourly rate (B), and 1 hour costs $125 (C).' },
  { id: 'ma4', domain: 'algebra', skill: 'Linear functions', difficulty: 'Hard', type: 'spr',
    prompt: 'For the linear function <i>f</i>, <i>f</i>(1) = 7 and <i>f</i>(5) = 19. What is the value of <i>f</i>(10)?', answer: 34, answerText: '34',
    desmos: ['(1,7)', '(5,19)', 'f(x)=3x+4'],
    explanation: 'Slope = (19 − 7)/(5 − 1) = 3. Using <i>f</i>(1) = 7: 7 = 3(1) + <i>b</i>, so <i>b</i> = 4 and <i>f</i>(<i>x</i>) = 3<i>x</i> + 4. Then <i>f</i>(10) = 30 + 4 = <b>34</b>.' },
  { id: 'ma5', domain: 'algebra', skill: 'Linear equations in two variables', difficulty: 'Easy',
    prompt: 'Which point (<i>x</i>, <i>y</i>) lies on the line 2<i>x</i> + 3<i>y</i> = 12?',
    choices: ['(3, 2)', '(2, 3)', '(6, 1)', '(0, 6)'], answer: 0,
    desmos: ['2x+3y=12'],
    explanation: 'Plug in each point. (3, 2): 2(3) + 3(2) = 12 ✓. (2, 3) gives 13, (6, 1) gives 15, and (0, 6) gives 18. The answer is <b>(3, 2)</b>.' },
  { id: 'ma6', domain: 'algebra', skill: 'Linear equations in two variables', difficulty: 'Medium', type: 'spr',
    prompt: 'At a museum, adult tickets cost $12 and child tickets cost $8. A family spent $76 on 3 adult tickets and some child tickets. How many child tickets did the family buy?', answer: 5, answerText: '5',
    explanation: 'Write 12(3) + 8<i>c</i> = 76. Then 36 + 8<i>c</i> = 76, so 8<i>c</i> = 40 and <i>c</i> = <b>5</b>.' },
  { id: 'ma7', domain: 'algebra', skill: 'Systems of linear equations', difficulty: 'Medium',
    prompt: 'A theater sold 200 tickets for a total of $2,600. Adult tickets cost $15 each and student tickets cost $10 each. How many adult tickets were sold?',
    choices: ['80', '100', '120', '140'], answer: 2,
    desmos: ['a+s=200', '15a+10s=2600'],
    explanation: 'Let <i>a</i> = adult and <i>s</i> = student tickets. <i>a</i> + <i>s</i> = 200 and 15<i>a</i> + 10<i>s</i> = 2600. Substitute <i>s</i> = 200 − <i>a</i>: 15<i>a</i> + 2000 − 10<i>a</i> = 2600, so 5<i>a</i> = 600 and <i>a</i> = <b>120</b>. Check: 120(15) + 80(10) = 1800 + 800 = 2600 ✓.' },
  { id: 'ma8', domain: 'algebra', skill: 'Systems of linear equations', difficulty: 'Hard',
    prompt: '<span class="math-block">2<i>x</i> + 4<i>y</i> = 10<br><i>x</i> + <i>ay</i> = 7</span>In the system of equations above, <i>a</i> is a constant. For what value of <i>a</i> does the system have no solution?',
    choices: ['1/2', '2', '4', '7'], answer: 1,
    desmos: ['2x+4y=10', 'x+ay=7', 'a=1'],
    explanation: 'A linear system has no solution when the lines are parallel: same slope, different intercepts. Divide the first equation by 2: <i>x</i> + 2<i>y</i> = 5. If <i>a</i> = 2, the second equation is <i>x</i> + 2<i>y</i> = 7, which is parallel but different. So <i>a</i> = <b>2</b>.<br><b>Desmos:</b> drag the <i>a</i> slider and watch the lines become parallel at <i>a</i> = 2.' },
  { id: 'ma9', domain: 'algebra', skill: 'Linear inequalities', difficulty: 'Easy',
    prompt: 'Which value of <i>x</i> is a solution to the inequality 4<i>x</i> − 7 &gt; 9?',
    choices: ['2', '3', '4', '5'], answer: 3,
    explanation: 'Add 7: 4<i>x</i> &gt; 16, so <i>x</i> &gt; 4. Only <b>5</b> is greater than 4. Note that 4 itself doesn\'t work, because the inequality is strict (&gt;, not ≥).' },
  { id: 'ma10', domain: 'algebra', skill: 'Linear inequalities', difficulty: 'Medium',
    prompt: 'A delivery van can safely carry at most 1,500 pounds. The driver weighs 180 pounds, and each box weighs 40 pounds. Which inequality represents the possible numbers of boxes, <i>b</i>, the van can carry with the driver?',
    choices: ['40<i>b</i> + 180 ≤ 1,500', '40<i>b</i> + 180 ≥ 1,500', '180<i>b</i> + 40 ≤ 1,500', '40<i>b</i> ≤ 1,500 + 180'], answer: 0,
    explanation: 'Total weight = driver + boxes = 180 + 40<i>b</i>. "At most" means ≤. So <b>40<i>b</i> + 180 ≤ 1,500</b>. B uses the wrong direction, C swaps the weights, and D adds the driver\'s weight instead of counting it toward the limit.' },
  { id: 'ma11', domain: 'advanced', skill: 'Equivalent expressions', difficulty: 'Easy',
    prompt: 'Which expression is equivalent to 3(2<i>x</i> − 5) − 4<i>x</i>?',
    choices: ['2<i>x</i> − 15', '2<i>x</i> − 5', '10<i>x</i> − 15', '−<i>x</i> − 15'], answer: 0,
    explanation: 'Distribute: 6<i>x</i> − 15 − 4<i>x</i>. Combine like terms: <b>2<i>x</i> − 15</b>. B forgets to multiply the 5 by 3.' },
  { id: 'ma12', domain: 'advanced', skill: 'Equivalent expressions', difficulty: 'Hard', type: 'spr',
    prompt: 'If (<i>ax</i> + 3)(2<i>x</i> − 5) = 6<i>x</i><sup>2</sup> + <i>bx</i> − 15 for all values of <i>x</i>, where <i>a</i> and <i>b</i> are constants, what is the value of <i>b</i>?', answer: -9, answerText: '−9',
    explanation: 'Expand the left side: 2<i>ax</i><sup>2</sup> − 5<i>ax</i> + 6<i>x</i> − 15. Match the <i>x</i><sup>2</sup> terms: 2<i>a</i> = 6, so <i>a</i> = 3. Match the <i>x</i> terms: <i>b</i> = −5<i>a</i> + 6 = −15 + 6 = <b>−9</b>.' },
  { id: 'ma13', domain: 'advanced', skill: 'Nonlinear functions', difficulty: 'Hard',
    prompt: 'The value, in dollars, of a car <i>t</i> years after it was purchased is modeled by <i>V</i>(<i>t</i>) = 24,000(0.85)<sup><i>t</i></sup>. Which statement is the best interpretation of the model?',
    choices: ['The car loses 15% of its value each year.', 'The car loses $15 of its value each year.', 'The car loses 85% of its value each year.', 'The car\'s value increases by 15% each year.'], answer: 0,
    desmos: ['V(t)=24000(0.85)^t'],
    explanation: 'A growth factor of 0.85 means each year the car keeps 85% of its value, so it <b>loses 15%</b> per year (1 − 0.85 = 0.15). C confuses the amount kept with the amount lost. B describes linear decay.' },
  { id: 'ma14', domain: 'psda', skill: 'Ratios, rates & proportions', difficulty: 'Easy', type: 'spr',
    prompt: 'On a map, 1 inch represents 25 miles. Two cities are 3.5 inches apart on the map. How many miles apart are the cities?', answer: 87.5, answerText: '87.5',
    explanation: 'Multiply: 3.5 × 25 = <b>87.5</b> miles.' },
  { id: 'ma15', domain: 'psda', skill: 'Ratios, rates & proportions', difficulty: 'Hard',
    prompt: 'A faucet leaks 3 milliliters of water every 10 seconds. At this rate, how many liters of water leak in one day? (1 liter = 1,000 milliliters)',
    choices: ['2.592', '25.92', '259.2', '25,920'], answer: 1,
    explanation: 'Rate = 0.3 mL per second. One day = 24 × 60 × 60 = 86,400 seconds. 0.3 × 86,400 = 25,920 mL = <b>25.92</b> liters. D is the answer in milliliters, a classic unit trap.' },
  { id: 'ma16', domain: 'psda', skill: 'Percentages', difficulty: 'Easy', type: 'spr',
    prompt: 'What is 15% of 240?', answer: 36, answerText: '36',
    explanation: '0.15 × 240 = <b>36</b>. Mental-math shortcut: 10% is 24 and 5% is 12, so 15% is 36.' },
  { id: 'ma17', domain: 'psda', skill: 'Percentages', difficulty: 'Hard',
    prompt: 'The population of a town increased by 20% from 2010 to 2015 and then decreased by 20% from 2015 to 2020. The 2020 population is what percent of the 2010 population?',
    choices: ['96%', '100%', '104%', '80%'], answer: 0,
    explanation: 'Use multipliers: 1.20 × 0.80 = 0.96, so the 2020 population is <b>96%</b> of the 2010 population. The 20% decrease applies to a larger number than the 20% increase did, so the changes don\'t cancel out (B).' },
  { id: 'ma18', domain: 'psda', skill: 'One-variable data', difficulty: 'Medium',
    prompt: 'Data set A is {10, 10, 10, 10, 10}. Data set B is {2, 6, 10, 14, 18}. Which statement is true?',
    choices: ['The means are equal, and data set B has the greater standard deviation.', 'The means are equal, and data set A has the greater standard deviation.', 'Data set B has the greater mean.', 'The two data sets have the same standard deviation.'], answer: 0,
    explanation: 'Both sets have a mean of 10. Standard deviation measures spread. Set A has no spread at all (SD = 0), while set B\'s values are far from 10, so <b>B has the greater standard deviation</b>.' },
  { id: 'ma19', domain: 'psda', skill: 'Two-variable data', difficulty: 'Easy',
    prompt: 'For a group of students, the line of best fit relating hours studied, <i>x</i>, to test score, <i>y</i>, is <i>y</i> = 4.2<i>x</i> + 61. What is the best interpretation of 4.2 in this context?',
    choices: ['For each additional hour studied, the predicted test score increases by 4.2 points.', 'The predicted test score for a student who studies 0 hours is 4.2.', 'The students studied an average of 4.2 hours.', 'The highest possible score increases by 4.2 points each hour.'], answer: 0,
    explanation: 'In <i>y</i> = <i>mx</i> + <i>b</i>, the slope <i>m</i> is the change in <i>y</i> per 1-unit increase in <i>x</i>. So each extra hour adds <b>4.2 predicted points</b>. The predicted score at 0 hours is 61, the <i>y</i>-intercept (B).' },
  { id: 'ma20', domain: 'psda', skill: 'Two-variable data', difficulty: 'Medium', type: 'spr',
    prompt: 'Using the line of best fit <i>y</i> = 4.2<i>x</i> + 61, where <i>x</i> is hours studied and <i>y</i> is test score, what is the predicted score for a student who studies 5 hours?', answer: 82, answerText: '82',
    explanation: '<i>y</i> = 4.2(5) + 61 = 21 + 61 = <b>82</b>.' },
  { id: 'ma21', domain: 'psda', skill: 'Two-variable data', difficulty: 'Hard',
    prompt: '<table class="data-table" style="max-width:320px"><thead><tr><th><i>x</i></th><th>0</th><th>1</th><th>2</th><th>3</th></tr></thead><tbody><tr><td><b><i>y</i></b></td><td>5</td><td>10</td><td>20</td><td>40</td></tr></tbody></table>Which equation best models the relationship between <i>x</i> and <i>y</i> in the table?',
    choices: ['<i>y</i> = 5(2)<sup><i>x</i></sup>', '<i>y</i> = 5<i>x</i> + 5', '<i>y</i> = 2<i>x</i> + 5', '<i>y</i> = 5<i>x</i><sup>2</sup>'], answer: 0,
    desmos: ['(0,5)', '(1,10)', '(2,20)', '(3,40)', 'y=5(2)^x'],
    explanation: 'Each time <i>x</i> goes up by 1, <i>y</i> <b>doubles</b>, which is exponential growth with a factor of 2. Starting value (<i>x</i> = 0) is 5, so <i>y</i> = 5(2)<sup><i>x</i></sup>. Check <i>x</i> = 3: 5 · 8 = 40 ✓. B gives 20 at <i>x</i> = 3, and D gives 0 at <i>x</i> = 0.' },
  { id: 'ma22', domain: 'psda', skill: 'Probability', difficulty: 'Easy',
    prompt: 'A bag contains 4 red, 6 blue, and 10 green marbles. If one marble is chosen at random, what is the probability that it is blue?',
    choices: ['3/10', '3/7', '1/6', '1/2'], answer: 0,
    explanation: 'There are 4 + 6 + 10 = 20 marbles, and 6 are blue. 6/20 = <b>3/10</b>. B compares blue to non-blue marbles (6 to 14). That ratio is the odds, not the probability.' },
  { id: 'ma23', domain: 'psda', skill: 'Probability', difficulty: 'Hard', type: 'spr',
    prompt: '<table class="data-table" style="max-width:420px"><thead><tr><th></th><th>Likes schedule</th><th>Dislikes schedule</th><th>Total</th></tr></thead><tbody><tr><td><b>Juniors</b></td><td>30</td><td>20</td><td>50</td></tr><tr><td><b>Seniors</b></td><td>45</td><td>5</td><td>50</td></tr></tbody></table>The table summarizes survey results about a new school schedule. If a student who dislikes the schedule is selected at random, what is the probability that the student is a junior?', answer: 0.8, answerText: '4/5 or .8',
    explanation: '"A student who dislikes the schedule" restricts the group to the Dislikes column: 20 + 5 = 25 students. Of those, 20 are juniors: 20/25 = <b>4/5</b> = 0.8. Using 20/100 or 20/50 is the trap.' },
  { id: 'ma24', domain: 'psda', skill: 'Inference & margin of error', difficulty: 'Medium',
    prompt: 'A random sample of 400 registered voters in a city found that 52% support a ballot measure. The margin of error for the estimate is ±3 percentage points. Which is the most appropriate conclusion?',
    choices: ['It is plausible that between 49% and 55% of all registered voters in the city support the measure.', 'Exactly 52% of all registered voters in the city support the measure.', 'The measure will definitely pass.', 'Between 49% and 55% of the 400 voters surveyed support the measure.'], answer: 0,
    explanation: 'A margin of error describes a plausible range for the <b>population</b>: 52 ± 3 = 49% to 55%. B ignores uncertainty. C can\'t be concluded because 49% is in the range. D is wrong because the sample\'s value is exactly 52%; the range is about the population.' },
  { id: 'ma25', domain: 'psda', skill: 'Inference & margin of error', difficulty: 'Hard',
    prompt: 'Researchers plan to repeat a survey and want a smaller margin of error. Which change to their method would most likely accomplish this?',
    choices: ['Increasing the sample size while still selecting participants at random', 'Decreasing the sample size', 'Surveying only people who volunteer to participate', 'Surveying only people from one neighborhood'], answer: 0,
    explanation: 'Larger random samples produce <b>smaller margins of error</b>. B increases the margin of error. C and D introduce bias, which a margin of error doesn\'t account for at all.' },
  { id: 'ma26', domain: 'psda', skill: 'Evaluating statistical claims', difficulty: 'Medium',
    prompt: 'A researcher surveyed 500 people at a gym and found that 80% of them exercise at least three times a week. Which conclusion is most appropriate?',
    choices: ['The results can\'t be generalized to all adults in the city, because the sample wasn\'t randomly selected from that population.', 'About 80% of all adults in the city exercise at least three times a week.', 'Going to a gym causes people to exercise more often.', 'The survey is invalid because 500 people is too small a sample.'], answer: 0,
    explanation: 'People surveyed <i>at a gym</i> are not representative of all adults, so the sample is <b>biased</b> and can\'t be generalized. B makes that error. C claims causation from a survey, and D is wrong because 500 is a reasonable size; the problem is how they were chosen.' },
  { id: 'ma27', domain: 'psda', skill: 'Evaluating statistical claims', difficulty: 'Hard',
    prompt: 'In a study, 1,000 adult volunteers were randomly assigned to take either a new supplement or a placebo for six months. The supplement group had a significantly lower average blood pressure at the end of the study. Which conclusion is best supported?',
    choices: ['The supplement likely caused lower blood pressure among people similar to the volunteers.', 'The supplement lowers blood pressure for all people.', 'No conclusion about cause and effect can be drawn from this study.', 'The placebo raised blood pressure in the placebo group.'], answer: 0,
    explanation: '<b>Random assignment</b> allows a cause-and-effect conclusion, so C is wrong. But the participants were volunteers, not a random sample of all people, so the result applies to <b>people like the volunteers</b>, not everyone (B). D isn\'t supported.' },
  { id: 'ma28', domain: 'geometry', skill: 'Area & volume', difficulty: 'Easy', type: 'spr',
    prompt: 'A triangle has a base of 10 centimeters and a height of 6 centimeters. What is the area of the triangle, in square centimeters?', answer: 30, answerText: '30',
    explanation: 'A = ½ × base × height = ½ × 10 × 6 = <b>30</b>. Forgetting the ½ gives 60.' },
  { id: 'ma29', domain: 'geometry', skill: 'Area & volume', difficulty: 'Hard',
    prompt: 'A cube has a total surface area of 150 square inches. What is the volume of the cube, in cubic inches?',
    choices: ['25', '125', '150', '625'], answer: 1,
    explanation: 'A cube has 6 equal square faces: 6<i>s</i><sup>2</sup> = 150, so <i>s</i><sup>2</sup> = 25 and <i>s</i> = 5. Volume = <i>s</i><sup>3</sup> = <b>125</b>. A is the area of one face.' },
  { id: 'ma30', domain: 'geometry', skill: 'Lines, angles & triangles', difficulty: 'Easy', type: 'spr',
    prompt: 'Two angles form a linear pair (together they make a straight line). One angle measures 115°. What is the measure, in degrees, of the other angle?', answer: 65, answerText: '65',
    explanation: 'Angles on a straight line add to 180°: 180 − 115 = <b>65</b>.' },
  { id: 'ma31', domain: 'geometry', skill: 'Lines, angles & triangles', difficulty: 'Medium',
    prompt: 'Triangle <i>ABC</i> is similar to triangle <i>DEF</i>, where side <i>AB</i> corresponds to side <i>DE</i> and side <i>BC</i> corresponds to side <i>EF</i>. If <i>AB</i> = 6, <i>DE</i> = 9, and <i>BC</i> = 8, what is the length of <i>EF</i>?',
    choices: ['10', '11', '12', '13.5'], answer: 2,
    explanation: 'Similar triangles have proportional sides. The scale factor is <i>DE</i>/<i>AB</i> = 9/6 = 1.5, so <i>EF</i> = 8 × 1.5 = <b>12</b>. A adds 3 instead of multiplying, a common mistake.' },
  { id: 'ma32', domain: 'geometry', skill: 'Lines, angles & triangles', difficulty: 'Hard', type: 'spr',
    prompt: 'Parallel lines ℓ and <i>m</i> are intersected by a transversal. At line ℓ, one of the angles formed measures (3<i>x</i> + 10)°. The corresponding angle at line <i>m</i> measures (5<i>x</i> − 30)°. What is the value of <i>x</i>?', answer: 20, answerText: '20',
    explanation: 'Corresponding angles formed by a transversal across parallel lines are <b>equal</b>: 3<i>x</i> + 10 = 5<i>x</i> − 30 → 40 = 2<i>x</i> → <i>x</i> = <b>20</b>. (Each angle measures 70°.)' },
  { id: 'ma33', domain: 'geometry', skill: 'Right triangles & trigonometry', difficulty: 'Hard',
    prompt: 'A right triangle has legs of length 5 and 12. What is the tangent of the triangle\'s smallest angle?',
    choices: ['5/12', '12/5', '5/13', '12/13'], answer: 0,
    explanation: 'The smallest angle is opposite the shortest side (5), so its adjacent leg is 12. tan = opposite/adjacent = <b>5/12</b>. C is the sine of that angle (hypotenuse = 13).' },
  { id: 'ma34', domain: 'geometry', skill: 'Circles', difficulty: 'Easy',
    prompt: 'A circle in the <i>xy</i>-plane has the equation (<i>x</i> − 2)<sup>2</sup> + (<i>y</i> + 5)<sup>2</sup> = 16. What are the coordinates of the center of the circle?',
    choices: ['(2, −5)', '(−2, 5)', '(2, 5)', '(−2, −5)'], answer: 0,
    desmos: ['(x-2)^2+(y+5)^2=16'],
    explanation: 'In (<i>x</i> − <i>h</i>)<sup>2</sup> + (<i>y</i> − <i>k</i>)<sup>2</sup> = <i>r</i><sup>2</sup>, the center is (<i>h</i>, <i>k</i>). Here <i>y</i> + 5 = <i>y</i> − (−5), so the center is <b>(2, −5)</b>. The radius is 4.' },
  { id: 'ma35', domain: 'geometry', skill: 'Circles', difficulty: 'Medium',
    prompt: 'A circle has a radius of 6. What is the length of an arc of the circle with a central angle of 60°?',
    choices: ['π', '2π', '6π', '12π'], answer: 1,
    explanation: 'Arc length = (central angle / 360) × circumference = (60/360) × 2π(6) = (1/6)(12π) = <b>2π</b>. D is the full circumference.' },
);

// ---------- Vocab ----------
const VOCAB_GROUPS = [
  { id: 'tone', name: 'Tone & Attitude', desc: 'Words the SAT uses to describe how an author or character feels.' },
  { id: 'argument', name: 'Argument & Evidence', desc: 'Words for supporting, weakening, and responding to claims.' },
  { id: 'change', name: 'Change & Degree', desc: 'Words for increasing, decreasing, and how big an effect is.' },
  { id: 'multiple', name: 'Common Words, Uncommon Meanings', desc: 'Familiar words the SAT tests in a less familiar sense.' },
  { id: 'character', name: 'Describing People & Work', desc: 'Words for personality traits and ways of working.' },
];

const VOCAB_WORDS = [
  { word: 'ambivalent', pos: 'adj.', group: 'tone', def: 'having mixed or contradictory feelings', ex: 'She felt ambivalent about the move: excited for the new job but sad to leave her friends.' },
  { word: 'candid', pos: 'adj.', group: 'tone', def: 'frank, honest, and direct', ex: 'In a candid interview, the coach admitted the team had played poorly.' },
  { word: 'wry', pos: 'adj.', group: 'tone', def: 'dryly or mockingly humorous', ex: 'He gave a wry smile when his umbrella broke on the first rainy day.' },
  { word: 'reverent', pos: 'adj.', group: 'tone', def: 'showing deep respect', ex: 'Visitors spoke in reverent whispers inside the ancient temple.' },
  { word: 'skeptical', pos: 'adj.', group: 'tone', def: 'doubtful; not easily convinced', ex: 'Scientists were skeptical of the claim until it was independently tested.' },
  { word: 'indifferent', pos: 'adj.', group: 'tone', def: 'having no particular interest or concern', ex: 'The cat seemed indifferent to the expensive new toy.' },
  { word: 'substantiate', pos: 'v.', group: 'argument', def: 'to support with proof or evidence', ex: 'The reporter needed documents to substantiate the allegations.' },
  { word: 'refute', pos: 'v.', group: 'argument', def: 'to prove a claim wrong', ex: 'New measurements refuted the idea that the planet had no atmosphere.' },
  { word: 'concede', pos: 'v.', group: 'argument', def: 'to admit, often reluctantly, that something is true', ex: 'The senator conceded that the bill had flaws but still supported it.' },
  { word: 'undermine', pos: 'v.', group: 'argument', def: 'to weaken gradually or secretly', ex: 'Constant interruptions undermined the speaker\'s confidence.' },
  { word: 'corroborate', pos: 'v.', group: 'argument', def: 'to confirm or give support to', ex: 'Two witnesses corroborated her account of the accident.' },
  { word: 'tenuous', pos: 'adj.', group: 'argument', def: 'very weak or slight; flimsy', ex: 'The link between the two events was tenuous at best.' },
  { word: 'exacerbate', pos: 'v.', group: 'change', def: 'to make a problem worse', ex: 'Skipping sleep only exacerbated his stress before the exam.' },
  { word: 'mitigate', pos: 'v.', group: 'change', def: 'to make less severe or harmful', ex: 'Sea walls help mitigate damage from storm surges.' },
  { word: 'proliferate', pos: 'v.', group: 'change', def: 'to increase rapidly in number', ex: 'Food trucks have proliferated downtown over the past five years.' },
  { word: 'wane', pos: 'v.', group: 'change', def: 'to decrease gradually in size, strength, or importance', ex: 'Public interest in the story waned after a few weeks.' },
  { word: 'negligible', pos: 'adj.', group: 'change', def: 'so small as to be unimportant', ex: 'The price difference between the two brands is negligible.' },
  { word: 'pervasive', pos: 'adj.', group: 'change', def: 'spreading widely throughout an area or group', ex: 'The smell of smoke was pervasive after the fire.' },
  { word: 'check', pos: 'v.', group: 'multiple', def: 'to stop or slow the progress of; restrain', ex: 'The new dam helped check the river\'s seasonal flooding.' },
  { word: 'qualify', pos: 'v.', group: 'multiple', def: 'to limit or modify a statement', ex: 'She qualified her praise by noting a few weaknesses.' },
  { word: 'sound', pos: 'adj.', group: 'multiple', def: 'valid, logical, well-founded', ex: 'The judges found her reasoning sound.' },
  { word: 'novel', pos: 'adj.', group: 'multiple', def: 'new and original', ex: 'The engineers proposed a novel approach to storing solar energy.' },
  { word: 'appreciate', pos: 'v.', group: 'multiple', def: 'to increase in value', ex: 'The house appreciated by 20% over ten years.' },
  { word: 'champion', pos: 'v.', group: 'multiple', def: 'to support or fight for a cause', ex: 'She championed better funding for public libraries.' },
  { word: 'meticulous', pos: 'adj.', group: 'character', def: 'showing great attention to detail', ex: 'The meticulous editor caught every misplaced comma.' },
  { word: 'pragmatic', pos: 'adj.', group: 'character', def: 'practical; focused on what works', ex: 'Rather than wait for a perfect plan, they took a pragmatic first step.' },
  { word: 'obstinate', pos: 'adj.', group: 'character', def: 'stubbornly refusing to change one\'s mind', ex: 'The obstinate toddler refused to wear anything but rain boots.' },
  { word: 'prolific', pos: 'adj.', group: 'character', def: 'producing a large amount of work', ex: 'A prolific writer, she published two novels a year.' },
  { word: 'diffident', pos: 'adj.', group: 'character', def: 'shy and lacking self-confidence', ex: 'The diffident student rarely raised his hand, though he knew the answers.' },
  { word: 'magnanimous', pos: 'adj.', group: 'character', def: 'generous and forgiving, especially toward a rival', ex: 'In a magnanimous gesture, the champion praised her opponent\'s skill.' },
];

const VMEAN = (w) => `As used in the text, what does the word "${w}" most nearly mean?`;
const VOCAB_PRACTICE = [
  { id: 'v1', domain: 'tone', skill: 'ambivalent', difficulty: 'Easy', passage: 'Although she had long criticized the policy, the senator\'s reaction to the revised version was ______: she praised several of its provisions while expressing doubts about others.', prompt: WIC2, choices: ['ambivalent', 'reverent', 'indifferent', 'wry'], answer: 0, explanation: '<b>Ambivalent</b> = having mixed feelings. Praising some parts while doubting others is a mixed reaction. "Indifferent" (not caring) is a trap: she clearly cares.' },
  { id: 'v2', domain: 'tone', skill: 'wry', difficulty: 'Medium', passage: 'Known for his ______ humor, the columnist often made readers laugh with understated, slightly mocking observations about everyday life.', prompt: WIC2, choices: ['wry', 'candid', 'reverent', 'skeptical'], answer: 0, explanation: '<b>Wry</b> = dryly or mockingly humorous. "Understated, slightly mocking" is the definition. "Candid" means honest, not humorous.' },
  { id: 'v3', domain: 'tone', skill: 'candid', difficulty: 'Hard', passage: 'Rather than offering the vague reassurances investors expected, the CEO was strikingly ______, openly acknowledging the company\'s losses and the mistakes that had caused them.', prompt: WIC2, choices: ['candid', 'ambivalent', 'indifferent', 'reverent'], answer: 0, explanation: '<b>Candid</b> = frank and direct. "Rather than vague reassurances" plus "openly acknowledging" points to honesty. Nothing suggests mixed feelings (B) or a lack of concern (C).' },
  { id: 'v4', domain: 'argument', skill: 'corroborate', difficulty: 'Easy', passage: 'The newly discovered fossils ______ the earlier hypothesis, confirming that feathered dinosaurs once lived in the region.', prompt: WIC2, choices: ['corroborate', 'refute', 'concede', 'undermine'], answer: 0, explanation: '<b>Corroborate</b> = confirm. The word "confirming" defines the blank. "Refute" and "undermine" are opposites.' },
  { id: 'v5', domain: 'argument', skill: 'concede', difficulty: 'Medium', passage: 'While the critic ______ that the film\'s visual effects were impressive, she maintained that its plot was deeply flawed.', prompt: WIC2, choices: ['conceded', 'refuted', 'substantiated', 'corroborated'], answer: 0, explanation: '<b>Concede</b> = admit something, often reluctantly. "While…she maintained" shows she grants one point before arguing the other. "Refuted" would mean she proved the effects <i>weren\'t</i> impressive.' },
  { id: 'v6', domain: 'argument', skill: 'tenuous', difficulty: 'Hard', passage: 'The connection the author draws between the two historical events is ______ at best; the only evidence offered is that both occurred in the same year.', prompt: WIC2, choices: ['tenuous', 'pervasive', 'sound', 'meticulous'], answer: 0, explanation: '<b>Tenuous</b> = weak or flimsy. Occurring in the same year is very thin evidence. "Sound" (valid) is the opposite, and "at best" signals a negative word.' },
  { id: 'v7', domain: 'change', skill: 'mitigate', difficulty: 'Easy', passage: 'Planting trees along the riverbank helped ______ the effects of flooding by absorbing excess water and slowing runoff.', prompt: WIC2, choices: ['mitigate', 'exacerbate', 'proliferate', 'wane'], answer: 0, explanation: '<b>Mitigate</b> = make less severe. Absorbing water reduces flood damage. "Exacerbate" (make worse) is the opposite.' },
  { id: 'v8', domain: 'change', skill: 'wane', difficulty: 'Medium', passage: 'Interest in the once-popular board game began to ______ in the 1990s as video games captured more and more of players\' attention.', prompt: WIC2, choices: ['wane', 'proliferate', 'mitigate', 'exacerbate'], answer: 0, explanation: '<b>Wane</b> = decrease gradually. Attention shifting to video games means interest in the board game declined. "Proliferate" means to increase rapidly.' },
  { id: 'v9', domain: 'change', skill: 'negligible', difficulty: 'Hard', passage: 'The researchers concluded that the additive\'s effect on fuel efficiency was ______: cars using it averaged only 0.1 more miles per gallon, a difference well within the margin of error.', prompt: WIC2, choices: ['negligible', 'pervasive', 'profound', 'exacerbated'], answer: 0, explanation: '<b>Negligible</b> = too small to matter. A 0.1 mpg change "within the margin of error" is essentially no effect. "Profound" is the opposite.' },
  { id: 'v10', domain: 'multiple', skill: 'check', difficulty: 'Easy', passage: 'The new regulations were designed to <b>check</b> the rapid growth of unlicensed construction across the city.', prompt: VMEAN('check'), choices: ['restrain', 'examine', 'mark', 'pay for'], answer: 0, explanation: 'Regulations designed to stop "rapid growth" are meant to <b>restrain</b> it. "Examine" is the everyday meaning of check, which is the trap here.' },
  { id: 'v11', domain: 'multiple', skill: 'qualify', difficulty: 'Medium', passage: 'The scientist was careful to <b>qualify</b> her claim, noting that the results applied only to adult mice and might not hold for other species.', prompt: VMEAN('qualify'), choices: ['limit', 'certify', 'prepare', 'compete'], answer: 0, explanation: 'Saying the results "applied only to adult mice" narrows the claim, so she <b>limited</b> it. "Qualify" as in "qualify for a race" (compete) or "be certified" doesn\'t fit.' },
  { id: 'v12', domain: 'multiple', skill: 'sound', difficulty: 'Hard', passage: 'Although the plan seemed unusual at first, the reviewers ultimately agreed that its underlying reasoning was <b>sound</b>.', prompt: VMEAN('sound'), choices: ['valid', 'noisy', 'healthy', 'deep'], answer: 0, explanation: 'Reasoning that reviewers "agreed" with is logical and well-founded: <b>valid</b>. "Healthy" (as in "safe and sound") is a tempting trap, but reasoning isn\'t healthy or unhealthy.' },
  { id: 'v13', domain: 'character', skill: 'meticulous', difficulty: 'Easy', passage: 'The ______ archivist labeled every folder, cross-checked each date, and recorded even the smallest tear in the documents.', prompt: WIC2, choices: ['meticulous', 'obstinate', 'diffident', 'prolific'], answer: 0, explanation: '<b>Meticulous</b> = extremely careful and precise. The details (labeling every folder, recording the smallest tear) define it.' },
  { id: 'v14', domain: 'character', skill: 'prolific', difficulty: 'Medium', passage: 'One of the most ______ composers of the Baroque era, Georg Philipp Telemann wrote more than 3,000 works.', prompt: WIC2, choices: ['prolific', 'pragmatic', 'diffident', 'magnanimous'], answer: 0, explanation: '<b>Prolific</b> = producing a lot of work. Over 3,000 compositions is exactly that.' },
  { id: 'v15', domain: 'character', skill: 'magnanimous', difficulty: 'Hard', passage: 'Rather than gloating after her victory, the winning candidate was ______, praising her opponent\'s campaign and inviting him to serve on her advisory council.', prompt: WIC2, choices: ['magnanimous', 'obstinate', 'diffident', 'pragmatic'], answer: 0, explanation: '<b>Magnanimous</b> = generous toward a rival. "Rather than gloating" plus praising and including her opponent signals generosity. "Pragmatic" (practical) could explain the invitation but not the praise or the contrast with gloating.' },
];

// ---------- Grammar ----------
const GRAMMAR_GROUPS = [
  { id: 'commas', name: 'Commas', desc: 'Introductory elements, joining clauses, and setting off extra information.',
    lesson: `<ul>
      <li><b>After an introductory clause or phrase:</b> <i>Although the museum closes at five o'clock<b>,</b> visitors may stay until six.</i></li>
      <li><b>Before a FANBOYS conjunction</b> (for, and, nor, but, or, yet, so) that joins two independent clauses: <i>The bridge was set to open in June<b>, but</b> delays pushed it back.</i></li>
      <li><b>Around nonessential information</b>, with one comma before and one after: <i>The Amazon<b>,</b> which flows through several countries<b>,</b> is enormous.</i></li>
      <li><b>Never</b> join two independent clauses with only a comma. That's a <b>comma splice</b>.</li>
    </ul>` },
  { id: 'semicolons', name: 'Semicolons', desc: 'Joining two complete sentences and separating complex list items.',
    lesson: `<ul>
      <li>A semicolon joins <b>two independent clauses</b>, and works like a period: <i>The library stayed open late<b>;</b> many students studied there.</i></li>
      <li>Use a semicolon <b>before</b> a conjunctive adverb (however, therefore, moreover) that starts a new clause, and a comma after it: <i>The first trial failed<b>; however,</b> the second succeeded.</i></li>
      <li>Use semicolons to separate list items that <b>already contain commas</b>: <i>Lisbon, Portugal<b>;</b> Madrid, Spain<b>;</b> and Rome, Italy.</i></li>
    </ul>` },
  { id: 'colons', name: 'Colons', desc: 'Introducing lists, explanations, and examples.',
    lesson: `<ul>
      <li>A colon must come <b>after a complete independent clause</b>: <i>The hikers packed only the essentials<b>:</b> water, a map, and a first-aid kit.</i></li>
      <li>What follows a colon can be a list, a single item, or a clause that <b>explains</b> the first: <i>The results surprised the team<b>:</b> the cheapest fertilizer worked best.</i></li>
      <li><b>Never</b> put a colon directly after a verb or preposition. <i>The collection includes<s>:</s> paintings…</i> is wrong.</li>
    </ul>` },
  { id: 'dashes', name: 'Dashes & Parentheses', desc: 'Setting off interruptions with matching punctuation.',
    lesson: `<ul>
      <li>Dashes and parentheses set off <b>nonessential</b> information, just like a pair of commas.</li>
      <li>The punctuation must <b>match</b>: dash…dash, comma…comma, or (…). <i>The oldest building<b>—</b>a stone mill built in 1782<b>—</b>is now a museum.</i></li>
      <li>A single dash can introduce an explanation at the end of a sentence, much like a colon: <i>The expedition faced one problem<b>—</b>an early monsoon.</i></li>
      <li>Remove the interruption and the sentence must still be complete and correctly punctuated.</li>
    </ul>` },
  { id: 'apostrophes', name: 'Apostrophes & Possessives', desc: 'Its vs. it\'s, singular vs. plural possessives.',
    lesson: `<ul>
      <li><b>its</b> = belonging to it. <b>it's</b> = it is. The SAT almost always wants <b>its</b>.</li>
      <li>Singular possessive: <b>scientist's</b> (one scientist). Plural possessive: <b>scientists'</b> (more than one).</li>
      <li>Irregular plurals add <b>'s</b>: <i>children's</i>, <i>women's</i>, <i>people's</i>.</li>
      <li>Plain plurals take <b>no</b> apostrophe: <i>The swallows built nests.</i></li>
    </ul>` },
  { id: 'agreement', name: 'Agreement', desc: 'Subject–verb and pronoun–antecedent agreement.',
    lesson: `<ul>
      <li>Find the <b>true subject</b> and ignore prepositional phrases: <i>The list <s>of supplies</s> <b>is</b> posted.</i></li>
      <li><b>Each</b>, <b>every</b>, <b>either</b>, and <b>neither</b> are singular: <i>Each of the paintings <b>has</b> been restored.</i></li>
      <li>Collective nouns (committee, team, company) are <b>singular</b> and take <b>it/its</b>.</li>
      <li>With <i>neither…nor</i> or <i>either…or</i>, the verb agrees with the <b>nearer</b> subject.</li>
    </ul>` },
  { id: 'verbs', name: 'Verb Tense & Form', desc: 'Matching tense to the timeline of the sentence.',
    lesson: `<ul>
      <li>Look for <b>time clues</b>: "last summer" calls for past, "since 2010" calls for present perfect (<i>has built</i>), and "by the time…arrived" calls for past perfect (<i>had waited</i>).</li>
      <li>Keep tenses <b>consistent</b> with the rest of the passage unless the timeline changes.</li>
      <li>A clause needs a <b>finite verb</b>. Forms like <i>discovering</i> or <i>to discover</i> can't serve as the main verb.</li>
    </ul>` },
  { id: 'modifiers', name: 'Modifiers & Parallelism', desc: 'Dangling modifiers and keeping lists in the same form.',
    lesson: `<ul>
      <li>An introductory modifier describes whatever comes <b>right after the comma</b>: <i>Having studied the data, <b>the researchers</b> found…</i> (not <i>the pattern was found</i>).</li>
      <li>Items in a list or comparison must have the <b>same grammatical form</b>: <i>planting trees, picking up litter, and <b>painting</b> benches.</i></li>
    </ul>` },
];

const GRAMMAR_PRACTICE = [
  { id: 'g1', domain: 'commas', skill: 'Introductory clauses', difficulty: 'Easy', passage: 'Although the museum closes at five ______ visitors may remain in the gift shop until six.', prompt: SEC2, choices: ['o\'clock,', 'o\'clock', 'o\'clock;', 'o\'clock and'], answer: 0, explanation: '"Although the museum closes at five o\'clock" is a dependent clause that introduces the main clause, so it ends with a <b>comma</b>. A semicolon (C) needs an independent clause on both sides, and "and" (D) can\'t follow "Although…" this way.' },
  { id: 'g2', domain: 'commas', skill: 'Comma + conjunction', difficulty: 'Medium', passage: 'The new bridge was scheduled to open in ______ construction delays pushed the opening back to September.', prompt: SEC2, choices: ['June, but', 'June but,', 'June,', 'June but'], answer: 0, explanation: 'Two independent clauses joined by a FANBOYS conjunction need a <b>comma before the conjunction</b>: "June, but." C is a comma splice, B misplaces the comma, and D leaves out the comma.' },
  { id: 'g3', domain: 'commas', skill: 'Nonessential elements', difficulty: 'Hard', passage: 'The Amazon River, which flows through several South American ______ discharges more water into the ocean than any other river in the world.', prompt: SEC2, choices: ['countries,', 'countries', 'countries;', 'countries—'], answer: 0, explanation: 'The "which…" clause opens with a comma, so it must <b>close with a comma</b> before the verb "discharges." A dash (D) doesn\'t match, B leaves the clause open, and C splits the subject from its verb.' },
  { id: 'g4', domain: 'semicolons', skill: 'Joining clauses', difficulty: 'Easy', passage: 'The library extended its hours during exam ______ many students studied there until midnight.', prompt: SEC2, choices: ['week;', 'week,', 'week', 'week, which'], answer: 0, explanation: 'Both sides are independent clauses, so a <b>semicolon</b> joins them. B is a comma splice, C is a run-on, and D makes "many students studied there" ungrammatical.' },
  { id: 'g5', domain: 'semicolons', skill: 'Conjunctive adverbs', difficulty: 'Medium', passage: 'The experiment\'s first ______ the second trial confirmed the researchers\' prediction.', prompt: SEC2, choices: ['trial failed; however,', 'trial failed, however,', 'trial failed however', 'trial failed; however'], answer: 0, explanation: '"However" between two independent clauses needs a <b>semicolon before</b> it and a <b>comma after</b> it. B is a comma splice (a comma can\'t join clauses even with "however"), and D is missing the comma.' },
  { id: 'g6', domain: 'semicolons', skill: 'Complex lists', difficulty: 'Hard', passage: 'The tour includes stops in Lisbon, ______ Madrid, Spain; and Rome, Italy.', prompt: SEC2, choices: ['Portugal;', 'Portugal,', 'Portugal:', 'Portugal'], answer: 0, explanation: 'Each list item already contains a comma (city, country), so the items are separated with <b>semicolons</b>, matching "Spain;" later in the sentence.' },
  { id: 'g7', domain: 'colons', skill: 'Introducing lists', difficulty: 'Easy', passage: 'The hikers packed only the ______ water, a map, and a first-aid kit.', prompt: SEC2, choices: ['essentials:', 'essentials;', 'essentials', 'essentials, such as:'], answer: 0, explanation: '"The hikers packed only the essentials" is a complete clause, so a <b>colon</b> correctly introduces the list. A semicolon (B) would need an independent clause after it, and D puts a colon after "such as," which isn\'t a complete clause.' },
  { id: 'g8', domain: 'colons', skill: 'No colon after a verb', difficulty: 'Medium', passage: 'The museum\'s permanent collection ______ paintings, sculptures, and rare manuscripts.', prompt: SEC2, choices: ['includes', 'includes:', 'includes;', 'includes—'], answer: 0, explanation: 'No punctuation goes between a verb and its object. "The museum\'s permanent collection includes" isn\'t a complete thought, so a colon (B) or dash (D) can\'t follow it. <b>No punctuation</b> is correct.' },
  { id: 'g9', domain: 'colons', skill: 'Introducing explanations', difficulty: 'Hard', passage: 'The results surprised everyone on the research ______ the least expensive fertilizer had produced the largest harvest.', prompt: SEC2, choices: ['team:', 'team,', 'team', 'team, because of'], answer: 0, explanation: 'The second clause <b>explains</b> what surprised them, and both sides are complete, so a <b>colon</b> works. B is a comma splice, C is a run-on, and D is ungrammatical.' },
  { id: 'g10', domain: 'dashes', skill: 'Matching dashes', difficulty: 'Easy', passage: 'The town\'s oldest building—a stone mill constructed in ______ now houses a small history museum.', prompt: SEC2, choices: ['1782—', '1782,', '1782', '1782;'], answer: 0, explanation: 'The interruption opened with a dash, so it must <b>close with a dash</b>. Punctuation around an interrupter has to match on both sides.' },
  { id: 'g11', domain: 'dashes', skill: 'Parentheses', difficulty: 'Medium', passage: 'Marie Tharp (who, with Bruce Heezen, created the first scientific map of the Atlantic Ocean ______ revealed a deep rift valley running along the Mid-Atlantic Ridge.', prompt: SEC2, choices: ['floor)', 'floor),', 'floor,', 'floor—'], answer: 0, explanation: 'An open parenthesis needs a <b>closing parenthesis</b>. Adding a comma after it (B) would separate the subject "Marie Tharp" from its verb "revealed."' },
  { id: 'g12', domain: 'dashes', skill: 'Dash for explanation', difficulty: 'Hard', passage: 'The expedition faced one serious ______ an early monsoon threatened to close the only route to the summit.', prompt: SEC2, choices: ['problem—', 'problem,', 'problem', 'problem, which'], answer: 0, explanation: 'A single <b>dash</b> can introduce an explanation of what came before, joining two complete clauses like a colon. B is a comma splice, C is a run-on, and D creates a sentence that doesn\'t make sense.' },
  { id: 'g13', domain: 'apostrophes', skill: 'Its vs. it\'s', difficulty: 'Easy', passage: 'The company announced that ______ new headquarters will open next spring.', prompt: SEC2, choices: ['its', 'it\'s', 'its\'', 'their'], answer: 0, explanation: 'The headquarters belong to the company (singular), so use the possessive <b>its</b>. "It\'s" means "it is," "its\'" is never correct, and "their" is plural.' },
  { id: 'g14', domain: 'apostrophes', skill: 'Plural possessives', difficulty: 'Medium', passage: 'The two ______ research papers were published in the same issue of the journal.', prompt: SEC2, choices: ['scientists\'', 'scientist\'s', 'scientists', 'scientists\'s'], answer: 0, explanation: '"Two" tells you it\'s plural, and the papers belong to them, so use the <b>plural possessive</b>: scientists\'. C has no possessive, and B is singular.' },
  { id: 'g15', domain: 'apostrophes', skill: 'Irregular plurals', difficulty: 'Hard', passage: 'The ______ section of the library was renovated to include cozy reading nooks and a puppet theater.', prompt: SEC2, choices: ['children\'s', 'childrens\'', 'childrens', 'children\''], answer: 0, explanation: '"Children" is already plural (an irregular plural), so its possessive is <b>children\'s</b>. "Childrens" isn\'t a word.' },
  { id: 'g16', domain: 'agreement', skill: 'Subject–verb', difficulty: 'Easy', passage: 'The list of required supplies for the science lab ______ posted on the classroom door.', prompt: SEC2, choices: ['is', 'are', 'were', 'have been'], answer: 0, explanation: 'The subject is "list" (singular). Skip the prepositional phrase "of required supplies for the science lab." Singular subject: <b>is</b>.' },
  { id: 'g17', domain: 'agreement', skill: 'Indefinite pronouns', difficulty: 'Medium', passage: 'Each of the paintings in the exhibit ______ been carefully restored by the museum\'s conservation team.', prompt: SEC2, choices: ['has', 'have', 'are', 'were'], answer: 0, explanation: '"Each" is always singular, even when followed by "of the paintings." Singular subject: <b>has</b>.' },
  { id: 'g18', domain: 'agreement', skill: 'Collective nouns', difficulty: 'Hard', passage: 'After reviewing all twelve proposals, the committee announced ______ decision on Friday afternoon.', prompt: SEC2, choices: ['its', 'their', 'it\'s', 'they\'re'], answer: 0, explanation: 'A committee is a single group, so on the SAT it\'s <b>singular</b> and takes <b>its</b>. "Their" is plural, and "it\'s" and "they\'re" are contractions.' },
  { id: 'g19', domain: 'verbs', skill: 'Past tense', difficulty: 'Easy', passage: 'Last summer, Priya ______ a colorful mural on the wall of the community center.', prompt: SEC2, choices: ['painted', 'paints', 'will paint', 'has been painting'], answer: 0, explanation: '"Last summer" is a finished time in the past, so use the simple past: <b>painted</b>.' },
  { id: 'g20', domain: 'verbs', skill: 'Present perfect', difficulty: 'Medium', passage: 'Since 2010, the city ______ more than fifty new public parks.', prompt: SEC2, choices: ['has built', 'built', 'builds', 'had built'], answer: 0, explanation: '"Since 2010" describes an action that started in the past and continues to now, which calls for the present perfect: <b>has built</b>.' },
  { id: 'g21', domain: 'verbs', skill: 'Finite verbs', difficulty: 'Hard', passage: 'The bacteria, which researchers ______ in a soil sample collected in 2019, produce a compound that may lead to new antibiotics.', prompt: SEC2, choices: ['discovered', 'discovering', 'discover', 'to discover'], answer: 0, explanation: 'The "which" clause needs a real verb, and the discovery happened in the past (the sample is from 2019): <b>discovered</b>. B and D aren\'t finite verbs, and C is the wrong tense.' },
  { id: 'g22', domain: 'modifiers', skill: 'Parallel structure', difficulty: 'Easy', passage: 'The volunteers spent the day planting trees, picking up litter, and ______', prompt: SEC2, choices: ['painting benches.', 'they painted benches.', 'to paint benches.', 'benches were painted.'], answer: 0, explanation: 'The list uses -ing forms ("planting," "picking"), so the last item must too: <b>painting benches</b>.' },
  { id: 'g23', domain: 'modifiers', skill: 'Dangling modifiers', difficulty: 'Medium', passage: 'Having studied the data for months, ______', prompt: SEC2, choices: ['the researchers finally identified the pattern.', 'the pattern was finally identified.', 'the pattern finally became clear to the researchers.', 'it was clear to the researchers what the pattern was.'], answer: 0, explanation: 'Who studied the data? The <b>researchers</b>, so they must come right after the comma. In B and C the pattern "studied the data," and in D "it" did.' },
  { id: 'g24', domain: 'modifiers', skill: 'Appositive modifiers', difficulty: 'Hard', passage: 'A pioneer of modern dance, ______', prompt: SEC2, choices: ['Martha Graham developed a technique that is still taught today.', 'the technique Martha Graham developed is still taught today.', 'Martha Graham\'s technique is still taught today.', 'dancers today still learn Martha Graham\'s technique.'], answer: 0, explanation: '"A pioneer of modern dance" describes a person, Martha Graham, so her name must come right after the comma. C is tricky: the subject there is her <i>technique</i>, not Graham.' },
];
