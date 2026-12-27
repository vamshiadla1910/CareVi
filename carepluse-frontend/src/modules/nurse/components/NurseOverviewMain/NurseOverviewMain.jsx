import React from 'react';
import { ROUTES } from '../../../../app/config/routes';
import { SYMBOLS } from '../../../../app/config/symbols';
import './NurseOverviewMain.css';

/** 3. Today's visits and the side panel. */
export function NurseOverviewMain({ navigate }) {
  return (
    <section className="ov-main">
      {/* LEFT - TODAY'S PATIENTS */}
      <div className="ov-left">
        <div className="ov-sec-head">
          <div><h3>Today's Assigned Patients</h3><span>Patients under your clinical care for home visits</span></div>
          <button type="button" onClick={() => navigate(ROUTES.NURSE_ASSIGNED_PATIENTS)}>View All Patients {SYMBOLS.ARROW_RIGHT}</button>
        </div>
    
        <article className="ov-patient">
          <div className="ov-patient-top">
            <div className="ov-tags"><span className="ov-id">PT-1004</span><span className="ov-new">{SYMBOLS.SPARKLE} New Assignment</span></div>
            <div className="ov-tags right"><span className="ov-pay">PAYMENT SUCCESSFUL</span><span className="ov-done">COMPLETED</span></div>
          </div>
    
          <h4>Meenakshi Sundaram</h4>
    
          <div className="ov-patient-grid">
            <div><span>{SYMBOLS.PHONE}</span><div><label>PHONE</label><b>+91 94440 33221</b></div></div>
            <div><span>{SYMBOLS.HEART_OUTLINE}</span><div><label>SERVICE</label><b className="blue-text">Infusion / IV Therapy</b></div></div>
            <div><span>{SYMBOLS.CLOCK_OUTLINE}</span><div><label>VISIT TIME</label><b>Evening 06:00 PM (Daily 1 Hour)</b></div></div>
            <div><span>{SYMBOLS.LOCATION}</span><div><label>ADDRESS</label><b>24/B, Gandhi Nagar, Adyar, Chennai - 600020</b></div></div>
          </div>
    
          <div className="ov-patient-btn">
            <button type="button" onClick={() => navigate(ROUTES.NURSE_ASSIGNED_PATIENTS)}>{SYMBOLS.EYE} View Patient &amp; Track Visit</button>
          </div>
        </article>
      </div>
    
      {/* RIGHT - RECENT ACTIVITY */}
      <aside className="ov-right">
        <h3>Recent Clinical Activity</h3>
        <span className="ov-right-sub">Real-time updates on your visits and clinical logs</span>
    
        <div className="ov-activity">
          <span className="ov-act-ico">{SYMBOLS.CLIPBOARD}</span>
          <div>
            <b>Visit Completed for Meenakshi Sundaram</b>
            <p>Infusion &amp; IV Antibiotic Therapy • Duration: 1 hr 10 mins</p>
            <small>2026-11-19 07:15 PM</small>
          </div>
        </div>
    
        <div className="ov-success">
          <b>{SYMBOLS.CHECK} Visit documentation completed — text record only, no image required.</b>
        </div>
      </aside>
    </section>
  );
}

export default NurseOverviewMain;
