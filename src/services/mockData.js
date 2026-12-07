/**
 * Mock Data for CarePulse Nursing Consultancy
 * Provides standard healthcare service catalog, nurse profiles,
 * job listings, initial patients in the workflow, and available agents.
 */

export const NURSING_SERVICES = [
  {
    id: "srv-1",
    name: "Post-Surgical & Wound Management",
    category: "Critical & Post-Operative Care",
    shortDescription: "Specialized post-operative recovery, aseptic surgical wound dressing, drain management, and complication prevention.",
    fullDescription: "Our certified surgical nurses provide clinical-grade wound debridement, vacuum-assisted closure (VAC) dressing, suture/staple removal, pain management protocols, and infection surveillance in the comfort of your home.",
    features: [
      "Aseptic dressing changes & wound healing monitoring",
      "Surgical drain & catheter care (Foley, Ryle's tube)",
      "Medication administration & IV antibiotic therapy",
      "Early mobilization & post-operative vital monitoring"
    ],
    recommendedFor: "Post-operative hospital discharges, orthopedic surgery recovery, and complex surgical wounds.",
    icon: "Activity"
  },
  {
    id: "srv-2",
    name: "ICU & High-Dependency Home Care",
    category: "Critical & Post-Operative Care",
    shortDescription: "Continuous critical care nursing for ventilator-dependent or tracheostomized patients requiring intensive monitoring.",
    fullDescription: "Delivering hospital-grade ICU interventions at home. Our critical care nurses are trained in invasive and non-invasive ventilation, ABG interpretation, tracheostomy suctioning, central line infusions, and emergency resuscitation.",
    features: [
      "Ventilator (BIPAP/CPAP) and oxygen therapy management",
      "Tracheostomy tube care & deep airway suctioning",
      "Continuous multipara telemetry vital signs logging",
      "Infusion pump operation & emergency medication titration"
    ],
    recommendedFor: "Patients transitioning from hospital ICU, comatose patients, ALS, stroke recovery, and severe pulmonary disease.",
    icon: "HeartPulse"
  },
  {
    id: "srv-3",
    name: "Elderly & Geriatric Nursing Care",
    category: "Elderly & Geriatric Care",
    shortDescription: "Compassionate, patient-centered long-term care focusing on mobility, dignity, fall prevention, and chronic condition supervision.",
    fullDescription: "Tailored for senior citizens requiring assisted living or skilled nursing. We focus on enhancing quality of life, cognitive stimulation for dementia/Alzheimer's patients, medication compliance, pressure ulcer prevention, and gentle nutrition assistance.",
    features: [
      "24/7 or shift-based compassionate senior assistance",
      "Fall risk assessment & mobility support with walking aids",
      "Strict schedule adherence for polypharmacy medications",
      "Bed sore prevention, position turning & personal hygiene"
    ],
    recommendedFor: "Senior citizens living independently, Alzheimer's/Dementia patients, Parkinson's disease, and general frailty.",
    icon: "Users"
  },
  {
    id: "srv-4",
    name: "Palliative & Hospice Nursing Care",
    category: "Specialized Medical Nursing",
    shortDescription: "Empathetic, holistic palliative support focusing on comfort, pain alleviation, emotional reassurance, and family guidance.",
    fullDescription: "Our palliative care specialists work alongside treating oncologists and physicians to offer pain management, symptom relief, emotional and spiritual counseling, and dignified end-of-life care in serene home settings.",
    features: [
      "Specialized oncological pain management & titration",
      "Comfort-focused symptom control (nausea, dyspnea, anxiety)",
      "Bereavement and psychosocial support for patient & family",
      "Dignified personal hygiene, grooming, and bed care"
    ],
    recommendedFor: "Patients with terminal illness, advanced stage cancer, end-stage organ failure, and chronic degenerative disorders.",
    icon: "ShieldAlert"
  },
  {
    id: "srv-5",
    name: "Pediatric & Neonatal Specialized Care",
    category: "Pediatric & Neonatal Care",
    shortDescription: "Skilled neonatal and pediatric nurses delivering gentle, expert clinical attention for newborns, infants, and young children.",
    fullDescription: "From preterm newborn care, phototherapy monitoring, and feeding therapy to pediatric chronic disease management (such as asthma, congenital anomalies, or post-pediatric surgery recovery).",
    features: [
      "Preterm infant monitoring & kangaroo mother care guidance",
      "Phototherapy for neonatal hyperbilirubinemia at home",
      "Pediatric medication calculation & gentle injection administration",
      "Growth monitoring, developmental tracking & parent coaching"
    ],
    recommendedFor: "Newborns discharged from NICU, preterm infants, infants requiring specialized formula/tube feeding, and sick toddlers.",
    icon: "Baby"
  },
  {
    id: "srv-6",
    name: "Infusion Therapy & IV Antibiotic Administration",
    category: "Specialized Medical Nursing",
    shortDescription: "Expert in-home intravenous therapy, port-a-cath flushing, chemotherapy follow-up infusions, and parenteral nutrition.",
    fullDescription: "Administered strictly by IV-certified registered nurses following sterile protocol. We handle peripheral line insertion, PICC line dressings, blood transfusions (under physician orders), and continuous antibiotic or electrolyte infusions.",
    features: [
      "Safe peripheral intravenous cannulation (IV line insertion)",
      "PICC and central venous catheter flush & sterile dressing",
      "IV fluid hydration, electrolyte replenishment & antibiotic cycles",
      "Anaphylaxis risk assessment & emergency drug kit readiness"
    ],
    recommendedFor: "Patients prescribed long-term IV antibiotics, dehydration, parenteral nutrition (TPN), or outpatient therapies.",
    icon: "Syringe"
  },
  {
    id: "srv-7",
    name: "Chronic Disease & Diabetes Supervision",
    category: "Specialized Medical Nursing",
    shortDescription: "Systematic monitoring of vital parameters, insulin titration, dietary compliance, and preventive clinical checks.",
    fullDescription: "A proactive clinical program for individuals managing diabetes mellitus, hypertension, cardiac failure, or chronic kidney disease. We help avoid hospital readmissions through disciplined routine monitoring.",
    features: [
      "Capillary blood glucose testing & sliding-scale insulin dosing",
      "Blood pressure, ECG spot-check & oxygen saturation profiling",
      "Diabetic foot screening & preventive ulcer care",
      "Dietary adherence counseling and lifestyle coaching"
    ],
    recommendedFor: "Type 1 & 2 Diabetes, hypertensive crises recovery, congestive heart failure, and dialysis patients.",
    icon: "CheckCircle"
  },
  {
    id: "srv-8",
    name: "Rehabilitation & Bedside Attendant Care",
    category: "Elderly & Geriatric Care",
    shortDescription: "Active physical recovery, transfer assistance, passive range-of-motion exercises, and round-the-clock bedside nursing.",
    fullDescription: "Designed for patients recuperating from neurological events such as stroke, spinal injuries, or polytrauma. Our nurses and trained medical attendants work in synergy to foster progressive independence.",
    features: [
      "Assistance with wheelchair transfers and gait training",
      "Range of motion (ROM) physiotherapy exercise supervision",
      "Personal hygiene, bed baths, and nutritional feeding",
      "Psychological encouragement & cognitive rehabilitation exercises"
    ],
    recommendedFor: "Post-stroke hemiplegia, paraplegia, orthopedic trauma recovery, and bedridden patient rehabilitation.",
    icon: "UserCheck"
  }
];

