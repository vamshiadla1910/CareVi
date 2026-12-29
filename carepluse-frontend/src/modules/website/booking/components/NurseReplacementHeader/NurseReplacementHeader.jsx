import React from 'react';
import { ShieldCheck } from 'lucide-react';
import './NurseReplacementHeader.css';

/** Page title. */
export function NurseReplacementHeader() {
  return (
    <header className="nr-header">
      <span className="nr-header-badge"><ShieldCheck size={14} aria-hidden="true" /> Quality Assurance</span>
      <h1>Request a Nurse Replacement</h1>
      <p>Tell us what needs to change. A clinical supervisor reviews every request within 24 hours.</p>
    </header>
  );
}

export default NurseReplacementHeader;
