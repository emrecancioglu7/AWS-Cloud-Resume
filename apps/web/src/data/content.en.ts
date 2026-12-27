export const profile = {
  name: "Emre Çancıoğlu",
  roles: ["Digitalization & AI Supervisor.", "Industrial Automation Expert.", "Software Developer."],
  title: "Digitalization & AI Supervisor | Industrial Automation.",
  shortBio:
    "Results-driven Digitalization & AI Supervisor with over 9 years of experience leading digital transformation and applied-AI initiatives on the industrial production floor — currently overseeing OT digitalization and AI strategy across 3 manufacturing facilities.",
  longBio:
    "Managing a 2-person engineering team, coordinating across 10+ cross-functional departments, and leading the company-wide AI Ambassador program. Delivers measurable impact through predictive maintenance, computer-vision-based safety systems (contributing to 4 consecutive years of zero workplace accidents in the areas where they were deployed), GenAI-powered automation, and energy & sustainability analytics. Deep hands-on expertise with PLC, SCADA, and industrial protocols (OPC UA, MQTT, Profinet), balanced with strong software/cloud and leadership capability (Node.js, React, Azure/AWS, Kubernetes). Recognized with multiple 1st-place finishes and an Innovation Special Award across İnci Holding's group companies, and the author of 5 scientific publications in applied machine learning and industrial automation.",
  city: "İzmir/Türkiye",
  email: "emrecancioglu7@gmail.com",
  quote: "Be the change that you want to see in the world.",
  social: {
    linkedin: "https://www.linkedin.com/in/emrecancioglu/",
    github: "https://github.com/emrecancioglu7",
    orcid: "https://orcid.org/0000-0002-9918-4668",
    // Not shown on the page — emitted as rel="me" links and JSON-LD sameAs so search and AI
    // engines connect these profiles to the same person.
    semanticScholar: "https://www.semanticscholar.org/author/2145809254",
    academia: "https://independent.academia.edu/E%C3%87anc%C4%B1o%C4%9Flu",
  },
  resumePdfUrl: "/pdf/Resume_EmreCANCIOGLU.pdf",
} as const;

export const seo = {
  title: "Emre Çancıoğlu | Digitalization & AI Supervisor · OT & Industrial AI",
  description:
    "Digitalization & AI Supervisor with 9+ years in industrial automation: OT digitalization, predictive maintenance, computer-vision safety and GenAI across 3 plants.",
  locale: "en_US",
  ogImage: "/og/og-en.png",
  ogImageAlt: "Emre Çancıoğlu — Digitalization & AI Supervisor, Industrial Automation",
  employer: "İnci GS Yuasa",
  university: "İzmir Katip Çelebi University",
  country: "Türkiye",
} as const;

// Kept out of `highlights`, which also feed the share images and llms.txt: it is only true together with ui.about.safetyNote.
export const safetyRecord = { metric: "4", label: "Accident-free Years" };

export const highlights = [
  { metric: "9+", label: "Years of Experience" },
  { metric: "3", label: "Facilities" },
  { metric: "2", label: "Person Team" },
  { metric: "57%", label: "Cost Reduction" },
  { metric: "5", label: "Publications" },
  { metric: "6", label: "Awards" },
] as const;

