import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { NURSING_SERVICES } from '../../../../services/mockData';
import { submitPatientRequest } from '../../../../services/patientService';
import { useNotification } from '../../../../context/NotificationContext';
import { useAuth } from '../../../../context/AuthContext';
import Button from '../../../../components/Button/Button';
import Card from '../../../../components/Shared/Card/Card';
import SubmissionWaitingScreen from '../../components/SubmissionWaitingScreen/SubmissionWaitingScreen';
import {
  CalendarCheck,
  User,
  Phone,
  MapPin,
  Stethoscope,
  FileText,
  Clock,
  Calendar,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
  Send
} from 'lucide-react';
import './BookAppointment.css';

/** Form card; its entrance plays as soon as the page opens. */
function IntakeCard({ children }) {
  return (
    <div className="intake">
      <Card className="appointment-form-card">
        {children}
      </Card>
    </div>
  );
}

// A signed-out visitor's filled form waits here while they sign up / sign in
const DRAFT_KEY = 'carepulse_booking_draft';

/** "+91 98201 55667" / "919820155667" / "9820155667" → "9820155667" (the 10 digits after +91) */
function toLocalTen(phone) {
  const raw = String(phone || '');
  const digits = raw.replace(/\D/g, '');
  // drop the country code only when it is really there ("+91 …" or a full 12-digit 91XXXXXXXXXX);
  // otherwise just ignore digits past the 10th
  const hasCode = digits.startsWith('91') && (raw.trim().startsWith('+') || digits.length === 12);
  return (hasCode ? digits.slice(2) : digits).slice(0, 10);
}

function readDraft() {
  try {
    const d = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null');
    return d && typeof d === 'object' ? d : null;
  } catch {
    return null;
  }
}

