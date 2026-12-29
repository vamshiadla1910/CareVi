import React from 'react';
import { formatDateTime } from '../../../../../services/applicationService';
import { APPLICATION_STATUS } from '../../../../../app/config/statuses';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../../../app/config/routes';
import './TrackApplicationResult.css';

/** The application's status and progress steps. */
export function TrackApplicationResult({ doneIndex, flow, rejected, result }) {
  return (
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
        {flow.map((step, i) => (
          <li key={step.value} className={i <= doneIndex ? 'done' : ''}>
            <span className="dot" />
            <span>{step.label}</span>
          </li>
        ))}
      </ol>
    
      <ul className="track-app-steps">
        <li><b>Submitted</b> <span>{formatDateTime(result.submittedAt)}</span></li>
        {result.status !== APPLICATION_STATUS.SUBMITTED && (
          <li><b>Last updated</b> <span>{formatDateTime(result.updatedAt)}</span></li>
        )}
      </ul>
    
      {result.status === APPLICATION_STATUS.EMAIL_SENT && (
        <p className="track-app-next">
          Set your password using the link in your email, then <Link to={ROUTES.LOGIN}>sign in</Link>.
        </p>
      )}
    </div>
  );
}

export default TrackApplicationResult;
