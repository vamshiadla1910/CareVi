import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { getInitials } from '../../../utils/image';
import { getAdminProfile } from './adminProfile';
import './AdminSidebar.css';

const MENU = [
  { to: '/admin/dashboard', label: 'Overview' },
  { to: '/admin/patients', label: 'Patient Details' },
  { to: '/admin/ratings', label: 'Ratings' },
  { to: '/admin/nurse-change-requests', label: 'Nurse Change Requests' },
  { to: '/admin/job-applications', label: 'Job Applications' },
  { to: '/admin/new-nurse', label: 'New Nurse' },
  { to: '/admin/profile', label: 'Profile' },
];

export default function AdminSidebar({ onClose }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const admin = getAdminProfile(user);
  const signOut = () => {
    if (window.confirm('Are you sure you want to sign out?')) {
      // signs out only — keeps saved reviews, accounts and profile edits
      logout();
      navigate('/admin/login');
    }
  };

  return (
    <aside className="as-sidebar">
      <button type="button" className="dash-close-btn" aria-label="Close menu" onClick={onClose}>
        <X size={20} aria-hidden="true" />
      </button>
      <div className="as-logo">
        <span className="as-logo-icon">〰</span>
        <div className="as-logo-text">
          <b>CarePulse</b>
          <small>CLINICAL ADMIN</small>
        </div>
        <span className="as-collapse">‹</span>
      </div>

      <p className="as-section">CLINICAL OPERATIONS</p>

      <nav className="as-nav">
        {MENU.map((m) => (
          <NavLink key={m.to} to={m.to} className={({ isActive }) => 'as-link' + (isActive ? ' as-active' : '')}>
            {m.label}
          </NavLink>
        ))}
      </nav>

      <div className="as-spacer" />

      <button type="button" className="as-web-btn" onClick={() => window.open('/', '_blank')}>
        ↗ View Public Website
      </button>

      <div className="as-bottom-profile" onClick={() => navigate('/admin/profile')}>
        <span className="as-avatar-ring">
          {admin.avatar
            ? <img className="as-bottom-avatar" src={admin.avatar} alt="" />
            : <span className="as-bottom-avatar admin-avatar-initials" aria-hidden="true">{getInitials(admin.name)}</span>}
        </span>
        <div className="as-bottom-text">
          <b>{admin.name}</b>
          <small>admin</small>
        </div>
      </div>

      <button type="button" className="as-signout" onClick={signOut}>
        → Sign Out
      </button>
    </aside>
  );
}