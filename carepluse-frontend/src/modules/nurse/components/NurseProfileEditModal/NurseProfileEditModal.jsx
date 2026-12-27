import React from 'react';
import { getInitials } from '../../../../utils/image';
import { Camera, X } from 'lucide-react';
import { SYMBOLS } from '../../../../app/config/symbols';
import './NurseProfileEditModal.css';

/** Edit profile pop-up. */
export function NurseProfileEditModal({ form, handlePhotoChange, onChange, onSave, photoBusy, photoError, photoInputRef, saving, setEditOpen, setForm, setPhotoError }) {
  return (
    <div className="nurse-overlay" onClick={() => setEditOpen(false)}>
      <form className="nurse-modal" onClick={(e) => e.stopPropagation()} onSubmit={onSave}>
        <div className="nurse-modal-head">
          <h3>Edit Profile</h3>
          <button type="button" className="nurse-close" onClick={() => setEditOpen(false)} aria-label="Close">{SYMBOLS.CLOSE}</button>
        </div>
    
        <label id="nursePhotoLabel">Profile Photo</label>
        <div className="nurse-photo-row" role="group" aria-labelledby="nursePhotoLabel">
          <button
            type="button"
            className="nurse-photo-preview"
            onClick={() => photoInputRef.current?.click()}
            aria-label={form.avatar ? "Change profile photo" : "Upload profile photo"}
            disabled={photoBusy}
          >
            {form.avatar ? (
              <img src={form.avatar} alt="Profile photo preview" />
            ) : (
              <span className="nurse-photo-initials" aria-hidden="true">{getInitials(form.name)}</span>
            )}
            <span className="nurse-photo-badge" aria-hidden="true"><Camera size={13} /></span>
          </button>
          <div className="nurse-photo-actions">
            <div className="nurse-photo-buttons">
              <button type="button" className="nurse-photo-btn" onClick={() => photoInputRef.current?.click()} disabled={photoBusy}>
                {photoBusy ? "Processing…" : form.avatar ? "Change photo" : "Upload photo"}
              </button>
              {form.avatar && (
                <button type="button" className="nurse-photo-remove" onClick={() => { setForm((p) => ({ ...p, avatar: "" })); setPhotoError(""); }}>
                  <X size={13} aria-hidden="true" /> Remove
                </button>
              )}
            </div>
            <small className="nurse-photo-hint">JPG, PNG or WEBP · max 5 MB</small>
          </div>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="nurse-photo-input"
            onChange={handlePhotoChange}
            tabIndex={-1}
            aria-hidden="true"
          />
        </div>
        {photoError && <span className="nurse-photo-error" role="alert">{photoError}</span>}
    
        <label>Full Name</label>
        <input name="name" value={form.name} onChange={onChange} required />
        <label>Official Email</label>
        <input name="email" type="email" value={form.email} onChange={onChange} required />
        <label>Contact Phone</label>
        <input name="phone" value={form.phone} onChange={onChange} required />
        <label>Specialization</label>
        <input name="specialization" value={form.specialization} onChange={onChange} />
        <label>Qualifications</label>
        <input name="qualification" value={form.qualification} onChange={onChange} />
        <label>Clinical Department</label>
        <input name="department" value={form.department} onChange={onChange} />
        <div className="nurse-modal-actions">
          <button type="button" className="nurse-cancel" onClick={() => setEditOpen(false)}>Cancel</button>
          <button type="submit" className="nurse-save" disabled={saving || photoBusy}>{saving ? "Saving…" : "Save Changes"}</button>
        </div>
      </form>
    </div>
  );
}

export default NurseProfileEditModal;
