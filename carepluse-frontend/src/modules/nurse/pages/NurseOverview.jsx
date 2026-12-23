import React from 'react';
import { useNavigate } from 'react-router-dom';
import './NurseOverview.css';

export default function NurseOverview() {
  const navigate = useNavigate();

  return (
    <div className="nurse-overview">
      {/* WELCOME BANNER */}
      <section className="ov-banner">
        <div>
          <span className="ov-pill">◇ REGISTERED STAFF NURSE PORTAL</span>
          <h2>Welcome back, Staff Nurse Rajesh K.</h2>
          <p>Your clinical assignment roster is active for today. Please review your scheduled patient home visits and record treatment start &amp; end times accurately.</p>
        </div>
        <button type="button" onClick={() => navigate('/nurse/assigned-patients')}>
          Go to Visit Tracking →
        </button>
      </section>

      {/* 4 STAT CARDS - EQUAL HEIGHT */}
      <section className="ov-stats">
        <div className="ov-stat"><span className="ov-ico blue">👥</span><div><label>TOTAL ASSIGNED PATIENTS</label><b>1</b><small>Active patient cases in roster</small></div></div>
        <div className="ov-stat"><span className="ov-ico yellow">📅</span><div><label>TODAY'S PATIENTS</label><b>1</b><small>Scheduled for today's shift</small></div></div>
        <div className="ov-stat"><span className="ov-ico green">✓</span><div><label>COMPLETED VISITS</label><b>1</b><small>Logged &amp; verified home care</small></div></div>
        <div className="ov-stat"><span className="ov-ico purple">◷</span><div><label>PENDING / IN PROGRESS</label><b>0</b><small>Remaining home sessions</small></div></div>
      </section>

      {/* MAIN 2-COLUMN - SAME TOP, SAME HEIGHT */}
      <section className="ov-main">
        {/* LEFT - TODAY'S PATIENTS */}
        <div className="ov-left">
          <div className="ov-sec-head">
            <div><h3>Today's Assigned Patients</h3><span>Patients under your clinical care for home visits</span></div>
            <button type="button" onClick={() => navigate('/nurse/assigned-patients')}>View All Patients →</button>
          </div>

          <article className="ov-patient">
            <div className="ov-patient-top">
              <div className="ov-tags"><span className="ov-id">PT-1004</span><span className="ov-new">✦ New Assignment</span></div>
              <div className="ov-tags right"><span className="ov-pay">PAYMENT SUCCESSFUL</span><span className="ov-done">COMPLETED</span></div>
            </div>

            <h4>Meenakshi Sundaram</h4>

            <div className="ov-patient-grid">
              <div><span>📞</span><div><label>PHONE</label><b>+91 94440 33221</b></div></div>
              <div><span>♡</span><div><label>SERVICE</label><b className="blue-text">Infusion / IV Therapy</b></div></div>
              <div><span>◷</span><div><label>VISIT TIME</label><b>Evening 06:00 PM (Daily 1 Hour)</b></div></div>
              <div><span>📍</span><div><label>ADDRESS</label><b>24/B, Gandhi Nagar, Adyar, Chennai - 600020</b></div></div>
            </div>

            <div className="ov-patient-btn">
              <button type="button" onClick={() => navigate('/nurse/assigned-patients')}>👁 View Patient &amp; Track Visit</button>
            </div>
          </article>
        </div>

        {/* RIGHT - RECENT ACTIVITY */}
        <aside className="ov-right">
          <h3>Recent Clinical Activity</h3>
          <span className="ov-right-sub">Real-time updates on your visits and clinical logs</span>

          <div className="ov-activity">
            <span className="ov-act-ico">📋</span>
            <div>
              <b>Visit Completed for Meenakshi Sundaram</b>
              <p>Infusion &amp; IV Antibiotic Therapy • Duration: 1 hr 10 mins</p>
              <small>2026-11-19 07:15 PM</small>
            </div>
          </div>

          <div className="ov-success">
            <b>✓ Visit documentation completed — text record only, no image required.</b>
          </div>
        </aside>
      </section>
    </div>
  );
}