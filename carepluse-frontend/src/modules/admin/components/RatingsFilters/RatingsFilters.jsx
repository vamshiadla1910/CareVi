import React from 'react';
import Card from '../../../../components/Shared/Card/Card';
import { Search } from 'lucide-react';
import { REVIEW_CODES } from '../../../../app/config/statuses';
import Button from '../../../../components/Button/Button';

/** Search and status filter. */
export function RatingsFilters({ handleResetFilters, ratingFilter, search, serviceFilter, services, setRatingFilter, setSearch, setServiceFilter, setStatusFilter, statusFilter }) {
  return (
    <Card className="ratings-filter-card">
      <div className="filters-row">
        <div className="search-input-group"><Search size={18} className="search-icon" /><input type="text" placeholder="Search by patient, service, reference, or keyword..." value={search} onChange={(e) => setSearch(e.target.value)} className="search-input" /></div>
        <div className="filter-select-group"><label className="sub-hash filter-label">Star Rating:</label><select value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)} className="filter-select"><option value="All">All Ratings</option><option value="5">5 Stars Only</option><option value="4">4 Stars Only</option><option value="3">3 Stars Only</option><option value="2">2 Stars Only</option><option value="1">1 Star Only</option></select></div>
        <div className="filter-select-group"><label className="sub-hash filter-label">Status:</label><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="filter-select"><option value="All">All Statuses</option><option value={REVIEW_CODES.PENDING}>Pending</option><option value={REVIEW_CODES.APPROVED}>Approved</option><option value={REVIEW_CODES.HIDDEN}>Hidden</option></select></div>
        <div className="filter-select-group"><label className="sub-hash filter-label">Service:</label><select value={serviceFilter} onChange={(e) => setServiceFilter(e.target.value)} className="filter-select"><option value="All">All Services</option>{services.map((srv) => (<option key={srv.id} value={srv.id}>{srv.name}</option>))}</select></div>
        {(search || ratingFilter !== 'All' || statusFilter !== 'All' || serviceFilter !== 'All') && (<Button variant="ghost" size="sm" onClick={handleResetFilters}>Reset</Button>)}
      </div>
    </Card>
  );
}

export default RatingsFilters;
