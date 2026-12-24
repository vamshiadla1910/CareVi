/* Helper functions for the nurse module (no React, no fixed content). */
import { DEFAULT_NURSE } from '../../../services/mockExtendedData';

// Used by AssignedPatients.jsx
export function fmtTime(d) {
  return d.toLocaleString("en-IN", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: true });
}

// Used by AssignedPatients.jsx
export function fmtElapsed(sec) {
  const h = String(Math.floor(sec / 3600)).padStart(2, "0");
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${h} : ${m} : ${s}`;
}

/**
 * The nurse details shown across the nurse portal (top bar, side menu, profile).
 * Uses the signed-in nurse's saved account so profile edits show everywhere;
 * anyone else viewing the portal (e.g. an admin) sees the demo nurse.
 */
export function getNurseProfile(user) {
  return { ...DEFAULT_NURSE, ...(user?.role === 'nurse' ? user : {}) };
}
