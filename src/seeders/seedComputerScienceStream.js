const mongoose = require("mongoose");
const EleventhGroup = require("../model/core/eleventhGroupModel");
const DegreeCourse = require("../model/core/degreeCourseModel");
const CareerRoadmap = require("../model/career/careerRoadmapModel");

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/careerpath";

// 7 Degree Programs
const degreeCoursesData = [
  {
    courseName: "B.E Computer Science Engineering",
    courseCode: "BE-CSE",
    degreeType: "UG",
    duration: "4 Years",
    description:
      "Comprehensive engineering curriculum covering core algorithms, operating systems, hardware architecture, and distributed computing.",
    about:
      "Prepares students for core software engineering roles, system architecture design, and advanced computing paradigms.",
    eligibility:
      "12th Standard (HSC) pass with Physics, Chemistry, and Mathematics.",
    admissionProcess: "Engineering counseling (TNEA/JEE) cut-off merit marks.",
    averageSalary: { min: 450000, max: 1500000 },
    subjects: [
      "Data Structures & Algorithms",
      "Operating Systems",
      "Computer Networks",
      "Database Management",
      "Compiler Design"
    ],
    skills: [
      "C++",
      "Java",
      "DSA",
      "Distributed Systems",
      "Database Optimization"
    ],
    jobRoles: [
      "Software Developer",
      "Full Stack Developer",
      "Cloud Engineer",
      "System Architect"
    ],
    higherStudies: [
      "M.E Computer Science",
      "MS in Software Engineering (Abroad)",
      "MBA in Systems"
    ]
  },
  {
    courseName: "B.Tech Information Technology",
    courseCode: "BTECH-IT",
    degreeType: "UG",
    duration: "4 Years",
    description:
      "Focuses on software engineering, cloud architecture, network security, and internet technologies.",
    about:
      "Industry-aligned technical education focusing on enterprise software systems, APIs, and modern cloud deployment.",
    eligibility:
      "Pass in 12th standard with Mathematics, Physics, and Chemistry.",
    admissionProcess:
      "State level engineering counseling or direct institutional entrance.",
    averageSalary: { min: 400000, max: 1400000 },
    subjects: [
      "Web Technology",
      "Object-Oriented Analysis",
      "Cloud Infrastructure",
      "Information Security",
      "Software Engineering"
    ],
    skills: [
      "Full Stack Development",
      "Cloud Architecture",
      "DevOps",
      "Cyber Hygiene"
    ],
    jobRoles: [
      "Software Developer",
      "Web Developer",
      "Cloud Engineer",
      "DevOps Engineer"
    ],
    higherStudies: ["M.Tech IT", "MS in Information Systems", "MBA"]
  },
  {
    courseName: "BCA",
    courseCode: "BCA",
    degreeType: "UG",
    duration: "3 Years",
    description:
      "Practical undergraduate computing program emphasizing software coding, web development, and application building.",
    about:
      "A 3-year practical journey focusing on core programming, databases, web technologies, and software applications.",
    eligibility:
      "Pass in 12th with Mathematics, Business Maths, or Computer Science.",
    admissionProcess: "Merit-based admission from qualifying school marks.",
    averageSalary: { min: 300000, max: 800000 },
    subjects: [
      "Programming in C & C++",
      "Java Programming",
      "Web Technologies",
      "RDBMS",
      "Software Testing"
    ],
    skills: ["Java", "SQL", "HTML/CSS/JS", "Problem Solving"],
    jobRoles: [
      "Web Developer",
      "Junior Software Developer",
      "QA Tester",
      "Data Analyst"
    ],
    higherStudies: [
      "MCA (Master of Computer Applications)",
      "M.Sc Computer Science",
      "MBA"
    ]
  },
  {
    courseName: "B.Sc Computer Science",
    courseCode: "BSCCS",
    degreeType: "UG",
    duration: "3 Years",
    description:
      "Science-oriented computer science degree focusing on software concepts, databases, and programming fundamentals.",
    about:
      "Provides deep conceptual foundations in software programming, system software, networking, and modern databases.",
    eligibility: "12th standard passed with Mathematics or Computer Science.",
    admissionProcess:
      "Direct college merit admission based on 12th standard marks.",
    averageSalary: { min: 300000, max: 850000 },
    subjects: [
      "C Programming",
      "Data Structures",
      "DBMS",
      "Operating Systems",
      "Computer Networks"
    ],
    skills: ["Programming Logic", "Database Queries", "Web Applications"],
    jobRoles: [
      "Software Developer",
      "Database Administrator",
      "System Administrator",
      "Data Analyst"
    ],
    higherStudies: [
      "M.Sc Computer Science",
      "MCA",
      "MBA in Information Technology"
    ]
  },
  {
    courseName: "B.Sc Information Technology",
    courseCode: "BSCIT",
    degreeType: "UG",
    duration: "3 Years",
    description:
      "Applied computing program tailored towards modern enterprise networks, web frameworks, and application maintenance.",
    about:
      "Focuses on IT operations, web design, database administration, and client-server systems.",
    eligibility:
      "Pass in 12th Standard with Mathematics/Computer Applications.",
    admissionProcess: "College cut-off marks and application merit list.",
    averageSalary: { min: 300000, max: 800000 },
    subjects: [
      "Internet Programming",
      "Database Administration",
      "Network Infrastructure",
      "Python Programming"
    ],
    skills: ["Python", "SQL", "Network Setup", "Web Development"],
    jobRoles: [
      "Web Developer",
      "IT Support Specialist",
      "System Administrator"
    ],
    higherStudies: ["M.Sc IT", "MCA", "MBA"]
  },
  {
    courseName: "B.E Artificial Intelligence and Data Science",
    courseCode: "BE-AIDS",
    degreeType: "UG",
    duration: "4 Years",
    description:
      "Specialized undergraduate engineering degree in machine learning, neural networks, big data analytics, and generative AI.",
    about:
      "Empowers engineers with mathematical optimization, data modeling, deep learning architectures, and big data pipelines.",
    eligibility:
      "12th Standard HSC pass with Mathematics, Physics, and Chemistry.",
    admissionProcess:
      "State and national engineering entrance or centralized merit counseling.",
    averageSalary: { min: 500000, max: 1800000 },
    subjects: [
      "Linear Algebra for AI",
      "Machine Learning Techniques",
      "Deep Neural Networks",
      "Big Data Analytics",
      "Natural Language Processing"
    ],
    skills: ["Python", "TensorFlow", "PyTorch", "Data Modeling", "MLOps"],
    jobRoles: [
      "AI Engineer",
      "Data Scientist",
      "Data Analyst",
      "Machine Learning Engineer"
    ],
    higherStudies: [
      "M.Tech Artificial Intelligence",
      "MS in Data Science (Abroad)",
      "Ph.D."
    ]
  },
  {
    courseName: "B.E Cyber Security",
    courseCode: "BE-CYBER",
    degreeType: "UG",
    duration: "4 Years",
    description:
      "Engineering specialization covering network defense, ethical hacking, digital forensics, and cloud infrastructure security.",
    about:
      "Trains security engineers to safeguard enterprise networks, execute penetration testing, and handle cyber incident response.",
    eligibility: "12th passed with Physics, Chemistry, and Mathematics.",
    admissionProcess: "State Engineering Counseling (TNEA) merit list.",
    averageSalary: { min: 450000, max: 1600000 },
    subjects: [
      "Cryptography",
      "Ethical Hacking",
      "Digital Forensics",
      "Network Defense",
      "Cloud Security Protocols"
    ],
    skills: [
      "Penetration Testing",
      "Wireshark",
      "Linux",
      "SOC Analysis",
      "SIEM"
    ],
    jobRoles: [
      "Cyber Security Analyst",
      "Security Engineer",
      "Ethical Hacker",
      "SOC Analyst"
    ],
    higherStudies: ["M.E Cyber Forensics & Security", "MS in Cyber Security"]
  }
];

