/**
 * IELTS 100-Page Curriculum Generator per Band (Bands 6, 7, 8, 9)
 * Total: 400 structured study pages (100 pages x 4 bands).
 * Covers both Academic and Professional (General Training / Workplace) tracks.
 */

const BAND_PROFILES = {
  6: {
    label: 'Band 6.0 – Competent User',
    focus: 'Core accuracy, clear organization, eliminating frequent grammar slips, and building reliable task completion.',
    registerNote: 'Focus on error-free simple & compound sentences before attempting complex structures.'
  },
  7: {
    label: 'Band 7.0 – Good User',
    focus: 'Consistent complex structures, natural collocations, clear progression, and accurate academic/professional tone.',
    registerNote: 'Aim for variety in clause types, precise hedging, and zero systematic errors.'
  },
  8: {
    label: 'Band 8.0 – Very Good User',
    focus: 'Sophisticated lexical resource, uncommon idioms/collocations, seamless cohesion, and nuanced argumentation.',
    registerNote: 'Demonstrate flexibility with inversion, participle clauses, and register control.'
  },
  9: {
    label: 'Band 9.0 – Expert User',
    focus: 'Full operational command: effortless precision, subtle rhetorical control, and native-level idiomatic naturalness.',
    registerNote: 'Zero unnatural phrasing; every sentence serves rhetorical clarity and precision.'
  }
};

