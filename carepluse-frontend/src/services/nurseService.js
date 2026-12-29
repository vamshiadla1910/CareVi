import { backendRequest } from './authService';

const notifyNurseListeners = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('carepulse_nurse_updated'));
  }
};

function formatPhone(e164) {
  const digits = String(e164 || '').replace(/\D/g, '');
  const ten = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  return ten.length === 10 ? `+91 ${ten.slice(0, 5)} ${ten.slice(5)}` : e164 || '—';
}

function dataUrlToBlob(dataUrl) {
  const [header, encoded] = String(dataUrl).split(',');
  const type = (header.match(/^data:([^;]+)/) || [])[1] || 'image/jpeg';
  const bytes = atob(encoded);
  const array = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i += 1) array[i] = bytes.charCodeAt(i);
  return new Blob([array], { type });
}

function formatDateTime(iso) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-IN', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
}

function visitStatusLabel(status) {
  if (status === 'completed') return 'Completed';
  if (status === 'in_progress') return 'In Progress';
  return 'Pending';
}

function paymentLabel(booking) {
  const status = String(booking.payment_request?.status || '').toUpperCase();
  if (status === 'PAID') return 'Payment Successful';
  if (status === 'REQUESTED' || status === 'PENDING') return 'Payment Pending';
  if (status === 'FAILED') return 'Payment Failed';
  if (status === 'EXPIRED') return 'Payment Expired';
  return booking.status || 'Not Initiated';
}

function toAssignedPatient(booking) {
  const visit = booking.latest_visit || null;
  const start = formatDateTime(visit?.started_at);
  const end = formatDateTime(visit?.ended_at);
  const visitStatus = visitStatusLabel(booking.visit_status || visit?.status);
  let lastVisit = 'No visit recorded yet.';
  if (visit?.status === 'in_progress') lastVisit = `Visit In Progress — Started: ${start}`;
  if (visit?.status === 'completed') {
    lastVisit = `Visit Completed${visit.duration ? ` (${visit.duration})` : ''} — Started: ${start} | Ended: ${end}`;
  }
  const phone = formatPhone(booking.phone_number);
  return {
    id: booking.booking_reference || booking.id,
    bookingId: booking.id,
    patientIdCode: booking.patient_code || '',
    name: booking.patient_name || '',
    patientName: booking.patient_name || '',
    accountName: booking.account_name || '',
    patientEmail: booking.patient_email || '',
    phone,
    service: booking.service_name || 'Clinical Nursing Care',
    purpose: booking.purpose || booking.service_name || 'Clinical Nursing Care',
    time: booking.preferred_time || '—',
    date: booking.appointment_date || (booking.created_at || '').slice(0, 10),
    address: booking.address || '—',
    condition: booking.care_requirements || '—',
    additionalNotes: booking.additional_notes || '',
    payment: paymentLabel(booking),
    status: visitStatus.toUpperCase(),
    nurseAssignmentStatus: booking.nurse_assignment_status || '',
    visitStatus,
    rawVisitStatus: booking.visit_status || visit?.status || 'not_started',
    visitStartTime: start,
    rawVisitStartIso: visit?.started_at || null,
    visitEndTime: end,
    visitDuration: visit?.duration || null,
    visitPhotoUrl: visit?.start_selfie || '',
    endPhoto: visit?.end_selfie || '',
    visitNotes: visit?.notes || '',
    lastVisit,
    latestVisit: visit,
  };
}

export async function getAssignedPatients(filter = {}) {
  const params = new URLSearchParams();
  if (filter.search) params.set('search', filter.search);
  if (filter.status && filter.status !== 'All' && filter.status !== 'All Statuses') {
    const statusMap = { 'In Progress': 'in_progress', Completed: 'completed', Pending: 'not_started' };
    params.set('visit_status', statusMap[filter.status] || filter.status.toLowerCase());
  }
  const query = params.toString();
  const data = await backendRequest(`/api/v1/nurse/assigned-patients/${query ? `?${query}` : ''}`);
  return (data.patients || []).map(toAssignedPatient);
}

export async function getAssignmentRequests() {
  const data = await backendRequest('/api/v1/nurse/assignments/');
  return (data.requests || []).map((request) => ({
    ...request,
    booking: toAssignedPatient(request.booking),
  }));
}

export async function respondToAssignment(assignmentId, decision) {
  const data = await backendRequest(
    `/api/v1/nurse/assignments/${encodeURIComponent(assignmentId)}/decision/`,
    { method: 'POST', body: { decision } },
  );
  notifyNurseListeners();
  window.dispatchEvent(new CustomEvent('carepulse_patients_updated'));
  return data;
}

export async function getAssignedPatientDetail(bookingId) {
  const data = await backendRequest(`/api/v1/nurse/assigned-patients/${encodeURIComponent(bookingId)}/`);
  return {
    patient: toAssignedPatient(data.patient),
    visits: data.visits || [],
  };
}

export async function getNurseDashboardStats() {
  const data = await backendRequest('/api/v1/nurse/overview/');
  return data.overview;
}

function addPhoto(form, key, photo, filename) {
  if (photo instanceof Blob) {
    form.append(key, photo, photo.name || filename);
  } else if (typeof photo === 'string' && photo.startsWith('data:')) {
    form.append(key, dataUrlToBlob(photo), filename);
  } else {
    throw new Error('A valid selfie photo is required.');
  }
}

export async function startVisit(bookingId, photo) {
  if (!photo) throw new Error('Please take a selfie to start the visit.');
  const form = new FormData();
  addPhoto(form, 'start_selfie', photo, 'start-selfie.jpg');
  const data = await backendRequest(`/api/v1/nurse/visits/${encodeURIComponent(bookingId)}/start/`, {
    method: 'POST',
    body: form,
  });
  notifyNurseListeners();
  return data.visit;
}

export async function endVisit(bookingId, visitData = {}) {
  const photo = visitData.photoFile || visitData.photo || visitData.endPhoto || visitData.photoUrl;
  if (!photo) throw new Error('Please take a selfie to end the visit.');
  const form = new FormData();
  addPhoto(form, 'end_selfie', photo, 'end-selfie.jpg');
  form.append('notes', visitData.notes || '');
  const data = await backendRequest(`/api/v1/nurse/visits/${encodeURIComponent(bookingId)}/end/`, {
    method: 'POST',
    body: form,
  });
  notifyNurseListeners();
  return data.visit;
}

export async function uploadVisitPhoto(file) {
  if (!file) throw new Error('No image file selected.');
  if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Only JPG, PNG, and WEBP photos are supported.');
  }
  if (file.size > 5 * 1024 * 1024) throw new Error('Image size must be 5 MB or smaller.');
  const photoUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the selected photo.'));
    reader.readAsDataURL(file);
  });
  return { success: true, photoUrl };
}

export async function getVisitHistory() {
  const data = await backendRequest('/api/v1/nurse/visits/');
  return data.results || data.visits || [];
}

export async function getMyNurseProfile() {
  const data = await backendRequest('/api/v1/nurse/profile/');
  return data.profile;
}

export async function updateMyNurseProfile(profile) {
  const data = await backendRequest('/api/v1/nurse/profile/', { method: 'PATCH', body: profile });
  notifyNurseListeners();
  return data.profile;
}

export default {
  getAssignedPatients,
  getAssignmentRequests,
  respondToAssignment,
  getAssignedPatientDetail,
  getNurseDashboardStats,
  startVisit,
  endVisit,
  uploadVisitPhoto,
  getVisitHistory,
  getMyNurseProfile,
  updateMyNurseProfile,
};
