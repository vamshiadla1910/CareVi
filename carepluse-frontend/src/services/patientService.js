/**
 * Patient appointment requests, stored in the Django backend (/api/v1/bookings/).
 *
 * The Book Appointment form, the admin "Patient Details" page and the patient's "My Requests" page all
 * use the functions below, with the same names and record shape as before, so their screens are
 * unchanged. Records now come from the server, so a request made on one computer shows up in the
 * admin dashboard on any computer.
 *
 * Still browser-only: the payment-request and nurse-assignment steps (the backend has no payment or
 * nurse-assignment API yet). They are kept in this browser, linked to each request's reference.
 */
import { AVAILABLE_AGENTS } from './mockData';
import { assignNurse } from './nurseAssignmentService';
import { createBookingFromPatientAssignment } from './bookingService';
import { createPaymentRequest } from './paymentService';
import authService, { backendRequest } from './authService';
import { onOtherTabChange } from './sharedStore';

const BOOKINGS = '/api/v1/bookings';

// Backend status → the words the dashboard already uses
const STATUS_TEXT = {
  PENDING: 'Pending Approval',
  APPROVED: 'Accepted',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
  COMPLETED: 'Completed',
};

/* ---------- browser-only payment / nurse steps, keyed by booking reference ---------- */
const WORKFLOW_KEY = 'carepulse_patient_workflow';

function loadWorkflow() {
  try {
    const saved = JSON.parse(localStorage.getItem(WORKFLOW_KEY) || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

let workflow = loadWorkflow();

function saveWorkflow(reference, changes, historyEntry) {
  const current = workflow[reference] || {};
  workflow = {
    ...workflow,
    [reference]: {
      ...current,
      ...changes,
      history: historyEntry ? [historyEntry, ...(current.history || [])] : current.history || [],
    },
  };
  try { localStorage.setItem(WORKFLOW_KEY, JSON.stringify(workflow)); } catch { /* storage full or blocked */ }
}

const notifyListeners = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('carepulse_patients_updated'));
    window.dispatchEvent(new CustomEvent('carepulse_nurse_updated'));
  }
};

onOtherTabChange(WORKFLOW_KEY, () => {
  workflow = loadWorkflow();
  notifyListeners();
});

/* ---------- helpers ---------- */
const bookingIdByReference = new Map(); // "CP-20261215-ABC123" → server id (UUID)

