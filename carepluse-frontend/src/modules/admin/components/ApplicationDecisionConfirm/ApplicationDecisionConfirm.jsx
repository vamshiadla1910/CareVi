import React from 'react';
import { APPLICATION_ACTIONS as ACTIONS } from '../../data/adminData';
import { APPLICATION_STATUS } from '../../../../app/config/statuses';
import { SYMBOLS } from '../../../../app/config/symbols';
import './ApplicationDecisionConfirm.css';

/** Mail preview and send for shortlist / approve / reject. */
export function ApplicationDecisionConfirm({ askConfirm, busy, confirm, decide, mail, mailError, reason, reasonError, setConfirm, setReason, setReasonError, viewApp }) {
  return (
    <div className="ja-overlay" onClick={() => !busy && setConfirm(null)}>
      <div className="ja-confirm ja-mail" role="dialog" aria-modal="true" aria-labelledby="ja-mail-title" onClick={(e) => e.stopPropagation()}>
        <h3 id="ja-mail-title">{ACTIONS[confirm].title}: {viewApp?.name}</h3>
        <p>Check the mail below. Nothing is saved or sent until you click Send Mail.</p>
        {confirm === APPLICATION_STATUS.REJECTED && (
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
            {confirm === APPLICATION_STATUS.APPROVED && (
              <p className="ja-confirm-note">Send Mail also creates the nurse&apos;s account. They can sign in only after setting a password from the link.</p>
            )}
            {!mail.delivered && (
              <p className="ja-mail-warning">Real email is not set up yet: this mail will only be printed in the Django terminal, not delivered. Add the email settings to the backend .env file.</p>
            )}
          </>
        )}
        <div className="ja-form-actions">
          <button type="button" className="ja-cancel" onClick={() => setConfirm(null)} disabled={busy}>Cancel</button>
          {mail && <button type="button" className={ACTIONS[confirm].className} onClick={decide} disabled={busy}>{busy ? 'Sending…' : `${SYMBOLS.EMAIL} Send Mail`}</button>}
        </div>
      </div>
    </div>
  );
}

export default ApplicationDecisionConfirm;
