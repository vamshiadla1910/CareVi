/* Every page address of the website, in one place.
   AppRoutes.jsx registers these paths; links, redirects and menus use the same names.
   Changing a value here changes the page's address everywhere. */
export const ROUTES = {
  // Public website
  HOME: '/',
  HOME_ALIAS: '/home',
  ABOUT: '/about',
  SERVICES: '/services',
  CONTACT: '/contact',
  JOBS: '/jobs',
  TRACK_APPLICATION: '/track-application',
  TRACK_REQUEST: '/track-request',
  BOOK_APPOINTMENT: '/book-appointment',
  APPOINTMENT: '/appointment',

  // Sign in and accounts
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',

  // Patient account
  PROFILE: '/profile',
  PROFILE_BOOKING_HISTORY: '/profile/booking-history',
  PROFILE_REQUESTS: '/profile/requests',
  PROFILE_NURSE_REPLACEMENT: '/profile/nurse-replacement',

  // Admin portal
  ADMIN: '/admin',
  ADMIN_LOGIN: '/admin/login',
  ADMIN_FORGOT_PASSWORD: '/admin/forgot-password',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_PATIENTS: '/admin/patients',
  ADMIN_RATINGS: '/admin/ratings',
  ADMIN_NURSE_CHANGE_REQUESTS: '/admin/nurse-change-requests',
  ADMIN_JOB_APPLICATIONS: '/admin/job-applications',
  ADMIN_NURSE_DETAILS: '/admin/nurse-details',
  ADMIN_NEW_NURSE: '/admin/new-nurse',
  ADMIN_PROFILE: '/admin/profile',

  // Nurse portal
  NURSE: '/nurse',
  NURSE_OVERVIEW: '/nurse/overview',
  NURSE_ASSIGNED_PATIENTS: '/nurse/assigned-patients',
  NURSE_PROFILE: '/nurse/profile',
};
