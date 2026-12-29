import React from 'react';
import { getInitials } from '../../../../utils/image';
import { SYMBOLS } from '../../../../app/config/symbols';
import './AdminProfileDetails.css';

/** Profile card and account details. */
export function AdminProfileDetails({ logout, openEdit, profile, setPwd, setPwdError, setShowPassword }) {
  return (
    <div className="ap-grid">
      {/* LEFT CARD */}
      <div className="ap-card ap-left">
        <div className="ap-avatar-wrap">
          {profile.avatar
            ? <img className="ap-avatar" src={profile.avatar} alt={profile.name} />
            : <span className="ap-avatar ap-avatar-initials" aria-hidden="true">{getInitials(profile.name)}</span>}
          <span className="ap-dot" />
        </div>
        <h3 className="ap-name">{profile.name}</h3>
        <span className="ap-role-badge">{profile.role}</span>
        <p className="ap-division">{profile.division}</p>
        <button type="button" className="ap-btn ap-btn-gradient" onClick={openEdit}>{SYMBOLS.EDIT} Edit Profile</button>
        <button type="button" className="ap-btn ap-btn-outline" onClick={() => { setPwd({ current: '', next: '', confirm: '' }); setPwdError(''); setShowPassword(true); }}>{SYMBOLS.LOCK} Change Password</button>
        <button type="button" className="ap-btn ap-btn-red" onClick={logout}>{SYMBOLS.ARROW_RIGHT} Log Out</button>
      </div>
    
      {/* RIGHT SIDE */}
      <div className="ap-right">
        <div className="ap-card">
          <h3 className="ap-card-title">Verified Contact &amp; Identity Information</h3>
          <div className="ap-info-grid">
            <div className="ap-info"><span className="ap-icon">{SYMBOLS.USER}</span><div><label>FULL NAME</label><b>{profile.name}</b></div></div>
            <div className="ap-info"><span className="ap-icon">{SYMBOLS.EMAIL}</span><div><label>WORK EMAIL</label><b>{profile.email}</b></div></div>
            <div className="ap-info"><span className="ap-icon">{SYMBOLS.PHONE}</span><div><label>DIRECT PHONE</label><b>{profile.phone}</b></div></div>
            <div className="ap-info"><span className="ap-icon">{SYMBOLS.SHIELD}</span><div><label>ROLE DESIGNATION</label><b>{profile.role}</b></div></div>
            <div className="ap-info"><span className="ap-icon">{SYMBOLS.HOSPITAL}</span><div><label>CLINICAL DIVISION</label><b>{profile.division}</b></div></div>
            <div className="ap-info"><span className="ap-icon">{SYMBOLS.CALENDAR}</span><div><label>MEMBER SINCE</label><b>{profile.memberSince}</b></div></div>
          </div>
        </div>
    
        <div className="ap-card ap-privacy">
          <span className="ap-shield">{SYMBOLS.SHIELD}</span>
          <div>
            <h4>Administrative Access &amp; Patient Data Privacy</h4>
            <p>Your session is authenticated under ISO 27001 healthcare data confidentiality protocols. All actions taken in assigning agents or viewing patient records are timestamped in the audit log.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminProfileDetails;