// The first four are cards: `featured` = positions of the skills shown large (icons in SkillArea.tsx).
// Where a skill was used is found in the resume text, see skillUses.ts.
export const skillCategories = [
  {
    name: "OT Systems",
    summary: "Connecting shop-floor equipment, MES and SAP in one secure data infrastructure.",
    proof: { value: "25.76%", label: "facility-wide machine coverage, above the 20% target for 2026" },
    featured: [0, 1, 5, 12, 18],
    skills: [
      "PLC (Siemens, Allen-Bradley, Mitsubishi)",
      "SCADA",
      "DCS",
      "HMI",
      "MES",
      "OPC UA",
      "MQTT",
      "Modbus (TCP/RTU)",
      "Profinet",
      "EtherNet/IP",
      "CC-Link",
      "Kepware",
      "Unified Namespace",
      "Digital Twin",
      "ISA-95",
      "NAT",
      "VLAN Segmentation",
      "Industrial Firewalls",
      "IEC 62443",
    ],
  },
  {
    name: "AI & Data",
    summary: "Developing and deploying models that reveal failures, quality deviations and safety risks early.",
    proof: { value: "4", label: "active predictive-maintenance and quality models" },
    featured: [0, 1, 2, 4],
    skills: [
      "Predictive Maintenance",
      "Computer Vision",
      "Machine Learning",
      "Deep Learning",
      "GenAI/LLM Automation (RAG, n8n, Copilot, GPT, Claude)",
      "MLOps",
      "Edge Computing",
      "ETL/Stream Processing",
      "SPC",
      "Grafana",
      "Power BI",
      "Data Analytics",
    ],
  },
  {
    name: "Software Development",
    summary: "Turning shop-floor data into applications for monitoring, reporting and workflows.",
    proof: { value: "156", label: "databases in an infrastructure built with custom software" },
    featured: [0, 6, 9, 10, 11],
    skills: [
      "Node.js",
      "Express.js",
      "Django",
      "FastAPI",
      "REST API",
      "Kafka",
      "React",
      "Redux",
      "JavaScript",
      "TypeScript",
      "Python",
      "MS SQL",
      "MongoDB",
      "PostgreSQL",
      "DynamoDB",
      "Elasticsearch",
    ],
  },
  {
    name: "Cloud & DevOps",
    summary: "Releasing applications in containers, automatically and repeatably.",
    proof: { value: "AWS", label: "hosts this website; its backend is built with Terraform and its releases run on GitHub Actions" },
    featured: [0, 1, 2, 3, 5],
    skills: ["Azure", "AWS", "Docker", "Kubernetes", "Rancher", "Terraform", "Jenkins", "GitHub Actions", "NGINX", "MS IIS", "PM2", "Git"],
  },
  { name: "Leadership", skills: ["Team Leadership & Mentoring", "Cross-functional Collaboration", "Project & Budget Management", "Bias for Action"] },
  { name: "Languages", skills: ["Turkish (Native)", "English (Professional)"] },
] as const;

export const awardsNote =
  "Cevdet İnci Incentive Awards are held across İnci Holding's group companies (5 sister companies, 9+ facilities); İnci GS Yuasa Stars is company-specific.";

export const awards = [
  { title: "Sustainability Business Awards", date: "2025", place: "İstanbul/TÜRKİYE", items: ["Finalist (Technology & AI Category)"] },
  { title: "Cevdet İnci Incentive Awards", date: "2025", place: "İzmir/TÜRKİYE", items: ["1st Place"] },
  { title: "İnci GS Yuasa Stars", date: "2025", place: "Manisa/TÜRKİYE", items: ["3rd Place"] },
  { title: "Cevdet İnci Incentive Awards", date: "2024", place: "İzmir/TÜRKİYE", items: ["1st Place", "Innovation Special Award"] },
  { title: "İnci GS Yuasa Stars", date: "2024", place: "Manisa/TÜRKİYE", items: ["1st Place"] },
  { title: "Cevdet İnci Incentive Awards", date: "2023", place: "İzmir/TÜRKİYE", items: ["1st Place"] },
] as const;

