import React from 'react';
import './UserProfileBanner.css';

/** Page title banner. */
export function UserProfileBanner({ profileLoading }) {
  return (
    <div className="profile-hero-banner">
      <div className="profile-header-meta">
        <span className="section-badge">Patient Portal</span>
        <h1>My Patient Account & Profile</h1>
        <p>Manage your personal contact details, verified address for nurse visits, and active bookings.</p>
        {profileLoading && <p className="profile-loading-note" role="status">Loading your latest profile…</p>}
      </div>
    </div>
  );
}

export default UserProfileBanner;
