/* Page state and actions for Patients.jsx (kept in data/ so pages stay thin). */
import { useState, useMemo, useEffect } from 'react';
import {
  getPatients,
  acceptPatientRequestWithPayment,
  rejectPatientRequest,
  assignAgentToPatient,
} from '../../../services/patientService';
import { APP_EVENTS } from '../../../app/config/storageKeys';
import { BOOKING_CODES, PAYMENT_STATUS, REQUEST_STATUS, LEGACY_REQUEST_STATUS } from '../../../app/config/statuses';
import { patientToRow as toRow, mergeRequests } from './adminHelpers';
import { useLockBackground } from './useLockBackground';
import { ADMIN_MESSAGES, ADMIN_PAGE_MESSAGES } from './adminData';

export function usePatients() {
  const [patients, setPatients] = useState([]);

  // Book Appointment requests from the website appear here (also live from other tabs)
  useEffect(() => {
    let alive = true;
    const load = () => getPatients().then((saved) => { if (alive) setPatients((cur) => mergeRequests(cur, saved)); }).catch(() => {});
    load();
    window.addEventListener(APP_EVENTS.PATIENTS_UPDATED, load);
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 15000);
    return () => {
      alive = false;
      window.removeEventListener(APP_EVENTS.PATIENTS_UPDATED, load);
      clearInterval(timer);
    };
  }, []);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payDue, setPayDue] = useState('');
  const [payDesc, setPayDesc] = useState('');
  const [payNotes, setPayNotes] = useState('');
  const [payError, setPayError] = useState('');
  const [amountError, setAmountError] = useState(false);
  const [dateError, setDateError] = useState(false);
  const [decisionError, setDecisionError] = useState('');
  const [decisionSaving, setDecisionSaving] = useState(false);
  const [adminNote, setAdminNote] = useState('');
  const [assignPatient, setAssignPatient] = useState(null);
  const [assignMode, setAssignMode] = useState('assign');
  const [assignToast, setAssignToast] = useState('');
  useLockBackground(!!selected || !!confirmAction || !!assignPatient);

  const openAssign = (p, mode) => {
    if (p.bookingStatus !== BOOKING_CODES.APPROVED) {
      setAssignToast('A nurse can only be assigned to an approved booking.');
      setTimeout(() => setAssignToast(''), 4000);
      return;
    }
    if (p.payment !== PAYMENT_STATUS.SUCCESSFUL) {
      setAssignToast(ADMIN_PAGE_MESSAGES.ASSIGN_REQUIRES_PAYMENT);
      setTimeout(() => setAssignToast(''), 4000);
      return;
    }
    setAssignPatient(p);
    setAssignMode(mode);
  };

  const handleAssignConfirm = async (nurse) => {
    try {
      const updated = await assignAgentToPatient(assignPatient.id, nurse, assignMode);
      const row = toRow(updated);
      setPatients((prev) => prev.map((x) => x.id === assignPatient.id ? { ...x, ...row } : x));
      setAssignToast(`${assignMode === 'reassign' ? 'Reassigned' : 'Assigned'}: ${nurse.name} → ${assignPatient.name} (${assignPatient.id})`);
    } catch (err) {
      setAssignToast(err.message || ADMIN_PAGE_MESSAGES.ASSIGN_FAILED);
    } finally {
      setAssignPatient(null);
      setTimeout(() => setAssignToast(''), 4000);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patients.filter((p) => {
      if (filter !== 'All' && p.status !== filter) return false;
      if (!q) return true;
      return [p.name, p.id, p.phone, p.address, p.purpose].join(' ').toLowerCase().includes(q);
    });
  }, [patients, search, filter]);

  const openView = (p) => {
    setSelected(p); setConfirmAction(null);
    setPayAmount(p.amount ? String(p.amount) : '');
    setPayDue(p.paymentDueDate || '');
    setPayDesc(p.paymentDescription || '');
    setPayNotes(p.paymentNotes || '');
    setPayError(''); setAmountError(false); setDateError(false);
    setDecisionError(''); setDecisionSaving(false); setAdminNote('');
  };

  const openDecision = (action) => {
    setPayError('');
    setDecisionError('');
    if (action === REQUEST_STATUS.ACCEPTED) {
      const amount = Number(payAmount);
      if (!payAmount || !Number.isFinite(amount) || amount <= 0) {
        setAmountError(true);
        setPayError(ADMIN_MESSAGES.PAYMENT_AMOUNT_INVALID);
        return;
      }
      setAmountError(false);
      if (payDue) {
        const due = new Date(`${payDue}T23:59:59`);
        if (Number.isNaN(due.getTime()) || due < new Date()) {
          setDateError(true);
          setPayError(ADMIN_PAGE_MESSAGES.INVALID_DUE_DATE);
          return;
        }
      }
      setDateError(false);
    }
    setConfirmAction(action);
  };

  const handleConfirmDecision = async () => {
    if (!selected || !confirmAction || decisionSaving) return;
    setDecisionSaving(true);
    setDecisionError('');
    try {
      const updated = confirmAction === REQUEST_STATUS.ACCEPTED
        ? await acceptPatientRequestWithPayment(selected.id, {
          amount: Number(payAmount),
          description: payDesc.trim(),
          notes: payNotes.trim(),
          dueDate: payDue || null,
        }, adminNote.trim())
        : await rejectPatientRequest(selected.id, adminNote.trim());
      const row = toRow(updated);
      setPatients((prev) => prev.map((patient) => patient.id === selected.id ? { ...patient, ...row } : patient));
      setSelected({ ...selected, ...row });
      setConfirmAction(null);
    } catch (err) {
      setDecisionError(err.message || ADMIN_PAGE_MESSAGES.UPDATE_PATIENT_FAILED);
    } finally {
      setDecisionSaving(false);
    }
  };

  const isPaid = selected?.payment === PAYMENT_STATUS.SUCCESSFUL;
  const isPendingApproval = selected?.status === REQUEST_STATUS.PENDING_APPROVAL || selected?.status === LEGACY_REQUEST_STATUS.NEW_REQUEST;
  const isRejected = selected?.status === REQUEST_STATUS.REJECTED;
  const isPaymentPending = selected?.payment === PAYMENT_STATUS.PENDING;

  return {
    adminNote,
    amountError,
    assignMode,
    assignPatient,
    assignToast,
    confirmAction,
    dateError,
    decisionError,
    decisionSaving,
    filter,
    filtered,
    handleAssignConfirm,
    handleConfirmDecision,
    isPaid,
    isPaymentPending,
    isPendingApproval,
    isRejected,
    openAssign,
    openDecision,
    openView,
    payAmount,
    payDesc,
    payDue,
    payError,
    payNotes,
    search,
    selected,
    setAdminNote,
    setAmountError,
    setAssignPatient,
    setConfirmAction,
    setDateError,
    setFilter,
    setPayAmount,
    setPayDesc,
    setPayDue,
    setPayError,
    setPayNotes,
    setSearch,
    setSelected,
  };
}
