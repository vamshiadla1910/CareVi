/* Fixed content, settings and labels for the admin module. */

import { ROUTES } from '../../../app/config/routes';
import { APPLICATION_STATUS_LABELS } from '../../../app/config/statuses';
// Used by AdminSidebar.jsx
export const ADMIN_MENU = [
  { to: ROUTES.ADMIN_DASHBOARD, label: 'Overview' },
  { to: ROUTES.ADMIN_PATIENTS, label: 'Patient Details' },
  { to: ROUTES.ADMIN_RATINGS, label: 'Ratings' },
  { to: ROUTES.ADMIN_NURSE_CHANGE_REQUESTS, label: 'Nurse Change Requests' },
  { to: ROUTES.ADMIN_JOB_APPLICATIONS, label: 'Job Applications' },
  { to: ROUTES.ADMIN_NURSE_DETAILS, label: 'Nurse Details' },
  { to: ROUTES.ADMIN_NEW_NURSE, label: 'New Nurse' },
  { to: ROUTES.ADMIN_PROFILE, label: 'Profile' },
];

// Used by AdminHeader.jsx
export const ADMIN_PAGE_TITLES = {
  [ROUTES.ADMIN_DASHBOARD]: ['Overview', 'CareVi Clinical Portal > Overview'],
  [ROUTES.ADMIN_PATIENTS]: ['Patient Details', 'CareVi Clinical Portal > Patient Details'],
  [ROUTES.ADMIN_RATINGS]: ['Ratings', 'CareVi Clinical Portal > Ratings'],
  [ROUTES.ADMIN_NURSE_CHANGE_REQUESTS]: ['Nurse Change Requests', 'CareVi Clinical Portal > Nurse Change Requests'],
  [ROUTES.ADMIN_JOB_APPLICATIONS]: ['Nursing Recruitment Portal', 'CareVi Clinical Portal > Nursing Recruitment Portal'],
  [ROUTES.ADMIN_NURSE_DETAILS]: ['Nurse Details', 'CareVi Clinical Portal > Nurse Details'],
  [ROUTES.ADMIN_NEW_NURSE]: ['New Nurse', 'CareVi Clinical Portal > New Nurse'],
  [ROUTES.ADMIN_PROFILE]: ['Profile', 'CareVi Clinical Portal > Profile'],
};

// Used by JobApplications.jsx
export const APPLICATION_FILTERS = ['All', APPLICATION_STATUS_LABELS.SUBMITTED, APPLICATION_STATUS_LABELS.SHORTLISTED, APPLICATION_STATUS_LABELS.APPROVED, APPLICATION_STATUS_LABELS.EMAIL_SENT, APPLICATION_STATUS_LABELS.REJECTED];

// Used by JobApplications.jsx
// What each workflow button says and does
export const APPLICATION_ACTIONS = {
  shortlisted: { button: '★ Shortlist', title: 'Shortlist', className: 'ja-shortlist' },
  approved: { button: '✓ Approve & Create Account', title: 'Approve', className: 'ja-accept' },
  rejected: { button: '⊘ Reject', title: 'Reject', className: 'ja-reject' },
};

// Used by NewNurse.jsx
export const NURSE_SERVICES = ["Post-Surgical & Wound Care", "ICU & Critical Care", "Elderly & Geriatric Care", "Palliative Care", "Infusion / IV Therapy", "Mother & Baby Care"];

