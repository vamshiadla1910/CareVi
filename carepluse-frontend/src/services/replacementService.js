import { backendRequest } from './authService';
import { getAvailableNurses } from './nurseAssignmentService';
import { APP_EVENTS } from '../app/config/storageKeys';

const STATUS_LABELS = {
  pending: 'Pending Review',
  approved: 'Approved',
  rejected: 'Rejected',
  completed: 'Resolved',
};

function notifyReplacementListeners() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(APP_EVENTS.REPLACEMENTS_UPDATED));
    window.dispatchEvent(new CustomEvent(APP_EVENTS.PATIENTS_UPDATED));
  }
}

function formatDate(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.toISOString().split('T')[0]} ${date.toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit',
  })}`;
}

function toReplacementRecord(record) {
  return {
    id: record.id,
    reference: record.reference || record.id,
    bookingId: record.booking_reference || record.booking_id,
    bookingUuid: record.booking_id || record.booking,
    userName: record.user_name || 'Verified Patient',
    patientName: record.patient_name || 'Assigned Patient',
    patientPhone: record.patient_phone || '—',
    currentNurseId: record.current_nurse_id || null,
    currentNurseName: record.current_nurse_name || 'Assigned Nurse',
    currentNursePhoto: record.current_nurse_photo || '',
    serviceName: record.service_name || 'Nursing Care',
    reason: record.reason || '',
    requestDate: formatDate(record.created_at),
    createdAt: record.created_at,
    status: STATUS_LABELS[record.status] || record.status_label || record.status,
    rawStatus: record.status,
    adminNotes: record.admin_note || '',
    replacementNurse: record.new_nurse_id ? {
      id: record.new_nurse_id,
      name: record.new_nurse_name || 'Replacement Nurse',
      dept: record.new_nurse_specialization || 'Nursing',
    } : null,
  };
}

async function fetchAllPages(url) {
  const results = [];
  let page = 1;
  while (true) {
    const data = await backendRequest(`${url}${url.includes('?') ? '&' : '?'}page=${page}`);
    results.push(...(data.results || []));
    if (!data.next) return results;
    page += 1;
  }
}

export async function submitReplacementRequest(payload) {
  const response = await backendRequest('/api/v1/replacements/', {
    method: 'POST',
    body: {
      booking_id: payload.bookingId || payload.booking_id,
      reason: (payload.reason || '').trim(),
    },
  });
  notifyReplacementListeners();
  return {
    success: true,
    message: response.message,
    request: toReplacementRecord(response.replacement),
  };
}

export async function getUserReplacements() {
  const records = await fetchAllPages('/api/v1/replacements/my-requests/');
  return records.map(toReplacementRecord);
}

export async function getAllReplacements(filter = {}) {
  const params = new URLSearchParams();
  if (filter.status && filter.status !== 'All') {
    const statuses = {
      'Pending Review': 'pending',
      'Under Review': 'pending',
      Pending: 'pending',
      Approved: 'completed',
      Resolved: 'completed',
      Completed: 'completed',
      Rejected: 'rejected',
    };
    params.set('status', statuses[filter.status] || filter.status.toLowerCase());
  }
  if (filter.search) params.set('search', filter.search);
  const query = params.toString();
  const records = await fetchAllPages(`/api/v1/admin/replacements/${query ? `?${query}` : ''}`);
  return records.map(toReplacementRecord);
}

export async function getReplacementCandidates() {
  const nurses = await getAvailableNurses();
  return nurses.map((nurse) => ({ id: nurse.id, name: nurse.name, dept: nurse.skill }));
}

export async function approveReplacementRequest(id, { newNurseId, adminNote = '' }) {
  if (!newNurseId) throw new Error('Please choose a replacement nurse before approving.');
  const response = await backendRequest(`/api/v1/admin/replacements/${id}/approve/`, {
    method: 'PATCH',
    body: { new_nurse_id: newNurseId, admin_note: adminNote },
  });
  notifyReplacementListeners();
  return toReplacementRecord(response.replacement);
}

export async function rejectReplacementRequest(id, { adminNote = '' }) {
  const response = await backendRequest(`/api/v1/admin/replacements/${id}/reject/`, {
    method: 'PATCH',
    body: { admin_note: adminNote },
  });
  notifyReplacementListeners();
  return toReplacementRecord(response.replacement);
}

export async function updateReplacementStatus(id, newStatus, adminNotes = '', replacementNurse = null) {
  if (newStatus === 'Rejected' || newStatus === 'rejected') {
    return rejectReplacementRequest(id, { adminNote: adminNotes });
  }
  return approveReplacementRequest(id, {
    newNurseId: replacementNurse?.id || replacementNurse,
    adminNote: adminNotes,
  });
}

export async function deleteReplacementRequest(id) {
  const response = await backendRequest(`/api/v1/replacements/${id}/`, { method: 'DELETE' });
  notifyReplacementListeners();
  return response;
}

export default {
  submitReplacementRequest,
  getUserReplacements,
  getAllReplacements,
  getReplacementCandidates,
  approveReplacementRequest,
  rejectReplacementRequest,
  updateReplacementStatus,
  deleteReplacementRequest,
};
