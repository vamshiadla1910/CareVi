import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNotification } from '../../../../context/NotificationContext';
import {
  ACCOUNT_STATUS_LABELS,
  NEXT_ACTIONS,
  changeApplicationStatus,
  fetchResume,
  formatDateTime,
  getApplication,
  listApplications,
  previewEmail,
  resendEmail,
} from '../../../../services/applicationService';
import './JobApplications.css';

// Backend application -> this table's row shape
function toRow(a) {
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

const isPdf = (a) => /\.pdf$/i.test(a.resumeFileName || '');
const formatSize = (bytes) => (bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

const FILTERS = ['All', 'Submitted', 'Shortlisted', 'Approved', 'Email Sent', 'Rejected'];

// What each workflow button says and does
const ACTIONS = {
  shortlisted: { button: '★ Shortlist', title: 'Shortlist', className: 'ja-shortlist' },
  approved: { button: '✓ Approve & Create Account', title: 'Approve', className: 'ja-accept' },
  rejected: { button: '⊘ Reject', title: 'Reject', className: 'ja-reject' },
};

export default function JobApplications() {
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
      setLoadError(err.message || 'Could not load applications.');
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
      addToast(err.message || 'Could not load the application details.', 'error');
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
      if (request === mailRequest.current) setMailError(err.message || 'Could not load the mail.');
    }
  };

  const decide = async () => {
    if (!viewApp || !confirm || !mail || busy) return;
    if (confirm === 'rejected' && !reason.trim()) { setReasonError('Please enter the reason for rejection.'); return; }
    setBusy(true);
    try {
      const res = await changeApplicationStatus(viewApp.id, confirm, {
        rejectionReason: confirm === 'rejected' ? reason.trim() : '',
      });
      applyUpdate(res.application);
      // emailSent === false: the step worked but the email did not go out (the message says what to do)
      addToast(res.message, res.emailSent === false ? 'warning' : 'success');
      setConfirm(null);
    } catch (err) {
      addToast(err.message || 'Could not update the application.', 'error');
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
      addToast(err.message || 'The email could not be sent.', 'error');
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
  const canResend = viewApp && (viewApp.accountStatus === 'pending_setup'
    || (['shortlisted', 'rejected'].includes(viewApp.statusCode) && lastEmailFailed));

  return (
    <div className="ja-page">
      <div className="ja-head">
        <div><h2>Nursing Recruitment &amp; Candidate Applications</h2><p>Screen candidate credentials, review nursing degrees, inspect resumes, and manage interview pipelines.</p></div>
        <button type="button" className="ja-refresh" onClick={load} disabled={loading}>{loading ? '↻ Loading…' : '↻ Refresh Roster'}</button>
      </div>
      <div className="ja-card">
        <input className="ja-search" placeholder="🔍  Search candidate name, applied job, email, or application ID..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="ja-filter-row">
          <div className="ja-pills">{FILTERS.map((f) => (<button key={f} type="button" className={`ja-pill ${filter === f ? 'ja-pill-active' : ''}`} onClick={() => setFilter(f)}>{f} ({counts[f]})</button>))}</div>
        </div>
      </div>
      <div className="ja-card ja-table-card">
        <div className="ja-total">Total Candidate Applications: <b>{apps.length}</b></div>
        {loadError && <p className="ja-load-error">{loadError} <button type="button" className="ja-link-btn" onClick={load}>Try again</button></p>}
        <div className="ja-table-wrap">
          <table className="dash-table ja-table">
            <thead><tr><th>NAME</th><th>PHONE NUMBER</th><th>EMAIL</th><th>APPLIED JOB</th><th>QUALIFICATION</th><th>EXPERIENCE</th><th>APPLICATION DATE</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {filtered.map((a) => (<tr key={a.id}><td data-label="Name"><b>{a.name}</b></td><td data-label="Phone Number">{a.phone}</td><td data-label="Email">{a.email}</td><td data-label="Applied Job"><span className="ja-job-pill">{a.job}</span></td><td data-label="Qualification">{a.qualification}</td><td data-label="Experience">{a.experience}</td><td data-label="Application Date">{a.date}</td><td data-label="Status"><span className={`ja-status-pill ja-status-${a.status.replace(/ /g, '-')}`}>{a.status}</span></td><td data-label="Actions"><button type="button" className="ja-view" onClick={() => openView(a)}>👁 View</button></td></tr>))}
              {filtered.length === 0 && <tr><td colSpan="9" className="ja-empty">{loading ? 'Loading applications…' : 'No applications found.'}</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {viewApp && !confirm && (
        <div className="ja-overlay" onClick={closeView}>
          <div className={`ja-modal ja-view-modal${showResume && resumeDoc && isPdf(viewApp) ? ' ja-view-modal--wide' : ''}`} onClick={(e) => e.stopPropagation()}>
            <div className="ja-modal-head ja-view-head"><h3>Job Application: {viewApp.shortId} – {viewApp.name}</h3><button type="button" className="ja-close" onClick={closeView}>✕</button></div>
            <div className="ja-view-scroll">
              <div className="ja-target-card"><span className="ja-target-label">TARGET ROLE:</span><div className="ja-target-row"><b>{viewApp.job}</b><span className="ja-target-date">Applied: {viewApp.date}</span><span className={`ja-status-pill ja-status-${viewApp.status.replace(/ /g, '-')}`}>● {viewApp.status}</span></div></div>
              <div className="ja-detail-grid">
                <div className="ja-field"><span>👤 FULL CANDIDATE NAME</span><b>{viewApp.name}</b></div>
                <div className="ja-field"><span>📞 CONTACT NUMBER</span><b>{viewApp.phone}</b></div>
                <div className="ja-field"><span>✉ EMAIL ADDRESS</span><b>{viewApp.email}</b></div>
                <div className="ja-field"><span>📍 CURRENT LOCATION</span><b>{viewApp.location}</b></div>
                <div className="ja-field"><span>🎖 CLINICAL QUALIFICATION</span><b>{viewApp.qualification}</b></div>
                <div className="ja-field"><span>💼 CLINICAL EXPERIENCE</span><b>{viewApp.experience}</b></div>
              </div>
              <div className="ja-resume-file">
                <div className="ja-resume-file-left"><span className="ja-pdf-icon">📄</span><div>
                  <b>{viewApp.resumeFileName}</b>
                  <p>{`${isPdf(viewApp) ? 'PDF document' : 'Word document'} • ${formatSize(viewApp.resumeFileSize)} • Uploaded by applicant`}</p>
                </div></div>
                <button type="button" className="ja-view-resume-btn" onClick={() => setShowResume((v) => !v)}>👁 {showResume ? 'Hide Resume Preview' : 'View Resume'}</button>
              </div>
              {showResume && viewApp.hasResumeFile && (
                <div className="ja-resume-preview">
                  {resumeError ? (
                    <p className="ja-resume-note">{resumeError}</p>
                  ) : !resumeDoc ? (
                    <p className="ja-resume-note">Loading resume…</p>
                  ) : isPdf(viewApp) ? (
                    // no thumbnail sidebar, page fitted to the frame's width so the text is readable
                    <iframe className="ja-resume-frame" src={`${resumeDoc.url}#navpanes=0&view=FitH&zoom=page-width`} title={`Resume of ${viewApp.name}`} />
                  ) : (
                    <p className="ja-resume-note">Word documents can't be previewed in the browser. Download the file to open it in Word.</p>
                  )}
                  <div className="ja-resume-foot">
                    {resumeDoc && isPdf(viewApp) && (
                      <a className="ja-open-full" href={resumeDoc.url} target="_blank" rel="noopener noreferrer">⤢ Open full screen</a>
                    )}
                    <button type="button" className="ja-download" onClick={downloadResume} disabled={!resumeDoc}>⬇ Download Resume</button>
                  </div>
                </div>
              )}
              {(viewApp.rejectionReason || viewApp.nurseId) && (
                <div className="ja-detail-grid">
                  {viewApp.rejectionReason && <div className="ja-field"><span>⊘ REJECTION REASON</span><b>{viewApp.rejectionReason}</b></div>}
                  {viewApp.nurseId && <div className="ja-field"><span>🪪 NURSE STAFF ID</span><b>{viewApp.nurseId}</b></div>}
                  {viewApp.accountStatus && <div className="ja-field"><span>🔐 ACCOUNT STATUS</span><b>{ACCOUNT_STATUS_LABELS[viewApp.accountStatus] || viewApp.accountStatus}</b></div>}
                </div>
              )}
              {viewApp.emailLogs && viewApp.emailLogs.length > 0 && (
                <div className="ja-section">
                  <h4>Emails Sent</h4>
                  <ul className="ja-email-log">
                    {viewApp.emailLogs.map((e, i) => (
                      <li key={i}>
                        <b>{e.subject}</b>
                        <span className={e.deliveryStatus === 'sent' ? 'ja-email-sent' : 'ja-email-failed'}>{e.deliveryStatus === 'sent' ? '✓ Sent' : '✕ Failed'}</span>
                        <span className="ja-timeline-meta">{formatDateTime(e.sentAt)}</span>
                        {e.errorMessage && <p className="ja-timeline-remarks">{e.errorMessage}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="ja-view-footer">
              <button type="button" className="ja-cancel" onClick={closeView}>Close</button>
              {actions.map((status) => (
                <button key={status} type="button" className={ACTIONS[status].className} onClick={() => askConfirm(status)} disabled={busy}>{ACTIONS[status].button}</button>
              ))}
              {canResend && <button type="button" className="ja-review" onClick={resend} disabled={busy}>{busy ? 'Sending…' : '✉ Resend Email'}</button>}
            </div>
          </div>
        </div>
      )}
      {confirm && (
        <div className="ja-overlay" onClick={() => !busy && setConfirm(null)}>
          <div className="ja-confirm ja-mail" role="dialog" aria-modal="true" aria-labelledby="ja-mail-title" onClick={(e) => e.stopPropagation()}>
            <h3 id="ja-mail-title">{ACTIONS[confirm].title}: {viewApp?.name}</h3>
            <p>Check the mail below. Nothing is saved or sent until you click Send Mail.</p>
            {confirm === 'rejected' && (
              <label className="ja-confirm-field"><span>Reason for rejection <span className="ja-req">*</span></span>
                <textarea rows={2} maxLength={1000} value={reason} onChange={(e) => { setReason(e.target.value); setReasonError(''); }} placeholder="Type the reason; it appears in the mail below" autoFocus />
                {reasonError && <small>{reasonError}</small>}
              </label>
            )}
            {mailError ? (
              <p className="ja-load-error">{mailError} <button type="button" className="ja-link-btn" onClick={() => askConfirm(confirm)}>Try again</button></p>
            ) : !mail ? (
              <p className="ja-mail-loading">Loading mail…</p>
            ) : (
              <>
                <div className="ja-mail-card">
                  <div className="ja-mail-row"><span>To</span><b>{mail.candidateName} &lt;{mail.to}&gt;</b></div>
                  <div className="ja-mail-row"><span>Subject</span><b>{mail.subject}</b></div>
                  {/* split/join, not replace(): "$&" typed in a reason must stay as typed */}
                  <div className="ja-mail-body">{mail.body.split(mail.reasonSlot).join(reason.trim() || '(type the reason above)')}</div>
                </div>
                {confirm === 'approved' && (
                  <p className="ja-confirm-note">Send Mail also creates the nurse&apos;s account. They can sign in only after setting a password from the link.</p>
                )}
                {!mail.delivered && (
                  <p className="ja-mail-warning">Real email is not set up yet: this mail will only be printed in the Django terminal, not delivered. Add the email settings to the backend .env file.</p>
                )}
              </>
            )}
            <div className="ja-form-actions">
              <button type="button" className="ja-cancel" onClick={() => setConfirm(null)} disabled={busy}>Cancel</button>
              {mail && <button type="button" className={ACTIONS[confirm].className} onClick={decide} disabled={busy}>{busy ? 'Sending…' : '✉ Send Mail'}</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
