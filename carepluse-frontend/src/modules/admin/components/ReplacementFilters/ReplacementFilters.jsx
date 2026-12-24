import React from 'react';
import Card from '../../../../components/Shared/Card/Card';
import { Search } from 'lucide-react';
import { REPLACEMENT_STATUS } from '../../data/adminData';
import Button from '../../../../components/Button/Button';

/** Search and status filters. */
export function ReplacementFilters({ search, setSearch, setStatusFilter, statusFilter }) {
  return (
    <Card className="filter-bar-card">
      <div className="filters-row">
        <div className="search-input-group">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by patient name, phone, booking ID, nurse or reason..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </div>
    
        <div className="filter-select-group">
          <label className="filter-label">Status Filter:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="All">All Requests</option>
            <option value="Pending Review">Pending Review</option>
            <option value={REPLACEMENT_STATUS.UNDER_REVIEW}>Under Review</option>
            <option value={REPLACEMENT_STATUS.APPROVED}>Approved</option>
            <option value={REPLACEMENT_STATUS.RESOLVED}>Resolved</option>
            <option value={REPLACEMENT_STATUS.REJECTED}>Rejected</option>
          </select>
        </div>
    
        {(search || statusFilter !== 'All') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch('');
              setStatusFilter('All');
            }}
          >
            Reset Filters
          </Button>
        )}
      </div>
    </Card>
  );
}

export default ReplacementFilters;