export const SERVICE_CATEGORIES = [
  "All",
  "Critical & Post-Operative Care",
  "Elderly & Geriatric Care",
  "Specialized Medical Nursing",
  "Pediatric & Neonatal Care"
];

export const HEALTHCARE_PROFESSIONALS = [
  {
    id: "nurse-1",
    name: "Sister Anjali Sharma",
    qualification: "B.Sc Nursing, Critical Care Fellowship",
    experience: "9+ Years Experience",
    specialization: "ICU & High-Dependency Nursing",
    photo: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
    description: "Former Senior ICU In-charge with extensive expertise in mechanical ventilation, tracheostomy management, and hemodynamic monitoring."
  },
  {
    id: "nurse-2",
    name: "Sister Priya Menon",
    qualification: "M.Sc Nursing (Geriatric Care)",
    experience: "7+ Years Experience",
    specialization: "Geriatric & Dementia Care",
    photo: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=600&q=80",
    description: "Dedicated geriatric specialist known for compassionate dementia care, fall prevention strategies, and personalized elder assistance."
  },
  {
    id: "nurse-3",
    name: "Brother Rahul Verma",
    qualification: "B.Sc Nursing, Certified Wound Specialist",
    experience: "8+ Years Experience",
    specialization: "Surgical & Advanced Wound Care",
    photo: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80",
    description: "Specialized in post-surgical incision recovery, negative pressure wound therapy (VAC), and stoma / catheter management."
  },
  {
    id: "nurse-4",
    name: "Sister Divya Nair",
    qualification: "Post-Basic B.Sc Nursing, Neonatal Certificate",
    experience: "6+ Years Experience",
    specialization: "Pediatric & Neonatal Care",
    photo: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=600&q=80",
    description: "Gentle and attentive neonatal nursing officer specializing in preterm infant care, pediatric medication, and mother guidance."
  }
];

