/**
 * Patient appointment requests, stored in the Django backend (/api/v1/bookings/).
 *
 * The Book Appointment form, the admin "Patient Details" page and the patient's "My Requests" page all
 * use the functions below, with the same names and record shape as before, so their screens are
 * unchanged. Records now come from the server, so a request made on one computer shows up in the
 * admin dashboard on any computer.
 *
 * Payment requests and booking decisions are stored on the backend. Nurse assignment still uses
 * the existing browser workflow until its API is connected.
 */
import { AVAILABLE_AGENTS } from './mockData';
import { assignNurse } from './nurseAssignmentService';
import { createBookingFromPatientAssignment } from './bookingService';
import { createPaymentRequest, getPaymentHistory, verifyPaymentRequest } from './paymentService';
import authService, { backendRequest } from './authService';
import adminAuthService, { adminBackendRequest } from './adminAuthService';
import { onOtherTabChange } from './sharedStore';
import { STORAGE_KEYS, APP_EVENTS } from '../app/config/storageKeys';
import { REQUEST_STATUS, PAYMENT_STATUS, PAYMENT_CODES, BOOKING_CODES, LEGACY_REQUEST_STATUS } from '../app/config/statuses';

const BOOKINGS = '/api/v1/bookings';

// Backend status → the words the dashboard already uses
const STATUS_TEXT = {
  PENDING: REQUEST_STATUS.PENDING_APPROVAL,
  APPROVED: REQUEST_STATUS.ACCEPTED,
  REJECTED: REQUEST_STATUS.REJECTED,
  CANCELLED: REQUEST_STATUS.CANCELLED,
  COMPLETED: REQUEST_STATUS.COMPLETED,
};

/* ---------- browser-only payment / nurse steps, keyed by booking reference ---------- */
const WORKFLOW_KEY = STORAGE_KEYS.PATIENT_WORKFLOW;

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
    window.dispatchEvent(new CustomEvent(APP_EVENTS.PATIENTS_UPDATED));
    window.dispatchEvent(new CustomEvent(APP_EVENTS.NURSE_UPDATED));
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
  const isAdminRoute = window.location.pathname.startsWith('/admin');
  return {
    true: () => adminAuthService.getCurrentAdmin()?.role,
    false: () => authService.getCurrentUser()?.role,
  }[isAdminRoute]() || null;
}

function accountRequest(url, options) {
  const isAdminRoute = window.location.pathname.startsWith('/admin');
  return { true: adminBackendRequest, false: backendRequest }[isAdminRoute](url, options);
}

function paymentReference(payment) {
  return payment.booking_reference
    || payment.bookingReference
    || payment.patient_id
    || payment.patientId
    || payment.booking?.booking_reference
    || payment.booking_id
    || '';
}

function attachPaymentRequests(bookings, paymentRequests) {
  const byBooking = new Map();
  for (const payment of paymentRequests) {
    const reference = paymentReference(payment);
    if (reference) byBooking.set(String(reference), payment);
  }
  return bookings.map((booking) => ({
    ...booking,
    payment_request: booking.payment_request
      || byBooking.get(String(booking.booking_reference))
      || byBooking.get(String(booking.id))
      || null,
  }));
}

