import React, { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  getPatients,
  acceptPatientRequestWithPayment,
  rejectPatientRequest,
  assignAgentToPatient,
} from "../../../../services/patientService";
import "./Patients.css";

// ===== BACKGROUND LOCK - INSIDE SAME FILE =====
function useLockBackground(isOpen) {
  useEffect(() => {
    if (!isOpen) return;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const oldOverflow = document.body.style.overflow;
    const oldPadding = document.body.style.paddingRight;
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = scrollbarWidth + "px";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = oldOverflow;
      document.body.style.paddingRight = oldPadding;
      document.documentElement.style.overflow = "";
    };
  }, [isOpen]);
}

const NURSES = [
  { id: "CP-AGT-01", name: "Staff Nurse Rajesh K.", qual: "B.Sc Nursing, BLS/ACLS Certified", skill: "Critical & Post-Operative Care", rating: "4.9 / 5.0", shift: "Morning / 12-Hour Day", exp: "5 Years", phone: "+91 98765 43210" },
  { id: "CP-AGT-02", name: "Sister Sunita Patel", qual: "GNM, Geriatric Care Trained", skill: "Elderly & Chronic Disease Care", rating: "4.8 / 5.0", shift: "24-Hour Residential / Night", exp: "6 Years", phone: "+91 98765 43211" },
  { id: "CP-AGT-03", name: "Staff Nurse Arun Varghese", qual: "B.Sc Nursing, ICU Specialist", skill: "Tracheostomy & Ventilator Care", rating: "5.0 / 5.0", shift: "12-Hour Night Shift", exp: "7 Years", phone: "+91 98765 43212" },
  { id: "CP-AGT-04", name: "Sister Neha Kapoor", qual: "M.Sc Nursing, Pediatric Certified", skill: "Neonatal & Pediatric Home Nursing", rating: "4.9 / 5.0", shift: "Day Shift (8 AM - 4 PM)", exp: "4 Years", phone: "+91 98765 43213" },
  { id: "CP-AGT-05", name: "Nurse Divya Nair", qual: "B.Sc Nursing, Wound Care Certified", skill: "Post-Surgical & Wound Care", rating: "4.8 / 5.0", shift: "Morning / Evening", exp: "5 Years", phone: "+91 98765 43214" },
];

function AssignAgentModal({ patient, mode = "assign", onClose, onConfirm }) {
  useLockBackground(true);
  const [selected, setSelected] = useState(NURSES[0].id);
  const isReassign = mode === "reassign";
  const hasNurse = patient?.nurse && patient.nurse !== "Not yet assigned";
  useEffect(() => {
    if (isReassign && hasNurse) {
      const other = NURSES.find((n) => n.name !== patient.nurse);
      if (other) setSelected(other.id);
    } else setSelected(NURSES[0].id);
  }, [patient, isReassign, hasNurse]);
  if (!patient) return null;
  const chosen = NURSES.find((n) => n.id === selected);
  const isPaid = patient.payment === "Paid" || patient.payment === "Payment Successful";
  return (
    <div className="aam-overlay" onClick={onClose}>
      <div className="aam-modal" onClick={(e) => e.stopPropagation()}>
        <div className="aam-head"><h2>{isReassign ? "Reassign Nurse" : "Nurse Assignment"} — {patient.id}</h2><button className="aam-x" onClick={onClose}>×</button></div>
        <div className="aam-body">
          <div className="aam-info">
            <div><label>PATIENT NAME:</label><strong>{patient.name}</strong></div>
            <div><label>REQUEST ID:</label><strong className="aam-blue">{patient.id}</strong></div>
            <div><label>SERVICE:</label><strong className="aam-blue">{patient.purpose}</strong></div>
            <div><label>PAYMENT STATUS:</label><span className={`aam-pill ${isPaid ? "aam-green" : "aam-orange"}`}>{isPaid ? "PAYMENT SUCCESSFUL" : "PAYMENT PENDING"}</span></div>
            <div><label>PAYMENT AMOUNT:</label><strong className="aam-amount">₹{Number(patient.amount || 0).toLocaleString("en-IN")}</strong></div>
            <div><label>ASSIGNMENT STATUS:</label><span className="aam-pill aam-purple">{hasNurse ? "Assigned - Reassigning" : "Ready for Assignment"}</span></div>
          </div>
          {isPaid ? <div className="aam-verified">✓ &nbsp;Payment of <b>₹{Number(patient.amount || 0).toLocaleString("en-IN")}</b> verified. Ready for nurse assignment.</div> : <div className="aam-verified aam-verified-warn">🕒 &nbsp;Nurse assignment unlocks after payment is verified.</div>}
          <div className="aam-extra"><p><b>Phone:</b> {patient.phone} &nbsp;•&nbsp; <b>Request Date:</b> {patient.date}</p><p><b>Address:</b> {patient.address}</p><p><b>Description:</b> {patient.description}</p><p><b>Treatment:</b> {patient.treatment}</p><p><b>Notes:</b> {patient.notes}</p></div>
          {isReassign && hasNurse && <div className="aam-current">Currently Assigned: <strong>{patient.nurse}</strong> — will be replaced by the nurse you select below.</div>}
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
        <div className="aam-foot"><button className="aam-btn aam-btn-light" onClick={onClose}>Cancel</button><button className="aam-btn aam-btn-gradient" onClick={() => onConfirm(chosen)} disabled={!isPaid}>👤 {isReassign ? "Reassign Nurse" : "Assign Nurse"}</button></div>
      </div>
    </div>
  );
}

