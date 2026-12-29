import { backendRequest } from './authService';

const AVAILABLE_NURSES_URL = '/api/v1/admin/nurses/available/';
const ADMIN_BOOKINGS_URL = '/api/v1/admin/bookings';

function toNurseOption(nurse) {
  return {
    id: nurse.id,
    nurseId: nurse.nurseId || '',
    name: nurse.fullName,
    qual: nurse.qualification || 'Qualification not provided',
    skill: nurse.specialization || 'General nursing',
    exp: nurse.experience || 'Experience not provided',
    shift: nurse.preferredShift || 'Shift not specified',
    phone: nurse.phone || 'Phone not provided',
  };
}

export async function getAvailableNurses() {
  const response = await backendRequest(AVAILABLE_NURSES_URL);
  return (response.nurses || []).map(toNurseOption);
}

export async function assignNurse({ bookingId, nurseId }) {
  return backendRequest(`${ADMIN_BOOKINGS_URL}/${encodeURIComponent(bookingId)}/assign-nurse/`, {
    method: 'POST',
    body: { nurse_id: nurseId },
  });
}

export async function changeNurse({ bookingId, nurseId }) {
  return backendRequest(`${ADMIN_BOOKINGS_URL}/${encodeURIComponent(bookingId)}/assign-nurse/`, {
    method: 'PATCH',
    body: { nurse_id: nurseId },
  });
}

export default { getAvailableNurses, assignNurse, changeNurse };
