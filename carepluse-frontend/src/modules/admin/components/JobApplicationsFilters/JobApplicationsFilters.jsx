import React from 'react';
import { APPLICATION_FILTERS as FILTERS } from '../../data/adminData';
import { SYMBOLS } from '../../../../app/config/symbols';
import './JobApplicationsFilters.css';

/** Search and status filter. */
export function JobApplicationsFilters({ counts, filter, search, setFilter, setSearch }) {
  return (
    <div className="ja-card">
      <input className="ja-search" placeholder={`${SYMBOLS.SEARCH}  Search candidate name, applied job, email, or application ID...`} value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="ja-filter-row">
        <div className="ja-pills">{FILTERS.map((f) => (<button key={f} type="button" className={`ja-pill ${filter === f ? 'ja-pill-active' : ''}`} onClick={() => setFilter(f)}>{f} ({counts[f]})</button>))}</div>
      </div>
    </div>
  );
}

export default JobApplicationsFilters;
