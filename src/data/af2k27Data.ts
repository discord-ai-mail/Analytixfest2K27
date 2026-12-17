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
  secondaryRole: string;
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
  subtitle: 'STATE LEVEL INTER-COLLEGIATE SYMPOSIUM',
  tagline: 'WHEN DATA MEETS THE UPSIDE DOWN',
 heroSubtext:
    `Welcome to AnalytixFest 2K27\nPG Department of Data Science\nBishop Heber College, Tiruchirappalli.\nWhere data meets the Upside Down.`,
  dates: '19 January 2027 ',
  time: '08:30 AM IST ONWARDS',
  venueName: 'MULTI-PURPOSE AUDITORIUM',
  deptName: 'PG DEPARTMENT OF DATA SCIENCE',
  collegeName: 'BISHOP HEBER COLLEGE (AUTONOMOUS)',
  accreditation:
    "Nationally Reaccredited by NAAC at A++ Grade with a CGPA of 3.69 out of 4 | Ranked 46th at National Level by Ministry of Education, Government of India through India Rankings NIRF 2025 | DST-FIST Level A Category 2024",
  address: 'Puthur, Tiruchirappalli - 620017, Tamil Nadu, India',
  registrationFee: '₹250 per participant (Includes Hawkins Lab ID Pass, Lunch & Refreshments)',
  registrationPortalUrl: '#register-pass',
  manifesto: {
    headline: 'WHERE DATA MEETS THE UPSIDE DOWN.',
    paragraphs: [
      'Welcome to AnalytixFest 2K27, hosted by the PG Department of Data Science at Bishop Heber College (Autonomous), Tiruchirappalli. A dimensional breach has opened between cutting-edge computational intelligence and the mysteries of 1986 Hawkins.',
      'From algorithmic debugging and data visuals to prompt engineering, ad-zap pitches, and tactical auctions, this state-level inter-college symposium invites operatives from across the country to decode data, confront anomalies, and escape the Upside Down.'
    ],
    stats: [
      { label: 'CLASSIFIED EVENTS', value: '9 EVENTS' },
      { label: 'EXPECTED OPERATIVES', value: '200+' },
      { label: 'DIMENSIONAL TRACKS', value: '02 TRACKS' },
    ],
  },

  generalGuidelines: [
    'Contingent Limit: A maximum of 26 participants per department is permitted from each participating college.',
     'Registration Process: Both solo and team registrations are accepted (subject to individual event team size limits).', 
     'On-spot registration opens at 8:30 AM and closes strictly at 9:15 AM at the Multipurpose Auditorium.',
     'Choose up to one regular Technical and one regular Non-Technical event. Vecnas Paradox and Arcade Draft can each be added to that selection.', 
     ' Mandatory Verification Documents: All participants must carry a valid College ID Card along with a Bonafide Certificate (mandatory).',
     ' Online-registered participants must additionally produce their Hawkins ID Pass as proof of registration receipt.',
     ' Dress Code: Boys: Formal attire must be strictly maintained. Girls: Chudithar or Top with Shawl must be worn.',
     ' Event-Specific Exception: Participants of Surfer Boy Pitch (Adzap) and Hellfire Boardroom (Corporate Walk) may dress according to their respective event criteria.',
     'Hospitality: Refreshments and lunch will be provided to all registered participants.',
     ' Campus Discipline & Access: Only registered participants and accompanying faculty members from the respective colleges will be entertained inside the event premises. Outsiders or unauthorized visitors are strictly prohibited to prevent unnecessary commotion.',
     ' Finality: Any form of malpractice, violation of rules, or campus indiscipline will result in immediate disqualification. The decision of the judges and event heads shall be final and binding'
  ],
  tracks: [
    {
      id: 'track-01',
      code: 'SECTOR 01  HAWKINS LAB',
      name: 'TECHNICAL & PREDICTIVE ANALYTICS',
      artifact: 'CRT TERMINAL',
      description:
        'Buildathon , Bug extermination,  forensic investigations, prompt-driven UI design, and academic research defense.',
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
      caseCode: 'BUILDATHON',
      title: "VECNA'S PARADOX",
      codename: 'Innovative & Implement',
      category: 'FLAGSHIP',
      artifactType: 'CLOCK',
      timing: '10:30 AM – 3:45 PM',
      venue: 'Old Auditorium Lab',
      teamSize: '3 – 4 Operatives',
      prizePool: 'Winner & Runner-Up Shields + Certificates of Appreciation',
      shortDesc:
        '4-hour non-stop data buildathon with real-world problems, AI challenges.',
      fullDescription:
        ' A cross-domain open-source repository Buildathon where teams select a publicly accessible open-source repository, identify a specific limitation or extension opportunity, and build a working buildathon within a timed sprint.',
      rules: [
        'Teams must bring their own laptops with environments pre-configured and use repositories with a valid open-source licence, avoid reliance on paid APIs or unavailable hardware, and be able to explain and defend all submitted work. Detailed submission templates and instructions will be provided by the event heads on the spot.',
        'Round 1 – Research Exploration & Engineering Sprint: Teams explore and declare their chosen open-source repository, target component, and proposed adaptation before executing a 100-minute engineering sprint to build and validate their modified prototype or component.',
        'Round 2 – Artefact Submission & Technical Pitch: Shortlisted/participating teams submit their adapted project folder along with a completion report (disclosing any AI tools or external resources used) and deliver a live demonstration and technical defence before the panel.'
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
        'Round 1 – Abstract Screening: Teams must submit a concise abstract (250–300 words in PDF format) outlining their original research, applied project, or structured technical review for initial shortlisting',
        'Round 2 – Final Presentation & Q&A: Shortlisted teams present their work via a slide deck (.pptx, 10–12 slides recommended) within a strict time limit of 10 minutes, followed by a 3-minute Q&A session.',
        'Teams must email their final slides in advance (TeamName_Topic.pptx), carry a physical USB backup, report 30 minutes prior to the session, and avoid reading verbatim from notes or slides. Live internet access should not be relied upon during the presentation.',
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
  'Spot syntax, logic, and runtime bugs across DSA, Java, and Python to rescue Hawkins Lab scripts.',
      fullDescription:
        'Locate critical syntax bugs, logic errors, and memory leaks planted inside Hawkins Lab communication scripts before the signal collapses into the Upside Down. Winners and Runners-Up receive shields and Certificates of Appreciation.',
      rules: [
        'Data Structures & Algorithms (DSA), Java, and Python.',
        'Round 1 – Technical MCQ Prelims: A 20-minute screening test consisting of 30 multiple-choice questions covering DSA, Java, and Python (1 mark each, no negative marking). Top-performing teams qualify for Round 2.',
        'Round 2 – Practical Debugging Challenge: Qualified teams will be given 7 programming problems containing intentional syntax, logical, runtime, or output errors to identify, fix, and execute within 40 minutes.',
        'Mobile phones, internet access, AI tools, and external assistance are strictly prohibited throughout both rounds. In case of a tie, the team submitting in the shortest time will be ranked higher'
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
      codename: 'DATA VISUALIZATION',
      category: 'TECHNICAL',
      artifactType: 'COMPASS',
      timing: '10:30 AM – 01:00 PM',
      venue: 'CS Lab 3, PG Block',
      teamSize: '1 – 2 Operatives',
      prizePool: 'Winner & Runner-Up Shields + Certificates of Appreciation',
      shortDesc:
        'Solve the Hawkins police murder mystery using data visuals.',
      fullDescription:
  'Step into the Hawkins Police investigation and crack a murder mystery through data intelligence. After proving your fundamentals in Python, data preprocessing, and visual interpretation in Round 1, you will tackle a messy, unsealed crime scene dataset in Round 2. Clean the raw data, uncover hidden clues, and build an interactive Power BI or Excel dashboard to eliminate suspects and present your final verdict.',
      rules: [
        'Participants must bring their own laptops (mandatory). Only Power BI and Microsoft Excel are permitted for dashboard creation.',
        'Round 1 – Knowledge Assessment (Quiz): A 20-minute screening quiz covering Python basics, data cleaning, preprocessing, data visualisation, and data interpretation. Top-scoring teams advance to Round 2.',
        'Round 2 – Data Intelligence Challenge: Qualified teams will receive a raw dataset containing missing values and errors. Teams have 1 hour to clean, preprocess, and build an interactive dashboard, followed by a 3-minute presentation and Q&A.',
        'All dashboards must reflect original work; plagiarism or copying from online sources or other teams will result in immediate disqualification.'
         ],
      coordinators: [
        { name: 'Thirupugazh', phone: '+918870664958', telUri: 'tel:+918870664958' },
        { name: 'Yogalakshmi', phone: '+916374873809', telUri: 'tel:+916374873809' }
      ],
      registrationUrl: '#register-pass',
    },
  {
    "id": "web-of-vecna",
    "caseCode": "PROMPT ENGINEERING",
    "title": "Promptecna",
    "codename": "AI Visual Prompting",
    "category": "TECHNICAL",
    "artifactType": "WALKIE",
    "timing": "10:30 AM – 01:00 PM",
    "venue": "CS Lab 3, PG Block",
    "teamSize": "1 – 2 Operatives",
    "prizePool": "Winner & Runner-Up Shields + Certificates of Appreciation",
    "shortDesc": "Step into the Upside Down of generative AI—an image recreation challenge where participants decode a hidden reference image and craft original prompts to reconstruct it as accurately as possible.",
    "fullDescription": "Prompts and images must be created entirely during the event; pre-made or previouslygenerated images are strictly prohibited. Copying prompts from others, taking outside assistance, or using unauthorised tools will lead to immediate disqualification.",
    "rules": [
      "Round 1 – Signal Decoding & Prompt Crafting: 30 – 40 minutes to analyse the reference image, engineer original prompts, and generate the closest match using approved AI tools (DALL·E, ChatGPT, Stable Diffusion, or organiser-approved tools).",
      "Round 2 – Portal Submission & Verification: Submit both the final generated image and the exact prompt used before the deadline.",
      "Submissions are evaluated on visual aesthetic, responsiveness, prompt ingenuity, and usability.",
      "Pre-made templates from commercial site builders are strictly barred, and general symposium conduct and dress code rules apply."
    ],
    "coordinators": [
      { "name": "Dharani", "phone": "+919361782421", "telUri": "tel:+919361782421" },
      { "name": "Pricilla", "phone": "+919361614050", "telUri": "tel:+919361614050" }
    ],
    "registrationUrl": "#register-pass"
  },
  {
    "id": "palace-arcade-draft",
    "caseCode": "FRANCHISE AUCTION",
    "title": "ARCADE DRAFT",
    "codename": "Tactical Draft Auction",
    "category": "NON-TECHNICAL",
    "artifactType": "D20",
    "timing": "10:30 AM – 03:45 PM",
    "venue": "Multipurpose Auditorium",
    "teamSize": "2 Operatives",
    "prizePool": "Winner & Runner-Up Shields + Certificates of Appreciation",
    "shortDesc": "Ace the IPL trivia prelims and manage a ₹100 Crore virtual purse to build a 12-player squad.",
    "fullDescription": "Compete in a two-round IPL auction challenge starting with a 25-minute IPL history and statistics quiz (2008–2026). The top 8 teams advance to a live auction with a hidden IPL franchise identity and a ₹100 Crore virtual purse to assemble a mandatory 12-player squad under strict role and overseas limits.",
    "rules": [
      "Round 1 (Prelims): 25-minute quiz with 20 MCQs on IPL history and statistics (2008–2026); +1 mark for correct answers, -1 for wrong or unattempted. Top 8 teams qualify (ties broken by shortest submission time).",
      "Round 2 (Finals): Qualified teams draw a hidden IPL franchise and get a ₹100 Crore virtual purse to build a mandatory 12-player squad (4 Batsmen, 4 Bowlers, 2 All-rounders, 1 Wicketkeeper, and 1 Impact Player, including exactly 4 overseas players).",
      "Mobile phones and external help are prohibited; once 'SOLD' is announced, bids cannot be withdrawn. Exceeding ₹100 Crore or failing squad composition rules leads to disqualification."
    ],
    "coordinators": [
      { "name": "Bhuvaneshwaran", "phone": "+916374239010", "telUri": "tel:+916374239010" },
      { "name": "Vijay", "phone": "+91 6382243451", "telUri": "tel:+916382243451" }
    ],
    "registrationUrl": "#register-pass"
  },
  {
    "id": "hellfire-boardroom",
    "caseCode": "CORPORATE WALK",
    "title": "HELLFIRE BOARDROOM",
    "codename": "Corporate Poise & Executive Walk",
    "category": "NON-TECHNICAL",
    "artifactType": "CLOCK",
    "timing": "01:45 PM – 04:00 PM",
    "venue": "Classroom 304, 3rd Floor, Admin Block",
    "teamSize": "1 – 4 Operatives",
    "prizePool": "Winner & Runner-Up Shields + Certificates of Appreciation",
    "shortDesc": "Command the stage in a corporate style walk and freeze-frame scenario challenge.",
    "fullDescription": "Showcase executive presence across two rounds: a corporate style walk focused on poise, confidence, and group synchronization, followed by Walk, Freeze & Perform, where participants act out a spontaneous corporate scenario through gestures and expressions and freeze when the music stops.",
    "rules": [
      "Open to individuals or groups up to 4 members; mixed-gender teams are not allowed.",
      "Participants may wear formal or business-casual corporate attire suited to the event criteria.",
      "Round 1 features a corporate style walk testing poise, confidence, and team synchronization; Round 2 features Walk, Freeze & Perform based on an on-the-spot corporate scenario.",
      "Stage decorum and professionalism must be maintained at all times, following cues briefed by the event heads."
    ],
    "coordinators": [
      { "name": "Afreen", "phone": "+918220377660", "telUri": "tel:+918220377660" },
      { "name": "Thanusiya", "phone": "+918667319551", "telUri": "tel:+918667319551" }
    ],
    "registrationUrl": "#register-pass"
  },
  {
    "id": "surfer-boy-pitch",
    "caseCode": "AD-ZAP",
    "title": "SURFER BOY PITCH",
    "codename": "Dutchie 80s Commercial Ad-Zap",
    "category": "NON-TECHNICAL",
    "artifactType": "CASSETTE",
    "timing": "01:45 PM – 04:00 PM",
    "venue": "Multipurpose Auditorium",
    "teamSize": "5-6 Operatives",
    "prizePool": "Winner & Runner-Up Shields + Certificates of Appreciation",
    "shortDesc": "Deliver a Hawkins-style viral ad campaign with quick thinking and stage flair.",
    "fullDescription": "Step up in teams of 5–6 for a lively 80s-inspired Ad-Zap challenge. Detailed round structure, preparation time, and performance guidelines will be updated shortly and announced by the event heads.",
    "rules": [
      "Round 1 – Hawkins Screening (Prelims): Triggered if more than 5 teams participate (otherwise, direct entry to finals). Any one team member writes an Adzap script on the given title in 5 minutes; the top 5 teams advance.",
      "Round 2 – Live Surfer Boy Broadcast (Finals): Performance slot and title allotted via Draw of Lots, with 5 minutes for preparation and 5 minutes for stage performance.",
      "Disqualification Clause: Teams failing to report or perform within the allotted time will be disqualified.",
      "Participants may dress according to their event concept and performance criteria.",
      "Performances must stay within ethical, professional, and symposium decorum standards."
    ],
    "coordinators": [
      { "name": "Divya", "phone": "+918220136332", "telUri": "tel:+918220136332" },
      { "name": "Emema", "phone": "+918870540464", "telUri": "tel:+918870540464" }
    ],
    "registrationUrl": "#register-pass"
  },
  {
    "id": "dungeons-and-data",
    "caseCode": "TREASURE HUNT",
    "title": "DUNGEONS & DATA",
    "codename": "Campus Mystery Hunt",
    "category": "NON-TECHNICAL",
    "artifactType": "D20",
    "timing": "01:45 PM – 04:00 PM",
    "venue": "Campus Open Playfield",
    "teamSize": "3 – 4 Operatives",
    "prizePool": "Winner & Runner-Up Shields + Certificates of Appreciation",
    "shortDesc": "Clear the GK and aptitude prelims, then race through sequential campus clues to find the final treasure.",
    "fullDescription": "Teams of 3–4 first take an Aptitude & GK preliminary screening round. Top-scoring teams advance to the Campus Clue Hunt, decoding clues in strict sequential order and completing checkpoint tasks within the time limit to reach the final treasure.",
    "rules": [
      "Round 1 tests General Knowledge and General Aptitude; top-scoring teams qualify for Round 2.",
      "Round 2 requires teams to decode clues in strict sequential order and complete checkpoint tasks within the stipulated time limit.",
      "Mobile phones and electronic gadgets are strictly prohibited unless explicitly permitted by coordinators for a specific clue.",
      "Taking help from outsiders, tampering with clues, or violating campus safety rules results in immediate disqualification."
    ],
    "coordinators": [
      { "name": "Jerlin", "phone": "+918637691324", "telUri": "tel:+918637691324" },
      { "name": "TBD Coordinator", "phone": "+910000000000", "telUri": "tel:+910000000000" }
    ],
    "registrationUrl": "#register-pass"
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
        'Issuance of official Hawkins Lab Badges, survival kit',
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
        'Parallel kickoff of The Arcade Draft, Cerebro Code, Hawkins Lab Dossier, Promptecna, and The Hellfire Query.',
      progressMarker: 0.45,
    },
    {
      id: 'mile-04',
      time: '10:45 AM - 04:00 PM',
      code: 'FLAGSHIP GAUNTLET',
      title: "VECNA'S PARADOX (THE GRAND BUILDATHON)",
      location: 'Old Auditorium Lab',
      description:
        '4-hour non-stop data science Buildathon with real-world problems and AI challenges.',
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
      title: 'Mystery Hunt, Corporate Walk & Adzap',
      location: 'Auditorium, Playfield & PG Block',
      description:
        'Simultaneous kickoff of Surfer Boy Pitch, Dungeons & Data Hunt, The Hellfire Boardroom',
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
        role: 'Head',
        secondaryRole: 'Associate Professor',
        dept: 'PG Department of Data Science',
        partyRole: 'Chief Director, Hawkins Division',
        avatar: 'Hopper',
        email: 'analytixfest2k2x@gmail.com',
        mailtoUri: 'mailto:analytixfest2k2x@gmail.com?subject=Inquiry%20for%20Dr.%20R.%20Jemima%20Priyadarsini%20-%20AnalytixFest%202K27',
      },
      {
        name: 'Dr. A. Selin Vironicka',
        role: 'Association Incharge',
        secondaryRole: 'Assistant Professor',
        dept: 'PG Department of Data Science',
        partyRole: 'Dr. Owens / Science Directorate',
        avatar: 'Brenner',
        email: 'analytixfest2k2x@gmail.com',
        mailtoUri: 'mailto:analytixfest2k2x@gmail.com?subject=Inquiry%20for%20Dr.%20A.%20Selin%20Vironicka%20-%20AnalytixFest%202K27',
      },
      {
        name: 'Dr. C. Linda Hepsibha',
        role: 'Staff Coordinator',
        secondaryRole: 'Assistant Professor',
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
    role: 'Event Coordinator',
    partyRole: 'Nancy',
    phone: '+919345541536',
    telUri: 'tel:+919345541536',
    email: 'analytixfest2k2x@gmail.com',
    mailtoUri: 'mailto:analytixfest2k2x@gmail.com?subject=Attn:%20Rithika%20M%20(Event%20Coordinator)%20-%20AnalytixFest%202K27',
    avatar: 'Nancy',
  },
  {
    name: 'Rajavignesh P',
    role: 'Event Coordinator',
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
      { label: '@heber_datascience', href: 'https://instagram.com/heber_datascience' },
      { label: 'analytixfest2k@gmail.com', href: 'mailto:analytixfest2k@gmail.com?subject=Inquiry%20regarding%20AnalytixFest%202K27' },
      { label: '+919043558840', href: 'tel:+919043558840' },
      { label: '+917010754100', href: 'tel:+917010754100' },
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

  const regular = selectedEvents.filter(event =>
    event.id !== 'vecnas-paradox' && event.id !== 'palace-arcade-draft'
  );
  if (['TECHNICAL', 'NON-TECHNICAL'].some(category =>
    regular.filter(event => event.category === category).length > 1
  )) return 'Choose up to one regular Technical and one regular Non-Technical event.';

  return null;
}