const GRAMMAR_TOPICS = [
  {
    topic: 'Present Simple vs. Present Continuous in Data & Workplace Contexts',
    rule: 'Use Present Simple for permanent facts, routines, and timeless chart descriptions; use Present Continuous for temporary trends or ongoing projects.',
    acadEx: 'The bar chart illustrates that renewable energy consumption rises steadily after 2015.',
    profEx: 'Our department currently implements a hybrid schedule while the new portal is being tested.',
    mistake: 'The graph is showing that sales are increasing every year since 2010.',
    q: 'Which sentence is grammatically accurate for an IELTS Task 1 overview?',
    opts: [
      'The table is comparing three cities in terms of housing costs.',
      'The table compares three cities in terms of housing costs.',
      'The table compared three cities always.',
      'The table has compare three cities.'
    ],
    ans: 1,
    exp: 'Static chart introductions always use the Present Simple ("compares", "illustrates").'
  },
  {
    topic: 'Past Simple vs. Present Perfect for Trends & Experience',
    rule: 'Use Past Simple for finished time periods (e.g., "between 2000 and 2010"); use Present Perfect for changes continuing up to the present ("since 2015").',
    acadEx: 'Urban population density grew sharply between 1995 and 2005, and has continued to climb since.',
    profEx: 'I have managed cross-functional teams for five years after I completed my MBA in 2020.',
    mistake: 'In 2018, the literacy rate has increased by 12 percent.',
    q: 'Choose the correct tense for a finished past year:',
    opts: [
      'In 2019, exports have risen by 8%.',
      'In 2019, exports rose by 8%.',
      'In 2019, exports are rising by 8%.',
      'In 2019, exports rise by 8%.'
    ],
    ans: 1,
    exp: '"In 2019" is a finished past time marker, so Past Simple ("rose") is required.'
  },
  {
    topic: 'Complex Sentences with Subordinating Conjunctions',
    rule: 'Combine ideas using "although", "whereas", "while", "since", and "provided that" to show logical contrast or condition.',
    acadEx: 'Whereas solar output doubled in Germany, coal dependency declined only marginally.',
    profEx: 'Although the client requested an earlier deadline, the QA team maintained full compliance.',
    mistake: 'Although the budget was tight, but the project succeeded.',
    q: 'Which sentence avoids the double-conjunction error?',
    opts: [
      'Although costs rose, but profits remained stable.',
      'Even though costs rose, yet profits remained stable.',
      'Although costs rose, profits remained stable.',
      'Despite costs rose, profits remained stable.'
    ],
    ans: 2,
    exp: 'Never use "although" and "but" in the same sentence; one subordinator is enough.'
  },
  {
    topic: 'Non-Defining & Defining Relative Clauses',
    rule: 'Use defining clauses (no commas) to identify essential nouns; use non-defining clauses (with commas, never "that") to add extra information.',
    acadEx: 'Remote learning, which expanded rapidly during the pandemic, still faces equity challenges.',
    profEx: 'Employees who complete the safety module receive certification immediately.',
    mistake: 'The policy, that was introduced in May, reduced turnover.',
    q: 'Which relative clause is punctuated and worded correctly?',
    opts: [
      'The report, that I sent yesterday, needs approval.',
      'The report, which I sent yesterday, needs approval.',
      'The report which I sent yesterday, needs approval.',
      'The report who I sent yesterday needs approval.'
    ],
    ans: 1,
    exp: 'Non-defining relative clauses require commas and use "which" (not "that") for things.'
  },
  {
    topic: 'Passive Voice for Process Diagrams & Formal Reports',
    rule: 'Use "be + past participle" when the action or process matters more than the agent, especially in Academic Task 1 processes and formal workplace memos.',
    acadEx: 'Once the raw beans are harvested, they are fermented and dried under controlled humidity.',
    profEx: 'All confidential client records are encrypted before they are archived.',
    mistake: 'The glass is melt at high temperatures and then shapes into bottles.',
    q: 'Select the correct passive process description:',
    opts: [
      'The water is filter and then bottled.',
      'The water is filtered and then bottled.',
      'The water filters and then is bottle.',
      'The water was filtering and bottled.'
    ],
    ans: 1,
    exp: 'Passive voice requires the past participle ("filtered" and "bottled").'
  },
  {
    topic: 'Zero, First, Second & Third Conditionals',
    rule: 'Use 1st conditional for likely policy outcomes, 2nd for hypothetical solutions, and 3rd for past regrets or counterfactual analysis.',
    acadEx: 'If governments subsidized public transit, urban air quality would improve measurably.',
    profEx: 'Had the vendor notified us earlier, we could have reallocated the shipment.',
    mistake: 'If companies would invest in training, productivity will rise.',
    q: 'Which is a grammatically accurate 2nd conditional?',
    opts: [
      'If cities invested in bike lanes, traffic would drop.',
      'If cities would invest in bike lanes, traffic dropped.',
      'If cities invest in bike lanes, traffic would drop.',
      'If cities had invested in bike lanes, traffic would drop now.'
    ],
    ans: 0,
    exp: '2nd conditional uses Past Simple in the if-clause and "would + base verb" in the main clause.'
  },
  {
    topic: 'Participle Clauses for Concise Academic & Business Style',
    rule: 'Replace wordy adverbial/relative clauses with "-ing" (active) or "-ed" (passive) participle clauses, ensuring the subject matches both clauses.',
    acadEx: 'Having analyzed data from 40 countries, the researchers identified a clear correlation.',
    profEx: 'Designed for rapid onboarding, the handbook reduces training time by 30%.',
    mistake: 'Walking into the conference room, the presentation was already starting.',
    q: 'Which sentence has no dangling participle?',
    opts: [
      'Reviewing the figures, an error was spotted.',
      'Reviewing the figures, the auditor spotted an error.',
      'Reviewed the figures, the auditor spotted an error.',
      'Having review the figures, an error appeared.'
    ],
    ans: 1,
    exp: 'The subject of the main clause ("the auditor") must be the person doing the "reviewing".'
  },
  {
    topic: 'Negative Inversion for Band 7–9 Emphasis',
    rule: 'Place negative/restrictive adverbials ("Not only", "Rarely", "Seldom", "Under no circumstances") at the start and invert auxiliary + subject.',
    acadEx: 'Not only does early childhood education boost literacy, but it also narrows income gaps.',
    profEx: 'Under no circumstances should sensitive payroll data be shared via unencrypted email.',
    mistake: 'Not only it reduces emissions, it also saves money.',
    q: 'Choose the correctly inverted sentence:',
    opts: [
      'Rarely we see such rapid demographic change.',
      'Rarely do we see such rapid demographic change.',
      'Rarely we do see such rapid demographic change.',
      'Rarely seeing such rapid demographic change.'
    ],
    ans: 1,
    exp: 'With "Rarely" at the front, invert using the auxiliary "do" before the subject "we".'
  },
  {
    topic: 'Modal Verbs of Hedging & Speculation',
    rule: 'Avoid absolute claims in IELTS Writing Task 2; use "may", "might", "could", "tends to", and "is likely to" for academic caution.',
    acadEx: 'Excessive screen time may contribute to sleep disruption among adolescents.',
    profEx: 'This delay could affect Q4 deliverables unless additional resources are allocated.',
    mistake: 'Technology definitely destroys all face-to-face communication.',
    q: 'Which statement demonstrates appropriate academic hedging?',
    opts: [
      'Automation will 100% eliminate every manual job.',
      'Automation is likely to reshape several routine occupations.',
      'Automation always ruins every worker’s career.',
      'Automation can’t possibly help any industry.'
    ],
    ans: 1,
    exp: '"Is likely to reshape" is balanced, evidence-oriented, and avoids overgeneralization.'
  },
  {
    topic: 'Cleft Sentences ("It is... that" / "What... is")',
    rule: 'Use cleft sentences to spotlight key causes, solutions, or arguments in Writing Task 2 and Speaking Part 3.',
    acadEx: 'It is sustained investment in primary healthcare that yields the highest social return.',
    profEx: 'What our clients value most is transparent communication during service disruptions.',
    mistake: 'What I need is a clear timeline is important.',
    q: 'Select the well-formed cleft sentence:',
    opts: [
      'What governments must prioritize is affordable housing.',
      'What governments must prioritize it is affordable housing.',
      'That governments must prioritize is affordable housing.',
      'It is affordable housing what governments must prioritize.'
    ],
    ans: 0,
    exp: '"What + subject + verb + is + focus" is the standard "What"-cleft pattern.'
  }
];

