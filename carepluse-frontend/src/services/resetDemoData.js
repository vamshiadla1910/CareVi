/**
 * One-time clean-up: removes the old sample data and saved submissions that the admin
 * dashboard reads from this browser (patients, job applications, nurse change requests,
 * reviews, payments, uploaded resumes). Runs once per browser, before any service loads.
 * The sign-in session and the user's own profile edits are kept.
 */
const RESET_FLAG = 'carepulse_admin_data_reset_v1';

const LOCAL_KEYS = [
  'carepulse_patients_db',
  'carepulse_job_applications_db',
  'carepulse_replacements_db',
  'carepulse_reviews',
  'carepulse_read_notifications',
  'carepulse_latest_request_data',
  'carepulse_latest_request_id',
];
const SESSION_KEYS = ['carepulse_payments_db', 'carepulse_latest_request_data', 'carepulse_latest_request_id'];

try {
  if (typeof window !== 'undefined' && !localStorage.getItem(RESET_FLAG)) {
    LOCAL_KEYS.forEach((key) => localStorage.removeItem(key));
    SESSION_KEYS.forEach((key) => sessionStorage.removeItem(key));
    if (typeof indexedDB !== 'undefined') indexedDB.deleteDatabase('carepulse_files');
    localStorage.setItem(RESET_FLAG, new Date().toISOString());
  }
} catch {
  // storage blocked: nothing saved to clear
}
