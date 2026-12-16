import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../../context/AuthContext';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, resizeImageToDataUrl, getInitials } from '../../../../utils/image';
import { useNotification } from '../../../../context/NotificationContext';
import Card from '../../../../components/Shared/Card/Card';
import Button from '../../../../components/Button/Button';
import Modal from '../../../../components/Shared/Modal/Modal';
import ChangePasswordCard from '../../../../components/ChangePassword/ChangePasswordCard';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Edit3,
  LogOut,
  Camera,
  X
} from 'lucide-react';
import './UserProfile.css';

export function UserProfile() {
  const { user, updateProfile, refreshUser, role, logout } = useAuth();
  const [profileLoading, setProfileLoading] = useState(true);

  // Always show the latest profile saved on the server (also after edits on another device)
  useEffect(() => {
    let active = true;
    refreshUser().finally(() => { if (active) setProfileLoading(false); });
    return () => { active = false; };
  }, [refreshUser]);
  const { addToast } = useNotification();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    addToast('You have been logged out.', 'success');
    navigate('/', { replace: true });
  };

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || user?.fullName || '',
    phone: user?.phone || '',
    address: user?.address || '',
    avatar: user?.avatar || '',
    currentPassword: '',
  });
  // The mobile number is a sign-in name, so changing it needs the current password
  const digits = (v) => String(v || '').replace(/\D/g, '').slice(-10);
  const phoneChanged = digits(formData.phone) !== digits(user?.phone);
  const [loading, setLoading] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const photoInputRef = useRef(null);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow picking the same file again
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setPhotoError('Please choose a JPG, PNG or WEBP image');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setPhotoError('Image must be 5 MB or smaller');
      return;
    }
    setPhotoBusy(true);
    try {
      const avatar = await resizeImageToDataUrl(file);
      setFormData((prev) => ({ ...prev, avatar }));
      setPhotoError('');
    } catch (err) {
      setPhotoError(err.message);
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleOpenEdit = () => {
    setFormData({
      name: user?.name || user?.fullName || '',
      phone: user?.phone || '',
      address: user?.address || '',
      avatar: user?.avatar || '',
      currentPassword: '',
    });
    setPhotoError('');
    setIsEditModalOpen(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { currentPassword, ...profile } = formData;
      await updateProfile(phoneChanged ? { ...profile, currentPassword } : profile);
      addToast('Profile details updated successfully.', 'success');
      setIsEditModalOpen(false);
    } catch (err) {
      addToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-profile-page section-padding">
      <div className="container">
        <div className="profile-hero-banner">
          <div className="profile-header-meta">
            <span className="section-badge">Patient Portal</span>
            <h1>My Patient Account & Profile</h1>
            <p>Manage your personal contact details, verified address for nurse visits, and active bookings.</p>
            {profileLoading && <p className="profile-loading-note" role="status">Loading your latest profile…</p>}
          </div>
        </div>

        <div className="user-profile-grid">
          {/* Identity Card */}
          <Card className="user-identity-card">
            <div className="avatar-box">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user?.name || user?.fullName || 'User'}
                  className="user-profile-avatar"
                />
              ) : (
                <span
                  className="user-profile-avatar user-profile-avatar--initials"
                  role="img"
                  aria-label={user?.name || user?.fullName || 'User'}
                >
                  {getInitials(user?.name || user?.fullName)}
                </span>
              )}
              <span className="status-dot-online" title="Account Active" />
            </div>

            <h2 className="user-display-name">{user?.name || user?.fullName || ''}</h2>
            <span className="user-role-pill">{role ? role.toUpperCase() : 'PATIENT'}</span>
            <p className="user-member-since">CarePulse Member since {user?.joinedDate || ''}</p>

            <div className="user-id-actions">
              <Button
                variant="outline"
                size="sm"
                fullWidth
                onClick={handleOpenEdit}
                icon={Edit3}
                iconPosition="left"
              >
                Edit Profile
              </Button>
              <Button
                variant="outline"
                size="sm"
                fullWidth
                onClick={handleLogout}
                icon={LogOut}
                iconPosition="left"
                className="user-logout-btn"
              >
                Log Out
              </Button>
            </div>
          </Card>

          {/* Details & Quick Links */}
          <div className="user-details-col">
            <Card className="details-info-card">
              <div className="card-top-bar">
                <h3>Contact & Residence Information</h3>
                <Button variant="ghost" size="sm" onClick={handleOpenEdit} icon={Edit3}>
                  Edit
                </Button>
              </div>

              <div className="info-fields-grid">
                <div className="info-field">
                  <div className="icon-wrap">
                    <User size={18} />
                  </div>
                  <div>
                    <label>Full Name</label>
                    <strong>{user?.name || user?.fullName || ''}</strong>
                  </div>
                </div>

                <div className="info-field">
                  <div className="icon-wrap">
                    <Mail size={18} />
                  </div>
                  <div>
                    <label>Email Address</label>
                    <strong>{user?.email || ''}</strong>
                  </div>
                </div>

                <div className="info-field">
                  <div className="icon-wrap">
                    <Phone size={18} />
                  </div>
                  <div>
                    <label>Contact Phone</label>
                    <strong>{user?.phone || ''}</strong>
                  </div>
                </div>

                <div className="info-field info-field-full">
                  <div className="icon-wrap">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <label>Registered Nurse Dispatch Address</label>
                    <p className="address-text">
                      {user?.address || 'Not added yet. Click Edit to add your address.'}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <ChangePasswordCard />
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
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
    </div>
  );
}

export default UserProfile;
