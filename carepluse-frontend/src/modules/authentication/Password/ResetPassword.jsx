import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../../components/Button/Button';
import { useNotification } from '../../../context/NotificationContext';
import { resetPassword } from '../../../services/authService';
import { Lock, Eye, EyeOff, Activity, ArrowLeft } from 'lucide-react';
import '../Login/UserLogin.css';
import './Password.css';

/** Opened from the emailed link: /reset-password?uid=...&token=... (also used by new nurses). */
export function ResetPassword() {
  const [params] = useSearchParams();
  const uid = params.get('uid') || '';
  const token = params.get('token') || '';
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
    if (password.length < 8) errs.password = 'Password must be at least 8 characters';
    if (confirmPassword !== password) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      const message = await resetPassword({ uid, token, password, confirmPassword });
      addToast(message || 'Your password has been set. Please sign in.', 'success');
      navigate('/login', { replace: true });
    } catch (err) {
      setErrors({
        password: err.errors?.password?.join(' ') || '',
        confirmPassword: err.errors?.confirmPassword?.join(' ') || '',
      });
      setError(err.message || 'Could not set the password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const linkMissing = !uid || !token;

  return (
    <div className="user-login-page">
      <div className="user-login-container">
        <Link to="/login" className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Sign In</span>
        </Link>

        <div className="login-header">
          <div className="login-logo-wrap">
            <Activity size={22} className="logo-icon" />
          </div>
          <h2>Set a new password</h2>
          <p>Choose a password you do not use on other websites.</p>
        </div>

        <div className="login-card">
          {linkMissing ? (
            <div className="password-done" role="alert">
              <p>This link is incomplete. Please open the link from your email again, or request a new link.</p>
              <Link to="/forgot-password" className="register-link">Request a new reset link &rarr;</Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="login-error-alert" role="alert">
                  <span>{error}</span>
                  {/expired|invalid/i.test(error) && (
                    <> <Link to="/forgot-password">Request a new reset link.</Link></>
                  )}
                </div>
              )}
              <form onSubmit={handleSubmit} className="login-form" noValidate>
                <div className="form-group">
                  <label htmlFor="newPassword">New Password</label>
                  <div className="input-wrap">
                    <Lock size={18} className="field-icon" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="newPassword"
                      autoComplete="new-password"
                      placeholder="At least 8 characters"
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: '' })); }}
                      className={`field-input ${errors.password ? 'field-error' : ''}`}
                    />
                    <button type="button" className="eye-toggle" onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility">
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.password && <span className="error-text">{errors.password}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="confirmNewPassword">Confirm New Password</label>
                  <div className="input-wrap">
                    <Lock size={18} className="field-icon" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="confirmNewPassword"
                      autoComplete="new-password"
                      placeholder="Type the password again"
                      value={confirmPassword}
                      onChange={(e) => { setConfirmPassword(e.target.value); setErrors((p) => ({ ...p, confirmPassword: '' })); }}
                      className={`field-input ${errors.confirmPassword ? 'field-error' : ''}`}
                    />
                  </div>
                  {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
                </div>
                <Button type="submit" variant="primary" size="sm" fullWidth loading={loading} className="submit-btn">
                  Save New Password
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
