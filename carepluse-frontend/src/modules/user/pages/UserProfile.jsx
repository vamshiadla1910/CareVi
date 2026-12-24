import React from 'react';
import UserProfileBanner from '../components/UserProfileBanner/UserProfileBanner';
import UserIdentityCard from '../components/UserIdentityCard/UserIdentityCard';
import UserProfileDetails from '../components/UserProfileDetails/UserProfileDetails';
import UserProfileEditModal from '../components/UserProfileEditModal/UserProfileEditModal';
import './UserProfile.css';
import { useUserProfile } from '../data/useUserProfile';

export function UserProfile() {
  const {
    formData,
    handleLogout,
    handleOpenEdit,
    handlePhotoChange,
    handleSaveProfile,
    isEditModalOpen,
    loading,
    phoneChanged,
    photoBusy,
    photoError,
    photoInputRef,
    profileLoading,
    role,
    setFormData,
    setIsEditModalOpen,
    setPhotoError,
    user,
  } = useUserProfile();

  return (
    <div className="user-profile-page section-padding">
      <div className="container">
        <UserProfileBanner profileLoading={profileLoading} />

        <div className="user-profile-grid">
          {/* Identity Card */}
          <UserIdentityCard handleLogout={handleLogout} handleOpenEdit={handleOpenEdit} role={role} user={user} />

          {/* Details & Quick Links */}
          <UserProfileDetails handleOpenEdit={handleOpenEdit} user={user} />
        </div>
      </div>

      {/* Edit Profile Modal */}
      <UserProfileEditModal formData={formData} handlePhotoChange={handlePhotoChange} handleSaveProfile={handleSaveProfile} isEditModalOpen={isEditModalOpen} loading={loading} phoneChanged={phoneChanged} photoBusy={photoBusy} photoError={photoError} photoInputRef={photoInputRef} setFormData={setFormData} setIsEditModalOpen={setIsEditModalOpen} setPhotoError={setPhotoError} />
    </div>
  );
}

export default UserProfile;
