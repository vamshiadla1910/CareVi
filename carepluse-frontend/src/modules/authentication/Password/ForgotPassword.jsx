import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../../components/Button/Button';
import { useNotification } from '../../../context/NotificationContext';
import { resetPasswordByEmail } from '../../../services/authService';
import { Mail, Lock, Eye, EyeOff, Activity, ArrowLeft } from 'lucide-react';
import '../Login/UserLogin.css';
import './Password.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Forgot password: registered email + new password + confirm. No email is sent.
 * Used from the user sign-in (/forgot-password) and the admin sign-in (/admin/forgot-password).
 */
export function ForgotPassword({ admin = false }) {
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const loginPath = admin ? '/admin/login' : '/login';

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
    if (!email.trim()) errs.email = 'Please enter your registered email address';
    else if (!EMAIL_RE.test(email.trim())) errs.email = 'Enter a valid email address';
    if (!newPassword) errs.newPassword = 'Please enter a new password';
    else if (newPassword.length < 8) errs.newPassword = 'Password must be at least 8 characters';
    if (!confirmPassword) errs.confirmPassword = 'Please confirm the new password';
    else if (confirmPassword !== newPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    setError('');
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      const message = await resetPasswordByEmail({ email: email.trim(), newPassword, confirmPassword });
      addToast(message || 'Your password has been updated. Please sign in.', 'success');
      navigate(loginPath, { replace: true, state: { registeredEmail: email.trim() } });
    } catch (err) {
      const fe = err.errors || {};
      setErrors({
        email: fe.email?.join(' ') || '',
        newPassword: fe.new_password?.join(' ') || '',
        confirmPassword: fe.confirm_password?.join(' ') || '',
      });
      setError(err.message || 'Could not update the password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-login-page">
      <div className="user-login-container">
        <Link to={loginPath} className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Sign In</span>
        </Link>

        <div className="login-header">
          <div className="login-logo-wrap">
            <Activity size={22} className="logo-icon" />
          </div>
          <h2>{admin ? 'Reset Admin Password' : 'Reset Password'}</h2>
          <p>Enter your registered email and choose a new password.</p>
        </div>

        <div className="login-card">
          {error && (
            <div className="login-error-alert" role="alert">
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form" noValidate>
            <div className="form-group">
              <label htmlFor="fpEmail">Registered Email</label>
              <div className="input-wrap">
                <Mail size={18} className="field-icon" />
                <input
                  type="email"
                  id="fpEmail"
                  autoComplete="username"
                  placeholder="Your registered email address"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); clear('email'); }}
                  className={`field-input ${errors.email ? 'field-error' : ''}`}
                />
              </div>
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="fpNewPassword">New Password</label>
              <div className="input-wrap">
                <Lock size={18} className="field-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="fpNewPassword"
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  value={newPassword}
                  onChange={(e) => { setNewPassword(e.target.value); clear('newPassword'); }}
                  className={`field-input ${errors.newPassword ? 'field-error' : ''}`}
                />
                <button type="button" className="eye-toggle" onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.newPassword && <span className="error-text">{errors.newPassword}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="fpConfirmPassword">Confirm New Password</label>
              <div className="input-wrap">
                <Lock size={18} className="field-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="fpConfirmPassword"
                  autoComplete="new-password"
                  placeholder="Type the new password again"
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); clear('confirmPassword'); }}
                  className={`field-input ${errors.confirmPassword ? 'field-error' : ''}`}
                />
              </div>
              {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
            </div>

            <Button type="submit" variant="primary" size="sm" fullWidth loading={loading} className="submit-btn">
              Confirm
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
