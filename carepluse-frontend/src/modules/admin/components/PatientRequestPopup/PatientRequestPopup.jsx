import React from 'react';
import { REQUEST_STATUS } from '../../../../app/config/statuses';
import { SYMBOLS } from '../../../../app/config/symbols';
import './PatientRequestPopup.css';

/** Patient request details: accept / reject and payment request. */
export function PatientRequestPopup({ adminNote, amountError, dateError, decisionSaving, isPaid, isPaymentPending, isPendingApproval, isRejected, openDecision, payAmount, payDesc, payDue, payError, payNotes, selected, setAdminNote, setAmountError, setDateError, setPayAmount, setPayDesc, setPayDue, setPayError, setPayNotes, setSelected }) {
  return (
    <div className="pd-overlay" onClick={(e) => { if (e.target.className === "pd-overlay") setSelected(null); }}><div className="pd-popup" onClick={(e) => e.stopPropagation()}>
      <div className="pd-head"><h3>Patient Record: {selected.id} – {selected.name}</h3><button className="pd-x" onClick={() => setSelected(null)}>{SYMBOLS.CLOSE}</button></div>
      <div className="pd-pills"><span className="pd-pill">1. Patient Info</span><span className="pd-pill pd-pill-active">4. Payment Details / Send Payment</span></div>
      <div className="pd-body">
        <div className="pd-section"><h4 className="pd-sec-title">{SYMBOLS.USER} &nbsp;1. PATIENT INFORMATION</h4>
          <div className="pd-grid-2"><div className="pd-field"><label>{SYMBOLS.USER} PATIENT FULL NAME</label><strong>{selected.name}</strong></div><div className="pd-field"><label>{SYMBOLS.PHONE} PHONE CONTACT</label><strong className="pd-blue">{selected.phone}</strong></div></div>
          <div className="pd-field"><label>{SYMBOLS.LOCATION} RESIDENCE ADDRESS</label><p>{selected.address}</p></div>
          <div className="pd-grid-2"><div className="pd-field"><label>{SYMBOLS.STETHOSCOPE} CARE PURPOSE / SERVICE</label><strong className="pd-blue">{selected.purpose}</strong></div><div className="pd-field"><label>{SYMBOLS.CLOCK} TREATMENT TIME / SHIFT</label><strong>{selected.treatment}</strong></div></div>
          <div className="pd-grid-2"><div className="pd-field"><label>{SYMBOLS.CALENDAR} REQUEST SUBMISSION DATE</label><strong>{selected.date}</strong></div><div className="pd-field"><label>{SYMBOLS.SHIELD} ASSIGNED CLINICAL NURSE</label><strong>{selected.nurse}</strong></div></div>
          <div className="pd-field"><label>{SYMBOLS.DOCUMENT} CLINICAL DESCRIPTION &amp; MEDICAL DETAILS</label><p>{selected.description}</p></div>
        </div>
        <div className="pd-section pd-pay-outer"><div className="pd-pay-inner">
          <div className="pd-pay-head"><h4 className="pd-sec-title">{SYMBOLS.RECEIPT} &nbsp;Payment Details</h4><span className={`pd-pay-badge ${isPaid ? "pd-pay-badge-paid" : ""}`}>{isPaid ? "PAID" : isPaymentPending ? "PAYMENT PENDING" : "NOT INITIATED"}</span></div>
          <div className="pd-warn">
            {isPendingApproval
              ? <>Enter the amount, then accept the request to send the payment request to the patient.</>
              : isRejected
                ? <>This request was rejected. No payment request will be sent.</>
                : isPaymentPending
                  ? <>Payment request sent to the patient. The booking history now shows the amount due.</>
                  : isPaid
                    ? <>Payment was recorded for this request.</>
                    : <>This request is accepted. Enter an amount to send its payment request.</>}
          </div>
          <div className="pd-grid-2"><div className="pd-pay-field"><label>Payment Amount (₹) <span className="pd-star">*</span></label><div className={`pd-rupee ${amountError ? "pd-input-error" : ""}`}><span>₹</span><input type="number" min="1" placeholder="5000" value={payAmount} disabled={isRejected || isPaymentPending || isPaid} onChange={(e) => { setPayAmount(e.target.value); setAmountError(false); setPayError(""); }} /></div></div>
          <div className="pd-pay-field"><label>Payment Due Date (Optional)</label><input type="date" className={dateError ? "pd-input-error" : ""} value={payDue} disabled={isRejected || isPaymentPending || isPaid} onChange={(e) => { setPayDue(e.target.value); setDateError(false); setPayError(""); }} /></div></div>
          <div className="pd-pay-field"><label>Payment Description (Optional)</label><input placeholder="e.g. Nursing Service Advance Payment" value={payDesc} disabled={isRejected || isPaymentPending || isPaid} onChange={(e) => setPayDesc(e.target.value)} /></div>
          <div className="pd-pay-field"><label>Payment Notes (Optional)</label><textarea rows="3" placeholder="Optional notes or instructions for the patient..." value={payNotes} disabled={isRejected || isPaymentPending || isPaid} onChange={(e) => setPayNotes(e.target.value)} /></div>
          {payError && <div className="pd-error" role="alert">{payError}</div>}
        </div></div>
        <div className="pd-notes"><h4>Administrative Clinical Notes</h4><textarea rows="2" placeholder="Add a note about patient / payment..." value={adminNote} onChange={(e) => setAdminNote(e.target.value)} /></div>
      </div>
      <div className="pd-foot">
        <button className="pd-close" onClick={() => setSelected(null)}>Close</button>
        {isPendingApproval && <button className="pd-reject" onClick={() => openDecision(REQUEST_STATUS.REJECTED)} disabled={decisionSaving}>{SYMBOLS.BLOCK} Reject Request</button>}
        {!isRejected && !isPaymentPending && !isPaid && (
          <button className="pd-accept" onClick={() => openDecision(REQUEST_STATUS.ACCEPTED)} disabled={decisionSaving}>
            {isPendingApproval ? `${SYMBOLS.CHECK} Accept & Send Payment` : "Send Payment Request"}
          </button>
        )}
      </div>
    </div></div>
  );
}

export default PatientRequestPopup;
