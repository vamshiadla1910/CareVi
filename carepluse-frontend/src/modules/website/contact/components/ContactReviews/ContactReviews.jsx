import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus } from 'lucide-react';
import Modal from '../../../../../components/Shared/Modal/Modal';
import PatientReviewCard from '../PatientReviewCard/PatientReviewCard';
import { getPublicReviews } from '../../../../../services/reviewService';
import './ContactReviews.css';
import { MIN_CARDS, SECONDS_PER_CARD } from '../../data/contactData';
import ReviewCard from '../ReviewCard/ReviewCard';
import { APP_EVENTS } from '../../../../../app/config/storageKeys';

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
    window.addEventListener(APP_EVENTS.REVIEWS_UPDATED, load);
    return () => {
      alive = false;
      window.removeEventListener(APP_EVENTS.REVIEWS_UPDATED, load);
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
