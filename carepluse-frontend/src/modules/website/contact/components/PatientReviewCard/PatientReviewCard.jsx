import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Send, CheckCircle2, Award } from 'lucide-react';
import Button from '../../../../../components/Button/Button';
import Card from '../../../../../components/Shared/Card/Card';
import { getReviewServices, submitPatientReview } from '../../../../../services/reviewService';
import { useAuth } from '../../../../../context/AuthContext';
import { useNotification } from '../../../../../context/NotificationContext';
import './PatientReviewCard.css';
import { ROUTES } from '../../../../../app/config/routes';
import { INITIAL_REVIEW_FORM, REVIEW_MAX_LENGTH, REVIEW_MESSAGES, REVIEW_MIN_LENGTH, REVIEW_RATING_LABELS, REVIEW_STAR_VALUES } from '../../data/contactData';

export function PatientReviewCard({ onSubmitted }) {
  const { addToast } = useNotification();
  const { user, role, isAuthenticated } = useAuth();
  const isPatient = isAuthenticated && role === 'user';

  const [formData, setFormData] = useState(INITIAL_REVIEW_FORM);
  const [services, setServices] = useState([]);

  // Real services from the catalogue (only active ones can be reviewed)
  useEffect(() => {
    let alive = true;
    getReviewServices().then((list) => alive && setServices(list)).catch(() => alive && setServices([]));
    return () => { alive = false; };
  }, []);

  const [hoverRating, setHoverRating] = useState(0);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(null);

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
    if (!formData.serviceId) {
      errs.serviceId = REVIEW_MESSAGES.SERVICE_REQUIRED;
    }
    if (!formData.rating || formData.rating < 1 || formData.rating > 5) {
      errs.rating = REVIEW_MESSAGES.RATING_REQUIRED;
    }
    if (!formData.description.trim()) {
      errs.description = REVIEW_MESSAGES.DESCRIPTION_REQUIRED;
    } else if (formData.description.trim().length < REVIEW_MIN_LENGTH) {
      errs.description = REVIEW_MESSAGES.DESCRIPTION_MIN;
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      addToast(REVIEW_MESSAGES.INCOMPLETE, 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await submitPatientReview(formData);
      setSubmittedSuccess(res.review);
      addToast(res.message || REVIEW_MESSAGES.SUBMITTED, 'success');
      setFormData(INITIAL_REVIEW_FORM);
      setErrors({});
      onSubmitted?.(res.review);
    } catch (err) {
      // Show the server's field errors under the matching boxes
      const fe = err.errors || {};
      setErrors({
        serviceId: fe.service?.join(' ') || '',
        rating: fe.rating?.join(' ') || '',
        description: fe.comment?.join(' ') || '',
      });
      addToast(err.message || REVIEW_MESSAGES.FAILED, 'error');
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
        <h3 className="review-title">Rate & Review Our Care</h3>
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
              Thank you for rating <em>{submittedSuccess.serviceName}</em> with {submittedSuccess.rating} Stars.
              It will appear on the website after our team checks it.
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

      {!isPatient ? (
        <div className="review-signin-prompt" role="status">
          {isAuthenticated ? (
            <p>Reviews can be added by patient accounts only.</p>
          ) : (
            <>
              <p>Please sign in with your patient account to add a review.</p>
              <Link to={ROUTES.LOGIN} state={{ from: { pathname: ROUTES.CONTACT } }} className="write-another-btn">
                Sign in to add a review
              </Link>
              <p className="review-hint">New to CareVi? <Link to={ROUTES.REGISTER}>Create an account</Link></p>
            </>
          )}
        </div>
      ) : (
      <form onSubmit={handleSubmit} className="patient-review-form" noValidate>
        {/* Star Rating Selector */}
        <div className="rating-select-group">
          <label className="field-label">
            Overall Rating <span className="field-required">*</span>
          </label>
          <div className="stars-interactive-row" role="radiogroup" aria-label="Overall rating">
            {REVIEW_STAR_VALUES.map((star) => {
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
                  {REVIEW_RATING_LABELS[hoverRating || formData.rating]}
                </>
              ) : (
                'Select rating'
              )}
            </span>
          </div>
          {errors.rating && <span className="field-error-msg">{errors.rating}</span>}
        </div>

        {/* Reviewer: the signed-in patient's account name (cannot be changed here) */}
        <div className="form-field-group">
          <label htmlFor="revUserName" className="field-label">Your Name</label>
          <input
            type="text"
            id="revUserName"
            value={user?.name || user?.fullName || ''}
            readOnly
            className="field-input"
          />
        </div>

        {/* Service Selection (from the real catalogue) */}
        <div className="form-field-group">
          <label htmlFor="serviceId" className="field-label">
            Service Provided <span className="field-required">*</span>
          </label>
          <select
            id="serviceId"
            name="serviceId"
            value={formData.serviceId}
            onChange={handleChange}
            className={`field-select ${errors.serviceId ? 'field-error' : ''}`}
          >
            <option value="">{services.length ? 'Select Nursing Service...' : 'Loading services...'}</option>
            {services.map((srv) => (
              <option key={srv.id} value={srv.id}>
                {srv.name}
              </option>
            ))}
          </select>
          {errors.serviceId && <span className="field-error-msg">{errors.serviceId}</span>}
        </div>

        {/* Review Description */}
        <div className="form-field-group">
          <label htmlFor="revDescription" className="field-label">
            Your Experience <span className="field-required">*</span>
          </label>
          <textarea
            id="revDescription"
            name="description"
            rows="4"
            placeholder="Describe the punctuality, hygiene, clinical competence, communication, and overall care you received..."
            value={formData.description}
            onChange={handleChange}
            className={`field-textarea ${errors.description ? 'field-error' : ''}`}
            maxLength={REVIEW_MAX_LENGTH}
          />
          <div className="review-field-foot">
            {errors.description ? (
              <span className="field-error-msg">{errors.description}</span>
            ) : (
              <span className="review-hint">Minimum 15 characters.</span>
            )}
            <span className={`review-counter${formData.description.trim().length >= REVIEW_MIN_LENGTH ? ' is-ok' : ''}`}>
              {formData.description.length}/{REVIEW_MAX_LENGTH}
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
      )}
    </Card>
  );
}

export default PatientReviewCard;
