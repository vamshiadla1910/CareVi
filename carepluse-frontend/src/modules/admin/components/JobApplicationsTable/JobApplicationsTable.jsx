import React from 'react';
import { SYMBOLS } from '../../../../app/config/symbols';
import './JobApplicationsTable.css';

/** The applications table. */
export function JobApplicationsTable({ apps, filtered, load, loadError, loading, openView }) {
  return (
    <div className="ja-card ja-table-card">
      <div className="ja-total">Total Candidate Applications: <b>{apps.length}</b></div>
      {loadError && <p className="ja-load-error">{loadError} <button type="button" className="ja-link-btn" onClick={load}>Try again</button></p>}
      <div className="ja-table-wrap">
        <table className="dash-table ja-table">
          <thead><tr><th>NAME</th><th>PHONE NUMBER</th><th>EMAIL</th><th>APPLIED JOB</th><th>QUALIFICATION</th><th>EXPERIENCE</th><th>APPLICATION DATE</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
          <tbody>
            {filtered.map((a) => (<tr key={a.id}><td data-label="Name"><b>{a.name}</b></td><td data-label="Phone Number">{a.phone}</td><td data-label="Email">{a.email}</td><td data-label="Applied Job"><span className="ja-job-pill">{a.job}</span></td><td data-label="Qualification">{a.qualification}</td><td data-label="Experience">{a.experience}</td><td data-label="Application Date">{a.date}</td><td data-label="Status"><div className="ja-status-stack"><span className={`ja-status-pill ja-status-${a.status.replace(/ /g, '-')}`}>{a.status}</span>{a.accountStatus === 'active' && <span className="ja-account-active">Login Active</span>}{a.accountStatus === 'pending_setup' && <span className="ja-account-pending">Credentials Pending</span>}</div></td><td data-label="Actions"><button type="button" className="ja-view" onClick={() => openView(a)}>{SYMBOLS.EYE} View</button></td></tr>))}
            {filtered.length === 0 && <tr><td colSpan="9" className="ja-empty">{loading ? 'Loading applications…' : 'No applications found.'}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default JobApplicationsTable;
