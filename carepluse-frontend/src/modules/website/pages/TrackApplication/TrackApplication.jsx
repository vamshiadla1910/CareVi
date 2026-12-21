import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../../components/Button/Button';
import { formatDateTime, trackApplication } from '../../../../services/applicationService';
import './TrackApplication.css';

// The normal path through the workflow, for the progress bar
const FLOW = [
  { value: 'submitted', label: 'Submitted' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'approved', label: 'Approved' },
  { value: 'email_sent', label: 'Account Ready' },
];

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Public page: an applicant checks their status with the Application ID and the email they applied with. */
export default function TrackApplication() {
  const [form, setForm] = useState({ applicationId: '', email: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [serverError, setServerError] = useState('');

  const set = (key, value) => {
    setForm((p) => ({ ...p, [key]: value }));
    setErrors((p) => ({ ...p, [key]: '' }));
    setServerError('');
  };

  const validate = () => {
    const e = {};
    if (!form.applicationId.trim()) e.applicationId = 'Enter your Application ID';
    else if (!UUID_RE.test(form.applicationId.trim())) e.applicationId = 'Enter the full Application ID shown after you applied';
    if (!form.email.trim()) e.email = 'Enter the email address you applied with';
    else if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setResult(null);
    try {
      setResult(await trackApplication(form));
    } catch (err) {
      setServerError(err.message || 'Could not check your application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const rejected = result?.status === 'rejected';
  const reachedIndex = result ? FLOW.findIndex((s) => s.value === result.status) : -1;
  // For a rejected application, show the progress up to the last step it reached before rejection
  const lastBeforeReject = rejected
    ? Math.max(...result.steps.map((s) => FLOW.findIndex((f) => f.value === s.status)))
    : -1;
  const doneIndex = rejected ? lastBeforeReject : reachedIndex;

  return (
    <section className="track-app section-padding">
      <div className="container track-app-inner">
        <h1 className="track-app-title">Track Your Application</h1>
        <p className="track-app-sub">
          Enter the Application ID you received after applying and the email address you used.
        </p>

        <form className="track-app-form" onSubmit={submit} noValidate>
          <label className="track-app-field">
            Application ID
            <input
              value={form.applicationId}
              onChange={(e) => set('applicationId', e.target.value)}
              placeholder="e.g. 3f2b8c1e-…"
              autoComplete="off"
              spellCheck="false"
              maxLength={64}
            />
            {errors.applicationId && <small>{errors.applicationId}</small>}
          </label>
          <label className="track-app-field">
            Email Address
            <input
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              maxLength={254}
            />
            {errors.email && <small>{errors.email}</small>}
          </label>
          {serverError && <p className="track-app-error" role="alert">{serverError}</p>}
          <Button variant="primary" size="md" type="submit" loading={loading}>Check Status</Button>
        </form>

        {result && (
          <div className="track-app-result" aria-live="polite">
            <div className="track-app-result-head">
              <div>
                <span className="track-app-label">Applied for</span>
                <b>{result.jobTitle || 'General Nursing Role'}</b>
              </div>
              <span className={`track-app-pill track-app-pill-${result.status}`}>{result.statusLabel}</span>
            </div>

            <p className="track-app-message">{result.message}</p>
            {rejected && result.rejectionReason && (
              <p className="track-app-reason"><b>Reason:</b> {result.rejectionReason}</p>
            )}

            <ol className="track-app-progress">
              {FLOW.map((step, i) => (
                <li key={step.value} className={i <= doneIndex ? 'done' : ''}>
                  <span className="dot" />
                  <span>{step.label}</span>
                </li>
              ))}
            </ol>

            <ul className="track-app-steps">
              {result.steps.map((s, i) => (
                <li key={i}><b>{s.statusLabel}</b> <span>{formatDateTime(s.changedAt)}</span></li>
              ))}
            </ul>

            {result.status === 'email_sent' && (
              <p className="track-app-next">
                Set your password using the link in your email, then <Link to="/login">sign in</Link>.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
