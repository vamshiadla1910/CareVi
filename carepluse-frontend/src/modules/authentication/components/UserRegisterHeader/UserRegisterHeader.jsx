import React from 'react';
import { Activity } from 'lucide-react';

/** Logo, title and subtitle of the registration page. */
export function UserRegisterHeader() {
  return (
    <div className="register-header">
                <div className="register-logo-wrap">
                  <Activity size={26} className="logo-icon" />
                </div>
                <h2>Create Your CarePulse Account</h2>
                <p>Book nursing care, follow visits, and request replacements.</p>
              </div>
  );
}

export default UserRegisterHeader;
