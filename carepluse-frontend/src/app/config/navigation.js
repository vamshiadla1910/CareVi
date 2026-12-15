/**
 * Navigation Configuration for Public Website, Admin Dashboard, and Nurse Dashboard
 */

export const PUBLIC_NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Nursing Jobs', path: '/jobs' },
  { label: 'Contact', path: '/contact' },
];

export const BOOK_APPOINTMENT_LINK = {
  label: 'Book Appointment',
  path: '/book-appointment',
};

export const ADMIN_SIDEBAR_LINKS = [
  { label: 'Overview', path: '/admin/dashboard', icon: 'LayoutDashboard' },
  { label: 'Patient Details', path: '/admin/patients', icon: 'UserCheck' },
  { label: 'Ratings', path: '/admin/ratings', icon: 'Star' },
  { label: 'Nurse Change Requests', path: '/admin/nurse-change-requests', icon: 'RefreshCw' },
  { label: 'Job Applications', path: '/admin/job-applications', icon: 'Briefcase' },
  { label: 'Settings', path: '/admin/settings', icon: 'Settings' },
  { label: 'Profile', path: '/admin/profile', icon: 'User' },
];

export const NURSE_SIDEBAR_LINKS = [
  { label: 'Overview', path: '/nurse/overview', icon: 'LayoutDashboard' },
  { label: 'Assigned Patient Details', path: '/nurse/assigned-patients', icon: 'UserCheck' },
  { label: 'Profile', path: '/nurse/profile', icon: 'User' },
];

export const COMPANY_INFO = {
  name: 'CarePulse Nursing Consultancy',
  shortName: 'CarePulse',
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
