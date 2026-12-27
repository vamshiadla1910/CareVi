import React from 'react';
import { SYMBOLS } from '../../../../app/config/symbols';
import './AssignedPatientsHeader.css';

/** Page title and refresh button. */
export function AssignedPatientsHeader() {
  return (
    <div className="ap-page-head">
      <div>
        <h2>Assigned Patient Details &amp; Visit Tracking</h2>
        <p>Review assigned patient medical requirements, record visit start and end times, and capture photo documentation.</p>
      </div>
      <button type="button" className="ap-refresh" onClick={() => window.location.reload()}>{SYMBOLS.REFRESH} Refresh Roster</button>
    </div>
  );
}

export default AssignedPatientsHeader;