// Short resume-section summaries; each links to its full page via `slug` (details in publications.ts).
export const publications = [
  {
    slug: "energy-forecasting-battery-production-2026",
    graphLabel: "Energy Forecasting",
    title: "13th International European Conference on Interdisciplinary Scientific Research",
    date: "May 2026",
    place: "Tirana, ALBANIA",
    role: "Author | Researcher",
    topic:
      "ML regression models (XGBoost, LightGBM, GBM) forecasting electricity and compressed-air consumption on battery production lines, achieving R² up to 0.944 for short-term forecasts.",
  },
  {
    slug: "unified-namespace-mqtt-opc-ua-2024",
    graphLabel: "UNS with MQTT & OPC UA",
    title: "R&D & Innovation 2024",
    date: "Dec 2024",
    place: "Manisa, TÜRKİYE",
    role: "Author | Researcher",
    topic: "Data Integration for Industry 4.0 and IoT: Unified Namespace-Based Digital Transformation with MQTT, OPC UA, and Node.js.",
  },
  {
    slug: "fault-detection-poincare-ensemble-2021",
    graphLabel: "Process Fault Detection",
    title: "Human-Computer Interaction Optimization and Robotic Applications",
    date: "Jun 2021",
    place: "TÜRKİYE",
    role: "Author | Researcher",
    topic:
      "Fault Detection and Diagnosis in Process Control Systems using Machine Learning (ensemble learning) Methods from Poincaré Plot Measurements, improving classification accuracy to 89.5% on the Tennessee Eastman Process.",
  },
  {
    slug: "lstm-heart-sound-classification-2020",
    graphLabel: "Heart Sounds with LSTM",
    title: "International Medical Device Conference",
    date: "Nov 2020",
    place: "Antalya, TÜRKİYE",
    role: "Author | Researcher",
    topic:
      "Heart Sounds Analysis and Classification Based on Long-Short Term Memory: an LSTM model classifying phonocardiogram recordings into Normal, Murmur, Extrasystole, and Artifact categories with 79.0% accuracy (Journal of Intelligent Systems with Applications, 3(1), 2020).",
  },
  {
    slug: "ecg-fpga-digital-filter-design-2020",
    graphLabel: "ECG Filters on FPGA",
    title: "Journal of Intelligent Systems with Applications",
    date: "2020",
    place: "İzmir, TÜRKİYE",
    role: "Author | Researcher",
    topic:
      "Design and Implementation of Digital Filters for ECG Data Based on Field Programmable Gate Array and MATLAB: four digital filters (low-pass, high-pass, band-pass, band-stop) built on FPGA with MATLAB System Generator (3(1), 2020).",
  },
] as const;

export const certifications = [
  { title: '"Geleceği Sahipleniyoruz" Ciddi Oyunlar™ ile Geleceği Sahiplenen İnovasyon Projeleri', issuer: "41 North Business School", date: "Jul 2026" },
  { title: '"Geleceği Sahipleniyoruz" Blackbox Business Challenge™', issuer: "41 North Business School", date: "Jun 2026" },
  { title: "ISO 9001:2015 & IATF 16949:2016 Training", issuer: "KALMER Kalite Yönetim Merkezi", date: "Feb 2023" },
  { title: "ISO 9001:2015, ISO 14001:2015, ISO 45001:2018", issuer: "N-Sistem", date: "Nov 2021" },
  { title: "Hydraulics & Pneumatics Development and Adaptation Training (64 hours)", issuer: "Manisa Yunusemre Halk Eğitim Merkezi", date: "Feb 2020" },
  { title: "Database Management – SQL Development and Adaptation Training (56 hours)", issuer: "Manisa Yunusemre Halk Eğitim Merkezi", date: "Dec 2019" },
  { title: "Computer-Aided Design (AutoCAD) (160 hours)", issuer: "İzmir Halk Eğitim Merkezi", date: "Dec 2017" },
  { title: "Programmable Logic Control (PLC) (296 hours)", issuer: "İzmir Halk Eğitim Merkezi", date: "Dec 2017" },
] as const;