export const SAMPLE_JOBS = [
  {
    id: "job-101",
    title: "Critical Care Home Nurse (ICU)",
    organization: "CarePulse Home Healthcare Division",
    location: "Hyderabad (On-Site & In-Home)",
    type: "Full-time",
    qualification: "B.Sc Nursing / GNM with ICU experience",
    experience: "2-5 Years",
    salary: "₹38,000 - ₹48,000 / month + Shift Allowances",
    description: "Looking for dedicated ICU nurses to oversee critical care patients at home. Requires expertise in ventilators, infusion pumps, and tracheostomies.",
    postedDate: "2026-11-10"
  },
  {
    id: "job-102",
    title: "Geriatric & Senior Care Nurse",
    organization: "SilverHaven Elderly Care & Rehabilitation",
    location: "Hyderabad (Day / Night Shifts)",
    type: "Full-time",
    qualification: "GNM / B.Sc Nursing",
    experience: "1-3 Years",
    salary: "₹30,000 - ₹38,000 / month",
    description: "Provide compassionate nursing and supervision to elderly patients, monitoring vitals, managing medication schedules, and assisting mobility.",
    postedDate: "2026-11-12"
  },
  {
    id: "job-103",
    title: "Surgical & Wound Care Specialist",
    organization: "MetroHealth Orthopedic & Surgical Center",
    location: "Hyderabad (In-Home Visits)",
    type: "Contract / Per-Visit",
    qualification: "B.Sc Nursing with Wound Care Certification",
    experience: "3+ Years",
    salary: "₹800 - ₹1,400 / visit",
    description: "Manage post-operative dressings, suture removal, and sterile wound care for post-orthopedic and abdominal surgery discharges.",
    postedDate: "2026-11-14"
  },
  {
    id: "job-104",
    title: "Pediatric & Neonatal Home Care Nurse",
    organization: "LittleStars Pediatric Healthcare",
    location: "Hyderabad (Flexible Shifts)",
    type: "Part-time",
    qualification: "B.Sc Nursing / Pediatric Specialty",
    experience: "2+ Years",
    salary: "₹32,000 - ₹40,000 / month",
    description: "Provide skilled care for neonates, preterm babies, and pediatric patients with chronic respiratory or feeding needs.",
    postedDate: "2026-11-15"
  },
  {
    id: "job-105",
    title: "IV Infusion & Phlebotomy Field Nurse",
    organization: "CarePulse Diagnostics & Infusion Clinic",
    location: "Hyderabad (Day Shift)",
    type: "Full-time",
    qualification: "GNM / B.Sc Nursing, Valid Registration",
    experience: "1-4 Years",
    salary: "₹28,000 - ₹35,000 / month + Travel Fuel Allowance",
    description: "Conduct home IV antibiotic administrations, PICC line flushes, blood sample collections, and hydration infusions.",
    postedDate: "2026-11-17"
  }
];

export const AVAILABLE_AGENTS = [
  {
    id: "agt-1",
    name: "Staff Nurse Rajesh K.",
    agentId: "CP-AGT-01",
    qualification: "B.Sc Nursing, BLS/ACLS Certified",
    specialization: "Critical & Post-Operative Care",
    experience: "5 Years",
    phone: "+91 98765 43210",
    rating: "4.9 / 5.0",
    status: "Available",
    shiftPreference: "Morning / 12-Hour Day"
  },
  {
    id: "agt-2",
    name: "Sister Sunita Patel",
    agentId: "CP-AGT-02",
    qualification: "GNM, Geriatric Care Trained",
    specialization: "Elderly & Chronic Disease Care",
    experience: "6 Years",
    phone: "+91 98765 43211",
    rating: "4.8 / 5.0",
    status: "Available",
    shiftPreference: "24-Hour Residential / Night"
  },
  {
    id: "agt-3",
    name: "Staff Nurse Arun Varghese",
    agentId: "CP-AGT-03",
    qualification: "B.Sc Nursing, ICU Specialist",
    specialization: "Tracheostomy & Ventilator Care",
    experience: "7 Years",
    phone: "+91 98765 43212",
    rating: "5.0 / 5.0",
    status: "Available",
    shiftPreference: "12-Hour Night Shift"
  },
  {
    id: "agt-4",
    name: "Sister Neha Kapoor",
    agentId: "CP-AGT-04",
    qualification: "M.Sc Nursing, Pediatric Certified",
    specialization: "Neonatal & Pediatric Home Nursing",
    experience: "4 Years",
    phone: "+91 98765 43213",
    rating: "4.9 / 5.0",
    status: "Available",
    shiftPreference: "Day Shift (8 AM - 4 PM)"
  }
];

