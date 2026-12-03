import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import './AdminSidebar.css';

const MENU = [
  { to: '/admin/overview', label: 'Overview' },
  { to: '/admin/patients', label: 'Patient Details' },
  { to: '/admin/ratings', label: 'Ratings' },
  { to: '/admin/nurse-change-requests', label: 'Nurse Change Requests' },
  { to: '/admin/job-applications', label: 'Job Applications' },
  { to: '/admin/new-nurse', label: 'New Nurse' },
  { to: '/admin/profile', label: 'Profile' },
];

export default function AdminSidebar({ onClose }) {
  const navigate = useNavigate();
  const signOut = () => {
    if (window.confirm('Are you sure you want to sign out?')) {
      localStorage.clear();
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
          <img
            className="as-bottom-avatar"
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=100&h=100&fit=crop&crop=face"
            alt="Sister Dr. Shalini Mukherjee"
          />
        </span>
        <div className="as-bottom-text">
          <b>Sister Dr. Shalini Mukh...</b>
          <small>admin</small>
        </div>
      </div>

      <button type="button" className="as-signout" onClick={signOut}>
        → Sign Out
      </button>
    </aside>
  );
}