export const experience = [
  {
    title: "Digitalization & AI Supervisor",
    date: "Jan 2026 - Present",
    company: "İnci GS Yuasa / İnci Akü, Manisa/TÜRKİYE",
    // The job's card in the resume: one sentence, its scene (src/scenes/JourneyScene.tsx) and the
    // strongest results; every value must also be in the bullets
    summary: "Managing digitalization and AI projects in predictive maintenance, workplace safety, energy, finance and purchasing.",
    scene: "plants",
    results: [
      { value: "300+", label: "managed data channels and database connections" },
      { value: "15+", label: "process-improvement projects delivered in this role" },
      { value: "58.62%", label: "lower blood lead levels among workers (contributed to)" },
    ],
    // One project of the job as STAR+X, taken from the bullets; the result continues `metric`
    star: {
      name: "Making energy consumption visible",
      metric: "200+",
      steps: [
        "Electricity, water and natural-gas meters could not be read remotely, and consumption could not be monitored per machine.",
        "Monitor consumption per machine and per unit of product, and prepare the facility for ISO 50001 certification.",
        "The meters were converted to remote reading, the underlying database was built, and an energy dashboard integrated with SAP was developed.",
        "meters are read remotely. Consumption and carbon footprint are monitored on one dashboard, and the facility was prepared for ISO 50001 certification.",
        "Monitoring was made continuous with a compressed-air leak detection algorithm and energy forecasting models with an R² of up to 0.944.",
      ],
    },
    bullets: [
      "Leading OT digitalization and applied-AI strategy across 3 production facilities; managing a 2-person engineering team and coordinating across 10+ cross-functional departments. Delivered 15+ process-improvement projects since taking on the role.",
      "Scaled the OT data integration backbone to 300+ managed data channels and database connections (up from ~200) across PLC, SCADA, MES, and historian systems — integrating 36 new production lines/machines in 2026 alone (furnaces, mills, assembly, filling, and welding stations), surpassing the year's 20% connectivity target to reach 25.76% facility-wide machine coverage, and building a self-service OPC UA-based alerting platform that lets any user configure real-time custom alarms across all connected machines.",
      "Grew the applied-AI portfolio to 4 active predictive-maintenance/quality models and 25 AI-driven automation projects, including RAG-based knowledge systems and GenAI/multi-agent workflows (n8n, Microsoft Copilot, GPT, Claude) that cut day-long reporting cycles down to seconds; leading the AI Ambassador (AI Elçileri) program, driving every department to build and own its own AI agent.",
      "Deployed real-time air-quality/particulate monitoring in areas with high lead-dust exposure, contributing to a 58.62% reduction in workers' blood lead levels; also added real-time anomaly detection on production/utility systems that helped prevent a potential fire incident.",
      "As part of a team, deployed two YOLO-based computer-vision safety models: AI-ODS, which auto-stops robots when a person enters their work envelope, and AI-FDS, which uses real-time light-projection warnings to prevent forklift-pedestrian and forklift-forklift collisions at blind spots — sustaining zero workplace accidents for 4 consecutive years in the areas where they were deployed.",
      "Retrofitted 200+ electricity, water, and natural-gas meters to remote-reading, built the underlying database, and launched an energy dashboard visualizing machine-level consumption, per-unit-product energy use, and carbon footprint — integrated with SAP and preparing the facility for ISO 50001 certification.",
      "Built a compressed-air leak anomaly-detection algorithm fusing compressor pressure data, real-time MES production signals, and SAP machine-level production-confirmation data, enabling early leak intervention and reducing compressor energy consumption.",
      "Added ML-based energy forecasting driven by planned production volumes (XGBoost, LightGBM, GBM regression, R² up to 0.944), co-authored as peer-reviewed research at the 13th International European Conference on Interdisciplinary Scientific Research (Tirana, Albania, May 2026).",
      "Extended the scope beyond OT to finance and purchasing: built dashboards for gross margin, receivables, supplier aging, and cost savings, and deployed a ready-made AI purchasing agent, selected together with the team, to collect and compare supplier quotes.",
    ],
  },
  {
    title: "Senior Operational Technologies (OT) Engineer",
    date: "Dec 2022 - Dec 2025",
    company: "İnci GS Yuasa / İnci Akü, Manisa/TÜRKİYE",
    summary: "Built the Unified Namespace that lets every battery be traced from raw material to shipment.",
    scene: "trace",
    results: [
      { value: "19%", label: "higher operational efficiency" },
      { value: "90%", label: "faster response to customer data requests" },
    ],
    // One project of the job as STAR+X, taken from the bullets; the result continues `metric`
    star: {
      name: "Digitalizing reporting and quality monitoring",
      metric: "60%",
      steps: [
        "Machine data, test results and quality alerts could not be monitored on a shared screen, and reporting took a long time.",
        "Support end-to-end traceability with real-time reports and shorten reporting time.",
        "Power BI reports and custom dashboards were developed to show machine data, per-unit test results and SPC-based anomaly alerts.",
        "faster reporting was achieved, with annual savings of $156K.",
        "The same data structure was set up to keep feeding the facility's digital twin and the Digital Product Passport.",
      ],
    },
    bullets: [
      "Architected a Unified Namespace (UNS) unifying SAP, MES, and PLC/SCADA/DCS-based shop-floor equipment — over OPC UA, MQTT, Kafka, Profinet, EtherNet/IP, and CC-Link — with energy analyzers and third-party systems, establishing the facility's digital twin; led a 20-person team to give every battery full-lifecycle process and test traceability from raw material to shipment.",
      "Led the design and rollout of the OT network architecture; ran 80+ structured cybersecurity and disaster-recovery operations across VLAN segmentation, NAT, and industrial firewalls aligned to the ISA-95/Purdue model and IEC 62443 to safeguard production continuity and data security.",
      "Built a 46-channel, 156-database backbone (MS SQL, MongoDB, PostgreSQL) spanning all 3 production facilities on a custom Node.js/React/Redux/TypeScript stack with ETL/stream-processing pipelines, automating entirely manual shop-floor workflows to lift operational efficiency 19% and data reliability 14%, and cutting OEM/AFM customer data-request turnaround by 90%.",
      "Delivered end-to-end visibility via Power BI and custom dashboards showing real-time machine data, per-unit test results, and real-time SPC-based anomaly alerts — further strengthening the digital twin and powering the Digital Product Passport; accelerated reporting by 60%, saving $156K annually.",
    ],
  },
  {
    title: "Software Development / Automation Lead",
    date: "Jan 2022 - Nov 2022",
    company: "DVD Valves, Manisa/TÜRKİYE",
    summary: "Developed PLC and SCADA control for hydraulic butterfly valves used in international water projects, and added LoRa remote meter reading.",
    scene: "valve",
    results: [
      { value: "30%", label: "lower cost through in-house development" },
      { value: "68%", label: "lower unit cost (approximately)" },
    ],
    // One project of the job as STAR+X, taken from the bullets; the result continues `metric`
    star: {
      name: "Bringing smart irrigation hydrant modules in-house",
      metric: "68%",
      steps: [
        "The outsourced solution for the pre-charge and ultrasonic metering modules of a smart irrigation hydrant resulted in a high unit cost.",
        "Develop the modules in-house and reduce the unit cost.",
        "A 3-person core team was led within the TÜBİTAK TEYDEB 1501 program, and embedded software and desktop and mobile applications were developed.",
        "lower unit cost was achieved (approximate value).",
        "After-sales technical support was brought fully in-house.",
      ],
    },
    bullets: [
      "Developed a PLC-controlled hydraulic butterfly valve control system with a Modbus TCP-based SCADA platform for international water projects (Italy: 8×Ø700mm, Dubai: 2×Ø1400/Ø1500mm, Colombia: 2×Ø700mm); completed FAT/SAT testing. Brought development in-house instead of outsourcing, cutting costs by 30% ($80k saved).",
      "As project lead overseeing the ~₺3.5M TÜBİTAK TEYDEB 1501 budget, led a 3-person core team (coordinating cross-departmental contributors across the project's 9+-person team) building the embedded software and desktop/mobile applications for the pre-charge and ultrasonic metering modules of a smart irrigation hydrant system, cutting unit cost by ~68% versus the outsourced solution and bringing after-sales technical support fully in-house.",
      "TÜBİTAK 2209-B industrial consultant (smart agricultural valve project, No. 119B412103138): added LoRa-based remote meter reading.",
    ],
  },
  {
    title: "Software Development / Automation Engineer",
    date: "Jul 2018 - Dec 2021",
    company: "DVD Valves, Manisa/TÜRKİYE",
    summary: "Designed two autonomous welding robots that cut the welding cycle time by 60%.",
    scene: "welder",
    results: [
      { value: "23%", label: "fewer sealing-related quality defects" },
      { value: "10+", label: "machines with a higher automation level" },
    ],
    // One project of the job as STAR+X, taken from the bullets; the result continues `metric`
    star: {
      name: "Automating the welding process",
      metric: "60%",
      steps: [
        "Cycle time and quality defects in the welding of a sealing-critical zone required improvement.",
        "Shorten the cycle time and ensure a robust, consistent weld quality.",
        "Two autonomous welding robots with PLC/HMI control were designed.",
        "shorter welding cycle was achieved, and sealing-related quality defects fell by 23%.",
        "Production and maintenance became visible in real time and across departments through MES and ERP integration.",
      ],
    },
    bullets: [
      "Designed two autonomous welding robots with PLC/HMI control to deliver a robust, high-quality weld in a sealing-critical zone, cutting welding cycle time by 60% and reducing sealing-related quality defects by 23%.",
      "Enabled real-time monitoring via the Focas library for CNC machines and OPC UA for PLC-based equipment, with REST API-based data collection and historical data logging.",
      "Modernized outdated, manually-operated control panels and revised PLC software for 10+ production-floor machines (blower test systems, sealing test units with an MS SQL-based desktop application, rubber press, sizing, polishing robot, saw, radial drill, and sandblasting), upgrading their automation level.",
      "Enabled real-time, cross-department visibility into production and maintenance operations through MES and ERP integration.",
    ],
  },
  {
    title: "Part-Time Project Engineer",
    date: "Jul 2017 - Jun 2018",
    company: "DİMES, İzmir/TÜRKİYE",
    summary: "Turned a fully manual PET bottle line into an autonomous conveyor system.",
    scene: "bottles",
    results: [],
    // One project of the job as STAR+X, taken from the bullets; the result continues `metric`
    star: {
      name: "Automating a PET bottle line",
      metric: "",
      steps: [
        "The PET bottle production line was controlled entirely manually.",
        "Convert the line into a system that runs autonomously.",
        "A PLC-based control panel was designed, and the conveyor system was automated.",
        "The line moved from manual control to fully autonomous operation.",
        "PLC-SCADA software developed for the mixing tanks provided traceability and digitalized reporting and quality processes.",
      ],
    },
    bullets: [
      "Transitioned a fully manual PET bottle production line to a fully autonomous conveyor system, designing the PLC-based control panel.",
      "Developed PLC-SCADA software for mixing tank control, enabling full traceability and digitizing reporting and quality processes, supporting faster detection and root-cause analysis of quality deviations.",
    ],
  },
] as const;