export const INITIAL_PATIENTS = [
  {
    id: "PT-1001",
    userId: "usr-101",
    patientName: "Rameshwar Dayal",
    phone: "+91 98230 11223",
    address: "B-402, Sunshine Heights, Powai, Mumbai - 400076",
    purpose: "Post-Surgical Care",
    description: "Underwent total knee replacement 3 days ago. Needs daily sterile dressing, drain check, and assistance with supervised mobility.",
    treatmentTime: "Morning 09:00 AM (Daily 2 Hours)",
    requestDate: "2026-11-18 10:30 AM",
    status: "Pending Approval",
    requestStatus: "Pending Approval",
    paymentStatus: "Not Initiated",
    assignmentStatus: "Not Assigned",
    paymentAmount: null,
    numericAmount: 0,
    paymentDescription: "",
    paymentDueDate: null,
    paymentDate: null,
    transactionId: null,
    paymentMethod: null,
    rejectionReason: "",
    acceptedDate: null,
    rejectedDate: null,
    history: [
      { date: "2026-11-18 10:30 AM", action: "Patient Request Submitted via Website Contact Form", actor: "Patient" }
    ],
    assignedAgent: null,
    adminNotes: ""
  },
  {
    id: "PT-1002",
    userId: "usr-101",
    patientName: "Kamla Devi Singhania",
    phone: "+91 97110 44556",
    address: "Flat 12, Green Park Avenue, Indiranagar, Bengaluru - 560038",
    purpose: "Elderly Care",
    description: "82-year-old patient with mild Alzheimer's. Requires full day assistance, medication adherence, and fall prevention.",
    treatmentTime: "12-Hour Day Shift (8:00 AM - 8:00 PM)",
    requestDate: "2026-11-17 02:15 PM",
    status: "Payment Pending",
    requestStatus: "Payment Pending",
    paymentStatus: "Payment Pending",
    assignmentStatus: "Not Assigned",
    paymentAmount: "₹14,500",
    numericAmount: 14500,
    paymentDescription: "12-Hour Day Shift Geriatric Care advance care deposit",
    paymentDueDate: "2026-11-25",
    paymentRequestDate: "2026-11-17 03:50 PM",
    paymentDate: null,
    transactionId: null,
    paymentMethod: null,
    rejectionReason: "",
    acceptedDate: "2026-11-17 03:45 PM",
    rejectedDate: null,
    history: [
      { date: "2026-11-17 02:15 PM", action: "Patient Request Submitted via Website", actor: "Patient" },
      { date: "2026-11-17 03:45 PM", action: "Clinical Administrator accepted the care request", actor: "Admin" },
      { date: "2026-11-17 03:50 PM", action: "Payment Request of ₹14,500 sent to Patient", actor: "Admin" }
    ],
    assignedAgent: null,
    adminNotes: "Discharge summary received on WhatsApp. Son confirmed day shift preference."
  },
  {
    id: "PT-1003",
    userId: "usr-101",
    patientName: "Vikramaditya Bose",
    phone: "+91 98301 99887",
    address: "Sector 45, Near Golf Course Road, Gurugram - 122003",
    purpose: "ICU at Home",
    description: "Post-stroke patient with tracheostomy tube requiring regular suctioning, tube feeding, and position alteration.",
    treatmentTime: "24-Hour Continuous Nursing Care",
    requestDate: "2026-11-16 09:00 AM",
    status: "Payment Successful",
    requestStatus: "Payment Successful",
    paymentStatus: "Payment Successful",
    assignmentStatus: "Ready for Assignment",
    paymentAmount: "₹28,000",
    numericAmount: 28000,
    paymentDescription: "24-Hour Continuous Critical ICU Care deposit",
    paymentDueDate: "2026-11-20",
    paymentRequestDate: "2026-11-16 02:00 PM",
    paymentDate: "2026-11-16 05:00 PM",
    transactionId: "TXN-98234410",
    paymentMethod: "UPI / NetBanking",
    rejectionReason: "",
    acceptedDate: "2026-11-16 01:30 PM",
    rejectedDate: null,
    history: [
      { date: "2026-11-16 09:00 AM", action: "Patient Request Submitted via Website", actor: "Patient" },
      { date: "2026-11-16 01:30 PM", action: "Request accepted and approved by Clinical Supervisor", actor: "Admin" },
      { date: "2026-11-16 02:00 PM", action: "Payment request of ₹28,000 sent", actor: "Admin" },
      { date: "2026-11-16 05:00 PM", action: "Payment verified: TXN-98234410 (₹28,000 via UPI)", actor: "Payment Gateway" }
    ],
    assignedAgent: null,
    adminNotes: "Ready for agent allocation. Requires critical-care certified nurse."
  },
  {
    id: "PT-1004",
    userId: "usr-101",
    patientName: "Meenakshi Sundaram",
    phone: "+91 94440 33221",
    address: "24/B, Gandhi Nagar, Adyar, Chennai - 600020",
    purpose: "Infusion / IV Therapy",
    description: "Prescribed 7-day course of IV Ceftriaxone antibiotic through peripheral line for severe urinary tract infection.",
    treatmentTime: "Evening 06:00 PM (Daily 1 Hour)",
    requestDate: "2026-11-15 11:20 AM",
    status: "Nurse Assigned",
    requestStatus: "Nurse Assigned",
    paymentStatus: "Payment Successful",
    assignmentStatus: "Nurse Assigned",
    paymentAmount: "₹8,500",
    numericAmount: 8500,
    paymentDescription: "7-day daily sterile IV antibiotic administration",
    paymentDueDate: "2026-11-18",
    paymentRequestDate: "2026-11-15 12:45 PM",
    paymentDate: "2026-11-15 01:30 PM",
    transactionId: "TXN-77319022",
    paymentMethod: "Credit Card (Online)",
    rejectionReason: "",
    acceptedDate: "2026-11-15 12:30 PM",
    rejectedDate: null,
    history: [
      { date: "2026-11-15 11:20 AM", action: "Request submitted via Website", actor: "Patient" },
      { date: "2026-11-15 12:30 PM", action: "Request accepted by Admin", actor: "Admin" },
      { date: "2026-11-15 12:45 PM", action: "Payment request of ₹8,500 sent", actor: "Admin" },
      { date: "2026-11-15 01:30 PM", action: "Payment verified: TXN-77319022 (₹8,500)", actor: "Payment Gateway" },
      { date: "2026-11-15 02:00 PM", action: "Assigned to Staff Nurse Rajesh K. (CP-AGT-01)", actor: "Admin" }
    ],
    assignedAgent: {
      id: "agt-1",
      name: "Staff Nurse Rajesh K.",
      agentId: "CP-AGT-01",
      phone: "+91 98765 43210",
      assignedAt: "2026-11-15 02:00 PM"
    },
    adminNotes: "Assigned Rajesh. Day 4 of 7 completed smoothly."
  }
];

