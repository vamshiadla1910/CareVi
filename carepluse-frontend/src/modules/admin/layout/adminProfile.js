import { DEFAULT_ADMIN } from '../../../services/authService';

/**
 * The admin details shown across the admin portal (top bar, side menu, profile).
 * Uses the signed-in admin's saved account so profile edits show everywhere.
 */
export function getAdminProfile(user) {
  return {
    ...DEFAULT_ADMIN,
    designation: 'Chief Clinical Supervisor',
    ...(user?.role === 'admin' ? user : {}),
  };
}

export default getAdminProfile;
