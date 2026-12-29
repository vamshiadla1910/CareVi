import React from 'react';
import './ForgotPasswordHeader.css';

/** Title of the forgot-password page. */
export function ForgotPasswordHeader({ admin }) {
  return (
    <div className="login-header">
      <div className="login-logo-wrap">
        <img src="/assets/images/carevi-logo.png" alt="CareVi" className="auth-brand-logo" />
      </div>
      <h2>{admin ? 'Reset Admin Password' : 'Reset Password'}</h2>
      <p>Enter your registered email and we will send you a password reset link.</p>
    </div>
  );
}

export default ForgotPasswordHeader;
