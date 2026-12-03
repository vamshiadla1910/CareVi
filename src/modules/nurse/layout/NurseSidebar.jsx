import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import './NurseSidebar.css';

export default function NurseSidebar({ onClose }) {
  const navigate = useNavigate();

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
          <img src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=100&h=100&fit=crop&crop=face" alt="Rajesh K." />
          <div>
            <b>Staff Nurse Rajesh K.</b>
            <span>CP-AGT-01</span>
          </div>
        </div>

        <button type="button" className="nurse-signout" onClick={() => navigate('/')}>
          ← Sign Out
        </button>
      </div>
    </aside>
  );
}