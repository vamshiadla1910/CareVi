import { apiClient, isBackendConnected } from './api';
import { INITIAL_PATIENTS, AVAILABLE_AGENTS } from './mockData';
import { createPaymentRequest } from './paymentService';
import { assignNurse } from './nurseAssignmentService';
import { createBookingFromPatientAssignment } from './bookingService';
import authService from './authService';
import { loadList, saveList, onOtherTabChange, nextIdNumber } from './sharedStore';

// Saved in this browser (localStorage) so Book Appointment requests reach the admin dashboard
const STORAGE_KEY = 'carepulse_patients_db';

const loadPatients = () => loadList(STORAGE_KEY, INITIAL_PATIENTS);
const persistPatients = (data) => saveList(STORAGE_KEY, data);

let memoryPatients = loadPatients();
let memoryAgents = [...AVAILABLE_AGENTS];
let patientIdCounter = nextIdNumber(memoryPatients, 1005);

// A request sent from another tab: reload and refresh any open admin page
onOtherTabChange(STORAGE_KEY, () => {
  memoryPatients = loadPatients();
  patientIdCounter = nextIdNumber(memoryPatients, 1005);
  window.dispatchEvent(new CustomEvent('carepulse_patients_updated'));
  window.dispatchEvent(new CustomEvent('carepulse_nurse_updated'));
});

const notifyListeners = () => {
  persistPatients(memoryPatients);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('carepulse_patients_updated'));
    window.dispatchEvent(new CustomEvent('carepulse_nurse_updated'));
  }
};

/**
 * Submit a new patient appointment request
 * Initial status: "Pending Approval"
 */
export async function submitPatientRequest(data) {
  if (isBackendConnected()) {
    return await apiClient('/api/patients', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Development simulation
  await new Promise((resolve) => setTimeout(resolve, 800));

  const currentUser = authService.getCurrentUser();
  const now = new Date();
  const formattedDate = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  const primaryPurpose = (data.serviceRequired || data.purpose || '').trim();
  const purposeDetail = data.purpose && data.serviceRequired && data.purpose !== data.serviceRequired ? ` (${data.purpose.trim()})` : '';

  const newPatient = {
    id: `PT-${patientIdCounter++}`,
    userId: currentUser?.id || 'usr-101',
    patientName: data.patientName.trim(),
    phone: data.phone.trim(),
    address: data.address.trim(),
    purpose: `${primaryPurpose}${purposeDetail}` || 'General Nursing Care',
    serviceRequired: data.serviceRequired || data.purpose || 'General Nursing Care',
    preferredDate: data.preferredDate || null,
    description: data.description.trim(),
    treatmentTime: data.treatmentTime.trim(),
    requestDate: formattedDate,
    createdAt: now.toISOString(),
    status: 'Pending Approval',
    requestStatus: 'Pending Approval',
    paymentStatus: 'Not Initiated',
    assignmentStatus: 'Not Assigned',
    paymentAmount: null,
    numericAmount: 0,
    paymentDescription: '',
    paymentDueDate: null,
    paymentDate: null,
    transactionId: null,
    paymentMethod: null,
    rejectionReason: '',
    acceptedDate: null,
    rejectedDate: null,
    history: [
      {
        date: formattedDate,
        action: 'Appointment Request Submitted via Book Appointment Page (Pending Clinical Review)',
        actor: 'Patient'
      }
    ],
    assignedAgent: null,
    adminNotes: ''
  };

  memoryPatients.unshift(newPatient);

  // Preserve latest request in localStorage so guest patients can track it
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('carepulse_latest_request_id', newPatient.id);
      localStorage.setItem('carepulse_latest_request_data', JSON.stringify(newPatient));
    } catch (e) {
      // ignore localStorage quota errors
    }
  }

  notifyListeners();
  return { success: true, patient: newPatient };
}

/**
 * Get all patient records with optional search/status filter
 */
export async function getPatients(filter = {}) {
  if (isBackendConnected()) {
    const query = new URLSearchParams(filter).toString();
    return await apiClient(`/api/patients${query ? `?${query}` : ''}`);
  }

  await new Promise((resolve) => setTimeout(resolve, 300));
  let results = [...memoryPatients];

  if (filter.status && filter.status !== 'All') {
    results = results.filter((p) => p.status === filter.status || p.requestStatus === filter.status);
  }

  if (filter.paymentStatus && filter.paymentStatus !== 'All') {
    results = results.filter((p) => p.paymentStatus === filter.paymentStatus);
  }

  if (filter.search) {
    const q = filter.search.toLowerCase();
    results = results.filter(
      (p) =>
        p.patientName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.phone.includes(q) ||
        p.purpose.toLowerCase().includes(q)
    );
  }

  return results;
}

/**
 * Get patient record by ID
 */
export async function getPatientById(id) {
  if (isBackendConnected()) {
    return await apiClient(`/api/patients/${id}`);
  }

  await new Promise((resolve) => setTimeout(resolve, 200));
  const patient = memoryPatients.find((p) => p.id === id);
  if (!patient) {
    throw new Error(`Patient with ID ${id} not found.`);
  }
  return { ...patient };
}

