import React, { useEffect, useState } from 'react';
import { getAvailableAgents } from '../../../../services/patientService';
import { BOOKING_CODES, LEGACY_REQUEST_STATUS, PAYMENT_STATUS } from '../../../../app/config/statuses';
import { SYMBOLS } from '../../../../app/config/symbols';
import { useLockBackground } from '../../data/useLockBackground';
import './PatientAssignModal.css';

export function PatientAssignModal({ patient, mode = 'assign', onClose, onConfirm }) {
  useLockBackground(Boolean(patient));
  const [nurses, setNurses] = useState([]);
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const isReassign = mode === 'reassign';
  const currentNurseId = patient?.nurseId || patient?.assignedAgent?.id;
  const hasNurse = Boolean(patient?.nurse && patient.nurse !== 'Not yet assigned');
  const isApproved = patient?.bookingStatus === BOOKING_CODES.APPROVED;
  const isPaid = patient?.payment === LEGACY_REQUEST_STATUS.PAID
    || patient?.payment === PAYMENT_STATUS.SUCCESSFUL
    || patient?.paymentStatus === PAYMENT_STATUS.SUCCESSFUL;

  useEffect(() => {
    if (!patient) return undefined;
    let active = true;
    setLoading(true);
    setError('');
    getAvailableAgents()
      .then((available) => { if (active) setNurses(available); })
      .catch((err) => { if (active) setError(err.message || 'Could not load available nurses.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [patient]);

  useEffect(() => {
    const option = isReassign
      ? nurses.find((nurse) => nurse.id !== currentNurseId)
      : nurses[0];
    setSelected(option?.id || '');
  }, [nurses, currentNurseId, isReassign]);

  if (!patient) return null;
  const chosen = nurses.find((nurse) => nurse.id === selected);
  const canAssign = isApproved && isPaid && Boolean(chosen) && !loading && !saving;

  const confirm = async () => {
    if (!canAssign) return;
    setSaving(true);
    setError('');
    try {
      await onConfirm(chosen);
    } catch (err) {
      setError(err.message || 'Could not save the nurse assignment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="aam-overlay" onClick={onClose}>
      <div className="aam-modal" onClick={(event) => event.stopPropagation()}>
        <div className="aam-head">
          <h2>{isReassign ? 'Reassign Nurse' : 'Nurse Assignment'} — {patient.id}</h2>
          <button className="aam-x" onClick={onClose}>{SYMBOLS.MULTIPLY}</button>
        </div>
        <div className="aam-body">
          <div className="aam-info">
            <div><label>PATIENT NAME:</label><strong>{patient.name}</strong></div>
            <div><label>REQUEST ID:</label><strong className="aam-blue">{patient.id}</strong></div>
            <div><label>SERVICE:</label><strong className="aam-blue">{patient.purpose}</strong></div>
            <div><label>PAYMENT STATUS:</label><span className={`aam-pill ${isPaid ? 'aam-green' : 'aam-orange'}`}>{isPaid ? 'PAYMENT SUCCESSFUL' : 'PAYMENT PENDING'}</span></div>
            <div><label>PAYMENT AMOUNT:</label><strong className="aam-amount">₹{Number(patient.amount || 0).toLocaleString('en-IN')}</strong></div>
            <div><label>ASSIGNMENT STATUS:</label><span className="aam-pill aam-purple">{hasNurse ? 'Assigned - Reassigning' : 'Ready for Assignment'}</span></div>
          </div>

          {!isApproved
            ? <div className="aam-verified aam-verified-warn">{SYMBOLS.CLOCK} &nbsp;Booking approval is required before assigning a nurse.</div>
            : isPaid
              ? <div className="aam-verified">{SYMBOLS.CHECK} &nbsp;Payment verified. Ready for nurse assignment.</div>
              : <div className="aam-verified aam-verified-warn">{SYMBOLS.CLOCK} &nbsp;Nurse assignment unlocks after payment is verified.</div>}

          <div className="aam-extra">
            <p><b>Phone:</b> {patient.phone} &nbsp;•&nbsp; <b>Request Date:</b> {patient.date}</p>
            <p><b>Address:</b> {patient.address}</p>
            <p><b>Description:</b> {patient.description}</p>
            <p><b>Treatment:</b> {patient.treatment}</p>
            <p><b>Notes:</b> {patient.notes}</p>
          </div>

          {isReassign && hasNurse && <div className="aam-current">Currently Assigned: <strong>{patient.nurse}</strong> — will be replaced by the nurse you select below.</div>}
          <h3 className="aam-sub">Select Certified Healthcare Nurse</h3>
          {loading && <p role="status">Loading available nurses…</p>}
          {error && <p role="alert" className="aam-verified aam-verified-warn">{error}</p>}
          {!loading && !error && nurses.length === 0 && <p>No available nurses are ready for assignment.</p>}
          <div className="aam-list">
            {nurses.map((nurse) => (
              <label key={nurse.id} className={`aam-nurse ${selected === nurse.id ? 'aam-nurse-active' : ''}`}>
                <input type="radio" name="nurse-select" checked={selected === nurse.id} onChange={() => setSelected(nurse.id)} />
                <div className="aam-nurse-main">
                  <div className="aam-nurse-top"><strong>{nurse.name}</strong><span className="aam-code">{nurse.nurseId || nurse.id.slice(0, 8).toUpperCase()}</span></div>
                  <p><span>{SYMBOLS.GRADUATION} {nurse.qual}</span><span>{SYMBOLS.SHIELD} {nurse.skill}</span></p>
                  <p className="aam-meta">{SYMBOLS.CLOCK} Shift: {nurse.shift} • Experience: {nurse.exp} • Phone: {nurse.phone}</p>
                </div>
              </label>
            ))}
          </div>
        </div>
        <div className="aam-foot">
          <button className="aam-btn aam-btn-light" onClick={onClose}>Cancel</button>
          <button className="aam-btn aam-btn-gradient" onClick={confirm} disabled={!canAssign}>
            {SYMBOLS.USER} {saving ? 'Saving…' : isReassign ? 'Reassign Nurse' : 'Assign Nurse'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PatientAssignModal;
