import React, { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useNotification } from '../../../context/NotificationContext';
import Button from '../../../components/Button/Button';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Activity,
  ArrowLeft,
  Camera,
  X,
  CheckCircle2
} from 'lucide-react';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, resizeImageToDataUrl, getInitials } from '../../../utils/image';
import { useOtpRequest } from '../Otp/useOtpRequest';
import '../Otp/Otp.css';
import './UserRegister.css';

const FIELD_NAMES = ['fullName', 'email', 'phone', 'password', 'confirmPassword', 'avatar'];

function phoneError(phone) {
  if (!phone.trim()) return 'Phone number is required';
  if (phone.length !== 10) return 'Phone number must be exactly 10 digits';
  if (!/^[6-9]/.test(phone)) return 'Enter a valid Indian mobile number (starts with 6, 7, 8 or 9)';
  return '';
}

export function UserRegister() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, verifyRegistrationOtp } = useAuth();
  // where to go after signing in (e.g. back to a filled Book Appointment form)
  const from = location.state?.from;
  const fromBooking = Boolean(location.state?.fromBooking);
  const { addToast } = useNotification();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Optional profile photo (stored as a small square JPEG data URL)
  const [avatar, setAvatar] = useState('');
  const [avatarBusy, setAvatarBusy] = useState(false);
  const photoInputRef = useRef(null);

  // Mobile verification by OTP
  const otp = useOtpRequest('register');
  const [otpCode, setOtpCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verificationToken, setVerificationToken] = useState('');

  const resetOtp = () => {
    otp.reset();
    setOtpCode('');
    setVerificationToken('');
    setErrors((prev) => ({ ...prev, otp: '' }));
  };

  const handleSendOtp = async () => {
    const err = phoneError(formData.phone);
    if (err) {
      setErrors((prev) => ({ ...prev, phone: err }));
      return;
    }
    setErrors((prev) => ({ ...prev, phone: '', otp: '' }));
    try {
      await otp.send(formData.phone);
      setOtpCode('');
      addToast('OTP sent to your mobile number.', 'success');
    } catch (e) {
      setErrors((prev) => ({ ...prev, phone: e.message }));
    }
  };

  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otpCode)) {
      setErrors((prev) => ({ ...prev, otp: 'Enter the 6-digit OTP' }));
      return;
    }
    setVerifying(true);
    try {
      const token = await verifyRegistrationOtp(formData.phone, otpCode);
      setVerificationToken(token);
      setErrors((prev) => ({ ...prev, otp: '', phone: '' }));
      addToast('Mobile number verified.', 'success');
    } catch (e) {
      setErrors((prev) => ({ ...prev, otp: e.message }));
    } finally {
      setVerifying(false);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow picking the same file again
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrors((prev) => ({ ...prev, avatar: 'Please choose a JPG, PNG or WEBP image' }));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setErrors((prev) => ({ ...prev, avatar: 'Image must be 5 MB or smaller' }));
      return;
    }

    setAvatarBusy(true);
    try {
      setAvatar(await resizeImageToDataUrl(file));
      setErrors((prev) => ({ ...prev, avatar: '' }));
    } catch (err) {
      setErrors((prev) => ({ ...prev, avatar: err.message }));
    } finally {
      setAvatarBusy(false);
    }
  };

  const removePhoto = () => {
    setAvatar('');
    setErrors((prev) => ({ ...prev, avatar: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!formData.fullName.trim()) {
      errs.fullName = 'Full Name is required';
    } else if (formData.fullName.trim().length < 3) {
      errs.fullName = 'Name must be at least 3 characters long';
    }

    if (!formData.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = 'Enter a valid email address';
    }

    const phoneErr = phoneError(formData.phone);
    if (phoneErr) {
      errs.phone = phoneErr;
    } else if (!verificationToken) {
      errs.otp = otp.sentTo
        ? 'Enter the OTP and tap Verify to confirm your mobile number'
        : 'Verify your mobile number: tap Send OTP';
    }

    if (!formData.password) {
      errs.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errs.password = 'Password must be at least 8 characters long';
    }

    if (!formData.confirmPassword) {
      errs.confirmPassword = 'Confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await register({ ...formData, avatar, verificationToken });
      addToast('Account created! Please sign in to continue.', 'success');
      // Not signed in yet — go to Login with the new email filled in
      navigate('/login', { replace: true, state: { registeredEmail: formData.email.trim().toLowerCase(), from, fromBooking } });
    } catch (err) {
      // Show the server's field errors next to the fields
      const serverErrs = {};
      Object.entries(err.errors || {}).forEach(([field, msgs]) => {
        if (FIELD_NAMES.includes(field)) serverErrs[field] = Array.isArray(msgs) ? msgs[0] : String(msgs);
      });
      if (/verif/i.test(err.message || '') && !serverErrs.password) {
        resetOtp();
        serverErrs.otp = err.message;
      }
      setErrors((prev) => ({ ...prev, ...serverErrs }));
      addToast(err.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-register-page">
      <div className="register-container">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Home</span>
        </Link>
<div className="register-header">
            <div className="register-logo-wrap">
              <Activity size={26} className="logo-icon" />
            </div>
            <h2>Create Your CarePulse Account</h2>
            <p>Book nursing care, follow visits, and request replacements.</p>
          </div>
        <div className="register-card">
          {fromBooking && (
            <div className="register-booking-note" role="status">
              <b>One more step to send your appointment request.</b> Create your account; your form details are saved
              and will be filled in again after you sign in.
            </div>
          )}
          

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

                    // Allow letters and spaces only
                    if (/^[A-Za-z\s]*$/.test(value)) {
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
                  disabled={Boolean(verificationToken)}
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
                    if (digitsOnly !== formData.phone && (otp.sentTo || verificationToken)) resetOtp();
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

              {verificationToken ? (
                <div className="otp-verified" role="status">
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Mobile number verified</span>
                  <button type="button" className="otp-link" onClick={resetOtp}>Change number</button>
                </div>
              ) : (
                <div className="otp-block">
                  {!otp.sentTo ? (
                    <button type="button" className="otp-send-btn" onClick={handleSendOtp} disabled={otp.sending}>
                      {otp.sending ? 'Sending OTP…' : 'Send OTP'}
                    </button>
                  ) : (
                    <>
                      {otp.info && (
                        <p className="otp-info" role="status">
                          {otp.info}
                          {otp.isDemo && (
                            <span className="otp-demo">Demo mode: the OTP is printed in the backend terminal.</span>
                          )}
                        </p>
                      )}
                      <div className="otp-row">
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={6}
                          placeholder="6-digit OTP"
                          aria-label="Enter the 6-digit OTP sent to your mobile"
                          className={`otp-input ${errors.otp ? 'field-error' : ''}`}
                          value={otpCode}
                          onChange={(e) => {
                            setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                            if (errors.otp) setErrors((prev) => ({ ...prev, otp: '' }));
                          }}
                        />
                        <button type="button" className="otp-verify-btn" onClick={handleVerifyOtp} disabled={verifying}>
                          {verifying ? 'Verifying…' : 'Verify'}
                        </button>
                      </div>
                      <button
                        type="button"
                        className="otp-link"
                        onClick={handleSendOtp}
                        disabled={otp.resendIn > 0 || otp.sending}
                      >
                        {otp.resendIn > 0 ? `Resend OTP in ${otp.resendIn}s` : 'Resend OTP'}
                      </button>
                    </>
                  )}
                </div>
              )}
              {errors.otp && <span className="error-text" role="alert">{errors.otp}</span>}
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

          <div className="register-footer">
            <span>Already have an account?</span>
            <Link to="/login" state={{ from, fromBooking }} className="login-link">
              Sign In here &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserRegister;
