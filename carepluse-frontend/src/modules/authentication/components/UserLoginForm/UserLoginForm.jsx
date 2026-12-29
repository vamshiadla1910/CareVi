import React from 'react';
import { User, Lock, EyeOff, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../../app/config/routes';
import Button from '../../../../components/Button/Button';
import './UserLoginForm.css';

/** Email or mobile + password sign-in form. */
export function UserLoginForm({ clearError, errors, handleSubmit, identifier, loading, password, rememberMe, setIdentifier, setPassword, setRememberMe, setShowPassword, showPassword }) {
  return (
    <form onSubmit={handleSubmit} className="login-form" noValidate>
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
          <Link to={ROUTES.FORGOT_PASSWORD} className="forgot-link">Forgot password?</Link>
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
  );
}

export default UserLoginForm;
