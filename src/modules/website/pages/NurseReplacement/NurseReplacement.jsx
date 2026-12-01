import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { getActiveBooking } from '../../../../services/bookingService';
import { submitReplacementRequest, getUserReplacements } from '../../../../services/replacementService';
import { useNotification } from '../../../../context/NotificationContext';
import Button from '../../../../components/Button/Button';
import {
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Send,
  ClipboardList,
  UserCheck,
  Stethoscope,
  CalendarClock,
  Hash,
  MessageSquareText,
  Inbox,
} from 'lucide-react';
import './NurseReplacement.css';

const MIN_REASON = 15;
const MAX_REASON = 500;

/** Quick reasons the patient can tap; the selected one is prefixed to the written explanation. */
const REASON_CHIPS = [
  'Schedule mismatch',
  'Language preference',
  'Specialized skill needed',
  'Patient comfort',
  'Shift coverage change',
  'Other',
];

const HOW_IT_WORKS = [
  { icon: ClipboardList, title: 'Submit request', text: 'Tell us what needs to change' },
  { icon: Stethoscope, title: 'Supervisor review', text: 'Clinical review within 24 hours' },
  { icon: UserCheck, title: 'New nurse assigned', text: 'Smooth, safe care handoff' },
];

/** "Pending Review" → "pending-review" for the badge colour */
const statusClass = (status = '') => `nr-badge--${status.toLowerCase().replace(/\s+/g, '-')}`;

