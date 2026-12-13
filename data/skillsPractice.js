/**
 * Dedicated Interactive Skills Practice: Listening (with Audio/TTS), Reading, and Writing Lab
 * Covers both Academic and Professional (General Training) tracks.
 */

const LISTENING_PRACTICE = [
  {
    id: 'listen-prof-1',
    title: 'Section 1 (Professional): Conference Room & Catering Booking',
    track: 'Professional',
    band: 'Band 6.0 – 7.5',
    audioScript: [
      { speaker: 'Coordinator', text: 'Good morning, Apex Conference Centre, Maya speaking. How can I help you today?' },
      { speaker: 'Client', text: 'Hi Maya, I would like to book a training room for our regional sales workshop next month.' },
      { speaker: 'Coordinator', text: 'Certainly. Which date were you looking at? We have availability on the fourteenth and the twenty-first of May.' },
      { speaker: 'Client', text: 'Let us go with the fourteenth—oh wait, our director is flying back from Berlin that morning, so make it the twenty-first of May instead.' },
      { speaker: 'Coordinator', text: 'Got it, the twenty-first of May. And how many attendees will there be? Our Willow Room holds thirty people, and the Cedar Hall holds sixty.' },
      { speaker: 'Client', text: 'We have twenty-four confirmed staff, plus four external trainers, so twenty-eight in total. The Willow Room will be ideal.' },
      { speaker: 'Coordinator', text: 'Great. Would you like our standard coffee and lunch package? It is thirty-five dollars per person, or forty-two dollars with vegetarian and gluten-free platters.' },
      { speaker: 'Client', text: 'Yes, please book the forty-two dollar inclusive option so everyone is covered. Could you email the invoice to operations at northstar dot com?' }
    ],
    questions: [
      {
        id: 1,
        prompt: 'What is the final confirmed date for the workshop?',
        options: ['14 May', '21 May', '24 May', '28 May'],
        answerIndex: 1,
        explanation: 'The client initially says the 14th, then corrects to the 21st of May.'
      },
      {
        id: 2,
        prompt: 'Which room is booked, and for how many total participants?',
        options: ['Cedar Hall for 60', 'Willow Room for 24', 'Willow Room for 28', 'Cedar Hall for 28'],
        answerIndex: 2,
        explanation: '24 staff + 4 external trainers = 28 total, fitting the Willow Room (capacity 30).'
      },
      {
        id: 3,
        prompt: 'What catering price per person is selected?',
        options: ['$35', '$42', '$28', '$30'],
        answerIndex: 1,
        explanation: 'The client chooses the $42 inclusive option covering vegetarian and gluten-free platters.'
      }
    ]
  },
  {
    id: 'listen-acad-1',
    title: 'Section 4 (Academic): Marine Microplastics & Filter Feeders',
    track: 'Academic',
    band: 'Band 7.0 – 9.0',
    audioScript: [
      { speaker: 'Lecturer', text: 'In today’s marine biology lecture, we examine how microplastics—plastic fragments smaller than five millimetres—enter coastal food webs.' },
      { speaker: 'Lecturer', text: 'Early studies assumed buoyant polyethylene particles remained near the ocean surface. However, recent sampling reveals that biofouling—the growth of algae and microbes on plastic surfaces—increases particle density, causing them to sink into benthic habitats.' },
      { speaker: 'Lecturer', text: 'As a result, filter-feeding bivalves such as mussels and oysters ingest these fibres alongside phytoplankton. While acute mortality in adult mussels is relatively low, laboratory trials indicate a twenty-two percent reduction in energy reserves allocated to reproduction.' },
      { speaker: 'Lecturer', text: 'Crucially, researchers emphasize that wastewater treatment plants already capture up to ninety-five percent of microfibres; the remaining five percent, however, still amounts to billions of particles discharged daily.' }
    ],
    questions: [
      {
        id: 1,
        prompt: 'What causes buoyant microplastic particles to sink to the seabed?',
        options: [
          'Cold ocean currents',
          'Biofouling by algae and microbes increasing density',
          'Ingestion by large whales',
          'Chemical breakdown from sunlight'
        ],
        answerIndex: 1,
        explanation: 'Biofouling increases particle density, causing them to sink into benthic habitats.'
      },
      {
        id: 2,
        prompt: 'What measurable effect was observed in mussels during laboratory trials?',
        options: [
          'Immediate 95% adult mortality',
          '22% drop in energy reserves for reproduction',
          'Complete inability to filter phytoplankton',
          'Faster shell growth'
        ],
        answerIndex: 1,
        explanation: 'Trials showed a 22% reduction in energy reserves allocated to reproduction.'
      },
      {
        id: 3,
        prompt: 'How much microfibre do wastewater treatment plants currently fail to capture?',
        options: ['95%', '22%', '5%', '50%'],
        answerIndex: 2,
        explanation: 'They capture up to 95%, leaving the remaining 5% discharged daily.'
      }
    ]
  }
];