export const education = [
  {
    title: "MSc. in Electrical & Electronics Engineering",
    date: "Sep 2019 - Jun 2022",
    school: "İzmir Katip Çelebi University, İzmir/TÜRKİYE",
    gpa: "3.64/4.00 (100% English-Medium Program)",
    thesisUrl: "https://hdl.handle.net/11469/3001",
    coursework: "Statistical Process Control | Data Acquisition and Control | Applied Machine Learning | Artificial Neural Networks.",
    thesis: "Fault Detection and Diagnosis of the Tennessee Eastman Process Using Statistical Analysis and Machine Learning Methods from Poincaré Plot Measurements.",
  },
  {
    title: "BSc. in Electrical & Electronics Engineering",
    date: "Sep 2014 - Jul 2019",
    school: "İzmir Katip Çelebi University, İzmir/TÜRKİYE",
    gpa: "3.14/4.00 (100% English-Medium Program)",
    coursework: "Process Control and Instrumentation | Optimization in Engineering | Industrial Automation | Signals and Systems.",
    thesis: "Design of a Cylindrical Welding and Polishing Machine with PLC-Based HMI Control.",
  },
] as const;

// Each service starts from a need of the plant; every result must also be in the experience above (a test checks it)
export const services = [
  {
    icon: "cpu",
    need: "Data is held in disconnected systems.",
    title: "OT Digitalization & Unified Namespace",
    description: "Machines, SCADA, MES and ERP come together in one secure data infrastructure, so every decision rests on the same data.",
    scope: [
      "Review of existing systems and protocols",
      "Machine connectivity over OPC UA and MQTT",
      "Unified Namespace architecture on a network aligned to IEC 62443",
    ],
    result: { value: "14%", label: "increase in data reliability" },
  },
  {
    icon: "cloud-check",
    need: "Reporting and follow-up processes are labor-intensive.",
    title: "Applied AI & GenAI Automation",
    description: "AI agents take over repetitive reporting and follow-up work, and models give early notice of failures and quality deviations.",
    scope: [
      "Selection of the processes worth automating",
      "AI agents and knowledge systems that work with company data",
      "Predictive-maintenance and quality models",
    ],
    result: { value: "60%", label: "faster reporting" },
  },
  {
    icon: "server",
    need: "Workplace safety risks cannot be detected in advance.",
    title: "Computer Vision for Workplace Safety",
    description: "Cameras detect people in hazardous areas; the robot stops automatically and forklift drivers are warned at blind spots.",
    scope: [
      "Risk analysis of the area and camera placement",
      "Detection model adapted to the plant",
      "Connection to robots and warning systems",
    ],
    result: { value: "4", label: "consecutive years without workplace accidents in the areas where the systems were deployed" },
  },
  {
    icon: "book",
    need: "Energy consumption cannot be monitored per machine.",
    title: "Energy & Sustainability Analytics",
    description: "Consumption is monitored per machine and per product, and leaks and deviations are found early.",
    scope: [
      "Conversion of meters to remote reading",
      "Energy and carbon footprint dashboards",
      "Consumption forecasts and support for ISO 50001 preparation",
    ],
    result: { value: "200+", label: "electricity, water and natural-gas meters converted to remote reading" },
  },
  {
    icon: "code",
    need: "Off-the-shelf software does not meet process requirements.",
    title: "Custom Software & Cloud",
    description: "Web applications are developed around the plant's own processes and connected to its existing systems.",
    scope: [
      "Requirements analysis and interface design",
      "Live dashboards, workflows and integrations",
      "Automated releases, on site or in the cloud",
    ],
    result: { value: "19%", label: "higher operational efficiency in shop-floor workflows" },
  },
] as const;

