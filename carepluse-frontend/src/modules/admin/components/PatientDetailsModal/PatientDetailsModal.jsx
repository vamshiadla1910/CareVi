import React, { useState } from "react";
import { createPortal } from "react-dom";
import { acceptPatientRequest, rejectPatientRequest } from "../../../../services/patientService";
import "./PatientDetailsModal.css";

/*
 * Works with both record shapes: requests saved by the website's Book Appointment
 * form (patientName, treatmentTime, requestDate…) and the short table rows
 * (name, treatment, date…).
 */
function normalize(p) {
  return {
    ...p,
    name: p.name || p.patientName || p.fullName || "—",
    treatment: p.treatment || p.treatmentTime || "—",
    date: p.date || p.requestDate || "—",
    nurse: p.nurse || p.assignedAgent?.name || "Not yet assigned",
    payment: p.payment || p.paymentStatus || "Not Initiated",
    status: p.status || p.requestStatus || "Pending Approval",
    notes: p.notes || p.adminNotes || (p.rejectionReason ? `Rejected: ${p.rejectionReason}` : ""),
  };
}

export default function PatientDetailsModal({ patient: rawPatient, onClose, onAccept, onReject, onPatientUpdated }) {
  const [amount, setAmount] = useState("2500");
  const [method, setMethod] = useState("UPI");
  const [paid, setPaid] = useState(false);
  const [decision, setDecision] = useState(null); // "accept" | "reject" while asking to confirm
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [doneMsg, setDoneMsg] = useState("");

  if (!rawPatient) return null;
  const patient = normalize(rawPatient);
  const isAccepted = patient.status === "Accepted";
  const isRejected = patient.status === "Rejected";

  const ask = (kind) => { setDecision(kind); setReason(""); setActionError(""); setDoneMsg(""); };

  // Saves the decision, so the Overview, Patient Details page and patient's request all show it
  const confirmDecision = async () => {
    setBusy(true);
    setActionError("");
    try {
      const updated = decision === "accept"
        ? await acceptPatientRequest(patient.id)
        : await rejectPatientRequest(patient.id, reason.trim());
      if (decision === "accept") onAccept?.(updated); else onReject?.(updated);
      onPatientUpdated?.(updated);
      setDoneMsg(decision === "accept" ? "✓ Request accepted." : "Request rejected.");
      setDecision(null);
    } catch (err) {
      setActionError(err.message || "Could not update this request. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleSendPayment = () => {
    setPaid(true);
  };

  return createPortal(
    <div className="pd-overlay" onClick={(e) => { if (e.target.className === "pd-overlay") onClose(); }}>
      <div className="pd-popup" onClick={(e) => e.stopPropagation()}>

        {/* HEADER - SAME AS SCREENSHOT */}
        <div className="pd-head">
          <h3>Patient Record: {patient.id} – {patient.name}</h3>
          <button className="pd-x" onClick={onClose}>✕</button>
        </div>

        {/* TOP PILLS - ONLY 1st + 4th */}
        <div className="pd-pills">
          <span className={`pdm-status pdm-status--${isAccepted ? "ok" : isRejected ? "no" : "wait"}`}>● {patient.status}</span>
          <span className="pd-pill pd-pill-active">1. Patient Info</span>
          <span className="pd-pill pd-pill-active">4. Payment Details / Send Payment</span>
        </div>

        {/* SCROLL AREA - 1st THEN 4th IN ONE COLUMN */}
        <div className="pd-body">

          {/* ========== 1. PATIENT INFORMATION ========== */}
          <div className="pd-section">
            <h4 className="pd-sec-title"><span className="pd-sec-icon">👤</span> 1. PATIENT INFORMATION</h4>

            <div className="pd-grid-2">
              <div className="pd-field">
                <label>👤 PATIENT FULL NAME</label>
                <strong>{patient.name}</strong>
              </div>
              <div className="pd-field">
                <label>📞 PHONE CONTACT</label>
                <strong className="pd-blue">{patient.phone}</strong>
              </div>
            </div>

            <div className="pd-field pd-field-full">
              <label>📍 RESIDENCE ADDRESS</label>
              <p>{patient.address}</p>
            </div>

            <div className="pd-grid-2">
              <div className="pd-field">
                <label>🩺 CARE PURPOSE / SERVICE</label>
                <strong className="pd-blue">{patient.purpose}</strong>
              </div>
              <div className="pd-field">
                <label>🕒 TREATMENT TIME / SHIFT</label>
                <strong>{patient.treatment}</strong>
              </div>
            </div>

            <div className="pd-grid-2">
              <div className="pd-field">
                <label>📅 REQUEST SUBMISSION DATE</label>
                <strong>{patient.date}</strong>
              </div>
              <div className="pd-field">
                <label>🛡️ ASSIGNED CLINICAL NURSE</label>
                <strong>{patient.nurse || "Not yet assigned"}</strong>
              </div>
            </div>

            <div className="pd-field pd-field-full">
              <label>📄 CLINICAL DESCRIPTION &amp; MEDICAL DETAILS</label>
              <p>{patient.description}</p>
            </div>

            <div className="pd-field pd-field-full">
              <label>📝 ADMIN NOTES</label>
              <p>{patient.notes || "—"}</p>
            </div>
          </div>

          {/* ========== 4. PAYMENT DETAILS ========== */}
          <div className="pd-section">
            <h4 className="pd-sec-title"><span className="pd-sec-icon">💳</span> 4. PAYMENT DETAILS / SEND PAYMENT</h4>

            <div className="pd-grid-2">
              <div className="pd-field">
                <label>PAYMENT STATUS</label>
                <strong className={paid || patient.payment === "Paid" ? "pd-green" : ""}>
                  {paid ? "Paid" : patient.payment}
                </strong>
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
                onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
              />
            </div>

            <div className="pd-field pd-field-full">
              <label>PAYMENT METHOD</label>
              <select className="pd-input" value={method} onChange={(e) => setMethod(e.target.value)}>
                <option>UPI</option>
                <option>Cash</option>
                <option>Card</option>
                <option>Bank Transfer</option>
              </select>
            </div>

            <div className="pd-field pd-field-full">
              <label>PURPOSE</label>
              <p>{patient.purpose} — {patient.treatment}</p>
            </div>

            {paid && (
              <div className="pd-success">✓ Payment of ₹{amount} via {method} sent / marked as Paid.</div>
            )}

            <button type="button" className="pd-send-btn" onClick={handleSendPayment}>
              💳 Send Payment / Mark as Paid
            </button>

            <div className="pd-field pd-field-full">
              <label>PAYMENT HISTORY</label>
              <p>1. Advance — ₹1,000 — Paid<br />2. Visit Charge — ₹{amount} — {paid ? "Paid" : patient.payment}</p>
            </div>
          </div>

        </div>

        {/* FOOTER - SAME AS SCREENSHOT */}
        {(decision || actionError || doneMsg) && (
          <div className={`pdm-confirm${decision === "reject" ? " pdm-confirm--reject" : ""}`} role="status">
            {decision ? (
              <>
                <p className="pdm-confirm-text">
                  {decision === "accept"
                    ? <>Accept the request from <b>{patient.name}</b>?</>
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
                    {busy ? "Saving…" : decision === "accept" ? "✓ Yes, Accept" : "⊘ Yes, Reject"}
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
          <button className="pd-reject" onClick={() => ask("reject")} disabled={busy || isRejected}>
            {isRejected ? "⊘ Rejected" : "⊘ Reject Request"}
          </button>
          <button className="pd-accept" onClick={() => ask("accept")} disabled={busy || isAccepted}>
            {isAccepted ? "✓ Accepted" : "✓ Accept Request"}
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
}