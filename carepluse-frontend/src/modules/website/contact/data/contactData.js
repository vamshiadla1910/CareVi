/* Fixed content, settings and labels for the contact module. */

// Used by ContactReviews.jsx
export const MIN_CARDS = 8;

// Used by ContactReviews.jsx
export const SECONDS_PER_CARD = 8;

// Used by PatientReviewCard.jsx and ReviewCard.jsx
export const INITIAL_REVIEW_FORM = { serviceId: '', rating: 0, description: '' };
export const REVIEW_STAR_VALUES = [1, 2, 3, 4, 5];
export const REVIEW_MIN_LENGTH = 15;
export const REVIEW_MAX_LENGTH = 600;

// Used by PatientReviewCard.jsx
export const REVIEW_RATING_LABELS = ['', 'Poor Care', 'Fair', 'Satisfactory', 'Very Good', 'Exceptional Care'];

// Used by PatientReviewCard.jsx
export const REVIEW_MESSAGES = {
  SERVICE_REQUIRED: 'Please select the service you received',
  RATING_REQUIRED: 'Please click to provide a star rating from 1 to 5',
  DESCRIPTION_REQUIRED: 'Please write a brief summary about your care experience',
  DESCRIPTION_MIN: 'Review description must be at least 15 characters',
  INCOMPLETE: 'Please fill all review fields and provide a star rating.',
  SUBMITTED: 'Thank you! Your review has been submitted.',
  FAILED: 'Failed to submit review.',
};
