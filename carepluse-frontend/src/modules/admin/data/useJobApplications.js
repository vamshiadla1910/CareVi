/* Page state and actions for JobApplications.jsx (kept in data/ so pages stay thin). */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNotification } from '../../../context/NotificationContext';
import {
  NEXT_ACTIONS,
  changeApplicationStatus,
  fetchResume,
  getApplication,
  listApplications,
  previewEmail,
  resendEmail,
} from '../../../services/applicationService';
import { APPLICATION_STATUS } from '../../../app/config/statuses';
import { ADMIN_PAGE_MESSAGES, APPLICATION_FILTERS as FILTERS } from './adminData';
import { applicationToRow as toRow, isPdf } from './adminHelpers';

export function useJobApplications() {
  const { addToast } = useNotification();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listApplications();
      setApps(data.applications.map(toRow));
      setLoadError('');
    } catch (err) {
      setLoadError(err.message || ADMIN_PAGE_MESSAGES.LOAD_APPLICATIONS_FAILED);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [viewApp, setViewApp] = useState(null);
  const [showResume, setShowResume] = useState(false);
  // The applicant's uploaded file, fetched with the admin session: { url, name, size }
  const [resumeDoc, setResumeDoc] = useState(null);
  const [resumeError, setResumeError] = useState('');
  // confirm = the status the admin is about to set ('shortlisted' | 'approved' | 'rejected')
  const [confirm, setConfirm] = useState(null);
  // The email that goes out with that status, written by the backend
  const [mail, setMail] = useState(null);
  const [mailError, setMailError] = useState('');
  const mailRequest = useRef(0); // only the newest popup may show its mail
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [busy, setBusy] = useState(false);

  // Load the résumé only when the admin asks to see it
  useEffect(() => {
    setResumeDoc(null);
    setResumeError('');
    if (!viewApp?.hasResumeFile || !showResume) return undefined;
    let url = '';
    let alive = true;
    fetchResume(viewApp.id)
      .then((blob) => {
        if (!alive) return;
        url = URL.createObjectURL(isPdf(viewApp) ? new Blob([blob], { type: 'application/pdf' }) : blob);
        setResumeDoc({ url, name: viewApp.resumeFileName, size: viewApp.resumeFileSize });
      })
      .catch((err) => { if (alive) setResumeError(err.message); });
    return () => { alive = false; if (url) URL.revokeObjectURL(url); };
  }, [viewApp?.id, showResume]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const lock = viewApp || confirm;
    document.documentElement.style.overflow = lock ? 'hidden' : '';
    document.body.style.overflow = lock ? 'hidden' : '';
    return () => { document.documentElement.style.overflow = ''; document.body.style.overflow = ''; };
  }, [viewApp, confirm]);

  const counts = useMemo(() => {
    const c = Object.fromEntries(FILTERS.map((f) => [f, 0]));
    c.All = apps.length;
    apps.forEach((a) => { if (c[a.status] !== undefined) c[a.status]++; });
    return c;
  }, [apps]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apps.filter((a) => {
      if (filter !== 'All' && a.status !== filter) return false;
      if (!q) return true;
      return [a.name, a.job, a.email, a.id, a.phone].join(' ').toLowerCase().includes(q);
    });
  }, [apps, search, filter]);

  // Put a fresh copy of one application into the table and the open popup
  const applyUpdate = (application) => {
    const row = toRow(application);
    setApps((p) => p.map((a) => (a.id === row.id ? row : a)));
    setViewApp((v) => (v && v.id === row.id ? row : v));
  };

  const openView = async (a) => {
    setViewApp(a); setShowResume(false); setConfirm(null);
    try {
      applyUpdate(await getApplication(a.id)); // adds the email log
    } catch (err) {
      addToast(err.message || ADMIN_PAGE_MESSAGES.LOAD_APPLICATION_DETAILS_FAILED, 'error');
    }
  };
  const closeView = () => { setViewApp(null); setShowResume(false); };

  const askConfirm = async (status) => {
    const { id } = viewApp;
    const request = ++mailRequest.current;
    setConfirm(status); setReason(''); setReasonError(''); setMail(null); setMailError('');
    try {
      const email = await previewEmail(id, status);
      if (request === mailRequest.current) setMail(email);
    } catch (err) {
      if (request === mailRequest.current) setMailError(err.message || ADMIN_PAGE_MESSAGES.LOAD_MAIL_FAILED);
    }
  };

  const decide = async () => {
    if (!viewApp || !confirm || !mail || busy) return;
    if (confirm === APPLICATION_STATUS.REJECTED && !reason.trim()) { setReasonError(ADMIN_PAGE_MESSAGES.REJECTION_REASON_REQUIRED); return; }
    setBusy(true);
    try {
      const res = await changeApplicationStatus(viewApp.id, confirm, {
        rejectionReason: confirm === APPLICATION_STATUS.REJECTED ? reason.trim() : '',
      });
      applyUpdate(res.application);
      // emailSent === false: the step worked but the email did not go out (the message says what to do)
      addToast(res.message, res.emailSent === false ? 'warning' : 'success');
      setConfirm(null);
    } catch (err) {
      addToast(err.message || ADMIN_PAGE_MESSAGES.UPDATE_APPLICATION_FAILED, 'error');
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    if (!viewApp || busy) return;
    setBusy(true);
    try {
      const res = await resendEmail(viewApp.id);
      applyUpdate(res.application);
      addToast(res.message, 'success');
    } catch (err) {
      addToast(err.message || ADMIN_PAGE_MESSAGES.RESEND_EMAIL_FAILED, 'error');
      openView(viewApp); // the failed attempt is now in the email log
    } finally {
      setBusy(false);
    }
  };

  const downloadResume = () => {
    if (!resumeDoc) return;
    const a = document.createElement('a');
    a.href = resumeDoc.url; a.download = resumeDoc.name; a.click();
  };

  const actions = viewApp ? NEXT_ACTIONS[viewApp.statusCode] || [] : [];
  // Set-password mail: until the nurse sets a password. Shortlist / reject mail: only if the last try failed.
  const lastEmailFailed = viewApp?.emailLogs?.[0]?.deliveryStatus === 'failed';
  const canCreateCredentials = viewApp?.accountStatus === 'pending_setup';
  const canResend = viewApp
    && [APPLICATION_STATUS.SHORTLISTED, APPLICATION_STATUS.REJECTED].includes(viewApp.statusCode)
    && lastEmailFailed;

  return {
    actions,
    apps,
    askConfirm,
    busy,
    canCreateCredentials,
    canResend,
    closeView,
    confirm,
    counts,
    decide,
    downloadResume,
    filter,
    filtered,
    load,
    loadError,
    loading,
    mail,
    mailError,
    openView,
    reason,
    reasonError,
    resend,
    resumeDoc,
    resumeError,
    search,
    setConfirm,
    setFilter,
    setReason,
    setReasonError,
    setSearch,
    setShowResume,
    showResume,
    viewApp,
  };
}
