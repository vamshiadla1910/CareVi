import React from 'react';
import { getInitials } from '../../../../utils/image';
import { User, Camera, X, Mail, Phone, Lock, EyeOff, Eye } from 'lucide-react';
import Button from '../../../../components/Button/Button';
import './UserRegisterForm.css';

/** Registration form (name, email, phone, photo, password). */
export function UserRegisterForm({ avatar, avatarBusy, errors, formData, handleChange, handlePhotoChange, handleSubmit, loading, photoInputRef, removePhoto, setShowConfirmPassword, setShowPassword, showConfirmPassword, showPassword }) {
  return (
    <form onSubmit={handleSubmit} className="register-form" noValidate>
      {/* 0. Profile photo (optional) — a <fieldset>, so the div-based grid rules below are unaffected */}
      <fieldset className="register-photo">
        <legend className="register-photo-legend">Profile Photo (optional)</legend>
        <div className="register-photo-row">
          <button
            type="button"
            className="register-photo-preview"
            onClick={() => photoInputRef.current?.click()}
            aria-label={avatar ? 'Change profile photo' : 'Upload profile photo'}
            disabled={avatarBusy}
          >
            {avatar ? (
              <img src={avatar} alt="Your profile photo preview" />
            ) : (
              <span className="register-photo-initials" aria-hidden="true">
                {formData.fullName.trim() ? getInitials(formData.fullName) : <User size={26} />}
              </span>
            )}
            <span className="register-photo-badge" aria-hidden="true">
              <Camera size={14} />
            </span>
          </button>
    
          <div className="register-photo-actions">
            <button
              type="button"
              className="register-photo-btn"
              onClick={() => photoInputRef.current?.click()}
              disabled={avatarBusy}
            >
              {avatarBusy ? 'Processing…' : avatar ? 'Change photo' : 'Upload photo'}
            </button>
            {avatar && (
              <button type="button" className="register-photo-remove" onClick={removePhoto}>
                <X size={14} aria-hidden="true" /> Remove
              </button>
            )}
            <small className="register-photo-hint">JPG, PNG or WEBP · max 5 MB</small>
          </div>
    
          <input
            ref={photoInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="register-photo-input"
            onChange={handlePhotoChange}
            tabIndex={-1}
            aria-hidden="true"
          />
        </div>
        {errors.avatar && <span className="error-text" role="alert">{errors.avatar}</span>}
      </fieldset>
    
      {/* 1. Full Name */}
      <div className="form-group">
        <label htmlFor="regFullName">Full Name *</label>
        <div className="input-wrap">
          <User size={18} className="field-icon" />
          <input
            type="text"
            id="regFullName"
            name="fullName"
            placeholder="e.g. Ananya Deshpande"
            value={formData.fullName}
            onChange={(e) => {
              const value = e.target.value;
    
              // Letters (any script), spaces, dots, hyphens and apostrophes
              if (/^[\p{L}\p{M}\s.'-]*$/u.test(value)) {
                handleChange(e);
              }
            }}
            className={`field-input ${errors.fullName ? "field-error" : ""}`}
          />
        </div>
        {errors.fullName && (
          <span className="error-text">{errors.fullName}</span>
        )}
      </div>
    
      {/* 2. Email Address */}
      <div className="form-group">
        <label htmlFor="regEmail">Email Address *</label>
        <div className="input-wrap">
          <Mail size={18} className="field-icon" />
          <input
            type="email"
            id="regEmail"
            name="email"
            placeholder="ananya.patient@gmail.com"
            value={formData.email}
            onChange={handleChange}
            className={`field-input ${errors.email ? 'field-error' : ''}`}
          />
        </div>
        {errors.email && <span className="error-text">{errors.email}</span>}
      </div>
    
      {/* 3. Phone Number */}
      <div className="form-group">
        <label htmlFor="regPhone">Phone Number *</label>
        <div className="input-wrap input-wrap--phone">
          <Phone size={18} className="field-icon" />
          <span className="phone-country" aria-hidden="true">+91</span>
          <input
            type="tel"
            id="regPhone"
            name="phone"
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit mobile number"
            aria-label="Phone number, India +91, 10 digits"
            autoComplete="tel-national"
            value={formData.phone}
            onChange={(e) => {
              const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
              handleChange({
                ...e,
                target: { ...e.target, name: "phone", value: digitsOnly },
              });
            }}
            className={`field-input ${errors.phone ? "field-error" : ""}`}
          />
        </div>
        {errors.phone
          ? <span className="error-text">{errors.phone}</span>
          : <small className="phone-hint">India (+91) · {formData.phone.length}/10 digits</small>}
      </div>
    
      {/* 4. Password */}
      <div className="form-group">
        <label htmlFor="regPassword">Password *</label>
        <div className="input-wrap">
          <Lock size={18} className="field-icon" />
          <input
            type={showPassword ? 'text' : 'password'}
            id="regPassword"
            name="password"
            placeholder="At least 8 characters"
            value={formData.password}
            onChange={handleChange}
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
    
      {/* 5. Confirm Password */}
      <div className="form-group">
        <label htmlFor="regConfirmPassword">Confirm Password *</label>
        <div className="input-wrap">
          <Lock size={18} className="field-icon" />
          <input
            type={showConfirmPassword ? 'text' : 'password'}
            id="regConfirmPassword"
            name="confirmPassword"
            placeholder="Re-enter password"
            value={formData.confirmPassword}
            onChange={handleChange}
            className={`field-input ${errors.confirmPassword ? 'field-error' : ''}`}
          />
          <button
            type="button"
            className="eye-toggle"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            aria-label="Toggle confirm password visibility"
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
      </div>
    
      <Button
        type="submit"
        variant="primary"
        size="md"
        fullWidth
        loading={loading}
        className="submit-btn"
      >
        Complete Registration
      </Button>
    
    </form>
  );
}

export default UserRegisterForm;
