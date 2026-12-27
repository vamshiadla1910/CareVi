import React from 'react';
import Button from '../../../../components/Button/Button';
import { RefreshCw } from 'lucide-react';
import './RatingsHeader.css';

/** Page title and refresh. */
export function RatingsHeader({ fetchReviewsAndStats, loading }) {
  return (
    <div className="ratings-header"><div><h1 className="heading-gradient ratings-title">Patient Ratings & Reviews</h1><p className="sub-hash ratings-subtitle">Monitor feedback, ratings, and clinical care reviews submitted by verified patients and families.</p></div><Button variant="outline" size="sm" icon={RefreshCw} onClick={fetchReviewsAndStats} loading={loading}>Refresh Feed</Button></div>
  );
}

export default RatingsHeader;
