import React from 'react';
import { Activity } from 'lucide-react';

/** Title of the set-new-password page. */
export function ResetPasswordHeader() {
  return (
    <div className="login-header">
      <div className="login-logo-wrap">
        <Activity size={22} className="logo-icon" />
      </div>
      <h2>Set a new password</h2>
      <p>Choose a password you do not use on other websites.</p>
    </div>
  );
}

export default ResetPasswordHeader;
