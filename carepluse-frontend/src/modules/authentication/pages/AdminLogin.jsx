import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AdminLoginHeader from '../components/AdminLoginHeader/AdminLoginHeader';
import AdminLoginForm from '../components/AdminLoginForm/AdminLoginForm';
import AdminLoginFooter from '../components/AdminLoginFooter/AdminLoginFooter';
import './AdminLogin.css';
import './Password.css';
import { ROUTES } from '../../../app/config/routes';
import { useAdminLogin } from '../data/useAdminLogin';

export function AdminLogin() {
  const {
    email,
    errors,
    handleSubmit,
    loading,
    password,
    rememberMe,
    setEmail,
    setErrors,
    setPassword,
    setRememberMe,
    setShowPassword,
    showPassword,
    authError,
  } = useAdminLogin();

  return (
    <div className="admin-login-page">
      <div className="login-backdrop-decor" />

      <div className="login-container">
        {/* Top Back Link */}
        <Link to={ROUTES.HOME} className="back-to-website-link">
          <ArrowLeft size={16} />
          <span>Back to Public Website</span>
        </Link>

        <div className="login-card">
          {/* Header */}
          <AdminLoginHeader />

          {/* Error Message */}
          {authError && (
            <div className="auth-error-banner" role="alert">
              <span>{authError}</span>
            </div>
          )}

          {/* Login Form */}
          <AdminLoginForm email={email} errors={errors} handleSubmit={handleSubmit} loading={loading} password={password} rememberMe={rememberMe} setEmail={setEmail} setErrors={setErrors} setPassword={setPassword} setRememberMe={setRememberMe} setShowPassword={setShowPassword} showPassword={showPassword} />

          <AdminLoginFooter />
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;
