import React, { useState, useEffect } from 'react';
import Card from '../../../../components/Shared/Card/Card';
import Button from '../../../../components/Button/Button';
import Modal from '../../../../components/Shared/Modal/Modal';
import { getReviews, getReviewStats } from '../../../../services/reviewService';
import { useNotification } from '../../../../context/NotificationContext';
import { Star, Search, Eye, MessageSquare, AlertTriangle, User, Sparkles, RefreshCw } from 'lucide-react';
import './Ratings.css';

export function Ratings() {
  const { addToast } = useNotification();
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({ totalReviews: 0, averageRating: 0, fiveStars: 0, lowRatings: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(''); const [ratingFilter, setRatingFilter] = useState('All'); const [nurseFilter, setNurseFilter] = useState('All'); const [serviceFilter, setServiceFilter] = useState('All');
  const [selectedReview, setSelectedReview] = useState(null);

  const fetchReviewsAndStats = async () => {
    setLoading(true);
    try { const [reviewList, statData] = await Promise.all([getReviews({ search, rating: ratingFilter, nurse: nurseFilter, service: serviceFilter }), getReviewStats()]); setReviews(reviewList); setStats(statData); }
    catch (err) { console.error(err); addToast('Failed to load patient reviews data.', 'error'); } finally { setLoading(false); }
  };
  useEffect(() => { fetchReviewsAndStats(); }, [search, ratingFilter, nurseFilter, serviceFilter]);
  useEffect(() => { const handleUpdate = () => fetchReviewsAndStats(); window.addEventListener('carepulse_reviews_updated', handleUpdate); return () => window.removeEventListener('carepulse_reviews_updated', handleUpdate); }, [search, ratingFilter, nurseFilter, serviceFilter]);
  const handleResetFilters = () => { setSearch(''); setRatingFilter('All'); setNurseFilter('All'); setServiceFilter('All'); };
  const renderStars = (rating) => (
    <div className="table-stars-row" title={`${rating} out of 5 stars`}>
      {[1,2,3,4,5].map((star) => (<Star key={star} size={16} className={`star-icon ${star <= rating ? 'star-filled' : 'star-empty'}`} fill={star <= rating ? '#F59E0B' : 'transparent'} />))}
      <span className="star-rating-number">{rating}.0</span>
    </div>
  );

  return (
    <div className="admin-ratings-page">
      <div className="ratings-header"><div><h1 className="heading-gradient ratings-title">Patient Ratings & Reviews</h1><p className="sub-hash ratings-subtitle">Monitor feedback, ratings, and clinical care reviews submitted by verified patients and families.</p></div><Button variant="outline" size="sm" icon={RefreshCw} onClick={fetchReviewsAndStats} loading={loading}>Refresh Feed</Button></div>

      <div className="ratings-stats-grid">
        <Card className="stat-metric-card"><div className="stat-card-icon stat-icon-blue"><MessageSquare size={24} /></div><div className="stat-metric-info"><span className="sub-hash stat-metric-label">Total Reviews</span><strong className="stat-metric-value">{stats.totalReviews}</strong><span className="stat-metric-hint">Verified patient submissions</span></div></Card>
        <Card className="stat-metric-card"><div className="stat-card-icon stat-icon-gold"><Star size={24} /></div><div className="stat-metric-info"><span className="sub-hash stat-metric-label">Average Rating</span><strong className="stat-metric-value">{stats.averageRating} <span className="stat-sub-unit">/ 5.0</span></strong><span className="stat-metric-hint">Overall clinical satisfaction</span></div></Card>
        <Card className="stat-metric-card"><div className="stat-card-icon stat-icon-green"><Sparkles size={24} /></div><div className="stat-metric-info"><span className="sub-hash stat-metric-label">5-Star Ratings</span><strong className="stat-metric-value">{stats.fiveStars}</strong><span className="stat-metric-hint">Top-tier bedside satisfaction</span></div></Card>
        <Card className="stat-metric-card"><div className="stat-card-icon stat-icon-amber"><AlertTriangle size={24} /></div><div className="stat-metric-info"><span className="sub-hash stat-metric-label">Low Ratings (≤2★)</span><strong className="stat-metric-value">{stats.lowRatings}</strong><span className="stat-metric-hint">Requires clinical follow-up</span></div></Card>
      </div>

      <Card className="ratings-filter-card">
        <div className="filters-row">
          <div className="search-input-group"><Search size={18} className="search-icon" /><input type="text" placeholder="Search by patient, nurse, service, or keyword..." value={search} onChange={(e) => setSearch(e.target.value)} className="search-input" /></div>
          <div className="filter-select-group"><label className="sub-hash filter-label">Star Rating:</label><select value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)} className="filter-select"><option value="All">All Ratings</option><option value="5">5 Stars Only</option><option value="4">4 Stars Only</option><option value="3">3 Stars Only</option><option value="2">2 Stars Only</option><option value="1">1 Star Only</option></select></div>
          <div className="filter-select-group"><label className="sub-hash filter-label">Attending Nurse:</label><select value={nurseFilter} onChange={(e) => setNurseFilter(e.target.value)} className="filter-select"><option value="All">All Nurses</option><option value="Rajesh">Staff Nurse Rajesh K.</option><option value="Sunita">Sister Sunita Patel</option><option value="Arun">Staff Nurse Arun Varghese</option><option value="Neha">Sister Neha Kapoor</option></select></div>
          <div className="filter-select-group"><label className="sub-hash filter-label">Service:</label><select value={serviceFilter} onChange={(e) => setServiceFilter(e.target.value)} className="filter-select"><option value="All">All Services</option><option value="Post-Surgical">Post-Surgical & Wound Care</option><option value="Elderly">Elderly & Geriatric Care</option><option value="ICU">ICU & High-Dependency Care</option><option value="Pediatric">Pediatric & Neonatal Care</option><option value="Infusion">Infusion & IV Therapy</option></select></div>
          {(search || ratingFilter !== 'All' || nurseFilter !== 'All' || serviceFilter !== 'All') && (<Button variant="ghost" size="sm" onClick={handleResetFilters}>Reset</Button>)}
        </div>
      </Card>

      <Card className="ratings-table-card">
        {loading ? (<div className="ratings-loading-state"><RefreshCw size={24} className="spin-icon" /><p>Loading patient reviews and ratings...</p></div>)
        : reviews.length === 0 ? (<div className="ratings-empty-state"><MessageSquare size={42} className="empty-icon" /><h3 className="heading-gradient">No Reviews Found</h3><p>No patient reviews match your current filter parameters or search query.</p><Button variant="outline" size="sm" onClick={handleResetFilters}>Clear Filters</Button></div>)
        : (<div className="table-responsive"><table className="dash-table ratings-table"><thead><tr><th>Review ID</th><th>Patient / User</th><th>Assigned Nurse</th><th>Service Name</th><th>Rating</th><th>Review Summary</th><th>Date</th><th>Status</th><th className="text-right">Action</th></tr></thead>
          <tbody>{reviews.map((rev) => (<tr key={rev.id}><td data-label="Review ID"><span className="review-id-tag">{rev.id}</span></td><td data-label="Patient / User"><div className="table-user-cell"><User size={16} className="user-icon" /><strong className="sub-hash">{rev.userName}</strong></div></td><td data-label="Assigned Nurse"><span className="nurse-name-text sub-hash">{rev.nurseName}</span></td><td data-label="Service Name"><span className="service-name-text">{rev.serviceName}</span></td><td data-label="Rating">{renderStars(rev.rating)}</td><td data-label="Review Summary"><p className="table-review-text" title={rev.description}>{rev.description}</p></td><td data-label="Date"><span className="table-date-text">{rev.submissionDate}</span></td><td data-label="Status"><span className={`status-pill status-${(rev.status || 'Approved').toLowerCase()}`}>{rev.status || 'Approved'}</span></td><td data-label="Action" className="text-right"><Button variant="outline" size="sm" icon={Eye} onClick={() => setSelectedReview(rev)}>View Details</Button></td></tr>))}</tbody></table></div>)}
      </Card>

      {selectedReview && (
        <Modal isOpen={Boolean(selectedReview)} onClose={() => setSelectedReview(null)} title={`Review Details - ${selectedReview.id}`} maxWidth="600px" footer={<Button variant="primary" size="sm" onClick={() => setSelectedReview(null)}>Close Window</Button>}>
          <div className="review-modal-body">
            <div className="modal-rating-banner"><div className="banner-stars">{[1,2,3,4,5].map((star) => (<Star key={star} size={24} fill={star <= selectedReview.rating ? '#F59E0B' : 'transparent'} color={star <= selectedReview.rating ? '#F59E0B' : '#CBD5E1'} />))}</div><span className="banner-rating-num sub-hash">{selectedReview.rating} out of 5 Stars</span><span className="banner-status-badge">{selectedReview.status || 'Verified Feedback'}</span></div>
            <div className="modal-details-grid">
              <div className="modal-detail-item"><span className="sub-hash modal-detail-label">Review ID</span><span className="modal-detail-val">{selectedReview.id}</span></div>
              <div className="modal-detail-item"><span className="sub-hash modal-detail-label">Patient / Reviewer</span><span className="modal-detail-val">{selectedReview.userName}</span></div>
              <div className="modal-detail-item"><span className="sub-hash modal-detail-label">Attending Nurse</span><span className="modal-detail-val">{selectedReview.nurseName}</span></div>
              <div className="modal-detail-item"><span className="sub-hash modal-detail-label">Service Provided</span><span className="modal-detail-val">{selectedReview.serviceName}</span></div>
              <div className="modal-detail-item"><span className="sub-hash modal-detail-label">Submission Date</span><span className="modal-detail-val">{selectedReview.submissionDate}</span></div>
              <div className="modal-detail-item"><span className="sub-hash modal-detail-label">Verification Status</span><span className="modal-detail-val">Verified Clinical Visit</span></div>
            </div>
            <div className="modal-feedback-box"><label className="sub-hash feedback-box-label">Full Patient Feedback & Commentary:</label><div className="feedback-box-content">"{selectedReview.description}"</div></div>
          </div>
        </Modal>
      )}
    </div>
  );
}
export default Ratings;