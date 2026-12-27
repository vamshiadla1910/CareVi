import React from 'react';
import { REQUEST_STATUS } from '../../../../app/config/statuses';
import { SYMBOLS } from '../../../../app/config/symbols';
import './PatientDecisionConfirm.css';

/** Confirm accept / reject pop-up. */
export function PatientDecisionConfirm({ confirmAction, decisionError, decisionSaving, handleConfirmDecision, isPendingApproval, payAmount, selected, setConfirmAction }) {
  return (
    <div className="pd-confirm-overlay" onClick={() => { if (!decisionSaving) setConfirmAction(null); }}><div className="pd-confirm" onClick={(e) => e.stopPropagation()}><h4>{confirmAction === REQUEST_STATUS.ACCEPTED ? (isPendingApproval ? "Accept and send payment request?" : "Send payment request?") : "Reject Request?"}</h4><p>{confirmAction === REQUEST_STATUS.ACCEPTED ? <>Send a payment request for <b>₹{Number(payAmount).toLocaleString("en-IN")}</b> to <b>{selected.name}</b> and update the booking status?</> : <>Are you sure you want to <b>reject {selected.name}</b>? The patient will see this decision in booking history.</>}</p>{decisionError && <div className="pd-error" role="alert">{decisionError}</div>}<div className="pd-confirm-btns"><button className="pd-cancel" onClick={() => setConfirmAction(null)} disabled={decisionSaving}>Cancel</button><button className={confirmAction === REQUEST_STATUS.ACCEPTED ? "pd-accept" : "pd-reject"} onClick={handleConfirmDecision} disabled={decisionSaving}>{decisionSaving ? "Saving..." : confirmAction === REQUEST_STATUS.ACCEPTED ? (isPendingApproval ? `${SYMBOLS.CHECK} Accept & Send` : "Send Payment Request") : `${SYMBOLS.CLOSE} Yes, Reject`}</button></div></div></div>
  );
}

export default PatientDecisionConfirm;
