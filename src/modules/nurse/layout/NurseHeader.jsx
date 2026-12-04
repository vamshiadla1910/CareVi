import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { getInitials } from '../../../utils/image';
import { getNurseProfile } from './nurseProfile';
import './NurseHeader.css';

export default function NurseHeader({ menuOpen, onMenu }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user } = useAuth();
  const nurse = getNurseProfile(user);

  // Title changes with clicked menu - no double name
  let title = 'Nurse Dashboard Overview';
  if (pathname.includes('assigned-patients')) title = 'Assigned Patient Details';
  else if (pathname.includes('profile')) title = 'My Profile';

  return (
    <header className="nl-header">
      <button
        type="button"
        className="dash-menu-btn"
        aria-label="Open menu"
        aria-expanded={menuOpen}
        onClick={onMenu}
      >
        <Menu size={22} aria-hidden="true" />
      </button>
      <div className="nl-header-left">
        <h1>{title}</h1>
        <p className="nl-live">● ACTIVE CLINICAL DUTY (ON SHIFT)</p>
      </div>
      <div className="nl-header-right">
        <span className="nl-shift">◷ Day Shift (8 AM - 8 PM)</span>
        <button type="button" className="nl-header-user" onClick={() => navigate('/nurse/profile')}>
          {nurse.avatar
            ? <img src={nurse.avatar} alt="" />
            : <span className="nurse-avatar-initials" aria-hidden="true">{getInitials(nurse.name)}</span>}
          <span><b>{nurse.name}</b><small>{nurse.nurseId}</small></span>
        </button>
        <button type="button" className="nl-logout-icon" title="Sign Out" onClick={() => navigate('/')}>↩</button>
      </div>
    </header>
  );
}