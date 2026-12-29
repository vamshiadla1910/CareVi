import React from 'react';
import { Star } from 'lucide-react';
import { getInitials } from '../../../../../utils/image';
import { formatDate } from '../../../../../utils/date';
import { REVIEW_STAR_VALUES } from '../../data/contactData';
import './ReviewCard.css';

export function ReviewCard({ review, hidden }) {
  return (
    <li className="crv-card" aria-hidden={hidden || undefined}>
      <div className="crv-stars" role="img" aria-label={`${review.rating} out of 5 stars`}>
        {REVIEW_STAR_VALUES.map((n) => (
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

export default ReviewCard;
