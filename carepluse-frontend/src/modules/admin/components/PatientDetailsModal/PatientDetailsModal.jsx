import React, { useState } from "react";
import { createPortal } from "react-dom";
import { acceptPatientRequestWithPayment, rejectPatientRequest } from "../../../../services/patientService";
import "./PatientDetailsModal.css";
import { normalizePatient as normalize } from '../../data/adminHelpers';
import { ADMIN_MESSAGES } from '../../data/adminData';
import { REQUEST_STATUS, LEGACY_REQUEST_STATUS, PAYMENT_STATUS } from '../../../../app/config/statuses';
import { SYMBOLS } from '../../../../app/config/symbols';

export default function PatientDetailsModal({ patient: rawPatient, onClose, onAccept, onReject, onPatientUpdated }) {
  const [amount, setAmount] = useState(() => rawPatient?.numericAmount ? String(rawPatient.numericAmount) : "");
  const [dueDate, setDueDate] = useState(rawPatient?.paymentDueDate || "");
  const [description, setDescription] = useState(rawPatient?.paymentDescription || "");
  const [paymentNotes, setPaymentNotes] = useState(rawPatient?.paymentNotes || "");
  const [decision, setDecision] = useState(null); // "accept" | "reject" while asking to confirm
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [doneMsg, setDoneMsg] = useState("");

  if (!rawPatient) return null;
  const patient = normalize(rawPatient);
  const isPendingApproval = patient.status === REQUEST_STATUS.PENDING_APPROVAL || patient.status === LEGACY_REQUEST_STATUS.NEW_REQUEST;
  const isAccepted = !isPendingApproval && patient.status !== REQUEST_STATUS.REJECTED;
  const isRejected = patient.status === REQUEST_STATUS.REJECTED;
  const isPaymentPending = patient.payment === PAYMENT_STATUS.PENDING;
  const isPaid = patient.payment === PAYMENT_STATUS.SUCCESSFUL;

  const ask = (kind) => {
    setActionError("");
    setDoneMsg("");
    if (kind === "accept" && (!Number(amount) || !Number.isFinite(Number(amount)) || Number(amount) <= 0)) {
      setActionError(ADMIN_MESSAGES.PAYMENT_AMOUNT_INVALID);
      return;
    }
    setDecision(kind);
    setReason("");
  };

  // Saves the decision, so the Overview, Patient Details page and patient's request all show it
  const confirmDecision = async () => {
    setBusy(true);
    setActionError("");
    try {
      const updated = decision === "accept"
        ? await acceptPatientRequestWithPayment(patient.id, {
          amount: Number(amount),
          description: description.trim(),
          notes: paymentNotes.trim(),
          dueDate: dueDate || null,
        })
        : await rejectPatientRequest(patient.id, reason.trim());
      if (decision === "accept") onAccept?.(updated); else onReject?.(updated);
      onPatientUpdated?.(updated);
      setDoneMsg(decision === "accept" ? `${SYMBOLS.CHECK} Request accepted and payment request sent.` : "Request rejected.");
      setDecision(null);
    } catch (err) {
      setActionError(err.message || "Could not update this request. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div className="pd-overlay" onClick={(e) => { if (e.target.className === "pd-overlay") onClose(); }}>
      <div className="pd-popup" onClick={(e) => e.stopPropagation()}>

        {/* HEADER - SAME AS SCREENSHOT */}
        <div className="pd-head">
          <h3>Patient Record: {patient.id} – {patient.name}</h3>
          <button className="pd-x" onClick={onClose}>{SYMBOLS.CLOSE}</button>
        </div>

        {/* TOP PILLS - ONLY 1st + 4th */}
        <div className="pd-pills">
          <span className={`pdm-status pdm-status--${isAccepted ? "ok" : isRejected ? "no" : "wait"}`}>{SYMBOLS.DOT} {patient.status}</span>
          <span className="pd-pill pd-pill-active">1. Patient Info</span>
          <span className="pd-pill pd-pill-active">4. Payment Details / Send Payment</span>
        </div>

        {/* SCROLL AREA - 1st THEN 4th IN ONE COLUMN */}
        <div className="pd-body">

          {/* ========== 1. PATIENT INFORMATION ========== */}
          <div className="pd-section">
            <h4 className="pd-sec-title"><span className="pd-sec-icon">{SYMBOLS.USER}</span> 1. PATIENT INFORMATION</h4>

            <div className="pd-grid-2">
              <div className="pd-field">
                <label>{SYMBOLS.USER} PATIENT FULL NAME</label>
                <strong>{patient.name}</strong>
              </div>
              <div className="pd-field">
                <label>{SYMBOLS.PHONE} PHONE CONTACT</label>
                <strong className="pd-blue">{patient.phone}</strong>
              </div>
            </div>

            <div className="pd-field pd-field-full">
              <label>{SYMBOLS.LOCATION} RESIDENCE ADDRESS</label>
              <p>{patient.address}</p>
            </div>

            <div className="pd-grid-2">
              <div className="pd-field">
                <label>{SYMBOLS.STETHOSCOPE} CARE PURPOSE / SERVICE</label>
                <strong className="pd-blue">{patient.purpose}</strong>
              </div>
              <div className="pd-field">
                <label>{SYMBOLS.CLOCK} TREATMENT TIME / SHIFT</label>
                <strong>{patient.treatment}</strong>
              </div>
            </div>

            <div className="pd-grid-2">
              <div className="pd-field">
                <label>{SYMBOLS.CALENDAR} REQUEST SUBMISSION DATE</label>
                <strong>{patient.date}</strong>
              </div>
              <div className="pd-field">
                <label>{SYMBOLS.SHIELD_EMOJI} ASSIGNED CLINICAL NURSE</label>
                <strong>{patient.nurse || "Not yet assigned"}</strong>
              </div>
            </div>

            <div className="pd-field pd-field-full">
              <label>{SYMBOLS.DOCUMENT} CLINICAL DESCRIPTION &amp; MEDICAL DETAILS</label>
              <p>{patient.description}</p>
            </div>

            <div className="pd-field pd-field-full">
              <label>{SYMBOLS.NOTE} ADMIN NOTES</label>
              <p>{patient.notes || "—"}</p>
            </div>
          </div>

          {/* ========== 4. PAYMENT DETAILS ========== */}
          <div className="pd-section">
            <h4 className="pd-sec-title"><span className="pd-sec-icon">{SYMBOLS.CARD}</span> 4. PAYMENT DETAILS / SEND PAYMENT</h4>

            <div className="pd-grid-2">
              <div className="pd-field">
                <label>PAYMENT STATUS</label>
                <strong className={isPaid ? "pd-green" : ""}>{patient.payment}</strong>
              </div>
              <div className="pd-field">
                <label>PATIENT</label>
                <strong>{patient.name} — {patient.id}</strong>
              </div>
            </div>

            <div className="pd-field pd-field-full">
              <label>AMOUNT (₹)</label>
              <input
                className="pd-input"
                value={amount}
                type="number"
                min="1"
                disabled={isRejected || isPaymentPending || isPaid}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="pd-field pd-field-full">
              <label>PAYMENT DUE DATE (OPTIONAL)</label>
              <input className="pd-input" type="date" value={dueDate} disabled={isRejected || isPaymentPending || isPaid} onChange={(e) => setDueDate(e.target.value)} />
            </div>

            <div className="pd-field pd-field-full">
              <label>PAYMENT DESCRIPTION</label>
              <input className="pd-input" value={description} disabled={isRejected || isPaymentPending || isPaid} placeholder="Nursing service advance payment" onChange={(e) => setDescription(e.target.value)} />
            </div>

            <div className="pd-field pd-field-full">
              <label>PAYMENT NOTES (OPTIONAL)</label>
              <textarea className="pd-input" rows={2} value={paymentNotes} disabled={isRejected || isPaymentPending || isPaid} onChange={(e) => setPaymentNotes(e.target.value)} />
            </div>
            {isPaymentPending && <div className="pd-success">Payment request sent. The patient can now view the amount in booking history.</div>}
            {isRejected && <div className="pd-error">This request was rejected. No payment request will be sent.</div>}
          </div>

        </div>

        {/* FOOTER - SAME AS SCREENSHOT */}
        {(decision || actionError || doneMsg) && (
          <div className={`pdm-confirm${decision === "reject" ? " pdm-confirm--reject" : ""}`} role="status">
            {decision ? (
              <>
                <p className="pdm-confirm-text">
                  {decision === "accept"
                    ? <>Accept <b>{patient.name}</b> and send a payment request for <b>₹{Number(amount).toLocaleString("en-IN")}</b>?</>
                    : <>Reject the request from <b>{patient.name}</b>?</>}
                </p>
                {decision === "reject" && (
                  <textarea
                    className="pdm-reason"
                    rows={2}
                    placeholder="Reason (optional) — e.g. No nurse available in this area"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    aria-label="Reason for rejecting"
                  />
                )}
                <div className="pdm-confirm-btns">
                  <button type="button" className="pd-close" onClick={() => setDecision(null)} disabled={busy}>Cancel</button>
                  <button type="button" className={decision === "accept" ? "pd-accept" : "pd-reject"} onClick={confirmDecision} disabled={busy}>
                    {busy ? "Saving..." : decision === "accept" ? `${SYMBOLS.CHECK} Accept & Send Payment` : `${SYMBOLS.BLOCK} Yes, Reject`}
                  </button>
                </div>
              </>
            ) : (
              <p className={actionError ? "pdm-error" : "pdm-done"}>{actionError || doneMsg}</p>
            )}
          </div>
        )}

        <div className="pd-foot">
          <button className="pd-close" onClick={onClose}>Close</button>
          <button className="pd-reject" onClick={() => ask("reject")} disabled={busy || isRejected || isAccepted}>
            {isRejected ? `${SYMBOLS.BLOCK} Rejected` : `${SYMBOLS.BLOCK} Reject Request`}
          </button>
          <button className="pd-accept" onClick={() => ask("accept")} disabled={busy || isRejected || isPaymentPending || isPaid}>
            {isPendingApproval ? `${SYMBOLS.CHECK} Accept & Send Payment` : isPaymentPending ? "Payment Requested" : isPaid ? "Payment Confirmed" : "Send Payment Request"}
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
}