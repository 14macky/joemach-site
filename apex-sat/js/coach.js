// Coach Ace: a game-style English coach. Each level is a short briefing (the "power-up"
// strategy), then a battle that pulls real questions from the English, Grammar, and Vocab banks.
// pool(q) picks which questions can appear; ids starting e/g/v come from those three banks.

const COACH_WORLDS = [
  { id: 'w1', name: 'Punctuation Dungeon', desc: 'Boundaries: commas, semicolons, colons, dashes, apostrophes.' },
  { id: 'w2', name: 'Grammar Arena', desc: 'Form, Structure & Sense: agreement, tense, modifiers.' },
  { id: 'w3', name: 'Word Forge', desc: 'Words in Context and high-value SAT vocab.' },
  { id: 'w4', name: 'Reading Raid', desc: 'Main ideas, evidence, inferences, and paired texts.' },
  { id: 'w5', name: 'Boss Rush', desc: 'Transitions, Rhetorical Synthesis, and a mixed final boss.' },
];

const COACH_LEVELS = [
  {
    id: 'split', world: 'w1', name: 'The Sentence Splitter',
    brief: [
      'Welcome to the dungeon. Boundary questions are the most predictable points on the whole test, and you\'re going to farm them.',
      'Step one, every time: find the <b>independent clauses</b>. An independent clause has a subject and a verb and could stand alone as a sentence.',
      'Two independent clauses can\'t be glued with just a comma. That\'s a comma splice, and the SAT loves to plant it as a trap answer.',
    ],
    power: {
      name: 'Clause Radar',
      steps: [
        'Cover the punctuation and ask: is the left side a full sentence? Is the right side?',
        'Both full → you need a period, a semicolon, or a comma + FANBOYS (for, and, nor, but, or, yet, so).',
        'One side not full → no semicolon and no period. Usually a comma or no punctuation at all.',
      ],
    },
    example: '<i>The lab closed at noon<b>;</b> the researchers kept working from home.</i> Both sides stand alone, so a semicolon works. A comma alone would be a splice.',
    pool: (q) => ['commas', 'semicolons'].includes(q.domain),
  },
  {
    id: 'colon', world: 'w1', name: 'Colon & Dash Duel',
    brief: [
      'Colons and dashes look fancy, but they follow simple rules.',
      'A <b>colon</b> needs a complete sentence <i>before</i> it. What comes after explains or lists something from the first part.',
      'A <b>dash</b> pair works like a comma pair or parentheses: it wraps extra info. Rule of the duel: <b>match your punctuation</b>. Open with a dash, close with a dash.',
    ],
    power: {
      name: 'Match & Check',
      steps: [
        'Colon in a choice? Make sure everything before it is a full sentence.',
        'Never put a colon between a verb and its object ("The kit includes: a map" is wrong).',
        'Extra info opened with a dash or comma must be closed with the same mark.',
      ],
    },
    example: '<i>The fossil — discovered by a hiker in 2019 <b>—</b> is now on display.</i> It opened with a dash, so it closes with a dash, not a comma.',
    pool: (q) => ['colons', 'dashes'].includes(q.domain) || q.skill === 'Boundaries',
  },
  {
    id: 'poss', world: 'w1', name: 'Possession Quest',
    brief: [
      'Apostrophe questions test two things: <b>owning</b> versus <b>plural</b>.',
      'Plural means more than one (the scientists). Possessive means something belongs to them (the scientists\' data).',
      'Pronouns are the twist: <i>its</i> owns, <i>it\'s</i> means "it is." Same with <i>their</i> and <i>they\'re</i>.',
    ],
    power: {
      name: 'Owner Check',
      steps: [
        'Is the word followed by a thing it owns? If yes, it needs an apostrophe (unless it\'s a pronoun).',
        'One owner: add \'s (the river\'s source). Plural owners ending in s: add just \' (the rivers\' sources).',
        'Try expanding it\'s to "it is." If that sounds wrong, you need its.',
      ],
    },
    example: '<i>The committee released <b>its</b> findings.</i> "It is findings" makes no sense, so no apostrophe.',
    pool: (q) => q.domain === 'apostrophes',
  },
  {
    id: 'agree', world: 'w2', name: 'Agreement Boss',
    brief: [
      'Welcome to the arena. Agreement questions hide the subject and hope you match the verb to the wrong noun.',
      'Your move: <b>cross out the fluff</b>. Prepositional phrases ("of the samples") and extra info between commas never contain the subject.',
      'Then match: singular subject → singular verb (<i>is, has, shows</i>). Plural subject → plural verb (<i>are, have, show</i>).',
    ],
    power: {
      name: 'Fluff Eraser',
      steps: [
        'Find the verb in the blank, then ask "who or what is doing it?"',
        'Erase everything between the subject and the verb that starts with of, in, with, along with, etc.',
        'Pronouns too: a singular noun takes it/its, a plural noun takes they/their.',
      ],
    },
    example: '<i>The collection of rare beetles <b>is</b> stored in the basement.</i> Erase "of rare beetles" and the subject is "collection," which is singular.',
    pool: (q) => q.domain === 'agreement' || ['Subject–Verb Agreement', 'Pronoun–Antecedent Agreement', 'Form, Structure & Sense'].includes(q.skill),
  },
  {
    id: 'tense', world: 'w2', name: 'Time Warp',
    brief: [
      'Verb tense questions are about one thing: <b>consistency with the timeline</b>.',
      'Look for time clues in the sentence: <i>in 1920, last year, currently, by the time</i>. Then look at the other verbs in the passage.',
      'Pick the tense that fits those clues. Don\'t pick the one that just "sounds smart."',
    ],
    power: {
      name: 'Timeline Lock',
      steps: [
        'Underline every time word and every other verb in the passage.',
        'Past events → past tense. Something before another past event → had + verb.',
        'Ongoing facts and general truths → present tense.',
      ],
    },
    example: '<i>By the time the rescue team arrived, the storm <b>had passed</b>.</i> The storm passing happened before the arrival, so use had + verb.',
    pool: (q) => q.domain === 'verbs',
  },
  {
    id: 'mods', world: 'w2', name: 'Dangling Modifier Hunt',
    brief: [
      'Final arena fight. When a sentence opens with a descriptive phrase and a comma, that phrase must describe <b>whatever comes right after the comma</b>.',
      'If it doesn\'t, the modifier is dangling. The SAT will offer three choices with the wrong noun after the comma.',
      'Parallel structure lives here too: items in a list should all have the same form.',
    ],
    power: {
      name: 'Comma Target',
      steps: [
        'Read the opening phrase and ask "who is doing this?"',
        'The answer must be the first noun after the comma. Eliminate every choice where it isn\'t.',
        'For lists, line the items up and make them match (to run, to swim, to bike).',
      ],
    },
    example: '<i>Having studied the data, <b>the analyst</b> revised her forecast.</i> The analyst studied the data, so the analyst goes right after the comma.',
    pool: (q) => q.domain === 'modifiers' || q.skill === 'Modifiers' || q.skill === 'Supplements & Punctuation',
  },
  {
    id: 'predict', world: 'w3', name: 'Predict the Word',
    brief: [
      'Welcome to the forge. Words in Context questions reward one habit: <b>predict before you peek</b>.',
      'Cover the answer choices. Read the sentence and find the clue that tells you what the blank must mean.',
      'Say your own simple word, like "good," "doubtful," or "changing." Then pick the choice that matches it most precisely.',
    ],
    power: {
      name: 'Blind Predict',
      steps: [
        'Hide the choices.',
        'Find the clue words: contrast (but, although), cause (because, so), or definition (colon, dash).',
        'Predict a plain word, then match it. Watch out for choices that fit the topic but not the logic.',
      ],
    },
    example: '<i>Although critics expected the sequel to fail, its sales were ______.</i> "Although" signals a contrast, so predict "great." A word like <i>robust</i> wins.',
    pool: (q) => q.skill === 'Words in Context' || ['tone', 'argument'].includes(q.domain),
  },
  {
    id: 'shift', world: 'w3', name: 'Shapeshifter Words',
    brief: [
      'Some SAT words are shapeshifters: easy words used in an unusual sense, like <i>check</i> (to stop), <i>qualify</i> (to limit), or <i>novel</i> (new).',
      'The trap is choosing the meaning you know best. The test wants the meaning that fits <b>this sentence</b>.',
      'Same strategy as before: predict from context and ignore your first instinct about the word.',
    ],
    power: {
      name: 'Context Over Memory',
      steps: [
        'Replace the word with each choice and reread the whole sentence.',
        'Ask whether the sentence still means the same thing, not just whether it sounds okay.',
        'Be suspicious of the most common meaning; it\'s often the trap.',
      ],
    },
    example: '<i>The new rule was meant to <b>check</b> rising costs.</i> Here "check" means "restrain," not "examine."',
    pool: (q) => ['multiple', 'change', 'character'].includes(q.domain),
  },
  {
    id: 'main', world: 'w4', name: 'Main Idea Speedrun',
    brief: [
      'Reading Raid time. Every passage has one question, so read the <b>question first</b> to know what you\'re hunting.',
      'Main idea answers have to cover the <b>whole</b> passage. Choices that are too narrow (one detail) or too broad (bigger than the text) are traps.',
      'For purpose and structure questions, ask what the author is <i>doing</i>: arguing, describing, contrasting, or challenging a view.',
    ],
    power: {
      name: 'Summarize in Six',
      steps: [
        'After reading, summarize the passage in about six words before looking at the choices.',
        'Eliminate choices that mention only one detail or go beyond the text.',
        'Pick the choice that matches your summary, even if it sounds less exciting.',
      ],
    },
    example: 'If your summary is "light has many uses for sea life," a choice about anglerfish alone is too narrow.',
    pool: (q) => ['Central Ideas & Details', 'Text Structure & Purpose'].includes(q.skill),
  },
  {
    id: 'evidence', world: 'w4', name: 'Evidence Hunter',
    brief: [
      'Evidence questions give you a claim and ask which quote or data point <b>supports</b> it. You\'re a detective, not a critic.',
      'Rewrite the claim in your own words, then check each choice: does it prove <i>exactly</i> this claim?',
      'For charts, read the axis labels and units first. Many wrong answers state true data that doesn\'t support the claim.',
    ],
    power: {
      name: 'Claim Lock-On',
      steps: [
        'Identify the claim. It\'s usually in the last sentence of the passage.',
        'True and relevant isn\'t enough: the choice has to directly support the claim.',
        'With data, check that the numbers in the choice actually match the table or graph.',
      ],
    },
    example: 'Claim: "Sleep improves memory." A choice saying "students slept more on weekends" is true but doesn\'t mention memory, so drop it.',
    pool: (q) => q.skill.startsWith('Command of Evidence'),
  },
  {
    id: 'logic', world: 'w4', name: 'Logic Locks',
    brief: [
      'Inference questions end with a blank: "...which suggests that ______." You need the conclusion the passage <b>forces</b>, not one it merely allows.',
      'Paired-text questions ask how author 2 would respond to author 1. Find each author\'s main claim and whether they agree.',
      'Strong words like <i>always, proves, only</i> are red flags unless the passage is just as strong.',
    ],
    power: {
      name: 'Must Be True',
      steps: [
        'Ask: "Does the passage guarantee this?" If you need extra assumptions, eliminate it.',
        'Prefer modest choices over extreme ones.',
        'For two texts, write "A says ___, B says ___" before answering.',
      ],
    },
    example: 'If a study found a link only in mice, "the treatment works in humans" goes too far.',
    pool: (q) => ['Inferences', 'Cross-Text Connections'].includes(q.skill),
  },
  {
    id: 'trans', world: 'w5', name: 'Transition Trials',
    brief: [
      'Boss Rush begins. Transition questions are fast points if you know the four families.',
      '<b>Same direction:</b> furthermore, similarly, in addition. <b>Contrast:</b> however, nevertheless, by contrast. <b>Cause:</b> therefore, as a result, thus. <b>Example:</b> for instance.',
      'Read the sentence before the blank and the sentence after. Decide the relationship, then pick the family.',
    ],
    power: {
      name: 'Relationship Read',
      steps: [
        'Cover the choices and describe how the two sentences relate.',
        'Pick the family first, then the word.',
        'If two choices are in the same family, neither is likely the answer. The answer is usually the one that stands out.',
      ],
    },
    example: '<i>The trial showed promising results. ______, the sample was tiny.</i> That\'s a contrast, so choose <i>However</i>.',
    pool: (q) => q.skill === 'Transitions',
  },
  {
    id: 'boss', world: 'w5', name: 'Final Boss: Rhetorical Synthesis',
    brief: [
      'Final boss. Rhetorical Synthesis gives you a set of bullet-point notes and a goal. It looks long, but it\'s the easiest question on the test once you know the trick.',
      '<b>Skip the notes.</b> Read the goal at the bottom first, like "emphasize a difference" or "introduce the study to a new audience."',
      'Then find the one choice that does exactly that goal. Every wrong choice is true according to the notes; it just does a different job.',
    ],
    power: {
      name: 'Goal First',
      steps: [
        'Read only the goal in the question.',
        'Circle the key goal words: similarity, difference, introduce, explain the method, emphasize the result.',
        'Choose the option that hits those words. Only check the notes if two choices seem close.',
      ],
    },
    example: 'Goal: "emphasize a difference between the two species." The winner will include a contrast word like <i>whereas</i> or <i>unlike</i>.',
    pool: (q) => q.skill === 'Rhetorical Synthesis' || q.skill === 'Transitions' || q.skill === 'Boundaries',
  },
];

const COACH_RANKS = ['Rookie', 'Apprentice', 'Challenger', 'Contender', 'Elite', 'Master', 'Grandmaster', 'Legend'];
const COACH_CHEERS = {
  right: ['Clean hit!', 'Combo up!', 'That\'s how it\'s done.', 'Critical hit!', 'Easy XP.', 'Nailed it!'],
  wrong: ['Ouch, that one hit back. Read the tip and reset.', 'Lost a heart, but you just learned the trap.', 'Close. Check the breakdown, then keep going.', 'Every pro misses. The key is not missing the same way twice.'],
};
