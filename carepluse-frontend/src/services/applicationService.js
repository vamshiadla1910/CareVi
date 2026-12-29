/**
 * Nurse job applications — talks to the Django backend (/api/v1/applications/).
 *
 * Public:  submitApplication, trackApplication
 * Admin:   listApplications, getApplication, previewEmail, changeApplicationStatus,
 *          resendEmail, fetchResume
 *
 * Uses backendRequest from authService, so the sign-in cookie, CSRF token and session refresh
 * work exactly like the rest of the site.
 */
import { backendRequest } from './authService';
import { APPLICATION_STATUS, APPLICATION_STATUS_LABELS } from '../app/config/statuses';

const BASE = '/api/v1/applications/';

/** Status codes the backend uses, in workflow order, with the labels the admin screens show. */
export const APPLICATION_STATUSES = [
  { value: APPLICATION_STATUS.SUBMITTED, label: APPLICATION_STATUS_LABELS.SUBMITTED },
  { value: APPLICATION_STATUS.SHORTLISTED, label: APPLICATION_STATUS_LABELS.SHORTLISTED },
  { value: APPLICATION_STATUS.REJECTED, label: APPLICATION_STATUS_LABELS.REJECTED },
  { value: APPLICATION_STATUS.APPROVED, label: APPLICATION_STATUS_LABELS.APPROVED },
  { value: APPLICATION_STATUS.EMAIL_SENT, label: APPLICATION_STATUS_LABELS.EMAIL_SENT },
];

/** Which buttons an admin sees for each status (mirrors the backend's transitions.py). */
export const NEXT_ACTIONS = {
  submitted: [APPLICATION_STATUS.SHORTLISTED, APPLICATION_STATUS.REJECTED],
  shortlisted: [APPLICATION_STATUS.APPROVED, APPLICATION_STATUS.REJECTED],
  approved: [],
  email_sent: [],
  rejected: [],
};

export const ACCOUNT_STATUS_LABELS = {
  pending_setup: 'Pending setup (password not set)',
  active: 'Active',
  inactive: 'Inactive',
};

/** "2026-12-18T09:30:00Z" -> "18/12/2026, 03:00 pm" (India format, like the rest of the admin). */
export function formatDateTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.toLocaleDateString('en-IN')}, ${d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
}

/**
 * Submit the public application form with the résumé file.
 * fields: { fullName, email, phone (10 digits), qualification, experience, location, jobId, jobTitle }
 * Returns { message, application: { id, status, statusLabel } }.
 */
export async function submitApplication(fields, resumeFile) {
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => form.append(key, value ?? ''));
  form.append('resume', resumeFile);
  return backendRequest(BASE, { method: 'POST', body: form, noRefresh: true });
}

/** Admin: { count, statusCounts, applications } — status is a code (or 'All'), search is free text. */
export async function listApplications({ status = 'All', search = '' } = {}) {
  const query = new URLSearchParams();
  if (status && status !== 'All') query.set('status', status);
  if (search.trim()) query.set('search', search.trim());
  const qs = query.toString();
  const data = await backendRequest(`${BASE}${qs ? `?${qs}` : ''}`);
  return {
    count: data.count || 0,
    statusCounts: data.statusCounts || {},
    applications: data.applications || [],
  };
}

/** Admin: one application with emailLogs. */
export async function getApplication(id) {
  const data = await backendRequest(`${BASE}${id}/`);
  return data.application;
}

/**
 * Admin: the email that moving to this status would send. Nothing is saved or sent.
 * Returns { to, candidateName, subject, body, reasonSlot, delivered }:
 * reasonSlot marks where the rejection reason goes; delivered is false while the backend only prints emails.
 */
export async function previewEmail(id, status) {
  const data = await backendRequest(`${BASE}${id}/email-preview/?status=${encodeURIComponent(status)}`);
  return data.email;
}

/**
 * Admin: move an application to a new status and email the applicant.
 * extra: { rejectionReason (required for 'rejected'), specialization (optional for 'approved') }
 * Returns { message, emailSent, application }.
 */
export async function changeApplicationStatus(id, status, extra = {}) {
  return backendRequest(`${BASE}${id}/status/`, { method: 'PATCH', body: { status, ...extra } });
}

/** Admin: send the email of the application's current status again. */
export async function resendEmail(id) {
  return backendRequest(`${BASE}${id}/resend-email/`, { method: 'POST' });
}

/** Admin: set an initial password for the nurse account created when this application was approved. */
export async function createNurseCredentials(id, email, password) {
  return backendRequest(`${BASE}${id}/create-credentials/`, {
    method: 'POST',
    body: { email, password, confirmPassword: password },
  });
}

/**
 * Admin: the uploaded résumé as a Blob (for preview or download).
 * Résumés are private files, so they come through the API with the admin's session, never a public URL.
 */
export async function fetchResume(id) {
  const get = () => fetch(`${BASE}${id}/resume/`, { credentials: 'same-origin' });
  let res = await get();
  if (res.status === 401) {
    // Session expired: let backendRequest refresh it once (via a cheap admin call), then retry.
    await backendRequest(`${BASE}${id}/`).catch(() => {});
    res = await get();
  }
  if (!res.ok) {
    throw new Error(res.status === 404 ? 'The résumé file could not be found.' : 'Could not load the résumé.');
  }
  return res.blob();
}

/** Public: status of one application, given its ID and the email it was submitted with. */
export async function trackApplication({ applicationId, email }) {
  const data = await backendRequest(`${BASE}track/`, {
    method: 'POST',
    body: { applicationId: applicationId.trim(), email: email.trim() },
    noRefresh: true,
  });
  return data.application;
}

export default {
  submitApplication,
  listApplications,
  getApplication,
  previewEmail,
  changeApplicationStatus,
  resendEmail,
  createNurseCredentials,
  fetchResume,
  trackApplication,
};
