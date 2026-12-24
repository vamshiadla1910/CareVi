/* Fixed content, settings and labels for the home module. */
import { Activity, HeartPulse, Users, ShieldAlert, Baby, Syringe, CheckCircle, UserCheck } from 'lucide-react';

// Used by WhyChooseUs.jsx
export const WHY_CHOOSE_US = [
  {
    icon: "◉",
    title: "Professional Nurses",
    desc: "Certified and highly trained nursing professionals delivering safe home healthcare.",
    points: ["Council Verified", "ACLS / BLS Certified", "Continuous Education"],
  },
  {
    icon: "◈",
    title: "Reliable Assistance",
    desc: "Dependable nursing coverage with emergency backup and punctual attendance.",
    points: ["Guaranteed Attendance", "Rapid Replacement", "Equipment Ready"],
  },
  {
    icon: "♥",
    title: "Patient Care",
    desc: "Personalized care plans focused on recovery, comfort and medical support.",
    points: ["Custom Plans", "Daily Monitoring", "Family Updates"],
    active: true,
  },
  {
    icon: "☎",
    title: "24/7 Support",
    desc: "Round-the-clock coordination managed by experienced nursing supervisors.",
    points: ["Instant Support", "Doctor Coordination", "Quality Audits"],
  },
];

// Used by HowItWorks.jsx
export const HOW_IT_WORKS_STEPS = [
  {
    no: "01",
    tag: "NEW REQUEST",
    title: "Submit Your Request",
    desc: "Fill our simple online contact form with patient condition, doctor recommendations, and requested shift timings.",
    icon: "📋",
  },
  {
    no: "02",
    tag: "CONTACTED",
    title: "Admin Contacts You",
    desc: "Our clinical supervisor calls you within 30 minutes to review diagnosis, assess medical supplies, and understand home setup.",
    icon: "📞",
  },
  {
    no: "03",
    tag: "CONFIRMED",
    title: "Confirmation",
    desc: "Once clinical parameters and shift details are finalized, the consultation schedule is officially confirmed.",
    icon: "✅",
  },
  {
    no: "04",
    tag: "ASSIGNED TO AGENT",
    title: "Nurse Assignment",
    desc: "A licensed, credentialed nursing officer matching the specific clinical specialty is allocated and dispatched to your residence.",
    icon: "👩‍⚕️",
  },
];

// Used by NurseCard.jsx
export const NURSE_TEAM = [
  {
    name: "Sister Anjali Sharma",
    qual: "B.Sc Nursing, Critical Care Fellowship",
    exp: "9+ Years Experience",
    desc: "Former Senior ICU In-charge with extensive expertise in mechanical ventilation, critical care protocols, and rapid emergency response.",
    img: "/assets/images/anjali.jpg",
    badge: "ICU & High-Dependency Nursing",
  },
  {
    name: "Sister Priya Menon",
    qual: "M.Sc Nursing (Geriatric Care)",
    exp: "7+ Years Experience",
    desc: "Dedicated geriatric specialist known for compassionate dementia care, fall-prevention planning, and family counseling.",
    img: "/assets/images/priya.jpg",
    badge: "Geriatric & Dementia Care",
  },
  {
    name: "Brother Rahul Verma",
    qual: "B.Sc Nursing, Certified Wound Specialist",
    exp: "8+ Years Experience",
    desc: "Specialized in post-surgical incision recovery, negative pressure wound therapy, and sterile surgical dressing protocols.",
    img: "/assets/images/rahul.jpg",
    badge: "Surgical & Advanced Wound Care",
  },
  {
    name: "Sister Divya Nair",
    qual: "Post-Basic B.Sc Nursing, Neonatal Certificate",
    exp: "6+ Years Experience",
    desc: "Gentle and attentive neonatal nursing officer specializing in premature infant care, phototherapy, and newborn monitoring.",
    img: "/assets/images/divya.jpg",
    badge: "Pediatric & Neonatal Care",
  },
];

// Used by ServiceCard.jsx
export const SERVICE_ICON_MAP = {
  Activity,
  HeartPulse,
  Users,
  ShieldAlert,
  Baby,
  Syringe,
  CheckCircle,
  UserCheck,
};

// Used by HomeFaq.jsx
export const FAQS = [
  {
    q: 'What nursing services does CarePulse provide?',
    a: 'CarePulse provides professional home nursing services, including elderly care, post-operative care, ICU-level nursing support at home, patient monitoring, wound care and palliative care, depending on availability and clinical requirements.',
  },
  {
    q: 'How can I book a nurse through CarePulse?',
    a: 'You can submit a nursing service request through our website by providing patient details, required services and preferred schedule. Our team will review your request, coordinate with available nursing professionals and confirm the suitable nurse.',
  },
  {
    q: 'Are the nurses registered and verified?',
    a: 'Yes. CarePulse aims to connect patients with qualified and verified nursing professionals. Their identity, qualifications and relevant professional registration details are checked as part of our verification process.',
  },
  {
    q: 'Can I cancel or reschedule a nursing service after booking?',
    a: 'Yes. You can request cancellation or rescheduling by contacting our support team. Refund eligibility and applicable cancellation charges depend on the booking conditions and our Refund & Cancellation Policy.',
  },
  {
    q: 'Does CarePulse provide 24/7 nursing assistance?',
    a: 'CarePulse offers nursing assistance based on service availability and confirmed bookings. You can contact our support team for assistance. For medical emergencies, immediately contact emergency services or visit the nearest hospital.',
  },
];
