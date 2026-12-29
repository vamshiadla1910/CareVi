import React from 'react';
import { ROUTES } from '../../../../app/config/routes';
import { SYMBOLS } from '../../../../app/config/symbols';
import './NurseOverviewMain.css';

/** 3. Today's visits and the side panel. */
export function NurseOverviewMain({ navigate, patients, recentVisits }) {
  return (
    <section className="ov-main">
      {/* LEFT - TODAY'S PATIENTS */}
      <div className="ov-left">
        <div className="ov-sec-head">
          <div><h3>Today's Assigned Patients</h3><span>Patients under your clinical care for home visits</span></div>
          <button type="button" onClick={() => navigate(ROUTES.NURSE_ASSIGNED_PATIENTS)}>View All Patients {SYMBOLS.ARROW_RIGHT}</button>
        </div>
    
        {patients.length ? patients.map((patient) => (
          <article className="ov-patient" key={patient.bookingId}>
            <div className="ov-patient-top">
              <div className="ov-tags"><span className="ov-id">{patient.patientIdCode || patient.id}</span><span className="ov-new">{SYMBOLS.SPARKLE} Assigned</span></div>
              <div className="ov-tags right"><span className="ov-pay">{patient.payment}</span><span className="ov-done">{patient.visitStatus}</span></div>
            </div>
            <h4>{patient.name}</h4>
            <div className="ov-patient-grid">
              <div><span>{SYMBOLS.PHONE}</span><div><label>PHONE</label><b>{patient.phone}</b></div></div>
              <div><span>{SYMBOLS.HEART_OUTLINE}</span><div><label>SERVICE</label><b className="blue-text">{patient.service}</b></div></div>
              <div><span>{SYMBOLS.CLOCK_OUTLINE}</span><div><label>VISIT TIME</label><b>{patient.time}</b></div></div>
              <div><span>{SYMBOLS.LOCATION}</span><div><label>ADDRESS</label><b>{patient.address}</b></div></div>
            </div>
            <div className="ov-patient-btn">
              <button type="button" onClick={() => navigate(ROUTES.NURSE_ASSIGNED_PATIENTS)}>{SYMBOLS.EYE} View Patient &amp; Track Visit</button>
            </div>
          </article>
        )) : <p>No patients are assigned for today.</p>}
      </div>
    
      {/* RIGHT - RECENT ACTIVITY */}
      <aside className="ov-right">
        <h3>Recent Clinical Activity</h3>
        <span className="ov-right-sub">Real-time updates on your visits and clinical logs</span>
    
        {recentVisits.length ? recentVisits.map((visit) => (
          <div className="ov-activity" key={visit.id}>
            <span className="ov-act-ico">{SYMBOLS.CLIPBOARD}</span>
            <div>
              <b>Visit {visit.status_label || visit.status} for {visit.patient_name}</b>
              <p>{visit.service_name || visit.booking_reference} {visit.duration ? `• Duration: ${visit.duration}` : ''}</p>
              <small>{visit.ended_at ? new Date(visit.ended_at).toLocaleString() : visit.started_at ? new Date(visit.started_at).toLocaleString() : ''}</small>
            </div>
          </div>
        )) : <p>No recent clinical activity.</p>}

        <div className="ov-success">
          <b>{SYMBOLS.CHECK} Visit photos and notes are stored securely.</b>
        </div>
      </aside>
    </section>
  );
}

export default NurseOverviewMain;
