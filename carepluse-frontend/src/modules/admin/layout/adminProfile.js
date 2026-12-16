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
  const saved = user?.role === 'admin' ? user : {};
  // Empty saved values (not filled in yet) keep the default label
  const filled = Object.fromEntries(Object.entries(saved).filter(([, v]) => v !== '' && v != null));
  const profile = { ...ADMIN_DISPLAY_DEFAULTS, ...filled };
  return { ...profile, roleTitle: profile.roleTitle || profile.designation };
}

export default getAdminProfile;