export function BookAppointment() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const { user, isAuthenticated } = useAuth();

  const [restoredDraft] = useState(() => Boolean(readDraft()));
  const [formData, setFormData] = useState(() => ({
    patientName: '',
    phone: '',
    address: '',
    serviceRequired: '',
    purpose: '',
    description: '',
    treatmentTime: '',
    preferredDate: '',
    ...(readDraft() || {}),
  }));

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(null);
  const [submitError, setSubmitError] = useState(null);

  // Auto-fill from authenticated user or service selection navigation state
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      patientName: prev.patientName || user?.name || user?.fullName || '',
      phone: prev.phone || toLocalTen(user?.phone),
      address: prev.address || user?.address || '',
      serviceRequired: location.state?.purpose || location.state?.service || prev.serviceRequired || '',
      purpose: location.state?.purpose || prev.purpose || '',
    }));
  }, [location.state, user]);

  const validate = () => {
    const errs = {};

    // 1. Patient Name
    if (!formData.patientName.trim()) {
      errs.patientName = 'Patient Name is required';
    } else if (formData.patientName.trim().length < 3) {
      errs.patientName = 'Patient Name must be at least 3 characters';
    }

    // 2. Phone Number
    if (!formData.phone) {
      errs.phone = 'Phone Number is required';
    } else if (formData.phone.length !== 10) {
      errs.phone = 'Phone number must be exactly 10 digits';
    } else if (!/^[6-9]/.test(formData.phone)) {
      errs.phone = 'Enter a valid Indian mobile number (starts with 6, 7, 8 or 9)';
    }

    // 3. Address
    if (!formData.address.trim()) {
      errs.address = 'Patient residence address is required for nurse dispatch';
    }

    // 4. Service Required
    if (!formData.serviceRequired.trim()) {
      errs.serviceRequired = 'Please select a nursing service from our catalog';
    }

    // 5. Purpose of Service
    if (!formData.purpose.trim()) {
      errs.purpose = 'Please specify the primary care purpose';
    }

    // 6. Description / Details
    if (!formData.description.trim()) {
      errs.description = 'Clinical description of condition / treatment is required';
    } else if (formData.description.trim().length < 10) {
      errs.description = 'Please provide at least 10 characters describing patient needs';
    }

    // 7. Preferred Treatment Time
    if (!formData.treatmentTime.trim()) {
      errs.treatmentTime = 'Preferred treatment / service time is required';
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

  const handleServiceSelect = (e) => {
    const selected = e.target.value;
    setFormData((prev) => ({
      ...prev,
      serviceRequired: selected,
      purpose: prev.purpose && prev.purpose !== prev.serviceRequired ? prev.purpose : selected,
    }));
    if (errors.serviceRequired) {
      setErrors((prev) => ({ ...prev, serviceRequired: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) {
      addToast('Please complete all required fields correctly.', 'error');
      return;
    }

    // Not signed in: keep the filled form and go to Sign Up; it comes back filled after signing in
    if (!isAuthenticated) {
      try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(formData)); } catch { /* storage blocked */ }
      addToast('Please create an account to send your request. Your details are saved.', 'info');
      navigate('/register', { state: { from: { pathname: '/book-appointment' }, fromBooking: true } });
      return;
    }

    setLoading(true);
    try {
      const response = await submitPatientRequest({
        patientName: formData.patientName,
        // saved as "+91 98765 43210", the same style as the rest of the site
        phone: `+91 ${formData.phone.slice(0, 5)} ${formData.phone.slice(5)}`,
        address: formData.address,
        serviceRequired: formData.serviceRequired,
        purpose: formData.purpose,
        description: formData.description,
        treatmentTime: formData.treatmentTime,
        preferredDate: formData.preferredDate || null,
      });

      try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* storage blocked */ }
      setSubmissionSuccess(response.patient);
      addToast('Appointment request submitted successfully! Awaiting clinical approval.', 'success');

      setFormData({
        patientName: '',
        phone: '',
        address: '',
        serviceRequired: '',
        purpose: '',
        description: '',
        treatmentTime: '',
        preferredDate: '',
      });
      setErrors({});
    } catch (err) {
      const msg = err.message || 'Failed to submit appointment request. Please try again.';
      setSubmitError(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="book-appointment-page">
      {/* 1. Appointment Hero / Introduction */}
      <section className="appointment-hero-section">
        <div className="container text-center">
          <span className="section-badge">
            <CalendarCheck size={14} />
            CarePulse Clinical Intake
          </span>
          <h1 className="appointment-hero-title">Book a Nursing Care Appointment</h1>
          <p className="appointment-hero-sub">
            Request professional nursing care for yourself or your loved ones. Submit your appointment request, and our team will contact you after reviewing your requirements.
          </p>

          <div className="hero-reassurance-pills">
            <div className="reassurance-pill">
              <ShieldCheck size={16} />
              <span>Verified RN & GNM Nurses</span>
            </div>
            <div className="reassurance-pill">
              <Clock size={16} />
              <span>Review Within 30 Minutes</span>
            </div>
            <div className="reassurance-pill">
              <CheckCircle2 size={16} />
              <span>Transparent Advance Quotations</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Main Appointment Form Container */}
      <section className="appointment-form-section section-padding">
        <div className="container appointment-container-narrow">
          {submissionSuccess ? (
            <SubmissionWaitingScreen
              patient={submissionSuccess}
              onReset={() => setSubmissionSuccess(null)}
              message="Thank you for choosing our nursing care services. Your request has been received and is currently awaiting review by our team."
            />
          ) : (
            <IntakeCard>
              <div className="appointment-form-header">
                <div>
                  <h2 className="form-title">Patient Care Intake Form</h2>
                  <p className="form-subtitle">
                    Request professional nursing care for yourself or your loved ones. Submit your appointment request, and our team will contact you after reviewing your requirements.
                  </p>
                </div>
              </div>

              {restoredDraft && isAuthenticated && (
                <div className="appointment-draft-banner" role="status">
                  <CheckCircle2 size={20} aria-hidden="true" />
                  <span>Welcome! Your details are filled in. Check them and click <b>Submit Appointment Request</b>.</span>
                </div>
              )}

              {submitError && (
                <div className="appointment-error-banner" role="alert">
                  <AlertCircle size={20} />
                  <span>{submitError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="appointment-form-grid" noValidate>

                {/* 1. Patient Name */}
                <div className="form-group">
                  <label htmlFor="patientName" className="field-label">
                    1. Patient Name <span className="req">*</span>
                  </label>

                  <div className="input-wrap">
                    <User size={18} className="field-icon" />

                    <input
                      type="text"
                      id="patientName"
                      name="patientName"
                      placeholder="e.g. Rameshwar Dayal"
                      value={formData.patientName || ''}
                      onChange={(e) => {
                        const value = e.target.value;

                        if (/^[a-zA-Z\s]*$/.test(value)) {
                          handleChange(e);
                        }
                      }}
                      className={`form-input ${errors.patientName ? 'input-error' : ''}`}
                    />
                  </div>

                  {errors.patientName && (
                    <span className="error-text">{errors.patientName}</span>
                  )}
                </div>
                
                {/* 2. Phone Number */}
                  <div className="form-group">
                    <label htmlFor="phone" className="field-label">
                      2. Phone Number <span className="req">*</span>
                    </label>

                    <div className="input-wrap input-wrap--phone">
                      <Phone size={18} className="field-icon" />
                      <span className="phone-code" aria-hidden="true">+91</span>

                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        aria-label="Phone number, India +91, 10 digits"
                        placeholder="10-digit mobile number"
                        value={formData.phone || ''}
                        onChange={(e) => {
                          // digits only, at most 10 (no maxLength, so a pasted "+91 98765 43210" isn't cut short first)
                          const digits = toLocalTen(e.target.value);
                          handleChange({ target: { name: 'phone', value: digits } });
                        }}
                        className={`form-input ${errors.phone ? 'input-error' : ''}`}
                      />
                    </div>

                    {errors.phone ? (
                      <span className="error-text">{errors.phone}</span>
                    ) : (
                      <small className="phone-hint">India (+91) · {(formData.phone || '').length}/10 digits</small>
                    )}
                  </div>
                  
                
                {/* 3. Address */}
                <div className="form-group form-group-full">
                  <label htmlFor="address" className="field-label">
                    3. Patient Residence Address (Nurse Dispatch Location) <span className="req">*</span>
                  </label>
                  <div className="input-wrap">
                    <MapPin size={18} className="field-icon" />
                    <input
                      type="text"
                      id="address"
                      name="address"
                      placeholder="e.g. Flat B-402, Sunshine Heights, Powai, Mumbai - 400076"
                      value={formData.address}
                      onChange={handleChange}
                      className={`form-input ${errors.address ? 'input-error' : ''}`}
                    />
                  </div>
                  {errors.address && <span className="error-text">{errors.address}</span>}
                </div>

                {/* 4. Service Required */}
                <div className="form-group">
                  <label htmlFor="serviceRequired" className="field-label">
                    4. Service Required <span className="req">*</span>
                  </label>
                  <div className="input-wrap">
                    <Stethoscope size={18} className="field-icon" />
                    <select
                      id="serviceRequired"
                      name="serviceRequired"
                      value={formData.serviceRequired}
                      onChange={handleServiceSelect}
                      className={`form-select ${errors.serviceRequired ? 'input-error' : ''}`}
                    >
                      <option value="">Select Nursing Service...</option>
                      {NURSING_SERVICES.map((srv) => (
                        <option key={srv.id} value={srv.name}>
                          {srv.name}
                        </option>
                      ))}
                      <option value="Other Specialized Clinical Care">Other Specialized Clinical Care</option>
                    </select>
                  </div>
                  {errors.serviceRequired && <span className="error-text">{errors.serviceRequired}</span>}
                </div>

                {/* 5. Purpose of Service */}
                <div className="form-group">
                  <label htmlFor="purpose" className="field-label">
                    5. Purpose of Service <span className="req">*</span>
                  </label>
                  <div className="input-wrap">
                    <FileText size={18} className="field-icon" />
                    <input
                      type="text"
                      id="purpose"
                      name="purpose"
                      placeholder="e.g. Post-operative wound care, tracheostomy suctioning"
                      value={formData.purpose}
                      onChange={handleChange}
                      className={`form-input ${errors.purpose ? 'input-error' : ''}`}
                    />
                  </div>
                  {errors.purpose && <span className="error-text">{errors.purpose}</span>}
                </div>

                {/* 6. Description / Additional Care Details */}
                <div className="form-group form-group-full">
                  <label htmlFor="description" className="field-label">
                    6. Description / Additional Care Details <span className="req">*</span>
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows="3"
                    placeholder="Describe diagnosis, doctor recommendations, catheter/drain status, mobility level, medications, etc."
                    value={formData.description}
                    onChange={handleChange}
                    className={`form-textarea ${errors.description ? 'input-error' : ''}`}
                  />
                  {errors.description && <span className="error-text">{errors.description}</span>}
                </div>

                {/* 7. Preferred Treatment / Service Time */}
                <div className="form-group">
                  <label htmlFor="treatmentTime" className="field-label">
                    7. Preferred Treatment / Service Time <span className="req">*</span>
                  </label>
                  <div className="input-wrap">
                    <Clock size={18} className="field-icon" />
                    <input
                      type="text"
                      id="treatmentTime"
                      name="treatmentTime"
                      placeholder="e.g. 12-Hour Day Shift (8:00 AM - 8:00 PM)"
                      value={formData.treatmentTime}
                      onChange={handleChange}
                      className={`form-input ${errors.treatmentTime ? 'input-error' : ''}`}
                    />
                  </div>
                  {errors.treatmentTime && <span className="error-text">{errors.treatmentTime}</span>}
                </div>

                {/* 8. Preferred Date (Optional) */}
                <div className="form-group">
                  <label htmlFor="preferredDate" className="field-label">
                    8. Preferred Start Date (Optional)
                  </label>

                  <div className="input-wrap">
                    <Calendar size={18} className="field-icon" />

                    <input
                      type="date"
                      id="preferredDate"
                      name="preferredDate"
                      value={formData.preferredDate || ''}
                      min={new Date().toLocaleDateString('en-CA')}
                      onChange={handleChange}
                      className="form-input"
                    />
                  </div>
                </div>

                {/* Submit Row */}
                <div className="form-submit-full">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={loading}
                    icon={Send}
                    iconPosition="right"
                    className="appointment-submit-btn"
                  >
                    Submit Appointment Request
                  </Button>
                  <p className="submit-privacy-note">
                    <ShieldCheck size={14} />
                    All patient clinical intake submissions are strictly confidential and HIPAA/NABH aligned.
                  </p>
                </div>
              </form>
            </IntakeCard>
          )}
        </div>
      </section>

      {/* 3. Healthcare Information / Reassurance Section */}
      <section className="appointment-reassurance-section section-padding">
        <div className="container">
          <div className="text-center reassurance-header">
            <span className="section-badge">
              <ShieldCheck size={14} />
              CarePulse Standard of Care
            </span>
            <h2 className="section-title">How Your Appointment Workflow Operates</h2>
            <p className="section-subtitle">
              We follow a rigorous clinical protocol to ensure every patient receives safe, doctor-aligned nursing care.
            </p>
          </div>

          <div className="workflow-steps-grid">
            <div className="step-card">
              <div className="step-number">01</div>
              <h3>1. Intake & Requirements</h3>
              <p>
                You submit your appointment request with medical details, diagnosis, and preferred shift duration.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">02</div>
              <h3>2. Clinical Review & Approval</h3>
              <p>
                Our supervisory medical team reviews the requirements, confirms nurse availability, and approves the request.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">03</div>
              <h3>3. Payment & Verification</h3>
              <p>
                You receive a transparent itemized payment request in your User Portal. Confirm payment securely online.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">04</div>
              <h3>4. Nurse Deployment</h3>
              <p>
                A certified RN or GNM nurse is assigned with treatment orders and dispatched to your residence.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default BookAppointment;
