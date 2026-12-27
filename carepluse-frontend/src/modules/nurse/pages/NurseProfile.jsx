import React from 'react';
import ChangePasswordCard from '../../../components/ChangePasswordCard/ChangePasswordCard';
import NurseProfileTop from '../components/NurseProfileTop/NurseProfileTop';
import NurseProfileBanner from '../components/NurseProfileBanner/NurseProfileBanner';
import NurseProfileDetails from '../components/NurseProfileDetails/NurseProfileDetails';
import NurseProfileEditModal from '../components/NurseProfileEditModal/NurseProfileEditModal';
import './NurseProfile.css';
import { useNurseProfile } from '../data/useNurseProfile';
import { SYMBOLS } from '../../../app/config/symbols';

export default function NurseProfile() {
  const {
    editOpen,
    form,
    handlePhotoChange,
    onChange,
    onSave,
    openEdit,
    photoBusy,
    photoError,
    photoInputRef,
    saved,
    savedMsg,
    saving,
    setEditOpen,
    setForm,
    setPhotoError,
  } = useNurseProfile();

  return (
    <div className="nurse-profile-page">
      <NurseProfileTop />

      {/* BANNER */}
      <NurseProfileBanner openEdit={openEdit} saved={saved} />

      {savedMsg && <div className="nurse-saved-msg">{SYMBOLS.CHECK} Profile updated successfully</div>}

      {/* CONTENT - EQUAL HEIGHT, NO EMPTY SPACE */}
      <NurseProfileDetails saved={saved} />

      <ChangePasswordCard />

      {/* EDIT POPUP */}
      {editOpen && (
        <NurseProfileEditModal form={form} handlePhotoChange={handlePhotoChange} onChange={onChange} onSave={onSave} photoBusy={photoBusy} photoError={photoError} photoInputRef={photoInputRef} saving={saving} setEditOpen={setEditOpen} setForm={setForm} setPhotoError={setPhotoError} />
      )}
    </div>
  );
}
