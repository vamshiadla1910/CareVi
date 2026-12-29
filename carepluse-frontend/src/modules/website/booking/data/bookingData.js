/* Fixed content, settings and labels for the booking module. */

// Used by NurseReplacement.jsx
export const REPLACEMENT_REASONS = [
  'Schedule mismatch',
  'Language preference',
  'Specialized skill needed',
  'Patient comfort',
  'Shift coverage change',
  'Other',
];

// Used by BookAppointment.jsx
export const HYD_CENTER = [17.385, 78.4867];

// Used by BookAppointment.jsx
export const HYD_BOUNDS = "76.8,16.9,79.5,18.1";

// Used by NurseReplacement.jsx
export const MIN_DETAILS = 15;

// Used by NurseReplacement.jsx
export const MAX_DETAILS = 500;

// Used by BookAppointment.jsx
export const EMOJI_REGEX = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{2190}-\u{21FF}\u{2300}-\u{23FF}\u{2B00}-\u{2BFF}]/gu;

// Used by BookAppointment.jsx
export const INITIAL_BOOKING_FORM = {
  patientName: '', phone: '', address: '', lat: '', lng: '',
  serviceRequired: '', purpose: '', description: '', treatmentTime: '', preferredDate: '',
};

// Used by booking pages (moved out of page logic; text unchanged)
export const BOOKING_MESSAGES = {
  PATIENT_NAME_REQUIRED: 'Patient Name is required',
  PATIENT_NAME_MIN: 'Patient Name must be at least 3 characters',
  PHONE_REQUIRED: 'Phone Number is required',
  ADDRESS_REQUIRED: 'Patient residence address is required for nurse dispatch',
  SERVICE_REQUIRED: 'Please select a nursing service from our catalog',
  PURPOSE_REQUIRED: 'Please specify the primary care purpose',
  DESCRIPTION_REQUIRED: 'Clinical description of condition / treatment is required',
  DESCRIPTION_MIN: 'Please provide at least 10 characters describing patient needs',
  TREATMENT_TIME_REQUIRED: 'Preferred treatment / service time is required',
  FORM_INCOMPLETE: 'Please complete all required fields correctly.',
  ACCOUNT_REQUIRED: 'Please create an account to send your request. Your details are saved.',
  SUBMIT_SUCCESS: 'Appointment request submitted successfully! Awaiting clinical approval.',
  SUBMIT_FAILED: 'Failed to submit appointment request. Please try again.',
  LOAD_BOOKINGS_FAILED: 'Could not load completed bookings.',
  REQUESTS_FORBIDDEN: 'This account cannot view patient requests. Sign in with the patient account that submitted the booking.',
  REQUESTS_UNAUTHORIZED: 'Your session has expired. Sign in again to view your booking history.',
  REQUESTS_FAILED: 'Could not load your care requests.',
  VERIFY_PAYMENT_FAILED: 'Unable to verify your payment. Refresh your booking history or contact the care team.',
  REPLACEMENT_REASON_REQUIRED: 'Please tell us why you need a different nurse.',
  REPLACEMENT_REASON_MIN: `Please add a bit more detail (at least ${MIN_DETAILS} characters).`,
  REPLACEMENT_SUCCESS: 'Nurse replacement request submitted for review.',
  REPLACEMENT_FAILED: 'Failed to submit request',
  REPLACEMENT_DELETE_FAILED: 'Could not delete the request',
};

