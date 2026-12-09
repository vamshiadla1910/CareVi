import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useNotification } from '../../../context/NotificationContext';
import Button from '../../../components/Button/Button';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  Activity,
  ArrowLeft,
  KeyRound,
  ShieldCheck,
  Stethoscope
} from 'lucide-react';
import './UserLogin.css';

export function UserLogin() {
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

  const validate = () => {
    const errs = {};
    if (!identifier.trim()) {
      errs.identifier = 'Please enter your registered Email ID or Phone Number';
    }
    if (!password) {
      errs.password = 'Password is required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await login(identifier, password, rememberMe);
      const user = res.user;
      addToast(`Welcome back, ${user.name || user.fullName || 'User'}!`, 'success');

      // Smart redirection based on role
      if (user.role === 'admin') {
        navigate('/admin/overview');
      } else if (user.role === 'nurse') {
        navigate('/nurse/overview');
      } else {
        const origin = location.state?.from?.pathname || '/';
        navigate(origin, { replace: true });
      }
    } catch (err) {
      setLoginError(err.message || 'Login failed. Please check credentials.');
      addToast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAutofill = (type) => {
    setLoginError('');
    setErrors({});
    if (type === 'patient') {
      setIdentifier('user@carepulse.com');
      setPassword('User@1234');
    } else if (type === 'nurse') {
      setIdentifier('nurse@carepulse.com');
      setPassword('Nurse@1234');
    } else if (type === 'admin') {
      setIdentifier('admin@carepulse.com');
      setPassword('Admin@1234');
    }
  };

  return (
    <div className="user-login-page">
      <div className="user-login-container">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Public Website</span>
        </Link>

 <div className="login-header">
            <div className="login-logo-wrap">
              <Activity size={22} className="logo-icon" />
            </div>
            <h2>Sign In to CarePulse</h2>
            <p>Manage your care bookings and nurse shifts.</p>
          </div>

        <div className="login-card">
         

        
          {location.state?.fromBooking && !loginError && (
            <div className="login-booking-note" role="status">
              Sign in to send your appointment request. Your form details are saved.
            </div>
          )}

          {loginError && (
            <div className="login-error-alert" role="alert">
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form" noValidate>


         
          
            {/* Identifier: Email OR Phone */}
            <div className="form-group">
              <label htmlFor="loginIdentifier">Email ID or Phone Number</label>
              <div className="input-wrap">
                <User size={18} className="field-icon" />
                <input
                  type="text"
                  id="loginIdentifier"
                  placeholder="e.g. user@carepulse.com OR +91 98201 55667"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (errors.identifier) setErrors((prev) => ({ ...prev, identifier: '' }));
                  }}
                  className={`field-input ${errors.identifier ? 'field-error' : ''}`}
                />
              </div>
              {errors.identifier && <span className="error-text">{errors.identifier}</span>}
            </div>

            {/* Password */}
            <div className="form-group">
              <div className="label-with-action">
                <label htmlFor="loginPass">Password</label>
                <span className="forgot-text">Forgot password?</span>
              </div>
              <div className="input-wrap">
                <Lock size={18} className="field-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="loginPass"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  className={`field-input ${errors.password ? 'field-error' : ''}`}
                />
                <button
                  type="button"
                  className="eye-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <span className="error-text">{errors.password}</span>}
            </div>

            {/* Remember Me */}
            <div className="remember-row">
              <label className="remember-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="remember-checkbox"
                />
                <span>Remember me on this browser</span>
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              fullWidth
              loading={loading}
              className="submit-btn"
            >
              Sign In to Account
            </Button>
          </form>

          <div className="login-footer">
            <span>Don't have an account yet?</span>
            <Link to="/register" state={{ from: location.state?.from, fromBooking: location.state?.fromBooking }} className="register-link">
              Register now &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserLogin;
