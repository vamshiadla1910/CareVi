import React from 'react';
import { Hourglass, Eye, RotateCcw } from 'lucide-react';
import './WaitingForApproval.css';

export function WaitingForApproval({ patient, submitted, onReset, onViewHistory }) {
  const name = patient?.patientName || patient?.name || submitted?.patientName || '';
  const phone = patient?.phone || submitted?.phone || '';
  const service = patient?.serviceRequired || patient?.service || submitted?.serviceRequired || '';
  const purpose = patient?.purpose || submitted?.purpose || '';
  const address = patient?.address || submitted?.address || '';
  return (
    <div className="cp-waiting">
      <div className="cp-waiting-icon"><Hourglass size={36} /></div>
      <h2 className="cp-waiting-title">Appointment Submitted</h2>
      <p className="cp-waiting-sub">Waiting for Approval</p>
      <p className="cp-waiting-text">Thank you for choosing our nursing care services. Your request has been received and is currently awaiting review by our team. Our team will contact you after reviewing your requirements.</p>
      <div className="cp-waiting-badge"><Hourglass size={15} /><span>Waiting for Approval</span></div>
      <div className="cp-waiting-card">
        <div className="cp-waiting-row"><span>Patient Name</span><b>{name || '—'}</b></div>
        <div className="cp-waiting-row"><span>Phone</span><b>{phone || '—'}</b></div>
        <div className="cp-waiting-row"><span>Service Required</span><b>{service || '—'}</b></div>
        <div className="cp-waiting-row"><span>Purpose</span><b>{purpose || '—'}</b></div>
        {address && <div className="cp-waiting-row"><span>Address</span><b>{address}</b></div>}
        <div className="cp-waiting-row cp-waiting-row-last"><span>Status</span><b className="cp-waiting-status">Waiting for Approval</b></div>
      </div>
      <div className="cp-waiting-actions">
        <button type="button" className="cp-btn-primary" onClick={onViewHistory}><Eye size={18} /> View Booking History</button>
        <button type="button" className="cp-btn-ghost" onClick={onReset}><RotateCcw size={18} /> Book Another Appointment</button>
      </div>
    </div>
  );
}

export default WaitingForApproval;
