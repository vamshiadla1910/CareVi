import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useNotification } from '../../../context/NotificationContext';
import Button from '../../../components/Button/Button';
import { Activity, Lock, Mail, Eye, EyeOff, ShieldCheck, ArrowLeft, KeyRound } from 'lucide-react';
import './AdminLogin.css';

export function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { addToast } = useNotification();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const validate = () => {
    const errs = {};
    if (!email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = 'Enter a valid email address';
    }
    if (!password) {
      errs.password = 'Password is required';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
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
      await login(email, password, rememberMe);
      addToast('Welcome back, Clinical Administrator.', 'success');
      const origin = location.state?.from?.pathname || '/admin/overview';
      navigate(origin, { replace: true });
    } catch (err) {
      setAuthError(err.message || 'Authentication failed. Please check credentials.');
      addToast(err.message || 'Authentication failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('admin@carepulse.com');
    setPassword('Admin@1234');
    setErrors({});
    setAuthError('');
  };

  return (
    <div className="admin-login-page">
      <div className="login-backdrop-decor" />

      <div className="login-container">
        {/* Top Back Link */}
        <Link to="/" className="back-to-website-link">
          <ArrowLeft size={16} />
          <span>Back to Public Website</span>
        </Link>

        <div className="login-card">
          {/* Header */}
          <div className="login-header">
            <div className="login-logo-wrap">
              <Activity size={28} className="login-logo-icon" />
            </div>
            <h1 className="login-title">CarePulse Admin Portal</h1>
            <p className="login-subtitle">
              Secure clinical administration, patient workflow management, and agent allocation.
            </p>
          </div>

          {/* Demo Helper Banner */}
          <div className="demo-credentials-box">
            <div className="demo-badge">
              <ShieldCheck size={14} />
              <span>Demo Admin Access</span>
            </div>
            <p>
              Email: <code>admin@carepulse.com</code> | Pass: <code>Admin@1234</code>
            </p>
            <button type="button" className="demo-autofill-btn" onClick={handleFillDemo}>
              <KeyRound size={13} />
              <span>One-Click Autofill Demo Credentials</span>
            </button>
          </div>

          {/* Error Message */}
          {authError && (
            <div className="auth-error-banner" role="alert">
              <span>{authError}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="login-form" noValidate>
            {/* Email Field */}
            <div className="login-form-group">
              <label htmlFor="loginEmail" className="login-label">
                Administrator Email Address
              </label>
              <div className="login-input-wrap">
                <Mail size={18} className="login-input-icon" />
                <input
                  type="email"
                  id="loginEmail"
                  placeholder="admin@carepulse.com"
                  className={`login-input ${errors.email ? 'login-input-error' : ''}`}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  autoComplete="email"
                />
              </div>
              {errors.email && <span className="login-error-text">{errors.email}</span>}
            </div>

            {/* Password Field */}
            <div className="login-form-group">
              <label htmlFor="loginPassword" className="login-label">
                Security Password
              </label>
              <div className="login-input-wrap">
                <Lock size={18} className="login-input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="loginPassword"
                  placeholder="••••••••••••"
                  className={`login-input ${errors.password ? 'login-input-error' : ''}`}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <span className="login-error-text">{errors.password}</span>}
            </div>

            {/* Remember Me */}
            <div className="login-options-row">
              <label className="remember-me-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="remember-checkbox"
                />
                <span>Remember me on this workstation</span>
              </label>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
              className="login-submit-btn"
            >
              Sign In to Admin Portal
            </Button>
          </form>

          <div className="login-footer-note">
            <ShieldCheck size={14} />
            <span>Authorized Clinical Supervisory Personnel Only</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;
