/**
 * One-time clean-up: removes the old sample data and saved submissions that the admin
 * dashboard reads from this browser (patients, job applications, nurse change requests,
 * reviews, payments, uploaded resumes). Runs once per browser, before any service loads.
 * The sign-in session and the user's own profile edits are kept.
 */
import { STORAGE_KEYS } from '../app/config/storageKeys';
const RESET_FLAG = STORAGE_KEYS.ADMIN_DATA_RESET_FLAG;

const LOCAL_KEYS = [
  STORAGE_KEYS.PATIENTS_DB,
  STORAGE_KEYS.JOB_APPLICATIONS_DB,
  STORAGE_KEYS.REPLACEMENTS_DB,
  STORAGE_KEYS.REVIEWS,
  STORAGE_KEYS.READ_NOTIFICATIONS,
  STORAGE_KEYS.LATEST_REQUEST_DATA,
  STORAGE_KEYS.LATEST_REQUEST_ID,
];
const SESSION_KEYS = [STORAGE_KEYS.PAYMENTS_DB, STORAGE_KEYS.LATEST_REQUEST_DATA, STORAGE_KEYS.LATEST_REQUEST_ID];

try {
  if (typeof window !== 'undefined' && !localStorage.getItem(RESET_FLAG)) {
    LOCAL_KEYS.forEach((key) => localStorage.removeItem(key));
    SESSION_KEYS.forEach((key) => sessionStorage.removeItem(key));
    if (typeof indexedDB !== 'undefined') indexedDB.deleteDatabase(STORAGE_KEYS.FILES_DB);
    localStorage.setItem(RESET_FLAG, new Date().toISOString());
  }
} catch {
  // storage blocked: nothing saved to clear
}
