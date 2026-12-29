import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ResetPasswordHeader from '../components/ResetPasswordHeader/ResetPasswordHeader';
import ResetPasswordForm from '../components/ResetPasswordForm/ResetPasswordForm';
import './UserLogin.css';
import { ROUTES } from '../../../app/config/routes';
import { useResetPassword } from '../data/useResetPassword';
import './ResetPassword.css';

/** Opened from the emailed link: /reset-password?uid=...&token=... (also used by new nurses). */
export function ResetPassword() {
  const {
    confirmPassword,
    error,
    errors,
    handleSubmit,
    linkMissing,
    loading,
    password,
    setConfirmPassword,
    setErrors,
    setPassword,
    setShowPassword,
    showPassword,
  } = useResetPassword();

  return (
    <div className="user-login-page">
      <div className="user-login-container">
        <Link to={ROUTES.LOGIN} className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Sign In</span>
        </Link>

        <ResetPasswordHeader />

        <div className="login-card">
          {linkMissing ? (
            <div className="password-done" role="alert">
              <p>This link is incomplete. Please open the link from your email again, or request a new link.</p>
              <Link to={ROUTES.FORGOT_PASSWORD} className="register-link">Request a new reset link &rarr;</Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="login-error-alert" role="alert">
                  <span>{error}</span>
                  {/expired|invalid/i.test(error) && (
                    <> <Link to={ROUTES.FORGOT_PASSWORD}>Request a new reset link.</Link></>
                  )}
                </div>
              )}
              <ResetPasswordForm confirmPassword={confirmPassword} errors={errors} handleSubmit={handleSubmit} loading={loading} password={password} setConfirmPassword={setConfirmPassword} setErrors={setErrors} setPassword={setPassword} setShowPassword={setShowPassword} showPassword={showPassword} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