export const INITIAL_JOB_APPLICATIONS = [
  {
    id: "APP-501",
    jobId: "job-101",
    jobTitle: "Critical Care Home Nurse (ICU)",
    candidateName: "Pooja Deshmukh",
    phone: "+91 98200 44551",
    email: "pooja.deshmukh@email.com",
    qualification: "B.Sc Nursing, ACLS Certified",
    experience: "4 Years ICU experience at Fortis",
    location: "Hyderabad",
    resumeFileName: "Pooja_Deshmukh_Resume.pdf",
    applicationDate: "2026-11-16 03:20 PM",
    status: "Shortlisted"
  },
  {
    id: "APP-502",
    jobId: "job-102",
    jobTitle: "Geriatric & Senior Care Nurse",
    candidateName: "Santosh Kumar",
    phone: "+91 97401 22334",
    email: "santosh.k98@email.com",
    qualification: "GNM (General Nursing & Midwifery)",
    experience: "2.5 Years eldercare experience",
    location: "Hyderabad",
    resumeFileName: "Santosh_Kumar_CV.pdf",
    applicationDate: "2026-11-17 11:10 AM",
    status: "Under Review"
  },
  {
    id: "APP-503",
    jobId: "job-103",
    jobTitle: "Surgical & Wound Care Specialist",
    candidateName: "Monika Sen",
    phone: "+91 98112 77889",
    email: "monika.sen@email.com",
    qualification: "B.Sc Nursing, Wound Care Dipl.",
    experience: "5 Years post-op surgical ward",
    location: "Hyderabad",
    resumeFileName: "Monika_Sen_Credential_Doc.pdf",
    applicationDate: "2026-11-18 09:45 AM",
    status: "Submitted"
  }
];
