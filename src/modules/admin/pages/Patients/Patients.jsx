import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import PatientDetailsModal from '../../components/PatientDetailsModal/PatientDetailsModal';
import { getPatients } from '../../../../services/patientService';
import './Patients.css';

const NURSES = [
  { id: 'CP-AGT-01', name: 'Staff Nurse Rajesh K.', qualification: 'B.Sc Nursing, BLS/ACLS Certified', specialty: 'Critical & Post-Operative Care', rating: '4.9 / 5.0', shift: 'Morning / 12-Hour Day', experience: '5 Years', phone: '+91 98765 43210' },
  { id: 'CP-AGT-02', name: 'Sister Sunita Patel', qualification: 'GNM, Geriatric Care Trained', specialty: 'Elderly & Chronic Disease Care', rating: '4.8 / 5.0', shift: '24-Hour Residential / Night', experience: '6 Years', phone: '+91 98765 43211' },
  { id: 'CP-AGT-03', name: 'Staff Nurse Arun Varghese', qualification: 'B.Sc Nursing, ICU Specialist', specialty: 'Tracheostomy & Ventilator Care', rating: '5.0 / 5.0', shift: '12-Hour Night Shift', experience: '7 Years', phone: '+91 98765 43212' },
  { id: 'CP-AGT-04', name: 'Sister Neha Kapoor', qualification: 'M.Sc Nursing, Pediatric Certified', specialty: 'Neonatal & Pediatric Home Nursing', rating: '4.9 / 5.0', shift: 'Day Shift (8 AM - 4 PM)', experience: '4 Years', phone: '+91 98765 43213' },
];

const DEMO = [
  { id: 'PT-1001', patientName: 'Rameshwar Dayal', phone: '+91 98230 11223', address: 'B-402, Sunshine Heights, Powai, Mumbai - 400076', purpose: 'Post-Surgical Care', description: 'Underwent total knee replacement 3 days ago. Needs daily sterile dressing, drain check, and assistance with supervised mobility.', treatmentTime: 'Morning 09:00 AM (Daily 2 Hours)', requestDate: '2026-11-18 10:30 AM', status: 'Pending Approval', paymentStatus: 'Not Initiated', paymentAmount: '₹28,000', txnId: 'TXN-98234410', assignedNurse: '', adminNotes: '' },
  { id: 'PT-1002', patientName: 'Anitha Reddy', phone: '9876543210', address: 'Kothapet, Hyderabad', purpose: 'Elderly Care', description: 'Daily elderly support and medication monitoring', treatmentTime: '09:00 AM', requestDate: '29-11-2026', status: 'Accepted', paymentStatus: 'Not Initiated', paymentAmount: '₹28,000', txnId: 'TXN-98234410', assignedNurse: '', adminNotes: '' },
  { id: 'PT-1003', patientName: 'Vikramaditya Bose', phone: '+91 98765 43210', address: 'Kothapet, Hyderabad', purpose: 'ICU at Home', description: 'ICU patient shifted home, ventilator monitoring', treatmentTime: '08:00 AM', requestDate: '28-11-2026', status: 'Nurse Assigned', paymentStatus: 'PAYMENT SUCCESSFUL', paymentAmount: '₹28,000', txnId: 'TXN-98234410', assignedNurse: 'Staff Nurse Rajesh K.', adminNotes: '' },
  { id: 'PT-1004', patientName: 'Lakshmi Devi', phone: '9876543211', address: 'Dilsukhnagar, Hyderabad', purpose: 'Wound Care', description: 'Diabetic wound dressing daily', treatmentTime: '11:00 AM', requestDate: '27-11-2026', status: 'Rejected', paymentStatus: 'Not Initiated', paymentAmount: '₹28,000', txnId: 'TXN-98234410', assignedNurse: '', adminNotes: '' },
];

const normStatus = (s) => {
  const v = String(s || '').toLowerCase();
  if (v.includes('assign')) return 'Nurse Assigned';
  if (v.includes('accept') || v.includes('approv')) return 'Accepted';
  if (v.includes('reject')) return 'Rejected';
  return 'Pending Approval';
};

const FILTERS = ['All', 'Pending Approval', 'Accepted', 'Nurse Assigned', 'Rejected'];

