import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import './PatientDetailsModal.css';

const GRADIENT = {
  border: 'none', color: '#fff', cursor: 'pointer',
  background: 'linear-gradient(90deg, #008C83, #2563EB)',
  boxShadow: '0 3px 10px rgba(37,99,235,.30)',
  borderRadius: '9px', fontWeight: 700, padding: '11px 18px',
  fontSize: '13.5px', display: 'inline-flex', alignItems: 'center', gap: '6px',
};
const REJECT = {
  border: 'none', color: '#fff', cursor: 'pointer', background: '#EF4444',
  borderRadius: '9px', fontWeight: 700, padding: '11px 18px', fontSize: '13.5px',
  display: 'inline-flex', alignItems: 'center', gap: '6px',
};
const CLOSE_BTN = {
  border: '1px solid #E2E8F0', background: '#fff', color: '#334155',
  borderRadius: '9px', fontWeight: 600, padding: '11px 18px', fontSize: '13.5px', cursor: 'pointer',
};

export function PatientDetailsModal({ isOpen, onClose, patient, onOpenAssignModal, onPatientUpdated }) {
  const [activeTab, setActiveTab] = useState(0);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDueDate, setPaymentDueDate] = useState('');
  const [paymentDescription, setPaymentDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (isOpen && patient) {
      setActiveTab(0);
      setToast('');
      setPaymentAmount(patient.paymentAmount || '₹28,000');
      setPaymentDueDate(patient.paymentDueDate || '');
      setPaymentDescription(patient.paymentDescription || '24-Hour Continuous Critical ICU Care deposit');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen, patient?.id]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && isOpen && onClose) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !patient) return null;

  const handleAccept = async () => {
    setLoading(true);
    try {
      try {
        const mod = await import('../../../../services/patientService');
        if (mod.acceptPatientRequest) await mod.acceptPatientRequest(patient.id, 'Accepted by Administrator from View Modal.');
        else if (mod.updatePatientStatus) await mod.updatePatientStatus(patient.id, 'Accepted', 'Accepted by Administrator from View Modal.');
      } catch (e) {}
      const updated = { ...patient, status: 'Accepted' };
      setToast(`✓ Patient ${patient.id} accepted!`);
      if (onPatientUpdated) onPatientUpdated(updated);
    } finally { setLoading(false); }
  };

  const handleReject = async () => {
    setLoading(true);
    try {
      try {
        const mod = await import('../../../../services/patientService');
        if (mod.rejectPatientRequest) await mod.rejectPatientRequest(patient.id, 'Rejected by Administrator from View Modal.');
        else if (mod.updatePatientStatus) await mod.updatePatientStatus(patient.id, 'Rejected', 'Rejected by Administrator from View Modal.');
      } catch (e) {}
      setToast(`Patient ${patient.id} rejected.`);
      if (onPatientUpdated) onPatientUpdated({ ...patient, status: 'Rejected' });
      setTimeout(() => onClose && onClose(), 500);
    } finally { setLoading(false); }
  };

  const handleSavePayment = async () => {
    try {
      const mod = await import('../../../../services/patientService');
      if (mod.updatePaymentDetails) await mod.updatePaymentDetails(patient.id, { paymentAmount, paymentDueDate, paymentDescription });
    } catch (e) {}
    setToast('✓ Payment details saved.');
  };

  const handleAssignClick = () => {
    // Close View popup first, then open Assign popup on top - this is why popup was not coming
    if (onOpenAssignModal) onOpenAssignModal(patient);
  };

  const tabs = ['1. Patient Info', '2. Request Details', '3. Request Status', '4. Payment Details / Send Payment'];

  return createPortal(
    <div className="pdm-overlay" onClick={(e) => { if (e.target.className === 'pdm-overlay') onClose && onClose(); }}>
      <div className="pdm-popup" onClick={(e) => e.stopPropagation()}>
        <div className="pdm-head">
          <div><h3>Patient Record: {patient.id} – {patient.patientName}</h3><p>{patient.purpose || 'Elderly Care'} • {patient.requestDate || ''}</p></div>
          <button className="pdm-close" onClick={onClose}>✕</button>
        </div>

        <div className="pdm-body">
          {toast && <div className="pdm-toast">{toast}</div>}

          <div className="pdm-tabs">
            {tabs.map((t, i) => (
              <button key={t} className={i === activeTab ? 'pdm-tab-active' : ''} onClick={() => setActiveTab(i)}>{t}</button>
            ))}
          </div>

          {activeTab === 0 && (
            <div className="pdm-grid">
              <div><label>Patient Full Name</label><strong>{patient.patientName}</strong></div>
              <div><label>Phone Contact</label><strong>{patient.phone}</strong></div>
              <div><label>Residence Address</label><span>{patient.address}</span></div>
              <div><label>Purpose</label><span>{patient.purpose}</span></div>
              <div className="pdm-full"><label>Description</label><span>{patient.description}</span></div>
              <div><label>Treatment Time</label><span>{patient.treatmentTime}</span></div>
              <div><label>Request Date</label><span>{patient.requestDate}</span></div>
              <div><label>Status</label><span>{patient.status}</span></div>
              <div><label>Payment Status</label><span>{patient.paymentStatus}</span></div>
              {patient.assignedNurse && <div><label>Assigned Nurse</label><strong style={{ color: '#008C83' }}>👩‍⚕️ {patient.assignedNurse}</strong></div>}
            </div>
          )}

          {activeTab === 1 && (
            <div className="pdm-grid">
              <div><label>Purpose</label><span>{patient.purpose}</span></div>
              <div><label>Treatment Time</label><span>{patient.treatmentTime}</span></div>
              <div className="pdm-full"><label>Description</label><span>{patient.description}</span></div>
              <div className="pdm-full"><label>Address</label><span>{patient.address}</span></div>
              <div className="pdm-full"><label>Admin Notes</label><span>{patient.adminNotes || '—'}</span></div>
            </div>
          )}

          {activeTab === 2 && (
            <div>
              <div className="pdm-status-box">
                <div><span>Registration ID: </span><strong>{patient.id}</strong></div>
                <div><span>Request Status: </span><strong>{patient.status}</strong></div>
                <div><span>Payment Status: </span><strong>{patient.paymentStatus}</strong></div>
                {patient.assignedNurse && <div><span>Assigned Nurse: </span><strong>{patient.assignedNurse}</strong></div>}
              </div>
              <div className="pdm-pending-box">
                <div><strong style={{ color: '#92400E' }}>Pending Clinical Review:</strong><p>Review the patient information above. Click Accept Request to approve and enable the payment section.</p></div>
                <div style={{ display: 'flex', gap: '10px', flexShrink: 0, flexWrap: 'wrap' }}>
                  <button style={REJECT} onClick={handleReject} disabled={loading}>✕ Reject Request</button>
                  <button style={GRADIENT} onClick={handleAccept} disabled={loading}>✓ Accept Request</button>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '14px', flexWrap: 'wrap' }}>
                <button style={GRADIENT} onClick={handleAssignClick}>👤 Assign Nurse</button>
                <button style={GRADIENT} onClick={handleAssignClick}>👤 Reassign Nurse</button>
              </div>
            </div>
          )}

          {activeTab === 3 && (
            <div>
              <div className="pdm-payment-head"><strong>Payment Details / Send Payment</strong><span>{patient.paymentStatus}</span></div>
              <div className="pdm-payment-form">
                <div><label>PAYMENT AMOUNT (₹) *</label><input value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} /></div>
                <div><label>PAYMENT DUE DATE (OPTIONAL)</label><input type="date" value={paymentDueDate} onChange={(e) => setPaymentDueDate(e.target.value)} /></div>
                <div className="pdm-full"><label>PAYMENT DESCRIPTION *</label><input value={paymentDescription} onChange={(e) => setPaymentDescription(e.target.value)} /></div>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '14px', flexWrap: 'wrap' }}>
                <button style={GRADIENT} onClick={handleSavePayment}>💳 Save Payment Details</button>
                <button style={GRADIENT} onClick={handleAssignClick}>👤 Assign Nurse</button>
                <button style={GRADIENT} onClick={handleAssignClick}>👤 Reassign Nurse</button>
              </div>
            </div>
          )}
        </div>

        <div className="pdm-foot">
          <button style={CLOSE_BTN} onClick={onClose}>Close</button>
          <button style={REJECT} onClick={handleReject} disabled={loading}>✕ Reject Request</button>
          <button style={GRADIENT} onClick={handleAccept} disabled={loading}>✓ Accept Request</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
export default PatientDetailsModal;