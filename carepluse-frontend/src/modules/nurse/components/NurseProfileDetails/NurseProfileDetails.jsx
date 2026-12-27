import React from 'react';
import { SYMBOLS } from '../../../../app/config/symbols';
import './NurseProfileDetails.css';

/** Credentials and contact details. */
export function NurseProfileDetails({ saved }) {
  return (
    <div className="nurse-profile-grid">
      {/* LEFT - CREDENTIALS */}
      <div className="nurse-cred-card">
        <h3>Professional Clinical Credentials</h3>
        <p className="nurse-cred-sub">Official nursing license and clinical verification registered with CareVi.</p>
        <div className="nurse-cred-grid">
          <div><label>REGISTERED NAME</label><b>{saved.name}</b></div>
          <div><label>STAFF AGENT ID</label><b className="blue">{saved.nurseId}</b></div>
          <div><label>OFFICIAL EMAIL</label><b className="plain">{saved.email}</b></div>
          <div><label>CONTACT PHONE</label><b className="plain">{saved.phone}</b></div>
          <div><label>SPECIALIZATION</label><b>{saved.specialization}</b></div>
          <div><label>QUALIFICATIONS</label><b>{saved.qualification}</b></div>
          <div><label>CLINICAL DEPARTMENT</label><b>{saved.department}</b></div>
          <div><label>MEMBER SINCE</label><b>March 2024</b></div>
        </div>
      </div>
    
      {/* RIGHT - 2 CARDS STACKED */}
      <div className="nurse-right-col">
        <div className="nurse-compliance-card">
          <h3>{SYMBOLS.CHECK} Clinical Compliance</h3>
          <ul>
            <li>{SYMBOLS.CHECK} Background Verified &amp; Police Cleared</li>
            <li>{SYMBOLS.CHECK} State Nursing Council Reg. Valid</li>
            <li>{SYMBOLS.CHECK} BLS / ACLS Emergency Life Support Active</li>
            <li>{SYMBOLS.CHECK} Annual Infection Control Audit Passed</li>
          </ul>
        </div>
    
        <div className="nurse-session-card">
          <h3>Portal Session</h3>
          <p>Log out when your shift is completed or when stepping away from a shared device.</p>
          <button type="button" className="nurse-signout-btn">{SYMBOLS.ARROW_RETURN} Sign Out from Portal</button>
        </div>
      </div>
    </div>
  );
}

export default NurseProfileDetails;
