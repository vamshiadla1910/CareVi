import React from 'react';
import { Lock, EyeOff, Eye } from 'lucide-react';
import Button from '../../../../components/Button/Button';
import './ResetPasswordForm.css';

/** New password form (from the emailed link). */
export function ResetPasswordForm({ confirmPassword, errors, handleSubmit, loading, password, setConfirmPassword, setErrors, setPassword, setShowPassword, showPassword }) {
  return (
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
  );
}

export default ResetPasswordForm;
