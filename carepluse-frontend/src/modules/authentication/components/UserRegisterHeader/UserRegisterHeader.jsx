import React from 'react';
import './UserRegisterHeader.css';

/** Logo, title and subtitle of the registration page. */
export function UserRegisterHeader() {
  return (
    <div className="register-header">
                <div className="register-logo-wrap">
                  <img src="/assets/images/carevi-logo.png" alt="CareVi" className="auth-brand-logo" />
                </div>
                <h2>Create Your CareVi Account</h2>
                <p>Book nursing care, follow visits, and request replacements.</p>
              </div>
  );
}

export default UserRegisterHeader;
