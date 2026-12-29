/* Names the website uses in the browser, in one place.
   Changing a STORAGE_KEYS value makes browsers forget what they saved under the old name. */

// localStorage / sessionStorage keys, and the IndexedDB database used for uploaded files
export const STORAGE_KEYS = {
  SESSION_USER: 'carepulse_session_user',
  SESSION_ADMIN_USER: 'carepulse_admin_session_user',
  PROFILE_EXTRAS: 'carepulse_profile_extras',
  BOOKING_DRAFT: 'carepulse_booking_draft',
  LATEST_REQUEST_ID: 'carepulse_latest_request_id',
  LATEST_REQUEST_DATA: 'carepulse_latest_request_data',
  PATIENT_WORKFLOW: 'carepulse_patient_workflow',
  PATIENTS_DB: 'carepulse_patients_db',
  JOB_APPLICATIONS_DB: 'carepulse_job_applications_db',
  REPLACEMENTS_DB: 'carepulse_replacements_db',
  PAYMENTS_DB: 'carepulse_payments_db',
  REVIEWS: 'carepulse_reviews',
  READ_NOTIFICATIONS: 'carepulse_read_notifications',
  ADMIN_DATA_RESET_FLAG: 'carepulse_admin_data_reset_v1',
  FILES_DB: 'carepulse_files',
};

// window events: one part of the website tells the others that something changed
export const APP_EVENTS = {
  SESSION_EXPIRED: 'carepulse-session-expired',
  ADMIN_SESSION_EXPIRED: 'carepulse-admin-session-expired',
  PATIENTS_UPDATED: 'carepulse_patients_updated',
  BOOKINGS_UPDATED: 'carepulse_bookings_updated',
  PAYMENTS_UPDATED: 'carepulse_payments_updated',
  JOBS_UPDATED: 'carepulse_jobs_updated',
  NURSE_UPDATED: 'carepulse_nurse_updated',
  REPLACEMENTS_UPDATED: 'carepulse_replacements_updated',
  REVIEWS_UPDATED: 'carepulse_reviews_updated',
};
