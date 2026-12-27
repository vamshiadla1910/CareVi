import React from 'react';
import { SYMBOLS } from '../../../../app/config/symbols';
import './JobApplicationsHeader.css';

/** Page title and refresh. */
export function JobApplicationsHeader({ load, loading }) {
  return (
    <div className="ja-head">
      <div><h2>Nursing Recruitment &amp; Candidate Applications</h2><p>Screen candidate credentials, review nursing degrees, inspect resumes, and manage interview pipelines.</p></div>
      <button type="button" className="ja-refresh" onClick={load} disabled={loading}>{loading ? `${SYMBOLS.REFRESH} Loading…` : `${SYMBOLS.REFRESH} Refresh Roster`}</button>
    </div>
  );
}

export default JobApplicationsHeader;
