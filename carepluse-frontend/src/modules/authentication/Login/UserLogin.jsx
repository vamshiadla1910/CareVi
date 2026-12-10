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
  Phone,
  KeyRound
} from 'lucide-react';
import { useOtpRequest } from '../Otp/useOtpRequest';
import '../Otp/Otp.css';
import './UserLogin.css';

export function UserLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginWithOtp } = useAuth();
  const { addToast } = useNotification();

  // 'password' = email/mobile + password; 'otp' = mobile + one-time code
  const [mode, setMode] = useState('password');

  // Coming from Register: pre-fill the new account's email
  const [identifier, setIdentifier] = useState(location.state?.registeredEmail || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Mobile OTP sign-in
  const otp = useOtpRequest('login');
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');

  const switchMode = (next) => {
    setMode(next);
    setErrors({});
    setLoginError('');
  };

  const clearError = (field) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const goAfterSignIn = (user) => {
    addToast(`Welcome back, ${user.name || user.fullName || 'User'}!`, 'success');
    if (user.role === 'admin') {
      navigate('/admin/overview');
    } else if (user.role === 'nurse') {
      navigate('/nurse/overview');
    } else {
      const origin = location.state?.from?.pathname || '/';
      navigate(origin, { replace: true });
    }
  };

  const validatePassword = () => {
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

  const phoneError = () => {
    if (phone.length !== 10) return 'Enter your 10-digit mobile number';
    if (!/^[6-9]/.test(phone)) return 'Enter a valid Indian mobile number (starts with 6, 7, 8 or 9)';
    return '';
  };

  const handleSendOtp = async () => {
    setLoginError('');
    const err = phoneError();
    if (err) {
      setErrors((prev) => ({ ...prev, phone: err }));
      return;
    }
    setErrors((prev) => ({ ...prev, phone: '', otp: '' }));
    try {
      await otp.send(phone);
      setOtpCode('');
      addToast('OTP sent to your mobile number.', 'success');
    } catch (e) {
      setErrors((prev) => ({ ...prev, phone: e.message }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');

    if (mode === 'password') {
      if (!validatePassword()) return;
    } else {
      const errs = {};
      const pErr = phoneError();
      if (pErr) errs.phone = pErr;
      else if (!otp.sentTo) errs.phone = 'Tap Send OTP first';
      else if (!/^\d{6}$/.test(otpCode)) errs.otp = 'Enter the 6-digit OTP';
      setErrors(errs);
      if (Object.keys(errs).length) return;
    }

    setLoading(true);
    try {
      const res = mode === 'password'
        ? await login(identifier, password, rememberMe)
        : await loginWithOtp(phone, otpCode, rememberMe);
      goAfterSignIn(res.user);
    } catch (err) {
      setLoginError(err.message || 'Login failed. Please check your details.');
      addToast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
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

          <div className="login-mode-tabs" role="tablist" aria-label="Sign-in method">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'password'}
              className={`login-mode-tab ${mode === 'password' ? 'is-active' : ''}`}
              onClick={() => switchMode('password')}
            >
              <Lock size={14} aria-hidden="true" /> Password
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'otp'}
              className={`login-mode-tab ${mode === 'otp' ? 'is-active' : ''}`}
              onClick={() => switchMode('otp')}
            >
              <KeyRound size={14} aria-hidden="true" /> Mobile OTP
            </button>
          </div>

          {loginError && (
            <div className="login-error-alert" role="alert">
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form" noValidate>
            {mode === 'password' ? (
              <>
                {/* Identifier: Email OR Phone */}
                <div className="form-group">
                  <label htmlFor="loginIdentifier">Email ID or Phone Number</label>
                  <div className="input-wrap">
                    <User size={18} className="field-icon" />
                    <input
                      type="text"
                      id="loginIdentifier"
                      autoComplete="username"
                      placeholder="Email address or 10-digit mobile number"
                      value={identifier}
                      onChange={(e) => {
                        setIdentifier(e.target.value);
                        clearError('identifier');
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
                    <button type="button" className="forgot-text otp-link" onClick={() => switchMode('otp')}>
                      Forgot password? Use mobile OTP
                    </button>
                  </div>
                  <div className="input-wrap">
                    <Lock size={18} className="field-icon" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="loginPass"
                      autoComplete="current-password"
                      placeholder="Your password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearError('password');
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
              </>
            ) : (
              <div className="form-group">
                <label htmlFor="loginPhone">Registered Mobile Number</label>
                <div className="input-wrap">
                  <Phone size={18} className="field-icon" />
                  <input
                    type="tel"
                    id="loginPhone"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                      if (digits !== phone && otp.sentTo) {
                        otp.reset();
                        setOtpCode('');
                      }
                      setPhone(digits);
                      clearError('phone');
                    }}
                    className={`field-input ${errors.phone ? 'field-error' : ''}`}
                  />
                </div>
                {errors.phone && <span className="error-text">{errors.phone}</span>}

                <div className="otp-block">
                  {!otp.sentTo ? (
                    <button type="button" className="otp-send-btn" onClick={handleSendOtp} disabled={otp.sending}>
                      {otp.sending ? 'Sending OTP…' : 'Send OTP'}
                    </button>
                  ) : (
                    <>
                      {otp.info && (
                        <p className="otp-info" role="status">
                          {otp.info}
                          {otp.isDemo && (
                            <span className="otp-demo">Demo mode: the OTP is printed in the backend terminal.</span>
                          )}
                        </p>
                      )}
                      <div className="otp-row">
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={6}
                          placeholder="6-digit OTP"
                          aria-label="Enter the 6-digit OTP sent to your mobile"
                          className={`otp-input ${errors.otp ? 'field-error' : ''}`}
                          value={otpCode}
                          onChange={(e) => {
                            setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                            clearError('otp');
                          }}
                        />
                      </div>
                      <button
                        type="button"
                        className="otp-link"
                        onClick={handleSendOtp}
                        disabled={otp.resendIn > 0 || otp.sending}
                      >
                        {otp.resendIn > 0 ? `Resend OTP in ${otp.resendIn}s` : 'Resend OTP'}
                      </button>
                    </>
                  )}
                </div>
                {errors.otp && <span className="error-text" role="alert">{errors.otp}</span>}
              </div>
            )}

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
