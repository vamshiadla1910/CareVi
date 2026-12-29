/**
 * Admin-only nurse accounts — talks to the Django backend (/api/v1/nurses/).
 * Creating a nurse emails them a link to set their own password.
 */
import { adminBackendRequest } from './adminAuthService';

const NURSES_URL = '/api/v1/nurses/';

/** Every nurse account: { count, nurses: [...] } */
export async function listNurses() {
  const data = await adminBackendRequest(NURSES_URL);
  return { count: data.count || 0, nurses: data.nurses || [] };
}

/** Create a nurse account. Returns { message, emailSent, nurse }. */
export async function createNurse({ fullName, email, phone, experience, specialization, city, preferredShift, registrationNumber }) {
  const data = await adminBackendRequest(NURSES_URL, {
    method: 'POST',
    body: { fullName, email, phone, experience, specialization, city, preferredShift, registrationNumber },
  });
  return { message: data.message, emailSent: data.emailSent, nurse: data.nurse };
}

export default { listNurses, createNurse };
