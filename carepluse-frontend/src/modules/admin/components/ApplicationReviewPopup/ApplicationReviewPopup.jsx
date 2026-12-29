import React from 'react';
import { useNavigate } from 'react-router-dom';
import { isPdf, formatSize } from '../../data/adminHelpers';
import { ACCOUNT_STATUS_LABELS, formatDateTime } from '../../../../services/applicationService';
import { APPLICATION_ACTIONS as ACTIONS } from '../../data/adminData';
import { SYMBOLS } from '../../../../app/config/symbols';
import { ROUTES } from '../../../../app/config/routes';
import './ApplicationReviewPopup.css';

/** Application details, resume and decision buttons. */
export function ApplicationReviewPopup({ actions, askConfirm, busy, canCreateCredentials, canResend, closeView, downloadResume, resend, resumeDoc, resumeError, setShowResume, showResume, viewApp }) {
  const navigate = useNavigate();

  const openNewNurse = () => {
    navigate(ROUTES.ADMIN_NEW_NURSE, {
      state: {
        application: {
          id: viewApp.id,
          name: viewApp.name,
          phone: viewApp.phone,
          email: viewApp.email,
          location: viewApp.location,
          job: viewApp.job,
          qualification: viewApp.qualification,
          experience: viewApp.experience,
          nurseId: viewApp.nurseId,
        },
      },
    });
  };

  return (
    <div className="ja-overlay" onClick={closeView}>
      <div className={`ja-modal ja-view-modal${showResume && resumeDoc && isPdf(viewApp) ? ' ja-view-modal--wide' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className="ja-modal-head ja-view-head"><h3>Job Application: {viewApp.shortId} – {viewApp.name}</h3><button type="button" className="ja-close" onClick={closeView}>{SYMBOLS.CLOSE}</button></div>
        <div className="ja-view-scroll">
          <div className="ja-target-card"><span className="ja-target-label">TARGET ROLE:</span><div className="ja-target-row"><b>{viewApp.job}</b><span className="ja-target-date">Applied: {viewApp.date}</span><span className={`ja-status-pill ja-status-${viewApp.status.replace(/ /g, '-')}`}>{SYMBOLS.DOT} {viewApp.status}</span></div></div>
          <div className="ja-detail-grid">
            <div className="ja-field"><span>{SYMBOLS.USER} FULL CANDIDATE NAME</span><b>{viewApp.name}</b></div>
            <div className="ja-field"><span>{SYMBOLS.PHONE} CONTACT NUMBER</span><b>{viewApp.phone}</b></div>
            <div className="ja-field"><span>{SYMBOLS.EMAIL} EMAIL ADDRESS</span><b>{viewApp.email}</b></div>
            <div className="ja-field"><span>{SYMBOLS.LOCATION} CURRENT LOCATION</span><b>{viewApp.location}</b></div>
            <div className="ja-field"><span>{SYMBOLS.MEDAL} CLINICAL QUALIFICATION</span><b>{viewApp.qualification}</b></div>
            <div className="ja-field"><span>{SYMBOLS.BRIEFCASE} CLINICAL EXPERIENCE</span><b>{viewApp.experience}</b></div>
          </div>
          <div className="ja-resume-file">
            <div className="ja-resume-file-left"><span className="ja-pdf-icon">{SYMBOLS.DOCUMENT}</span><div>
              <b>{viewApp.resumeFileName}</b>
              <p>{`${isPdf(viewApp) ? 'PDF document' : 'Word document'} • ${formatSize(viewApp.resumeFileSize)} • Uploaded by applicant`}</p>
            </div></div>
            <button type="button" className="ja-view-resume-btn" onClick={() => setShowResume((v) => !v)}>{SYMBOLS.EYE} {showResume ? 'Hide Resume Preview' : 'View Resume'}</button>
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
                  <a className="ja-open-full" href={resumeDoc.url} target="_blank" rel="noopener noreferrer">{SYMBOLS.EXPAND} Open full screen</a>
                )}
                <button type="button" className="ja-download" onClick={downloadResume} disabled={!resumeDoc}>{SYMBOLS.ARROW_DOWN} Download Resume</button>
              </div>
            </div>
          )}
          {(viewApp.rejectionReason || viewApp.nurseId) && (
            <div className="ja-detail-grid">
              {viewApp.rejectionReason && <div className="ja-field"><span>{SYMBOLS.BLOCK} REJECTION REASON</span><b>{viewApp.rejectionReason}</b></div>}
              {viewApp.nurseId && <div className="ja-field"><span>{SYMBOLS.ID_CARD} NURSE STAFF ID</span><b>{viewApp.nurseId}</b></div>}
              {viewApp.accountStatus && <div className="ja-field"><span>{SYMBOLS.LOCK_KEY} ACCOUNT STATUS</span><b>{ACCOUNT_STATUS_LABELS[viewApp.accountStatus] || viewApp.accountStatus}</b></div>}
            </div>
          )}
          {viewApp.emailLogs && viewApp.emailLogs.length > 0 && (
            <div className="ja-section">
              <h4>Emails Sent</h4>
              <ul className="ja-email-log">
                {viewApp.emailLogs.map((e, i) => (
                  <li key={i}>
                    <b>{e.subject}</b>
                    <span className={e.deliveryStatus === 'sent' ? 'ja-email-sent' : 'ja-email-failed'}>{e.deliveryStatus === 'sent' ? `${SYMBOLS.CHECK} Sent` : `${SYMBOLS.CLOSE} Failed`}</span>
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
          {canCreateCredentials && <button type="button" className="ja-review" onClick={openNewNurse} disabled={busy}>{SYMBOLS.LOCK_KEY} Create Login Credentials</button>}
          {canResend && <button type="button" className="ja-review" onClick={resend} disabled={busy}>{busy ? 'Sending…' : `${SYMBOLS.EMAIL} Resend Email`}</button>}
        </div>
      </div>
    </div>
  );
}

export default ApplicationReviewPopup;
