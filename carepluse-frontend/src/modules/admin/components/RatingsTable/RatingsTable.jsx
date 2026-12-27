import React from 'react';
import Card from '../../../../components/Shared/Card/Card';
import { RefreshCw, MessageSquare, User, Eye } from 'lucide-react';
import Button from '../../../../components/Button/Button';
import RatingsStars from '../RatingsStars/RatingsStars';
import './RatingsTable.css';

/** The reviews table. */
export function RatingsTable({ handleResetFilters, loading, reviews, setSelectedReview }) {
  return (
    <Card className="ratings-table-card">
      {loading ? (<div className="ratings-loading-state"><RefreshCw size={24} className="spin-icon" /><p>Loading patient reviews and ratings...</p></div>)
      : reviews.length === 0 ? (<div className="ratings-empty-state"><MessageSquare size={42} className="empty-icon" /><h3 className="heading-gradient">No Reviews Found</h3><p>No patient reviews match your current filter parameters or search query.</p><Button variant="outline" size="sm" onClick={handleResetFilters}>Clear Filters</Button></div>)
      : (<div className="table-responsive"><table className="dash-table ratings-table"><thead><tr><th>Review ID</th><th>Patient / User</th><th>Service Name</th><th>Rating</th><th>Review Summary</th><th>Date</th><th>Status</th><th className="text-right">Action</th></tr></thead>
        <tbody>{reviews.map((rev) => (<tr key={rev.id}><td data-label="Review ID"><span className="review-id-tag">{rev.id}</span></td><td data-label="Patient / User"><div className="table-user-cell"><User size={16} className="user-icon" /><strong className="sub-hash">{rev.userName}</strong></div></td><td data-label="Service Name"><span className="service-name-text">{rev.serviceName}</span></td><td data-label="Rating"><RatingsStars rating={rev.rating} /></td><td data-label="Review Summary"><p className="table-review-text" title={rev.description}>{rev.description}</p></td><td data-label="Date"><span className="table-date-text">{rev.submissionDate}</span></td><td data-label="Status"><span className={`status-pill status-${rev.statusCode.toLowerCase()}`}>{rev.status}</span></td><td data-label="Action" className="text-right"><Button variant="outline" size="sm" icon={Eye} onClick={() => setSelectedReview(rev)}>View Details</Button></td></tr>))}</tbody></table></div>)}
    </Card>
  );
}

export default RatingsTable;
