import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ForgotPasswordHeader from '../components/ForgotPasswordHeader/ForgotPasswordHeader';
import ForgotPasswordForm from '../components/ForgotPasswordForm/ForgotPasswordForm';
import './UserLogin.css';
import { useForgotPassword } from '../data/useForgotPassword';
import './ForgotPassword.css';

/**
 * Forgot password: registered email + new password + confirm. No email is sent.
 * Used from the user sign-in (/forgot-password) and the admin sign-in (/admin/forgot-password).
 */
export function ForgotPassword({ admin = false }) {
  const {
    loginPath,
    clear,
    confirmPassword,
    email,
    error,
    errors,
    handleSubmit,
    loading,
    newPassword,
    setConfirmPassword,
    setEmail,
    setNewPassword,
    setShowPassword,
    showPassword,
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

          <ForgotPasswordForm clear={clear} confirmPassword={confirmPassword} email={email} errors={errors} handleSubmit={handleSubmit} loading={loading} newPassword={newPassword} setConfirmPassword={setConfirmPassword} setEmail={setEmail} setNewPassword={setNewPassword} setShowPassword={setShowPassword} showPassword={showPassword} />
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