function nowStamp(date = new Date()) {
  return `${date.toLocaleDateString('en-CA')} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}

/** "+919876543210" → "+91 98765 43210" */
function formatPhone(e164) {
  const digits = String(e164 || '').replace(/\D/g, '');
  const ten = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  return ten.length === 10 ? `+91 ${ten.slice(0, 5)} ${ten.slice(5)}` : e164 || '';
}

function currentRole() {
  return authService.getCurrentUser()?.role || null;
}

/** A booking from the server → the patient-request record the screens use. */
function toPatientRecord(b) {
  bookingIdByReference.set(b.booking_reference, b.id);
  const extra = workflow[b.booking_reference] || {};
  const requestDate = nowStamp(new Date(b.created_at));
  const service = b.service_name;
  const purpose = b.purpose && b.purpose !== service ? `${service} (${b.purpose})` : service;

  // After approval, the browser-only payment / nurse steps show their own status.
  let status = STATUS_TEXT[b.status] || b.status;
  if (b.status === 'APPROVED' && extra.status) status = extra.status;

  const rejected = b.status === 'REJECTED';
  return {
    paymentAmount: null,
    numericAmount: 0,
    paymentDescription: '',
    paymentDueDate: null,
    paymentDate: null,
    transactionId: null,
    paymentMethod: null,
    acceptedDate: null,
    rejectedDate: null,
    assignedAgent: null,
    ...extra,
    id: b.booking_reference,
    bookingId: b.id,
    patientName: b.patient_name,
    accountName: b.account_name,
    email: b.patient_email,
    phone: formatPhone(b.phone_number),
    address: b.address,
    city: b.city,
    lat: b.latitude,
    lng: b.longitude,
    locationUrl: b.map_url,
    purpose,
    serviceRequired: service,
    preferredDate: b.appointment_date,
    description: b.care_requirements,
    treatmentTime: b.preferred_time,
    additionalNotes: b.additional_notes,
    requestDate,
    createdAt: b.created_at,
    updatedAt: b.updated_at,
    status,
    requestStatus: status,
    bookingStatus: b.status,
    paymentStatus: rejected ? 'Payment Cancelled' : extra.paymentStatus || 'Not Initiated',
    assignmentStatus: rejected ? 'Not Assigned' : extra.assignmentStatus || 'Not Assigned',
    rejectionReason: rejected ? b.admin_notes || 'Service requirements cannot be accommodated at this location/time.' : '',
    adminNotes: b.admin_notes,
    history: [
      ...(extra.history || []),
      { date: requestDate, action: 'Appointment Request Submitted via Book Appointment Page (Pending Clinical Review)', actor: 'Patient' },
    ],
  };
}

/** Every page of a paginated list from the server. */
async function fetchAll(url) {
  const all = [];
  let page = 1;
  for (;;) {
    const sep = url.includes('?') ? '&' : '?';
    const data = await backendRequest(`${url}${sep}page=${page}`);
    all.push(...(data.results || []));
    if (!data.next) return all;
    page += 1;
  }
}

/** Server id for a reference such as "CP-20261215-ABC123" (looked up once, then remembered). */
async function bookingIdFor(reference) {
  if (bookingIdByReference.has(reference)) return bookingIdByReference.get(reference);
  const list = currentRole() === 'admin' ? `${BOOKINGS}/` : `${BOOKINGS}/my-bookings/`;
  const data = await backendRequest(`${list}?search=${encodeURIComponent(reference)}`);
  const match = (data.results || []).find((b) => b.booking_reference === reference);
  if (!match) throw new Error(`Patient request ${reference} not found.`);
  bookingIdByReference.set(reference, match.id);
  return match.id;
}

/** Change the status on the server; returns the updated booking from the server. */
async function changeStatus(reference, status, adminNotes) {
  const id = await bookingIdFor(reference);
  const body = { status };
  if (adminNotes !== undefined) body.admin_notes = adminNotes;
  const res = await backendRequest(`${BOOKINGS}/${id}/status/`, { method: 'PATCH', body });
  return res.booking;
}

/*
 * The admin header's notification bell lists the newest requests saved under this key.
 * Keep a short copy of the newest server requests there (only when something new arrives).
 */
const BELL_KEY = 'carepulse_patients_db';

function updateBell(records) {
  const newest = records.slice(0, 3).map(({ id, patientName, purpose, createdAt }) => ({ id, patientName, purpose, createdAt }));
  const text = JSON.stringify(newest);
  try {
    if (localStorage.getItem(BELL_KEY) === text) return;
    localStorage.setItem(BELL_KEY, text);
  } catch {
    return;
  }
  notifyListeners();
}

/* ---------- public functions (same names as before) ---------- */

/**
 * Submit a new patient appointment request (Book Appointment form).
 * Saved on the server with status "Pending Approval".
 */
export async function submitPatientRequest(data) {
  const hasPin = data.lat !== '' && data.lat != null && data.lng !== '' && data.lng != null;
  let res;
  try {
    res = await backendRequest(`${BOOKINGS}/`, {
      method: 'POST',
      body: {
        patient_name: (data.patientName || '').trim(),
        phone_number: data.phone,
        service: data.serviceRequired,
        purpose: (data.purpose || '').trim(),
        care_requirements: (data.description || '').trim(),
        preferred_time: (data.treatmentTime || '').trim(),
        appointment_date: data.preferredDate || null,
        address: (data.address || '').trim(),
        latitude: hasPin ? Number(data.lat) : null,
        longitude: hasPin ? Number(data.lng) : null,
      },
    });
  } catch (err) {
    if (err.status === 403) {
      throw Object.assign(new Error('Only patient accounts can book appointments. Please sign in with a patient account.'), { status: 403 });
    }
    throw err;
  }

  const patient = toPatientRecord(res.booking);
  // Lets the "My Requests" page open this request straight away
  try {
    localStorage.setItem('carepulse_latest_request_id', patient.id);
  } catch { /* storage blocked */ }
  notifyListeners();
  return { success: true, message: res.message, patient };
}

/**
 * Patient requests with optional search / status filter.
 * Admin: every request. Patient: only their own. Others (nurse, signed out): none.
 */
export async function getPatients(filter = {}) {
  const role = currentRole();
  let bookings = [];
  if (role === 'admin') bookings = await fetchAll(`${BOOKINGS}/`);
  else if (role === 'user') bookings = await fetchAll(`${BOOKINGS}/my-bookings/`);
  let results = bookings.map(toPatientRecord);
  if (role === 'admin') updateBell(results);

  if (filter.status && filter.status !== 'All') {
    results = results.filter((p) => p.status === filter.status || p.requestStatus === filter.status);
  }
  if (filter.paymentStatus && filter.paymentStatus !== 'All') {
    results = results.filter((p) => p.paymentStatus === filter.paymentStatus);
  }
  if (filter.search) {
    const q = filter.search.toLowerCase();
    results = results.filter((p) =>
      [p.patientName, p.id, p.phone, p.purpose].join(' ').toLowerCase().includes(q));
  }
  return results;
}

/** One request by its reference (the owner or an admin). */
export async function getPatientById(id) {
  const bookingId = await bookingIdFor(id);
  const data = await backendRequest(`${BOOKINGS}/${bookingId}/`);
  return toPatientRecord(data.booking);
}

/** Accept a request (admin). The note, if any, is shown to the patient. */
export async function acceptPatientRequest(id, note = '') {
  const booking = await changeStatus(id, 'APPROVED', note || undefined);
  saveWorkflow(id, { acceptedDate: nowStamp() }, {
    date: nowStamp(), action: `Request Accepted by Clinical Administrator${note ? `: ${note}` : ''}`, actor: 'Admin',
  });
  notifyListeners();
  return toPatientRecord(booking);
}

/** Reject a request (admin). The reason is shown to the patient. */
export async function rejectPatientRequest(id, reason = '') {
  const text = reason || 'Service requirements cannot be accommodated at this location/time.';
  const booking = await changeStatus(id, 'REJECTED', text);
  saveWorkflow(id, { rejectedDate: nowStamp() }, {
    date: nowStamp(), action: `Request Rejected by Clinical Administrator: ${text}`, actor: 'Admin',
  });
  notifyListeners();
  return toPatientRecord(booking);
}

/** Send a payment request to the patient (admin). Browser-only step, see the note at the top. */
export async function sendPaymentRequestToPatient(id, { amount, description, notes = '', dueDate = null }) {
  const current = await getPatientById(id);
  if (current.bookingStatus === 'REJECTED' || current.bookingStatus === 'CANCELLED') {
    throw new Error(`Cannot send payment request for a ${current.status.toLowerCase()} request.`);
  }
  if (current.bookingStatus === 'PENDING') {
    throw new Error('Accept this patient request before sending a payment request.');
  }

  const numericAmount = parseFloat(String(amount).replace(/[^0-9.]/g, '')) || 0;
  if (numericAmount <= 0) throw new Error('Please enter a valid positive payment amount.');
  const formattedAmount = `₹${numericAmount.toLocaleString('en-IN')}`;

  await createPaymentRequest({
    patientId: id,
    amount: formattedAmount,
    description: description || 'Clinical Nursing Care Advance Deposit',
    notes: notes || '',
    dueDate,
  });

  saveWorkflow(id, {
    status: 'Payment Pending',
    paymentStatus: 'Payment Pending',
    paymentAmount: formattedAmount,
    numericAmount,
    paymentDescription: description || 'Clinical Nursing Care Advance Deposit',
    paymentNotes: notes || '',
    paymentDueDate: dueDate || null,
    paymentRequestDate: nowStamp(),
  }, { date: nowStamp(), action: `Payment Request of ${formattedAmount} dispatched to Patient Portal`, actor: 'Admin' });
  notifyListeners();
  return getPatientById(id);
}

/** Record a verified payment. Browser-only step, see the note at the top. */
export async function recordPaymentSuccess(id, { transactionId, paymentMethod, paidDate, amount }) {
  const paid = paidDate || nowStamp();
  saveWorkflow(id, {
    status: 'Payment Successful',
    paymentStatus: 'Payment Successful',
    assignmentStatus: 'Ready for Assignment',
    transactionId,
    paymentMethod: paymentMethod || 'UPI / NetBanking',
    paymentDate: paid,
  }, {
    date: paid,
    action: `Payment Verified: ${transactionId} (${amount || workflow[id]?.paymentAmount || ''} via ${paymentMethod || 'Online'})`,
    actor: 'Payment Gateway',
  });
  notifyListeners();
  try {
    return await getPatientById(id);
  } catch {
    return null;
  }
}

/** Extra details kept in this browser (the request's own fields stay as the patient sent them). */
export async function updatePatientDetails(id, updates) {
  saveWorkflow(id, updates);
  notifyListeners();
  return getPatientById(id);
}

/** General status change. Accept / Reject / Cancel / Complete go to the server. */
export async function updatePatientStatus(id, newStatus, note = '') {
  const server = { Accepted: 'APPROVED', Approved: 'APPROVED', Rejected: 'REJECTED', Cancelled: 'CANCELLED', Completed: 'COMPLETED' };
  if (newStatus === 'Accepted' || newStatus === 'Approved') return acceptPatientRequest(id, note);
  if (newStatus === 'Rejected') return rejectPatientRequest(id, note);
  if (server[newStatus]) {
    const booking = await changeStatus(id, server[newStatus], note || undefined);
    notifyListeners();
    return toPatientRecord(booking);
  }
  saveWorkflow(id, { status: newStatus }, {
    date: nowStamp(), action: `Status transitioned to "${newStatus}"${note ? `: ${note}` : ''}`, actor: 'Admin',
  });
  notifyListeners();
  return getPatientById(id);
}

/**
 * Assign a certified nurse to a patient. Browser-only step, see the note at the top.
 * Only after the payment is "Payment Successful".
 */
export async function assignAgentToPatient(id, agent) {
  const current = await getPatientById(id);
  if (current.paymentStatus !== 'Payment Successful') {
    throw new Error('Cannot assign a nurse until payment is confirmed as "Payment Successful".');
  }

  const assignedAt = nowStamp();
  const assignedAgent = {
    id: agent.id,
    name: agent.name,
    agentId: agent.agentId || 'CP-AGT-01',
    qualification: agent.qualification || 'B.Sc Nursing',
    phone: agent.phone || '+91 98765 43210',
    specialization: agent.specialization || 'Clinical Care',
    rating: agent.rating || '4.9 / 5.0',
    experience: agent.experience || '5 Years',
    avatar: agent.avatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
    assignedAt,
  };
  saveWorkflow(id, { status: 'Nurse Assigned', assignmentStatus: 'Nurse Assigned', assignedAgent }, {
    date: assignedAt, action: `Assigned to Registered Nurse: ${agent.name} (${agent.agentId || 'CP-AGT'})`, actor: 'Admin',
  });

  const updated = await getPatientById(id);
  await assignNurse({ patientId: id, nurseId: agent.id, nurse: assignedAgent, patientRequest: updated });
  await createBookingFromPatientAssignment(updated, assignedAgent);
  notifyListeners();
  return updated;
}

/** Nurses that can be assigned (sample list until the nurses API is connected here). */
export async function getAvailableAgents() {
  return AVAILABLE_AGENTS.map((a) => ({ ...a }));
}

/** The signed-in patient's own requests (admins get all of them). */
export async function getUserRequests() {
  return getPatients();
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
