import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import UserLoginHeader from '../components/UserLoginHeader/UserLoginHeader';
import UserLoginForm from '../components/UserLoginForm/UserLoginForm';
import UserLoginFooter from '../components/UserLoginFooter/UserLoginFooter';
import './UserLogin.css';
import './Password.css';
import { ROUTES } from '../../../app/config/routes';
import { useUserLogin } from '../data/useUserLogin';

export function UserLogin() {
  const {
    location,
    clearError,
    errors,
    handleSubmit,
    identifier,
    loading,
    loginError,
    password,
    rememberMe,
    setIdentifier,
    setPassword,
    setRememberMe,
    setShowPassword,
    showPassword,
  } = useUserLogin();

  return (
    <div className="user-login-page">
      <div className="user-login-container">
        <Link to={ROUTES.HOME} className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Public Website</span>
        </Link>

        <UserLoginHeader />

        <div className="login-card">
          {location.state?.fromBooking && !loginError && (
            <div className="login-booking-note" role="status">
              Sign in to send your appointment request. Your form details are saved.
            </div>
          )}

          {loginError && (
            <div className="login-error-alert" role="alert">
              <span>{loginError}</span>
            </div>
          )}

          <UserLoginForm clearError={clearError} errors={errors} handleSubmit={handleSubmit} identifier={identifier} loading={loading} password={password} rememberMe={rememberMe} setIdentifier={setIdentifier} setPassword={setPassword} setRememberMe={setRememberMe} setShowPassword={setShowPassword} showPassword={showPassword} />

          <UserLoginFooter location={location} />
        </div>
      </div>
    </div>
  );
}

export default UserLogin;
