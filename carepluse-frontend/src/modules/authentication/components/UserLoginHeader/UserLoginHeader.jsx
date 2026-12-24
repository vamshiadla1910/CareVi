import React from 'react';
import { Activity } from 'lucide-react';

/** Logo, title and subtitle of the sign-in page. */
export function UserLoginHeader() {
  return (
    <div className="login-header">
      <div className="login-logo-wrap">
        <Activity size={22} className="logo-icon" />
      </div>
      <h2>Sign In to CarePulse</h2>
      <p>Manage your care bookings and nurse shifts.</p>
    </div>
  );
}

export default UserLoginHeader;
