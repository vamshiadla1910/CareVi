/**
 * Admin-only nurse accounts — talks to the Django backend (/api/v1/nurses/).
 * Creating a nurse can either email a set-password link or accept admin-created credentials.
 */
import { backendRequest } from './authService';

const NURSES_URL = '/api/v1/nurses/';

/** Every nurse account: { count, nurses: [...] } */
export async function listNurses() {
  const data = await backendRequest(NURSES_URL);
  return { count: data.count || 0, nurses: data.nurses || [] };
}

/** Create a nurse account. Returns { message, emailSent, nurse }. */
export async function createNurse({
  fullName, email, phone, experience, specialization, city, preferredShift, registrationNumber,
  password, confirmPassword,
}) {
  const data = await backendRequest(NURSES_URL, {
    method: 'POST',
    body: {
      fullName, email, phone, experience, specialization, city, preferredShift, registrationNumber,
      password, confirmPassword,
    },
  });
  return {
    message: data.message,
    emailSent: data.emailSent,
    credentialsCreated: data.credentialsCreated,
    nurse: data.nurse,
  };
}

export default { listNurses, createNurse };