export function NurseReplacement() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useNotification();

  const [activeBooking, setActiveBooking] = useState(null);
  const [loadingBooking, setLoadingBooking] = useState(true);
  const [category, setCategory] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [myRequests, setMyRequests] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const init = async () => {
      setLoadingBooking(true);
      try {
        // If passed from a booking card
        if (location.state?.booking) {
          setActiveBooking(location.state.booking);
        } else {
          setActiveBooking(await getActiveBooking());
        }
        setMyRequests(await getUserReplacements());
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingBooking(false);
      }
    };
    init();
  }, [location.state]);

  const validate = () => {
    const errs = {};
    if (!reason.trim()) {
      errs.reason = 'Please tell us why you need to change your nurse.';
    } else if (reason.trim().length < MIN_REASON) {
      errs.reason = `Please give a bit more detail (at least ${MIN_REASON} characters).`;
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (!activeBooking) {
      addToast('No active booking found to request a replacement for.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await submitReplacementRequest({
        bookingId: activeBooking.id,
        patientName: activeBooking.patientName,
        patientPhone: activeBooking.patientPhone,
        currentNurseId: activeBooking.nurseId,
        currentNurseName: activeBooking.nurseName,
        currentNursePhoto: activeBooking.nursePhoto,
        serviceName: activeBooking.serviceChosen,
        reason: category ? `[${category}] ${reason.trim()}` : reason.trim(),
      });

      addToast('Nurse replacement request submitted for review.', 'success');
      setReason('');
      setCategory('');
      setMyRequests(await getUserReplacements());
    } catch (err) {
      addToast(err.message || 'Failed to submit request', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const reasonLength = reason.trim().length;

  return (
    <div className="nr-page">
      <div className="nr-container">
        <Link to="/profile" className="nr-back">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Profile</span>
        </Link>

        {/* ===== Hero banner ===== */}
        <header className="nr-hero">
          <div className="nr-hero-text">
            <span className="nr-hero-badge">
              <ShieldCheck size={14} aria-hidden="true" /> Quality Assurance
            </span>
            <h1>Request a Nurse Replacement</h1>
            <p>
              Care needs change. If you need a nurse with different shift availability, language or clinical
              specialization, tell us and our supervisors will arrange the right match.
            </p>
          </div>

          <ol className="nr-steps" aria-label="How a replacement works">
            {HOW_IT_WORKS.map((step, i) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="nr-step">
                  <span className="nr-step-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="nr-step-text">
                    <small>Step {i + 1}</small>
                    <strong>{step.title}</strong>
                    <span>{step.text}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </header>

        <div className="nr-grid">
          {/* ===== Request form ===== */}
          <section className="nr-card nr-form-card" aria-labelledby="nr-form-title">
            <div className="nr-card-head">
              <span className="nr-card-icon">
                <RefreshCw size={20} aria-hidden="true" />
              </span>
              <div>
                <h2 id="nr-form-title">Replacement Request Form</h2>
                <p>Every request is reviewed by our Chief Clinical Supervisor before a new certified nurse is assigned.</p>
              </div>
            </div>

            {loadingBooking ? (
              <div className="nr-skeleton" aria-busy="true" aria-live="polite">
                <span className="nr-skel nr-skel--avatar" />
                <span className="nr-skel nr-skel--line" />
                <span className="nr-skel nr-skel--line nr-skel--short" />
                <span className="visually-hidden">Loading your active booking…</span>
              </div>
            ) : activeBooking ? (
              <form onSubmit={handleSubmit} className="nr-form" noValidate>
                {/* Current nurse (read-only, tied to the active booking) */}
                <div className="nr-nurse">
                  <img
                    src={activeBooking.nursePhoto}
                    alt={activeBooking.nurseName}
                    className="nr-nurse-photo"
                  />
                  <div className="nr-nurse-info">
                    <span className="nr-nurse-tag">
                      <span className="nr-dot" aria-hidden="true" /> Currently assigned nurse
                    </span>
                    <h3>{activeBooking.nurseName}</h3>
                    <div className="nr-nurse-meta">
                      <span><Stethoscope size={14} aria-hidden="true" /> {activeBooking.serviceChosen}</span>
                      <span><Hash size={14} aria-hidden="true" /> {activeBooking.id}</span>
                      <span><CalendarClock size={14} aria-hidden="true" /> {activeBooking.treatmentTime}</span>
                    </div>
                  </div>
                </div>

                <div className="nr-field">
                  <label htmlFor="nrCurrentNurse">Current Assigned Nurse</label>
                  <input
                    id="nrCurrentNurse"
                    type="text"
                    value={activeBooking.nurseName}
                    readOnly
                    className="nr-input nr-input--readonly"
                  />
                  <small className="nr-hint">Linked automatically to your active booking.</small>
                </div>

                <fieldset className="nr-field nr-chips-field">
                  <legend>What's the main reason? <span className="nr-optional">(optional)</span></legend>
                  <div className="nr-chips">
                    {REASON_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        className={`nr-chip${category === chip ? ' is-active' : ''}`}
                        aria-pressed={category === chip}
                        onClick={() => setCategory((c) => (c === chip ? '' : chip))}
                      >
                        {category === chip && <CheckCircle2 size={14} aria-hidden="true" />}
                        {chip}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="nr-field">
                  <label htmlFor="reasonText">
                    Why do you need to change? <span className="nr-req">*</span>
                  </label>
                  <textarea
                    id="reasonText"
                    rows="5"
                    maxLength={MAX_REASON}
                    placeholder="e.g. We now need overnight cover, and a nurse who speaks Telugu would help my mother feel more comfortable."
                    value={reason}
                    onChange={(e) => {
                      setReason(e.target.value);
                      if (errors.reason) setErrors({});
                    }}
                    aria-invalid={!!errors.reason}
                    aria-describedby="reasonHelp"
                    className={`nr-input nr-textarea${errors.reason ? ' nr-input--error' : ''}`}
                  />
                  <div className="nr-field-foot" id="reasonHelp">
                    {errors.reason ? (
                      <span className="nr-error" role="alert">
                        <AlertCircle size={14} aria-hidden="true" /> {errors.reason}
                      </span>
                    ) : (
                      <span className="nr-hint">Minimum {MIN_REASON} characters.</span>
                    )}
                    <span className={`nr-counter${reasonLength >= MIN_REASON ? ' is-ok' : ''}`}>
                      {reason.length}/{MAX_REASON}
                    </span>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={submitting}
                  icon={Send}
                  iconPosition="right"
                  className="nr-submit"
                >
                  Submit Replacement Request
                </Button>
              </form>
            ) : (
              <div className="nr-empty">
                <span className="nr-empty-icon">
                  <AlertCircle size={28} aria-hidden="true" />
                </span>
                <h3>No active booking yet</h3>
                <p>You need an active nursing booking before you can request a nurse replacement.</p>
                <Button variant="outline" size="sm" onClick={() => navigate('/services')}>
                  View Nursing Services
                </Button>
              </div>
            )}
          </section>

          {/* ===== Sidebar: tracker + guarantee ===== */}
          <aside className="nr-side">
            <section className="nr-card nr-tracker" aria-labelledby="nr-tracker-title">
              <div className="nr-tracker-head">
                <h2 id="nr-tracker-title">My Replacement Requests</h2>
                <span className="nr-count">{myRequests.length}</span>
              </div>
              <p className="nr-tracker-sub">Track the review status of your requests.</p>

              {myRequests.length > 0 ? (
                <ul className="nr-timeline">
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
                      <span className="nr-ticket-date">
                        <Clock size={12} aria-hidden="true" /> Submitted {req.requestDate}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="nr-tracker-empty">
                  <Inbox size={26} aria-hidden="true" />
                  <p>No replacement requests yet.</p>
                </div>
              )}
            </section>

            <div className="nr-guarantee">
              <span className="nr-guarantee-icon">
                <ShieldCheck size={22} aria-hidden="true" />
              </span>
              <div>
                <strong>Clinical Continuity Guarantee</strong>
                <p>Your current nurse continues care until the supervisors approve and coordinate a safe handoff to the new nurse.</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default NurseReplacement;
