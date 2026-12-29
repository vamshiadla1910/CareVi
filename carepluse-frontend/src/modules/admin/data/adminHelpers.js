/* Helper functions for the admin module (no React, no fixed content). */
import { formatDateTime } from '../../../services/applicationService';
import { ADMIN_DISPLAY_DEFAULTS } from './adminData';
import { ROUTES } from '../../../app/config/routes';
import { STORAGE_KEYS } from '../../../app/config/storageKeys';
import { PAYMENT_STATUS, REQUEST_STATUS } from '../../../app/config/statuses';

// Used by AdminHeader.jsx
export function timeAgo(dateStr) {
  if (!dateStr) return 'Just now';
  const d = new Date(dateStr).getTime();
  if (isNaN(d)) return 'Just now';
  const diff = Date.now() - d;
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  return `${Math.floor(h / 24)} days ago`;
}

export function readSaved(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

// Used by AdminHeader.jsx
export function buildLocalNotifications() {
  const list = [];
  // only real submissions carry createdAt (the built-in demo records don't)
  readSaved(STORAGE_KEYS.PATIENTS_DB).filter((p) => p.createdAt).slice(0, 3).forEach((p) => {
    list.push({
      id: `patient-${p.id}`,
      type: 'patient',
      icon: '👥',
      title: `New Patient Request - ${p.patientName || 'New Patient'}`,
      text: p.purpose || 'Nursing Care',
      time: timeAgo(p.createdAt),
      createdAt: p.createdAt,
      link: ROUTES.ADMIN_PATIENTS,
    });
  });
  readSaved(STORAGE_KEYS.JOB_APPLICATIONS_DB).filter((j) => j.createdAt).slice(0, 3).forEach((j) => {
    list.push({
      id: `job-${j.id}`,
      type: 'job',
      icon: '💼',
      title: `New Job Application - ${j.candidateName || 'Nurse'}`,
      text: `${j.jobTitle || 'Nurse'}${j.experience ? ` • ${j.experience}` : ''}`,
      time: timeAgo(j.createdAt),
      createdAt: j.createdAt,
      link: ROUTES.ADMIN_JOB_APPLICATIONS,
    });
  });
  readSaved(STORAGE_KEYS.REPLACEMENTS_DB).filter((r) => r.createdAt).slice(0, 3).forEach((r) => {
    list.push({
      id: `nurse-${r.id}`,
      type: 'nurse',
      icon: '⇄',
      title: `Nurse Change Request - ${r.patientName || 'Patient'}`,
      text: r.reason || 'Replacement requested',
      time: timeAgo(r.createdAt),
      createdAt: r.createdAt,
      link: ROUTES.ADMIN_NURSE_CHANGE_REQUESTS,
    });
  });
  list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return list;
}

// Used by JobApplications.jsx
// Backend application -> this table's row shape
export function applicationToRow(a) {
  return {
    id: a.id,
    shortId: a.id.slice(0, 8).toUpperCase(),
    name: a.candidateName,
    phone: a.phone,
    email: a.email,
    location: a.location,
    job: a.jobTitle || 'General Nursing Role',
    qualification: a.qualification,
    experience: a.experience,
    date: formatDateTime(a.createdAt),
    status: a.statusLabel,
    statusCode: a.status,
    rejectionReason: a.rejectionReason,
    nurseId: a.nurseId,
    accountStatus: a.accountStatus,
    resumeFileName: a.resumeFileName,
    hasResumeFile: Boolean(a.hasResumeFile),
    resumeFileSize: a.resumeFileSize || 0,
    emailLogs: a.emailLogs,
  };
}

// Used by JobApplications.jsx
export const isPdf = (a) => /\.pdf$/i.test(a.resumeFileName || '');

// Used by JobApplications.jsx
export const formatSize = (bytes) => (bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

// Used by PatientDetailsModal.jsx
/*
 * Works with both record shapes: requests saved by the website's Book Appointment
 * form (patientName, treatmentTime, requestDate…) and the short table rows
 * (name, treatment, date…).
 */
export function normalizePatient(p) {
  return {
    ...p,
    name: p.name || p.patientName || p.fullName || "—",
    treatment: p.treatment || p.treatmentTime || "—",
    date: p.date || p.requestDate || "—",
    nurse: p.nurse || p.assignedAgent?.name || "Not yet assigned",
    payment: p.payment || p.paymentStatus || PAYMENT_STATUS.NOT_INITIATED,
    status: p.status || p.requestStatus || REQUEST_STATUS.PENDING_APPROVAL,
    notes: p.notes || p.adminNotes || (p.rejectionReason ? `Rejected: ${p.rejectionReason}` : ""),
  };
}

// Used by Patients.jsx
// A request saved by the website's Book Appointment form → this table's row shape
export function patientToRow(p) {
  return {
    id: p.id,
    name: p.patientName,
    phone: p.phone,
    address: p.address,
    purpose: p.purpose || p.serviceRequired,
    description: p.description,
    treatment: p.treatmentTime + (p.preferredDate ? ` (start ${p.preferredDate})` : ""),
    date: p.requestDate,
    status: p.status || REQUEST_STATUS.PENDING_APPROVAL,
    nurseAssignmentStatus: p.nurseAssignmentStatus || null,
    bookingStatus: p.bookingStatus,
    payment: p.paymentStatus || PAYMENT_STATUS.NOT_INITIATED,
    amount: p.numericAmount || 0,
    paymentDescription: p.paymentDescription || "",
    paymentDueDate: p.paymentDueDate || "",
    paymentNotes: p.paymentNotes || "",
    txn: p.transactionId || "—",
    nurse: p.nurse || p.assignedAgent?.name || "Not yet assigned",
    nurseId: p.nurseId || p.assignedAgent?.id || null,
    assignedAgent: p.assignedAgent || null,
    notes: p.adminNotes || "—",
  };
}

// Used by Patients.jsx
// Newest first. Website requests (they carry createdAt) also pick up decisions
// saved elsewhere, e.g. Accept / Reject from the Overview page.
export function mergeRequests(current, saved) {
  const byId = new Map(saved.map((p) => [p.id, p]));
  const known = new Set(current.map((r) => r.id));
  const fresh = saved.filter((p) => !known.has(p.id)).map(patientToRow);
  const updated = current.map((r) => {
    const p = byId.get(r.id);
    if (!p?.createdAt) return r;
    const row = patientToRow(p);
    return {
      ...r,
      status: row.status,
      nurseAssignmentStatus: row.nurseAssignmentStatus,
      notes: row.notes,
      payment: row.payment,
      amount: row.amount || r.amount,
      paymentDescription: row.paymentDescription || r.paymentDescription,
      paymentDueDate: row.paymentDueDate || r.paymentDueDate,
      paymentNotes: row.paymentNotes || r.paymentNotes,
      bookingStatus: row.bookingStatus || r.bookingStatus,
      nurse: row.nurse,
      nurseId: row.nurseId,
      assignedAgent: row.assignedAgent,
    };
  });
  return [...fresh, ...updated];
}

// Used by Profile.jsx
// The signed-in admin account → the fields this page shows and edits
export function toProfileForm(user) {
  const a = getAdminProfile(user);
  return {
    name: a.name,
    email: a.email,
    phone: a.phone,
    role: a.roleTitle || 'admin',
    division: a.department,
    memberSince: a.joinedDate,
    avatar: a.avatar || '',
    currentPassword: '',
  };
}

export function getAdminProfile(user) {
  const saved = user?.role === 'admin' ? user : {};
  // Empty saved values (not filled in yet) keep the default label
  const filled = Object.fromEntries(Object.entries(saved).filter(([, v]) => v !== '' && v != null));
  const profile = { ...ADMIN_DISPLAY_DEFAULTS, ...filled };
  return { ...profile, roleTitle: profile.roleTitle || profile.designation };
}
