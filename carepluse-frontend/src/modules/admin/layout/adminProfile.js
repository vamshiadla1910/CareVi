/**
 * The admin details shown across the admin portal (top bar, side menu, profile).
 * Uses the signed-in admin's account (from the backend) so profile edits show everywhere.
 */
const ADMIN_DISPLAY_DEFAULTS = {
  designation: 'Clinical Administrator',
  department: 'Nursing Operations',
  avatar: '',
};

export function getAdminProfile(user) {
  return {
    ...ADMIN_DISPLAY_DEFAULTS,
    ...(user?.role === 'admin' ? user : {}),
  };
}

export default getAdminProfile;
