import { ROUTES } from '../../../app/config/routes';
import { SYMBOLS } from '../../../app/config/symbols';

export const FOOTER_QUICK_LINKS = [
  { label: 'Home', to: ROUTES.HOME },
  { label: 'Services', to: ROUTES.SERVICES },
  { label: 'About Us', to: ROUTES.ABOUT },
  { label: 'Contact', to: ROUTES.CONTACT },
  { label: 'Book Appointment', to: ROUTES.BOOK_APPOINTMENT },
  { label: 'Admin Dashboard', to: ROUTES.ADMIN },
];

export const FOOTER_SERVICE_LINKS = [
  'Post-Surgical & Wound Management',
  'ICU & High-Dependency Home Care',
  'Elderly & Geriatric Nursing Care',
  'Palliative & Hospice Support',
  'Pediatric & Neonatal Specialized Care',
  'Infusion & IV Antibiotic Therapy',
];

export const FOOTER_CONTACT = {
  phone: '+91 (022) 2854-9900',
  phoneSub: '24/7 Clinical Emergency Line',
  email: 'care@carepulse.in',
  location: 'Hyderabad, Telangana, India',
};

export const FOOTER_SOCIAL_LINKS = [
  { label: 'Facebook', short: 'f' },
  { label: 'Instagram', short: 'IG' },
  { label: 'Linkedin', short: 'in' },
];

export const FOOTER_LEGAL_LINKS = [
  { type: 'privacy', label: 'Patient Privacy Policy' },
  { type: 'governance', label: 'Clinical Governance' },
  { type: 'terms', label: 'Terms of Service' },
];

