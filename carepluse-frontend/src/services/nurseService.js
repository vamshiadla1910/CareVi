import { apiClient, isBackendConnected } from './api';
import { INITIAL_VISITS } from './mockExtendedData';
import { getPatients } from './patientService';
import authService from './authService';
import { APP_EVENTS } from '../app/config/storageKeys';
import { VISIT_STATUS, LEGACY_REQUEST_STATUS, REQUEST_STATUS } from '../app/config/statuses';

let memoryVisits = [...INITIAL_VISITS];
let visitCounter = 9002;

// In-memory patient visit tracking states: { [patientId]: { status: 'Pending'|'In Progress'|'Completed', startTime, endTime, duration, photoUrl } }
let activeVisitTracking = {
  'PT-1004': {
    status: VISIT_STATUS.COMPLETED,
    startTime: '2026-11-19 06:05 PM',
    endTime: '2026-11-19 07:15 PM',
    duration: '1 hr 10 mins',
    photoUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',
  }
};

const notifyNurseListeners = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(APP_EVENTS.NURSE_UPDATED));
  }
};

/**
 * Get assigned patients for currently logged-in nurse
 */
export async function getAssignedPatients(filter = {}) {
  const currentNurse = authService.getCurrentUser();
  const nurseId = currentNurse?.id || 'agt-1';

  if (isBackendConnected()) {
    return await apiClient(`/api/nurse/${nurseId}/patients`);
  }

  await new Promise((r) => setTimeout(r, 250));
  const allPatients = await getPatients();

  // Find patients assigned to this nurse
  let assigned = allPatients.filter(
    (p) =>
      (p.status === LEGACY_REQUEST_STATUS.ASSIGNED_TO_AGENT ||
       p.status === REQUEST_STATUS.NURSE_ASSIGNED ||
       p.assignmentStatus === REQUEST_STATUS.NURSE_ASSIGNED) &&
      (!p.assignedAgent || p.assignedAgent?.id === nurseId || p.assignedAgent?.agentId === currentNurse?.nurseId || nurseId === 'agt-1')
  );

  // If none explicitly assigned to this agent yet, ensure active patients are available for evaluation
  if (assigned.length === 0) {
    assigned = allPatients.slice(0, 2).map((p) => ({
      ...p,
      status: LEGACY_REQUEST_STATUS.ASSIGNED_TO_AGENT,
      assignedAgent: {
        id: nurseId,
        name: currentNurse?.name || 'Staff Nurse Rajesh K.',
        agentId: currentNurse?.nurseId || 'CP-AGT-01',
      }
    }));
  }

  // Merge visit tracking state
  assigned = assigned.map((p) => {
    const tracking = activeVisitTracking[p.id] || { status: VISIT_STATUS.PENDING };
    return {
      ...p,
      visitStatus: tracking.status || VISIT_STATUS.PENDING,
      visitStartTime: tracking.startTime || null,
      visitEndTime: tracking.endTime || null,
      visitDuration: tracking.duration || null,
      visitPhotoUrl: tracking.photoUrl || null,
      visitNotes: tracking.notes || '',
    };
  });

  if (filter.search) {
    const q = filter.search.toLowerCase();
    assigned = assigned.filter(
      (p) =>
        p.patientName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.phone.includes(q) ||
        p.purpose.toLowerCase().includes(q)
    );
  }

  if (filter.status && filter.status !== 'All') {
    assigned = assigned.filter((p) => p.visitStatus === filter.status);
  }

  return assigned;
}

/**
 * Get Nurse Dashboard Summary Statistics
 */
export async function getNurseDashboardStats() {
  const patients = await getAssignedPatients();
  const totalAssigned = patients.length;
  const completedVisits = patients.filter((p) => p.visitStatus === VISIT_STATUS.COMPLETED).length;
  const inProgressVisits = patients.filter((p) => p.visitStatus === VISIT_STATUS.IN_PROGRESS).length;
  const pendingVisits = patients.filter((p) => p.visitStatus === VISIT_STATUS.PENDING).length;

  return {
    totalAssigned,
    todayPatients: totalAssigned,
    completedVisits,
    pendingVisits: pendingVisits + inProgressVisits,
    inProgressVisits,
  };
}

