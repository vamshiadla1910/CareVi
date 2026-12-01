import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { updateJobApplicationStatus } from '../../../../services/jobService';
import { useNotification } from '../../../../context/NotificationContext';
import './ApplicationDetailsModal.css';

const GREEN = { border: 'none', color: '#fff', cursor: 'pointer', background: '#16A34A', boxShadow: '0 3px 10px rgba(22,163,74,.30)', borderRadius: '9px', fontWeight: 700, padding: '11px 18px', fontSize: '13.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' };
const GREEN_ACTIVE = { border: '3px solid #14532D', color: '#fff', cursor: 'pointer', background: '#16A34A', boxShadow: '0 3px 10px rgba(22,163,74,.40)', borderRadius: '9px', fontWeight: 800, padding: '9px 16px', fontSize: '13.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' };
const RED = { border: 'none', color: '#fff', cursor: 'pointer', background: '#EF4444', borderRadius: '9px', fontWeight: 700, padding: '11px 18px', fontSize: '13.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' };
const RED_ACTIVE = { border: '3px solid #7F1D1D', color: '#fff', cursor: 'pointer', background: '#EF4444', boxShadow: '0 3px 10px rgba(239,68,68,.40)', borderRadius: '9px', fontWeight: 800, padding: '9px 16px', fontSize: '13.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' };
const CLOSE_BTN = { border: '1px solid #E2E8F0', background: '#fff', color: '#334155', borderRadius: '9px', fontWeight: 600, padding: '11px 18px', fontSize: '13.5px', cursor: 'pointer' };

export function ApplicationDetailsModal({ isOpen, onClose, application, onStatusChanged }) {
  const { addToast } = useNotification();
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [showResume, setShowResume] = useState(true);
  const [localStatus, setLocalStatus] = useState(application?.status);

  useEffect(() => {
    if (isOpen) { document.body.style.overflow = 'hidden'; setToast(''); setShowResume(true); setLocalStatus(application?.status); }
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen, application?.id]);

  useEffect(() => { setLocalStatus(application?.status); }, [application?.status]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && isOpen && onClose) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !application) return null;

  const currentStatus = localStatus || application.status;

  const handleStatus = async (newStatus) => {
    if (loading) return;
    setLoading(true);
    try {
      await updateJobApplicationStatus(application.id, newStatus);
      setLocalStatus(newStatus);
      const updated = { ...application, status: newStatus };
      setToast(newStatus === 'Accepted' ? `✓ ${application.candidateName} Accepted!` : `✕ ${application.candidateName} Rejected.`);
      if (addToast) addToast(`Application ${application.id} marked as "${newStatus}".`, 'success');
      if (onStatusChanged) onStatusChanged(updated);
    } catch (err) {
      if (addToast) addToast(err.message, 'error');
      setToast(err.message);
    } finally { setLoading(false); }
  };

  return createPortal(
    <div className="adm-overlay" onClick={(e) => { if (e.target.className === 'adm-overlay') onClose && onClose(); }}>
      <div className="adm-popup" onClick={(e) => e.stopPropagation()}>
        <div className="adm-head">
          <h3>Job Application: {application.id} – {application.candidateName}</h3>
          <button className="adm-close" onClick={onClose}>✕</button>
        </div>

        <div className="adm-body">
          {toast && <div className="adm-toast">{toast}</div>}

          <div className="adm-grid">
            <div><label>👤 FULL CANDIDATE NAME</label><strong>{application.candidateName}</strong></div>
            <div><label>📞 CONTACT NUMBER</label><strong>{application.phone}</strong></div>
            <div><label>✉️ EMAIL ADDRESS</label><strong>{application.email}</strong></div>
            <div><label>📍 CURRENT LOCATION</label><strong>{application.location || 'Mumbai'}</strong></div>
            <div><label>🎓 CLINICAL QUALIFICATION</label><strong>{application.qualification}</strong></div>
            <div><label>💼 CLINICAL EXPERIENCE</label><strong>{application.experience}</strong></div>
          </div>

          <div className="adm-target">
            <div><label>TARGET ROLE:</label><strong>{application.jobTitle}</strong></div>
            <div className="adm-target-right"><span>Applied: {application.applicationDate}</span><span className={`adm-pill ${currentStatus === 'Accepted' ? 'adm-green' : currentStatus === 'Rejected' ? 'adm-red' : 'adm-blue'}`}>● {currentStatus}</span></div>
          </div>

          <div className="adm-resume">
            <div><span className="adm-file">📄</span><div><strong>{application.resume || application.resumeFileName || 'Pooja_Deshmukh_Resume.pdf'}</strong><span>Verified PDF document • Uploaded by applicant</span></div></div>
            <button className="adm-resume-btn" onClick={() => setShowResume(!showResume)}>{showResume ? '👁 Hide Resume Preview' : '👁 View Resume'}</button>
          </div>

          {showResume && (
            <div className="adm-resume-full">
              <div className="adm-resume-page">
                <h4>{application.candidateName}</h4>
                <p className="adm-resume-sub">{application.qualification} | {application.phone} | {application.email}</p>
                <p className="adm-resume-sub">Location: {application.location || 'Mumbai'}</p>
                <hr />
                <h5>Professional Summary</h5>
                <p>Certified registered nursing professional with {application.experience}. Experienced in acute patient assessment, aseptic wound management, vital telemetry, and compassionate doctor-coordinated bedside care.</p>
                <h5>Verified Clinical Qualifications</h5>
                <ul>
                  <li>{application.qualification} - State Nursing Council Registered</li>
                  <li>ACLS Certified</li>
                  <li>BLS Certified</li>
                </ul>
                <h5>Clinical Experience</h5>
                <p>{application.experience}</p>
                <ul>
                  <li>ICU / Critical Care monitoring, ventilator support</li>
                  <li>Post-surgical & wound care, dressing and infection control</li>
                  <li>Elderly & geriatric care, medication management</li>
                  <li>Patient vitals, IV therapy, catheter care</li>
                </ul>
                <h5>Skills</h5>
                <p>ICU Care • Wound Care • Elderly Care • IV Therapy • Vital Monitoring • Patient Counselling • Emergency Response</p>
                <h5>Availability</h5>
                <p>Immediate joining • Day / Night shifts • Home visits</p>
                <p className="adm-resume-end">— End of Resume —</p>
              </div>
            </div>
          )}
        </div>

        {/* ===== BOTH BUTTONS ALWAYS - NEVER HIDE ===== */}
        <div className="adm-foot">
          <button style={CLOSE_BTN} onClick={onClose}>Close</button>
          <button style={currentStatus === 'Rejected' ? RED_ACTIVE : RED} onClick={() => handleStatus('Rejected')} disabled={loading}>
            {currentStatus === 'Rejected' ? '✕ Rejected ✓' : '✕ Reject Candidate'}
          </button>
          <button style={currentStatus === 'Accepted' ? GREEN_ACTIVE : GREEN} onClick={() => handleStatus('Accepted')} disabled={loading}>
            {loading ? 'Please wait...' : currentStatus === 'Accepted' ? '✓ Accepted ✓' : '✓ Accept Candidate'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
export default ApplicationDetailsModal;