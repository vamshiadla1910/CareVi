/* Static content for the services module (moved out of its components; the values are unchanged). */
import { Stethoscope, ShowerHead, Syringe, BedDouble, MonitorCog, ChartLine, HeartHandshake, Siren } from 'lucide-react';

// Used by HomeServices.jsx
export const HOME_SERVICES = [
  {
    id: 1,
    tag: "Post-operative care",
    title: "Post-Surgical & Wound Management",
    sub: "Wound & surgical recovery",
    img: "/assets/images/svc-procedures-dressing.jpg",
    points: [
      "Aseptic dressing changes & wound healing monitoring",
      "Surgical drain & catheter care (Foley, Ryle's tube)",
      "Medication administration & IV antibiotic therapy",
    ],
    detail:
      "Our certified surgical nurses provide clinical-grade wound debridement, dressing, suture removal, pain management and infection surveillance at home.",
    inclusions: [
      "Aseptic dressing changes & wound healing monitoring",
      "Surgical drain & catheter care (Foley, Ryle's tube)",
      "Medication administration & IV antibiotic therapy",
      "Early mobilization & post-operative vital monitoring",
    ],
    suited: "Post-operative discharges, orthopedic recovery and complex surgical wounds.",
    badge: "CRITICAL & POST-OPERATIVE CARE",
  },
  {
    id: 2,
    tag: "Post-operative care",
    title: "ICU & High-Dependency Home Care",
    sub: "Critical care at home",
    img: "/assets/images/svc-health-monitoring.jpg",
    points: [
      "Ventilator (BIPAP / CPAP) and oxygen therapy management",
      "Tracheostomy care & suctioning",
      "Continuous vitals, SpO2 & cardiac monitoring",
    ],
    detail:
      "Hospital-level ICU care at home with trained critical-care nurses, ventilator management and 24/7 vitals monitoring.",
    inclusions: [
      "Ventilator (BIPAP / CPAP) and oxygen therapy management",
      "Tracheostomy care & suctioning",
      "Continuous vitals, SpO2 & cardiac monitoring",
      "Doctor coordination & emergency escalation",
    ],
    suited: "Patients discharged from ICU, ventilator-dependent patients and high-dependency cases.",
    badge: "CRITICAL & ICU CARE",
  },
  {
    id: 3,
    tag: "Elderly & geriatric care",
    title: "Elderly & Geriatric Nursing Care",
    sub: "Dignity, mobility, comfort",
    img: "/assets/images/svc-bedridden-care.jpg",
    points: [
      "24/7 or shift-based compassionate senior assistance",
      "Fall-prevention & mobility training",
      "Diabetes, BP & chronic condition monitoring",
    ],
    detail:
      "Compassionate, dignified care for elders — daily assistance, mobility support, chronic disease monitoring and companionship.",
    inclusions: [
      "24/7 or shift-based compassionate senior assistance",
      "Fall-prevention & mobility training",
      "Diabetes, BP & chronic condition monitoring",
      "Medication reminders & daily routine support",
    ],
    suited: "Elderly parents living alone, post-stroke recovery and dementia / Parkinson's care.",
    badge: "ELDERLY & GERIATRIC CARE",
  },
  {
    id: 4,
    tag: "Specialized medical nursing",
    title: "Palliative & Hospice Nursing Care",
    sub: "Comfort & family support",
    img: "/assets/images/svc-equipment-oxygen.jpg",
    imgPos: "center 6%", // faces sit in the top part of this photo — keep them in the short card image
    points: [
      "Specialized oncological pain management & titration",
      "Symptom control: nausea, breathlessness, anxiety",
      "Emotional & spiritual reassurance",
    ],
    detail:
      "Gentle palliative care focused on pain relief, comfort, dignity and family support during serious illness.",
    inclusions: [
      "Specialized oncological pain management & titration",
      "Symptom control: nausea, breathlessness, anxiety",
      "Emotional & spiritual reassurance",
      "Family counselling & end-of-life support",
    ],
    suited: "Cancer care, advanced illness, chronic pain and end-of-life comfort care.",
    badge: "PALLIATIVE & HOSPICE CARE",
  },
];

// Used by Services.jsx
/**
 * Home care nursing services — the 8 main categories and their sub-services.
 * `points` = 3 highlights shown on the card; `inclusions` = full sub-service list shown in View Details.
 */
