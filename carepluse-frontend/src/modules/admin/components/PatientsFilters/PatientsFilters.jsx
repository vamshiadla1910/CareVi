import React from 'react';
import { REQUEST_STATUS, PAYMENT_STATUS } from '../../../../app/config/statuses';
import { SYMBOLS } from '../../../../app/config/symbols';
import './PatientsFilters.css';

/** Search and status tabs. */
export function PatientsFilters({ filter, search, setFilter, setSearch }) {
  return (
    <div className="pt-filter-card">
      <div className="pt-search"><span>{SYMBOLS.SEARCH}</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by Patient Name, ID (PT-XXXX), Phone, or Purpose..." />{search && <button className="pt-clear" onClick={() => setSearch("")}>{SYMBOLS.CLOSE} Clear</button>}</div>
      <div className="pt-tabs">{["All", REQUEST_STATUS.PENDING_APPROVAL, REQUEST_STATUS.ACCEPTED, PAYMENT_STATUS.PENDING, PAYMENT_STATUS.SUCCESSFUL, REQUEST_STATUS.NURSE_ASSIGNED, REQUEST_STATUS.REJECTED].map((f) => (<button key={f} className={`pt-tab ${filter === f ? "pt-tab-active" : ""}`} onClick={() => setFilter(f)}>{f}</button>))}</div>
    </div>
  );
}

export default PatientsFilters;
