import React, { useState } from "react";
import { createPortal } from "react-dom";
import "./PatientDetailsModal.css";

export default function PatientDetailsModal({ patient, onClose, onAccept, onReject }) {
  const [amount, setAmount] = useState("2500");
  const [method, setMethod] = useState("UPI");
  const [paid, setPaid] = useState(false);

  if (!patient) return null;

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
              <p>{patient.notes || "Quick Action: Accepted by Administrator."}</p>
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
        <div className="pd-foot">
          <button className="pd-close" onClick={onClose}>Close</button>
          <button className="pd-reject" onClick={() => onReject(patient)}>⊘ Reject Request</button>
          <button className="pd-accept" onClick={() => onAccept(patient)}>✓ Accept Request</button>
        </div>

      </div>
    </div>,
    document.body
  );
}