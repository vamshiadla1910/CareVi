/* Helper functions for the booking module (no React, no fixed content). */
import { EMOJI_REGEX } from './bookingData';
import { STORAGE_KEYS } from '../../../../app/config/storageKeys';
import { REQUEST_STATUS, BOOKING_CODES, PAYMENT_STATUS } from '../../../../app/config/statuses';

// Used by BookAppointment.jsx
export const stripEmoji = (v) => String(v || '').replace(EMOJI_REGEX, '').replace(/[\uFE0E\uFE0F]/g, '');

// Used by BookAppointment.jsx
export function toLocalTen(phone) {
  const raw = String(phone || '');
  const digits = raw.replace(/\D/g, '');
  const hasCode = digits.startsWith('91') && (raw.trim().startsWith('+') || digits.length === 12);
  return (hasCode ? digits.slice(2) : digits).slice(0, 10);
}

// Used by BookAppointment.jsx
export function readDraft() {
  try {
    const d = JSON.parse(sessionStorage.getItem(STORAGE_KEYS.BOOKING_DRAFT) || 'null');
    return d && typeof d === 'object' ? d : null;
  } catch { return null; }
}

// Used by BookingHistory.jsx
export function getRequestStatus(request) {
  if (request.status === REQUEST_STATUS.REJECTED || request.bookingStatus === BOOKING_CODES.REJECTED) return REQUEST_STATUS.REJECTED;
  if (request.status === REQUEST_STATUS.CANCELLED || request.bookingStatus === BOOKING_CODES.CANCELLED) return REQUEST_STATUS.CANCELLED;
  if (request.nurseAssignmentStatus === 'pending') return 'Nurse Response Pending';
  if (request.nurseAssignmentStatus === 'rejected') return 'Nurse Rejected';
  if (request.nurseAssignmentStatus === 'accepted') return REQUEST_STATUS.NURSE_ASSIGNED;
  if (request.assignedAgent || request.assignmentStatus === REQUEST_STATUS.NURSE_ASSIGNED || request.status === REQUEST_STATUS.NURSE_ASSIGNED) {
    return REQUEST_STATUS.NURSE_ASSIGNED;
  }
  if (request.paymentStatus === PAYMENT_STATUS.SUCCESSFUL || request.status === PAYMENT_STATUS.SUCCESSFUL) {
    return REQUEST_STATUS.WAITING_FOR_NURSE;
  }
  if (request.paymentStatus === PAYMENT_STATUS.PENDING || request.status === PAYMENT_STATUS.PENDING) {
    return PAYMENT_STATUS.PENDING;
  }
  if (request.status === REQUEST_STATUS.ACCEPTED) return REQUEST_STATUS.ACCEPTED;
  return request.status || request.requestStatus || REQUEST_STATUS.PENDING_APPROVAL;
}

// Used by BookingHistory.jsx
export function getRequestMessage(request, status) {
  if (status === REQUEST_STATUS.PENDING_APPROVAL) return 'Your request is waiting for clinical administrator approval.';
  if (status === REQUEST_STATUS.ACCEPTED) return 'Your request was approved. The care team will send your payment request next.';
  if (status === PAYMENT_STATUS.PENDING) return 'Your payment request is ready. Complete payment to continue with nurse assignment.';
  if (status === REQUEST_STATUS.WAITING_FOR_NURSE) return 'Payment is confirmed. Your request is now waiting for a nurse assignment.';
  if (status === 'Nurse Response Pending') return 'A nurse has received the assignment and is reviewing your booking.';
  if (status === 'Nurse Rejected') return 'The assigned nurse declined. The care team will assign another nurse.';
  if (status === REQUEST_STATUS.NURSE_ASSIGNED) return 'A nurse has been assigned to your request.';
  if (status === REQUEST_STATUS.REJECTED) return request.rejectionReason || 'The care team was unable to accept this request.';
  if (status === REQUEST_STATUS.CANCELLED) return 'This request has been cancelled.';
  return 'Your nursing care request is being processed.';
}

// Used by NurseReplacement.jsx
/** "Pending Review" → "nr-badge--pending-review" */
export const statusClass = (status = '') => `nr-badge--${status.toLowerCase().replace(/\s+/g, '-')}`;

// Used by PaymentModal.jsx
export function formatAmount(value, currency = 'INR') {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return 'Amount unavailable';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}
