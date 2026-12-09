import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { getActiveBooking } from '../../../../services/bookingService';
import { submitReplacementRequest, getUserReplacements, deleteReplacementRequest } from '../../../../services/replacementService';
import { useNotification } from '../../../../context/NotificationContext';
import Button from '../../../../components/Button/Button';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Stethoscope,
  Hash,
  CalendarClock,
  ShieldCheck,
  AlertCircle,
  Send,
  Inbox,
  MessageSquareText,
  Trash2,
} from 'lucide-react';
import './NurseReplacement.css';

const MIN_DETAILS = 15;
const MAX_DETAILS = 500;

const REASONS = [
  'Schedule mismatch',
  'Language preference',
  'Specialized skill needed',
  'Patient comfort',
  'Shift coverage change',
  'Other',
];

/** "Pending Review" → "nr-badge--pending-review" */
const statusClass = (status = '') => `nr-badge--${status.toLowerCase().replace(/\s+/g, '-')}`;

export function NurseReplacement() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useNotification();

  const [activeBooking, setActiveBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [myRequests, setMyRequests] = useState([]);

  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastSubmittedId, setLastSubmittedId] = useState(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        setActiveBooking(location.state?.booking || (await getActiveBooking()));
        setMyRequests(await getUserReplacements());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!details.trim()) {
      setError('Please tell us why you need a different nurse.');
      return;
    }
    if (details.trim().length < MIN_DETAILS) {
      setError(`Please add a bit more detail (at least ${MIN_DETAILS} characters).`);
      return;
    }
    if (!activeBooking) return;

    setSubmitting(true);
    try {
      const res = await submitReplacementRequest({
        bookingId: activeBooking.id,
        bookingUserId: activeBooking.userId,
        patientName: activeBooking.patientName,
        patientPhone: activeBooking.patientPhone,
        currentNurseId: activeBooking.nurseId,
        currentNurseName: activeBooking.nurseName,
        currentNursePhoto: activeBooking.nursePhoto,
        serviceName: activeBooking.serviceChosen,
        reason: reason ? `[${reason}] ${details.trim()}` : details.trim(),
      });
      setLastSubmittedId(res?.request?.id || 'Your request');
      setMyRequests(await getUserReplacements());
      setReason('');
      setDetails('');
      setError('');
      addToast('Nurse replacement request submitted for review.', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to submit request', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteReplacementRequest(id);
      setMyRequests((list) => list.filter((r) => r.id !== id));
      if (lastSubmittedId === id) setLastSubmittedId(null);
      addToast(`Request ${id} deleted.`, 'success');
    } catch (err) {
      addToast(err.message || 'Could not delete the request', 'error');
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="nr-page">
      <div className="nr-container">
        <Link to="/profile" className="nr-back">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Profile</span>
        </Link>

        <header className="nr-header">
          <span className="nr-header-badge"><ShieldCheck size={14} aria-hidden="true" /> Quality Assurance</span>
          <h1>Request a Nurse Replacement</h1>
          <p>Tell us what needs to change. A clinical supervisor reviews every request within 24 hours.</p>
        </header>

        {/* ===== Simple one-page form ===== */}
        <section className="nr-card" aria-label="Nurse replacement request">
          {loading ? (
            <div className="nr-skeleton" aria-busy="true" aria-live="polite">
              <span className="nr-skel nr-skel--avatar" />
              <span className="nr-skel nr-skel--line" />
              <span className="nr-skel nr-skel--line nr-skel--short" />
              <span className="visually-hidden">Loading your active booking…</span>
            </div>
          ) : !activeBooking ? (
            <div className="nr-empty">
              <span className="nr-empty-icon"><AlertCircle size={28} aria-hidden="true" /></span>
              <h2>No active booking yet</h2>
              <p>You need an active nursing booking before you can request a nurse replacement.</p>
              <Button variant="outline" size="sm" onClick={() => navigate('/services')}>View Nursing Services</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="nr-form" noValidate>
              {lastSubmittedId && (
                <div className="nr-success" role="status">
                  <CheckCircle2 size={22} aria-hidden="true" />
                  <span>
                    <strong>{lastSubmittedId} submitted.</strong> We'll call you within 24 hours — your current nurse continues care meanwhile.
                  </span>
                </div>
              )}

              {/* Current nurse */}
              <div className="nr-nurse">
                <img src={activeBooking.nursePhoto} alt={activeBooking.nurseName} className="nr-nurse-photo" />
                <div className="nr-nurse-info">
                  <span className="nr-nurse-tag"><span className="nr-dot" aria-hidden="true" /> Currently assigned nurse</span>
                  <h3>{activeBooking.nurseName}</h3>
                  <div className="nr-nurse-meta">
                    <span><Stethoscope size={15} aria-hidden="true" /> {activeBooking.serviceChosen}</span>
                    <span><Hash size={15} aria-hidden="true" /> {activeBooking.id}</span>
                    <span><CalendarClock size={15} aria-hidden="true" /> {activeBooking.treatmentTime}</span>
                  </div>
                </div>
              </div>

              {/* Reason (optional) */}
              <fieldset className="nr-field">
                <legend>Main reason <span className="nr-optional">(optional)</span></legend>
                <div className="nr-pills">
                  {REASONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={reason === r}
                      className={`nr-pill${reason === r ? ' is-active' : ''}`}
                      onClick={() => setReason((cur) => (cur === r ? '' : r))}
                    >
                      {reason === r && <CheckCircle2 size={14} aria-hidden="true" />}
                      {r}
                    </button>
                  ))}
                </div>
              </fieldset>

              {/* Details (required) */}
              <div className="nr-field">
                <label htmlFor="reasonText">Why do you need to change? <span className="nr-req">*</span></label>
                <textarea
                  id="reasonText"
                  rows="4"
                  maxLength={MAX_DETAILS}
                  placeholder="e.g. We now need overnight cover, and a nurse who speaks Telugu would help my mother feel more comfortable."
                  value={details}
                  onChange={(e) => { setDetails(e.target.value); if (error) setError(''); }}
                  aria-invalid={!!error}
                  aria-describedby="reasonHelp"
                  className={`nr-input nr-textarea${error ? ' nr-input--error' : ''}`}
                />
                <div className="nr-field-foot" id="reasonHelp">
                  {error ? (
                    <span className="nr-error-text" role="alert"><AlertCircle size={14} aria-hidden="true" /> {error}</span>
                  ) : (
                    <span className="nr-hint">Minimum {MIN_DETAILS} characters.</span>
                  )}
                  <span className={`nr-counter${details.trim().length >= MIN_DETAILS ? ' is-ok' : ''}`}>{details.length}/{MAX_DETAILS}</span>
                </div>
              </div>

              <div className="nr-submit-row">
                <Button type="submit" variant="primary" size="lg" loading={submitting} icon={Send} iconPosition="right" className="nr-btn-grad">
                  Submit Request
                </Button>
              </div>
            </form>
          )}
        </section>

        {/* ===== My requests ===== */}
        <section className="nr-history" aria-labelledby="nr-history-title">
          <div className="nr-history-head">
            <h2 id="nr-history-title">My Replacement Requests</h2>
            <span className="nr-count">{myRequests.length}</span>
          </div>

          {myRequests.length > 0 ? (
            <ul className="nr-history-list">
              {myRequests.map((req) => (
                <li key={req.id} className="nr-ticket">
                  <div className="nr-ticket-top">
                    <strong>{req.id}</strong>
                    <span className={`nr-badge ${statusClass(req.status)}`}>
                      {req.status === 'Pending Review' ? <Clock size={12} aria-hidden="true" /> : <CheckCircle2 size={12} aria-hidden="true" />}
                      {req.status}
                    </span>
                  </div>
                  <span className="nr-ticket-nurse">Current nurse: {req.currentNurseName}</span>
                  <p className="nr-ticket-reason">
                    <MessageSquareText size={14} aria-hidden="true" />
                    <span>{req.reason}</span>
                  </p>
                  {req.adminNotes && (
                    <div className="nr-ticket-note">
                      <strong>Supervisor note</strong>
                      <span>{req.adminNotes}</span>
                    </div>
                  )}
                  {req.replacementNurse && (
                    <div className="nr-ticket-assigned">
                      <CheckCircle2 size={14} aria-hidden="true" /> New nurse: <strong>{req.replacementNurse.name}</strong>
                    </div>
                  )}
                  <div className="nr-ticket-foot">
                    <span className="nr-ticket-date"><Clock size={12} aria-hidden="true" /> Submitted {req.requestDate}</span>
                    {confirmDeleteId !== req.id && (
                      <button type="button" className="nr-delete" onClick={() => setConfirmDeleteId(req.id)} aria-label={`Delete request ${req.id}`}>
                        <Trash2 size={14} aria-hidden="true" /> Delete
                      </button>
                    )}
                  </div>
                  {confirmDeleteId === req.id && (
                    <div className="nr-confirm" role="alertdialog" aria-labelledby={`nr-confirm-${req.id}`}>
                      <span id={`nr-confirm-${req.id}`}><strong>Delete this request?</strong> This can't be undone.</span>
                      <div className="nr-confirm-actions">
                        <button type="button" className="nr-confirm-cancel" onClick={() => setConfirmDeleteId(null)} disabled={deletingId === req.id} autoFocus>
                          Cancel
                        </button>
                        <button type="button" className="nr-confirm-delete" onClick={() => handleDelete(req.id)} disabled={deletingId === req.id}>
                          <Trash2 size={14} aria-hidden="true" />
                          {deletingId === req.id ? 'Deleting…' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div className="nr-history-empty">
              <Inbox size={26} aria-hidden="true" />
              <p>No replacement requests yet.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default NurseReplacement;