const READING_PRACTICE = [
  {
    id: 'read-acad-1',
    title: 'Academic Passage: The Architecture of Urban Walkability',
    track: 'Academic',
    band: 'Band 7.0 – 8.5',
    passage: `For decades, post-war municipal zoning separated residential suburbs from commercial districts, implicitly assuming private automobiles would bridge the distance. While this model initially accelerated suburban homeownership, longitudinal public-health data now link car-dependent sprawl to higher rates of cardiovascular disease and social isolation.

In contrast, "15-minute city" frameworks advocate mixed-use neighborhoods where groceries, primary clinics, schools, and transit hubs sit within a quarter-hour walk or cycle. Critics contend that retrofitting existing sprawling cities is prohibitively expensive and may inflate property values in newly pedestrianized zones, inadvertently displacing lower-income tenants. Urban economists therefore recommend pairing pedestrian upgrades with inclusionary zoning—requiring a fixed share of new housing to remain permanently affordable—so walkability enhances equity rather than exclusivity.`,
    questions: [
      {
        id: 1,
        type: 'TFNG',
        prompt: 'Post-war zoning laws encouraged mixing houses and shops in the same neighborhood.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        answerIndex: 1,
        explanation: 'Post-war zoning "separated residential suburbs from commercial districts."'
      },
      {
        id: 2,
        type: 'TFNG',
        prompt: 'Pedestrianized neighborhoods can unintentionally raise rents and push out lower-income residents.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        answerIndex: 0,
        explanation: 'Critics warn upgrades may inflate property values and displace lower-income tenants.'
      },
      {
        id: 3,
        type: 'MCQ',
        prompt: 'Why do urban economists propose "inclusionary zoning"?',
        options: [
          'To ban all private vehicles from cities',
          'To ensure affordable housing remains available in walkable areas',
          'To reduce the cost of building highways',
          'To limit public-health data collection'
        ],
        answerIndex: 1,
        explanation: 'Inclusionary zoning requires a fixed share of housing to remain permanently affordable.'
      }
    ]
  },
  {
    id: 'read-prof-1',
    title: 'Professional Passage: Data Retention & Vendor Security Guidelines',
    track: 'Professional',
    band: 'Band 6.5 – 8.0',
    passage: `All external software vendors handling customer records for Meridian Logistics must comply with our updated Data Security Standard (DSS-2026). Customer invoices and shipping manifests may be retained for a maximum of seven years to satisfy tax audits, after which they must be permanently purged within 30 calendar days.

Vendors are strictly prohibited from storing unencrypted backups on portable drives or personal cloud accounts. Should a suspected data breach occur, the vendor’s security lead must notify Meridian’s Incident Response Team within four hours of detection—not after internal investigation concludes. Failure to meet the four-hour notification window may result in immediate contract suspension.`,
    questions: [
      {
        id: 1,
        type: 'TFNG',
        prompt: 'Vendors are allowed to keep customer invoices indefinitely.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        answerIndex: 1,
        explanation: 'Invoices may be retained for a maximum of seven years, then purged within 30 days.'
      },
      {
        id: 2,
        type: 'TFNG',
        prompt: 'Vendors must wait until their internal investigation finishes before reporting a breach.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        answerIndex: 1,
        explanation: 'They must notify Meridian within four hours of detection—"not after internal investigation concludes."'
      },
      {
        id: 3,
        type: 'MCQ',
        prompt: 'What consequence can follow a late breach notification?',
        options: [
          'A 30-day extension',
          'Immediate contract suspension',
          'Free security training',
          'Transfer to personal cloud storage'
        ],
        answerIndex: 1,
        explanation: 'Failure to meet the four-hour window may result in immediate contract suspension.'
      }
    ]
  }
];

