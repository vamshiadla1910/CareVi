import React from 'react';
import Modal from '../../../../../components/Shared/Modal/Modal';
import Button from '../../../../../components/Button/Button';
import { getInitials } from '../../../../../utils/image';
import { Camera, X } from 'lucide-react';
import './UserProfileEditModal.css';

/** Edit profile pop-up. */
export function UserProfileEditModal({ formData, handlePhotoChange, handleSaveProfile, isEditModalOpen, loading, phoneChanged, photoBusy, photoError, photoInputRef, setFormData, setIsEditModalOpen, setPhotoError }) {
  return (
    <Modal
      isOpen={isEditModalOpen}
      onClose={() => setIsEditModalOpen(false)}
      title="Edit Patient Profile"
      maxWidth="500px"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={() => setIsEditModalOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSaveProfile} loading={loading}>
            Save Changes
          </Button>
        </>
      }
    >
      <form onSubmit={handleSaveProfile} className="edit-profile-form">
        <div className="form-group">
          <label>Full Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="form-input"
            required
          />
        </div>
    
        <div className="form-group">
          <label>Phone Number</label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="form-input"
            required
          />
        </div>
    
        {phoneChanged && (
          <div className="form-group">
            <label htmlFor="profileCurrentPassword">Current Password (needed to change your mobile number)</label>
            <input
              id="profileCurrentPassword"
              type="password"
              autoComplete="current-password"
              value={formData.currentPassword}
              onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
              className="form-input"
              required
            />
          </div>
        )}
    
        <div className="form-group">
          <label>Residence Address (for nurse dispatch)</label>
          <textarea
            rows="3"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="form-textarea"
            required
          />
        </div>
    
        <div className="form-group">
          <label id="editPhotoLabel">Profile Photo</label>
          <div className="edit-photo-row" aria-labelledby="editPhotoLabel" role="group">
            <button
              type="button"
              className="edit-photo-preview"
              onClick={() => photoInputRef.current?.click()}
              aria-label={formData.avatar ? 'Change profile photo' : 'Upload profile photo'}
              disabled={photoBusy}
            >
              {formData.avatar ? (
                <img src={formData.avatar} alt="Profile photo preview" />
              ) : (
                <span className="edit-photo-initials" aria-hidden="true">{getInitials(formData.name)}</span>
              )}
              <span className="edit-photo-badge" aria-hidden="true"><Camera size={13} /></span>
            </button>
    
            <div className="edit-photo-actions">
              <div className="edit-photo-buttons">
                <button
                  type="button"
                  className="edit-photo-btn"
                  onClick={() => photoInputRef.current?.click()}
                  disabled={photoBusy}
                >
                  {photoBusy ? 'Processing…' : formData.avatar ? 'Change photo' : 'Upload photo'}
                </button>
                {formData.avatar && (
                  <button
                    type="button"
                    className="edit-photo-remove"
                    onClick={() => { setFormData((prev) => ({ ...prev, avatar: '' })); setPhotoError(''); }}
                  >
                    <X size={13} aria-hidden="true" /> Remove
                  </button>
                )}
              </div>
              <small className="edit-photo-hint">JPG, PNG or WEBP · max 5 MB</small>
            </div>
    
            <input
              ref={photoInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="edit-photo-input"
              onChange={handlePhotoChange}
              tabIndex={-1}
              aria-hidden="true"
            />
          </div>
          {photoError && <span className="edit-photo-error" role="alert">{photoError}</span>}
        </div>
      </form>
    </Modal>
  );
}

export default UserProfileEditModal;
