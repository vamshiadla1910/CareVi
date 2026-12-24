/* Page state and actions for ForgotPassword.jsx (kept in data/ so pages stay thin). */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../../../context/NotificationContext';
import { resetPasswordByEmail } from '../../../services/authService';
import { ROUTES } from '../../../app/config/routes';
import { VALIDATION_MESSAGES, VALIDATION_PATTERNS, PASSWORD_MIN_LENGTH } from '../../../app/config/validation';
import { AUTH_MESSAGES, PASSWORD_MESSAGES } from './authenticationData';

export function useForgotPassword(admin = false) {
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const loginPath = admin ? ROUTES.ADMIN_LOGIN : ROUTES.LOGIN;

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const clear = (field) => { setErrors((p) => ({ ...p, [field]: '' })); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!email.trim()) errs.email = AUTH_MESSAGES.FORGOT_EMAIL_REQUIRED;
    else if (!VALIDATION_PATTERNS.EMAIL.test(email.trim())) errs.email = VALIDATION_MESSAGES.EMAIL_INVALID;
    if (!newPassword) errs.newPassword = AUTH_MESSAGES.FORGOT_NEW_PASSWORD_REQUIRED;
    else if (newPassword.length < PASSWORD_MIN_LENGTH) errs.newPassword = PASSWORD_MESSAGES.MIN_LENGTH;
    if (!confirmPassword) errs.confirmPassword = AUTH_MESSAGES.FORGOT_CONFIRM_REQUIRED;
    else if (confirmPassword !== newPassword) errs.confirmPassword = PASSWORD_MESSAGES.MISMATCH;
    setErrors(errs);
    setError('');
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      const message = await resetPasswordByEmail({ email: email.trim(), newPassword, confirmPassword });
      addToast(message || AUTH_MESSAGES.FORGOT_SUCCESS, 'success');
      navigate(loginPath, { replace: true, state: { registeredEmail: email.trim() } });
    } catch (err) {
      const fe = err.errors || {};
      setErrors({
        email: fe.email?.join(' ') || '',
        newPassword: fe.new_password?.join(' ') || '',
        confirmPassword: fe.confirm_password?.join(' ') || '',
      });
      setError(err.message || AUTH_MESSAGES.FORGOT_FAILED);
    } finally {
      setLoading(false);
    }
  };

  return {
    loginPath,
    email,
    setEmail,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    errors,
    error,
    loading,
    clear,
    handleSubmit,
  };
}