/** Content shown inside the footer's legal popup, keyed by legal link type. */
export const FOOTER_LEGAL_CONTENT = {
  privacy: {
    title: 'Patient Privacy Policy',
    sub: 'Draft v1.0 • How we collect, use, store and protect your health data • DPDP Act 2023',
    badge: `${SYMBOLS.LOCK} 100% Private`,
    leftTitle: 'Your Data. Your Privacy. Our Responsibility.',
    leftText: 'Consent-first • Minimum data • Secure storage • No selling of data',
    image: '/assets/images/about-mission.jpg',
    agree: 'I have read and understood the Privacy Policy',
    button: `Got It ${SYMBOLS.ARROW_RIGHT}`,
    sections: [
      ['1. What We Collect', "Name, age, gender, phone, address, location, patient condition, mobility, allergies, medication, doctor's instructions, prescriptions, ID documents, and booking / payment details. We collect only what is needed to arrange safe nursing care."],
      ['2. Why We Collect It', 'To verify identity, match the right nurse, share only the care details a nurse needs, send booking updates, process payment, and meet legal / safety duties. Health data is used only for care delivery, never for unrelated marketing.'],
      ['3. Consent — Separate & Unticked', 'Consent for health data, documents, 【entity-WhatsApp¦canonical_name=WhatsApp】 / SMS and marketing are separate and unticked by default. You can withdraw consent at any time. Service messages cannot be fully switched off while a booking is active, because they are needed for safety.'],
      ['4. Who Sees Your Data', 'Patient-identifying information is NOT shown to nurses before selection. After assignment, only the assigned nurse, the clinical supervisor and admin see the care details they need. We do not sell personal or health data.'],
      ['5. How We Protect It', 'Role-based access, OTP login, encrypted storage, limited admin access, and audit logs. Staff and nurses are bound by confidentiality. Documents are stored only for the retention period approved by the company.'],
      ['6. Cookies & Analytics', 'Essential cookies run the site. Analytics / marketing cookies run only after your consent. You can change cookie settings in your browser or on the site. No non-essential cookies are set before consent.'],
      ['7. Your Rights', 'You can ask to access, correct, or erase your data, and to withdraw consent. Write to care@carepulse.in. We will reply within the timeline required by law. If you are not satisfied, you may complain to the Data Protection Board of India.'],
      ['8. Data Breaches', 'We commit to report personal data breaches to the Data Protection Board and to affected persons as the law requires.'],
      ['9. Retention & Deletion', 'Data is kept only as long as needed for care, billing, legal and safety records, then deleted or anonymised.'],
      ['10. Updates To This Policy', 'Effective date and version will be shown here. Material changes will be informed by email, SMS or banner. Old versions will be archived.'],
    ],
    note: 'Note: Working draft from your Privacy Policy PDF, prepared for lawyer review against DPDP Act 2023 and Rules 2025. It is not legal advice.',
  },
  governance: {
    title: 'Clinical Governance',
    sub: 'How we keep every home visit safe, supervised and accountable.',
    badge: `${SYMBOLS.SHIELD} NABH & ISO Standards`,
    leftTitle: 'Safe Care. Supervised Nurses. Every Visit.',
    leftText: 'Verified nurses • Clinical supervisor • Incident reporting • Audits',
    image: '/assets/images/about-clinical.jpg',
    agree: 'I have read the Clinical Governance standards',
    button: `Got It ${SYMBOLS.ARROW_RIGHT}`,
    sections: [
      ['1. Nurse Verification', 'Every nurse passes identity, address, qualification, council registration and experience checks before activation. Documents are re-checked on expiry or on complaint.'],
      ['2. Scope Of Practice', "Nurses work only within their verified scope and only on valid doctor's instructions. No procedure outside qualification, registration or medical orders is permitted."],
      ['3. Clinical Supervision', 'A clinical supervisor reviews new requests, care plans and high-risk cases, assigns the right nurse, and is available 24/7 for escalation.'],
      ['4. Care Plans & Documentation', "Every booking has a written care plan — condition, medication, wound / vitals, mobility, allergies and doctor's orders. Nurses record visit start / stop, vitals, procedures done, and any change in condition."],
      ['5. Infection Control & Safety', 'Nurses follow hand hygiene, PPE, sterile dressing and waste-disposal practice. Home safety is checked before care starts. If the environment is unsafe, the nurse may stop the service and escalate.'],
      ['6. Incident Reporting', 'Falls, medication errors, deterioration, unsafe conditions or complaints are reported the same day, investigated by the supervisor, and closed with corrective action.'],
      ['7. Emergency Escalation', 'CareVi is NOT an emergency service. In an emergency, the nurse / family must call 112 or go to the nearest hospital first, then inform us.'],
      ['8. Quality Audits & Feedback', 'We audit visits, documents, ratings and complaints every month. Patient feedback after completed bookings is reviewed and drives training, re-verification or removal where needed.'],
      ['9. Training & Competency', 'Nurses complete induction, infection-control, elderly / ICU / palliative care training as per their role, plus refresher training on incidents and audit findings.'],
      ['10. Patient Rights', 'Patients have the right to safe, respectful, confidential care, to know the nurse\'s name and ID, to ask questions, to refuse a service, and to complain without fear of reduced care.'],
    ],
    note: 'Note: This page summarises CareVi clinical governance for patients and families. Full SOPs and audit checklists are maintained internally.',
  },
  terms: {
    title: 'Terms & Conditions',
    sub: 'Draft v1.0 • For Hyderabad Home Nursing Services Platform • Please read carefully before booking.',
    badge: `${SYMBOLS.CHECK} Trusted Care`,
    leftTitle: 'Care With Compassion, Backed By Compliance.',
    leftText: 'Verified nurses • Doctor-coordinated care • 24/7 clinical support',
    image: '/assets/images/about-clinical.jpg',
    agree: 'I have read and agree to the Terms & Conditions',
    button: `Accept & Continue ${SYMBOLS.ARROW_RIGHT}`,
    sections: [
      ['1. Introduction, Acceptance & Definitions', 'By creating an account, submitting a request or applying for work on this platform, you agree to these Terms. If you do not agree, please do not use the platform. CareVi, Hyderabad, Telangana, India ("we", "us") operates this platform. Definitions: Platform, Company, Patient, Requester, Nurse / Provider, Admin, Service, Request, Application, Booking, Advance Amount, Verified Nurse. Version: Draft v1.0.'],
      ['2. Our Role: A Platform, Not An Emergency Or Medical Provider', 'The platform connects patients with nurses and allied professionals who have been through our verification process. Each professional is responsible for the care they provide. The platform is NOT an emergency service. In an emergency, call 112 / local emergency services or go to the nearest hospital immediately. Nothing on this platform is medical advice. Care is delivered only in line with the patient\'s doctor\'s instructions and the nurse\'s verified scope.'],
      ['3. Eligibility & Accounts', 'You confirm that you are at least 18 years old and that the information you give us is true, complete and kept up to date. If you make a request for someone else, you confirm you are authorised to do so and to share their information with us. Registration is with a verified mobile number (OTP). One account per person. Keep your login details confidential. We may refuse, suspend or close accounts that break these Terms.'],
      ['4. Patient Responsibilities', "Give accurate condition, mobility, allergy, medication and doctor's-instruction details. Upload only documents you are entitled to share. Provide a safe, accessible service address, an adult present where needed, and keep pets secured. Arrange consumables and equipment the nurse cannot supply. Do not ask a nurse to do anything outside the booked service, outside their qualification, or against medical orders. Treat nurses with respect. Do not contact the nurse to bypass the platform."],
      ['5. Nurse & Professional Responsibilities', 'You may apply only for requests that fall within the services and areas approved on your profile. You must not perform any procedure for which you are not qualified, registered or authorised, or which is not supported by appropriate medical instructions. Keep registrations and certificates valid. Follow professional standards, infection-control practice and incident-reporting rules. Keep patient information confidential. No requests for extra payment, gifts or off-platform dealings.'],
      ['6. What Verification Does & Does Not Mean', '"Verified" means we have reviewed the nurse\'s submitted documents and, where feasible, confirmed them with the issuing body. It is a point-in-time check. It is not a guarantee of any particular clinical outcome. Nurses are re-checked on expiry or on complaint.'],
      ['7. How Requests, Applications & Bookings Work', 'Submitting a request does not guarantee that a nurse will be available. A booking is confirmed only when we send you a booking ID confirming that a nurse has been assigned and your advance payment has been received. We may review, ask for more information, decline or modify a request for clinical or safety reasons. Admin selects and assigns the nurse.'],
      ['8. Fees, Payments & Taxes', 'The total price, advance amount and applicable taxes (GST where applicable) are shown before you pay. Payments are processed by an authorised gateway. We do not store your card or bank / UPI details. Booking is not confirmed until payment is verified.'],
      ['9. Cancellations, Rescheduling & Refunds', 'Cancellations, rescheduling and refunds are governed by our Refund and Cancellation Policy, which forms part of these Terms.'],
      ['10. Clinical Scope, Safety & Right To Refuse', 'Services are provided only as listed and only where clinically appropriate. Some services need a valid prescription or medical order. A nurse may refuse or stop a service where it is unsafe, outside their qualifications, or not supported by appropriate medical instructions.'],
      ['11. No Dealing Outside The Platform', 'Please do not arrange or pay for services outside the platform with a person you met through it. Doing so removes the protections we offer and may lead to suspension.'],
      ['12. Ratings, Feedback & Complaints', 'Feedback is linked to completed bookings and must be honest and lawful. We may moderate or remove abusive or false reviews. You can raise a complaint or incident report, and we will investigate and share the outcome.'],
      ['13. Prohibited Conduct, Suspension & Termination', "No false information, impersonation, fraud, harassment, discrimination, unlawful use, scraping, or attempts to access other users' data. We may suspend or terminate immediately for serious breach or safety risk."],
      ['14. Intellectual Property & Licence', 'Platform content, brand and software belong to the company. You get a limited, non-transferable licence to use the platform. You keep ownership of your uploaded content but give us a licence to use it to run the service.'],
      ['15. Privacy & Communications', 'Your personal information is handled as described in our Privacy Policy. By using the platform you agree to receive messages about your requests and bookings. Promotional messages only with separate opt-in.'],
      ['16. Disclaimers & Liability', 'Services are provided by independent professionals. We do not control the clinical decisions they make. The platform is provided "as available" with no guarantee of uninterrupted service. Liability is limited as permitted by law.'],
      ['17. Force Majeure', 'Events outside reasonable control include natural disasters, strikes, curfews, epidemics, government orders, and network or power failures. Bookings and refunds in such cases will be handled as per the Refund Policy.'],
      ['18. Grievance Redressal', 'Grievance Officer: [Name], [Email], [Phone], Mon–Sat, 10:00–18:00. We will acknowledge your complaint within 48 hours. Contact: care@carepulse.in, +91 (022) 2854-9900.'],
      ['19. Governing Law & Disputes', 'These Terms are governed by the laws of India. Subject to any arbitration clause, the courts at Hyderabad, Telangana have jurisdiction over any dispute. We may amend the Terms with notice. Continued use means acceptance.'],
    ],
    note: 'Note: Working draft from your PDF, prepared for lawyer review. It is not legal advice. Fill [bracket] details — company legal name, registered address, CIN / GSTIN, Grievance Officer — before publishing.',
  },
};
