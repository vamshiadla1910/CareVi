import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { changePassword } from '../../services/authService';
import './ChangePasswordCard.css';
import { VALIDATION_MESSAGES, PASSWORD_MIN_LENGTH } from '../../app/config/validation';
import { CHANGE_PASSWORD_MESSAGES, EMPTY_CHANGE_PASSWORD_FORM as EMPTY } from '../../app/config/changePassword';

/** Change the signed-in user's password. Other devices are signed out; this one stays signed in. */
export function ChangePasswordCard() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => { setForm((f) => ({ ...f, [key]: e.target.value })); setError(''); setDone(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) { setError(CHANGE_PASSWORD_MESSAGES.FILL_ALL); return; }
    if (form.newPassword.length < PASSWORD_MIN_LENGTH) { setError(VALIDATION_MESSAGES.NEW_PASSWORD_MIN_LENGTH); return; }
    if (form.newPassword !== form.confirmPassword) { setError(CHANGE_PASSWORD_MESSAGES.MISMATCH); return; }
    setSaving(true);
    try {
      const message = await changePassword(form);
      setForm(EMPTY);
      setOpen(false);
      setDone(message || CHANGE_PASSWORD_MESSAGES.DEFAULT_DONE);
    } catch (err) {
      const fieldErrors = Object.values(err.errors || {}).flat().join(' ');
      setError(fieldErrors || err.message || CHANGE_PASSWORD_MESSAGES.FAILED);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="cpw-card">
      <div className="cpw-head">
        <div className="cpw-title"><Lock size={18} /><h3>Password</h3></div>
        {!open && (
          <button type="button" className="cpw-btn cpw-btn-outline" onClick={() => { setOpen(true); setDone(''); }}>
            Change Password
          </button>
        )}
      </div>
      {done && <p className="cpw-success" role="status">{done} Other devices have been signed out.</p>}
      {open && (
        <form className="cpw-form" onSubmit={handleSubmit} noValidate>
          <label>Current Password
            <input type="password" autoComplete="current-password" value={form.currentPassword} onChange={set('currentPassword')} />
          </label>
          <label>New Password
            <input type="password" autoComplete="new-password" placeholder="At least 8 characters" value={form.newPassword} onChange={set('newPassword')} />
          </label>
          <label>Confirm New Password
            <input type="password" autoComplete="new-password" value={form.confirmPassword} onChange={set('confirmPassword')} />
          </label>
          {error && <p className="cpw-error" role="alert">{error}</p>}
          <div className="cpw-actions">
            <button type="button" className="cpw-btn cpw-btn-outline" onClick={() => { setOpen(false); setForm(EMPTY); setError(''); }}>Cancel</button>
            <button type="submit" className="cpw-btn cpw-btn-primary" disabled={saving}>{saving ? 'Updating…' : 'Update Password'}</button>
          </div>
        </form>
      )}
    </div>
  );
}

export default ChangePasswordCard;
