import React, { useState } from "react";
import { createPortal } from "react-dom";
import "./NurseReplacement.css";

const NURSES = [
  "Staff Nurse Rajesh K. — B.Sc Nursing, Critical & Post-Operative Care",
  "Staff Nurse Priya S. — GNM, Elderly & Palliative Care",
  "Staff Nurse Anitha M. — B.Sc Nursing, ICU & Wound Care",
  "Staff Nurse Kavitha R. — GNM, Post-Surgical & Wound Care",
];

const INITIAL = [
  { id: "NCR-101", patient: "Ramesh Kumar", phone: "+91 98765 43210", currentNurse: "Nurse Lakshmi P.", reason: "Patient wants a nurse with ICU experience", date: "2026-11-28 10:30 AM", status: "Pending" },
  { id: "NCR-102", patient: "Suresh Reddy", phone: "+91 98490 12345", currentNurse: "Nurse Divya S.", reason: "Timing mismatch - need morning shift nurse", date: "2026-11-29 02:15 PM", status: "Pending" },
  { id: "NCR-103", patient: "Anitha Sharma", phone: "+91 97000 67890", currentNurse: "Nurse Meena K.", reason: "Patient family requested female senior nurse", date: "2026-11-30 09:45 AM", status: "Pending" },
];

export default function NurseReplacement() {
  const [requests, setRequests] = useState(INITIAL);
  const [selected, setSelected] = useState(null);
  const [replacement, setReplacement] = useState(NURSES[0]);
  const [search, setSearch] = useState("");

  const filtered = requests.filter((r) =>
    [r.patient, r.id, r.currentNurse, r.reason].join(" ").toLowerCase().includes(search.trim().toLowerCase())
  );

  const openReview = (r) => {
    setSelected(r);
    setReplacement(NURSES[0]);
  };

  const closeReview = () => setSelected(null);

  const handleApprove = () => {
    setRequests((prev) =>
      prev.map((x) => (x.id === selected.id ? { ...x, status: "Approved", replacementNurse: replacement } : x))
    );
    setSelected(null);
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteReplacementRequest(id);
      setMyRequests((list) => list.filter((r) => r.id !== id));
      if (lastSubmittedId === id) setLastSubmittedId(null);
      addToast(`Request ${id} deleted.`, 'success');
    } catch (err) {
      addToast(err.message || 'Could not delete the request', 'error');
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="nr-page">
      <div className="nr-head">
        <div>
          <h2>Nurse Change Requests</h2>
          <p>Review patient requests for nurse replacement and assign a suitable replacement nurse.</p>
        </div>
      </div>

      <div className="nr-filter-card">
        <div className="nr-search">
          <span>🔍</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient, request ID, current nurse..."
          />
          {search && (
            <button className="nr-clear" onClick={() => setSearch("")}>
              ✕ Clear
            </button>
          )}
        </div>
      </div>

      <div className="nr-table-card">
        <div className="nr-count">
          Total Requests: <strong>{filtered.length}</strong>
        </div>
        <div className="nr-table-wrap">
          <table className="nr-table">
            <thead>
              <tr>
                <th>REQUEST ID</th>
                <th>PATIENT NAME</th>
                <th>PHONE</th>
                <th>CURRENT NURSE</th>
                <th>REASON</th>
                <th>DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="8" className="nr-empty">
                    No requests found.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.id}>
                    <td><strong className="nr-id">{r.id}</strong></td>
                    <td><strong className="nr-name">{r.patient}</strong></td>
                    <td>{r.phone}</td>
                    <td>{r.currentNurse}</td>
                    <td><span className="nr-reason">{r.reason}</span></td>
                    <td>{r.date}</td>
                    <td>
                      <span className={`nr-status ${r.status === "Approved" ? "nr-approved" : "nr-pending"}`}>
                        ● {r.status}
                      </span>
                    </td>
                    <td>
                      <button className="nr-review" onClick={() => openReview(r)}>
                        👁 Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && createPortal(
        <div className="nr-overlay" onClick={(e) => { if (e.target.className === "nr-overlay") closeReview(); }}>
          <div className="nr-popup" onClick={(e) => e.stopPropagation()}>
            <div className="nr-pop-head">
              <h3>Nurse Change Request: {selected.id} – {selected.patient}</h3>
              <button className="nr-x" onClick={closeReview}>✕</button>
            </div>

            <div className="nr-pop-body">
              <div className="nr-info-grid">
                <div className="nr-info-card"><label>👤 PATIENT NAME</label><strong>{selected.patient}</strong></div>
                <div className="nr-info-card"><label>📞 PHONE</label><strong>{selected.phone}</strong></div>
                <div className="nr-info-card"><label>👩‍⚕️ CURRENT NURSE</label><strong>{selected.currentNurse}</strong></div>
                <div className="nr-info-card"><label>📅 REQUEST DATE</label><strong>{selected.date}</strong></div>
              </div>

              <div className="nr-reason-box">
                <label>📝 REASON FOR CHANGE</label>
                <p>{selected.reason}</p>
              </div>

              <div className="nr-select-box">
                <label>🔄 SELECT REPLACEMENT NURSE</label>
                <select value={replacement} onChange={(e) => setReplacement(e.target.value)}>
                  {NURSES.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="nr-pop-foot">
              <button type="button" className="nr-approve" onClick={handleApprove}>
                ✓ Approve Replacement
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}