// 10 Career Roles Roadmaps
const careerRoadmapsData = [
  {
    title: "Software Developer Roadmap",
    slug: "software-developer-roadmap",
    description:
      "Core roadmap to develop robust algorithms, problem solving, and scalable backend/frontend software systems.",
    steps: [
      {
        stepNumber: 1,
        title: "Learn Programming Fundamentals",
        description:
          "Learn programming basics, logic building and problem solving.",
        topics: [
          "Variables & Data Types",
          "Control Flow (if/else, loops)",
          "Functions & Scope",
          "Arrays, Strings & Objects",
          "Time & Space Complexity Basics"
        ],
        tools: ["VS Code", "Node.js REPL", "Git & GitHub Basics"],
        practicePlatforms: ["HackerRank", "LeetCode (Easy)", "freeCodeCamp"],
        miniProject:
          "Build a CLI Calculator or Interactive Todo Application in vanilla JavaScript.",
        estimatedDuration: "3 - 4 Weeks"
      },
      {
        stepNumber: 2,
        title: "Master Data Structures & Algorithms",
        description: "Study memory structures and algorithmic efficiency.",
        topics: [
          "Linked Lists",
          "Stacks & Queues",
          "Binary Trees & BST",
          "Recursion & Dynamic Programming",
          "Sorting & Searching"
        ],
        tools: ["VS Code", "LeetCode Debugger"],
        practicePlatforms: ["LeetCode", "NeetCode 150", "GeeksforGeeks"],
        miniProject:
          "Implement a Custom In-Memory Key-Value Cache with LRU eviction.",
        estimatedDuration: "6 - 8 Weeks"
      },
      {
        stepNumber: 3,
        title: "System Design & Architecture",
        description:
          "Learn client-server communication, database schemas, and microservices.",
        topics: [
          "RESTful APIs",
          "Relational vs NoSQL",
          "Caching with Redis",
          "Load Balancing",
          "Docker Containers"
        ],
        tools: ["Postman", "Docker", "DBeaver"],
        practicePlatforms: ["ByteByteGo", "Postman API Network"],
        miniProject:
          "Design and implement a URL Shortener Service handling rate limiting.",
        estimatedDuration: "5 - 6 Weeks"
      }
    ]
  },
  {
    title: "MERN Stack Developer Roadmap",
    slug: "mern-stack-developer-roadmap",
    description:
      "Master full-stack JavaScript across MongoDB, Express, React, and Node.js.",
    steps: [
      {
        stepNumber: 1,
        title: "Master JavaScript (ES6+) & Modern CSS",
        description:
          "Deep dive into asynchronous JavaScript, promises, and modern layout architecture.",
        topics: [
          "Async/Await",
          "Closures & Prototypes",
          "DOM Manipulation",
          "Flexbox & Tailwind CSS"
        ],
        tools: ["VS Code", "Chrome DevTools"],
        practicePlatforms: ["freeCodeCamp", "JavaScript30"],
        miniProject:
          "Build an interactive Kanban Board with local storage persistence.",
        estimatedDuration: "4 Weeks"
      },
      {
        stepNumber: 2,
        title: "Frontend Engineering with React",
        description:
          "Build reactive single-page client applications with state management.",
        topics: [
          "Components, Props & State",
          "Hooks (useState, useEffect, useMemo)",
          "React Router v6",
          "Context API / Redux Toolkit"
        ],
        tools: ["Vite", "React Developer Tools"],
        practicePlatforms: ["Frontend Mentor", "CSSBattle"],
        miniProject:
          "Build a full E-Commerce Cart with product filtering and category drawers.",
        estimatedDuration: "6 Weeks"
      },
      {
        stepNumber: 3,
        title: "Backend API & MongoDB Integration",
        description:
          "Build robust REST APIs, JWT authentication, and complex database aggregations.",
        topics: [
          "Express Routing & Middleware",
          "JWT Authentication & bcrypt",
          "Mongoose Schemas & Population",
          "Error Handling Standards"
        ],
        tools: ["Postman", "MongoDB Compass", "Thunder Client"],
        practicePlatforms: ["Exercism (Node.js)", "MongoDB University"],
        miniProject:
          "Deploy a production-ready Job Portal application on Vercel and Render.",
        estimatedDuration: "6 Weeks"
      }
    ]
  },
  {
    title: "Full Stack Developer Roadmap",
    slug: "full-stack-developer-roadmap",
    description:
      "Become a well-rounded full-stack engineer managing client UI, server APIs, and cloud infrastructure.",
    steps: [
      {
        stepNumber: 1,
        title: "Frontend Architecture",
        description:
          "Master modern HTML5, CSS3, JavaScript, and TypeScript with React/Next.js.",
        topics: [
          "TypeScript Types & Interfaces",
          "React Server Components",
          "Tailwind CSS",
          "Client State Management"
        ],
        tools: ["VS Code", "Vite", "TypeScript"],
        practicePlatforms: ["Frontend Mentor", "TypeScript Playground"],
        miniProject:
          "Build a Multi-Tenant SaaS Landing Page with dark mode and form validations.",
        estimatedDuration: "6 Weeks"
      },
      {
        stepNumber: 2,
        title: "Backend Services & Databases",
        description:
          "Design relational SQL databases and scalable Node.js/Python microservices.",
        topics: [
          "PostgreSQL & Prisma ORM",
          "REST & GraphQL APIs",
          "Redis Caching",
          "JWT & OAuth2"
        ],
        tools: ["Postman", "PostgreSQL", "Docker"],
        practicePlatforms: ["SQLBolt", "Prisma Docs"],
        miniProject: "Build a Collaborative Real-time Document Editor API.",
        estimatedDuration: "6 Weeks"
      },
      {
        stepNumber: 3,
        title: "DevOps & CI/CD Pipelines",
        description:
          "Containerize and deploy production services using automated pipelines.",
        topics: [
          "Docker & Docker Compose",
          "GitHub Actions CI/CD",
          "AWS/Cloudflare Deployments",
          "Monitoring & Logs"
        ],
        tools: ["GitHub Actions", "Docker", "AWS EC2/S3"],
        practicePlatforms: ["DevOps Roadmap Online", "AWS Skill Builder"],
        miniProject:
          "Automate build, test, and container deployment to a cloud server.",
        estimatedDuration: "4 Weeks"
      }
    ]
  },
  {
    title: "Web Developer Roadmap",
    slug: "web-developer-roadmap",
    description:
      "Specialized path for modern responsive web design, interactive web apps, and web accessibility.",
    steps: [
      {
        stepNumber: 1,
        title: "HTML5, Modern CSS & Responsive Web Design",
        description:
          "Master layout systems, cross-browser compatibility, and web accessibility standards.",
        topics: [
          "Semantic Markup",
          "CSS Flexbox & CSS Grid",
          "Media Queries & Mobile-First",
          "Accessibility (a11y) Standards"
        ],
        tools: ["VS Code", "Chrome Lighthouse"],
        practicePlatforms: ["Frontend Mentor", "CSSBattle"],
        miniProject:
          "Build a fully responsive Multi-Page College Department Website.",
        estimatedDuration: "4 Weeks"
      },
      {
        stepNumber: 2,
        title: "Interactive JavaScript & Single Page Apps",
        description: "Build reactive interfaces utilizing React.js or Vue.js.",
        topics: [
          "DOM Manipulation",
          "Fetch & Axios APIs",
          "React Components & State",
          "Component Libraries"
        ],
        tools: ["Vite", "Tailwind CSS", "Git"],
        practicePlatforms: ["Codecademy", "freeCodeCamp"],
        miniProject: "Create a Real-time Weather & City Forecast Application.",
        estimatedDuration: "5 Weeks"
      }
    ]
  },
  {
    title: "Mobile App Developer Roadmap",
    slug: "mobile-app-developer-roadmap",
    description:
      "Build native and cross-platform mobile apps for Android and iOS using React Native / Flutter.",
    steps: [
      {
        stepNumber: 1,
        title: "Mobile UI Fundamentals with React Native / Flutter",
        description:
          "Understand cross-platform mobile architecture and device-responsive UI.",
        topics: [
          "JSX / Dart Basics",
          "Mobile Flex Layouts",
          "Navigation Stacks & Tabs",
          "Local Async Storage"
        ],
        tools: ["Android Studio", "Xcode", "Expo / Flutter SDK"],
        practicePlatforms: ["Expo Docs", "Flutter Dev Portal"],
        miniProject: "Build a Personal Expense Tracker Mobile App.",
        estimatedDuration: "6 Weeks"
      },
      {
        stepNumber: 2,
        title: "Device Features & Native API Integration",
        description:
          "Interact with camera, GPS, push notifications, and remote backends.",
        topics: [
          "Camera & Image Picker",
          "Geolocation & Maps",
          "Push Notifications",
          "REST API Data Sync"
        ],
        tools: ["Firebase Console", "Postman", "Physical Device Testing"],
        practicePlatforms: ["Firebase Tutorials"],
        miniProject:
          "Build a Food Delivery Tracker App with live location coordinates.",
        estimatedDuration: "6 Weeks"
      }
    ]
  },
  {
    title: "Data Analyst Roadmap",
    slug: "data-analyst-roadmap",
    description:
      "Transform business data into actionable dashboards using SQL, Excel, Python, and Power BI.",
    steps: [
      {
        stepNumber: 1,
        title: "Advanced Excel & SQL Queries",
        description:
          "Master complex data querying, joins, pivot tables, and statistical summaries.",
        topics: [
          "SQL Aggregations & Window Functions",
          "Multi-table Joins",
          "Excel Pivot & VLOOKUP",
          "Data Normalization"
        ],
        tools: ["Microsoft Excel / Google Sheets", "PostgreSQL / MySQL"],
        practicePlatforms: ["SQLZoo", "StrataScratch"],
        miniProject: "Create a Retail Sales Performance Analysis in SQL.",
        estimatedDuration: "4 Weeks"
      },
      {
        stepNumber: 2,
        title: "BI Dashboards & Python Data Cleaning",
        description:
          "Build interactive visual reports and clean dirty datasets.",
        topics: [
          "Power BI / Tableau Measures",
          "DAX Formulas",
          "Pandas DataFrames",
          "Data Storytelling"
        ],
        tools: ["Power BI", "Jupyter Notebook", "Pandas"],
        practicePlatforms: ["Kaggle Analytics Tracks"],
        miniProject:
          "Publish an Executive KPI Dashboard tracking revenue and customer retention.",
        estimatedDuration: "5 Weeks"
      }
    ]
  },
  {
    title: "Data Scientist Roadmap",
    slug: "data-scientist-roadmap",
    description:
      "Master exploratory data analysis, predictive statistical models, and machine learning pipelines.",
    steps: [
      {
        stepNumber: 1,
        title: "Python, Probability & Linear Algebra",
        description:
          "Build foundational mathematical capability for machine learning algorithms.",
        topics: [
          "Vector & Matrix Math",
          "Probability Distributions",
          "Hypothesis Testing",
          "NumPy & Pandas"
        ],
        tools: ["Jupyter Notebook", "Python 3", "VS Code"],
        practicePlatforms: ["Kaggle", "HackerRank"],
        miniProject:
          "Build an Exploratory Data Analysis (EDA) on a healthcare dataset.",
        estimatedDuration: "5 Weeks"
      },
      {
        stepNumber: 2,
        title: "Applied Machine Learning & Evaluation",
        description:
          "Train classification, regression, and clustering predictive models.",
        topics: [
          "Supervised ML (Regression, Trees)",
          "Unsupervised ML (K-Means)",
          "Cross-Validation & Hyperparameter Tuning",
          "Scikit-Learn Pipelines"
        ],
        tools: ["Scikit-Learn", "Matplotlib", "Seaborn"],
        practicePlatforms: ["Kaggle Competitions"],
        miniProject: "Build an automated Credit Risk Default Prediction Model.",
        estimatedDuration: "6 Weeks"
      }
    ]
  },
  {
    title: "Cyber Security Analyst Roadmap",
    slug: "cyber-security-analyst-roadmap",
    description:
      "Protect digital infrastructure through vulnerability analysis, network defense, and SOC procedures.",
    steps: [
      {
        stepNumber: 1,
        title: "Networking & Linux Security Foundations",
        description:
          "Understand TCP/IP, OSI model, ports, routing, and Linux terminal command line.",
        topics: [
          "TCP/IP Subnetting",
          "DNS, HTTP/S, SSH Protocols",
          "Linux File Permissions & Bash Scripting",
          "Firewall Fundamentals"
        ],
        tools: ["Kali Linux", "Wireshark", "VirtualBox"],
        practicePlatforms: ["OverTheWire", "TryHackMe (Pre-Security)"],
        miniProject:
          "Capture and analyze live network packets for unencrypted credentials.",
        estimatedDuration: "5 Weeks"
      },
      {
        stepNumber: 2,
        title: "Security Operations & Vulnerability Assessment",
        description:
          "Identify system weaknesses and monitor threats via SIEM logs.",
        topics: [
          "Nmap Scanning",
          "OWASP Top 10 Web Vulnerabilities",
          "SIEM Log Analysis (Splunk)",
          "Incident Response Workflow"
        ],
        tools: ["Nmap", "Burp Suite", "Splunk"],
        practicePlatforms: ["TryHackMe", "Hack The Box"],
        miniProject:
          "Perform a Vulnerability Assessment Report on a test laboratory server.",
        estimatedDuration: "6 Weeks"
      }
    ]
  },
  {
    title: "Cloud Engineer Roadmap",
    slug: "cloud-engineer-roadmap",
    description:
      "Design, deploy, and manage reliable, scalable cloud infrastructure across AWS, Azure, or GCP.",
    steps: [
      {
        stepNumber: 1,
        title: "Cloud Core Architecture (AWS/Azure)",
        description:
          "Understand virtual machines, storage buckets, VPC networking, and IAM security.",
        topics: [
          "Compute (EC2 / VMs)",
          "Cloud Storage (S3 / Blob)",
          "Virtual Private Cloud (VPC)",
          "Identity & Access Management (IAM)"
        ],
        tools: ["AWS Management Console", "AWS CLI"],
        practicePlatforms: ["AWS Free Tier Labs", "A Cloud Guru"],
        miniProject:
          "Deploy a highly available static web architecture behind a CloudFront CDN.",
        estimatedDuration: "5 Weeks"
      },
      {
        stepNumber: 2,
        title: "Infrastructure as Code & Cloud Automation",
        description:
          "Automate server provisioning using Terraform and manage containerized services.",
        topics: [
          "Terraform HCL Syntax",
          "Docker Containers in the Cloud",
          "Elastic Load Balancing (ALB)",
          "Auto Scaling Groups"
        ],
        tools: ["Terraform", "Docker", "Kubernetes Basics"],
        practicePlatforms: ["HashiCorp Learn"],
        miniProject:
          "Provision a multi-tier cloud environment completely through Terraform scripts.",
        estimatedDuration: "6 Weeks"
      }
    ]
  },
  {
    title: "AI Engineer Roadmap",
    slug: "ai-engineer-roadmap",
    description:
      "Design, train, and deploy deep learning models, LLM systems, and generative AI pipelines.",
    steps: [
      {
        stepNumber: 1,
        title: "Deep Learning & Neural Architectures",
        description:
          "Understand artificial neural networks, backpropagation, and tensor computation.",
        topics: [
          "Feedforward Networks",
          "CNN for Computer Vision",
          "PyTorch Tensors & Training Loops",
          "Optimization (Adam, Dropout)"
        ],
        tools: ["PyTorch", "Google Colab", "Weights & Biases"],
        practicePlatforms: ["Fast.ai", "Papers with Code"],
        miniProject:
          "Train a Convolutional Neural Network on medical scans for anomaly classification.",
        estimatedDuration: "6 Weeks"
      },
      {
        stepNumber: 2,
        title: "Generative AI & LLM Systems",
        description:
          "Work with transformer models, prompt engineering, vector databases, and RAG pipelines.",
        topics: [
          "Transformers & Attention Mechanisms",
          "LangChain & LlamaIndex",
          "Vector Search (Pinecone/Milvus)",
          "Model Fine-tuning"
        ],
        tools: ["Hugging Face", "LangChain", "OpenAI APIs"],
        practicePlatforms: ["DeepLearning.AI"],
        miniProject:
          "Build an Enterprise Document Q&A Assistant using Retrieval-Augmented Generation (RAG).",
        estimatedDuration: "6 Weeks"
      }
    ]
  }
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB for Complete CS Stream Seeding...");

  // 1. Seed all 7 Degree Courses
  for (const course of degreeCoursesData) {
    await DegreeCourse.findOneAndUpdate(
      { courseName: course.courseName },
      { $set: { ...course, isActive: true } },
      { upsert: true, new: true }
    );
    console.log(`✓ Seeded Degree Course: ${course.courseName}`);
  }

  // 2. Seed all 10 Career Roadmaps
  for (const roadmap of careerRoadmapsData) {
    await CareerRoadmap.findOneAndUpdate(
      { slug: roadmap.slug },
      { $set: { ...roadmap, isActive: true } },
      { upsert: true, new: true }
    );
    console.log(`✓ Seeded Career Roadmap: ${roadmap.title}`);
  }

  // 3. Update the Computer Science Stream document in 11th Groups to guarantee exact matching names
  await EleventhGroup.findOneAndUpdate(
    { groupName: new RegExp("Computer Science", "i") },
    {
      $set: {
        groupName: "Computer Science",
        groupCode: "CS",
        streamCategory: "Science",
        description:
          "A science group focused on Mathematics, Computer Science and core science subjects for students interested in technology and engineering careers.",
        coreSubjects: [
          "Physics",
          "Chemistry",
          "Mathematics",
          "Computer Science",
          "English"
        ],
        eligibility:
          "Students who have completed 10th standard with the required marks as per the school or board admission criteria.",
        courseOptions: [
          "B.E Computer Science Engineering",
          "B.Tech Information Technology",
          "BCA",
          "B.Sc Computer Science",
          "B.Sc Information Technology",
          "B.E Artificial Intelligence and Data Science",
          "B.E Cyber Security"
        ],
        careerOptions: [
          "Software Developer",
          "MERN Stack Developer",
          "Full Stack Developer",
          "Web Developer",
          "Mobile App Developer",
          "Data Analyst",
          "Data Scientist",
          "Cyber Security Analyst",
          "Cloud Engineer",
          "AI Engineer"
        ],
        isActive: true
      }
    },
    { upsert: true, new: true }
  );
  console.log(
    "✓ Updated Computer Science 11th Grade Group with all 7 Degrees and 10 Roles!"
  );

  console.log("All Post-10th Data Seeded Successfully!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding Error:", err);
  process.exit(1);
});
