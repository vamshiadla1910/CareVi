import React from 'react';
import { SYMBOLS } from '../../../../app/config/symbols';
import './PatientsHeader.css';

/** Page title and refresh. */
export function PatientsHeader() {
  return (
    <div className="pt-head"><div><h2>Patient Management &amp; Clinical Workflow</h2><p>Track patient admissions from initial intake through contact, verification, and registered nurse deployment.</p></div><button className="pt-refresh">{SYMBOLS.SYNC} Refresh Records</button></div>
  );
}

export default PatientsHeader;
