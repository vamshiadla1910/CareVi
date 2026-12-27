/* Fixed content, settings and labels for the jobs module. */
import { HeartPulse, HandHeart, Bandage, Baby, Syringe } from 'lucide-react';
import { APPLICATION_STATUS, APPLICATION_STATUS_LABELS } from '../../../../app/config/statuses';

// Used by Jobs.jsx
export const JOBS_HERO_CARDS = [
  {
    title: 'Care with purpose',
    caption: 'Make every shift matter',
    image: "/assets/images/jobs-carousel-1.jpg",
    alt: "Nurse in gloves bandaging a man's arm at home",
  },
  {
    title: 'Clinical excellence',
    caption: 'Grow your expertise',
    image: "/assets/images/jobs-carousel-2.jpg",
    imagePos: "62% center", // keep both the nurse and the patient's face in the tall card
    alt: "Nurse checking an elderly woman's blood pressure at home",
  },
  {
    title: 'Stronger together',
    caption: 'Join a team that cares',
    image: "/assets/images/jobs-carousel-3.jpg",
    alt: "Nurse kneeling to help an elderly woman with leg exercises at home",
  },
  {
    title: 'Supportive teams',
    caption: 'Find your people',
    image: "/assets/images/jobs-carousel-4.jpg",
    alt: "Smiling nurse with a clipboard beside a patient's hospital bed",
  },
  {
    title: 'Room to grow',
    caption: 'Build your next chapter',
    image: "/assets/images/jobs-carousel-5.jpg",
    alt: "Nursing student studying with books and a stethoscope",
  },
];

// Used by JobCard.jsx
/** Pick a specialty icon from the job title/description */
export const SPECIALTIES = [
  { keywords: ['critical', 'icu', 'intensive'], icon: HeartPulse },
  { keywords: ['geriatric', 'elderly', 'senior'], icon: HandHeart },
  { keywords: ['surgical', 'wound', 'post-operative'], icon: Bandage },
  { keywords: ['pediatric', 'neonatal', 'child'], icon: Baby },
  { keywords: ['infusion', 'phlebotomy', 'iv '], icon: Syringe },
];

// Used by TrackApplication.jsx
// The normal path through the workflow, for the progress bar
export const APPLICATION_FLOW = [
  { value: APPLICATION_STATUS.SUBMITTED, label: APPLICATION_STATUS_LABELS.SUBMITTED },
  { value: APPLICATION_STATUS.SHORTLISTED, label: APPLICATION_STATUS_LABELS.SHORTLISTED },
  { value: APPLICATION_STATUS.APPROVED, label: APPLICATION_STATUS_LABELS.APPROVED },
  { value: APPLICATION_STATUS.EMAIL_SENT, label: 'Account Ready' },
];

// Used by TrackApplication.jsx
export const APPLICATION_REJECTED_FLOW = [APPLICATION_FLOW[0], { value: APPLICATION_STATUS.REJECTED, label: APPLICATION_STATUS_LABELS.REJECTED }];

// Used by TrackApplication.jsx
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Used by JobApplicationModal.jsx: largest résumé file the form accepts (5 MB)
export const RESUME_MAX_BYTES = 5 * 1024 * 1024;

// Used by TrackApplication.jsx
export const INITIAL_TRACK_FORM = { applicationId: '', email: '' };

// Used by TrackApplication.jsx
export const TRACK_MESSAGES = {
  APP_ID_REQUIRED: 'Enter your Application ID',
  APP_ID_INVALID: 'Enter the full Application ID shown after you applied',
  EMAIL_REQUIRED: 'Enter the email address you applied with',
  CHECK_FAILED: 'Could not check your application. Please try again.',
};

// Used by JobApplicationModal.jsx
export const INITIAL_JOB_APPLICATION_FORM = {
  fullName: '',
  phone: '',
  email: '',
  qualification: '',
  experience: '',
  location: '',
};

// Backend field names -> this form's field names (for showing server-side errors under each input)
export const JOB_APPLICATION_SERVER_FIELDS = {
  fullName: 'fullName',
  phone: 'phone',
  email: 'email',
  qualification: 'qualification',
  experience: 'experience',
  location: 'location',
  resume: 'resume',
};

export const QUALIFICATION_OPTIONS = [
  'B.Sc Nursing',
  'Post-Basic B.Sc Nursing',
  'GNM (General Nursing & Midwifery)',
  'ANM (Auxiliary Nurse Midwife)',
  'M.Sc Nursing',
  'Critical Care / ICU Fellowship',
];
