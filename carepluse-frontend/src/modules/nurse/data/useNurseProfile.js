/* Page state and actions for NurseProfile.jsx (kept in data/ so pages stay thin). */
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, resizeImageToDataUrl } from '../../../utils/image';
import { VALIDATION_MESSAGES } from '../../../app/config/validation';
import { getNurseProfile } from './nurseHelpers';
import { NURSE_MESSAGES } from './nurseData';
import { getMyNurseProfile, updateMyNurseProfile } from '../../../services/nurseService';

export function useNurseProfile() {
  const { user, refreshUser } = useAuth();
  const [saved, setSaved] = useState(() => getNurseProfile(user));

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState(saved);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const photoInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    getMyNurseProfile()
      .then((profile) => {
        if (active) setSaved(getNurseProfile({ ...profile, role: 'nurse' }));
      })
      .catch((error) => { if (active) setPhotoError(error.message || NURSE_MESSAGES.PROFILE_SAVE_FAILED); });
    return () => { active = false; };
  }, []);

  useEffect(() => { setForm(saved); }, [saved]);

  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const openEdit = () => {
    setForm(saved);
    setPhotoError('');
    setEditOpen(true);
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow picking the same file again
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setPhotoError(VALIDATION_MESSAGES.IMAGE_TYPE);
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setPhotoError(VALIDATION_MESSAGES.IMAGE_SIZE);
      return;
    }
    setPhotoBusy(true);
    try {
      const avatar = await resizeImageToDataUrl(file);
      setForm((p) => ({ ...p, avatar }));
      setPhotoError('');
    } catch (err) {
      setPhotoError(err.message);
    } finally {
      setPhotoBusy(false);
    }
  };

  const onSave = async (e) => {
    e.preventDefault();
    if (user?.role !== 'nurse') {
      setPhotoError(NURSE_MESSAGES.NURSE_ONLY_PROFILE);
      return;
    }
    setSaving(true);
    try {
      const { name, specialization, qualification, city, experience, preferredShift, registrationNumber, avatar } = form;
      const profile = await updateMyNurseProfile({
        name, specialization, qualification, city, experience, preferredShift, registrationNumber, avatar,
      });
      setSaved(getNurseProfile({ ...profile, role: 'nurse' }));
      await refreshUser();
      setEditOpen(false);
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 2500);
    } catch (err) {
      setPhotoError(err.message || NURSE_MESSAGES.PROFILE_SAVE_FAILED);
    } finally {
      setSaving(false);
    }
  };

  return {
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
  };
}
