import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import UserRegisterHeader from '../components/UserRegisterHeader/UserRegisterHeader';
import UserRegisterForm from '../components/UserRegisterForm/UserRegisterForm';
import UserRegisterFooter from '../components/UserRegisterFooter/UserRegisterFooter';
import './UserRegister.css';
import { ROUTES } from '../../../app/config/routes';
import { useUserRegister } from '../data/useUserRegister';

export function UserRegister() {
  const {
    from,
    fromBooking,
    avatar,
    avatarBusy,
    errors,
    formData,
    handleChange,
    handlePhotoChange,
    handleSubmit,
    loading,
    photoInputRef,
    removePhoto,
    setShowConfirmPassword,
    setShowPassword,
    showConfirmPassword,
    showPassword,
  } = useUserRegister();

  return (
    <div className="user-register-page">
      <div className="register-container">
        <Link to={ROUTES.HOME} className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Home</span>
        </Link>
        <UserRegisterHeader />
        <div className="register-card">
          {fromBooking && (
            <div className="register-booking-note" role="status">
              <b>One more step to send your appointment request.</b> Create your account; your form details are saved
              and will be filled in again after you sign in.
            </div>
          )}

          <UserRegisterForm avatar={avatar} avatarBusy={avatarBusy} errors={errors} formData={formData} handleChange={handleChange} handlePhotoChange={handlePhotoChange} handleSubmit={handleSubmit} loading={loading} photoInputRef={photoInputRef} removePhoto={removePhoto} setShowConfirmPassword={setShowConfirmPassword} setShowPassword={setShowPassword} showConfirmPassword={showConfirmPassword} showPassword={showPassword} />

          <UserRegisterFooter from={from} fromBooking={fromBooking} />
        </div>
      </div>
    </div>
  );
}

export default UserRegister;
