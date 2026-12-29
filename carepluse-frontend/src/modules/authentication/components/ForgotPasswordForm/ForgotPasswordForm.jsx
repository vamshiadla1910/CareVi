import React from 'react';
import { Mail } from 'lucide-react';
import Button from '../../../../components/Button/Button';
import './ForgotPasswordForm.css';

/** Request a one-time password reset link by email. */
export function ForgotPasswordForm({ clear, email, errors, handleSubmit, loading, setEmail }) {
  return (
    <form onSubmit={handleSubmit} className="login-form" noValidate>
      <div className="form-group">
        <label htmlFor="fpEmail">Registered Email</label>
        <div className="input-wrap">
          <Mail size={18} className="field-icon" />
          <input
            type="email"
            id="fpEmail"
            autoComplete="email"
            placeholder="Your registered email address"
            value={email}
            onChange={(event) => { setEmail(event.target.value); clear('email'); }}
            className={`field-input ${errors.email ? 'field-error' : ''}`}
          />
        </div>
        {errors.email && <span className="error-text">{errors.email}</span>}
      </div>
      <Button type="submit" variant="primary" size="sm" fullWidth loading={loading} className="submit-btn">
        Send Reset Link
      </Button>
    </form>
  );
}

export default ForgotPasswordForm;