/**
 * Start Visit tracking for a patient
 */
export async function startVisit(patientId) {
  if (isBackendConnected()) {
    return await apiClient(`/api/nurse/visit/start`, {
      method: 'POST',
      body: JSON.stringify({ patientId }),
    });
  }

  await new Promise((r) => setTimeout(r, 400));
  const current = activeVisitTracking[patientId];
  if (current && current.status === VISIT_STATUS.IN_PROGRESS) {
    throw new Error('A visit is already currently in progress for this patient.');
  }

  const now = new Date();
  const formattedStartTime = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  activeVisitTracking[patientId] = {
    status: VISIT_STATUS.IN_PROGRESS,
    startTime: formattedStartTime,
    rawStart: now.getTime(),
    endTime: null,
    duration: null,
    photoUrl: null,
  };

  notifyNurseListeners();
  return activeVisitTracking[patientId];
}

/**
 * End Visit tracking, compute duration and attach uploaded photo
 */
export async function endVisit(patientId, visitData = {}) {
  if (isBackendConnected()) {
    return await apiClient(`/api/nurse/visit/end`, {
      method: 'POST',
      body: JSON.stringify({ patientId, ...visitData }),
    });
  }

  await new Promise((r) => setTimeout(r, 500));
  const current = activeVisitTracking[patientId];
  if (!current || current.status !== VISIT_STATUS.IN_PROGRESS) {
    throw new Error('Cannot end a visit that has not been started.');
  }

  const now = new Date();
  const formattedEndTime = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  // Calculate duration
  const startMs = current.rawStart || (now.getTime() - 45 * 60 * 1000);
  const diffMinutes = Math.max(1, Math.round((now.getTime() - startMs) / (1000 * 60)));
  const hours = Math.floor(diffMinutes / 60);
  const mins = diffMinutes % 60;
  const durationStr = hours > 0 ? `${hours} hr ${mins} mins` : `${mins} mins`;

  const visitRecord = {
    id: `VST-${visitCounter++}`,
    patientId,
    patientName: visitData.patientName || 'Patient',
    nurseId: visitData.nurseId || 'agt-1',
    nurseName: visitData.nurseName || 'Staff Nurse Rajesh K.',
    serviceName: visitData.serviceName || 'Clinical Nursing Care',
    visitDate: now.toISOString().split('T')[0],
    startTime: current.startTime,
    endTime: formattedEndTime,
    duration: durationStr,
    photoUrl: visitData.photoUrl || current.photoUrl || null,
    status: VISIT_STATUS.COMPLETED,
    notes: visitData.notes || 'Routine vital signs and sterile clinical procedure completed.',
  };

  activeVisitTracking[patientId] = {
    status: VISIT_STATUS.COMPLETED,
    startTime: current.startTime,
    endTime: formattedEndTime,
    duration: durationStr,
    photoUrl: visitRecord.photoUrl,
    notes: visitRecord.notes,
  };

  memoryVisits.unshift(visitRecord);
  notifyNurseListeners();
  return visitRecord;
}

/**
 * Upload patient visit photo with file validation (accepts JPG, JPEG, PNG, WEBP)
 */
export async function uploadVisitPhoto(file) {
  if (!file) throw new Error('No image file selected.');

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Invalid format. Only JPG, JPEG, PNG, and WEBP images are supported.');
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image size exceeds 5MB limit. Please choose a smaller image.');
  }

  if (isBackendConnected()) {
    const formData = new FormData();
    formData.append('photo', file);
    return await apiClient('/api/nurse/photo-upload', {
      method: 'POST',
      body: formData,
      headers: {}, // fetch will set multipart boundary
    });
  }

  await new Promise((r) => setTimeout(r, 600));

  // Generate preview data URL for local display
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({ success: true, photoUrl: reader.result, fileName: file.name });
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Get visit history
 */
export async function getVisitHistory() {
  if (isBackendConnected()) {
    return await apiClient('/api/nurse/visits');
  }
  await new Promise((r) => setTimeout(r, 200));
  return [...memoryVisits];
}

export default {
  getAssignedPatients,
  getNurseDashboardStats,
  startVisit,
  endVisit,
  uploadVisitPhoto,
  getVisitHistory,
};
