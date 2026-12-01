import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import './AssignAgentModal.css';

const NURSES = [
  { id: 'CP-AGT-02', name: 'Sister Sunita Patel', qual: 'GNM, Geriatric Care Trained', skill: 'Elderly & Chronic Disease Care', rating: '4.8 / 5.0', shift: '24-Hour Residential / Night', exp: '6 Years', phone: '+91 98765 43211' },
  { id: 'CP-AGT-03', name: 'Staff Nurse Arun Varghese', qual: 'B.Sc Nursing, ICU Specialist', skill: 'Tracheostomy & Ventilator Care', rating: '5.0 / 5.0', shift: '12-Hour Night Shift', exp: '7 Years', phone: '+91 98765 43212' },
  { id: 'CP-AGT-04', name: 'Sister Neha Kapoor', qual: 'M.Sc Nursing, Pediatric Certified', skill: 'Neonatal & Pediatric Home Nursing', rating: '4.9 / 5.0', shift: 'Day Shift (8 AM - 4 PM)', exp: '4 Years', phone: '+91 98765 43213' },
  { id: 'CP-AGT-05', name: 'Sister Anitha Reddy', qual: 'GNM, Post-Surgical Care', skill: 'Post-Surgical & Wound Care', rating: '4.9 / 5.0', shift: 'Day Shift (8 AM - 8 PM)', exp: '5 Years', phone: '+91 98765 43214' },
];

export function AssignAgentModal({ isOpen, onClose, patient, onAssignmentComplete }) {
  const [selectedId, setSelectedId] = useState('CP-AGT-03');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedId('CP-AGT-03');
      setSaving(false);
      setToast('');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && isOpen && onClose) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !patient) return null;

  const selected = NURSES.find(n => n.id === selectedId) || NURSES[0];
  const isReassign = patient.status === 'Nurse Assigned' || patient.status === 'Assigned to Agent' || !!patient.assignedNurse || !!patient.agentName;

  const handleAssign = async () => {
    setSaving(true);
    try {
      // 1. Try real service if it exists - never crash if it does not
      try {
        const mod = await import('../../../../services/patientService');
        if (mod.assignAgentToPatient) await mod.assignAgentToPatient(patient.id, selected.id, { assignedNurse: selected.name, agentName: selected.name, status: 'Nurse Assigned' });
        else if (mod.updatePatientDetails) await mod.updatePatientDetails(patient.id, { assignedNurse: selected.name, agentName: selected.name, agentId: selected.id, nurseId: selected.id, status: 'Nurse Assigned' });
        else if (mod.updatePatientStatus) await mod.updatePatientStatus(patient.id, 'Nurse Assigned', `Nurse assigned: ${selected.name}`);
      } catch (e) { console.log('Assign service fallback used', e); }

      // 2. Save locally also, so table updates even if backend is mock
      try {
        const key = 'carepulse_assigned_nurses';
        const old = JSON.parse(localStorage.getItem(key) || '{}');
        old[patient.id] = { nurse: selected.name, id: selected.id, phone: selected.phone, time: new Date().toISOString() };
        localStorage.setItem(key, JSON.stringify(old));
      } catch (e) {}

      window.dispatchEvent(new CustomEvent('carepulse_patients_updated', { detail: { id: patient.id, nurse: selected.name } }));
      setToast(`✓ ${selected.name} assigned to ${patient.id} successfully!`);

      setTimeout(() => {
        if (onAssignmentComplete) onAssignmentComplete({ ...patient, status: 'Nurse Assigned', assignedNurse: selected.name, agentName: selected.name });
        if (onClose) onClose();
      }, 600);
    } finally {
      setSaving(false);
    }
  };

  // createPortal = popup renders on BODY, never clipped by table scroll
  return createPortal(
    <div className="assign-overlay" onClick={(e) => { if (e.target.className === 'assign-overlay') onClose && onClose(); }}>
      <div className="assign-popup" onClick={(e) => e.stopPropagation()}>
        <div className="assign-popup-head">
          <div><h3>Nurse Assignment — {patient.id}</h3><p>{patient.patientName} • {patient.purpose || 'Elderly Care'}</p></div>
          <button className="assign-close" onClick={onClose}>✕</button>
        </div>

        <div className="assign-popup-body">
          {toast && <div className="assign-toast">{toast}</div>}

          <div className="assign-patient-card">
            <div><label>PATIENT NAME:</label><strong>{patient.patientName}</strong></div>
            <div><label>REQUEST ID:</label><strong>{patient.id}</strong></div>
            <div><label>SERVICE:</label><strong>{patient.purpose || 'Elderly Care'}</strong></div>
            <div><label>PAYMENT STATUS:</label><span className="assign-pay-pill">{patient.paymentStatus || 'Payment Pending'}</span></div>
            <div><label>PAYMENT AMOUNT:</label><strong>{patient.paymentAmount || '₹14,500'}</strong></div>
            <div><label>ASSIGNMENT STATUS:</label><span className={`assign-status-pill ${isReassign ? 'assigned' : 'not-assigned'}`}>{isReassign ? 'Assigned' : 'Not Assigned'}</span></div>
          </div>

          <div className="assign-info-note"><strong>✓ Nurse can be assigned now</strong><span>Payment status does not block assignment.</span></div>

          <h4 className="assign-list-title">Select Certified Healthcare Nurse</h4>
          <div className="assign-nurse-list">
            {NURSES.map((n) => (
              <div key={n.id} className={`assign-nurse-card ${selectedId === n.id ? 'selected' : ''}`} onClick={() => setSelectedId(n.id)}>
                <input type="radio" name="nurse" checked={selectedId === n.id} onChange={() => setSelectedId(n.id)} />
                <div className="assign-nurse-main">
                  <div className="assign-nurse-top"><strong>{n.name}</strong><span className="assign-nurse-id">{n.id}</span></div>
                  <div className="assign-nurse-meta"><span>🎓 {n.qual}</span><span>🛡️ {n.skill}</span><span className="assign-rating">⭐ {n.rating}</span></div>
                  <div className="assign-nurse-meta"><span>🕒 Shift: {n.shift}</span><span>• Experience: {n.exp}</span><span>• Phone: {n.phone}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="assign-popup-foot">
          <button className="assign-cancel" onClick={onClose}>Cancel</button>
          <button className="assign-confirm" onClick={handleAssign} disabled={saving}>
            👤 {saving ? 'Assigning...' : isReassign ? 'Reassign Nurse' : 'Assign Nurse'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
export default AssignAgentModal;