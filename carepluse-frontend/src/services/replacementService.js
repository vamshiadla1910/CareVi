import { apiClient, isBackendConnected } from './api';
import { INITIAL_REPLACEMENTS } from './mockExtendedData';
import authService from './authService';
import { loadList, saveList, onOtherTabChange, nextIdNumber } from './sharedStore';

// Saved in this browser so nurse change requests reach the admin dashboard
const STORAGE_KEY = 'carepulse_replacements_db';

let memoryReplacements = loadList(STORAGE_KEY, INITIAL_REPLACEMENTS);
let replacementCounter = nextIdNumber(memoryReplacements, 102);

onOtherTabChange(STORAGE_KEY, () => {
  memoryReplacements = loadList(STORAGE_KEY, INITIAL_REPLACEMENTS);
  replacementCounter = nextIdNumber(memoryReplacements, 102);
  window.dispatchEvent(new CustomEvent('carepulse_replacements_updated'));
});

const notifyReplacementListeners = () => {
  saveList(STORAGE_KEY, memoryReplacements);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('carepulse_replacements_updated'));
  }
};

/**
 * Submit Nurse Replacement Request from User Profile
 */
export async function submitReplacementRequest(data) {
  if (isBackendConnected()) {
    return await apiClient('/api/replacements', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  await new Promise((r) => setTimeout(r, 600));

  const currentUser = authService.getCurrentUser();
  const now = new Date();
  const formattedDate = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  // A new patient has no booking of their own yet, so the page shows the demo booking.
  // Then the request must carry the signed-in patient's own name and phone, not the demo ones.
  const userName = currentUser?.name || currentUser?.fullName || '';
  const usesDemoBooking = Boolean(currentUser && data.bookingUserId && data.bookingUserId !== currentUser.id);

  const newRequest = {
    id: `REP-${replacementCounter++}`,
    userId: currentUser?.id || 'usr-101',
    userName: userName || 'Verified Patient',
    patientName: (usesDemoBooking ? userName : data.patientName) || data.patientName || 'Assigned Family Member',
    patientPhone: (usesDemoBooking ? currentUser.phone : data.patientPhone) || data.patientPhone || currentUser?.phone || '+91 98201 55667',
    bookingId: data.bookingId || 'BK-8001',
    currentNurseId: data.currentNurseId || 'agt-1',
    currentNurseName: data.currentNurseName.trim(),
    currentNursePhoto: data.currentNursePhoto || 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=400&q=80',
    serviceName: data.serviceName.trim(),
    reason: data.reason.trim(),
    requestDate: formattedDate,
    createdAt: now.toISOString(),
    status: 'Pending Review',
    adminNotes: '',
    replacementNurse: null,
  };

  memoryReplacements.unshift(newRequest);
  notifyReplacementListeners();
  return { success: true, request: newRequest };
}

/**
 * Get Replacement Requests for logged-in user
 */
export async function getUserReplacements() {
  if (isBackendConnected()) {
    return await apiClient('/api/replacements/my');
  }

  await new Promise((r) => setTimeout(r, 250));
  const currentUser = authService.getCurrentUser();
  if (!currentUser) return [];

  return memoryReplacements.filter(
    (rep) => rep.userId === currentUser.id || currentUser.role === 'admin' || rep.userId === 'usr-101'
  );
}

/**
 * Get all Replacement Requests for Admin Dashboard
 */
export async function getAllReplacements(filter = {}) {
  if (isBackendConnected()) {
    const query = new URLSearchParams(filter).toString();
    return await apiClient(`/api/replacements${query ? `?${query}` : ''}`);
  }

  await new Promise((r) => setTimeout(r, 300));
  let results = [...memoryReplacements];

  if (filter.status && filter.status !== 'All') {
    results = results.filter((r) => r.status === filter.status);
  }

  if (filter.search) {
    const q = filter.search.toLowerCase();
    results = results.filter(
      (r) =>
        r.patientName.toLowerCase().includes(q) ||
        r.currentNurseName.toLowerCase().includes(q) ||
        r.serviceName.toLowerCase().includes(q) ||
        r.bookingId.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
    );
  }

  return results;
}

/**
 * Update Replacement Request Status & optionally assign replacement nurse
 */
export async function updateReplacementStatus(id, newStatus, adminNotes = '', replacementNurse = null) {
  if (isBackendConnected()) {
    return await apiClient(`/api/replacements/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus, adminNotes, replacementNurse }),
    });
  }

  await new Promise((r) => setTimeout(r, 350));
  const idx = memoryReplacements.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error('Replacement request not found');

  memoryReplacements[idx] = {
    ...memoryReplacements[idx],
    status: newStatus,
    adminNotes: adminNotes || memoryReplacements[idx].adminNotes,
    replacementNurse: replacementNurse || memoryReplacements[idx].replacementNurse,
  };

  notifyReplacementListeners();
  return memoryReplacements[idx];
}

/**
 * Delete (withdraw) one of the user's replacement requests
 */
export async function deleteReplacementRequest(id) {
  if (isBackendConnected()) {
    return await apiClient(`/api/replacements/${id}`, { method: 'DELETE' });
  }

  await new Promise((r) => setTimeout(r, 300));
  const idx = memoryReplacements.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error('Replacement request not found');

  memoryReplacements.splice(idx, 1);
  notifyReplacementListeners();
  return { success: true, id };
}

export default {
  submitReplacementRequest,
  getUserReplacements,
  getAllReplacements,
  updateReplacementStatus,
  deleteReplacementRequest,
};
