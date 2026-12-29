import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ForgotPasswordHeader from '../components/ForgotPasswordHeader/ForgotPasswordHeader';
import ForgotPasswordForm from '../components/ForgotPasswordForm/ForgotPasswordForm';
import './UserLogin.css';
import { useForgotPassword } from '../data/useForgotPassword';
import './ForgotPassword.css';

/**
 * Request a one-time password reset link by email.
 * Used from the user sign-in (/forgot-password) and the admin sign-in (/admin/forgot-password).
 */
export function ForgotPassword({ admin = false }) {
  const {
    loginPath,
    clear,
    email,
    error,
    errors,
    handleSubmit,
    loading,
    setEmail,
  } = useForgotPassword(admin);

  return (
    <div className="user-login-page">
      <div className="user-login-container">
        <Link to={loginPath} className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Sign In</span>
        </Link>

        <ForgotPasswordHeader admin={admin} />

        <div className="login-card">
          {error && (
            <div className="login-error-alert" role="alert">
              <span>{error}</span>
            </div>
          )}

          <ForgotPasswordForm clear={clear} email={email} errors={errors} handleSubmit={handleSubmit} loading={loading} setEmail={setEmail} />
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
