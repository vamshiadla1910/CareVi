import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, X } from 'lucide-react';
import { useAuth } from '../../../../context/AuthContext';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, resizeImageToDataUrl, getInitials } from '../../../../utils/image';
import { getAdminProfile } from '../../layout/adminProfile';
import { changePassword as changeAccountPassword } from '../../../../services/authService';
import './Profile.css';

// The signed-in admin account → the fields this page shows and edits
function toProfile(user) {
  const a = getAdminProfile(user);
  return {
    name: a.name,
    email: a.email,
    phone: a.phone,
    role: a.roleTitle || 'admin',
    division: a.department,
    memberSince: a.joinedDate,
    avatar: a.avatar || '',
    currentPassword: '',
  };
}

export default function Profile() {
  const navigate = useNavigate();
  const { user, updateProfile, refreshUser, logout: signOut } = useAuth();
  const profile = toProfile(user);
  const [profileLoading, setProfileLoading] = useState(true);

  // Always show the latest profile saved on the server (also after edits on another device)
  useEffect(() => {
    let active = true;
    refreshUser().finally(() => { if (active) setProfileLoading(false); });
    return () => { active = false; };
  }, [refreshUser]);
  const [showEdit, setShowEdit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [edit, setEdit] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const photoInputRef = useRef(null);
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' });
  const [pwdError, setPwdError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const openEdit = () => { setEdit(profile); setPhotoError(''); setShowEdit(true); };
  // Email and mobile are sign-in names, so changing either needs the current password
  const digitsOf = (v) => String(v || '').replace(/\D/g, '').slice(-10);
  const signInChanged = edit.email.trim().toLowerCase() !== String(profile.email || '').toLowerCase()
    || digitsOf(edit.phone) !== digitsOf(profile.phone);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow picking the same file again
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) { setPhotoError('Please choose a JPG, PNG or WEBP image'); return; }
    if (file.size > MAX_IMAGE_BYTES) { setPhotoError('Image must be 5 MB or smaller'); return; }
    setPhotoBusy(true);
    try {
      const avatar = await resizeImageToDataUrl(file);
      setEdit((p) => ({ ...p, avatar }));
      setPhotoError('');
    } catch (err) {
      setPhotoError(err.message);
    } finally {
      setPhotoBusy(false);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    if (!/^[A-Za-z .]{3,}$/.test(edit.name.trim())) return alert('Enter valid name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(edit.email.trim())) return alert('Enter valid email');
    if (!/^[6-9]\d{9}$/.test(edit.phone.replace(/\D/g, '').slice(-10))) return alert('Enter valid 10-digit phone');
    if (user?.role !== 'admin') { setPhotoError('Sign in with the admin account to change this profile'); return; }
    if (signInChanged && !edit.currentPassword) { setPhotoError('Enter your current password to change your email or phone number.'); return; }
    const digits = edit.phone.replace(/\D/g, '').slice(-10);
    setSaving(true);
    try {
      await updateProfile({
        name: edit.name.trim(),
        email: edit.email.trim(),
        phone: `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`,
        designation: edit.role, // job title text only — never changes the account's real role
        department: edit.division,
        avatar: edit.avatar,
        ...(signInChanged ? { currentPassword: edit.currentPassword } : {}),
      });
      setShowEdit(false);
      setSavedMsg('Profile updated successfully ✓');
      setTimeout(() => setSavedMsg(''), 3000);
    } catch (err) {
      setPhotoError(err.message || 'Could not save your profile');
    } finally {
      setSaving(false);
    }
  };

  const [pwdSaving, setPwdSaving] = useState(false);
  const changePassword = async (e) => {
    e.preventDefault();
    if (!pwd.current || !pwd.next || !pwd.confirm) { setPwdError('Fill all password fields'); return; }
    if (pwd.next.length < 8) { setPwdError('New password must be at least 8 characters'); return; }
    if (pwd.next !== pwd.confirm) { setPwdError('New password and confirm password do not match'); return; }
    setPwdError('');
    setPwdSaving(true);
    try {
      // Backend checks the current password, applies the password rules and signs out other devices
      await changeAccountPassword({ currentPassword: pwd.current, newPassword: pwd.next, confirmPassword: pwd.confirm });
      setPwd({ current: '', next: '', confirm: '' });
      setShowPassword(false);
      setSavedMsg('Password changed successfully ✓');
      setTimeout(() => setSavedMsg(''), 3000);
    } catch (err) {
      const fieldErrors = Object.values(err.errors || {}).flat().join(' ');
      setPwdError(fieldErrors || err.message || 'Could not change the password.');
    } finally {
      setPwdSaving(false);
    }
  };

  const logout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      // signs out only — keeps saved reviews, accounts and profile edits
      signOut();
      navigate('/admin/login', { replace: true });
    }
  };

  return (
    <div className="ap-page">
      <h1 className="ap-title">Administrator Profile &amp; Governance</h1>
      <p className="ap-sub">Manage your verified clinical identity, contact details, and account security.</p>
      {profileLoading && <p className="ap-sub" role="status">Loading your latest profile…</p>}
      {savedMsg && <div className="ap-saved">{savedMsg}</div>}

      <div className="ap-grid">
        {/* LEFT CARD */}
        <div className="ap-card ap-left">
          <div className="ap-avatar-wrap">
            {profile.avatar
              ? <img className="ap-avatar" src={profile.avatar} alt={profile.name} />
              : <span className="ap-avatar ap-avatar-initials" aria-hidden="true">{getInitials(profile.name)}</span>}
            <span className="ap-dot" />
          </div>
          <h3 className="ap-name">{profile.name}</h3>
          <span className="ap-role-badge">{profile.role}</span>
          <p className="ap-division">{profile.division}</p>
          <button type="button" className="ap-btn ap-btn-gradient" onClick={openEdit}>✎ Edit Profile</button>
          <button type="button" className="ap-btn ap-btn-outline" onClick={() => { setPwd({ current: '', next: '', confirm: '' }); setPwdError(''); setShowPassword(true); }}>🔒 Change Password</button>
          <button type="button" className="ap-btn ap-btn-red" onClick={logout}>→ Log Out</button>
        </div>

        {/* RIGHT SIDE */}
        <div className="ap-right">
          <div className="ap-card">
            <h3 className="ap-card-title">Verified Contact &amp; Identity Information</h3>
            <div className="ap-info-grid">
              <div className="ap-info"><span className="ap-icon">👤</span><div><label>FULL NAME</label><b>{profile.name}</b></div></div>
              <div className="ap-info"><span className="ap-icon">✉</span><div><label>WORK EMAIL</label><b>{profile.email}</b></div></div>
              <div className="ap-info"><span className="ap-icon">📞</span><div><label>DIRECT PHONE</label><b>{profile.phone}</b></div></div>
              <div className="ap-info"><span className="ap-icon">🛡</span><div><label>ROLE DESIGNATION</label><b>{profile.role}</b></div></div>
              <div className="ap-info"><span className="ap-icon">🏥</span><div><label>CLINICAL DIVISION</label><b>{profile.division}</b></div></div>
              <div className="ap-info"><span className="ap-icon">📅</span><div><label>MEMBER SINCE</label><b>{profile.memberSince}</b></div></div>
            </div>
          </div>

          <div className="ap-card ap-privacy">
            <span className="ap-shield">🛡</span>
            <div>
              <h4>Administrative Access &amp; Patient Data Privacy</h4>
              <p>Your session is authenticated under ISO 27001 healthcare data confidentiality protocols. All actions taken in assigning agents or viewing patient records are timestamped in the audit log.</p>
            </div>
          </div>
        </div>
      </div>

      {/* EDIT PROFILE */}
      {showEdit && (
        <div className="ap-overlay" onClick={() => setShowEdit(false)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ap-modal-head"><h3>Edit Profile</h3><button type="button" className="ap-close" onClick={() => setShowEdit(false)}>✕</button></div>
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
      )}

      {/* PASSWORD */}
      {showPassword && (
        <div className="ap-overlay" onClick={() => setShowPassword(false)}>
          <div className="ap-modal ap-modal-small" onClick={(e) => e.stopPropagation()}>
            <div className="ap-modal-head"><h3>Change Password</h3><button type="button" className="ap-close" onClick={() => setShowPassword(false)}>✕</button></div>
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
      )}
    </div>
  );
}