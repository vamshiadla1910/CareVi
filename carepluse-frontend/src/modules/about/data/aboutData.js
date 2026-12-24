/* Static content for the about module (moved out of its components; the values are unchanged). */
import { Home as HomeIcon, Activity, Users, Target, Eye, ShieldCheck, HeartHandshake, Award, Clock, Stethoscope } from 'lucide-react';

// Used by AboutHero.jsx
/* ---------- Hero config ---------- */
export const HERO_IMAGE =
  'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=1400&q=80';

// Used by AboutHero.jsx
export const HERO_IMAGE_FALLBACK =
  'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1400&q=80';

// Used by AboutHero.jsx
export const HERO_AREAS = [
  { icon: HomeIcon, title: 'In-home nursing care', tone: 'teal' },
  { icon: Activity, title: 'ICU step-down interventions', tone: 'blue' },
  { icon: Users, title: 'Institutional nursing staffing', tone: 'teal' }
];

// Builds an Unsplash image link (used by MISSION_VISION)
const UNSPLASH = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

// Used by AboutMissionVision.jsx
export const MISSION_VISION = [
  {
    icon: Target,
    tone: 'mission',
    eyebrow: 'Why we exist',
    title: 'Our Mission',
    image: '/assets/images/about-mission-home-care.jpg',
    imagePos: 'center top', // keep the nurse's head in frame when cropped
    alt: 'Nurse in gloves treating an elderly man in his living room at home',
    inset: UNSPLASH('1584432810601-6c7f27d2362b', 500),
    insetAlt: 'Nurse in uniform with a stethoscope',
    text: 'To provide certified, patient-centric, and medically rigorous nursing care within the safe comfort of home, empowering individuals to heal faster and live with dignity, comfort, and independence.',
    points: [
      { icon: ShieldCheck, label: 'Certified care' },
      { icon: HomeIcon, label: 'Recovery at home' },
      { icon: HeartHandshake, label: 'Dignity first' }
    ]
  },
  {
    icon: Eye,
    tone: 'vision',
    eyebrow: 'Where we are going',
    title: 'Our Vision',
    image: '/assets/images/about-vision-bedside-care.jpg',
    alt: 'Nurse checking the pulse of an elderly woman resting in her bedroom',
    inset: UNSPLASH('1551601651-2a8555f1a136', 500),
    insetAlt: 'Surgical team working together in an operating theatre',
    text: 'To be the most trusted, dependable, and clinically benchmarked nursing consultancy in the country, recognized for elevating healthcare standards and nurturing a community of world-class nursing professionals.',
    points: [
      { icon: Award, label: 'Most trusted' },
      { icon: Activity, label: 'Benchmarked' },
      { icon: Users, label: 'World-class team' }
    ]
  }
];

// Used by AboutCorePillars.jsx
export const CORE_VALUES = [
  {
    icon: HeartHandshake,
    title: 'Empathy & Dignity',
    desc: 'We treat every patient with the profound respect, compassion, and dignity we would desire for our own parents and children.'
  },
  {
    icon: ShieldCheck,
    title: 'Clinical Integrity',
    desc: 'We follow stringent clinical guidelines, aseptic procedures, and complete doctor synchronization to ensure patient safety.'
  },
  {
    icon: Award,
    title: 'Continuous Excellence',
    desc: 'Our nursing teams participate in mandatory ongoing clinical simulations, infection control reviews, and BLS renewals.'
  },
  {
    icon: Clock,
    title: 'Unfailing Reliability',
    desc: 'Punctual shift adherence, rapid emergency dispatch, and dependable backup coverage provide total peace of mind for families.'
  }
];

// Used by AboutClinicalRigor.jsx
export const CLINICAL_RIGOR_IMAGE = '/assets/images/about-skilled-nursing-walker.jpg';

// Used by AboutClinicalRigor.jsx
export const CLINICAL_PROTOCOLS = [
  {
    icon: Stethoscope,
    tone: 'teal',
    title: 'Doctor-Aligned Medical Protocols',
    text: 'Our nurses strictly execute primary physician treatment orders, vital logs, and intravenous medication schedules.'
  },
  {
    icon: Activity,
    tone: 'blue',
    title: 'Proactive Early Intervention',
    text: 'Trained eyes detect subtle physiological changes before they escalate into emergencies requiring ICU re-admission.'
  },
  {
    icon: ShieldCheck,
    tone: 'teal',
    title: 'Sterile Technique & Infection Defense',
    text: 'Strict aseptic protocols for wound management, Foley catheterization, and tracheostomy care protect fragile immune systems.'
  }
];
