import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  CheckCircle2,
  ShieldCheck
} from 'lucide-react';
import './UserRegister.css';

export function UserRegister() {
  const navigate = useNavigate();
  const { register } = useAuth();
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

    if (!formData.phone.trim()) {
      errs.phone = 'Phone number is required';
    } else if (!/^[0-9+ \-()]{8,15}$/.test(formData.phone.trim())) {
      errs.phone = 'Enter a valid phone number (minimum 8-10 digits)';
    }

    if (!formData.password) {
      errs.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errs.password = 'Password must be at least 6 characters long';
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
      await register(formData);
      addToast('Account created successfully! Welcome to CarePulse.', 'success');
      navigate('/');
    } catch (err) {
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

        <div className="register-card">
          <div className="register-header">
            <div className="register-logo-wrap">
              <Activity size={26} className="logo-icon" />
            </div>
            <h2>Create Your CarePulse Account</h2>
            <p>Book nursing care, follow visits, and request replacements.</p>
          </div>

          <form onSubmit={handleSubmit} className="register-form" noValidate>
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
              <div className="input-wrap">
                <Phone size={18} className="field-icon" />
                <input
                  type="tel"
                  id="regPhone"
                  name="phone"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="10-digit phone number"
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
              {errors.phone && <span className="error-text">{errors.phone}</span>}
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
                  placeholder="At least 6 characters"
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
            <Link to="/login" className="login-link">
              Sign In here &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserRegister;
