/**
 * Dedicated IELTS Grammar Reference with Band 6 -> 7 -> 8 -> 9 progression.
 */

const GRAMMAR_GUIDES = [
  {
    id: 'tenses-aspect',
    title: '1. Tense & Aspect Precision',
    category: 'Core Accuracy',
    summary: 'Choosing the exact tense for Task 1 data trends, workplace timelines, and Task 2 generalizations.',
    rules: [
      'Use Present Simple for static charts, timeless truths, and workplace policies.',
      'Use Past Simple for completed historical periods ("from 1990 to 2005", "in 2018").',
      'Use Present Perfect for trends continuing from the past into the present ("since 2015", "over the past decade").',
      'Use Past Perfect ("had + past participle") to sequence an earlier past event before another past event.'
    ],
    bandUpgrade: {
      band6: 'In 2010, solar power increased. Now it is still growing.',
      band7: 'Solar power increased sharply in 2010 and has continued to grow steadily since then.',
      band8: 'Having surged in 2010, solar power output has maintained an upward trajectory over the subsequent decade.',
      band9: 'Following a marked surge in 2010, solar capacity has sustained steady expansion through to the present day.'
    },
    commonPitfall: 'Using Present Perfect with a finished past year (e.g., *"In 2015, sales have risen"* -> incorrect).'
  },
  {
    id: 'complex-clauses',
    title: '2. Subordination & Complex Sentences',
    category: 'Sentence Variety',
    summary: 'Linking cause, contrast, and concession without run-on sentences or double conjunctions.',
    rules: [
      'Use "although / even though / whereas / while" + subject + verb for contrast.',
      'Use "despite / in spite of" + noun phrase or "-ing" verb (never a full clause with "despite").',
      'Never pair "although" with "but" in the same sentence.'
    ],
    bandUpgrade: {
      band6: 'Remote work saves time, but some staff feel lonely.',
      band7: 'Although remote work reduces commuting time, some employees experience social isolation.',
      band8: 'Whereas remote work substantially curtails commuting time, it can inadvertently foster workplace isolation.',
      band9: 'While remote arrangements undeniably eliminate commuting overhead, they risk eroding spontaneous team cohesion.'
    },
    commonPitfall: 'Writing *"Despite the cost was high, we proceeded"* -> should be *"Despite the high cost..."*.'
  },
  {
    id: 'relative-clauses',
    title: '3. Defining & Non-Defining Relative Clauses',
    category: 'Sentence Variety',
    summary: 'Packing extra context into Academic essays and Professional reports cleanly.',
    rules: [
      'Defining clauses (essential info): no commas; "who", "which", or "that".',
      'Non-defining clauses (extra info): must have commas; use "which" or "who", NEVER "that".',
      'Use ", which + verb..." to comment on an entire preceding clause (Band 7-9).'
    ],
    bandUpgrade: {
      band6: 'Public transport is cheap. This helps low-income workers.',
      band7: 'Public transport is affordable, which directly benefits low-income commuters.',
      band8: 'Subsidized public transit, which lowers daily commuting costs, disproportionately benefits lower-income households.',
      band9: 'Subsidized transit systems—which alleviate household transport burdens—prove particularly transformative for lower-income earners.'
    },
    commonPitfall: 'Using "that" after a comma: *"The report, that I wrote, is ready"* -> use "which".'
  },
  {
    id: 'passive-voice',
    title: '4. Passive Voice & Process Descriptions',
    category: 'Academic & Workplace Register',
    summary: 'Essential for Academic Task 1 manufacturing/natural processes and formal Professional memos.',
    rules: [
      'Form: be (in appropriate tense) + past participle.',
      'Combine with sequence linkers: "Initially", "Subsequently", "Once + passive", "Prior to being + past participle".',
      'Avoid overusing passive where an active subject is clearer in Task 2.'
    ],
    bandUpgrade: {
      band6: 'Workers pick the tea leaves and then they dry them in the sun.',
      band7: 'First, the tea leaves are harvested by hand and subsequently dried in the sun.',
      band8: 'Once harvested, the tea leaves undergo a controlled drying phase before being graded for packaging.',
      band9: 'Having been hand-picked at peak maturity, the leaves are sun-dried prior to mechanical sorting and packaging.'
    },
    commonPitfall: 'Forgetting the "-ed/-en" past participle: *"The data is collect every month"* -> *"is collected"*.'
  },
  {
    id: 'conditionals-inversion',
    title: '5. Conditionals & Inverted Conditionals',
    category: 'Band 7-9 Structures',
    summary: 'Hypothesizing policy outcomes and formal business contingencies.',
    rules: [
      '1st Conditional (likely): If + Present Simple, will/may + base verb.',
      '2nd Conditional (hypothetical): If + Past Simple, would/could + base verb.',
      '3rd Conditional (past counterfactual): If + had + pp, would have + pp.',
      'Formal Inversion (Band 8-9): Drop "if" and invert: "Were governments to invest...", "Had the team acted..."'
    ],
    bandUpgrade: {
      band6: 'If cities build more parks, people will be healthier.',
      band7: 'If municipalities invested in green spaces, public health outcomes would improve.',
      band8: 'Were municipalities to prioritize green infrastructure, urban health outcomes would improve measurably.',
      band9: 'Had urban planners integrated green corridors decades ago, contemporary cities would face far less heat stress.'
    },
    commonPitfall: 'Putting "would" inside the "if"-clause: *"If I would have time..."* -> *"If I had time..."*.'
  },
  {
    id: 'hedging-modality',
    title: '6. Hedging & Academic Caution',
    category: 'Band 7-9 Structures',
    summary: 'Replacing sweeping generalizations with measured, persuasive academic & professional claims.',
    rules: [
      'Use modal verbs: "may", "might", "could".',
      'Use hedging verbs/adverbs: "tends to", "appears to", "is likely to", "arguably", "predominantly".',
      'Use "it is probable that" or "evidence suggests that" instead of "everyone knows".'
    ],
    bandUpgrade: {
      band6: 'Social media always causes depression in teenagers.',
      band7: 'Excessive social media use can contribute to anxiety among teenagers.',
      band8: 'Unregulated social media consumption is likely to exacerbate anxiety among vulnerable adolescents.',
      band9: 'Prolonged, unmoderated exposure to algorithmic feeds appears to correlate with heightened adolescent anxiety.'
    },
    commonPitfall: 'Absolute claims like "always", "never", "100%", "everybody agrees" weaken Task 2 scores.'
  },
  {
    id: 'participle-cleft',
    title: '7. Participle Clauses & Negative Inversion',
    category: 'Band 8-9 Mastery',
    summary: 'High-impact syntactic variety for top-band Writing and Speaking.',
    rules: [
      'Participle clause: "Having reviewed the proposal, the board approved funding." (Same subject in both clauses!)',
      'Negative inversion: "Not only does X reduce costs, but it also improves quality."',
      'Cleft sentence: "It is sustained practice that builds fluency." / "What matters most is consistency."'
    ],
    bandUpgrade: {
      band6: 'Education reduces poverty and also lowers crime.',
      band7: 'Education not only reduces poverty, but it also helps lower crime rates.',
      band8: 'Not only does accessible education alleviate poverty, but it also curbs long-term crime rates.',
      band9: 'It is precisely through equitable access to education that societies both alleviate poverty and curb systemic crime.'
    },
    commonPitfall: 'Dangling participles where the subject changes: *"Walking in the park, the trees looked tall."* (Trees cannot walk!)'
  }
];

module.exports = { GRAMMAR_GUIDES };
