import React from 'react';
import { Activity } from 'lucide-react';

/** Admin portal title. */
export function AdminLoginHeader() {
  return (
    <div className="login-header">
      <div className="login-logo-wrap">
        <Activity size={28} className="login-logo-icon" />
      </div>
      <h1 className="login-title">CarePulse Admin Portal</h1>
      <p className="login-subtitle">
        Secure clinical administration, patient workflow management, and agent allocation.
      </p>
    </div>
  );
}

export default AdminLoginHeader;
