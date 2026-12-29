import React from 'react';
import { ROUTES } from '../../../../app/config/routes';
import { SYMBOLS } from '../../../../app/config/symbols';
import './NurseOverviewBanner.css';

/** 1. Welcome banner. */
export function NurseOverviewBanner({ navigate, nurseName }) {
  return (
    <section className="ov-banner">
      <div>
        <span className="ov-pill">{SYMBOLS.DIAMOND_OUTLINE} REGISTERED STAFF NURSE PORTAL</span>
        <h2>Welcome back, {nurseName}</h2>
        <p>Your clinical assignment roster is active for today. Please review your scheduled patient home visits and record treatment start &amp; end times accurately.</p>
      </div>
      <button type="button" onClick={() => navigate(ROUTES.NURSE_ASSIGNED_PATIENTS)}>
        Go to Visit Tracking {SYMBOLS.ARROW_RIGHT}
      </button>
    </section>
  );
}

export default NurseOverviewBanner;