const VOCAB_THEMES = [
  { theme: 'Urbanization & Infrastructure', acad: ['metropolitan sprawl', 'municipal planning', 'congestion mitigation'], prof: ['commuter allowance', 'workspace density', 'relocation package'] },
  { theme: 'Environment & Sustainability', acad: ['carbon footprint', 'ecological degradation', 'renewable transition'], prof: ['ESG compliance', 'supply-chain audit', 'energy-efficient operations'] },
  { theme: 'Technology & Automation', acad: ['algorithmic bias', 'digital divide', 'technological disruption'], prof: ['workflow automation', 'cloud migration', 'cybersecurity protocol'] },
  { theme: 'Education & Workforce Skills', acad: ['pedagogical reform', 'cognitive development', 'tertiary enrollment'], prof: ['upskilling initiative', 'competency framework', 'mentorship program'] },
  { theme: 'Public Health & Wellbeing', acad: ['preventive healthcare', 'sedentary lifestyle', 'epidemiological trend'], prof: ['ergonomic workstation', 'burnout prevention', 'medical leave policy'] },
  { theme: 'Economy & Globalization', acad: ['macroeconomic stability', 'income disparity', 'fiscal stimulus'], prof: ['quarterly revenue', 'procurement strategy', 'market penetration'] },
  { theme: 'Media & Communication', acad: ['information literacy', 'echo chamber', 'editorial impartiality'], prof: ['stakeholder briefing', 'crisis communication', 'press release'] },
  { theme: 'Law, Policy & Governance', acad: ['regulatory oversight', 'civic engagement', 'legislative reform'], prof: ['contractual obligation', 'data privacy compliance', 'internal governance'] },
  { theme: 'Culture & Heritage', acad: ['cultural preservation', 'linguistic diversity', 'intangible heritage'], prof: ['cross-cultural etiquette', 'inclusive workplace', 'global mobility'] },
  { theme: 'Science & Innovation', acad: ['empirical evidence', 'peer-reviewed study', 'paradigm shift'], prof: ['R&D pipeline', 'proof of concept', 'patent protection'] }
];

