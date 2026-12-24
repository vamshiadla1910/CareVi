/* Page state and actions for UserLogin.jsx (kept in data/ so pages stay thin). */
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useNotification } from '../../../context/NotificationContext';
import { ROUTES } from '../../../app/config/routes';
import { AUTH_MESSAGES, PASSWORD_MESSAGES } from './authenticationData';

export function useUserLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { addToast } = useNotification();

  // Coming from Register: pre-fill the new account's email
  const [identifier, setIdentifier] = useState(location.state?.registeredEmail || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  const clearError = (field) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const goAfterSignIn = (user) => {
    addToast(`Welcome back, ${user.name || user.fullName || 'User'}!`, 'success');
    if (user.role === 'admin') {
      navigate(ROUTES.ADMIN_DASHBOARD);
    } else if (user.role === 'nurse') {
      navigate(ROUTES.NURSE_OVERVIEW);
    } else {
      const origin = location.state?.from?.pathname || ROUTES.HOME;
      navigate(origin, { replace: true });
    }
  };

  const validatePassword = () => {
    const errs = {};
    if (!identifier.trim()) {
      errs.identifier = AUTH_MESSAGES.LOGIN_IDENTIFIER_REQUIRED;
    }
    if (!password) {
      errs.password = PASSWORD_MESSAGES.REQUIRED;
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');

    if (!validatePassword()) return;

    setLoading(true);
    try {
      const res = await login(identifier, password, rememberMe);
      goAfterSignIn(res.user);
    } catch (err) {
      setLoginError(err.message || AUTH_MESSAGES.LOGIN_FAILED);
      addToast(err.message || AUTH_MESSAGES.LOGIN_FAILED_TOAST, 'error');
    } finally {
      setLoading(false);
    }
  };

  return {
    location,
    identifier,
    setIdentifier,
    password,
    setPassword,
    rememberMe,
    setRememberMe,
    showPassword,
    setShowPassword,
    errors,
    loading,
    loginError,
    clearError,
    handleSubmit,
  };
}
