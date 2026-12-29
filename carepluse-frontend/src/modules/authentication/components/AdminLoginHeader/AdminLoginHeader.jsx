import React from 'react';
import './AdminLoginHeader.css';

/** Admin portal title. */
export function AdminLoginHeader() {
  return (
    <div className="login-header">
      <div className="login-logo-wrap">
        <img src="/assets/images/carevi-logo.png" alt="CareVi" className="auth-brand-logo" />
      </div>
      <h1 className="login-title">CareVi Admin Portal</h1>
      <p className="login-subtitle">
        Secure clinical administration, patient workflow management, and agent allocation.
      </p>
    </div>
  );
}

export default AdminLoginHeader;
