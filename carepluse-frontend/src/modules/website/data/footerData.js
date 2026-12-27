import { ROUTES } from '../../../app/config/routes';
import { LEGAL_MODAL_CONTENT } from './legalModalData';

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

/** Derived from LEGAL_MODAL_CONTENT so all legal policies live in a single source of truth. */
export const FOOTER_LEGAL_CONTENT = Object.fromEntries(
  Object.entries(LEGAL_MODAL_CONTENT).map(([key, doc]) => [
    key,
    {
      title: doc.title,
      sub: doc.sub,
      badge: doc.badge,
      leftTitle: Array.isArray(doc.leftTitle) ? doc.leftTitle.join(' ') : doc.leftTitle,
      leftText: doc.leftText,
      image: doc.image,
      agree: doc.agreeText,
      button: doc.button,
      sections: doc.sections.map(({ h, p }) => [h, p]),
      note: doc.note,
    },
  ])
);