const INITIAL = [];

// A request saved by the website's Book Appointment form → this table's row shape
function toRow(p) {
  return {
    id: p.id,
    name: p.patientName,
    phone: p.phone,
    address: p.address,
    purpose: p.purpose || p.serviceRequired,
    description: p.description,
    treatment: p.treatmentTime + (p.preferredDate ? ` (start ${p.preferredDate})` : ""),
    date: p.requestDate,
    status: p.status || "Pending Approval",
    payment: p.paymentStatus || "Not Initiated",
    amount: p.numericAmount || 0,
    paymentDescription: p.paymentDescription || "",
    paymentDueDate: p.paymentDueDate || "",
    paymentNotes: p.paymentNotes || "",
    txn: p.transactionId || "—",
    nurse: p.assignedAgent?.name || "Not yet assigned",
    notes: p.adminNotes || "—",
  };
}

// Newest first. Website requests (they carry createdAt) also pick up decisions
// saved elsewhere, e.g. Accept / Reject from the Overview page.
function mergeRequests(current, saved) {
  const byId = new Map(saved.map((p) => [p.id, p]));
  const known = new Set(current.map((r) => r.id));
  const fresh = saved.filter((p) => !known.has(p.id)).map(toRow);
  const updated = current.map((r) => {
    const p = byId.get(r.id);
    if (!p?.createdAt) return r;
    const row = toRow(p);
    return {
      ...r,
      status: row.status,
      notes: row.notes,
      payment: row.payment,
      amount: row.amount || r.amount,
      paymentDescription: row.paymentDescription || r.paymentDescription,
      paymentDueDate: row.paymentDueDate || r.paymentDueDate,
      paymentNotes: row.paymentNotes || r.paymentNotes,
    };
  });
  return [...fresh, ...updated];
}

