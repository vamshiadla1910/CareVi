/* Status values used across the website.
   They are shared because the service layer (src/services) produces them and several modules
   (admin, booking, user, jobs, nurse) read them; services cannot import from a module.
   Statuses used by one module only live in that module's data/ folder.

   *_CODES are the backend's own values (the API contract): never change them here alone.
   The other objects are the labels the website shows and compares; changing one changes the
   text on screen and every check that uses it. */

// Care requests (bookings), as the website shows them
export const REQUEST_STATUS = {
  PENDING_APPROVAL: 'Pending Approval',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
  COMPLETED: 'Completed',
  NURSE_ASSIGNED: 'Nurse Assigned',
  WAITING_FOR_NURSE: 'Waiting for Nurse',
};

// Older request statuses that some screens still recognise (records saved before the API)
export const LEGACY_REQUEST_STATUS = {
  NEW_REQUEST: 'New Request',
  CONFIRMED: 'Confirmed',
  ASSIGNED_TO_AGENT: 'Assigned to Agent',
  ASSIGNED: 'Assigned',
  PAID: 'Paid',
  APPROVED: 'Approved',   // accepted as another name for Accepted
};

// Payment of a care request, as the website shows it
export const PAYMENT_STATUS = {
  NOT_INITIATED: 'Not Initiated',
  PENDING: 'Payment Pending',
  SUCCESSFUL: 'Payment Successful',
  FAILED: 'Payment Failed',
};

// Backend booking.status values
export const BOOKING_CODES = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED',
};

// Backend payment request / Cashfree order status values
export const PAYMENT_CODES = {
  REQUESTED: 'REQUESTED',
  PENDING: 'PENDING',
  PAID: 'PAID',
  FAILED: 'FAILED',
  SUCCESS: 'SUCCESS',
};

// Backend job application status values, and the labels shown for them
export const APPLICATION_STATUS = {
  SUBMITTED: 'submitted',
  SHORTLISTED: 'shortlisted',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  EMAIL_SENT: 'email_sent',
};

export const APPLICATION_STATUS_LABELS = {
  SUBMITTED: 'Submitted',
  SHORTLISTED: 'Shortlisted',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  EMAIL_SENT: 'Email Sent',
};

// Backend review status values, and the labels shown for them
export const REVIEW_CODES = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  HIDDEN: 'HIDDEN',
};

export const REVIEW_STATUS = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  HIDDEN: 'Hidden',
};

// A nurse's home visit
export const VISIT_STATUS = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
};
