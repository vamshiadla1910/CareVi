import React, { useState } from 'react';
import { Star, Send, CheckCircle2, AlertCircle, HeartHandshake, User, Award } from 'lucide-react';
import Button from '../../../../components/Button/Button';
import Card from '../../../../components/Shared/Card/Card';
import { submitPatientReview } from '../../../../services/reviewService';
import authService from '../../../../services/authService';
import { useNotification } from '../../../../context/NotificationContext';
import './PatientReviewCard.css';

const AVAILABLE_NURSES = [
  { id: 'agt-1', name: 'Staff Nurse Rajesh K.', defaultService: 'Post-Surgical & Wound Care' },
  { id: 'agt-2', name: 'Sister Sunita Patel', defaultService: 'Elderly & Geriatric Assistance' },
  { id: 'agt-3', name: 'Staff Nurse Arun Varghese', defaultService: 'ICU & Tracheostomy Home Care' },
  { id: 'agt-4', name: 'Sister Neha Kapoor', defaultService: 'Pediatric & Neonatal Care' },
  { id: 'agt-5', name: 'Sister Priya Sharma', defaultService: 'Infusion & IV Antibiotic Therapy' },
];

const AVAILABLE_SERVICES = [
  'Post-Surgical & Wound Care',
  'ICU & Tracheostomy Home Care',
  'Elderly & Geriatric Assistance',
  'Palliative & Hospice Care',
  'Pediatric & Neonatal Care',
  'Infusion & IV Antibiotic Therapy',
  'Chronic Disease & Diabetes Supervision',
  '24/7 Bedside Patient Attendant',
  'Other Specialized Nursing Care',
];

