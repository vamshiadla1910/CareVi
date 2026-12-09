import { DEFAULT_NURSE } from '../../../services/mockExtendedData';

/**
 * The nurse details shown across the nurse portal (top bar, side menu, profile).
 * Uses the signed-in nurse's saved account so profile edits show everywhere;
 * anyone else viewing the portal (e.g. an admin) sees the demo nurse.
 */
export function getNurseProfile(user) {
  return { ...DEFAULT_NURSE, ...(user?.role === 'nurse' ? user : {}) };
}

export default getNurseProfile;
