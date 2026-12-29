import React from 'react';
import { getInitials } from '../../../../utils/image';
import { Camera, X } from 'lucide-react';
import { SYMBOLS } from '../../../../app/config/symbols';
import './AdminProfileEditModal.css';

/** Edit profile pop-up. */
export function AdminProfileEditModal({ edit, handlePhotoChange, photoBusy, photoError, photoInputRef, saveProfile, saving, setEdit, setPhotoError, setShowEdit, signInChanged }) {
  return (
    <div className="ap-overlay" onClick={() => setShowEdit(false)}>
      <div className="ap-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ap-modal-head"><h3>Edit Profile</h3><button type="button" className="ap-close" onClick={() => setShowEdit(false)}>{SYMBOLS.CLOSE}</button></div>
        <form onSubmit={saveProfile}>
          <p className="ap-photo-label" id="adminPhotoLabel">Profile Photo</p>
          <div className="ap-photo-row" role="group" aria-labelledby="adminPhotoLabel">
            <button
              type="button"
              className="ap-photo-preview"
              onClick={() => photoInputRef.current?.click()}
              aria-label={edit.avatar ? 'Change profile photo' : 'Upload profile photo'}
              disabled={photoBusy}
            >
              {edit.avatar
                ? <img src={edit.avatar} alt="Profile photo preview" />
                : <span className="ap-photo-initials" aria-hidden="true">{getInitials(edit.name)}</span>}
              <span className="ap-photo-badge" aria-hidden="true"><Camera size={13} /></span>
            </button>
            <div className="ap-photo-actions">
              <div className="ap-photo-buttons">
                <button type="button" className="ap-photo-btn" onClick={() => photoInputRef.current?.click()} disabled={photoBusy}>
                  {photoBusy ? 'Processing…' : edit.avatar ? 'Change photo' : 'Upload photo'}
                </button>
                {edit.avatar && (
                  <button type="button" className="ap-photo-remove" onClick={() => { setEdit((p) => ({ ...p, avatar: '' })); setPhotoError(''); }}>
                    <X size={13} aria-hidden="true" /> Remove
                  </button>
                )}
              </div>
              <small className="ap-photo-hint">JPG, PNG or WEBP · max 5 MB</small>
            </div>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="ap-photo-input"
              onChange={handlePhotoChange}
              tabIndex={-1}
              aria-hidden="true"
            />
          </div>
          {photoError && <p className="ap-error" role="alert">{photoError}</p>}
          <div className="ap-form-grid">
            <label>Full Name <span>*</span><input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value.replace(/[^A-Za-z .]/g, '') })} placeholder="Enter full name" /></label>
            <label>Work Email <span>*</span><input type="email" value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} placeholder="Enter email" /></label>
            <label>Direct Phone <span>*</span><input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="10-digit phone" inputMode="numeric" /></label>
            <label>Role Designation <span>*</span><input value={edit.role} onChange={(e) => setEdit({ ...edit, role: e.target.value })} placeholder="e.g. admin" /></label>
            <label className="ap-full">Clinical Division <span>*</span><input value={edit.division} onChange={(e) => setEdit({ ...edit, division: e.target.value })} placeholder="e.g. Nursing Operations & Quality Assurance" /></label>
            <label className="ap-full">Member Since<input value={edit.memberSince} readOnly title="The date this account was created" /></label>
            {signInChanged && (
              <label className="ap-full">Current Password <span>*</span><input type="password" autoComplete="current-password" value={edit.currentPassword} onChange={(e) => setEdit({ ...edit, currentPassword: e.target.value })} placeholder="Needed to change your email or phone" /></label>
            )}
          </div>
          <div className="ap-form-actions"><button type="button" className="ap-cancel" onClick={() => setShowEdit(false)}>Cancel</button><button type="submit" className="ap-save" disabled={saving || photoBusy}>{saving ? 'Saving…' : 'Save Changes'}</button></div>
        </form>
      </div>
    </div>
  );
}

export default AdminProfileEditModal;
