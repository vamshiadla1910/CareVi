import React from 'react';
import { Mail, Lock, EyeOff, Eye } from 'lucide-react';
import Button from '../../../../components/Button/Button';
import './ForgotPasswordForm.css';

/** Email + new password form. */
export function ForgotPasswordForm({ clear, confirmPassword, email, errors, handleSubmit, loading, newPassword, setConfirmPassword, setEmail, setNewPassword, setShowPassword, showPassword }) {
  return (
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
  );
}

export default ForgotPasswordForm;