const READING_STRATEGIES = [
  'Skimming for Main Idea & Paragraph Purpose',
  'Scanning for Dates, Numbers, Names & Technical Terms',
  'True / False / Not Given — Avoiding Assumption Traps',
  'Yes / No / Not Given — Identifying Writer’s Claims',
  'Matching Headings — Distinguishing Topic vs. Main Point',
  'Matching Features & Researchers to Findings',
  'Summary Completion with & without Word Bank',
  'Multiple Choice — Eliminating Distractors & Qualifiers',
  'Sentence Completion — Grammar & Word-Limit Precision',
  'Inference & Author Attitude in Complex Passages'
];

const WRITING_TASKS = [
  'Academic Task 1: Line Graphs & Multi-Year Trends | Prof: Formal Complaint Letter',
  'Academic Task 1: Bar Charts & Category Comparisons | Prof: Job Application & Cover Letter',
  'Academic Task 1: Pie Charts & Proportions | Prof: Request for Information Letter',
  'Academic Task 1: Tables & Statistical Summaries | Prof: Apology & Service Recovery Letter',
  'Academic Task 1: Process Diagrams (Natural & Industrial) | Prof: Recommendation / Proposal Letter',
  'Academic Task 1: Maps & Urban Development Over Time | Prof: Invitation / Event Arrangement Letter',
  'Task 2: Agree or Disagree (Opinion Essay) — Thesis & Concession',
  'Task 2: Discuss Both Views & Give Your Opinion — Balanced Structure',
  'Task 2: Advantages vs. Disadvantages — Evaluative Depth',
  'Task 2: Problem & Solution / Cause & Effect — Actionable Specificity'
];

const LISTENING_SPEAKING_TOPICS = [
  'Listening Section 1/2: Predicting Form-Completion Word Types & Number Traps',
  'Listening Section 3/4: Tracking Speaker Agreement & Self-Corrections',
  'Listening: Signposting Words ("However", "Initially", "In contrast")',
  'Listening: Map & Plan Labelling with Spatial Prepositions',
  'Listening: Multiple-Choice Distractors & Paraphrase Recognition',
  'Speaking Part 1: Extending Answers Naturally Without Memorized Scripts',
  'Speaking Part 2: 1-Minute Note-Taking & 2-Minute Storytelling Arc',
  'Speaking Part 3: Abstract Speculation, Hedging & Comparative Framing',
  'Speaking: Pronunciation, Word Stress & Chunking for Fluency',
  'Speaking: Self-Correction & Buying Thinking Time Naturally'
];

