/* Page state and actions for AdminLogin.jsx (kept in data/ so pages stay thin). */
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useNotification } from '../../../context/NotificationContext';
import { ROUTES } from '../../../app/config/routes';
import { VALIDATION_MESSAGES, VALIDATION_PATTERNS } from '../../../app/config/validation';
import { AUTH_MESSAGES, PASSWORD_MESSAGES } from './authenticationData';

export function useAdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { adminLogin, logout } = useAuth();
  const { addToast } = useNotification();

  const [email, setEmail] = useState(location.state?.registeredEmail || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const validate = () => {
    const errs = {};
    if (!email.trim()) {
      errs.email = VALIDATION_MESSAGES.EMAIL_REQUIRED;
    } else if (!VALIDATION_PATTERNS.EMAIL.test(email)) {
      errs.email = VALIDATION_MESSAGES.EMAIL_INVALID;
    }
    if (!password) {
      errs.password = PASSWORD_MESSAGES.REQUIRED;
    } else if (password.length < 6) {
      errs.password = AUTH_MESSAGES.ADMIN_PASSWORD_MIN;
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!validate()) return;

    setLoading(true);
    try {
      // The backend refuses patient and nurse accounts here; the role check below is a second guard.
      const { user } = await adminLogin(email, password, rememberMe);
      if (user.role !== 'admin') {
        await logout();
        throw new Error(AUTH_MESSAGES.ADMIN_ONLY);
      }
      addToast(`Welcome back, ${user.name || 'Administrator'}.`, 'success');
      const origin = location.state?.from?.pathname || ROUTES.ADMIN_DASHBOARD;
      navigate(origin, { replace: true });
    } catch (err) {
      setAuthError(err.message || AUTH_MESSAGES.ADMIN_AUTH_FAILED);
      addToast(err.message || AUTH_MESSAGES.ADMIN_AUTH_FAILED_TOAST, 'error');
    } finally {
      setLoading(false);
    }
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    rememberMe,
    setRememberMe,
    showPassword,
    setShowPassword,
    errors,
    setErrors,
    loading,
    authError,
    handleSubmit,
  };
}
