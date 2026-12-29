/**
 * Navigation Configuration for Public Website, Admin Dashboard, and Nurse Dashboard
 */

import { ROUTES } from './routes';
export const PUBLIC_NAV_LINKS = [
  { label: 'Home', path: ROUTES.HOME },
  { label: 'About', path: ROUTES.ABOUT },
  { label: 'Services', path: ROUTES.SERVICES },
  { label: 'Nursing Jobs', path: ROUTES.JOBS },
  { label: 'Contact', path: ROUTES.CONTACT },
];

export const BOOK_APPOINTMENT_LINK = {
  label: 'Book Appointment',
  path: ROUTES.BOOK_APPOINTMENT,
};

export const ADMIN_SIDEBAR_LINKS = [
  { label: 'Overview', path: ROUTES.ADMIN_DASHBOARD, icon: 'LayoutDashboard' },
  { label: 'Patient Details', path: ROUTES.ADMIN_PATIENTS, icon: 'UserCheck' },
  { label: 'Ratings', path: ROUTES.ADMIN_RATINGS, icon: 'Star' },
  { label: 'Nurse Change Requests', path: ROUTES.ADMIN_NURSE_CHANGE_REQUESTS, icon: 'RefreshCw' },
  { label: 'Job Applications', path: ROUTES.ADMIN_JOB_APPLICATIONS, icon: 'Briefcase' },
  { label: 'Nurse Details', path: ROUTES.ADMIN_NURSE_DETAILS, icon: 'Stethoscope' },
  { label: 'Settings', path: '/admin/settings', icon: 'Settings' },
  { label: 'Profile', path: ROUTES.ADMIN_PROFILE, icon: 'User' },
];

export const NURSE_SIDEBAR_LINKS = [
  { label: 'Overview', path: ROUTES.NURSE_OVERVIEW, icon: 'LayoutDashboard' },
  { label: 'Assigned Patient Details', path: ROUTES.NURSE_ASSIGNED_PATIENTS, icon: 'UserCheck' },
  { label: 'Profile', path: ROUTES.NURSE_PROFILE, icon: 'User' },
];

export const COMPANY_INFO = {
  name: 'CareVi Nursing Consultancy',
  shortName: 'CareVi',
  tagline: 'Compassionate Care, Clinical Excellence',
  phone: '+91 (022) 2854-9900',
  phoneRaw: '+9102228549900',
  emergencyPhone: '+91 98450 11999',
  emergencyPhoneRaw: '+919845011999',
  email: 'care@carepulsenursing.com',
  address: 'Level 4, Medical Horizon Towers, Bandra Kurla Complex, Mumbai, MH - 400051',
  hours: '24/7 Clinical Emergency Dispatch & Nursing Support',
  mapEmbedUrl: 'https://maps.google.com/maps?q=Bandra%20Kurla%20Complex%2C%20Mumbai&t=&z=14&ie=UTF8&iwloc=&output=embed',
  directionsUrl: 'https://www.google.com/maps/search/?api=1&query=Medical+Horizon+Towers+Bandra+Kurla+Complex+Mumbai',
};

export default {
  PUBLIC_NAV_LINKS,
  ADMIN_SIDEBAR_LINKS,
  NURSE_SIDEBAR_LINKS,
  COMPANY_INFO,
};