/**
 * Accept Patient Request (Admin Action)
 */
export async function acceptPatientRequest(id, note = '') {
  if (isBackendConnected()) {
    return await apiClient(`/api/patients/${id}/accept`, {
      method: 'POST',
      body: JSON.stringify({ note }),
    });
  }

  await new Promise((resolve) => setTimeout(resolve, 400));
  const index = memoryPatients.findIndex((p) => p.id === id);
  if (index === -1) throw new Error('Patient request not found');

  const now = new Date();
  const formattedDate = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  const current = memoryPatients[index];

  const historyEntry = { date: formattedDate, action: `Request Accepted by Clinical Administrator${note ? `: ${note}` : ''}`, actor: 'Admin' };

  memoryPatients[index] = {
    ...current,
    status: 'Accepted',
    requestStatus: 'Accepted',
    acceptedDate: formattedDate,
    adminNotes: note ? `${current.adminNotes ? current.adminNotes + '\n' : ''}${note}` : current.adminNotes,
    history: [historyEntry, ...current.history],
  };

  notifyListeners();
  return memoryPatients[index];
}

/**
 * Reject Patient Request (Admin Action)
 */
export async function rejectPatientRequest(id, reason = '') {
  if (isBackendConnected()) {
    return await apiClient(`/api/patients/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  await new Promise((resolve) => setTimeout(resolve, 400));
  const index = memoryPatients.findIndex((p) => p.id === id);
  if (index === -1) throw new Error('Patient request not found');

  const now = new Date();
  const formattedDate = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  const current = memoryPatients[index];

  const historyEntry = { date: formattedDate, action: `Request Rejected by Clinical Administrator: ${reason || 'Service requirements cannot be accommodated.'}`, actor: 'Admin' };

  memoryPatients[index] = {
    ...current,
    status: 'Rejected',
    requestStatus: 'Rejected',
    rejectedDate: formattedDate,
    rejectionReason: reason || 'Service requirements cannot be accommodated at this location/time.',
    paymentStatus: 'Payment Cancelled',
    assignmentStatus: 'Not Assigned',
    history: [historyEntry, ...current.history],
  };

  notifyListeners();
  return memoryPatients[index];
}

/**
 * Send Payment Request (Admin Action)
 * Links payment request and transitions status to "Payment Pending"
 */
export async function sendPaymentRequestToPatient(id, { amount, description, notes = '', dueDate = null }) {
  if (isBackendConnected()) {
    return await apiClient(`/api/patients/${id}/payment-request`, {
      method: 'POST',
      body: JSON.stringify({ amount, description, notes, dueDate }),
    });
  }

  await new Promise((resolve) => setTimeout(resolve, 400));
  const index = memoryPatients.findIndex((p) => p.id === id);
  if (index === -1) throw new Error('Patient request not found');

  const current = memoryPatients[index];
  if (current.status === 'Rejected') {
    throw new Error('Cannot send payment request for a rejected request.');
  }

  const cleanAmountStr = String(amount).replace(/[^0-9.]/g, '');
  const numericAmount = parseFloat(cleanAmountStr) || 0;
  if (numericAmount <= 0) {
    throw new Error('Please enter a valid positive payment amount.');
  }
  const formattedAmount = `₹${numericAmount.toLocaleString('en-IN')}`;

  const now = new Date();
  const formattedDate = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  // Create payment record in paymentService
  await createPaymentRequest({
    patientId: id,
    amount: formattedAmount,
    description: description || 'Clinical Nursing Care Advance Deposit',
    notes: notes || '',
    dueDate,
  });

  const historyEntry = { date: formattedDate, action: `Payment Request of ${formattedAmount} dispatched to Patient Portal`, actor: 'Admin' };

  memoryPatients[index] = {
    ...current,
    status: 'Payment Pending',
    requestStatus: 'Payment Pending',
    paymentStatus: 'Payment Pending',
    paymentAmount: formattedAmount,
    numericAmount,
    paymentDescription: description || 'Clinical Nursing Care Advance Deposit',
    paymentNotes: notes || '',
    paymentDueDate: dueDate || null,
    paymentRequestDate: formattedDate,
    history: [historyEntry, ...current.history],
  };

  notifyListeners();
  return memoryPatients[index];
}

/**
 * Record Payment Success (triggered upon verified user payment)
 */
export async function recordPaymentSuccess(id, { transactionId, paymentMethod, paidDate, amount }) {
  const index = memoryPatients.findIndex((p) => p.id === id);
  if (index === -1) return null;

  const current = memoryPatients[index];
  const now = new Date();
  const formattedDate = paidDate || `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  const historyEntry = {
    date: formattedDate,
    action: `Payment Verified: ${transactionId} (${amount || current.paymentAmount} via ${paymentMethod || 'Online'})`,
    actor: 'Payment Gateway'
  };

  memoryPatients[index] = {
    ...current,
    status: 'Payment Successful',
    requestStatus: 'Payment Successful',
    paymentStatus: 'Payment Successful',
    assignmentStatus: 'Ready for Assignment',
    transactionId,
    paymentMethod: paymentMethod || 'UPI / NetBanking',
    paymentDate: formattedDate,
    history: [historyEntry, ...current.history],
  };

  notifyListeners();
  return memoryPatients[index];
}

/**
 * Update patient details
 */
export async function updatePatientDetails(id, updates) {
  if (isBackendConnected()) {
    return await apiClient(`/api/patients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  await new Promise((resolve) => setTimeout(resolve, 400));
  const index = memoryPatients.findIndex((p) => p.id === id);
  if (index === -1) throw new Error('Patient not found');

  memoryPatients[index] = {
    ...memoryPatients[index],
    ...updates,
  };
  notifyListeners();
  return memoryPatients[index];
}

/**
 * Legacy/general status transition helper
 */
export async function updatePatientStatus(id, newStatus, note = '') {
  if (isBackendConnected()) {
    return await apiClient(`/api/patients/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus, note }),
    });
  }

  await new Promise((resolve) => setTimeout(resolve, 400));
  const index = memoryPatients.findIndex((p) => p.id === id);
  if (index === -1) throw new Error('Patient not found');

  const now = new Date();
  const formattedDate = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  const currentPatient = memoryPatients[index];
  const historyEntry = {
    date: formattedDate,
    action: `Status transitioned to "${newStatus}"${note ? `: ${note}` : ''}`,
    actor: 'Admin'
  };

  memoryPatients[index] = {
    ...currentPatient,
    status: newStatus,
    requestStatus: newStatus,
    adminNotes: note ? `${currentPatient.adminNotes ? currentPatient.adminNotes + '\n' : ''}${note}` : currentPatient.adminNotes,
    history: [historyEntry, ...currentPatient.history]
  };

  notifyListeners();
  return memoryPatients[index];
}

