import React from 'react';
import { NURSE_SERVICES as SERVICES } from '../../data/adminData';
import { SYMBOLS } from '../../../../app/config/symbols';
import './NewNurseStats.css';

/** Nurse counters. */
export function NewNurseStats({ nurseCount }) {
  return (
    <div className="nn-stats">
      <div className="nn-stat"><span>{SYMBOLS.NURSE}</span><div><strong>{nurseCount ?? "—"}</strong><p>Total Nurses</p></div></div>
      <div className="nn-stat"><span>{SYMBOLS.STETHOSCOPE}</span><div><strong>{SERVICES.length}</strong><p>Care Services</p></div></div>
    </div>
  );
}

export default NewNurseStats;
