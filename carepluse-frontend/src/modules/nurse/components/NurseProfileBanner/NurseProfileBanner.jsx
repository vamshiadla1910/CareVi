import React from 'react';
import { getInitials } from '../../../../utils/image';
import { SYMBOLS } from '../../../../app/config/symbols';
import './NurseProfileBanner.css';

/** Photo, name and the edit button. */
export function NurseProfileBanner({ openEdit, saved }) {
  return (
    <div className="nurse-profile-banner">
      <div className="nurse-banner-left">
        {saved.avatar ? (
          <img src={saved.avatar} alt={saved.name} className="nurse-banner-photo" />
        ) : (
          <span className="nurse-banner-photo nurse-banner-initials" aria-hidden="true">{getInitials(saved.name)}</span>
        )}
        <div>
          <div className="nurse-banner-badges">
            <span className="nurse-id-pill">{saved.nurseId}</span>
            <span className="nurse-role-pill">{SYMBOLS.SHIELD} Registered Clinical Staff Nurse</span>
            <span className="nurse-duty-pill">On Duty</span>
          </div>
          <h2>{saved.name}</h2>
          <p className="nurse-banner-sub">{saved.qualification} • {saved.specialization}</p>
          <div className="nurse-banner-stats">
            <span>{SYMBOLS.STAR} <b>4.9 / 5.0</b> Clinical Rating</span>
            <span>{SYMBOLS.MEDAL} <b>5 Years Experience</b></span>
            <span>{SYMBOLS.CLOCK_OUTLINE} <b>Morning / 12-Hour Day</b> Preferred Shift</span>
          </div>
        </div>
      </div>
      <button type="button" className="nurse-edit-btn" onClick={openEdit}>{SYMBOLS.EDIT} Edit Profile</button>
    </div>
  );
}

export default NurseProfileBanner;