function buildModulePage(band, pageNum) {
  const profile = BAND_PROFILES[band];
  let moduleName, trackFocus, title, objective, explanation, academicExample, professionalExample, commonMistake, proTip, quickCheck;

  if (pageNum <= 20) {
    // Pages 1-20: Grammar Mastery (10 core topics x 2 angles: Foundation & Band Upgrade)
    const idx = (pageNum - 1) % GRAMMAR_TOPICS.length;
    const isPartB = pageNum > 10;
    const g = GRAMMAR_TOPICS[idx];
    moduleName = 'Grammar Mastery';
    trackFocus = 'Both';
    title = isPartB
      ? `${g.topic} — Band ${band} Precision Drill`
      : `${g.topic}`;
    objective = `Master ${g.topic.toLowerCase()} at ${profile.label} level for both Academic and Professional tasks.`;
    explanation = `${g.rule} At Band ${band}, examiners look for: ${profile.focus} ${isPartB ? 'In this second-pass drill, focus on eliminating subtle agreement, punctuation, and register errors under exam time pressure.' : ''}`;
    academicExample = g.acadEx;
    professionalExample = g.profEx;
    commonMistake = g.mistake;
    proTip = `${profile.registerNote} Review your last 3 practice paragraphs specifically for this structure.`;
    quickCheck = {
      question: g.q,
      options: g.opts,
      answerIndex: g.ans,
      explanation: g.exp
    };
  } else if (pageNum <= 40) {
    // Pages 21-40: Vocabulary & Collocations
    const idx = (pageNum - 21) % VOCAB_THEMES.length;
    const isCollocationDrill = pageNum > 30;
    const v = VOCAB_THEMES[idx];
    moduleName = 'Vocabulary & Collocations';
    trackFocus = pageNum % 2 === 0 ? 'Professional' : 'Academic';
    title = isCollocationDrill
      ? `${v.theme}: Band ${band} Collocations & Register`
      : `${v.theme}: Core Lexical Resource`;
    objective = `Build high-precision ${v.theme.toLowerCase()} vocabulary suitable for Band ${band} Writing and Speaking.`;
    explanation = `Academic IELTS rewards formal, abstract collocations (${v.acad.join(', ')}), whereas Professional/General Training tasks value workplace-ready phrasing (${v.prof.join(', ')}). At Band ${band}, avoid forcing rare words unnaturally; prioritize exact collocations.`;
    academicExample = `Academic Essay: "${v.acad[0]} and ${v.acad[1]} require coordinated policy intervention rather than short-term fixes."`;
    professionalExample = `Workplace Communication: "Our team updated the ${v.prof[0]} and ${v.prof[1]} ahead of the quarterly review."`;
    commonMistake = `Using vague words like "good thing", "bad problem", or mixing slang into formal Task 1/Task 2 writing.`;
    proTip = `Learn words in 2-3 word chunks (verb + noun or adjective + noun) rather than isolated single words.`;
    quickCheck = {
      question: `Which phrase best fits a formal Academic essay on ${v.theme}?`,
      options: [
        v.acad[0],
        'a really big stuff',
        'lots of things going on',
        'super awesome change'
      ],
      answerIndex: 0,
      explanation: `"${v.acad[0]}" is a precise, formal academic collocation.`
    };
  } else if (pageNum <= 60) {
    // Pages 41-60: Reading Strategies
    const idx = (pageNum - 41) % READING_STRATEGIES.length;
    const isProfPassage = pageNum > 50;
    const strat = READING_STRATEGIES[idx];
    moduleName = 'Reading Strategies';
    trackFocus = isProfPassage ? 'Professional' : 'Academic';
    title = `${strat} (${isProfPassage ? 'Professional' : 'Academic'} Drill)`;
    objective = `Apply "${strat}" accurately under 90-second-per-question pacing for Band ${band}.`;
    explanation = `In IELTS Reading, questions paraphrase the passage rather than repeating exact words. Always underline keywords (nouns, qualifiers like "only", "most", "rarely") in the question first, locate the matching paragraph, and verify meaning word-for-word.`;
    academicExample = `Passage excerpt: "While early trials suggested universal benefits, subsequent longitudinal data revealed gains were confined to urban clinics." -> Statement: "Long-term studies showed improvements in all regions." (Answer: FALSE — "confined to urban clinics" contradicts "all regions").`;
    professionalExample = `Workplace policy excerpt: "Staff may carry over up to five unused leave days into Q1, subject to line-manager approval before 15 December." -> If a question asks whether carryover is automatic, the answer is FALSE/NO because approval is required.`;
    commonMistake = `Confusing FALSE (contradicts the text) with NOT GIVEN (not mentioned in the text), or relying on outside knowledge.`;
    proTip = `Never spend more than 2 minutes stuck on a single Reading question; flag it, move on, and return with remaining time.`;
    quickCheck = {
      question: 'If a passage states "Most participants preferred online modules," what is the answer to "All participants preferred online modules"?',
      options: ['TRUE', 'FALSE', 'NOT GIVEN', 'CANNOT TELL'],
      answerIndex: 1,
      explanation: '"All" directly contradicts "Most", so the statement is FALSE.'
    };
  } else if (pageNum <= 80) {
    // Pages 61-80: Writing Task 1 & 2
    const idx = (pageNum - 61) % WRITING_TASKS.length;
    const isBandModel = pageNum > 70;
    const wt = WRITING_TASKS[idx];
    moduleName = 'Writing Task 1 & 2';
    trackFocus = idx < 6 ? 'Both' : 'Both';
    title = isBandModel ? `${wt} — Band ${band} Model & Critique` : wt;
    objective = `Structure, plan, and write ${wt.split(':')[0]} responses that satisfy all 4 IELTS Writing criteria at Band ${band}.`;
    explanation = `Examiners score Task Achievement/Response (25%), Coherence & Cohesion (25%), Lexical Resource (25%), and Grammatical Range & Accuracy (25%). Spend 5 minutes planning, 30 minutes writing, and 5 minutes proofreading for Task 2 (20 minutes total for Task 1).`;
    academicExample = `Academic Task 1 Overview: "Overall, while electricity generation from wind rose threefold over the period, coal consumption experienced a steady decline."`;
    professionalExample = `Professional Task 1 Opening: "I am writing to formally request an extension on the Phase 2 deliverable due to unexpected API delays from our external vendor."`;
    commonMistake = `Omitting an Overview paragraph in Academic Task 1, using an inconsistent tone in Professional letters, or writing under 150/250 words.`;
    proTip = `In Task 2, state your position clearly in the introduction, develop one central idea per body paragraph with a concrete example, and restate your thesis in the conclusion.`;
    quickCheck = {
      question: 'What is the minimum recommended word count for IELTS Writing Task 1 and Task 2?',
      options: [
        '100 words / 200 words',
        '150 words / 250 words',
        '200 words / 300 words',
        'No minimum word count'
      ],
      answerIndex: 1,
      explanation: 'Task 1 requires at least 150 words and Task 2 requires at least 250 words.'
    };
  } else {
    // Pages 81-100: Listening & Speaking Mastery
    const idx = (pageNum - 81) % LISTENING_SPEAKING_TOPICS.length;
    const isSpeakingFocus = idx >= 5;
    const ls = LISTENING_SPEAKING_TOPICS[idx];
    moduleName = 'Listening & Speaking';
    trackFocus = pageNum % 2 === 0 ? 'Professional' : 'Academic';
    title = `${ls} (Band ${band} Focus)`;
    objective = `Sharpen real-time comprehension and spontaneous spoken fluency for Band ${band}.`;
    explanation = isSpeakingFocus
      ? `In Speaking, fluency means speaking at a steady pace without long unnatural pauses. Use linking phrases ("To be honest...", "That raises an interesting point...") to organize thoughts while maintaining clear pronunciation and varied grammar.`
      : `In Listening, speakers frequently state an initial detail and then correct themselves ("Let's book Tuesday—actually, make that Thursday at 3:30"). Stay alert until the speaker finishes the thought.`;
    academicExample = `Speaking Part 3: "While university education certainly fosters critical thinking, vocational training arguably offers a more direct route into specialized trades."`;
    professionalExample = `Listening Workplace Trap: "We initially budgeted £4,500 for the workshop, though after venue discounts it came to £3,850." -> Correct answer: £3,850.`;
    commonMistake = `Giving one-sentence answers in Speaking Part 1 or writing down the first number heard in Listening without waiting for corrections.`;
    proTip = `Record yourself answering a Part 2 cue card for 2 minutes daily, then transcribe 30 seconds to spot repeated filler words or tense slips.`;
    quickCheck = {
      question: 'In IELTS Listening, a speaker says: "Our office is on Elm Street—oh sorry, we moved to Oak Avenue last month." What should you write?',
      options: ['Elm Street', 'Oak Avenue', 'Both streets', 'Not mentioned'],
      answerIndex: 1,
      explanation: 'The speaker self-corrects ("oh sorry, we moved to Oak Avenue"), making Oak Avenue the final correct answer.'
    };
  }

  return {
    band,
    pageNumber: pageNum,
    module: moduleName,
    trackFocus,
    title,
    objective,
    explanation,
    academicExample,
    professionalExample,
    commonMistake,
    proTip,
    quickCheck
  };
}

// Pre-build all 400 pages in memory at startup (fast O(1) lookup, negligible ~400KB RAM)
const CURRICULUM = {};
for (const band of [6, 7, 8, 9]) {
  CURRICULUM[band] = [];
  for (let p = 1; p <= 100; p++) {
    CURRICULUM[band].push(buildModulePage(band, p));
  }
}

module.exports = {
  BAND_PROFILES,
  CURRICULUM,
  getBandPages(band) {
    return CURRICULUM[Number(band)] || [];
  },
  getPage(band, pageNumber) {
    const pages = CURRICULUM[Number(band)];
    if (!pages) return null;
    return pages[Number(pageNumber) - 1] || null;
  }
};
