const mongoose = require("mongoose");
const CareerRoadmap = require("../model/career/careerRoadmapModel");

const allRoleRoadmaps = [
  {
    title: "Doctor Roadmap",
    slug: "doctor-roadmap",
    description:
      "Rigorous clinical education pathway to becoming a licensed medical practitioner.",
    steps: [
      {
        stepNumber: 1,
        title: "NEET-UG Exam & Pre-Med Preparation",
        description:
          "Excel in Physics, Chemistry, and Biology to secure a top rank in NEET-UG.",
        topics: [
          "Human Physiology",
          "Organic Chemistry",
          "Genetics & Evolution",
          "Cell Biology"
        ],
        tools: ["NCERT Textbooks", "Mock Test Simulators"],
        practicePlatforms: ["NTA Practice App", "Allen / Aakash Test Series"],
        miniProject:
          "Complete 50+ full-length medical entrance mock exams with error analysis.",
        estimatedDuration: "1 - 2 Years"
      },
      {
        stepNumber: 2,
        title: "Pre-Clinical MBBS Studies (Years 1-2)",
        description:
          "Study foundational human biology, anatomy, and physiological processes in medical college.",
        topics: [
          "Gross Anatomy & Histology",
          "Biochemistry & Genetics",
          "General Physiology",
          "Hematology"
        ],
        tools: ["Cadaveric Dissection", "Light Microscopes", "Stethoscope"],
        practicePlatforms: ["Marrow", "PrepLadder"],
        miniProject:
          "Anatomical bone modeling and cardiovascular physiological chart documentation.",
        estimatedDuration: "2 Years"
      },
      {
        stepNumber: 3,
        title: "Para-Clinical & Clinical Medicine (Years 3-4.5)",
        description:
          "Master disease mechanisms, pharmacology, and patient examination.",
        topics: [
          "Pathology & Microbiology",
          "Pharmacology & Therapeutics",
          "Forensic Medicine",
          "Community Medicine"
        ],
        tools: ["Clinical Centrifuge", "Automated Hemocytometers"],
        practicePlatforms: ["UpToDate Clinical Database", "PubMed Central"],
        miniProject:
          "Case study documentation of 20+ acute infectious disease admissions.",
        estimatedDuration: "2.5 Years"
      },
      {
        stepNumber: 4,
        title: "Compulsory Rotatory Internship (CRRI)",
        description:
          "Hands-on emergency ward, pediatric, surgical, and OPD hospital training.",
        topics: [
          "Emergency Trauma Care",
          "Basic Life Support (BLS)",
          "Minor Surgical Suturing",
          "Prescription Protocols"
        ],
        tools: ["ECG Machines", "Defibrillators", "Ventilators"],
        practicePlatforms: ["National Medical Commission (NMC) Portal"],
        miniProject:
          "12-month full rotatory residency across internal medicine, surgery, and OBG.",
        estimatedDuration: "1 Year"
      }
    ]
  },
  {
    title: "Data Scientist Roadmap",
    slug: "data-scientist-roadmap",
    description:
      "End-to-end data pipeline, predictive modeling, and applied AI roadmap.",
    steps: [
      {
        stepNumber: 1,
        title: "Python & Mathematics Foundations",
        description:
          "Master Python programming, linear algebra, calculus, and probability.",
        topics: [
          "Python OOP & Syntax",
          "Matrix Inversion & Eigenvalues",
          "Probability Distributions",
          "Hypothesis Testing"
        ],
        tools: ["VS Code", "Jupyter Notebook", "Python 3"],
        practicePlatforms: ["Kaggle", "HackerRank (Python)"],
        miniProject:
          "Build an Exploratory Data Analysis (EDA) report on a global health dataset.",
        estimatedDuration: "4 - 5 Weeks"
      },
      {
        stepNumber: 2,
        title: "Data Wrangling & Analytics",
        description:
          "Clean messy real-world data and visualize meaningful patterns.",
        topics: [
          "NumPy Array Operations",
          "Pandas DataFrames",
          "Data Imputation",
          "Matplotlib & Seaborn"
        ],
        tools: ["Pandas", "Power BI", "SQL Databases"],
        practicePlatforms: ["StrataScratch", "SQLBolt"],
        miniProject: "Design an automated Sales & Churn Analytics Dashboard.",
        estimatedDuration: "4 - 5 Weeks"
      },
      {
        stepNumber: 3,
        title: "Machine Learning & Model Evaluation",
        description: "Train predictive supervised and unsupervised models.",
        topics: [
          "Regression & Classification",
          "Random Forests & XGBoost",
          "K-Means & DBSCAN",
          "Precision-Recall, ROC Curves"
        ],
        tools: ["Scikit-Learn", "Google Colab"],
        practicePlatforms: ["Kaggle Competitions", "OpenML"],
        miniProject:
          "Build and evaluate a Loan Default Risk Prediction system.",
        estimatedDuration: "6 - 7 Weeks"
      },
      {
        stepNumber: 4,
        title: "Deep Learning & Production Deployment",
        description:
          "Build neural networks and deploy models through RESTful APIs.",
        topics: [
          "Feedforward Neural Networks",
          "CNN for Computer Vision",
          "FastAPI Serving",
          "Docker Packaging"
        ],
        tools: ["PyTorch / TensorFlow", "FastAPI", "Docker", "Streamlit"],
        practicePlatforms: ["Hugging Face", "Papers with Code"],
        miniProject:
          "Deploy an Image Classification or Medical X-ray prediction web app.",
        estimatedDuration: "6 - 8 Weeks"
      }
    ]
  },
  {
    title: "Pharmacist Roadmap",
    slug: "pharmacist-roadmap",
    description:
      "Pharmaceutical chemistry, drug formulation, dosage regimens, and hospital pharmacy roadmap.",
    steps: [
      {
        stepNumber: 1,
        title: "Pharmaceutical Chemistry & Bio-Sciences",
        description:
          "Learn organic chemistry, drug structures, human anatomy, and biochemistry.",
        topics: [
          "Medicinal Chemistry",
          "Stereochemistry",
          "Cellular Biology",
          "Enzymatic Pathways"
        ],
        tools: ["Spectrophotometer", "Centrifuge", "Analytical Balances"],
        practicePlatforms: ["ChemDraw", "PubChem"],
        miniProject:
          "Synthesize and analyze the purity of an organic analgesic in the lab.",
        estimatedDuration: "4 - 6 Weeks"
      },
      {
        stepNumber: 2,
        title: "Pharmaceutics & Drug Formulations",
        description:
          "Understand tablet compression, liquid suspensions, and sterile injectables.",
        topics: [
          "Solid Dosage Formulations",
          "Pharmacokinetics (ADME)",
          "Sterilization Methods",
          "Bioavailability"
        ],
        tools: ["Dissolution Test Apparatus", "Tablet Punching Machine"],
        practicePlatforms: ["US Pharmacopeia (USP)", "IP Standards"],
        miniProject:
          "Formulate a sustained-release oral tablet batch with dissolution testing.",
        estimatedDuration: "6 - 8 Weeks"
      },
      {
        stepNumber: 3,
        title: "Pharmacology & Toxicology",
        description:
          "Study how drugs act on human organs and adverse reaction handling.",
        topics: [
          "Neuro-pharmacology",
          "Cardiovascular Drugs",
          "Antibiotic Resistances",
          "Toxicology & Antidotes"
        ],
        tools: ["Organ Bath Setup", "Digital Plethysmometer"],
        practicePlatforms: ["DrugBank", "FDA MedWatch"],
        miniProject:
          "Design a comprehensive drug-drug interaction matrix for cardiac patients.",
        estimatedDuration: "6 - 8 Weeks"
      },
      {
        stepNumber: 4,
        title: "Hospital & Clinical Pharmacy Practice",
        description:
          "Dispensing medicines, patient counseling, and pharmaceutical regulations.",
        topics: [
          "Prescription Auditing",
          "Cold Chain Storage",
          "Pharmacy Council Regulations (PCI)",
          "Clinical Trials Support"
        ],
        tools: ["Hospital Pharmacy Information System (HIS)"],
        practicePlatforms: ["Pharmacy Council of India Portal"],
        miniProject:
          "Complete 500 hours of clinical hospital pharmacy residency.",
        estimatedDuration: "3 - 6 Months"
      }
    ]
  },
  {
    title: "Biomedical Engineer Roadmap",
    slug: "biomedical-engineer-roadmap",
    description:
      "Medical instrumentation, bio-sensors, hospital equipment calibration, and diagnostics.",
    steps: [
      {
        stepNumber: 1,
        title: "Bioelectric Principles & Electronics Basics",
        description:
          "Learn circuit theory, operational amplifiers, and biological signal generation.",
        topics: [
          "Bioelectric Potentials (ECG, EMG, EEG)",
          "Op-Amps & Active Filters",
          "Microcontroller Interfacing"
        ],
        tools: ["Oscilloscope", "Multimeter", "LTSpice", "Arduino"],
        practicePlatforms: ["Tinkercad Circuits", "DigiKey"],
        miniProject:
          "Build an optical heart-rate pulse monitor using infrared sensors.",
        estimatedDuration: "4 - 6 Weeks"
      },
      {
        stepNumber: 2,
        title: "Medical Imaging & Diagnostic Systems",
        description:
          "Study radiology physics, CT scans, MRI sequences, and ultrasound transducers.",
        topics: [
          "X-Ray Tube Physics",
          "Computed Tomography (CT)",
          "MRI Pulse Sequences",
          "DICOM Image Processing"
        ],
        tools: ["ImageJ", "3D Slicer", "MATLAB Image Toolbox"],
        practicePlatforms: ["Grand-Challenge.org", "Kaggle Healthcare"],
        miniProject:
          "Implement automated brain tumor segmentation on MRI scans using Python.",
        estimatedDuration: "6 - 8 Weeks"
      },
      {
        stepNumber: 3,
        title: "Hospital Equipment Calibration & Clinical Safety",
        description:
          "Learn ventilator circuits, defibrillator calibration, and electrical patient safety.",
        topics: [
          "IEC 60601 Safety Standards",
          "Ventilator Maintenance",
          "Defibrillator Energy Calibration",
          "Biomaterials Compatibility"
        ],
        tools: ["Electrical Safety Analyzers", "Gas Flow Analyzers"],
        practicePlatforms: ["AAMI Certification Prep", "BMES"],
        miniProject:
          "Draft a hospital-wide preventive maintenance and risk audit manual for ICU ventilators.",
        estimatedDuration: "6 Weeks"
      }
    ]
  }
];

async function seed() {
  await mongoose.connect(
    process.env.MONGO_URI || "mongodb://localhost:27017/careerpath"
  );
  console.log("Connected to MongoDB for Career Roadmaps Seeding...");

  for (const item of allRoleRoadmaps) {
    await CareerRoadmap.findOneAndUpdate(
      { slug: item.slug },
      { $set: item },
      { upsert: true, new: true }
    );
    console.log(`✓ Seeded: ${item.title}`);
  }

  console.log("All Career Roadmaps Seeded Successfully!");
  process.exit(0);
}

seed();