const WRITING_PRACTICE = [
  {
    id: 'write-acad-t1',
    title: 'Academic Task 1: Renewable Energy Share (2010–2025)',
    track: 'Academic',
    minWords: 150,
    recommendedMinutes: 20,
    prompt: 'The summary data shows electricity generation from Solar (2010: 4%, 2025: 28%), Wind (2010: 9%, 2025: 31%), and Coal (2010: 62%, 2025: 19%) in a European grid. Summarize the information by selecting and reporting the main features, and make comparisons where relevant.',
    modelAnswer: `The data compares the proportion of electricity generated from solar, wind, and coal sources in a European power grid between 2010 and 2025.

Overall, there was a decisive shift away from coal toward renewable sources over the 15-year period. Whereas coal dominated electricity supply in 2010, wind and solar each overtook it by 2025.

In 2010, coal accounted for nearly two-thirds of total generation at 62%, far exceeding wind (9%) and solar (4%). Over the subsequent fifteen years, however, coal's share declined sharply by 43 percentage points to 19%.

Conversely, both renewables experienced substantial expansion. Wind power more than tripled from 9% to 31%, becoming the single largest source in 2025. Solar energy recorded the fastest relative growth, rising sevenfold from a mere 4% to 28%.`,
    tips: [
      'Always include an Overview paragraph summarizing the biggest trend without listing every number.',
      'Use comparative language ("whereas", "conversely", "more than tripled", "sevenfold").',
      'Write at least 150 words.'
    ]
  },
  {
    id: 'write-prof-t1',
    title: 'Professional Task 1: Formal Letter Requesting Training Sponsorship',
    track: 'Professional',
    minWords: 150,
    recommendedMinutes: 20,
    prompt: 'You have seen an advanced professional certification course that would improve your team’s performance. Write a letter to your manager explaining what the course covers, how it benefits the company, and requesting financial sponsorship.',
    modelAnswer: `Dear Ms. Nair,

I am writing to request company sponsorship to attend the Certified Cloud Security Practitioner workshop, which will run online from 12 to 16 June.

As our department prepares to migrate client analytics to a multi-cloud environment in Q3, strengthening our internal security architecture is critical. This five-day intensive program covers zero-trust access controls, automated compliance auditing, and incident-response protocols—all of which align directly with our upcoming deliverables.

Sponsoring my enrollment, at a total fee of $1,150, would deliver immediate value to the team. Upon completion, I will host two internal knowledge-sharing sessions and update our deployment checklist so every engineer benefits from the framework without incurring external consulting costs.

Should you require the full syllabus or cost breakdown, I would be glad to share it. Thank you for considering this request.

Yours sincerely,
Alex Rivera`,
    tips: [
      'State the purpose clearly in the first sentence.',
      'Cover all 3 bullet points (what it covers, company benefit, sponsorship request) in separate paragraphs.',
      'Match salutation and sign-off ("Dear Ms. Nair," -> "Yours sincerely,").'
    ]
  },
  {
    id: 'write-t2-both',
    title: 'Task 2 Essay (Academic & Professional): AI & Remote Work',
    track: 'Both',
    minWords: 250,
    recommendedMinutes: 40,
    prompt: 'Many employers now use automated software to monitor remote employees’ productivity. Do the advantages of this practice outweigh the disadvantages?',
    modelAnswer: `As remote work becomes a permanent feature of modern employment, an increasing number of organizations deploy monitoring software to track staff activity. While such tools can offer short-term visibility, I believe their drawbacks—particularly regarding trust and morale—far outweigh their benefits.

Admittedly, automated tracking provides certain operational advantages. In large distributed teams, managers may struggle to identify bottlenecks or uneven workloads without objective metrics. Activity dashboards can help ensure contractual hours are respected and highlight employees who may be overwhelmed and in need of support.

Nevertheless, the disadvantages are considerably more damaging. Constant surveillance—such as keystroke logging or periodic screenshots—signals a lack of trust, which tends to erode intrinsic motivation and increase turnover among skilled professionals. Furthermore, software metrics often reward visible busyness rather than meaningful output; an employee who spends hours in deep strategic thinking may appear "inactive" on a tracker, whereas someone sending trivial messages scores highly.

In conclusion, although monitoring tools offer basic oversight, relying on them undermines workplace trust and distorts performance measurement. Companies would achieve stronger results by evaluating clear deliverables rather than tracking digital presence.`,
    tips: [
      'Take a clear stance in the introduction ("outweigh" = state which side is stronger).',
      'Develop 1 central idea per body paragraph with concrete reasoning.',
      'Use hedging ("tends to", "may", "often") and complex contrast ("Nevertheless", "Whereas").'
    ]
  }
];

module.exports = {
  LISTENING_PRACTICE,
  READING_PRACTICE,
  WRITING_PRACTICE
};
