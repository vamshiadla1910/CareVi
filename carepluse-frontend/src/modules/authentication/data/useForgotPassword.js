/* Page state and actions for ForgotPassword.jsx (kept in data/ so pages stay thin). */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../../../context/NotificationContext';
import { forgotPassword } from '../../../services/authService';
import { ROUTES } from '../../../app/config/routes';
import { VALIDATION_MESSAGES, VALIDATION_PATTERNS } from '../../../app/config/validation';
import { AUTH_MESSAGES } from './authenticationData';

export function useForgotPassword(admin = false) {
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const loginPath = admin ? ROUTES.ADMIN_LOGIN : ROUTES.LOGIN;

  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const clear = (field) => { setErrors((p) => ({ ...p, [field]: '' })); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!email.trim()) errs.email = AUTH_MESSAGES.FORGOT_EMAIL_REQUIRED;
    else if (!VALIDATION_PATTERNS.EMAIL.test(email.trim())) errs.email = VALIDATION_MESSAGES.EMAIL_INVALID;
    setErrors(errs);
    setError('');
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      const message = await forgotPassword(email.trim());
      addToast(message || AUTH_MESSAGES.FORGOT_SUCCESS, 'success');
      navigate(loginPath, { replace: true, state: { registeredEmail: email.trim() } });
    } catch (err) {
      const fe = err.errors || {};
      setErrors({
        email: fe.email?.join(' ') || '',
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
    errors,
    error,
    loading,
    clear,
    handleSubmit,
  };
}
