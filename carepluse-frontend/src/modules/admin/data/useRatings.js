/* Page state and actions for Ratings.jsx (kept in data/ so pages stay thin). */
import { useState, useEffect } from 'react';
import { getReviewServices, getReviews, getReviewStats, updateReviewStatus } from '../../../services/reviewService';
import { useNotification } from '../../../context/NotificationContext';
import { APP_EVENTS } from '../../../app/config/storageKeys';
import { ADMIN_PAGE_MESSAGES, INITIAL_REVIEW_STATS } from './adminData';

export function useRatings() {
  const { addToast } = useNotification();
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(INITIAL_REVIEW_STATS);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [selectedReview, setSelectedReview] = useState(null);
  const [services, setServices] = useState([]);
  const [saving, setSaving] = useState('');

  useEffect(() => { getReviewServices().then(setServices).catch(() => setServices([])); }, []);

  const fetchReviewsAndStats = async () => {
    setLoading(true);
    try { const [reviewList, statData] = await Promise.all([getReviews({ search, rating: ratingFilter, status: statusFilter, service: serviceFilter }), getReviewStats()]); setReviews(reviewList); setStats(statData); }
    catch (err) { console.error(err); addToast(ADMIN_PAGE_MESSAGES.LOAD_REVIEWS_FAILED, 'error'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchReviewsAndStats(); }, [search, ratingFilter, statusFilter, serviceFilter]);
  useEffect(() => { const handleUpdate = () => fetchReviewsAndStats(); window.addEventListener(APP_EVENTS.REVIEWS_UPDATED, handleUpdate); return () => window.removeEventListener(APP_EVENTS.REVIEWS_UPDATED, handleUpdate); }, [search, ratingFilter, statusFilter, serviceFilter]);

  const handleResetFilters = () => { setSearch(''); setRatingFilter('All'); setStatusFilter('All'); setServiceFilter('All'); };

  // Approve = show on the website; Hide = keep it off the website
  const changeStatus = async (status) => {
    setSaving(status);
    try { const res = await updateReviewStatus(selectedReview.reviewId, status); setSelectedReview(res.review); addToast(res.message, 'success'); }
    catch (err) { addToast(err.message || ADMIN_PAGE_MESSAGES.UPDATE_REVIEW_FAILED, 'error'); } finally { setSaving(''); }
  };

  return {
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
  };
}
