import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { getInitials } from '../../../utils/image';
import { getNurseProfile } from './nurseProfile';
import './NurseSidebar.css';

export default function NurseSidebar({ onClose }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const nurse = getNurseProfile(user);

  return (
    <aside className="nurse-sidebar">
      <button type="button" className="dash-close-btn" aria-label="Close menu" onClick={onClose}>
        <X size={20} aria-hidden="true" />
      </button>
      {/* TOP - LOGO WHITE CARD - SAME AS ADMIN */}
      <div className="nurse-side-top">
        <button type="button" className="nurse-logo-card" onClick={() => navigate('/nurse/overview')}>
          <span className="nurse-logo-icon">~</span>
          <span className="nurse-logo-text">
            <b>CarePulse</b>
            <small>NURSE PORTAL</small>
          </span>
          <span className="nurse-logo-arrow">‹</span>
        </button>

        <p className="nurse-side-label">NURSING DUTY</p>

        <nav className="nurse-side-menu">
          <NavLink to="/nurse/overview" className={({ isActive }) => `nurse-side-item ${isActive ? 'active' : ''}`}>
            Nurse Dashboard Overview
          </NavLink>
          <NavLink to="/nurse/assigned-patients" className={({ isActive }) => `nurse-side-item ${isActive ? 'active' : ''}`}>
            Assigned Patient Details
          </NavLink>
          <NavLink to="/nurse/profile" className={({ isActive }) => `nurse-side-item ${isActive ? 'active' : ''}`}>
            Profile
          </NavLink>
        </nav>
      </div>

      {/* BOTTOM - SAME AS ADMIN */}
      <div className="nurse-side-bottom">
        <button type="button" className="nurse-home-btn" onClick={() => navigate('/')}>
          ↗ CarePulse Home
        </button>

        <div className="nurse-side-profile">
          {nurse.avatar
            ? <img src={nurse.avatar} alt="" />
            : <span className="nurse-avatar-initials" aria-hidden="true">{getInitials(nurse.name)}</span>}
          <div>
            <b>{nurse.name}</b>
            <span>{nurse.nurseId}</span>
          </div>
        </div>

        <button type="button" className="nurse-signout" onClick={() => navigate('/')}>
          ← Sign Out
        </button>
      </div>
    </aside>
  );
}