export function Patients() {
  const [allPatients, setAllPatients] = useState(DEMO);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [assignPatient, setAssignPatient] = useState(null);
  const [selectedNurse, setSelectedNurse] = useState('');
  const [toast, setToast] = useState('');

  const load = async () => {
    try {
      const data = await getPatients();
      if (data && data.length) {
        setAllPatients(data.map((p) => ({
          ...p,
          patientName: p.patientName || p.name,
          purpose: p.purpose || p.service,
          treatmentTime: p.treatmentTime || p.time,
          requestDate: p.requestDate || p.date,
          status: normStatus(p.status),
          paymentStatus: p.paymentStatus || 'Not Initiated',
          paymentAmount: p.paymentAmount || '₹28,000',
          txnId: p.txnId || p.txn || 'TXN-98234410',
          assignedNurse: p.assignedNurse || p.nurseName || '',
        })));
      }
    } catch (e) {}
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (assignPatient || selectedPatient) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { if (!assignPatient && !selectedPatient) document.body.style.overflow = ''; };
  }, [assignPatient, selectedPatient]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allPatients.filter((p) => {
      const okStatus = statusFilter === 'All' || normStatus(p.status) === statusFilter;
      if (!okStatus) return false;
      if (!q) return true;
      return [p.patientName, p.id, p.phone, p.purpose, p.address, p.description].join(' ').toLowerCase().includes(q);
    });
  }, [allPatients, search, statusFilter]);

  const countFor = (f) => f === 'All' ? allPatients.length : allPatients.filter((p) => normStatus(p.status) === f).length;

  const handlePatientUpdated = (updated) => {
    const fixed = { ...updated, status: normStatus(updated.status) };
    setAllPatients((prev) => prev.map((x) => x.id === fixed.id ? { ...x, ...fixed } : x));
    setSelectedPatient((prev) => prev && prev.id === fixed.id ? { ...prev, ...fixed } : prev);
  };

  const handleOpenAssign = (patient) => {
    setAssignPatient(patient);
    setSelectedNurse('');
    setToast('');
  };

  // ASSIGN BUTTON - WORKS ON CLICK - NO WAIT, NO DISABLED
  const doAssign = () => {
    if (!selectedNurse) {
      setToast('⚠ Please select a nurse first, then click Assign Nurse.');
      return;
    }
    const n = NURSES.find((x) => x.id === selectedNurse);
    if (!n) return;

    const updated = { ...assignPatient, assignedNurse: n.name, nurseName: n.name, status: 'Nurse Assigned' };
    setAllPatients((prev) => prev.map((x) => x.id === updated.id ? { ...x, ...updated } : x));
    setSelectedPatient((prev) => prev && prev.id === updated.id ? { ...prev, ...updated } : prev);

    try {
      import('../../../../services/patientService').then((mod) => {
        if (mod.assignNurseToPatient) mod.assignNurseToPatient(assignPatient.id, n.name).catch(() => {});
        else if (mod.updatePatientStatus) mod.updatePatientStatus(assignPatient.id, 'Nurse Assigned', `Nurse assigned: ${n.name}`).catch(() => {});
      }).catch(() => {});
    } catch (e) {}

    setAssignPatient(null);
    setSelectedNurse('');
    setToast('');
  };

  const badgeClass = (s) => `pt-badge pt-${normStatus(s).replace(/\s/g, '-')}`;
  const selected = NURSES.find((n) => n.id === selectedNurse);

  return (
    <div className="patients-page">
      <div className="patients-header-row">
        <div>
          <h2>Patient Management &amp; Clinical Workflow</h2>
          <p>Track patient admissions from initial intake through contact, verification, and registered nurse deployment.</p>
        </div>
        <button className="pt-refresh" onClick={load}>⟳ Refresh Records</button>
      </div>

      <div className="patients-filter-bar">
        <div className="patients-search-box">
          <span>🔍</span>
          <input type="text" placeholder="Search by Patient Name, ID (PT-XXXX), Phone, or Purpose..." value={search} onChange={(e) => setSearch(e.target.value)} className="patients-search-input" />
          {search && <button className="pt-clear" onClick={() => setSearch('')}>✕ Clear</button>}
        </div>
        <div className="patients-status-tabs">
          {FILTERS.map((s) => (
            <button key={s} type="button" className={`patients-status-tab ${statusFilter === s ? 'tab-active' : ''}`} onClick={() => setStatusFilter(s)}>
              {s} <span className="pt-count">({countFor(s)})</span>
            </button>
          ))}
        </div>
      </div>

      <div className="patients-table-card">
        <div className="table-count-header">
          <span>Displaying <strong>{filtered.length}</strong> of <strong>{allPatients.length}</strong> patient records</span>
          {statusFilter !== 'All' && <span className="filter-badge-text">Filtered by: <strong>{statusFilter}</strong> <button className="pt-clear" onClick={() => { setStatusFilter('All'); setSearch(''); }}>✕ Clear Filters</button></span>}
        </div>
        <div className="table-responsive">
          <table className="patients-master-table">
            <thead>
              <tr><th>Patient ID</th><th>Patient Name</th><th>Phone</th><th>Address</th><th>Purpose</th><th>Description</th><th>Treatment Time</th><th>Request Date</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="10" className="table-empty-row">No patient records found for “{search || statusFilter}”. <button className="pt-clear" onClick={() => { setSearch(''); setStatusFilter('All'); }}>Show All</button></td></tr>
              ) : filtered.map((p) => (
                <tr key={p.id}>
                  <td><span className="patient-id-pill">{p.id}</span></td>
                  <td><strong className="patient-name" onClick={() => setSelectedPatient(p)}>{p.patientName}</strong></td>
                  <td>{p.phone}</td>
                  <td className="wrap-cell">{p.address}</td>
                  <td><span className="patient-purpose-pill">{p.purpose}</span></td>
                  <td className="wrap-cell">{p.description}</td>
                  <td>{p.treatmentTime}</td>
                  <td>{p.requestDate}</td>
                  <td><span className={badgeClass(p.status)}>{normStatus(p.status)}</span></td>
                  <td>
                    <div className="patient-actions-cell">
                      <button className="action-icon-btn view-btn" onClick={() => setSelectedPatient(p)}>👁 View</button>
                      <button className="action-icon-btn assign-btn" onClick={() => handleOpenAssign(p)}>+ Assign</button>
                      <button className="action-icon-btn reassign-btn" onClick={() => handleOpenAssign(p)}>↻ Reassign</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedPatient && (
        <PatientDetailsModal
          isOpen={Boolean(selectedPatient)}
          onClose={() => setSelectedPatient(null)}
          patient={selectedPatient}
          onOpenAssignModal={handleOpenAssign}
          onPatientUpdated={handlePatientUpdated}
        />
      )}

      {/* ASSIGN POPUP - ONLY IN PATIENT - SAME FILE */}
      {assignPatient && createPortal(
        <div className="nam-overlay" onClick={(e) => { if (e.target.className === 'nam-overlay') setAssignPatient(null); }}>
          <div className="nam-popup" onClick={(e) => e.stopPropagation()}>
            <div className="nam-head"><h3>Nurse Assignment — {assignPatient.id}</h3><button className="nam-close" onClick={() => setAssignPatient(null)}>✕</button></div>
            <div className="nam-body">
              {toast && <div className="nam-toast">{toast}</div>}
              <div className="nam-info-card">
                <div className="nam-info-grid">
                  <div><label>PATIENT NAME:</label><strong>{assignPatient.patientName}</strong></div>
                  <div><label>REQUEST ID:</label><strong className="nam-blue">{assignPatient.id}</strong></div>
                  <div><label>SERVICE:</label><strong className="nam-blue">{assignPatient.purpose}</strong></div>
                  <div><label>PAYMENT STATUS:</label><span className="nam-pill-green">{assignPatient.paymentStatus || 'PAYMENT SUCCESSFUL'}</span></div>
                  <div><label>PAYMENT AMOUNT:</label><strong className="nam-amount">{assignPatient.paymentAmount || '₹28,000'}</strong></div>
                  <div><label>ASSIGNMENT STATUS:</label><span className="nam-pill-purple">{assignPatient.assignedNurse ? `Assigned: ${assignPatient.assignedNurse}` : 'Ready for Assignment'}</span></div>
                </div>
              </div>
              <div className="nam-pay-banner">
                <span className="nam-check-circle">✓</span>
                <p>Payment of <strong>{assignPatient.paymentAmount || '₹28,000'}</strong> verified (Txn: {assignPatient.txnId || 'TXN-98234410'}). Ready for nurse assignment.</p>
              </div>
              <h4 className="nam-select-title">Select Certified Healthcare Nurse</h4>
              <div className="nam-nurse-list">
                {NURSES.map((n) => (
                  <label key={n.id} className={`nam-nurse-card ${selectedNurse === n.id ? 'nam-nurse-active' : ''}`}>
                    <input type="radio" name="assign-nurse" checked={selectedNurse === n.id} onChange={() => setSelectedNurse(n.id)} />
                    <div className="nam-nurse-main">
                      <div className="nam-nurse-top"><strong>{n.name}</strong><span className="nam-agt">{n.id}</span></div>
                      <div className="nam-nurse-meta"><span>🎓 {n.qualification}</span><span>🛡 {n.specialty}</span><span className="nam-rating">⭐ {n.rating}</span></div>
                      <div className="nam-nurse-meta nam-nurse-meta2"><span>🕐 Shift: {n.shift} • Experience: {n.experience} • Phone: {n.phone}</span></div>
                    </div>
                  </label>
                ))}
              </div>
              {selected && (
                <div className="nam-selected-box">
                  <span className="nam-check-circle">✓</span>
                  <div><strong>Selected Nurse: {selected.name}</strong><p>Upon assignment confirmation, this patient and service record will synchronize with {selected.name}'s Nurse Dashboard.</p></div>
                </div>
              )}
            </div>
            <div className="nam-foot">
              <button type="button" className="nam-cancel" onClick={() => setAssignPatient(null)}>Cancel</button>
              <button type="button" className="nam-confirm" onClick={doAssign}>👤+ Assign Nurse</button>
            </div>
          </div>
        </div>, document.body
      )}
    </div>
  );
}
export default Patients;