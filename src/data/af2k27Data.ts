export interface Coordinator {
  name: string;
  phone: string;
  telUri?: string;
}

export interface SymposiumEvent {
  id: string;
  caseCode: string;
  title: string;
  codename: string;
  category: 'TECHNICAL' | 'NON-TECHNICAL';
  artifactType: 'CRT' | 'D20' | 'WALKIE' | 'CLOCK' | 'CASSETTE' | 'COMPASS';
  timing: string;
  venue: string;
  teamSize: string;
  prizePool: string;
  shortDesc: string;
  fullDescription: string;
  rules: string[];
  coordinators: Coordinator[];
  registrationUrl: string;
}

export interface TimelineCheckpoint {
  id: string;
  time: string;
  code: string;
  title: string;
  location: string;
  description: string;
  progressMarker: number;
}

export interface FacultyConvener {
  name: string;
  role: string;
  dept: string;
  partyRole: string;
  avatar: string;
  email?: string;
  mailtoUri?: string;
}

export interface StudentSecretary {
  name: string;
  role: string;
  partyRole: string;
  phone: string | string[];
  telUri?: string | string[];
  email: string;
  mailtoUri: string;
  avatar: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface Patron {
  name: string;
  designation: string;
}

export const SYMPOSIUM_CONFIG = {
  code: 'AF2K27',
  title: 'ANALYTIXFEST 2K27',
  subtitle: 'NATIONAL LEVEL DATA SCIENCE SYMPOSIUM',
  tagline: 'WHEN DATA MEETS THE UPSIDE DOWN',
  heroSubtext:
    "Welcome to AnalytixFest 2K27 by the PG Department of Data Science, Bishop Heber College. Where data meets Hawkins National Laboratory and the Upside Down.",
  dates: 'January 2027 ',
  time: '08:30 AM IST ONWARDS',
  venueName: 'MULTI-PURPOSE AUDITORIUM',
  collegeName: 'PG DEPARTMENT OF DATA SCIENCE — BISHOP HEBER COLLEGE (AUTONOMOUS)',
  accreditation: "Nationally Reaccredited with 'A++' Grade by NAAC (CGPA 3.69/4) | UGC College of Excellence | DBT Star College",
  address: 'Puthur, Tiruchirappalli - 620 017, Tamil Nadu, India',
  registrationFee: '₹250 per participant (Includes Hawkins Lab ID Pass, Lunch & Refreshments)',
  registrationPortalUrl: '#register-pass',
  manifesto: {
    headline: 'WHERE DATA MEETS THE UPSIDE DOWN.',
    paragraphs: [
      'Welcome to AnalytixFest 2K27, hosted by the PG Department of Data Science at Bishop Heber College (Autonomous), Tiruchirappalli. A dimensional breach has opened between cutting-edge computational intelligence and the mysteries of 1986 Hawkins.',
      'From algorithmic debugging and SQL mystery forensic queries to prompt engineering, ad-zap pitches, and tactical auctions, this state-level inter-college symposium invites operatives from across the country to decode data, confront anomalies, and escape the Upside Down.'
    ],
    stats: [
      { label: 'CLASSIFIED EVENTS', value: '9 EVENTS' },
      { label: 'EXPECTED OPERATIVES', value: '200+' },
      { label: 'DIMENSIONAL TRACKS', value: '02 TRACKS' },
    ],
  },
  generalGuidelines: [
    'Registration is open to all UG and PG students from Data Science, Computer Science, IT, AI&DS, Mathematics, and allied disciplines.',
    'Participants must bring their college ID card and Bonafide/Permission letter from their Head of Department or Principal.',
    'Formal dress code is mandatory for all participants during the symposium. No casual attire will be permitted.',
    'Lunch, Refreshments will be provided for all registered participants.',
    'Certificates of Appreciation and Winner / Runner-Up Shields will be awarded to top performers.',
    'Certificates of Participation will be awarded to all eligible non-winning participants.',
    'Decisions of the jury panel and symposium committee shall remain final and unquestionable.'
  ],
  tracks: [
    {
      id: 'track-01',
      code: 'SECTOR 01  HAWKINS LAB',
      name: 'TECHNICAL & PREDICTIVE ANALYTICS',
      artifact: 'CRT TERMINAL',
      description:
        'Buildathon , Bug extermination, SQL forensic investigations, prompt-driven UI design, and academic research defense.',
    },
    {
      id: 'track-02',
      code: 'SECTOR 02  HELLFIRE & SCOOPS TROOP',
      name: 'NON-TECHNICAL & TACTICAL ARENAS',
      artifact: 'D20 POLYHEDRAL DIE',
      description:
        'Mystery campus treasure trails, 80s Surfer Boy ad pitches, high-stakes coder draft auctions, corporate walkouts.',
    },
  ],
  events: [
    {
      id: 'vecnas-paradox',
      caseCode: 'FLAGSHIP',
      title: "VECNA'S PARADOX",
      codename: 'Data Science buildathon',
      category: 'TECHNICAL',
      artifactType: 'CLOCK',
      timing: '10:30 AM – 04:30 PM',
      venue: 'Old Auditorium Lab',
      teamSize: '3 – 4 Operatives',
      prizePool: 'Winner & Runner-Up Shields + Certificates of Appreciation',
      shortDesc:
        '4-hour non-stop data science ideathon with real-world datasets, predictive modeling, and machine learning challenges.',
      fullDescription:
        'Tackle complex dimensional datasets under strict time constraints. Teams formulate hypothesis-driven machine learning architectures, develop predictive models, and pitch data-driven solutions before the Hawkins research panel. Winners and Runners-Up earn prestigious department shields and Certificates of Appreciation; all other participants receive Certificates of Participation.',
      rules: [
        'Open to UG & PG students of Data Science, CS, IT, AI&DS, and allied streams.',
        'Teams must bring their own laptops with standard ML libraries and Python/R environments pre-configured.',
        'Standardized datasets will be unsealed at 10:45 AM sharp.',
        'Plagiarism or copying pre-trained external proprietary models will cause immediate disqualification.'
      ],
      coordinators: [
        { name: 'Arumugaperumal', phone: '+917010754100', telUri: 'tel:+917010754100' },
        { name: 'Kevin Lazarus B', phone: '+919043558840', telUri: 'tel:+919043558840' }
      ],
      registrationUrl: '#register-pass',
    },
     {
      id: 'hawkins-lab-dossier',
      caseCode: 'PAPER PRESENTATION',
      title: 'HAWKINS LAB DOSSIER',
      codename: 'Research Paper Defense',
      category: 'TECHNICAL',
      artifactType: 'CASSETTE',
      timing: '10:30 AM – 01:00 PM',
      venue: 'Classroom 304, 3rd Floor, Admin Block',
      teamSize: '1-2 Operatives',
      prizePool: 'Winner & Runner-Up Shields + Certificates of Appreciation',
      shortDesc:
        'Defense of selected research papers before the Hawkins Research Directorate.',
      fullDescription:
        'Present novel methodologies and experimental findings in Machine Learning, Deep Learning, Big Data Analytics, Edge AI, NLP, and Computer Vision before an expert academic jury.',
      rules: [
        'Submit research abstract/paper in standard IEEE format prior to defense.',
        'Teams are allotted 8 minutes for presentation and 2 minutes for panel Q&A.',
        'Bring presentations on a USB drive as well as cloud backup.',
        'Strict formal dress code is mandatory.'
      ],
      coordinators: [
        { name: 'Rajakumar Azariah', phone: '+916369129270', telUri: 'tel:+916369129270' },
        { name: 'Nirmal G', phone: '+919003552548', telUri: 'tel:+919003552548' }
      ],
      registrationUrl: '#register-pass',
    },
   
    {
      id: 'cerebro-code',
      caseCode: 'BUG FLAYER',
      title: 'CEREBRO CODE',
      codename: 'Debugging & Syntax Extermination',
      category: 'TECHNICAL',
      artifactType: 'CRT',
      timing: '10:30 AM – 01:00 PM',
      venue: 'CS Lab 1 & 2, PG Block',
      teamSize: '1 – 2 Operatives',
      prizePool: 'Winner & Runner-Up Shields + Certificates of Appreciation',
      shortDesc:
        'Round 1 & 2 debugging, syntax extermination, and algorithmic code correction under pressure.',
      fullDescription:
        'Locate critical syntax bugs, logic errors, and memory leaks planted inside Hawkins Lab communication scripts before the signal collapses into the Upside Down. Winners and Runners-Up receive shields and Certificates of Appreciation.',
      rules: [
        'Round 1 covers rapid syntax debugging and output prediction across Java, and Python.',
        'Round 2 advances qualifying teams to live algorithmic bug repair and optimization.',
        'No external internet access, generative AI assistants, or personal flash drives permitted.',
        'Ties resolved by total time taken and test case execution coverage.'
      ],
      coordinators: [
        { name: 'Aravinthan G', phone: '+918344476965', telUri: 'tel:+918344476965' },
        { name: 'Amala Binisha', phone: '+919363477258', telUri: 'tel:+919363477258' }
      ],
      registrationUrl: '#register-pass',
    },
     {
      id: 'the-hellfire-query',
      caseCode: 'DATA INVESTIGATION',
      title: 'HELLFIRE QUERY',
      codename: 'SQL Murder Mystery',
      category: 'TECHNICAL',
      artifactType: 'COMPASS',
      timing: '10:30 AM – 01:00 PM',
      venue: 'CS Lab 3, PG Block',
      teamSize: '1 – 2 Operatives',
      prizePool: 'Winner & Runner-Up Shields + Certificates of Appreciation',
      shortDesc:
        'Solve the Hawkins police murder mystery using advanced SQL queries.',
      fullDescription:
        'A classified crime scene database has been unsealed. Write nested queries, joins, window functions, and aggregations to connect clues, eliminate suspects, and reconstruct the sequence of events.',
      rules: [
        'Schema documentation and relational tables provided at the start of the round.',
        'Operatives must write valid SQL queries to extract the required forensic evidence.',
        'Shortest query execution and accuracy in cracking suspect identities decide ranking.'
      ],
      coordinators: [
        { name: 'Thirupugazh', phone: '+918870664958', telUri: 'tel:+918870664958' },
        { name: 'Yogalakshmi', phone: '+916374873809', telUri: 'tel:+916374873809' }
      ],
      registrationUrl: '#register-pass',
    },
   
    {
      id: 'web-of-vecna',
      caseCode: 'AI Image',
      title: 'Promptecna',
      codename: 'AI Visual Prompting',
      category: 'TECHNICAL',
      artifactType: 'WALKIE',
      timing: '10:30 AM – 01:00 PM',
      venue: 'CS Lab 3, PG Block',
      teamSize: '1 – 2 Operatives',
      prizePool: 'Winner & Runner-Up Shields + Certificates of Appreciation',
      shortDesc:
        'Designing high-impact AI visual prompts.',
      fullDescription:
        'Craft sophisticated prompts for images and visuals',
      rules: [
        'Prompts, visual output must strictly correspond to the prompt theme announced on the spot.',
        'Submissions evaluated on visual aesthetic, responsiveness, prompt ingenuity, and usability.',
        'Pre-made templates from commercial site builders are strictly barred.'
      ],
      coordinators: [
        { name: 'Dharani', phone: '+919361782421', telUri: 'tel:+919361782421' },
        { name: 'Pricilla', phone: '+919361614050', telUri: 'tel:+919361614050' }
      ],
      registrationUrl: '#register-pass',
    },
     {
      id: 'palace-arcade-draft',
      caseCode: 'FRANCHISE AUCTION',
      title: 'ARCADE DRAFT',
      codename: 'Tactical Draft Auction',
      category: 'NON-TECHNICAL',
      artifactType: 'D20',
      timing: '01:45 PM – 03:45 PM',
      venue: 'Multipurpose Auditorium',
      teamSize: '2 Operatives',
      prizePool: 'Winner & Runner-Up Shields + Certificates of Appreciation',
      shortDesc:
        'Manage a fixed virtual purse to bid on elite coder assets, machine learning specialists, and data analysts to assemble the ultimate Hawkins championship squad.',
      fullDescription:
        'An intense tactical auction round where teams manage virtual currency budgets, deploy bidding strategies, and optimize squad composition across specialized skill domains.',
      rules: [
        'Fixed starting purse provided to all registered bidding consortiums.',
        'Bidding beyond available credits or violating draft rules incurs immediate penalty points.',
        'Highest composite team performance score determines the auction champions.'
      ],
      coordinators: [
        { name: 'Bhuvaneshwaran', phone: '+916374239010', telUri: 'tel:+916374239010' },
        { name: 'Vijay', phone: '+91 6382243451', telUri: 'tel:+916382243451' }
      ],
      registrationUrl: '#register-pass',
    },
     {
      id: 'hellfire-boardroom',
      caseCode: 'CORPORATE WALK',
      title: 'HELLFIRE BOARDROOM',
      codename: 'Corporate Poise & Executive Walk',
      category: 'NON-TECHNICAL',
      artifactType: 'CLOCK',
      timing: '01:45 PM – 03:45 PM',
      venue: 'Classroom 304, 3rd Floor, Admin Block',
      teamSize: '1 – 2 Operatives',
      prizePool: 'Winner & Runner-Up Shields + Certificates of Appreciation',
      shortDesc:
        'Suit up in formal 80s corporate attire and showcase boardroom negotiation and professional poise before the Hawkins executive panel.',
      fullDescription:
        'Step onto the corporate stage wearing formal attire to navigate sudden boardroom crises, defend leadership decisions, and display executive confidence.',
      rules: [
        'Mandatory formal dress code; 80s corporate elegance encouraged.',
        'Judged on corporate demeanor, walk, impromptu verbal rebuttal, and stage poise.',
        'Jury panel questions are authoritative and final.'
      ],
      coordinators: [
        { name: 'Afreen', phone: '+918220377660', telUri: 'tel:+918220377660' },
        { name: 'Thanusiya', phone: '+918667319551', telUri: 'tel:+918667319551' }
      ],
      registrationUrl: '#register-pass',
    },
   
    {
      id: 'surfer-boy-pitch',
      caseCode: 'AD-ZAP',
      title: 'SURFER BOY PITCH',
      codename: 'Dutchie 80s Commercial Ad-Zap',
      category: 'NON-TECHNICAL',
      artifactType: 'CASSETTE',
      timing: '01:45 PM – 03:45 PM',
      venue: 'Multipurpose Auditorium',
      teamSize: '5-6 Operatives',
      prizePool: 'Winner & Runner-Up Shields + Certificates of Appreciation',
      shortDesc:
        'Pass the Dutchie vibe 80s commercial pitching competition.',
      fullDescription:
        'Channel retro television energy, vibrant 80s branding, and impromptu wit to pitch offbeat products, Hawkins lab technology, or bizarre inventions.',
      rules: [
        'Product/scenario assigned on the spot with preparation time.',
        'Performances must remain strictly within ethical and professional standards.',
        'Judged on spontaneity, humor, stage presence, marketing flair, and 80s retro theme fidelity.'
      ],
      coordinators: [
        { name: 'Divya', phone: '+918220136332', telUri: 'tel:+918220136332' },
        { name: 'Emema', phone: '+918870540464', telUri: 'tel:+918870540464' }
      ],
      registrationUrl: '#register-pass',
    },
    {
      id: 'dungeons-and-data',
      caseCode: 'TREASURE HUNT',
      title: 'DUNGEONS & DATA',
      codename: 'Campus Mystery Hunt',
      category: 'NON-TECHNICAL',
      artifactType: 'D20',
      timing: '01:45 PM – 03:45 PM',
      venue: 'Campus Open Playfield',
      teamSize: '3 – 4 Operatives',
      prizePool: 'Winner & Runner-Up Shields + Certificates of Appreciation',
      shortDesc:
        'Scoops Troop Russian codehunt and physical clues across Bishop Heber campus.',
      fullDescription:
        'Decode cryptic ciphers, intercept hidden walkie-talkie transmissions, and solve data puzzles planted across Bishop Heber College before the gateway closes.',
      rules: [
        'Team members must move together as an investigative unit at all checkpoints.',
        'Interfering with markers or sabotaging other teams results in immediate disqualification.',
        'First team to assemble the complete puzzle key and reach the final station wins.'
      ],
      coordinators: [
        { name: 'Jerlin', phone: '+918637691324', telUri: 'tel:+918637691324' },
        { name: 'TBD Coordinator', phone: '+910000000000', telUri: 'tel:+910000000000' }
      ],
      registrationUrl: '#register-pass',
    },
   
  ] as SymposiumEvent[],

  timeline: [
    {
      id: 'mile-01',
      time: '08:30 AM - 09:30 AM',
      code: 'SECURITY CLEARANCE',
      title: 'HAWKINS SECURITY CLEARANCE & REGISTRATION VERIFICATION',
      location: 'Multipurpose Auditorium Foyer',
      description:
        'Issuance of official Hawkins Lab Badges, survival kit, and welcome coffee.',
      progressMarker: 0.1,
    },
    {
      id: 'mile-02',
      time: '09:30 AM - 10:30 AM',
      code: 'DIMENSIONAL RIFT',
      title: 'GRAND INAUGURATION: OPENING THE DIMENSIONAL RIFT',
      location: 'Multipurpose Auditorium',
      description:
        'Lighting the 80s Neon Lamp, Presidential Address, Keynote on Frontier AI & Data Science.',
      progressMarker: 0.25,
    },
    {
      id: 'mile-03',
      time: '10:30 AM - 01:00 PM',
      code: 'MORNING COMBAT',
      title: 'TECHNICAL ARENAS & INVESTIGATIONS GO LIVE',
      location: 'PG Block Labs,Admin Block,CS Block,OA Lab',
      description:
        'Parallel kickoff of The Cerebro Code, Hawkins Lab Dossier, Promptecna, and The Hellfire Query.',
      progressMarker: 0.45,
    },
    {
      id: 'mile-04',
      time: '10:45 AM - 04:30 PM',
      code: 'FLAGSHIP GAUNTLET',
      title: "VECNA'S PARADOX (THE GRAND BUILDATHON)",
      location: 'Old Auditorium Lab',
      description:
        '4-hour non-stop data science ideathon with real-world datasets, predictive modeling, and machine learning challenges.',
      progressMarker: 0.6,
    },
    {
      id: 'mile-05',
      time: '01:00 PM - 01:45 PM',
      code: 'SURFER BOY FEAST',
      title: 'SURFER BOY FEAST (LUNCH BREAK)',
      location: 'Dining Hall & Quadrangle',
      description:
        'Delicious hot lunch and refreshments provided for all registered participants.',
      progressMarker: 0.72,
    },
    {
      id: 'mile-06',
      time: '01:45 PM - 04:00 PM',
      code: 'AFTERNOON CONVERGENCE',
      title: 'TACTICAL, AUCTION & CREATIVE ARENAS',
      location: 'Auditorium, Playfield & PG Block',
      description:
        'Simultaneous kickoff of Surfer Boy Pitch, Dungeons & Data Hunt, The Hellfire Boardroom, and The Palace Arcade Draft.',
      progressMarker: 0.88,
    },
    {
      id: 'mile-07',
      time: '04:45 PM - 05:45 PM',
      code: 'CLOSING THE GATE',
      title: 'VALEDICTORY CEREMONY & ACCOLADE DISTRIBUTION',
      location: 'Multipurpose Auditorium',
      description:
        'Presentation of Winner & Runner-Up Shields, Certificates of Appreciation, Certificates of Participation for all attendees, and closing remarks.',
      progressMarker: 1.0,
    },
  ] as TimelineCheckpoint[],

  contacts: {
    facultyConveners: [
      {
        name: 'Dr. R. Jemima Priyadarsini',
        role: 'Head & Associate Professor',
        dept: 'PG Department of Data Science',
        partyRole: 'Chief Director, Hawkins Division',
        avatar: 'Hopper',
        email: 'analytixfest2k2x@gmail.com',
        mailtoUri: 'mailto:analytixfest2k2x@gmail.com?subject=Inquiry%20for%20Dr.%20R.%20Jemima%20Priyadarsini%20-%20AnalytixFest%202K27',
      },
      {
        name: 'Dr. A. Selin Vironicka',
        role: 'Association Incharge & Assistant Professor',
        dept: 'PG Department of Data Science',
        partyRole: 'Dr. Owens / Science Directorate',
        avatar: 'Brenner',
        email: 'analytixfest2k2x@gmail.com',
        mailtoUri: 'mailto:analytixfest2k2x@gmail.com?subject=Inquiry%20for%20Dr.%20A.%20Selin%20Vironicka%20-%20AnalytixFest%202K27',
      },
      {
        name: 'Dr. C. Linda Hepsibha',
        role: 'Organizing Secretary',
        dept: 'PG Department of Data Science',
        partyRole: 'Murray Bauman / Signal Ops',
        avatar: 'Murray',
        email: 'analytixfest2k2x@gmail.com',
        mailtoUri: 'mailto:analytixfest2k2x@gmail.com?subject=Inquiry%20for%20Dr.%20C.%20Linda%20Hepsibha%20-%20AnalytixFest%202K27',
      },
    ] as FacultyConvener[],

    studentSecretaries: [
      {
        name: 'Thirumalai Rajan S',
        role: 'President',
        partyRole: 'Symposium Core Head (Eddie Munson)',
        phone: '+919363278829',
        telUri: 'tel:+919363278829',
        email: 'analytixfest2k2x@gmail.com',
        mailtoUri: 'mailto:analytixfest2k2x@gmail.com?subject=Attn:%20Thirumalai%20Rajan%20S%20(President)%20-%20AnalytixFest%202K27',
        avatar: 'Eddie',
      },
      {
        name: 'Balaji G',
        role: 'Secretary',
        partyRole: 'Symposium Core Team (Eleven 011)',
        phone: '+916383136133',
        telUri: 'tel:+916383136133',
        email: 'analytixfest2k2x@gmail.com',
        mailtoUri: 'mailto:analytixfest2k2x@gmail.com?subject=Attn:%20Balaji%20G%20(Secretary)%20-%20AnalytixFest%202K27',
        avatar: 'Eleven',
      },
   {
    name: 'Rithika M',
    role: 'EC',
    partyRole: 'Nancy',
    phone: '+919345541536',
    telUri: 'tel:+919345541536',
    email: 'analytixfest2k2x@gmail.com',
    mailtoUri: 'mailto:analytixfest2k2x@gmail.com?subject=Attn:%20Rithika%20M%20(Event%20Coordinator)%20-%20AnalytixFest%202K27',
    avatar: 'Nancy',
  },
  {
    name: 'Rajavignesh P',
    role: 'EC',
    partyRole: 'Jonathan',
    phone: '+919092703577',
    telUri: 'tel:+919092703577',
    email: 'analytixfest2k2x@gmail.com',
    mailtoUri: 'mailto:analytixfest2k2x@gmail.com?subject=Attn:%20Rajavignesh%20P%20(Event%20Coordinator)%20-%20AnalytixFest%202K27',
    avatar: 'Jonathan',
  },
    {
        name: 'Kevin Lazarus B',
        role: 'Technical Head',
        partyRole: 'Technical Core and Head (Sadie Sink)',
        phone: '+919043558840',
        telUri: 'tel:+919043558840',
        email: 'analytixfest2k2x@gmail.com',
        mailtoUri: 'mailto:analytixfest2k2x@gmail.com?subject=Attn:%20Kevin%20Lazarus%20B%20(Technical%20Head)%20-%20AnalytixFest%202K27',
        avatar: 'Sadie Sink',
      },
      {
        name: 'Abisheik Ruban C',
        role: 'Discipline Committee',
        partyRole: 'Discpline Committeee (Mike Wheeler)',
        phone: '+919994840041',
        telUri: 'tel:+919994840041',
        email: 'analytixfest2k2x@gmail.com',
        mailtoUri: 'mailto:analytixfest2k2x@gmail.com?subject=Attn:%20Abisheik%20Ruban%20C%20(Hospitality%20Head)%20-%20AnalytixFest%202K27',
        avatar: 'Mike',
      },
    ] as StudentSecretary[],

    socials: [
      { label: 'INSTAGRAM: @heber_datascience', href: 'https://instagram.com/heber_datascience' },
      { label: 'EMAIL: ANALYTIXFEST2K@GMAIL.COM', href: 'mailto:analytixfest2k@gmail.com?subject=Inquiry%20regarding%20AnalytixFest%202K27' },
      { label: 'QUERY C1: +919043558840', href: 'tel:+919043558840' },
      { label: 'QUERY C2: +917010754100', href: 'tel:+917010754100' },
      { label: 'BISHOP HEBER COLLEGE', href: 'https://bhc.edu.in' },
    ] as SocialLink[],

    patrons: [
      { name: 'Dr. J. Princy Merlin', designation: 'Principal, Bishop Heber College' },
    ] as Patron[],

    helpline: [
      { label: '+919043558840', telUri: 'tel:+919043558840' },
      { label: '+917010754100', telUri: 'tel:+917010754100' },
    ],

    email: 'analytixfest2k2x@gmail.com',
    emailMailtoUri: 'mailto:analytixfest2k2x@gmail.com?subject=General%20Inquiry%20-%20AnalytixFest%202K27',
  },
};

export function validateEventSelection(
  selectedEventIds: string[]
): string | null {
  if (selectedEventIds.length === 0) {
    return 'Please select at least one event.';
  }

  const selectedEvents = SYMPOSIUM_CONFIG.events.filter(event =>
    selectedEventIds.includes(event.id)
  );

  if (selectedEvents.length !== selectedEventIds.length) {
    return 'Invalid event selection.';
  }

  const flagship = selectedEvents.filter(
    event => event.id === 'vecnas-paradox'
  );

  if (flagship.length > 0) {
    return selectedEvents.length === 1
      ? null
      : 'Flagship event must be selected alone.';
  }

  const technicalCount = selectedEvents.filter(
    event => event.category === 'TECHNICAL'
  ).length;

  const nonTechnicalCount = selectedEvents.filter(
    event => event.category === 'NON-TECHNICAL'
  ).length;

  if (technicalCount > 1 || nonTechnicalCount > 1) {
    return 'Select a maximum of one Technical and one Non-Technical event.';
  }

  return null;
}
