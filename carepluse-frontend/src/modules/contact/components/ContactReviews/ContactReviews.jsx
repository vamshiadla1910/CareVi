import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Star } from 'lucide-react';
import Modal from '../../../../components/Shared/Modal/Modal';
import PatientReviewCard from '../PatientReviewCard/PatientReviewCard';
import { getPublicReviews } from '../../../../services/reviewService';
import { getInitials } from '../../../../utils/image';
import './ContactReviews.css';

const MIN_CARDS = 8; // enough cards to fill a wide screen
const SECONDS_PER_CARD = 8;

const formatDate = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

function ReviewCard({ review, hidden }) {
  return (
    <li className="crv-card" aria-hidden={hidden || undefined}>
      <div className="crv-stars" role="img" aria-label={`${review.rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={18} fill={n <= review.rating ? '#F59E0B' : 'none'} color={n <= review.rating ? '#F59E0B' : '#CBD5E1'} />
        ))}
      </div>
      <p className="crv-text">{review.description}</p>
      <div className="crv-person">
        <span className="crv-avatar" aria-hidden="true">{getInitials(review.userName)}</span>
        <div>
          <strong>{review.userName}</strong>
          <span>{review.serviceName}</span>
          <span>{formatDate(review.submissionDate)}</span>
        </div>
      </div>
    </li>
  );
}

/** Approved patient reviews: cards slide slowly to the left in one line. Signed-in patients can add a review. */
export default function ContactReviews() {
  const [reviews, setReviews] = useState([]);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    let alive = true;
    const load = () =>
      getPublicReviews()
        .then((list) => alive && setReviews(list || []))
        .catch((err) => console.error('Error loading reviews:', err));
    load();
    window.addEventListener('carepulse_reviews_updated', load);
    return () => {
      alive = false;
      window.removeEventListener('carepulse_reviews_updated', load);
    };
  }, []);

  // One set of cards, repeated until it fills the row, then doubled for a loop with no jump
  const repeats = reviews.length ? Math.ceil(MIN_CARDS / reviews.length) : 0;
  const set = Array.from({ length: repeats }, () => reviews).flat();

  return (
    <section className="crv" aria-labelledby="crv-title">
      <div className="crv-head">
        <div>
          <h2 id="crv-title">What Our <span>Patients Say</span></h2>
          <p>Read reviews from patients and families, or add your own.</p>
        </div>
        <button type="button" className="crv-add" onClick={() => setOpen(true)}>
          <Plus size={18} aria-hidden="true" /> Add Review
        </button>
      </div>

      {set.length > 0 && (
        <div className="crv-window">
          <ul
            key={reviews[0].id /* a new review starts the row from the beginning */}
            className="crv-track"
            style={{ animationDuration: `${set.length * SECONDS_PER_CARD}s` }}
          >
            {[...set, ...set].map((r, i) => (
              <ReviewCard key={`${r.id}-${i}`} review={r} hidden={i >= reviews.length} />
            ))}
          </ul>
        </div>
      )}

      {open && createPortal(
        <div className="crv-modal">
          <Modal isOpen onClose={close} title="Add Your Review" maxWidth="720px">
            <PatientReviewCard onSubmitted={close} />
          </Modal>
        </div>,
        document.body
      )}
    </section>
  );
}
