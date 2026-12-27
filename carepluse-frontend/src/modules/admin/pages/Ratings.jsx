import React from 'react';
import RatingsHeader from '../components/RatingsHeader/RatingsHeader';
import RatingsStats from '../components/RatingsStats/RatingsStats';
import RatingsFilters from '../components/RatingsFilters/RatingsFilters';
import RatingsTable from '../components/RatingsTable/RatingsTable';
import ReviewDetailsModal from '../components/ReviewDetailsModal/ReviewDetailsModal';
import './Ratings.css';
import { useRatings } from '../data/useRatings';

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

      <RatingsTable handleResetFilters={handleResetFilters} loading={loading} reviews={reviews} setSelectedReview={setSelectedReview} />

      {selectedReview && (
        <ReviewDetailsModal changeStatus={changeStatus} saving={saving} selectedReview={selectedReview} setSelectedReview={setSelectedReview} />
      )}
    </div>
  );
}
export default Ratings;
