/* Page state and actions for Profile.jsx (kept in data/ so pages stay thin). */
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, resizeImageToDataUrl } from '../../../utils/image';
import { changeAdminPassword as changeAccountPassword } from '../../../services/adminAuthService';
import { ROUTES } from '../../../app/config/routes';
import { VALIDATION_MESSAGES, VALIDATION_PATTERNS, PASSWORD_MIN_LENGTH } from '../../../app/config/validation';
import { toProfileForm as toProfile } from './adminHelpers';
import { ADMIN_MESSAGES, ADMIN_NAME_VALID, ADMIN_PAGE_MESSAGES, INITIAL_ADMIN_PASSWORD_FORM } from './adminData';

export function useProfile() {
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
  const [pwd, setPwd] = useState(INITIAL_ADMIN_PASSWORD_FORM);
  const [pwdError, setPwdError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [pwdSaving, setPwdSaving] = useState(false);

  const openEdit = () => { setEdit(profile); setPhotoError(''); setShowEdit(true); };
  // Email and mobile are sign-in names, so changing either needs the current password
  const digitsOf = (v) => String(v || '').replace(/\D/g, '').slice(-10);
  const signInChanged = edit.email.trim().toLowerCase() !== String(profile.email || '').toLowerCase()
    || digitsOf(edit.phone) !== digitsOf(profile.phone);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow picking the same file again
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) { setPhotoError(VALIDATION_MESSAGES.IMAGE_TYPE); return; }
    if (file.size > MAX_IMAGE_BYTES) { setPhotoError(VALIDATION_MESSAGES.IMAGE_SIZE); return; }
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
    if (!ADMIN_NAME_VALID.test(edit.name.trim())) return alert(ADMIN_PAGE_MESSAGES.NAME_INVALID);
    if (!VALIDATION_PATTERNS.EMAIL.test(edit.email.trim())) return alert(ADMIN_PAGE_MESSAGES.EMAIL_INVALID);
    if (!VALIDATION_PATTERNS.INDIAN_MOBILE.test(edit.phone.replace(/\D/g, '').slice(-10))) return alert(ADMIN_MESSAGES.PHONE_INVALID);
    if (user?.role !== 'admin') { setPhotoError(ADMIN_PAGE_MESSAGES.ADMIN_ONLY_PROFILE); return; }
    if (signInChanged && !edit.currentPassword) { setPhotoError(ADMIN_PAGE_MESSAGES.PASSWORD_REQUIRED_FOR_CONTACT); return; }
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
      setSavedMsg(ADMIN_PAGE_MESSAGES.PROFILE_UPDATED);
      setTimeout(() => setSavedMsg(''), 3000);
    } catch (err) {
      setPhotoError(err.message || ADMIN_PAGE_MESSAGES.PROFILE_SAVE_FAILED);
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (!pwd.current || !pwd.next || !pwd.confirm) { setPwdError(ADMIN_PAGE_MESSAGES.PASSWORD_FIELDS_REQUIRED); return; }
    if (pwd.next.length < PASSWORD_MIN_LENGTH) { setPwdError(VALIDATION_MESSAGES.NEW_PASSWORD_MIN_LENGTH); return; }
    if (pwd.next !== pwd.confirm) { setPwdError(ADMIN_PAGE_MESSAGES.PASSWORD_MISMATCH); return; }
    setPwdError('');
    setPwdSaving(true);
    try {
      // Backend checks the current password, applies the password rules and signs out other devices
      await changeAccountPassword({ currentPassword: pwd.current, newPassword: pwd.next, confirmPassword: pwd.confirm });
      setPwd(INITIAL_ADMIN_PASSWORD_FORM);
      setShowPassword(false);
      setSavedMsg(ADMIN_PAGE_MESSAGES.PASSWORD_CHANGED);
      setTimeout(() => setSavedMsg(''), 3000);
    } catch (err) {
      const fieldErrors = Object.values(err.errors || {}).flat().join(' ');
      setPwdError(fieldErrors || err.message || ADMIN_PAGE_MESSAGES.PASSWORD_CHANGE_FAILED);
    } finally {
      setPwdSaving(false);
    }
  };

  const logout = () => {
    if (window.confirm(ADMIN_PAGE_MESSAGES.CONFIRM_LOGOUT)) {
      // signs out only — keeps saved reviews, accounts and profile edits
      signOut();
      navigate(ROUTES.ADMIN_LOGIN, { replace: true });
    }
  };

  return {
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
  };
}
