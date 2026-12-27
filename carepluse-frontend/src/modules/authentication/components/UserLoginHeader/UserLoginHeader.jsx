import React from 'react';
import './UserLoginHeader.css';

/** Logo, title and subtitle of the sign-in page. */
export function UserLoginHeader() {
  return (
    <div className="login-header">
      <div className="login-logo-wrap">
        <img src="/assets/images/carevi-logo.png" alt="CareVi" className="auth-brand-logo" />
      </div>
      <h2>Sign In to CareVi</h2>
      <p>Manage your care bookings and nurse shifts.</p>
    </div>
  );
}

export default UserLoginHeader;
