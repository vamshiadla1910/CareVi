import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './AdminHeader.css';

const TITLES = {
  '/admin/overview': ['Overview', 'CarePulse Clinical Portal > Overview'],
  '/admin/patients': ['Patient Details', 'CarePulse Clinical Portal > Patient Details'],
  '/admin/ratings': ['Ratings', 'CarePulse Clinical Portal > Ratings'],
  '/admin/nurse-change-requests': ['Nurse Change Requests', 'CarePulse Clinical Portal > Nurse Change Requests'],
  '/admin/job-applications': ['Nursing Recruitment Portal', 'CarePulse Clinical Portal > Nursing Recruitment Portal'],
  '/admin/settings': ['Settings', 'CarePulse Clinical Portal > Settings'],
  '/admin/profile': ['Profile', 'CarePulse Clinical Portal > Profile'],
};

export default function AdminHeader() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [title, sub] = TITLES[pathname] || ['Profile', 'CarePulse Clinical Portal > Profile'];

  return (
    <header className="ah-header">
      <div>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>

      <div className="ah-right">
        <button type="button" className="ah-preview" onClick={() => window.open('/', '_blank')}>
          ↗ Website Live Preview
        </button>
        <button type="button" className="ah-bell" aria-label="Notifications">🔔<span className="ah-dot" /></button>

        {/* ✅ TOP - UP PROFILE IMAGE */}
        <button type="button" className="ah-profile" onClick={() => navigate('/admin/profile')}>
          <span className="ah-avatar-ring">
            <img
              className="ah-avatar"
              src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=100&h=100&fit=crop&crop=face"
              alt="Sister Dr. Shalini Mukherjee"
            />
          </span>
          <span className="ah-profile-text">
            <b>Sister Dr. Shalini Mukherjee</b>
            <small>Chief Clinical Supervisor</small>
          </span>
          <span className="ah-arrow">⌄</span>
        </button>
      </div>
    </header>
  );
}