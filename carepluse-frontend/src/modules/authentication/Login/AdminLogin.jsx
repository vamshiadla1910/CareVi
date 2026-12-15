import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useNotification } from '../../../context/NotificationContext';
import Button from '../../../components/Button/Button';
import { Activity, Lock, Mail, Eye, EyeOff, ShieldCheck, ArrowLeft } from 'lucide-react';
import './AdminLogin.css';
import '../Password/Password.css';

export function AdminLogin() {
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
      // The backend refuses patient and nurse accounts here; the role check below is a second guard.
      const { user } = await adminLogin(email, password, rememberMe);
      if (user.role !== 'admin') {
        await logout();
        throw new Error('This sign-in is for CarePulse administrators only. Please use the main sign-in page.');
      }
      addToast(`Welcome back, ${user.name || 'Administrator'}.`, 'success');
      const origin = location.state?.from?.pathname || '/admin/dashboard';
      navigate(origin, { replace: true });
    } catch (err) {
      setAuthError(err.message || 'Authentication failed. Please check credentials.');
      addToast(err.message || 'Authentication failed.', 'error');
    } finally {
      setLoading(false);
    }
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
                  placeholder="Your admin email address"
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="loginPassword" className="login-label">
                  Security Password
                </label>
                <Link to="/admin/forgot-password" className="forgot-link">Forgot password?</Link>
              </div>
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
