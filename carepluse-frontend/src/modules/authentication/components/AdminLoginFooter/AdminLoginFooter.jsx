import React from 'react';
import { ShieldCheck } from 'lucide-react';
import './AdminLoginFooter.css';

/** Note under the admin sign-in form. */
export function AdminLoginFooter() {
  return (
    <div className="login-footer-note">
      <ShieldCheck size={14} />
      <span>Authorized Clinical Supervisory Personnel Only</span>
    </div>
  );
}

export default AdminLoginFooter;
