import React, { useState, useEffect } from "react";
import "./AssignAgentModal.css";

const NURSES = [
  { id: "CP-AGT-01", name: "Staff Nurse Rajesh K.", qual: "B.Sc Nursing, BLS/ACLS Certified", skill: "Critical & Post-Operative Care", rating: "4.9 / 5.0", shift: "Morning / 12-Hour Day", exp: "5 Years", phone: "+91 98765 43210" },
  { id: "CP-AGT-02", name: "Sister Sunita Patel", qual: "GNM, Geriatric Care Trained", skill: "Elderly & Chronic Disease Care", rating: "4.8 / 5.0", shift: "24-Hour Residential / Night", exp: "6 Years", phone: "+91 98765 43211" },
  { id: "CP-AGT-03", name: "Staff Nurse Arun Varghese", qual: "B.Sc Nursing, ICU Specialist", skill: "Tracheostomy & Ventilator Care", rating: "5.0 / 5.0", shift: "12-Hour Night Shift", exp: "7 Years", phone: "+91 98765 43212" },
  { id: "CP-AGT-04", name: "Sister Neha Kapoor", qual: "M.Sc Nursing, Pediatric Certified", skill: "Neonatal & Pediatric Home Nursing", rating: "4.9 / 5.0", shift: "Day Shift (8 AM - 4 PM)", exp: "4 Years", phone: "+91 98765 43213" },
  { id: "CP-AGT-05", name: "Nurse Divya Nair", qual: "B.Sc Nursing, Wound Care Certified", skill: "Post-Surgical & Wound Care", rating: "4.8 / 5.0", shift: "Morning / Evening", exp: "5 Years", phone: "+91 98765 43214" },
];

export default function AssignAgentModal({ patient, mode = "assign", onClose, onConfirm }) {
  const [selected, setSelected] = useState(NURSES[0].id);
  const isReassign = mode === "reassign";
  const hasNurse = patient?.nurse && patient.nurse !== "Not yet assigned";

  useEffect(() => {
    if (isReassign && hasNurse) {
      const other = NURSES.find((n) => n.name !== patient.nurse);
      if (other) setSelected(other.id);
    } else {
      setSelected(NURSES[0].id);
    }
  }, [patient, isReassign, hasNurse]);

  if (!patient) return null;
  const chosen = NURSES.find((n) => n.id === selected);
  const isPaid = patient.payment === "Paid";

  return (
    <div className="aam-overlay" onClick={onClose}>
      <div className="aam-modal" onClick={(e) => e.stopPropagation()}>
        <div className="aam-head">
          <h2>{isReassign ? "Reassign Nurse" : "Nurse Assignment"} — {patient.id}</h2>
          <button className="aam-x" onClick={onClose}>×</button>
        </div>

        <div className="aam-body">
          <div className="aam-info">
            <div><label>PATIENT NAME:</label><strong>{patient.name}</strong></div>
            <div><label>REQUEST ID:</label><strong className="aam-blue">{patient.id}</strong></div>
            <div><label>SERVICE:</label><strong className="aam-blue">{patient.purpose}</strong></div>
            <div><label>PAYMENT STATUS:</label><span className={`aam-pill ${isPaid ? "aam-green" : "aam-orange"}`}>{isPaid ? "PAYMENT SUCCESSFUL" : "PAYMENT PENDING"}</span></div>
            <div><label>PAYMENT AMOUNT:</label><strong className="aam-amount">₹{Number(patient.amount || 0).toLocaleString("en-IN")}</strong></div>
            <div><label>ASSIGNMENT STATUS:</label><span className="aam-pill aam-purple">{hasNurse ? "Assigned - Reassigning" : "Ready for Assignment"}</span></div>
          </div>

          {isPaid ? (
            <div className="aam-verified">✓ &nbsp;Payment of <b>₹{Number(patient.amount || 0).toLocaleString("en-IN")}</b> verified (Txn: {patient.txn}). Ready for nurse assignment.</div>
          ) : (
            <div className="aam-verified aam-verified-warn">🕒 &nbsp;Payment not yet completed. You can still assign a nurse.</div>
          )}

          <div className="aam-extra">
            <p><b>Phone:</b> {patient.phone} &nbsp;•&nbsp; <b>Request Date:</b> {patient.date}</p>
            <p><b>Address:</b> {patient.address}</p>
            <p><b>Description:</b> {patient.description}</p>
            <p><b>Treatment:</b> {patient.treatment}</p>
            <p><b>Notes:</b> {patient.notes}</p>
          </div>

          {isReassign && hasNurse && (
            <div className="aam-current">Currently Assigned: <strong>{patient.nurse}</strong> — will be replaced by the nurse you select below.</div>
          )}

          <h3 className="aam-sub">Select Certified Healthcare Nurse</h3>

          <div className="aam-list">
            {NURSES.map((n) => (
              <label key={n.id} className={`aam-nurse ${selected === n.id ? "aam-nurse-active" : ""}`}>
                <input type="radio" name="nurse-select" checked={selected === n.id} onChange={() => setSelected(n.id)} />
                <div className="aam-nurse-main">
                  <div className="aam-nurse-top"><strong>{n.name}</strong><span className="aam-code">{n.id}</span></div>
                  <p><span>🎓 {n.qual}</span><span>🛡 {n.skill}</span><b>⭐ {n.rating}</b></p>
                  <p className="aam-meta">🕒 Shift: {n.shift} • Experience: {n.exp} • Phone: {n.phone}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="aam-foot">
          <button className="aam-btn aam-btn-light" onClick={onClose}>Cancel</button>
          <button className="aam-btn aam-btn-gradient" onClick={() => onConfirm(chosen)}>
            👤 {isReassign ? "Reassign Nurse" : "Assign Nurse"}
          </button>
        </div>
      </div>
    </div>
  );
}