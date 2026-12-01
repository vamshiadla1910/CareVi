import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { getActiveBooking } from '../../../../services/bookingService';
import { submitReplacementRequest, getUserReplacements, deleteReplacementRequest } from '../../../../services/replacementService';
import { useNotification } from '../../../../context/NotificationContext';
import Button from '../../../../components/Button/Button';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Globe,
  Award,
  HeartHandshake,
  MoonStar,
  MoreHorizontal,
  Stethoscope,
  Hash,
  CalendarClock,
  ShieldCheck,
  AlertCircle,
  Pencil,
  Send,
  Inbox,
  MessageSquareText,
  Trash2,
} from 'lucide-react';
import './NurseReplacement.css';

const MIN_DETAILS = 15;
const MAX_DETAILS = 500;

const STEPS = ['Your nurse', 'Reason', 'Details', 'Review'];

const REASONS = [
  { id: 'Schedule mismatch', icon: Clock, text: 'Timings no longer work for us' },
  { id: 'Language preference', icon: Globe, text: 'Need a nurse who speaks our language' },
  { id: 'Specialized skill needed', icon: Award, text: 'Care now needs a different specialty' },
  { id: 'Patient comfort', icon: HeartHandshake, text: 'Patient would feel more at ease' },
  { id: 'Shift coverage change', icon: MoonStar, text: 'Need night or 24-hour cover' },
  { id: 'Other', icon: MoreHorizontal, text: 'Something else — tell us in the next step' },
];

const SHIFTS = ['No preference', 'Morning', 'Evening', 'Night', '24-hour'];
const NURSE_PREFS = ['No preference', 'Female nurse', 'Male nurse'];

/** "Pending Review" → "nr-badge--pending-review" */
const statusClass = (status = '') => `nr-badge--${status.toLowerCase().replace(/\s+/g, '-')}`;

