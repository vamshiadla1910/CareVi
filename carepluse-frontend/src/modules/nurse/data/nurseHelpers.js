/* Helper functions for nurse-facing profile and visit display. */
export function fmtTime(d) {
  return d.toLocaleString("en-IN", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: true });
}

export function fmtElapsed(sec) {
  const h = String(Math.floor(sec / 3600)).padStart(2, "0");
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${h} : ${m} : ${s}`;
}

export function getNurseProfile(user) {
  const nurse = user?.role === 'nurse' ? user : {};
  return {
    ...nurse,
    name: nurse.fullName || nurse.name || '',
    nurseId: nurse.nurseId || '',
    qualification: nurse.qualification || '',
    specialization: nurse.specialization || '',
    experience: nurse.experience || '',
    city: nurse.city || '',
    department: nurse.city || '',
    preferredShift: nurse.preferredShift || '',
    avatar: nurse.avatar || '',
  };
}
