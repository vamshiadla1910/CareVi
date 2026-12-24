import React, { useState, useEffect } from "react";
import "./AssignAgentModal.css";
import { CARE_NURSES as NURSES } from '../../data/adminDemoData';
import { LEGACY_REQUEST_STATUS } from '../../../../app/config/statuses';
import { SYMBOLS } from '../../../../app/config/symbols';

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
  const isPaid = patient.payment === LEGACY_REQUEST_STATUS.PAID;

  return (
    <div className="aam-overlay" onClick={onClose}>
      <div className="aam-modal" onClick={(e) => e.stopPropagation()}>
        <div className="aam-head">
          <h2>{isReassign ? "Reassign Nurse" : "Nurse Assignment"} — {patient.id}</h2>
          <button className="aam-x" onClick={onClose}>{SYMBOLS.MULTIPLY}</button>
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
            <div className="aam-verified">{SYMBOLS.CHECK} &nbsp;Payment of <b>₹{Number(patient.amount || 0).toLocaleString("en-IN")}</b> verified (Txn: {patient.txn}). Ready for nurse assignment.</div>
          ) : (
            <div className="aam-verified aam-verified-warn">{SYMBOLS.CLOCK} &nbsp;Payment not yet completed. You can still assign a nurse.</div>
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
                  <p><span>{SYMBOLS.GRADUATION} {n.qual}</span><span>{SYMBOLS.SHIELD} {n.skill}</span><b>{SYMBOLS.STAR_EMOJI} {n.rating}</b></p>
                  <p className="aam-meta">{SYMBOLS.CLOCK} Shift: {n.shift} • Experience: {n.exp} • Phone: {n.phone}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="aam-foot">
          <button className="aam-btn aam-btn-light" onClick={onClose}>Cancel</button>
          <button className="aam-btn aam-btn-gradient" onClick={() => onConfirm(chosen)}>
            {SYMBOLS.USER} {isReassign ? "Reassign Nurse" : "Assign Nurse"}
          </button>
        </div>
      </div>
    </div>
  );
}