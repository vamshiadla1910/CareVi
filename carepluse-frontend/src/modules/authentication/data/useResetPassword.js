/* Page state and actions for ResetPassword.jsx (kept in data/ so pages stay thin). */
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useNotification } from '../../../context/NotificationContext';
import { resetPassword } from '../../../services/authService';
import { ROUTES } from '../../../app/config/routes';
import { PASSWORD_MIN_LENGTH } from '../../../app/config/validation';
import { AUTH_MESSAGES, PASSWORD_MESSAGES, RESET_LINK_PARAMS } from './authenticationData';

export function useResetPassword() {
  const [params] = useSearchParams();
  const uid = params.get(RESET_LINK_PARAMS.UID) || '';
  const token = params.get(RESET_LINK_PARAMS.TOKEN) || '';
  const navigate = useNavigate();
  const { addToast } = useNotification();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const errs = {};
    if (password.length < PASSWORD_MIN_LENGTH) errs.password = PASSWORD_MESSAGES.MIN_LENGTH;
    if (confirmPassword !== password) errs.confirmPassword = PASSWORD_MESSAGES.MISMATCH;
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      const message = await resetPassword({ uid, token, password, confirmPassword });
      addToast(message || AUTH_MESSAGES.RESET_SUCCESS, 'success');
      navigate(ROUTES.LOGIN, { replace: true });
    } catch (err) {
      setErrors({
        password: err.errors?.password?.join(' ') || '',
        confirmPassword: err.errors?.confirmPassword?.join(' ') || '',
      });
      setError(err.message || AUTH_MESSAGES.RESET_FAILED);
    } finally {
      setLoading(false);
    }
  };

  const linkMissing = !uid || !token;

  return {
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    errors,
    setErrors,
    error,
    loading,
    handleSubmit,
    linkMissing,
  };
}
