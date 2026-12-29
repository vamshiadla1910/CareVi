import React from 'react';
import './ResetPasswordHeader.css';

/** Title of the set-new-password page. */
export function ResetPasswordHeader() {
  return (
    <div className="login-header">
      <div className="login-logo-wrap">
        <img src="/assets/images/carevi-logo.png" alt="CareVi" className="auth-brand-logo" />
      </div>
      <h2>Set a new password</h2>
      <p>Choose a password you do not use on other websites.</p>
    </div>
  );
}

export default ResetPasswordHeader;
