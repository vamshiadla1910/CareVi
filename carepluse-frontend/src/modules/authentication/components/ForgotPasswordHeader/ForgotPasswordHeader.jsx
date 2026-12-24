import React from 'react';
import { Activity } from 'lucide-react';

/** Title of the forgot-password page. */
export function ForgotPasswordHeader({ admin }) {
  return (
    <div className="login-header">
      <div className="login-logo-wrap">
        <Activity size={22} className="logo-icon" />
      </div>
      <h2>{admin ? 'Reset Admin Password' : 'Reset Password'}</h2>
      <p>Enter your registered email and choose a new password.</p>
    </div>
  );
}

export default ForgotPasswordHeader;
