import React from 'react';
import { Star } from 'lucide-react';
import { STAR_VALUES } from '../../data/adminData';
import './RatingsStars.css';

/** Star rating summary used in the admin ratings table. */
export function RatingsStars({ rating }) {
  return (
    <div className="table-stars-row" title={`${rating} out of 5 stars`}>
      {STAR_VALUES.map((star) => (
        <Star
          key={star}
          size={16}
          className={`star-icon ${star <= rating ? 'star-filled' : 'star-empty'}`}
          fill={star <= rating ? '#F59E0B' : 'transparent'}
        />
      ))}
      <span className="star-rating-number">{rating}.0</span>
    </div>
  );
}

export default RatingsStars;