// Short answers that stand on their own: search and answer engines quote them (FAQPage in src/seo/site.ts).
// General explanations plus facts that the site already states; no figures, they belong to the resume.
export const faq = [
  {
    question: "Who is Emre Çancıoğlu?",
    answer: "Emre Çancıoğlu is a Digitalization & AI Supervisor at İnci GS Yuasa (İnci Akü) in Manisa, Türkiye, and an electrical and electronics engineer (MSc). Areas of work are the digitalization of operational technology (OT), Unified Namespace architecture, predictive maintenance, computer vision for workplace safety and AI agents in manufacturing.",
  },
  {
    question: "What is a Unified Namespace?",
    answer: "A Unified Namespace (UNS) is a central, live data structure in which every system of a plant publishes its data under a defined address and reads what it needs. Machines, SCADA, MES and ERP are each connected once instead of point to point. It does not replace these systems; it gives them one shared and verified source of data.",
  },
  {
    question: "Can older machines be connected to a digital data infrastructure?",
    answer: "In most cases, yes, without replacing the machine. If the controller offers a suitable interface, data is read over protocols such as OPC UA or Modbus. If the machine is controlled manually, its control panel and PLC software are renewed first. CNC machines can be read through the manufacturer's library, for example Focas.",
  },
  {
    question: "How is a production (OT) network protected against cyberattacks?",
    answer: "The network is divided into zones: production cells are placed in separate VLANs, servers on their own level, and the office network behind a buffer zone (DMZ). Firewalls permit only defined connections. The ISA-95/Purdue model and IEC 62443 provide the framework, and disaster recovery safeguards production after an incident.",
  },
  {
    question: "How does predictive maintenance work?",
    answer: "Sensor data such as vibration, temperature or pressure is monitored continuously, and a model learns the normal behavior of the machine. When the data deviates from it, the responsible team is informed before a breakdown occurs, so maintenance can be planned instead of being carried out during an unplanned stoppage.",
  },
  {
    question: "How does computer vision improve workplace safety?",
    answer: "Cameras monitor a hazardous area, and a detection model recognizes people and vehicles in real time. When a person enters a robot's work area, the robot stops automatically. At blind spots, light projections warn forklift drivers and pedestrians. These systems complement the existing safety equipment.",
  },
  {
    question: "How can energy consumption be monitored per machine?",
    answer: "Electricity, water and natural-gas meters are converted to remote reading, and their data is combined with production data in one database. This shows the consumption per machine and per unit of product, reveals leaks and deviations early, and supports the preparation for ISO 50001.",
  },
  {
    question: "Where should a digital transformation project begin?",
    answer: "It should begin with one clear need rather than with a technology. The existing systems and data are reviewed, a measurable target is agreed, and the solution is piloted on a single line or process. Only a pilot that reaches its target is extended to the other lines.",
  },
] as const;
