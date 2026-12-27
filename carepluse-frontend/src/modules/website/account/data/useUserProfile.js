/* Page state and actions for UserProfile.jsx (kept in data/ so pages stay thin). */
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../../context/AuthContext';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, resizeImageToDataUrl } from '../../../../utils/image';
import { useNotification } from '../../../../context/NotificationContext';
import { ROUTES } from '../../../../app/config/routes';
import { VALIDATION_MESSAGES } from '../../../../app/config/validation';
import { USER_MESSAGES } from './userData';

export function useUserProfile() {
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
    addToast(USER_MESSAGES.LOGOUT_SUCCESS, 'success');
    navigate(ROUTES.HOME, { replace: true });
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
      addToast(USER_MESSAGES.PROFILE_UPDATE_SUCCESS, 'success');
      setIsEditModalOpen(false);
    } catch (err) {
      addToast(err.message || USER_MESSAGES.PROFILE_UPDATE_FAILED, 'error');
    } finally {
      setLoading(false);
    }
  };

  return {
    user,
    role,
    profileLoading,
    handleLogout,
    isEditModalOpen,
    setIsEditModalOpen,
    formData,
    setFormData,
    phoneChanged,
    loading,
    photoBusy,
    photoError,
    setPhotoError,
    photoInputRef,
    handlePhotoChange,
    handleOpenEdit,
    handleSaveProfile,
  };
}
