import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './NurseHeader.css';

export default function NurseHeader() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Title changes with clicked menu - no double name
  let title = 'Nurse Dashboard Overview';
  if (pathname.includes('assigned-patients')) title = 'Assigned Patient Details';
  else if (pathname.includes('profile')) title = 'My Profile';

  return (
    <header className="nl-header">
      <div className="nl-header-left">
        <h1>{title}</h1>
        <p className="nl-live">● ACTIVE CLINICAL DUTY (ON SHIFT)</p>
      </div>
      <div className="nl-header-right">
        <span className="nl-shift">◷ Day Shift (8 AM - 8 PM)</span>
        <button type="button" className="nl-header-user" onClick={() => navigate('/nurse/profile')}>
          <img src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=100&h=100&fit=crop&crop=face" alt="Rajesh" />
          <span><b>Staff Nurse Rajesh K.</b><small>CP-AGT-01</small></span>
        </button>
        <button type="button" className="nl-logout-icon" title="Sign Out" onClick={() => navigate('/')}>↩</button>
      </div>
    </header>
  );
}