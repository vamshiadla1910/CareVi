import React from 'react';
import { Mail, Lock, EyeOff, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../../app/config/routes';
import Button from '../../../../components/Button/Button';
import './AdminLoginForm.css';

/** Admin sign-in form. */
export function AdminLoginForm({ email, errors, handleSubmit, loading, password, rememberMe, setEmail, setErrors, setPassword, setRememberMe, setShowPassword, showPassword }) {
  return (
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
          <Link to={ROUTES.ADMIN_FORGOT_PASSWORD} className="forgot-link">Forgot password?</Link>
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
  );
}

export default AdminLoginForm;