export function PatientReviewCard({ onSubmitted }) {
  const { addToast } = useNotification();

  const [formData, setFormData] = useState({
    nurseName: '',
    nurseId: '',
    serviceName: '',
    rating: 0,
    description: '',
    userName: authService.getCurrentUser()?.name || authService.getCurrentUser()?.fullName || '',
  });

  const [hoverRating, setHoverRating] = useState(0);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(null);

  const handleNurseChange = (e) => {
    const selectedName = e.target.value;
    const nurse = AVAILABLE_NURSES.find((n) => n.name === selectedName);
    setFormData((prev) => ({
      ...prev,
      nurseName: selectedName,
      nurseId: nurse ? nurse.id : '',
      serviceName: prev.serviceName || (nurse ? nurse.defaultService : ''),
    }));
    // choosing a nurse can auto-fill the service, so clear that error too
    setErrors((prev) => ({
      ...prev,
      nurseName: '',
      serviceName: nurse || formData.serviceName ? '' : prev.serviceName,
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleRatingClick = (stars) => {
    setFormData((prev) => ({ ...prev, rating: stars }));
    if (errors.rating) setErrors((prev) => ({ ...prev, rating: '' }));
  };

  const validate = () => {
    const errs = {};
    if (formData.userName.trim().length < 3) {
      errs.userName = 'Please enter your name (at least 3 letters)';
    }
    if (!formData.nurseName) {
      errs.nurseName = 'Please select the nurse who attended to you or your family';
    }
    if (!formData.serviceName) {
      errs.serviceName = 'Please select the clinical service received';
    }
    if (!formData.rating || formData.rating < 1 || formData.rating > 5) {
      errs.rating = 'Please click to provide a star rating from 1 to 5';
    }
    if (!formData.description.trim()) {
      errs.description = 'Please write a brief summary about your nurse care experience';
    } else if (formData.description.trim().length < 15) {
      errs.description = 'Review description must be at least 15 characters';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      addToast('Please fill all review fields and provide a star rating.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await submitPatientReview(formData);
      setSubmittedSuccess(res.review);
      addToast('Thank you! Your patient review has been submitted successfully.', 'success');
      setFormData({
        nurseName: '',
        nurseId: '',
        serviceName: '',
        rating: 0,
        description: '',
        userName: '',
      });
      setErrors({});
      onSubmitted?.(res.review);
    } catch (err) {
      addToast(err.message || 'Failed to submit review.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="patient-review-card">
      <div className="review-card-header">
        <div className="review-badge">
          <Award size={16} />
          Patient Feedback & Ratings
        </div>
        <h3 className="review-title">Rate & Review Your Attending Nurse</h3>
        <p className="review-subtitle">
          Your feedback helps us recognize outstanding bedside care and maintain the highest clinical standards for our patient families.
        </p>
      </div>

      {submittedSuccess && (
        <div className="review-success-banner" role="alert">
          <CheckCircle2 size={24} className="review-success-icon" />
          <div className="review-success-body">
            <strong>Review Submitted Successfully!</strong>
            <p>
              Thank you for evaluating <strong>{submittedSuccess.nurseName}</strong> for{' '}
              <em>{submittedSuccess.serviceName}</em> with {submittedSuccess.rating} Stars.
            </p>
            <button
              type="button"
              className="write-another-btn"
              onClick={() => setSubmittedSuccess(null)}
            >
              Write Another Review
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="patient-review-form" noValidate>
        {/* Star Rating Selector */}
        <div className="rating-select-group">
          <label className="field-label">
            Overall Rating <span className="field-required">*</span>
          </label>
          <div className="stars-interactive-row" role="radiogroup" aria-label="Overall rating">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = (hoverRating || formData.rating) >= star;
              return (
                <button
                  type="button"
                  key={star}
                  role="radio"
                  aria-checked={formData.rating === star}
                  className={`star-btn ${active ? 'star-active' : ''}`}
                  onClick={() => handleRatingClick(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  aria-label={`Rate ${star} out of 5 stars`}
                >
                  <Star
                    size={28}
                    className={`star-icon ${active ? 'fill-current' : ''}`}
                    fill={active ? '#F59E0B' : 'transparent'}
                  />
                </button>
              );
            })}
            <span className="rating-text-feedback">
              {hoverRating || formData.rating ? (
                <>
                  <strong>{hoverRating || formData.rating} / 5</strong> -{' '}
                  {['', 'Poor Care', 'Fair', 'Satisfactory', 'Very Good', 'Exceptional Care'][
                    hoverRating || formData.rating
                  ]}
                </>
              ) : (
                'Select rating'
              )}
            </span>
          </div>
          {errors.rating && <span className="field-error-msg">{errors.rating}</span>}
        </div>

        {/* Optional Patient Name */}
        <div className="form-field-group">
          <label htmlFor="revUserName" className="field-label">
            Your Name / Patient Name <span className="field-required">*</span>
          </label>
          <input
            type="text"
            id="revUserName"
            name="userName"
            placeholder="e.g. Ananya Deshpande"
            value={formData.userName}
            onChange={handleChange}
            maxLength={60}
            className={`field-input ${errors.userName ? 'field-error' : ''}`}
          />
          {errors.userName && <span className="field-error-msg">{errors.userName}</span>}
        </div>

        {/* Grid for Nurse and Service */}
        <div className="review-inputs-grid">
          {/* Nurse Name Selection */}
          <div className="form-field-group">
            <label htmlFor="nurseName" className="field-label">
              Assigned Nurse Name <span className="field-required">*</span>
            </label>
            <select
              id="nurseName"
              name="nurseName"
              value={formData.nurseName}
              onChange={handleNurseChange}
              className={`field-select ${errors.nurseName ? 'field-error' : ''}`}
            >
              <option value="">Select Attending Nurse...</option>
              {AVAILABLE_NURSES.map((nurse) => (
                <option key={nurse.id} value={nurse.name}>
                  {nurse.name}
                </option>
              ))}
              <option value="Other Assigned Nurse">Other CarePulse Attending Nurse</option>
            </select>
            {errors.nurseName && <span className="field-error-msg">{errors.nurseName}</span>}
          </div>

          {/* Service Name Selection */}
          <div className="form-field-group">
            <label htmlFor="serviceName" className="field-label">
              Service Provided <span className="field-required">*</span>
            </label>
            <select
              id="serviceName"
              name="serviceName"
              value={formData.serviceName}
              onChange={handleChange}
              className={`field-select ${errors.serviceName ? 'field-error' : ''}`}
            >
              <option value="">Select Nursing Service...</option>
              {AVAILABLE_SERVICES.map((srv) => (
                <option key={srv} value={srv}>
                  {srv}
                </option>
              ))}
            </select>
            {errors.serviceName && <span className="field-error-msg">{errors.serviceName}</span>}
          </div>
        </div>

        {/* Review Description */}
        <div className="form-field-group">
          <label htmlFor="revDescription" className="field-label">
            Brief About Nurse Service & Bedside Care <span className="field-required">*</span>
          </label>
          <textarea
            id="revDescription"
            name="description"
            rows="4"
            placeholder="Describe the punctuality, hygiene protocol, clinical competence, communication, and overall care provided by the nurse..."
            value={formData.description}
            onChange={handleChange}
            className={`field-textarea ${errors.description ? 'field-error' : ''}`}
            maxLength={600}
          />
          <div className="review-field-foot">
            {errors.description ? (
              <span className="field-error-msg">{errors.description}</span>
            ) : (
              <span className="review-hint">Minimum 15 characters.</span>
            )}
            <span className={`review-counter${formData.description.trim().length >= 15 ? ' is-ok' : ''}`}>
              {formData.description.length}/600
            </span>
          </div>
        </div>

        {/* Submit Review Button */}
        <div className="review-submit-wrap">
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={loading}
            icon={Send}
            iconPosition="right"
          >
            Submit Patient Review
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default PatientReviewCard;
