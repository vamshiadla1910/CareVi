import React from 'react';
import { SYMBOLS } from '../../../../app/config/symbols';
import './AdminPasswordModal.css';

/** Change password pop-up. */
export function AdminPasswordModal({ changePassword, pwd, pwdError, pwdSaving, setPwd, setShowPassword }) {
  return (
    <div className="ap-overlay" onClick={() => setShowPassword(false)}>
      <div className="ap-modal ap-modal-small" onClick={(e) => e.stopPropagation()}>
        <div className="ap-modal-head"><h3>Change Password</h3><button type="button" className="ap-close" onClick={() => setShowPassword(false)}>{SYMBOLS.CLOSE}</button></div>
        <form onSubmit={changePassword}>
          <div className="ap-form-grid ap-form-one">
            <label>Current Password <span>*</span><input type="password" value={pwd.current} onChange={(e) => setPwd({ ...pwd, current: e.target.value })} placeholder="Enter current password" /></label>
            <label>New Password <span>*</span><input type="password" value={pwd.next} onChange={(e) => setPwd({ ...pwd, next: e.target.value })} placeholder="Min 8 characters" /></label>
            <label>Confirm New Password <span>*</span><input type="password" value={pwd.confirm} onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })} placeholder="Re-enter new password" /></label>
          </div>
          {pwdError && <p className="ap-error">{pwdError}</p>}
          <div className="ap-form-actions"><button type="button" className="ap-cancel" onClick={() => setShowPassword(false)}>Cancel</button><button type="submit" className="ap-save" disabled={pwdSaving}>{pwdSaving ? 'Updating…' : 'Update Password'}</button></div>
        </form>
      </div>
    </div>
  );
}

export default AdminPasswordModal;
