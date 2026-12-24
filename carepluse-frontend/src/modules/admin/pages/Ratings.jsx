import React from 'react';
import { Star } from 'lucide-react';
import RatingsHeader from '../components/RatingsHeader/RatingsHeader';
import RatingsStats from '../components/RatingsStats/RatingsStats';
import RatingsFilters from '../components/RatingsFilters/RatingsFilters';
import RatingsTable from '../components/RatingsTable/RatingsTable';
import ReviewDetailsModal from '../components/ReviewDetailsModal/ReviewDetailsModal';
import './Ratings.css';
import { useRatings } from '../data/useRatings';

function renderStars(rating) {
  return (
    <div className="table-stars-row" title={`${rating} out of 5 stars`}>
      {[1,2,3,4,5].map((star) => (<Star key={star} size={16} className={`star-icon ${star <= rating ? 'star-filled' : 'star-empty'}`} fill={star <= rating ? '#F59E0B' : 'transparent'} />))}
      <span className="star-rating-number">{rating}.0</span>
    </div>
  );
}

export function Ratings() {
  const {
    changeStatus,
    fetchReviewsAndStats,
    handleResetFilters,
    loading,
    ratingFilter,
    reviews,
    saving,
    search,
    selectedReview,
    serviceFilter,
    services,
    setRatingFilter,
    setSearch,
    setSelectedReview,
    setServiceFilter,
    setStatusFilter,
    stats,
    statusFilter,
  } = useRatings();

  return (
    <div className="admin-ratings-page">
      <RatingsHeader fetchReviewsAndStats={fetchReviewsAndStats} loading={loading} />

      <RatingsStats stats={stats} />

      <RatingsFilters handleResetFilters={handleResetFilters} ratingFilter={ratingFilter} search={search} serviceFilter={serviceFilter} services={services} setRatingFilter={setRatingFilter} setSearch={setSearch} setServiceFilter={setServiceFilter} setStatusFilter={setStatusFilter} statusFilter={statusFilter} />

      <RatingsTable handleResetFilters={handleResetFilters} loading={loading} renderStars={renderStars} reviews={reviews} setSelectedReview={setSelectedReview} />

      {selectedReview && (
        <ReviewDetailsModal changeStatus={changeStatus} saving={saving} selectedReview={selectedReview} setSelectedReview={setSelectedReview} />
      )}
    </div>
  );
}
export default Ratings;
