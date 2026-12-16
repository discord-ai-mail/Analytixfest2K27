export interface DegreeOption {
  degree: string;
  specializations: string[];
}

export interface CollegeOption {
  name: string;
  type: string;
  approvals: string[];
  affiliation: string;
  degrees: DegreeOption[];
}

export interface TrichyCollegesDataset {
  city: string;
  state: string;
  excluded_institutions: string[];
  colleges: CollegeOption[];
}

export const TRICHY_COLLEGES_DATA: TrichyCollegesDataset = 
{
  "city": "Tiruchirappalli (Trichy)",
  "state": "Tamil Nadu",
  "excluded_institutions": [
    "Bishop Heber College"
  ],
  "colleges": [
    {
      "name": "National Institute of Technology, Tiruchirappalli (NIT Trichy)",
      "type": "Public / Institute of National Importance",
      "approvals": ["UGC", "AICTE", "MoE"],
      "affiliation": "Autonomous (Deemed University Status)",
      "degrees": [
        {
          "degree": "B.Tech",
          "specializations": [
            "Computer Science and Engineering",
            "Electronics and Communication Engineering",
            "Electrical and Electronics Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Chemical Engineering",
            "Instrumentation and Control Engineering",
            "Metallurgical and Materials Engineering",
            "Production Engineering"
          ]
        },
        {
          "degree": "B.Arch",
          "specializations": ["Architecture"]
        },
        {
          "degree": "B.Sc. B.Ed. (Integrated)",
          "specializations": ["Science and Education"]
        },
        {
          "degree": "M.Tech",
          "specializations": [
            "Computer Science and Engineering",
            "Data Analytics",
            "VLSI System",
            "Communication Systems",
            "Power Systems",
            "Power Electronics",
            "Structural Engineering",
            "Transportation Engineering and Management",
            "Environmental Engineering",
            "Geotechnical Engineering",
            "Construction Technology and Management",
            "Water Resources Engineering and Management",
            "Thermal Power Engineering",
            "Manufacturing Technology",
            "Industrial Engineering and Management",
            "Chemical Engineering",
            "Process Control and Instrumentation",
            "Industrial Automation",
            "Energy Engineering",
            "Non-Destructive Testing",
            "Materials Science and Engineering",
            "Welding Engineering",
            "Engineering Design"
          ]
        },
        {
          "degree": "M.Arch",
          "specializations": ["Energy Efficient and Sustainable Architecture"]
        },
        {
          "degree": "M.Plan",
          "specializations": ["Urban and Regional Planning"]
        },
        {
          "degree": "MBA",
          "specializations": [
            "Finance",
            "Marketing",
            "Operations Management",
            "Human Resource Management",
            "Business Analytics and IT Consulting"
          ]
        },
        {
          "degree": "MCA",
          "specializations": ["Computer Applications"]
        },
        {
          "degree": "M.Sc",
          "specializations": [
            "Physics",
            "Chemistry",
            "Mathematics",
            "Computer Science"
          ]
        },
        {
          "degree": "M.A.",
          "specializations": ["English (Language and Literature)"]
        },
        {
          "degree": "M.S. (By Research) / Ph.D.",
          "specializations": ["All Engineering, Science, Architecture, Management, and Humanities Disciplines"]
        }
      ]
    },
    {
      "name": "Indian Institute of Information Technology, Tiruchirappalli (IIIT Trichy)",
      "type": "Public-Private Partnership / Institute of National Importance",
      "approvals": ["UGC", "AICTE", "MoE"],
      "affiliation": "Autonomous",
      "degrees": [
        {
          "degree": "B.Tech",
          "specializations": [
            "Computer Science and Engineering",
            "Electronics and Communication Engineering"
          ]
        },
        {
          "degree": "M.Tech",
          "specializations": [
            "Computer Science and Engineering",
            "VLSI Systems"
          ]
        },
        {
          "degree": "Ph.D.",
          "specializations": [
            "Computer Science and Engineering",
            "Electronics and Communication Engineering",
            "Science and Humanities"
          ]
        }
      ]
    },
    {
      "name": "University College of Engineering, BIT Campus (Anna University, Tiruchirappalli)",
      "type": "State Government Constituent College",
      "approvals": ["AICTE", "UGC"],
      "affiliation": "Anna University, Chennai",
      "degrees": [
        {
          "degree": "B.E. / B.Tech",
          "specializations": [
            "Computer Science and Engineering",
            "Computer Science and Engineering (AI & ML)",
            "Information Technology",
            "Electronics and Communication Engineering",
            "Electrical and Electronics Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Automobile Engineering",
            "Biotechnology",
            "Pharmaceutical Technology",
            "Petrochemical Technology"
          ]
        },
        {
          "degree": "M.E. / M.Tech",
          "specializations": [
            "Computer Science and Engineering",
            "Software Engineering",
            "Pervasive Computing Technologies",
            "Power Systems Engineering",
            "Energy Engineering",
            "Environmental Engineering",
            "Thermal Engineering",
            "Biopharmaceutical Technology"
          ]
        },
        {
          "degree": "MBA",
          "specializations": ["General Management"]
        },
        {
          "degree": "MCA",
          "specializations": ["Computer Applications"]
        }
      ]
    },
    {
      "name": "Bharathidasan University (Main & Khajamalai Campuses)",
      "type": "State Public University",
      "approvals": ["UGC", "AICTE"],
      "affiliation": "State University",
      "degrees": [
        {
          "degree": "M.Sc",
          "specializations": [
            "Physics",
            "Chemistry",
            "Mathematics",
            "Computer Science",
            "Data Science",
            "Biotechnology",
            "Microbiology",
            "Biochemistry",
            "Botany",
            "Zoology",
            "Environmental Science",
            "Geology",
            "Marine Science",
            "Statistics",
            "Applied Geology (5-Year Integrated)",
            "Life Sciences (5-Year Integrated)"
          ]
        },
        {
          "degree": "M.A.",
          "specializations": [
            "English",
            "Tamil",
            "Economics",
            "History",
            "Sociology",
            "Political Science",
            "Journalism and Mass Communication"
          ]
        },
        {
          "degree": "MBA",
          "specializations": [
            "Financial Management",
            "Marketing Management",
            "Human Resource Management",
            "Systems Management",
            "Environmental Management"
          ]
        },
        {
          "degree": "MCA",
          "specializations": ["Computer Applications"]
        },
        {
          "degree": "M.Com",
          "specializations": ["Financial Management"]
        },
        {
          "degree": "M.S.W.",
          "specializations": ["Social Work"]
        },
        {
          "degree": "M.Lib.I.Sc.",
          "specializations": ["Library and Information Science"]
        },
        {
          "degree": "M.Ed. / M.P.Ed.",
          "specializations": ["Education", "Physical Education"]
        }
      ]
    },
    {
      "name": "St. Joseph's College (Autonomous), Tiruchirappalli",
      "type": "Government-Aided & Self-Financing (Autonomous)",
      "approvals": ["UGC", "AICTE"],
      "affiliation": "Bharathidasan University",
      "degrees": [
        {
          "degree": "B.Sc",
          "specializations": [
            "Computer Science",
            "Artificial Intelligence & Machine Learning",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Botany",
            "Statistics",
            "Electronics",
            "Biotechnology",
            "Visual Communication",
            "Physical Education"
          ]
        },
        {
          "degree": "B.A.",
          "specializations": ["English", "Tamil", "History", "Economics"]
        },
        {
          "degree": "B.Com",
          "specializations": [
            "General",
            "Honours",
            "Computer Applications",
            "Business Analytics",
            "Strategic Finance"
          ]
        },
        {
          "degree": "BBA",
          "specializations": ["Business Administration"]
        },
        {
          "degree": "BCA",
          "specializations": ["Computer Applications"]
        },
        {
          "degree": "B.Voc",
          "specializations": ["Software Development and System Administration", "Visual Communication Technology"]
        },
        {
          "degree": "M.Sc",
          "specializations": [
            "Computer Science",
            "Artificial Intelligence",
            "Data Science",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Botany",
            "Biochemistry",
            "Biotechnology",
            "Electronics",
            "Counselling Psychology",
            "Visual Communication"
          ]
        },
        {
          "degree": "M.A.",
          "specializations": ["English", "Tamil", "History", "Economics", "Human Resource Management"]
        },
        {
          "degree": "M.Com",
          "specializations": ["Commerce"]
        },
        {
          "degree": "MBA",
          "specializations": ["Business Administration (JIM)"]
        },
        {
          "degree": "MCA",
          "specializations": ["Computer Applications"]
        }
      ]
    },
    {
      "name": "Jamal Mohamed College (Autonomous), Tiruchirappalli",
      "type": "Government-Aided & Self-Financing (Autonomous)",
      "approvals": ["UGC", "AICTE"],
      "affiliation": "Bharathidasan University",
      "degrees": [
        {
          "degree": "B.Sc",
          "specializations": [
            "Computer Science",
            "Artificial Intelligence & Machine Learning",
            "Information Technology with Cyber Security",
            "Data Science",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Botany",
            "Zoology",
            "Biotechnology",
            "Microbiology",
            "Nutrition & Dietetics",
            "Fashion Technology & Costume Designing",
            "Hotel Management & Catering Science",
            "Visual Communication"
          ]
        },
        {
          "degree": "B.A.",
          "specializations": ["English", "Tamil", "Arabic", "Economics", "History"]
        },
        {
          "degree": "B.Com",
          "specializations": [
            "General",
            "Computer Applications",
            "International Finance"
          ]
        },
        {
          "degree": "BBA",
          "specializations": ["Business Administration", "Aviation Management"]
        },
        {
          "degree": "BCA",
          "specializations": ["Computer Applications"]
        },
        {
          "degree": "M.Sc",
          "specializations": [
            "Computer Science",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Botany",
            "Zoology",
            "Biotechnology",
            "Microbiology",
            "Nutrition & Dietetics",
            "Fashion Technology & Costume Designing"
          ]
        },
        {
          "degree": "M.A.",
          "specializations": ["English", "Tamil", "Arabic", "Economics", "History"]
        },
        {
          "degree": "M.Com",
          "specializations": ["Commerce"]
        },
        {
          "degree": "M.S.W.",
          "specializations": ["Social Work"]
        },
        {
          "degree": "MBA",
          "specializations": ["Business Administration"]
        },
        {
          "degree": "MCA",
          "specializations": ["Computer Applications"]
        }
      ]
    },
    {
      "name": "Holy Cross College (Autonomous), Tiruchirappalli",
      "type": "Government-Aided & Self-Financing Women's College (Autonomous)",
      "approvals": ["UGC", "AICTE", "RCI"],
      "affiliation": "Bharathidasan University",
      "degrees": [
        {
          "degree": "B.Sc",
          "specializations": [
            "Computer Science",
            "Artificial Intelligence & Machine Learning",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Botany",
            "Zoology (Biotechnology Specialization)",
            "Biochemistry",
            "Biotechnology",
            "Psychology",
            "Rehabilitation Science",
            "Visual Communication",
            "Fashion and Costume Designing"
          ]
        },
        {
          "degree": "B.A.",
          "specializations": [
            "English",
            "Tamil",
            "History",
            "Economics",
            "Economics with Rural Management"
          ]
        },
        {
          "degree": "B.Com",
          "specializations": [
            "General",
            "Computer Applications",
            "Business Process Outsourcing (BPO)",
            "Commerce with US CMA Edge"
          ]
        },
        {
          "degree": "BBA",
          "specializations": ["Business Administration"]
        },
        {
          "degree": "BCA",
          "specializations": ["Computer Applications"]
        },
        {
          "degree": "B.Voc",
          "specializations": [
            "Software Development",
            "Banking, Financial Services and Insurance (BFSI)"
          ]
        },
        {
          "degree": "B.S.W.",
          "specializations": ["Social Work"]
        },
        {
          "degree": "B.ASLP",
          "specializations": ["Audiology and Speech-Language Pathology"]
        },
        {
          "degree": "M.Sc",
          "specializations": [
            "Computer Science",
            "Data Science",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Zoology",
            "Biochemistry",
            "Biotechnology",
            "Bioinformatics (5-Year Integrated)",
            "Environmental Science",
            "Psychology",
            "Rehabilitation Science",
            "Media and Communications",
            "Fashion Technology & Costume Designing"
          ]
        },
        {
          "degree": "M.A.",
          "specializations": ["English", "Tamil", "History", "Economics"]
        },
        {
          "degree": "M.Com",
          "specializations": ["Commerce"]
        },
        {
          "degree": "M.S.W.",
          "specializations": ["Social Work"]
        },
        {
          "degree": "M.Lib.I.Sc.",
          "specializations": ["Library and Information Science"]
        },
        {
          "degree": "MCA",
          "specializations": ["Computer Applications"]
        }
      ]
    },
    {
      "name": "National College (Autonomous), Tiruchirappalli",
      "type": "Government-Aided & Self-Financing (Autonomous)",
      "approvals": ["UGC"],
      "affiliation": "Bharathidasan University",
      "degrees": [
        {
          "degree": "B.Sc",
          "specializations": [
            "Computer Science",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Botany",
            "Zoology",
            "Geology",
            "Biotechnology",
            "Microbiology"
          ]
        },
        {
          "degree": "B.A.",
          "specializations": ["English", "Tamil", "History", "Economics"]
        },
        {
          "degree": "B.Com",
          "specializations": ["General", "Computer Applications"]
        },
        {
          "degree": "BBA / BMS",
          "specializations": ["Business Administration", "Management Studies"]
        },
        {
          "degree": "BCA",
          "specializations": ["Computer Applications"]
        },
        {
          "degree": "M.Sc",
          "specializations": [
            "Computer Science",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Botany",
            "Zoology",
            "Geology",
            "Biotechnology",
            "Microbiology"
          ]
        },
        {
          "degree": "M.A.",
          "specializations": ["English", "Tamil", "History", "Economics"]
        },
        {
          "degree": "M.Com",
          "specializations": ["Commerce"]
        }
      ]
    },
    {
      "name": "Cauvery College for Women (Autonomous), Tiruchirappalli",
      "type": "Private Women's College (Autonomous)",
      "approvals": ["UGC"],
      "affiliation": "Bharathidasan University",
      "degrees": [
        {
          "degree": "B.Sc",
          "specializations": [
            "Computer Science",
            "Artificial Intelligence & Machine Learning",
            "Information Technology",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Biotechnology",
            "Microbiology",
            "Food Service Management and Dietetics"
          ]
        },
        {
          "degree": "B.A.",
          "specializations": ["English", "Tamil"]
        },
        {
          "degree": "B.Com",
          "specializations": [
            "General",
            "Computer Applications",
            "Business Analytics"
          ]
        },
        {
          "degree": "BBA",
          "specializations": ["Business Administration"]
        },
        {
          "degree": "BCA",
          "specializations": ["Computer Applications"]
        },
        {
          "degree": "B.S.W.",
          "specializations": ["Social Work"]
        },
        {
          "degree": "M.Sc",
          "specializations": [
            "Computer Science",
            "Information Technology",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Microbiology",
            "Food Service Management and Dietetics"
          ]
        },
        {
          "degree": "M.A.",
          "specializations": ["English", "Tamil"]
        },
        {
          "degree": "M.Com",
          "specializations": ["Commerce"]
        },
        {
          "degree": "M.S.W.",
          "specializations": ["Social Work"]
        }
      ]
    },
    {
      "name": "Urumu Dhanalakshmi College, Tiruchirappalli",
      "type": "Government-Aided & Self-Financing",
      "approvals": ["UGC"],
      "affiliation": "Bharathidasan University",
      "degrees": [
        {
          "degree": "B.Sc",
          "specializations": [
            "Mathematics",
            "Physics",
            "Chemistry",
            "Computer Science",
            "Microbiology"
          ]
        },
        {
          "degree": "B.A. / B.Lit.",
          "specializations": ["Economics", "English", "Tamil Literature"]
        },
        {
          "degree": "B.Com",
          "specializations": [
            "General",
            "Bank Management",
            "Computer Applications"
          ]
        },
        {
          "degree": "BBA",
          "specializations": ["Business Administration"]
        },
        {
          "degree": "BCA",
          "specializations": ["Computer Applications"]
        },
        {
          "degree": "B.S.W.",
          "specializations": ["Social Work"]
        }
      ]
    },
    {
      "name": "Saranathan College of Engineering (Autonomous), Tiruchirappalli",
      "type": "Private Self-Financing (Autonomous)",
      "approvals": ["AICTE", "UGC"],
      "affiliation": "Anna University, Chennai",
      "degrees": [
        {
          "degree": "B.E. / B.Tech",
          "specializations": [
            "Computer Science and Engineering",
            "Artificial Intelligence and Data Science",
            "Artificial Intelligence and Machine Learning",
            "Computer Science and Business Systems",
            "Information Technology",
            "Electronics and Communication Engineering",
            "Electrical and Electronics Engineering",
            "Instrumentation and Control Engineering",
            "Mechanical Engineering",
            "Civil Engineering"
          ]
        },
        {
          "degree": "M.E.",
          "specializations": [
            "Computer Science and Engineering",
            "Communication Systems",
            "Power Electronics and Drives",
            "Thermal Engineering"
          ]
        },
        {
          "degree": "MBA",
          "specializations": ["Business Administration"]
        }
      ]
    },
    {
      "name": "K. Ramakrishnan College of Engineering (KRCE - Autonomous), Samayapuram",
      "type": "Private Self-Financing (Autonomous)",
      "approvals": ["AICTE", "UGC"],
      "affiliation": "Anna University, Chennai",
      "degrees": [
        {
          "degree": "B.E. / B.Tech",
          "specializations": [
            "Computer Science and Engineering",
            "Artificial Intelligence and Machine Learning",
            "Artificial Intelligence and Data Science",
            "Computer Science and Business Systems",
            "Information Technology",
            "Electronics and Communication Engineering",
            "Electrical and Electronics Engineering",
            "Mechanical Engineering"
          ]
        },
        {
          "degree": "M.E.",
          "specializations": [
            "Computer Science and Engineering",
            "Communication Systems",
            "Engineering Design",
            "Power Systems Engineering"
          ]
        },
        {
          "degree": "MBA",
          "specializations": ["Business Administration"]
        }
      ]
    },
    {
      "name": "K. Ramakrishnan College of Technology (KRCT - Autonomous), Samayapuram",
      "type": "Private Self-Financing (Autonomous)",
      "approvals": ["AICTE", "UGC"],
      "affiliation": "Anna University, Chennai",
      "degrees": [
        {
          "degree": "B.E. / B.Tech",
          "specializations": [
            "Computer Science and Engineering",
            "Artificial Intelligence and Data Science",
            "Information Technology",
            "Electronics and Communication Engineering",
            "Electrical and Electronics Engineering",
            "Mechanical Engineering",
            "Civil Engineering"
          ]
        },
        {
          "degree": "M.E.",
          "specializations": [
            "Embedded System Technologies",
            "Power Electronics and Drives",
            "Structural Engineering"
          ]
        },
        {
          "degree": "MBA",
          "specializations": ["Business Administration"]
        }
      ]
    },
    {
      "name": "M.I.E.T. Engineering College (Autonomous), Gundur",
      "type": "Private Self-Financing (Autonomous)",
      "approvals": ["AICTE", "UGC"],
      "affiliation": "Anna University, Chennai",
      "degrees": [
        {
          "degree": "B.E. / B.Tech",
          "specializations": [
            "Computer Science and Engineering",
            "Artificial Intelligence and Data Science",
            "Information Technology",
            "Electronics and Communication Engineering",
            "Electrical and Electronics Engineering",
            "Biomedical Engineering",
            "Mechanical Engineering",
            "Civil Engineering"
          ]
        },
        {
          "degree": "M.E.",
          "specializations": [
            "Computer Science and Engineering",
            "VLSI Design",
            "Power Electronics and Drives",
            "Manufacturing Engineering",
            "Structural Engineering"
          ]
        },
        {
          "degree": "MBA",
          "specializations": ["Business Administration"]
        }
      ]
    },
    {
      "name": "CARE College of Engineering (Autonomous), Tiruchirappalli",
      "type": "Private Self-Financing (Autonomous)",
      "approvals": ["AICTE", "UGC"],
      "affiliation": "Anna University, Chennai",
      "degrees": [
        {
          "degree": "B.E. / B.Tech",
          "specializations": [
            "Computer Science and Engineering",
            "Artificial Intelligence and Data Science",
            "Electronics and Communication Engineering",
            "Mechanical Engineering",
            "Civil Engineering"
          ]
        },
        {
          "degree": "MBA",
          "specializations": ["Business Administration"]
        }
      ]
    },
    {
      "name": "SRM TRP Engineering College, Irungalur",
      "type": "Private Self-Financing",
      "approvals": ["AICTE"],
      "affiliation": "Anna University, Chennai",
      "degrees": [
        {
          "degree": "B.E. / B.Tech",
          "specializations": [
            "Computer Science and Engineering",
            "Artificial Intelligence and Data Science",
            "Electronics and Communication Engineering",
            "Electrical and Electronics Engineering",
            "Mechanical Engineering",
            "Civil Engineering"
          ]
        },
        {
          "degree": "M.E.",
          "specializations": [
            "Thermal Engineering",
            "VLSI Design"
          ]
        }
      ]
    },
    {
      "name": "Kongunadu College of Engineering and Technology (Autonomous), Thottiam",
      "type": "Private Self-Financing (Autonomous)",
      "approvals": ["AICTE", "UGC"],
      "affiliation": "Anna University, Chennai",
      "degrees": [
        {
          "degree": "B.E. / B.Tech",
          "specializations": [
            "Computer Science and Engineering",
            "Artificial Intelligence and Data Science",
            "Information Technology",
            "Electronics and Communication Engineering",
            "Electrical and Electronics Engineering",
            "Biomedical Engineering",
            "Agricultural Engineering",
            "Mechanical Engineering",
            "Civil Engineering"
          ]
        },
        {
          "degree": "M.E.",
          "specializations": [
            "Computer Science and Engineering",
            "Applied Electronics",
            "Power Systems Engineering"
          ]
        }
      ]
    },
    {
      "name": "Government College of Engineering, Srirangam",
      "type": "State Government",
      "approvals": ["AICTE"],
      "affiliation": "Anna University, Chennai",
      "degrees": [
        {
          "degree": "B.E.",
          "specializations": [
            "Computer Science and Engineering",
            "Electronics and Communication Engineering",
            "Electrical and Electronics Engineering",
            "Mechanical Engineering",
            "Civil Engineering"
          ]
        }
      ]
    },
    {
      "name": "J.J. College of Engineering and Technology, Ammapettai",
      "type": "Private Self-Financing",
      "approvals": ["AICTE"],
      "affiliation": "Anna University, Chennai",
      "degrees": [
        {
          "degree": "B.E. / B.Tech",
          "specializations": [
            "Computer Science and Engineering",
            "Artificial Intelligence and Data Science",
            "Information Technology",
            "Electronics and Communication Engineering",
            "Electrical and Electronics Engineering",
            "Aeronautical Engineering",
            "Mechanical Engineering",
            "Civil Engineering"
          ]
        },
        {
          "degree": "MBA / MCA",
          "specializations": ["Business Administration", "Computer Applications"]
        }
      ]
    },
    {
      "name": "Dhanalakshmi Srinivasan University (DSU), Samayapuram",
      "type": "State Private University",
      "approvals": ["UGC", "AICTE", "NMC", "PCI", "INC"],
      "affiliation": "Private University",
      "degrees": [
        {
          "degree": "B.Tech",
          "specializations": [
            "Computer Science and Engineering",
            "Artificial Intelligence and Data Science",
            "Cyber Security",
            "Internet of Things (IoT)",
            "Electronics and Communication Engineering",
            "Biomedical Engineering",
            "Biotechnology",
            "Agricultural Engineering",
            "Mechanical Engineering"
          ]
        },
        {
          "degree": "B.Sc / BCA / BBA / B.Com / LL.B.",
          "specializations": [
            "Computer Science",
            "Agriculture",
            "Allied Health Sciences",
            "Nursing",
            "Physiotherapy",
            "Law"
          ]
        },
        {
          "degree": "B.Pharm / Pharm.D / MBBS",
          "specializations": ["Pharmacy", "Medicine and Surgery"]
        },
        {
          "degree": "MBA / MCA / M.Tech",
          "specializations": ["Management", "Computer Applications", "Engineering Disciplines"]
        }
      ]
    }
  ]
};