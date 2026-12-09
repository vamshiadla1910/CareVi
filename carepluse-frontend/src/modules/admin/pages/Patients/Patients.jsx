import React, { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { getPatients, acceptPatientRequest, rejectPatientRequest } from "../../../../services/patientService";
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
  const isPaid = patient.payment === "Paid";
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
          {isPaid ? <div className="aam-verified">✓ &nbsp;Payment of <b>₹{Number(patient.amount || 0).toLocaleString("en-IN")}</b> verified (Txn: {patient.txn}). Ready for nurse assignment.</div> : <div className="aam-verified aam-verified-warn">🕒 &nbsp;Payment not yet completed. You can still assign a nurse.</div>}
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
        <div className="aam-foot"><button className="aam-btn aam-btn-light" onClick={onClose}>Cancel</button><button className="aam-btn aam-btn-gradient" onClick={() => onConfirm(chosen)}>👤 {isReassign ? "Reassign Nurse" : "Assign Nurse"}</button></div>
      </div>
    </div>
  );
}

const INITIAL = [
  { id: "PT-1001", name: "Rameshwar Dayal", phone: "+91 98230 11223", address: "B-402, Sunshine Heights, Powai, Mumbai - 400076", purpose: "Post-Surgical Care", description: "Underwent total knee replacement 3 days ago. Needs daily sterile dressing, drain check.", treatment: "Morning 09:00 AM (Daily 2 Hours)", date: "2026-11-18 10:30 AM", status: "Accepted", payment: "Not Initiated", amount: 18000, txn: "TXN-98234408", nurse: "Not yet assigned", notes: "Quick Action: Accepted by Administrator." },
  { id: "PT-1002", name: "Kamla Devi Singhania", phone: "+91 97110 44556", address: "Flat 12, Green Park Avenue, Hyderabad - 500034", purpose: "Elderly Care", description: "82-year-old patient with mild dementia and mobility issues. Needs gentle care.", treatment: "12-Hour Day Shift (8:00 AM - 8:00 PM)", date: "2026-11-17 02:15 PM", status: "Accepted", payment: "Paid", amount: 22000, txn: "TXN-98234409", nurse: "Sister Sunita Patel", notes: "Family prefers Telugu speaking nurse." },
  { id: "PT-1003", name: "Vikramaditya Bose", phone: "+91 98301 99887", address: "Sector 45, Near Golf Course, Kolkata - 700091", purpose: "ICU at Home", description: "Post-stroke patient with tracheostomy tube. Needs 24x7 monitoring.", treatment: "24-Hour Continuous Nursing Care", date: "2026-11-16 09:00 AM", status: "Accepted", payment: "Paid", amount: 28000, txn: "TXN-98234410", nurse: "Not yet assigned", notes: "Doctor visit every 2 days." },
  { id: "PT-1004", name: "Meenakshi Sundaram", phone: "+91 94440 33221", address: "24/B, Gandhi Nagar, Adyar, Chennai - 600040", purpose: "Infusion / IV Therapy", description: "Prescribed 7-day course of IV antibiotics for severe infection.", treatment: "Evening 06:00 PM (Daily 1 Hour)", date: "2026-11-15 11:20 AM", status: "Nurse Assigned", payment: "Paid", amount: 12000, txn: "TXN-98234411", nurse: "Sister Neha Kapoor", notes: "Gentle handling required." },
];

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
    return { ...r, status: row.status, notes: row.notes, payment: r.payment === "Paid" ? r.payment : row.payment };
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
  const [paySent, setPaySent] = useState(false);
  const [paySending, setPaySending] = useState(false);
  const [adminNote, setAdminNote] = useState("");
  const [assignPatient, setAssignPatient] = useState(null);
  const [assignMode, setAssignMode] = useState("assign");
  const [assignToast, setAssignToast] = useState("");
  useLockBackground(!!selected || !!confirmAction || !!assignPatient);

  const openAssign = (p, mode) => { setAssignPatient(p); setAssignMode(mode); };
  const handleAssignConfirm = (nurse) => {
    setPatients((prev) => prev.map((x) => x.id === assignPatient.id ? { ...x, nurse: nurse.name, status: "Nurse Assigned" } : x));
    setAssignToast(`${assignMode === "reassign" ? "Reassigned" : "Assigned"}: ${nurse.name} → ${assignPatient.name} (${assignPatient.id})`);
    setAssignPatient(null);
    setTimeout(() => setAssignToast(""), 4000);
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
    setPayAmount(""); setPayDue(""); setPayDesc(""); setPayNotes("");
    setPayError(""); setAmountError(false); setDateError(false);
    setPaySent(false); setPaySending(false); setAdminNote("");
  };
  const handleSendPayment = () => {
    const amount = Number(payAmount);
    let hasError = false;
    if (!payAmount || isNaN(amount) || amount <= 0) { setAmountError(true); hasError = true; } else setAmountError(false);
    if (!payDue) { setDateError(true); hasError = true; } else setDateError(false);
    if (hasError) { setPayError("⚠ Please enter Payment Amount (₹) and Payment Due Date — both are required."); setPaySent(false); return; }
    setPayError(""); setPaySending(true);
    setTimeout(() => {
      setPaySending(false); setPaySent(true);
      setPatients((prev) => prev.map((x) => (x.id === selected.id ? { ...x, payment: "Paid" } : x)));
      setSelected((prev) => (prev ? { ...prev, payment: "Paid" } : prev));
    }, 800);
  };
  const isPaid = paySent || selected?.payment === "Paid";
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
            <div className="pd-pay-head"><h4 className="pd-sec-title">🧾 &nbsp;Payment Details / Send Payment</h4><span className={`pd-pay-badge ${isPaid ? "pd-pay-badge-paid" : ""}`}>{isPaid ? "PAID" : "NOT INITIATED"}</span></div>
            <div className="pd-warn">🕒 &nbsp;<b>Action Required:</b>&nbsp; Accept this patient request before sending a payment request.</div>
            <div className="pd-grid-2"><div className="pd-pay-field"><label>Payment Amount (₹) <span className="pd-star">*</span></label><div className={`pd-rupee ${amountError ? "pd-input-error" : ""}`}><span>₹</span><input placeholder="5000" value={payAmount} onChange={(e) => { setPayAmount(e.target.value.replace(/[^0-9]/g, "")); setAmountError(false); setPayError(""); setPaySent(false); }} /></div></div>
            <div className="pd-pay-field"><label>Payment Due Date <span className="pd-star">*</span></label><input type="date" className={dateError ? "pd-input-error" : ""} value={payDue} onChange={(e) => { setPayDue(e.target.value); setDateError(false); setPayError(""); setPaySent(false); }} /></div></div>
            <div className="pd-pay-field"><label>Payment Description (Optional)</label><input placeholder="e.g. Nursing Service Advance Payment" value={payDesc} onChange={(e) => setPayDesc(e.target.value)} /></div>
            <div className="pd-pay-field"><label>Payment Notes (Optional)</label><textarea rows="3" placeholder="Optional notes or instructions for the patient..." value={payNotes} onChange={(e) => setPayNotes(e.target.value)} /></div>
            {payError && <div className="pd-error">{payError}</div>}{paySent && <div className="pd-success">✓ Payment of ₹{payAmount} due on {payDue} sent successfully.</div>}
            <div className="pd-send-row"><button className="pd-send-btn" onClick={handleSendPayment} disabled={paySending || paySent}>{paySending ? "Sending..." : paySent ? "✓ Payment Sent" : "Send Payment ✈"}</button></div>
          </div></div>
          <div className="pd-notes"><h4>Administrative Clinical Notes</h4><textarea rows="2" placeholder="Add a note about patient / payment..." value={adminNote} onChange={(e) => setAdminNote(e.target.value)} /></div>
        </div>
        <div className="pd-foot"><button className="pd-close" onClick={() => setSelected(null)}>Close</button><button className="pd-reject" onClick={() => setConfirmAction("Rejected")}>⊘ Reject Request</button><button className="pd-accept" onClick={() => setConfirmAction("Accepted")}>✓ Accept Request</button></div>
      </div></div>, document.body)}
      {selected && confirmAction && createPortal(<div className="pd-confirm-overlay" onClick={() => setConfirmAction(null)}><div className="pd-confirm" onClick={(e) => e.stopPropagation()}><h4>{confirmAction === "Accepted" ? "Accept Request?" : "Reject Request?"}</h4><p>Are you sure you want to <b>{confirmAction} {selected.name}</b>?</p><div className="pd-confirm-btns"><button className="pd-cancel" onClick={() => setConfirmAction(null)}>Cancel</button><button className={confirmAction === "Accepted" ? "pd-accept" : "pd-reject"} onClick={() => { setPatients((prev) => prev.map((x) => x.id === selected.id ? { ...x, status: confirmAction } : x)); (confirmAction === "Accepted" ? acceptPatientRequest(selected.id) : rejectPatientRequest(selected.id)).catch(() => {}); setSelected(null); setConfirmAction(null); }}>{confirmAction === "Accepted" ? "✓ Yes, Accept" : "✕ Yes, Reject"}</button></div></div></div>, document.body)}
      {assignPatient && <AssignAgentModal patient={assignPatient} mode={assignMode} onClose={() => setAssignPatient(null)} onConfirm={handleAssignConfirm} />}
    </div>
  );
}