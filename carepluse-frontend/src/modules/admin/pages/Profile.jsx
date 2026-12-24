import React from 'react';
import AdminProfileDetails from '../components/AdminProfileDetails/AdminProfileDetails';
import AdminProfileEditModal from '../components/AdminProfileEditModal/AdminProfileEditModal';
import AdminPasswordModal from '../components/AdminPasswordModal/AdminPasswordModal';
import './Profile.css';
import { useProfile } from '../data/useProfile';

export default function Profile() {
  const {
    changePassword,
    edit,
    handlePhotoChange,
    logout,
    openEdit,
    photoBusy,
    photoError,
    photoInputRef,
    profile,
    profileLoading,
    pwd,
    pwdError,
    pwdSaving,
    saveProfile,
    savedMsg,
    saving,
    setEdit,
    setPhotoError,
    setPwd,
    setPwdError,
    setShowEdit,
    setShowPassword,
    showEdit,
    showPassword,
    signInChanged,
  } = useProfile();

  return (
    <div className="ap-page">
      <h1 className="ap-title">Administrator Profile &amp; Governance</h1>
      <p className="ap-sub">Manage your verified clinical identity, contact details, and account security.</p>
      {profileLoading && <p className="ap-sub" role="status">Loading your latest profile…</p>}
      {savedMsg && <div className="ap-saved">{savedMsg}</div>}

      <AdminProfileDetails logout={logout} openEdit={openEdit} profile={profile} setPwd={setPwd} setPwdError={setPwdError} setShowPassword={setShowPassword} />

      {/* EDIT PROFILE */}
      {showEdit && (
        <AdminProfileEditModal edit={edit} handlePhotoChange={handlePhotoChange} photoBusy={photoBusy} photoError={photoError} photoInputRef={photoInputRef} saveProfile={saveProfile} saving={saving} setEdit={setEdit} setPhotoError={setPhotoError} setShowEdit={setShowEdit} signInChanged={signInChanged} />
      )}

      {/* PASSWORD */}
      {showPassword && (
        <AdminPasswordModal changePassword={changePassword} pwd={pwd} pwdError={pwdError} pwdSaving={pwdSaving} setPwd={setPwd} setShowPassword={setShowPassword} />
      )}
    </div>
  );
}