/**
 * Assign a certified nurse to a patient
 * CRITICAL RULE: Only callable after payment is verified as "Payment Successful"!
 */
export async function assignAgentToPatient(id, agent) {
  if (isBackendConnected()) {
    return await apiClient(`/api/patients/${id}/assign`, {
      method: 'POST',
      body: JSON.stringify({ agentId: agent.id }),
    });
  }

  await new Promise((resolve) => setTimeout(resolve, 400));
  const index = memoryPatients.findIndex((p) => p.id === id);
  if (index === -1) throw new Error('Patient not found');

  const currentPatient = memoryPatients[index];

  // Validation: Must have successful payment
  if (currentPatient.paymentStatus !== 'Payment Successful') {
    throw new Error('Cannot assign a nurse until payment is confirmed as "Payment Successful".');
  }

  const now = new Date();
  const formattedDate = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  const historyEntry = { date: formattedDate, action: `Assigned to Registered Nurse: ${agent.name} (${agent.agentId || 'CP-AGT'})`, actor: 'Admin' };
  const assignedAgentObj = {
    id: agent.id,
    name: agent.name,
    agentId: agent.agentId || 'CP-AGT-01',
    qualification: agent.qualification || 'B.Sc Nursing',
    phone: agent.phone || '+91 98765 43210',
    specialization: agent.specialization || 'Clinical Care',
    rating: agent.rating || '4.9 / 5.0',
    experience: agent.experience || '5 Years',
    avatar: agent.avatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
    assignedAt: formattedDate
  };

  memoryPatients[index] = {
    ...currentPatient,
    status: 'Nurse Assigned',
    requestStatus: 'Nurse Assigned',
    assignmentStatus: 'Nurse Assigned',
    assignedAgent: assignedAgentObj,
    history: [historyEntry, ...currentPatient.history]
  };

  // Record assignment in nurseAssignmentService and bookingService
  await assignNurse({
    patientId: id,
    nurseId: agent.id,
    nurse: assignedAgentObj,
    patientRequest: memoryPatients[index],
  });
  await createBookingFromPatientAssignment(memoryPatients[index], assignedAgentObj);

  notifyListeners();
  return memoryPatients[index];
}

/**
 * Get list of available nursing agents
 */
export async function getAvailableAgents() {
  if (isBackendConnected()) {
    return await apiClient('/api/agents');
  }
  return [...memoryAgents];
}

/**
 * Get all requests belonging to a user
 */
export async function getUserRequests(userId = null) {
  const current = authService.getCurrentUser();
  const all = await getPatients();
  
  if (current?.role === 'admin') {
    return all;
  }

  const targetId = userId || current?.id;
  if (targetId) {
    return all.filter((p) => p.userId === targetId);
  }

  const guestReqId = typeof window !== 'undefined' ? sessionStorage.getItem('carepulse_latest_request_id') : null;
  if (guestReqId) {
    return all.filter((p) => p.id === guestReqId);
  }

  return [];
}

export default {
  submitPatientRequest,
  getPatients,
  getPatientById,
  acceptPatientRequest,
  rejectPatientRequest,
  sendPaymentRequestToPatient,
  recordPaymentSuccess,
  updatePatientDetails,
  updatePatientStatus,
  assignAgentToPatient,
  getAvailableAgents,
  getUserRequests,
};