export const SERVICES_CATALOG = [
  {
    id: 1,
    icon: Stethoscope,
    tone: "teal",
    tag: "Vital signs",
    title: "Patient Assessment & Vital Signs",
    sub: "Accurate clinical check-ups at home",
    img: "/assets/images/about-clinical.jpg",
    alt: "Nurse measuring a patient's blood pressure next to a vitals monitor",
    points: [
      "General health, physical & pain assessment",
      "BP, pulse, temperature, SpO2 & respiratory rate",
      "Blood sugar, consciousness & neurological checks",
    ],
    detail:
      "A registered nurse carries out a complete clinical assessment at home and records every vital sign accurately, so your doctor has reliable readings to work with.",
    inclusions: [
      "General Health Assessment", "Blood Pressure Monitoring", "Pulse Monitoring", "Temperature Monitoring",
      "SpO2 Monitoring", "Respiratory Rate Monitoring", "Blood Sugar Monitoring", "Pain Assessment",
      "Consciousness Assessment", "Neurological Assessment", "Physical Assessment", "Fluid Intake & Output Monitoring",
    ],
    suited: "Routine check-ups, post-discharge follow-up and patients with chronic conditions.",
    badge: "Assessment & vital signs",
  },
  {
    id: 2,
    icon: ShowerHead,
    tone: "blue",
    tag: "Daily care",
    title: "Personal Hygiene & Daily Care",
    sub: "Comfort, hygiene & dignity",
    img: "/assets/images/about-empathy.jpg",
    alt: "Nurse chatting warmly with an elderly woman at home",
    points: [
      "Bed bath, sponge bath & full body bath",
      "Oral, hair, nail, perineal & skin care",
      "Toileting, feeding & grooming assistance",
    ],
    detail:
      "Gentle, respectful help with bathing, grooming and everyday routines, keeping your loved one clean, comfortable and dignified.",
    inclusions: [
      "Bed Bath", "Sponge Bath", "Full Body Bath", "Oral Care", "Hair Washing", "Hair Combing", "Nail Care",
      "Perineal Care", "Diaper Changing", "Clothes Changing", "Bed Making", "Toileting Assistance",
      "Feeding Assistance", "Grooming", "Skin Care",
    ],
    suited: "Elderly people, patients with limited mobility and anyone recovering at home.",
    badge: "Hygiene & daily care",
  },
  {
    id: 3,
    icon: Syringe,
    tone: "teal",
    tag: "Clinical procedures",
    title: "Nursing Procedures & Treatments",
    sub: "Hospital-grade procedures at home",
    img: "/assets/images/svc-procedures-dressing.jpg",
    imgPos: "30% center", // keep the nurse and patient in frame when cropped
    alt: "Nurse in gloves and apron applying a dressing to a patient at home",
    points: [
      "IV cannulation, IV fluids & IV medication",
      "IM / SC injections & insulin administration",
      "Wound, surgical dressing & catheter care",
    ],
    detail:
      "Trained nurses perform clinical procedures at home under strict aseptic technique, following your doctor's treatment orders.",
    inclusions: [
      "IV Cannulation", "IV Fluid Administration", "IV Medication Administration", "IM Injection", "SC Injection",
      "Insulin Administration", "Wound Dressing", "Surgical Dressing", "Catheter Insertion", "Catheter Care",
      "Ryle’s Tube Feeding", "PEG Tube Feeding", "Nebulization", "Oxygen Administration", "Suctioning",
      "Tracheostomy Care", "Enema Administration", "Colostomy Care", "Blood Sample Collection", "Urine Sample Collection",
    ],
    suited: "Post-operative recovery, IV therapy, tube feeding and patients needing regular injections.",
    badge: "Procedures & treatments",
  },
  {
    id: 4,
    icon: BedDouble,
    tone: "blue",
    tag: "Bedridden care",
    title: "Bedridden Patient Care",
    sub: "Comfort during long-term bed rest",
    img: "/assets/images/svc-bedridden-care.jpg",
    alt: "Nurse holding the hands of a smiling elderly woman lying in bed",
    points: [
      "Position changing & bedsore prevention",
      "Bedsore dressing, back & pressure area care",
      "Passive range of motion & limb exercises",
    ],
    detail:
      "Complete care for patients confined to bed — preventing bedsores, keeping them clean and fed, and keeping joints moving.",
    inclusions: [
      "Bedridden Patient Hygiene", "Position Changing (as prescribed / indicated)", "Bedsore Prevention",
      "Bedsore Dressing", "Back Care", "Passive Range of Motion Exercises", "Limb Exercises", "Diaper Care",
      "Urine Output Monitoring", "Stool Monitoring", "Aspiration Prevention", "Pressure Area Care",
      "Feeding Assistance", "Comfort Care",
    ],
    suited: "Paralysed, post-stroke, post-surgery and long-term bedridden patients.",
    badge: "Bedridden patient care",
  },
  {
    id: 5,
    icon: MonitorCog,
    tone: "teal",
    tag: "Equipment care",
    title: "Medical Equipment Management",
    sub: "Safe handling of home equipment",
    img: "/assets/images/svc-equipment-oxygen.jpg",
    alt: "Nurse setting up an oxygen concentrator for an elderly man at home",
    points: [
      "Oxygen concentrator & cylinder monitoring",
      "Suction, nebulizer, infusion & feeding pumps",
      "Tracheostomy equipment & catheter bag care",
    ],
    detail:
      "Our nurses set up, monitor and safely manage the medical equipment your patient depends on at home.",
    inclusions: [
      "Oxygen Concentrator Monitoring", "Oxygen Cylinder Monitoring", "Suction Machine Management",
      "Nebulizer Machine Management", "Infusion Pump Monitoring", "Feeding Pump Monitoring", "BP Apparatus Usage",
      "Glucometer Usage", "Pulse Oximeter Usage", "ECG Equipment Assistance", "Catheter Bag Management",
      "Tracheostomy Equipment Care",
    ],
    suited: "Patients on oxygen, tube feeding, infusion pumps or tracheostomy at home.",
    badge: "Equipment management",
  },
  {
    id: 6,
    icon: ChartLine,
    tone: "blue",
    tag: "Health monitoring",
    title: "Patient Health Monitoring",
    sub: "Daily tracking & early warning",
    img: "/assets/images/svc-health-monitoring.jpg",
    imgPos: "40% center", // keep both the nurse and the patient in frame when cropped
    alt: "Nurse checking a patient on oxygen with a vitals monitor and IV pump",
    points: [
      "BP, blood sugar, pulse, SpO2 & temperature",
      "Urine, stool & fluid balance monitoring",
      "Pain, sleep & mental status monitoring",
    ],
    detail:
      "Regular monitoring that spots warning signs early, with clear updates shared with the family and doctor.",
    inclusions: [
      "BP Monitoring", "Blood Sugar Monitoring", "Temperature Monitoring", "Pulse Monitoring", "SpO2 Monitoring",
      "Respiratory Monitoring", "Pain Monitoring", "Urine Output Monitoring", "Stool Monitoring",
      "Fluid Balance Monitoring", "Vomiting Monitoring", "Bleeding Observation", "Swelling Observation",
      "Sleep Monitoring", "Mental Status Monitoring",
    ],
    suited: "Chronic illness, recovery after hospital discharge and elderly patients living alone.",
    badge: "Health monitoring",
  },
  {
    id: 7,
    icon: HeartHandshake,
    tone: "teal",
    tag: "Specialized care",
    title: "Special Patient Care",
    sub: "Condition-specific nursing",
    img: "/assets/images/elderly.jpg",
    alt: "Nurse supporting a smiling senior woman in a wheelchair",
    points: [
      "Stroke, paralysis & post-operative care",
      "Cancer, cardiac, diabetic & respiratory care",
      "Dementia, palliative & rehabilitation support",
    ],
    detail:
      "Nurses experienced in specific conditions provide focused care plans for recovery, comfort and long-term support.",
    inclusions: [
      "Stroke Patient Care", "Paralysis Patient Care", "Post-operative Patient Care", "Cancer Patient Supportive Care",
      "Elderly Patient Care", "Diabetic Patient Care", "Cardiac Patient Care", "Respiratory Patient Care",
      "Palliative Care", "Dementia Patient Care", "Fracture Patient Care", "Neurological Patient Care",
      "Spinal Cord Injury Care", "Rehabilitation Support",
    ],
    suited: "Patients with stroke, cancer, heart, lung, neurological or spinal conditions.",
    badge: "Special patient care",
  },
  {
    id: 8,
    icon: Siren,
    tone: "blue",
    tag: "Emergency care",
    title: "Emergency & First Aid Care",
    sub: "Fast response when it matters",
    img: "/assets/images/about-reliability.jpg",
    alt: "Nurse arriving at a home with a first-aid bag",
    points: [
      "Basic first aid & CPR / BLS",
      "Choking, seizure & breathing difficulty response",
      "Emergency doctor & ambulance coordination",
    ],
    detail:
      "BLS-trained nurses respond to emergencies at home, give first aid and coordinate quickly with doctors and ambulances.",
    inclusions: [
      "Basic First Aid", "CPR / BLS", "Choking Emergency Response", "Seizure First Aid", "Fall Injury First Aid",
      "Bleeding Control", "Breathing Difficulty Response", "Emergency Oxygen Support",
      "Emergency Doctor Coordination", "Ambulance Coordination",
    ],
    suited: "High-risk patients, elderly people prone to falls and families wanting emergency cover.",
    badge: "Emergency & first aid",
  },
];
