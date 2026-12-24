import { apiClient, isBackendConnected } from './api';
import { AVAILABLE_AGENTS } from './mockData';
import { APP_EVENTS } from '../app/config/storageKeys';
import { REQUEST_STATUS } from '../app/config/statuses';

let assignmentCounter = 701;
let memoryAssignments = [
  {
    id: 'ASN-701',
    patientRequestId: 'PT-1004',
    patientId: 'PT-1004',
    nurseId: 'agt-1',
    nurseName: 'Staff Nurse Rajesh K.',
    serviceName: 'Infusion / IV Therapy',
    assignedDate: '2026-11-15 02:00 PM',
    assignmentStatus: REQUEST_STATUS.NURSE_ASSIGNED,
  }
];

const notifyAssignmentListeners = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(APP_EVENTS.NURSE_UPDATED));
    window.dispatchEvent(new CustomEvent(APP_EVENTS.PATIENTS_UPDATED));
  }
};

/**
 * Get available nurses for assignment
 */
export async function getAvailableNurses() {
  if (isBackendConnected()) {
    return await apiClient('/api/nurse-assignment/available');
  }

  await new Promise((r) => setTimeout(r, 200));
  return [...AVAILABLE_AGENTS];
}

/**
 * Assign a certified nurse to a patient
 * Validation rule: Only callable after payment is successful
 */
export async function assignNurse({ patientId, nurseId, nurse, patientRequest }) {
  if (isBackendConnected()) {
    return await apiClient('/api/nurse-assignment/assign', {
      method: 'POST',
      body: JSON.stringify({ patientId, nurseId }),
    });
  }

  await new Promise((r) => setTimeout(r, 400));

  const now = new Date();
  const formattedDate = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  const newAssignment = {
    id: `ASN-${assignmentCounter++}`,
    patientRequestId: patientId,
    patientId,
    nurseId: nurseId || nurse?.id,
    nurseName: nurse?.name || 'Staff Nurse',
    serviceName: patientRequest?.purpose || 'Clinical Nursing Care',
    assignedDate: formattedDate,
    assignmentStatus: REQUEST_STATUS.NURSE_ASSIGNED,
  };

  memoryAssignments.unshift(newAssignment);
  notifyAssignmentListeners();
  return { success: true, assignment: newAssignment };
}

/**
 * Get nurse assignment for a specific patient
 */
export async function getNurseAssignment(patientId) {
  if (isBackendConnected()) {
    return await apiClient(`/api/nurse-assignment/patient/${patientId}`);
  }

  await new Promise((r) => setTimeout(r, 150));
  return memoryAssignments.find((a) => a.patientId === patientId || a.patientRequestId === patientId) || null;
}

/**
 * Get all patients assigned to a specific nurse ID
 */
export async function getNurseAssignedPatients(nurseId) {
  if (isBackendConnected()) {
    return await apiClient(`/api/nurse-assignment/nurse/${nurseId}`);
  }

  await new Promise((r) => setTimeout(r, 200));
  return memoryAssignments.filter((a) => a.nurseId === nurseId);
}

export default {
  getAvailableNurses,
  assignNurse,
  getNurseAssignment,
  getNurseAssignedPatients,
};