export default function Patients() {
  const [patients, setPatients] = useState(INITIAL);

  // Book Appointment requests from the website appear here (also live from other tabs)
  useEffect(() => {
    let alive = true;
    const load = () => getPatients().then((saved) => { if (alive) setPatients((cur) => mergeRequests(cur, saved)); }).catch(() => {});
    load();
    window.addEventListener("carepulse_patients_updated", load);
    return () => { alive = false; window.removeEventListener("carepulse_patients_updated", load); };
  }, []);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [payAmount, setPayAmount] = useState("");
  const [payDue, setPayDue] = useState("");
  const [payDesc, setPayDesc] = useState("");
  const [payNotes, setPayNotes] = useState("");
  const [payError, setPayError] = useState("");
  const [amountError, setAmountError] = useState(false);
  const [dateError, setDateError] = useState(false);
  const [decisionError, setDecisionError] = useState("");
  const [decisionSaving, setDecisionSaving] = useState(false);
  const [adminNote, setAdminNote] = useState("");
  const [assignPatient, setAssignPatient] = useState(null);
  const [assignMode, setAssignMode] = useState("assign");
  const [assignToast, setAssignToast] = useState("");
  useLockBackground(!!selected || !!confirmAction || !!assignPatient);

  const openAssign = (p, mode) => {
    if (p.payment !== "Payment Successful") {
      setAssignToast("Nurse assignment is available after the payment is verified.");
      setTimeout(() => setAssignToast(""), 4000);
      return;
    }
    setAssignPatient(p);
    setAssignMode(mode);
  };
  const handleAssignConfirm = async (nurse) => {
    try {
      const agent = {
        id: nurse.id,
        agentId: nurse.id,
        name: nurse.name,
        qualification: nurse.qual,
        specialization: nurse.skill,
        rating: nurse.rating,
        experience: nurse.exp,
        phone: nurse.phone,
      };
      await assignAgentToPatient(assignPatient.id, agent);
      setPatients((prev) => prev.map((x) => x.id === assignPatient.id ? { ...x, nurse: nurse.name, status: "Nurse Assigned" } : x));
      setAssignToast(`${assignMode === "reassign" ? "Reassigned" : "Assigned"}: ${nurse.name} → ${assignPatient.name} (${assignPatient.id})`);
    } catch (err) {
      setAssignToast(err.message || "Nurse assignment failed.");
    } finally {
      setAssignPatient(null);
      setTimeout(() => setAssignToast(""), 4000);
    }
  };
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patients.filter((p) => {
      if (filter !== "All" && p.status !== filter) return false;
      if (!q) return true;
      return [p.name, p.id, p.phone, p.address, p.purpose].join(" ").toLowerCase().includes(q);
    });
  }, [patients, search, filter]);
  const openView = (p) => {
    setSelected(p); setConfirmAction(null);
    setPayAmount(p.amount ? String(p.amount) : "");
    setPayDue(p.paymentDueDate || "");
    setPayDesc(p.paymentDescription || "");
    setPayNotes(p.paymentNotes || "");
    setPayError(""); setAmountError(false); setDateError(false);
    setDecisionError(""); setDecisionSaving(false); setAdminNote("");
  };
  const openDecision = (action) => {
    setPayError("");
    setDecisionError("");
    if (action === "Accepted") {
      const amount = Number(payAmount);
      if (!payAmount || !Number.isFinite(amount) || amount <= 0) {
        setAmountError(true);
        setPayError("Enter a valid payment amount before accepting the request.");
        return;
      }
      setAmountError(false);
      if (payDue) {
        const due = new Date(`${payDue}T23:59:59`);
        if (Number.isNaN(due.getTime()) || due < new Date()) {
          setDateError(true);
          setPayError("Choose a valid future payment due date, or leave it blank.");
          return;
        }
      }
      setDateError(false);
    }
    setConfirmAction(action);
  };

  const handleConfirmDecision = async () => {
    if (!selected || !confirmAction || decisionSaving) return;
    setDecisionSaving(true);
    setDecisionError("");
    try {
      const updated = confirmAction === "Accepted"
        ? await acceptPatientRequestWithPayment(selected.id, {
          amount: Number(payAmount),
          description: payDesc.trim(),
          notes: payNotes.trim(),
          dueDate: payDue || null,
        }, adminNote.trim())
        : await rejectPatientRequest(selected.id, adminNote.trim());
      const row = toRow(updated);
      setPatients((prev) => prev.map((patient) => patient.id === selected.id ? { ...patient, ...row } : patient));
      setSelected({ ...selected, ...row });
      setConfirmAction(null);
    } catch (err) {
      setDecisionError(err.message || "Could not update this patient request.");
    } finally {
      setDecisionSaving(false);
    }
  };
  const isPaid = selected?.payment === "Payment Successful";
  const isPendingApproval = selected?.status === "Pending Approval" || selected?.status === "New Request";
  const isRejected = selected?.status === "Rejected";
  const isPaymentPending = selected?.payment === "Payment Pending";
  return (
    <div className="pt-page">
      <div className="pt-head"><div><h2>Patient Management &amp; Clinical Workflow</h2><p>Track patient admissions from initial intake through contact, verification, and registered nurse deployment.</p></div><button className="pt-refresh">⟳ Refresh Records</button></div>
      {assignToast && <div className="pt-toast">{assignToast}</div>}
      <div className="pt-filter-card">
        <div className="pt-search"><span>🔍</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by Patient Name, ID (PT-XXXX), Phone, or Purpose..." />{search && <button className="pt-clear" onClick={() => setSearch("")}>✕ Clear</button>}</div>
        <div className="pt-tabs">{["All", "Pending Approval", "Accepted", "Payment Pending", "Payment Successful", "Nurse Assigned", "Rejected"].map((f) => (<button key={f} className={`pt-tab ${filter === f ? "pt-tab-active" : ""}`} onClick={() => setFilter(f)}>{f}</button>))}</div>
      </div>
      <div className="pt-table-card">
        <div className="pt-count">Displaying <strong>{filtered.length}</strong> patient records</div>
        <div className="pt-table-wrap"><table className="dash-table pt-table"><thead><tr><th>PATIENT ID</th><th>PATIENT NAME</th><th>PHONE NUMBER</th><th>ADDRESS</th><th>PURPOSE</th><th>DESCRIPTION</th><th>TREATMENT TIME</th><th>REQUEST DATE</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
        <tbody>{filtered.map((p) => (<tr key={p.id}><td data-label="Patient ID"><span className="pt-id-pill">{p.id}</span></td><td data-label="Patient Name"><strong className="pt-name" onClick={() => openView(p)}>{p.name}</strong></td><td data-label="Phone Number">{p.phone}</td><td data-label="Address"><span className="pt-addr">{p.address}</span></td><td data-label="Purpose"><span className="pt-purpose">{p.purpose}</span></td><td data-label="Description"><span className="pt-desc">{p.description}</span></td><td data-label="Treatment Time">{p.treatment}</td><td data-label="Request Date">{p.date}</td><td data-label="Status"><span className="pt-status">● {p.status}</span></td><td data-label="Actions" className="pt-actions"><button className="pt-view" onClick={() => openView(p)}>👁 View</button><button className="pt-assign" onClick={() => openAssign(p, "assign")}>+ Assign</button><button className="pt-reassign" onClick={() => openAssign(p, "reassign")}>↻ Reassign</button></td></tr>))}</tbody></table></div>
        <div className="pt-scroll-hint">← Scroll left / right to see all columns →</div>
      </div>
      {selected && !confirmAction && createPortal(<div className="pd-overlay" onClick={(e) => { if (e.target.className === "pd-overlay") setSelected(null); }}><div className="pd-popup" onClick={(e) => e.stopPropagation()}>
        <div className="pd-head"><h3>Patient Record: {selected.id} – {selected.name}</h3><button className="pd-x" onClick={() => setSelected(null)}>✕</button></div>
        <div className="pd-pills"><span className="pd-pill">1. Patient Info</span><span className="pd-pill pd-pill-active">4. Payment Details / Send Payment</span></div>
        <div className="pd-body">
          <div className="pd-section"><h4 className="pd-sec-title">👤 &nbsp;1. PATIENT INFORMATION</h4>
            <div className="pd-grid-2"><div className="pd-field"><label>👤 PATIENT FULL NAME</label><strong>{selected.name}</strong></div><div className="pd-field"><label>📞 PHONE CONTACT</label><strong className="pd-blue">{selected.phone}</strong></div></div>
            <div className="pd-field"><label>📍 RESIDENCE ADDRESS</label><p>{selected.address}</p></div>
            <div className="pd-grid-2"><div className="pd-field"><label>🩺 CARE PURPOSE / SERVICE</label><strong className="pd-blue">{selected.purpose}</strong></div><div className="pd-field"><label>🕒 TREATMENT TIME / SHIFT</label><strong>{selected.treatment}</strong></div></div>
            <div className="pd-grid-2"><div className="pd-field"><label>📅 REQUEST SUBMISSION DATE</label><strong>{selected.date}</strong></div><div className="pd-field"><label>🛡 ASSIGNED CLINICAL NURSE</label><strong>{selected.nurse}</strong></div></div>
            <div className="pd-field"><label>📄 CLINICAL DESCRIPTION &amp; MEDICAL DETAILS</label><p>{selected.description}</p></div>
          </div>
          <div className="pd-section pd-pay-outer"><div className="pd-pay-inner">
            <div className="pd-pay-head"><h4 className="pd-sec-title">🧾 &nbsp;Payment Details</h4><span className={`pd-pay-badge ${isPaid ? "pd-pay-badge-paid" : ""}`}>{isPaid ? "PAID" : isPaymentPending ? "PAYMENT PENDING" : "NOT INITIATED"}</span></div>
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
          {isPendingApproval && <button className="pd-reject" onClick={() => openDecision("Rejected")} disabled={decisionSaving}>⊘ Reject Request</button>}
          {!isRejected && !isPaymentPending && !isPaid && (
            <button className="pd-accept" onClick={() => openDecision("Accepted")} disabled={decisionSaving}>
              {isPendingApproval ? "✓ Accept & Send Payment" : "Send Payment Request"}
            </button>
          )}
        </div>
      </div></div>, document.body)}
      {selected && confirmAction && createPortal(<div className="pd-confirm-overlay" onClick={() => { if (!decisionSaving) setConfirmAction(null); }}><div className="pd-confirm" onClick={(e) => e.stopPropagation()}><h4>{confirmAction === "Accepted" ? (isPendingApproval ? "Accept and send payment request?" : "Send payment request?") : "Reject Request?"}</h4><p>{confirmAction === "Accepted" ? <>Send a payment request for <b>₹{Number(payAmount).toLocaleString("en-IN")}</b> to <b>{selected.name}</b> and update the booking status?</> : <>Are you sure you want to <b>reject {selected.name}</b>? The patient will see this decision in booking history.</>}</p>{decisionError && <div className="pd-error" role="alert">{decisionError}</div>}<div className="pd-confirm-btns"><button className="pd-cancel" onClick={() => setConfirmAction(null)} disabled={decisionSaving}>Cancel</button><button className={confirmAction === "Accepted" ? "pd-accept" : "pd-reject"} onClick={handleConfirmDecision} disabled={decisionSaving}>{decisionSaving ? "Saving..." : confirmAction === "Accepted" ? (isPendingApproval ? "✓ Accept & Send" : "Send Payment Request") : "✕ Yes, Reject"}</button></div></div></div>, document.body)}
      {assignPatient && <AssignAgentModal patient={assignPatient} mode={assignMode} onClose={() => setAssignPatient(null)} onConfirm={handleAssignConfirm} />}
    </div>
  );
}