export function NurseReplacement() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useNotification();

  const [activeBooking, setActiveBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [myRequests, setMyRequests] = useState([]);

  const [step, setStep] = useState(0);
  const [reasonId, setReasonId] = useState('');
  const [details, setDetails] = useState('');
  const [shift, setShift] = useState('No preference');
  const [nursePref, setNursePref] = useState('No preference');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null); // the created request
  const [confirmDeleteId, setConfirmDeleteId] = useState(null); // card showing "Delete this request?"
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteReplacementRequest(id);
      setMyRequests((list) => list.filter((r) => r.id !== id));
      addToast(`Request ${id} deleted.`, 'success');
    } catch (err) {
      addToast(err.message || 'Could not delete the request', 'error');
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  const headingRef = useRef(null);
  const firstRender = useRef(true);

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

  // Move keyboard / screen-reader focus to the new step's heading
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, submitted]);

  const validateStep = (s) => {
    if (s === 1 && !reasonId) return 'Please choose the main reason.';
    if (s === 2) {
      if (!details.trim()) return 'Please tell us a little about what needs to change.';
      if (details.trim().length < MIN_DETAILS) return `Please add a bit more detail (at least ${MIN_DETAILS} characters).`;
    }
    return '';
  };

  const goNext = () => {
    const msg = validateStep(step);
    setError(msg);
    if (!msg) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const goBack = () => {
    setError('');
    setStep((s) => Math.max(s - 1, 0));
  };

  const goTo = (s) => {
    setError('');
    setStep(s);
  };

  const buildReason = () => {
    const parts = [`[${reasonId}] ${details.trim()}`];
    if (shift !== 'No preference') parts.push(`Preferred shift: ${shift}`);
    if (nursePref !== 'No preference') parts.push(`Preference: ${nursePref}`);
    return parts.join(' | ');
  };

  const handleSubmit = async () => {
    if (!activeBooking) return;
    setSubmitting(true);
    try {
      const res = await submitReplacementRequest({
        bookingId: activeBooking.id,
        patientName: activeBooking.patientName,
        patientPhone: activeBooking.patientPhone,
        currentNurseId: activeBooking.nurseId,
        currentNurseName: activeBooking.nurseName,
        currentNursePhoto: activeBooking.nursePhoto,
        serviceName: activeBooking.serviceChosen,
        reason: buildReason(),
      });
      setSubmitted(res?.request || { id: 'Submitted' });
      setMyRequests(await getUserReplacements());
      addToast('Nurse replacement request submitted for review.', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to submit request', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const startAgain = () => {
    setSubmitted(null);
    setStep(0);
    setReasonId('');
    setDetails('');
    setShift('No preference');
    setNursePref('No preference');
    setError('');
  };

  /* ---------- Step bodies ---------- */
  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <>
            <h2 ref={headingRef} tabIndex={-1} className="nr-step-title">Is this the nurse you'd like to replace?</h2>
            <p className="nr-step-sub">Your request applies to the nurse on your active booking.</p>

            <div className="nr-nurse">
              <img src={activeBooking.nursePhoto} alt={activeBooking.nurseName} className="nr-nurse-photo" />
              <div className="nr-nurse-info">
                <span className="nr-nurse-tag"><span className="nr-dot" aria-hidden="true" /> Currently assigned</span>
                <h3>{activeBooking.nurseName}</h3>
                <div className="nr-nurse-meta">
                  <span><Stethoscope size={15} aria-hidden="true" /> {activeBooking.serviceChosen}</span>
                  <span><Hash size={15} aria-hidden="true" /> {activeBooking.id}</span>
                  <span><CalendarClock size={15} aria-hidden="true" /> {activeBooking.treatmentTime}</span>
                </div>
              </div>
            </div>

            <div className="nr-field">
              <label htmlFor="nrCurrentNurse">Current Assigned Nurse</label>
              <input id="nrCurrentNurse" type="text" value={activeBooking.nurseName} readOnly className="nr-input nr-input--readonly" />
              <small className="nr-hint">Linked automatically to your active booking.</small>
            </div>
          </>
        );

      case 1:
        return (
          <>
            <h2 ref={headingRef} tabIndex={-1} className="nr-step-title">Why do you want a change?</h2>
            <p className="nr-step-sub">Pick the reason that fits best.</p>
            <div className="nr-reasons" role="radiogroup" aria-label="Main reason">
              {REASONS.map((r) => {
                const Icon = r.icon;
                const selected = reasonId === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`nr-reason${selected ? ' is-selected' : ''}`}
                    onClick={() => { setReasonId(r.id); setError(''); }}
                  >
                    <span className="nr-reason-icon"><Icon size={22} aria-hidden="true" /></span>
                    <strong>{r.id}</strong>
                    <span>{r.text}</span>
                    {selected && <span className="nr-reason-check" aria-hidden="true"><Check size={14} /></span>}
                  </button>
                );
              })}
            </div>
          </>
        );

      case 2:
        return (
          <>
            <h2 ref={headingRef} tabIndex={-1} className="nr-step-title">Tell us a little more</h2>
            <p className="nr-step-sub">The more we know, the better we can match the next nurse.</p>

            <div className="nr-field">
              <label htmlFor="reasonText">What needs to change? <span className="nr-req">*</span></label>
              <textarea
                id="reasonText"
                rows="5"
                maxLength={MAX_DETAILS}
                placeholder="e.g. We now need overnight cover, and a nurse who speaks Telugu would help my mother feel more comfortable."
                value={details}
                onChange={(e) => { setDetails(e.target.value); if (error) setError(''); }}
                aria-invalid={!!error}
                aria-describedby="reasonHelp"
                className={`nr-input nr-textarea${error ? ' nr-input--error' : ''}`}
              />
              <div className="nr-field-foot" id="reasonHelp">
                <span className="nr-hint">Minimum {MIN_DETAILS} characters.</span>
                <span className={`nr-counter${details.trim().length >= MIN_DETAILS ? ' is-ok' : ''}`}>{details.length}/{MAX_DETAILS}</span>
              </div>
            </div>

            <fieldset className="nr-field">
              <legend>Preferred shift <span className="nr-optional">(optional)</span></legend>
              <div className="nr-pills">
                {SHIFTS.map((s) => (
                  <button key={s} type="button" aria-pressed={shift === s} className={`nr-pill${shift === s ? ' is-active' : ''}`} onClick={() => setShift(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="nr-field">
              <legend>Nurse preference <span className="nr-optional">(optional)</span></legend>
              <div className="nr-pills">
                {NURSE_PREFS.map((s) => (
                  <button key={s} type="button" aria-pressed={nursePref === s} className={`nr-pill${nursePref === s ? ' is-active' : ''}`} onClick={() => setNursePref(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </fieldset>
          </>
        );

      default:
        return (
          <>
            <h2 ref={headingRef} tabIndex={-1} className="nr-step-title">Review your request</h2>
            <p className="nr-step-sub">Check everything looks right, then submit.</p>
            <dl className="nr-review">
              <div className="nr-review-row">
                <dt>Current nurse</dt>
                <dd>
                  <span className="nr-review-nurse">
                    <img src={activeBooking.nursePhoto} alt="" /> {activeBooking.nurseName}
                  </span>
                </dd>
                <button type="button" className="nr-edit" onClick={() => goTo(0)} aria-label="Edit nurse"><Pencil size={14} aria-hidden="true" /> Edit</button>
              </div>
              <div className="nr-review-row">
                <dt>Reason</dt>
                <dd>{reasonId}</dd>
                <button type="button" className="nr-edit" onClick={() => goTo(1)} aria-label="Edit reason"><Pencil size={14} aria-hidden="true" /> Edit</button>
              </div>
              <div className="nr-review-row">
                <dt>Details</dt>
                <dd className="nr-review-details">{details.trim()}</dd>
                <button type="button" className="nr-edit" onClick={() => goTo(2)} aria-label="Edit details"><Pencil size={14} aria-hidden="true" /> Edit</button>
              </div>
              <div className="nr-review-row">
                <dt>Preferences</dt>
                <dd>{shift} shift · {nursePref}</dd>
                <button type="button" className="nr-edit" onClick={() => goTo(2)} aria-label="Edit preferences"><Pencil size={14} aria-hidden="true" /> Edit</button>
              </div>
            </dl>
            <div className="nr-review-note">
              <ShieldCheck size={18} aria-hidden="true" />
              <span>Your current nurse continues care until a supervisor approves and arranges a safe handoff.</span>
            </div>
          </>
        );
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
          <p>Four quick steps. A clinical supervisor reviews every request within 24 hours.</p>
        </header>

        <section className="nr-wizard" aria-label="Nurse replacement request">
          {loading ? (
            <div className="nr-skeleton" aria-busy="true" aria-live="polite">
              <span className="nr-skel nr-skel--bar" />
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
          ) : submitted ? (
            <div className="nr-success" aria-live="polite">
              <span className="nr-success-icon"><CheckCircle2 size={44} aria-hidden="true" /></span>
              <h2 ref={headingRef} tabIndex={-1}>Request submitted</h2>
              <p>
                Your request <strong>{submitted.id}</strong> is with our clinical supervisor. We'll call you within 24 hours.
                {' '}Meanwhile, {activeBooking.nurseName} continues your care.
              </p>
              <div className="nr-success-actions">
                <Button variant="outline" size="md" onClick={startAgain}>Submit another request</Button>
                <Button variant="primary" size="md" onClick={() => navigate('/profile')} className="nr-btn-grad">Back to Profile</Button>
              </div>
            </div>
          ) : (
            <>
              {/* Progress */}
              <ol className="nr-progress" aria-label="Progress">
                {STEPS.map((label, i) => (
                  <li
                    key={label}
                    className={`nr-progress-step${i < step ? ' is-done' : ''}${i === step ? ' is-current' : ''}`}
                    aria-current={i === step ? 'step' : undefined}
                  >
                    <span className="nr-progress-dot">{i < step ? <Check size={14} aria-hidden="true" /> : i + 1}</span>
                    <span className="nr-progress-label">{label}</span>
                  </li>
                ))}
              </ol>
              <div className="nr-progress-bar" aria-hidden="true">
                <span style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }} />
              </div>

              <div className="nr-step-body" key={step}>
                {renderStep()}
                {error && (
                  <p className="nr-error" role="alert"><AlertCircle size={15} aria-hidden="true" /> {error}</p>
                )}
              </div>

              <div className="nr-nav">
                {step > 0 ? (
                  <Button variant="outline" size="md" onClick={goBack} icon={ArrowLeft} iconPosition="left">Back</Button>
                ) : (
                  <span />
                )}
                {step < STEPS.length - 1 ? (
                  <Button variant="primary" size="md" onClick={goNext} icon={ArrowRight} iconPosition="right" className="nr-btn-grad">
                    {step === 0 ? 'Yes, continue' : 'Next'}
                  </Button>
                ) : (
                  <Button variant="primary" size="md" onClick={handleSubmit} loading={submitting} icon={Send} iconPosition="right" className="nr-btn-grad">
                    Submit Request
                  </Button>
                )}
              </div>
            </>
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
                      <button
                        type="button"
                        className="nr-delete"
                        onClick={() => setConfirmDeleteId(req.id)}
                        aria-label={`Delete request ${req.id}`}
                      >
                        <Trash2 size={14} aria-hidden="true" /> Delete
                      </button>
                    )}
                  </div>

                  {confirmDeleteId === req.id && (
                    <div className="nr-confirm" role="alertdialog" aria-labelledby={`nr-confirm-${req.id}`}>
                      <span id={`nr-confirm-${req.id}`}>
                        <strong>Delete this request?</strong> This can't be undone.
                      </span>
                      <div className="nr-confirm-actions">
                        <button
                          type="button"
                          className="nr-confirm-cancel"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={deletingId === req.id}
                          autoFocus
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          className="nr-confirm-delete"
                          onClick={() => handleDelete(req.id)}
                          disabled={deletingId === req.id}
                        >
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
