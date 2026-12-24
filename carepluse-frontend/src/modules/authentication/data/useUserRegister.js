/* Page state and actions for UserRegister.jsx (kept in data/ so pages stay thin). */
import { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useNotification } from '../../../context/NotificationContext';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, resizeImageToDataUrl } from '../../../utils/image';
import { ROUTES } from '../../../app/config/routes';
import { VALIDATION_MESSAGES, VALIDATION_PATTERNS, PASSWORD_MIN_LENGTH } from '../../../app/config/validation';
import { AUTH_MESSAGES, FIELD_NAMES, INITIAL_REGISTER_FORM, PASSWORD_MESSAGES } from './authenticationData';
import { phoneError } from './authenticationHelpers';

export function useUserRegister() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register } = useAuth();
  // where to go after signing in (e.g. back to a filled Book Appointment form)
  const from = location.state?.from;
  const fromBooking = Boolean(location.state?.fromBooking);
  const { addToast } = useNotification();

  const [formData, setFormData] = useState(INITIAL_REGISTER_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Optional profile photo (stored as a small square JPEG data URL)
  const [avatar, setAvatar] = useState('');
  const [avatarBusy, setAvatarBusy] = useState(false);
  const photoInputRef = useRef(null);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow picking the same file again
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrors((prev) => ({ ...prev, avatar: VALIDATION_MESSAGES.IMAGE_TYPE }));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setErrors((prev) => ({ ...prev, avatar: VALIDATION_MESSAGES.IMAGE_SIZE }));
      return;
    }

    setAvatarBusy(true);
    try {
      setAvatar(await resizeImageToDataUrl(file));
      setErrors((prev) => ({ ...prev, avatar: '' }));
    } catch (err) {
      setErrors((prev) => ({ ...prev, avatar: err.message }));
    } finally {
      setAvatarBusy(false);
    }
  };

  const removePhoto = () => {
    setAvatar('');
    setErrors((prev) => ({ ...prev, avatar: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!formData.fullName.trim()) {
      errs.fullName = AUTH_MESSAGES.FULL_NAME_REQUIRED;
    } else if (formData.fullName.trim().length < 3) {
      errs.fullName = AUTH_MESSAGES.FULL_NAME_MIN;
    }

    if (!formData.email.trim()) {
      errs.email = VALIDATION_MESSAGES.EMAIL_REQUIRED;
    } else if (!VALIDATION_PATTERNS.EMAIL.test(formData.email.trim())) {
      errs.email = VALIDATION_MESSAGES.EMAIL_INVALID;
    }

    const phoneErr = phoneError(formData.phone);
    if (phoneErr) errs.phone = phoneErr;

    if (!formData.password) {
      errs.password = PASSWORD_MESSAGES.REQUIRED;
    } else if (formData.password.length < PASSWORD_MIN_LENGTH) {
      errs.password = AUTH_MESSAGES.REGISTER_PASSWORD_MIN;
    }

    if (!formData.confirmPassword) {
      errs.confirmPassword = AUTH_MESSAGES.CONFIRM_PASSWORD_REQUIRED;
    } else if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = PASSWORD_MESSAGES.MISMATCH;
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await register({ ...formData, avatar });
      addToast(AUTH_MESSAGES.REGISTER_SUCCESS, 'success');
      // Not signed in yet — go to Login with the new email filled in
      navigate(ROUTES.LOGIN, { replace: true, state: { registeredEmail: formData.email.trim().toLowerCase(), from, fromBooking } });
    } catch (err) {
      // Show the server's field errors next to the fields
      const serverErrs = {};
      Object.entries(err.errors || {}).forEach(([field, msgs]) => {
        if (FIELD_NAMES.includes(field)) serverErrs[field] = Array.isArray(msgs) ? msgs[0] : String(msgs);
      });
      setErrors((prev) => ({ ...prev, ...serverErrs }));
      addToast(err.message || AUTH_MESSAGES.REGISTER_FAILED, 'error');
    } finally {
      setLoading(false);
    }
  };

  return {
    from,
    fromBooking,
    formData,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    errors,
    loading,
    avatar,
    avatarBusy,
    photoInputRef,
    handlePhotoChange,
    removePhoto,
    handleChange,
    handleSubmit,
  };
}
