/**
 * Interactive IELTS Mock Tests for Academic and Professional (General Training) Tracks.
 * Each mock test includes Reading/Use of English questions (auto-graded) + Writing prompts with Band rubric.
 */

const MOCK_TESTS = [
  {
    id: 'acad-band-6-7',
    title: 'Academic Mock Test 1: Urban Ecology & Data Literacy',
    track: 'Academic',
    targetBand: 'Band 6.0 – 7.5',
    durationMinutes: 25,
    passageTitle: 'The Rise of Vertical Forests in Dense Cities',
    passage: `As metropolitan populations expand, urban planners face a dual challenge: accommodating more residents while mitigating the urban heat island effect. Traditional parks require substantial ground-level real estate, which is scarce and costly in central business districts. In response, architects in Milan, Singapore, and Tokyo have pioneered "vertical forests"—high-rise residential and commercial towers integrated with hundreds of trees and shrubs along cantilevered balconies.

Proponents argue that vegetated facades can lower exterior wall temperatures by up to 15 degrees Celsius during peak summer months, thereby reducing building cooling loads. Furthermore, native plant species selected for wind resistance can support urban bird and insect populations. Critics, however, point out that structural reinforcement to bear soil and water weight increases initial construction costs by 5 to 12 percent, and specialized arborists are required for high-altitude pruning. Consequently, while vertical forests offer measurable microclimatic benefits, municipal subsidies or density bonuses are often needed to make them commercially viable beyond luxury developments.`,
    questions: [
      {
        id: 1,
        type: 'TFNG',
        prompt: 'Traditional ground-level parks are inexpensive to build in central business districts.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        answerIndex: 1,
        explanation: 'The passage states ground-level real estate is "scarce and costly" in central business districts.'
      },
      {
        id: 2,
        type: 'TFNG',
        prompt: 'Vertical forests were first invented in Singapore before spreading to Milan.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        answerIndex: 2,
        explanation: 'The text mentions architects in Milan, Singapore, and Tokyo, but does not state which city invented them first.'
      },
      {
        id: 3,
        type: 'MCQ',
        prompt: 'What is one criticism of vertical forests mentioned in the passage?',
        options: [
          'They attract dangerous wildlife to upper floors.',
          'They raise initial construction expenses due to structural needs.',
          'They increase exterior wall temperatures in summer.',
          'They cannot support any native plant species.'
        ],
        answerIndex: 1,
        explanation: 'Critics note structural reinforcement increases initial construction costs by 5 to 12 percent.'
      },
      {
        id: 4,
        type: 'GRAMMAR',
        prompt: 'Choose the best Academic Task 1 sentence: "By 2030, urban green-roof coverage ___ by 40% if current subsidies continue."',
        options: ['is expected to rise', 'expecting to rise', 'will rose', 'has been rise'],
        answerIndex: 0,
        explanation: '"is expected to rise" uses accurate passive future projection.'
      },
      {
        id: 5,
        type: 'GRAMMAR',
        prompt: 'Which sentence correctly uses a non-defining relative clause?',
        options: [
          'Vertical forests, that require extra steel, are costly.',
          'Vertical forests, which require extra steel, are costly.',
          'Vertical forests which require extra steel, are costly.',
          'Vertical forests, what require extra steel, are costly.'
        ],
        answerIndex: 1,
        explanation: 'Non-defining relative clauses use commas and "which" (never "that").'
      },
      {
        id: 6,
        type: 'LISTENING_TRAP',
        prompt: 'Listening Transcript: "We initially planned 180 trees for the east tower, though wind-tunnel tests forced us to reduce that to 135." How many trees were installed?',
        options: ['180', '135', '315', '45'],
        answerIndex: 1,
        explanation: '180 was the initial plan; 135 is the final number after the correction.'
      }
    ],
    writingTask: {
      prompt: 'Task 2 (Academic): Some people believe cities should invest in vertical gardens on high-rise buildings, while others argue funds are better spent on public parks. Discuss both views and give your own opinion (at least 250 words).',
      checklist: [
        'Clear thesis statement in the introduction stating your position',
        'Body 1: Benefits and limitations of vertical gardens',
        'Body 2: Broader social accessibility of public parks',
        'At least 2 complex sentences (although/whereas/which) and 1 hedging modal'
      ]
    }
  },
  {
    id: 'prof-band-6-7',
    title: 'Professional Mock Test 1: Workplace Policy & Client Communication',
    track: 'Professional',
    targetBand: 'Band 6.0 – 7.5',
    durationMinutes: 25,
    passageTitle: 'Updated Hybrid-Work & Equipment Reimbursement Policy',
    passage: `Effective 1 April, Northstar Consulting is transitioning to a structured hybrid-work model. Full-time employees who have completed their 90-day probation period are eligible to work remotely up to two days per week, provided that Tuesdays and Thursdays remain designated in-office collaboration days for all project teams.

To support ergonomic home setups, staff may claim a one-time reimbursement of up to $450 for a monitor, adjustable chair, or noise-canceling headset. Receipts must be uploaded to the HR portal within 30 days of purchase; hardware remains company property if an employee departs within 12 months of reimbursement. Requests for fully remote arrangements due to medical or caregiving needs should be submitted directly to People Operations rather than line managers, and will be reviewed within ten business days.`,
    questions: [
      {
        id: 1,
        type: 'TFNG',
        prompt: 'New employees in their first two months can immediately work remotely two days a week.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        answerIndex: 1,
        explanation: 'Employees must have completed their 90-day probation period first.'
      },
      {
        id: 2,
        type: 'TFNG',
        prompt: 'All project teams are expected to be in the office on Tuesdays and Thursdays.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        answerIndex: 0,
        explanation: 'Tuesdays and Thursdays are "designated in-office collaboration days for all project teams."'
      },
      {
        id: 3,
        type: 'MCQ',
        prompt: 'To whom should staff apply for a fully remote schedule for caregiving reasons?',
        options: ['Their line manager', 'The IT Helpdesk', 'People Operations', 'The Finance Director'],
        answerIndex: 2,
        explanation: 'The policy states requests should be submitted directly to People Operations.'
      },
      {
        id: 4,
        type: 'TFNG',
        prompt: 'Employees who leave the company after 18 months must return their reimbursed chair.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        answerIndex: 1,
        explanation: 'Hardware remains company property only if the employee departs within 12 months.'
      },
      {
        id: 5,
        type: 'GRAMMAR',
        prompt: 'Choose the most appropriate opening for a formal Professional complaint letter:',
        options: [
          'Hey, your delivery was super late and I am mad.',
          'I am writing to express my dissatisfaction regarding the delayed shipment of order #402.',
          'Why did you not send my order on time?',
          'This is a letter about how bad your service is.'
        ],
        answerIndex: 1,
        explanation: 'Formal business letters require polite, objective, and specific phrasing.'
      },
      {
        id: 6,
        type: 'GRAMMAR',
        prompt: 'Select the correct workplace conditional: "___ you require any further clarification, please do not hesitate to contact me."',
        options: ['Should', 'Would', 'Must', 'May'],
        answerIndex: 0,
        explanation: '"Should you require..." is a polished formal inverted conditional (= If you require).'
      }
    ],
    writingTask: {
      prompt: 'Task 1 (Professional / GT): Your company is considering reducing remote-work days from two days per week to one. Write a formal letter to your HR Director explaining why maintaining two remote days benefits productivity and staff retention (at least 150 words).',
      checklist: [
        'Appropriate formal salutation ("Dear Ms. / Mr. ...," or "Dear HR Director,")',
        'Clear purpose in the opening paragraph',
        'Two well-developed reasons with workplace examples',
        'Polite sign-off ("Yours sincerely," / "Yours faithfully,")'
      ]
    }
  },
  {
    id: 'acad-band-8-9',
    title: 'Academic Mock Test 2: Cognitive Science & High-Band Syntax',
    track: 'Academic',
    targetBand: 'Band 8.0 – 9.0',
    durationMinutes: 25,
    passageTitle: 'Bilingualism and Executive Control: Reassessing the Evidence',
    passage: `For much of the twentieth century, educators worried that raising children with two languages would induce linguistic confusion and delay academic milestones. Subsequent neuroimaging studies overturned this assumption, demonstrating that managing competing lexical systems continuously exercises the brain's dorsolateral prefrontal cortex—a region governing attention switching and inhibitory control.

Yet recent meta-analyses urge caution against overstating a universal "bilingual advantage." When researchers control for socioeconomic status, publication bias, and sample size, performance gaps between monolinguals and bilinguals on laboratory reaction-time tasks often narrow or disappear. Rather than viewing bilingualism as a monolithic trait, contemporary scholars emphasize "interactional context": individuals who frequently switch languages within the same conversation exhibit stronger cognitive flexibility than those who keep each language strictly compartmentalized.`,
    questions: [
      {
        id: 1,
        type: 'YNNG',
        prompt: 'Early twentieth-century concerns about bilingualism were later supported by neuroimaging research.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        answerIndex: 1,
        explanation: 'Neuroimaging studies "overturned this assumption," so the answer is NO.'
      },
      {
        id: 2,
        type: 'MCQ',
        prompt: 'According to recent meta-analyses, what happens when studies control for socioeconomic status and sample size?',
        options: [
          'Bilinguals always outperform monolinguals by a wider margin.',
          'The laboratory reaction-time advantage often diminishes or vanishes.',
          'Monolinguals show superior dorsolateral prefrontal cortex activity.',
          'Publication bias increases across all journals.'
        ],
        answerIndex: 1,
        explanation: 'The passage states performance gaps "often narrow or disappear."'
      },
      {
        id: 3,
        type: 'MCQ',
        prompt: 'Which group demonstrates greater cognitive flexibility according to contemporary scholars?',
        options: [
          'Speakers who keep languages strictly separated by location',
          'Speakers who code-switch frequently within single conversations',
          'Monolinguals trained in reaction-time games',
          'Adults who learn a second language only in textbooks'
        ],
        answerIndex: 1,
        explanation: 'Those who "frequently switch languages within the same conversation" exhibit stronger flexibility.'
      },
      {
        id: 4,
        type: 'GRAMMAR',
        prompt: 'Identify the Band 8-9 negative inversion sentence:',
        options: [
          'Not only bilingualism enriches culture, it also aids diplomacy.',
          'Not only does bilingualism enrich cultural exchange, but it also facilitates diplomacy.',
          'Not only bilingualism does enrich culture, but also diplomacy.',
          'Does not only bilingualism enrich culture, it facilitates diplomacy.'
        ],
        answerIndex: 1,
        explanation: '"Not only" at the start triggers auxiliary inversion ("does bilingualism enrich").'
      },
      {
        id: 5,
        type: 'GRAMMAR',
        prompt: 'Choose the sentence with a grammatically sound participle clause:',
        options: [
          'Controlling for income, the gap disappeared.',
          'Having controlled for income, the researchers observed that the gap disappeared.',
          'Controlled for income, the researchers disappeared the gap.',
          'Controlling for income, it was disappeared.'
        ],
        answerIndex: 1,
        explanation: '"the researchers" is the logical subject of "Having controlled".'
      }
    ],
    writingTask: {
      prompt: 'Task 2 (Academic Band 8-9): In an increasingly interconnected world, some argue that preserving minority languages is impractical compared with adopting a single global language. To what extent do you agree or disagree? (250+ words)',
      checklist: [
        'Nuanced thesis (e.g., partial agreement/disagreement acknowledging utility vs. cultural/cognitive value)',
        'Use at least 1 negative inversion or cleft sentence naturally',
        'Precise academic collocations ("linguistic diversity", "cultural heritage", "lingua franca")',
        'Zero sweeping generalizations — use hedging'
      ]
    }
  },
  {
    id: 'prof-band-8-9',
    title: 'Professional Mock Test 2: Executive Strategy & Nuanced Register',
    track: 'Professional',
    targetBand: 'Band 8.0 – 9.0',
    durationMinutes: 25,
    passageTitle: 'Navigating AI Governance in Financial Services',
    passage: `As retail banks deploy machine-learning models to automate credit underwriting, regulators are demanding greater algorithmic explainability. Under updated compliance frameworks, institutions cannot simply cite proprietary "black-box" logic when declining a loan application; they must provide applicants with clear, actionable reasons.

Forward-looking compliance teams are therefore adopting "interpretable-by-design" architectures alongside routine bias audits. While this shift lengthens initial model-deployment cycles by roughly six weeks, executives report that transparent governance reduces regulatory fines and strengthens customer trust—turning compliance from a cost center into a durable competitive differentiator.`,
    questions: [
      {
        id: 1,
        type: 'TFNG',
        prompt: 'Banks are permitted to refuse loans using unexplained "black-box" model outputs under updated rules.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        answerIndex: 1,
        explanation: 'The text explicitly says institutions "cannot simply cite proprietary black-box logic."'
      },
      {
        id: 2,
        type: 'MCQ',
        prompt: 'What trade-off is associated with "interpretable-by-design" architectures?',
        options: [
          'Higher regulatory fines',
          'Longer initial deployment timelines',
          'Lower customer trust',
          'Elimination of bias audits'
        ],
        answerIndex: 1,
        explanation: 'The shift "lengthens initial model-deployment cycles by roughly six weeks."'
      },
      {
        id: 3,
        type: 'GRAMMAR',
        prompt: 'Which phrasing best conveys Band 8-9 diplomatic disagreement in an executive email?',
        options: [
          'Your proposal is totally wrong and will fail.',
          'While the proposed timeline is ambitious, we may wish to factor in an additional compliance buffer.',
          'We hate this timeline and want a new one.',
          'The timeline is impossible, obviously.'
        ],
        answerIndex: 1,
        explanation: 'Concessive framing ("While... is ambitious, we may wish to...") demonstrates Band 8-9 register control.'
      },
      {
        id: 4,
        type: 'GRAMMAR',
        prompt: 'Choose the correct formal inverted conditional:',
        options: [
          'Were the audit to uncover discrepancies, immediate remediation would follow.',
          'Was the audit uncover discrepancies, immediate remediation would follow.',
          'Were the audit uncovering discrepancies, immediate remediation followed.',
          'If were the audit to uncover discrepancies, remediation follows.'
        ],
        answerIndex: 0,
        explanation: '"Were + subject + to-infinitive, ... would + base verb" is standard formal 2nd-conditional inversion.'
      }
    ],
    writingTask: {
      prompt: 'Task 1 (Professional / GT Band 8-9): Write a semi-formal/formal letter to an international conference organizer proposing a panel session on AI ethics in your industry, outlining the speakers, relevance, and expected takeaways (150+ words).',
      checklist: [
        'Confident, persuasive executive tone',
        'Cohesive paragraphing with clear bullet-free prose',
        'Varied complex syntax (participle clause, relative clause, hedging)',
        'Clear call to action in closing'
      ]
    }
  }
];

module.exports = { MOCK_TESTS };
