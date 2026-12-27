import React from 'react';
import { SYMBOLS } from '../../../../app/config/symbols';
import './AssignedPatientsToolbar.css';

/** Search box and visit status filter. */
export function AssignedPatientsToolbar({ search, setSearch, setVisitStatus, visitStatus }) {
  return (
    <div className="assigned-toolbar">
      <div className="assigned-search">{SYMBOLS.SEARCH} <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by patient name, ID, contact number or service..." /></div>
      <label className="visit-label">Visit Status:</label>
      <select className="visit-select" value={visitStatus} onChange={(e) => setVisitStatus(e.target.value)}>
        <option>All Statuses</option><option>Completed</option><option>In Progress</option>
      </select>
    </div>
  );
}

export default AssignedPatientsToolbar;