// Used by NewNurse.jsx
// Letters from any script (Telugu, Hindi, English...), spaces, dots, hyphens, apostrophes
export const NAME_TYPING = /[^\p{L}\p{M} .'-]/gu;

// Used by NewNurse.jsx
export const NAME_VALID = /^\p{L}[\p{L}\p{M} .'-]*$/u;

// Used by ApplicationDetailsModal.jsx
export const GREEN = { border: 'none', color: '#fff', cursor: 'pointer', background: '#16A34A', boxShadow: '0 3px 10px rgba(22,163,74,.30)', borderRadius: '9px', fontWeight: 700, padding: '11px 18px', fontSize: '13.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' };

// Used by ApplicationDetailsModal.jsx
export const GREEN_ACTIVE = { border: '3px solid #14532D', color: '#fff', cursor: 'pointer', background: '#16A34A', boxShadow: '0 3px 10px rgba(22,163,74,.40)', borderRadius: '9px', fontWeight: 800, padding: '9px 16px', fontSize: '13.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' };

// Used by ApplicationDetailsModal.jsx
export const RED = { border: 'none', color: '#fff', cursor: 'pointer', background: '#EF4444', borderRadius: '9px', fontWeight: 700, padding: '11px 18px', fontSize: '13.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' };

// Used by ApplicationDetailsModal.jsx
export const RED_ACTIVE = { border: '3px solid #7F1D1D', color: '#fff', cursor: 'pointer', background: '#EF4444', boxShadow: '0 3px 10px rgba(239,68,68,.40)', borderRadius: '9px', fontWeight: 800, padding: '9px 16px', fontSize: '13.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' };

// Used by ApplicationDetailsModal.jsx
export const CLOSE_BTN = { border: '1px solid #E2E8F0', background: '#fff', color: '#334155', borderRadius: '9px', fontWeight: 600, padding: '11px 18px', fontSize: '13.5px', cursor: 'pointer' };

/**
 * The admin details shown across the admin portal (top bar, side menu, profile).
 * Uses the signed-in admin's account (from the backend) so profile edits show everywhere.
 */
export const ADMIN_DISPLAY_DEFAULTS = {
  designation: 'Clinical Administrator',
  department: 'Nursing Operations',
  avatar: '',
};

// Used by Patients.jsx, PatientDetailsModal.jsx, NewNurse.jsx and Profile.jsx
export const ADMIN_MESSAGES = {
  PAYMENT_AMOUNT_INVALID: 'Enter a valid payment amount before accepting the request.',
  PHONE_INVALID: 'Enter valid 10-digit phone',
};

// Nurse change (replacement) request statuses the admin can set (NurseChangeRequests.jsx, StatusBadge.jsx)
export const REPLACEMENT_STATUS = {
  UNDER_REVIEW: 'Under Review',
  APPROVED: 'Approved',
  RESOLVED: 'Resolved',
  REJECTED: 'Rejected',
};

// Decisions of the older application-details screen (ApplicationDetailsModal.jsx)
export const APPLICATION_DECISION = {
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
};


// Used by useNewNurse.js
export const INITIAL_NEW_NURSE_FORM = {
  name: '',
  phone: '',
  email: '',
  exp: '',
  service: '',
  city: '',
  shift: 'Morning Shift',
  cert: '',
  qualification: '',
};

// Used by useRatings.js
export const INITIAL_REVIEW_STATS = {
  totalReviews: 0,
  averageRating: 0,
  fiveStars: 0,
  lowRatings: 0,
};

// Used by useProfile.js
export const INITIAL_ADMIN_PASSWORD_FORM = { current: '', next: '', confirm: '' };

// Used by useProfile.js
export const ADMIN_NAME_VALID = /^[A-Za-z .]{3,}$/;

// Used by admin page hooks in data/use*.js
export const ADMIN_PAGE_MESSAGES = {
  LOAD_APPLICATIONS_FAILED: 'Could not load applications.',
  LOAD_APPLICATION_DETAILS_FAILED: 'Could not load the application details.',
  LOAD_MAIL_FAILED: 'Could not load the mail.',
  REJECTION_REASON_REQUIRED: 'Please enter the reason for rejection.',
  UPDATE_APPLICATION_FAILED: 'Could not update the application.',
  RESEND_EMAIL_FAILED: 'The email could not be sent.',
  NURSE_NAME_INVALID: 'Enter nurse name - letters only',
  EMAIL_INVALID: 'Enter valid email',
  EXP_REQUIRED: 'Select experience',
  SERVICE_REQUIRED: 'Select specialization / service',
  CITY_REQUIRED: 'Enter city / location',
  ADD_NURSE_FAILED: 'Could not add the nurse. Please try again.',
  LOAD_REPLACEMENTS_FAILED: 'Failed to load nurse change requests.',
  REPLACEMENT_UPDATE_FAILED: 'Status update failed.',
  ASSIGN_REQUIRES_PAYMENT: 'Nurse assignment is available after the payment is verified.',
  ASSIGN_FAILED: 'Nurse assignment failed.',
  INVALID_DUE_DATE: 'Choose a valid future payment due date, or leave it blank.',
  UPDATE_PATIENT_FAILED: 'Could not update this patient request.',
  NAME_INVALID: 'Enter valid name',
  ADMIN_ONLY_PROFILE: 'Sign in with the admin account to change this profile',
  PASSWORD_REQUIRED_FOR_CONTACT: 'Enter your current password to change your email or phone number.',
  PROFILE_UPDATED: 'Profile updated successfully ✓',
  PROFILE_SAVE_FAILED: 'Could not save your profile',
  PASSWORD_FIELDS_REQUIRED: 'Fill all password fields',
  PASSWORD_MISMATCH: 'New password and confirm password do not match',
  PASSWORD_CHANGED: 'Password changed successfully ✓',
  PASSWORD_CHANGE_FAILED: 'Could not change the password.',
  CONFIRM_LOGOUT: 'Are you sure you want to log out?',
  LOAD_REVIEWS_FAILED: 'Failed to load patient reviews data.',
  UPDATE_REVIEW_FAILED: 'Could not update the review.',
};

// Used by NewNurseForm.jsx
export const NURSE_EXPERIENCE_OPTIONS = ['1 Year', '2 Years', '3 Years', '5 Years', '6 Years', '8 Years', '10+ Years'];
export const NURSE_SHIFT_OPTIONS = ['Morning Shift', 'Evening Shift', 'Night Shift', '12-Hour Day Shift', '24-Hour Care'];

// Used by RatingsFilters.jsx
export const RATING_FILTER_OPTIONS = [
  { value: 'All', label: 'All Ratings' },
  { value: '5', label: '5 Stars Only' },
  { value: '4', label: '4 Stars Only' },
  { value: '3', label: '3 Stars Only' },
  { value: '2', label: '2 Stars Only' },
  { value: '1', label: '1 Star Only' },
];

// Used by ReplacementFilters.jsx
export const REPLACEMENT_FILTER_OPTIONS = [
  { value: 'All', label: 'All Requests' },
  { value: 'Pending Review', label: 'Pending Review' },
  { value: REPLACEMENT_STATUS.UNDER_REVIEW, label: REPLACEMENT_STATUS.UNDER_REVIEW },
  { value: REPLACEMENT_STATUS.APPROVED, label: REPLACEMENT_STATUS.APPROVED },
  { value: REPLACEMENT_STATUS.RESOLVED, label: REPLACEMENT_STATUS.RESOLVED },
  { value: REPLACEMENT_STATUS.REJECTED, label: REPLACEMENT_STATUS.REJECTED },
];

// Used by RatingsStars.jsx
export const STAR_VALUES = [1, 2, 3, 4, 5];
