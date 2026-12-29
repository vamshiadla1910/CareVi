/**
 * Patient ratings and reviews, stored in the Django backend (/api/v1/reviews/).
 *
 * - A signed-in patient submits a review; it waits for the admin ("Pending").
 * - The admin Ratings page lists every review and approves or hides them.
 * - The website shows only approved reviews (first name + initial, no contact details).
 */
import { backendRequest } from './authService';
import { adminBackendRequest } from './adminAuthService';
import { STORAGE_KEYS, APP_EVENTS } from '../app/config/storageKeys';
import { REVIEW_STATUS } from '../app/config/statuses';

const REVIEWS = '/api/v1/reviews';

// Reviews used to be kept in this browser only. They are on the server now, so remove the old copy.
try {
  if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEYS.REVIEWS);
} catch {
  // storage blocked: nothing to clean
}

const notifyReviewListeners = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(APP_EVENTS.REVIEWS_UPDATED));
  }
};

const dateOnly = (iso) => (iso ? new Date(iso).toLocaleDateString('en-CA') : '');

/** A review from the server → the shape the pages use */
function toReview(r) {
  return {
    id: r.reference,
    reviewId: r.id,
    userName: r.patient_name || r.display_name,
    email: r.patient_email || '',
    serviceId: r.service_id,
    serviceName: r.service_name,
    rating: r.rating,
    description: r.comment,
    submissionDate: dateOnly(r.created_at),
    status: r.status_label || REVIEW_STATUS.APPROVED,
    statusCode: r.status || 'APPROVED',
  };
}

/** Active services for the review form and the admin filter */
export async function getReviewServices() {
  const data = await backendRequest('/api/v1/catalog/services/');
  return data.services || [];
}

/** Signed-in patient: submit a review { serviceName or serviceId, rating, description } */
export async function submitPatientReview(reviewData) {
  try {
    const res = await backendRequest(`${REVIEWS}/`, {
      method: 'POST',
      body: {
        service: reviewData.serviceId || reviewData.serviceName,
        rating: Number(reviewData.rating),
        comment: (reviewData.description || '').trim(),
      },
    });
    notifyReviewListeners();
    return { success: true, message: res.message, review: toReview(res.review) };
  } catch (err) {
    if (err.status === 401) throw Object.assign(new Error('Please sign in as a patient to add a review.'), err);
    if (err.status === 403) throw Object.assign(new Error('Only patient accounts can add reviews.'), err);
    if (err.status === 429) throw Object.assign(new Error('You have added many reviews recently. Please try again later.'), err);
    throw err;
  }
}

/** Admin: every review, with filters { search, rating, service (id), status } */
export async function getReviews(filters = {}) {
  const query = new URLSearchParams();
  if (filters.search) query.set('search', filters.search.trim());
  if (filters.rating && filters.rating !== 'All') query.set('rating', filters.rating);
  if (filters.service && filters.service !== 'All') query.set('service', filters.service);
  if (filters.status && filters.status !== 'All') query.set('status', filters.status);

  const all = [];
  let page = 1;
  for (;;) {
    query.set('page', String(page));
    const data = await adminBackendRequest(`${REVIEWS}/?${query.toString()}`);
    all.push(...(data.results || []));
    if (!data.next) return all.map(toReview);
    page += 1;
  }
}

/** Admin: numbers for the dashboard cards */
export async function getReviewStats() {
  const s = await adminBackendRequest(`${REVIEWS}/stats/`);
  return {
    totalReviews: s.total_reviews,
    averageRating: s.average_rating,
    fiveStars: s.five_stars,
    lowRatings: s.low_ratings,
    pending: s.pending,
  };
}

/** Admin: approve, hide, or move a review back to pending */
export async function updateReviewStatus(reviewId, status) {
  const res = await adminBackendRequest(`${REVIEWS}/${reviewId}/`, { method: 'PATCH', body: { status } });
  notifyReviewListeners();
  return { message: res.message, review: toReview(res.review) };
}

/** Website: approved reviews only (anyone can read them) */
export async function getPublicReviews() {
  const data = await backendRequest(`${REVIEWS}/public/`);
  return (data.reviews || []).map(toReview);
}

export default {
  getReviewServices,
  submitPatientReview,
  getReviews,
  getReviewStats,
  updateReviewStatus,
  getPublicReviews,
};