/** A booking from the server → the patient-request record the screens use. */
function toPatientRecord(b) {
  bookingIdByReference.set(b.booking_reference, b.id);
  const extra = workflow[b.booking_reference] || {};
  const payment = b.payment_request;
  const paymentStatusValue = String(payment?.status || payment?.payment_status || '').toUpperCase();
  const paymentLabels = {
    REQUESTED: PAYMENT_STATUS.PENDING,
    PENDING: PAYMENT_STATUS.PENDING,
    PAID: PAYMENT_STATUS.SUCCESSFUL,
    FAILED: PAYMENT_STATUS.FAILED,
    EXPIRED: 'Payment Expired',
    REFUND_PENDING: 'Refund Pending',
    REFUNDED: 'Refunded',
    'PAYMENT PENDING': PAYMENT_STATUS.PENDING,
    'PAYMENT SUCCESSFUL': PAYMENT_STATUS.SUCCESSFUL,
    'PAYMENT FAILED': PAYMENT_STATUS.FAILED,
    'PAYMENT EXPIRED': 'Payment Expired',
  };
  const normalizedPayment = paymentStatusValue === PAYMENT_CODES.SUCCESS ? PAYMENT_CODES.PAID : paymentStatusValue;
  const paymentStatus = b.status === BOOKING_CODES.REJECTED || b.status === BOOKING_CODES.CANCELLED
    ? 'Payment Cancelled'
    : payment ? paymentLabels[normalizedPayment] || PAYMENT_STATUS.PENDING : PAYMENT_STATUS.NOT_INITIATED;
  const requestDate = nowStamp(new Date(b.created_at));
  const service = b.service_name;
  const purpose = b.purpose && b.purpose !== service ? `${service} (${b.purpose})` : service;

  let status = STATUS_TEXT[b.status] || b.status;
  if (b.status === BOOKING_CODES.APPROVED) {
    if (paymentStatus === PAYMENT_STATUS.PENDING || paymentStatus === PAYMENT_STATUS.SUCCESSFUL || paymentStatus === PAYMENT_STATUS.FAILED || paymentStatus === 'Payment Expired') {
      status = paymentStatus;
    } else if (paymentStatus === PAYMENT_STATUS.NOT_INITIATED && extra.assignmentStatus === REQUEST_STATUS.NURSE_ASSIGNED) {
      status = extra.status || REQUEST_STATUS.ACCEPTED;
    }
  }

  const rejected = b.status === BOOKING_CODES.REJECTED;
  const numericAmount = payment ? Number(payment.amount ?? payment.numericAmount ?? payment.numeric_amount) : null;
  return {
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
    paymentStatus,
    assignmentStatus: rejected ? 'Not Assigned'
      : paymentStatus === PAYMENT_STATUS.SUCCESSFUL ? extra.assignmentStatus || 'Ready for Assignment' : 'Not Assigned',
    assignedAgent: paymentStatus === PAYMENT_STATUS.SUCCESSFUL ? extra.assignedAgent || null : null,
    paymentAmount: numericAmount == null ? null : `₹${numericAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    numericAmount,
    paymentRequestId: payment?.id || payment?.payment_request_id || null,
    paymentDescription: payment?.description || '',
    paymentNotes: payment?.notes || '',
    paymentDueDate: payment?.due_date || payment?.dueDate || payment?.due_at || null,
    paymentRequestDate: payment?.requested_at || payment?.created_at || null,
    paymentDate: payment?.paid_at || payment?.paidDate || null,
    transactionId: null,
    paymentMethod: payment?.payment_method || null,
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
    const data = await accountRequest(`${url}${sep}page=${page}`);
    all.push(...(data.results || []));
    if (!data.next) return all;
    page += 1;
  }
}

/** Server id for a reference such as "CP-20261215-ABC123" (looked up once, then remembered). */
async function bookingIdFor(reference) {
  if (bookingIdByReference.has(reference)) return bookingIdByReference.get(reference);
  const list = currentRole() === 'admin' ? `${BOOKINGS}/` : `${BOOKINGS}/my-bookings/`;
  const data = await accountRequest(`${list}?search=${encodeURIComponent(reference)}`);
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
  const res = await accountRequest(`${BOOKINGS}/${id}/status/`, { method: 'PATCH', body });
  return res.booking;
}

/*
 * The admin header's notification bell lists the newest requests saved under this key.
 * Keep a short copy of the newest server requests there (only when something new arrives).
 */
const BELL_KEY = STORAGE_KEYS.PATIENTS_DB;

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

// Backend booking field -> the Book Appointment form field that shows its error
const BOOKING_FORM_FIELDS = {
  patient_name: 'patientName',
  phone_number: 'phone',
  service: 'serviceRequired',
  purpose: 'purpose',
  care_requirements: 'description',
  preferred_time: 'treatmentTime',
  appointment_date: 'preferredDate',
  address: 'address',
};

/** { care_requirements: ['Too short.'] } -> { description: 'Too short.' } (fields the form does not show are left out) */
function toBookingFormErrors(errors = {}) {
  return Object.fromEntries(
    Object.entries(errors)
      .filter(([key]) => BOOKING_FORM_FIELDS[key])
      .map(([key, msgs]) => [BOOKING_FORM_FIELDS[key], Array.isArray(msgs) ? String(msgs[0]) : String(msgs)]),
  );
}

/**
 * Submit a new patient appointment request (Book Appointment form).
 * On a validation error the thrown error carries fieldErrors, keyed by the form's field names.
 * Saved on the server with status "Pending Approval".
 */
export async function submitPatientRequest(data) {
  const hasPin = data.lat !== '' && data.lat != null && data.lng !== '' && data.lng != null;
  let res;
  try {
    res = await accountRequest(`${BOOKINGS}/`, {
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
    err.fieldErrors = toBookingFormErrors(err.errors);
    throw err;
  }

  const patient = toPatientRecord(res.booking);
  // Lets the "My Requests" page open this request straight away
  try {
    localStorage.setItem(STORAGE_KEYS.LATEST_REQUEST_ID, patient.id);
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
  if (role === 'admin' || role === 'user') {
    const bookingUrl = role === 'admin' ? `${BOOKINGS}/` : `${BOOKINGS}/my-bookings/`;
    const [bookingResults, paymentRequests] = await Promise.all([
      fetchAll(bookingUrl),
      getPaymentHistory(),
    ]);
    bookings = attachPaymentRequests(bookingResults, paymentRequests);
  }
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
  const data = await accountRequest(`${BOOKINGS}/${bookingId}/`);
  let booking = data.booking;
  if (!booking.payment_request) {
    const paymentRequests = await getPaymentHistory();
    booking = attachPaymentRequests([booking], paymentRequests)[0];
  }
  return toPatientRecord(booking);
}

/** Accept a request (admin). The note, if any, is shown to the patient. */
export async function acceptPatientRequest(id, note = '') {
  const booking = await changeStatus(id, BOOKING_CODES.APPROVED, note || undefined);
  saveWorkflow(id, { acceptedDate: nowStamp() }, {
    date: nowStamp(), action: `Request Accepted by Clinical Administrator${note ? `: ${note}` : ''}`, actor: 'Admin',
  });
  notifyListeners();
  return toPatientRecord(booking);
}

/** Approve a patient request and dispatch its payment request as one admin action. */
export async function acceptPatientRequestWithPayment(id, { amount, description, notes = '', dueDate = null }, adminNote = '') {
  const numericAmount = parseFloat(String(amount).replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error('Enter a valid payment amount before accepting this request.');
  }
  if (dueDate) {
    const due = new Date(`${dueDate}T23:59:59`);
    if (Number.isNaN(due.getTime()) || due < new Date()) {
      throw new Error('Choose a valid future payment due date, or leave it blank.');
    }
  }

  const current = await getPatientById(id);
  if (current.bookingStatus === BOOKING_CODES.REJECTED || current.bookingStatus === BOOKING_CODES.CANCELLED) {
    throw new Error(`Cannot accept a ${current.status.toLowerCase()} request.`);
  }
  if (current.bookingStatus === BOOKING_CODES.PENDING) {
    await acceptPatientRequest(id, adminNote);
  } else if (current.bookingStatus !== BOOKING_CODES.APPROVED) {
    throw new Error('This request can no longer be accepted.');
  }

  return sendPaymentRequestToPatient(id, {
    amount: numericAmount,
    description,
    notes,
    dueDate,
  });
}

/** Reject a request (admin). The reason is shown to the patient. */
export async function rejectPatientRequest(id, reason = '') {
  const text = reason || 'Service requirements cannot be accommodated at this location/time.';
  const booking = await changeStatus(id, BOOKING_CODES.REJECTED, text);
  saveWorkflow(id, { rejectedDate: nowStamp() }, {
    date: nowStamp(), action: `Request Rejected by Clinical Administrator: ${text}`, actor: 'Admin',
  });
  notifyListeners();
  return toPatientRecord(booking);
}

/** Send a payment request to the patient (admin). Amount and status are stored by the backend. */
export async function sendPaymentRequestToPatient(id, { amount, description, notes = '', dueDate = null }) {
  const current = await getPatientById(id);
  if (current.bookingStatus === BOOKING_CODES.REJECTED || current.bookingStatus === BOOKING_CODES.CANCELLED) {
    throw new Error(`Cannot send payment request for a ${current.status.toLowerCase()} request.`);
  }
  if (current.bookingStatus === BOOKING_CODES.PENDING) {
    throw new Error('Accept this patient request before sending a payment request.');
  }

  await createPaymentRequest({
    patientId: id,
    amount,
    description: description || 'Clinical Nursing Care Advance Deposit',
    notes: notes || '',
    dueDate,
  });

  notifyListeners();
  return getPatientById(id);
}

/** A browser callback only asks the backend to verify; it cannot mark a request paid. */
export async function recordPaymentSuccess(id) {
  const current = await getPatientById(id);
  if (!current.paymentRequestId) throw new Error('This booking has no payment request to verify.');
  await verifyPaymentRequest(current.paymentRequestId);
  notifyListeners();
  return getPatientById(id);
}

/** Extra details kept in this browser (the request's own fields stay as the patient sent them). */
export async function updatePatientDetails(id, updates) {
  saveWorkflow(id, updates);
  notifyListeners();
  return getPatientById(id);
}

/** General status change. Accept / Reject / Cancel / Complete go to the server. */
export async function updatePatientStatus(id, newStatus, note = '') {
  const server = { Accepted: BOOKING_CODES.APPROVED, Approved: BOOKING_CODES.APPROVED, Rejected: BOOKING_CODES.REJECTED, Cancelled: BOOKING_CODES.CANCELLED, Completed: BOOKING_CODES.COMPLETED };
  if (newStatus === REQUEST_STATUS.ACCEPTED || newStatus === LEGACY_REQUEST_STATUS.APPROVED) return acceptPatientRequest(id, note);
  if (newStatus === REQUEST_STATUS.REJECTED) return rejectPatientRequest(id, note);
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
  if (current.paymentStatus !== PAYMENT_STATUS.SUCCESSFUL) {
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
  saveWorkflow(id, { status: REQUEST_STATUS.NURSE_ASSIGNED, assignmentStatus: REQUEST_STATUS.NURSE_ASSIGNED, assignedAgent }, {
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
  acceptPatientRequestWithPayment,
  rejectPatientRequest,
  sendPaymentRequestToPatient,
  recordPaymentSuccess,
  updatePatientDetails,
  updatePatientStatus,
  assignAgentToPatient,
  getAvailableAgents,
  getUserRequests,
};
