import React from 'react';
import { fmtElapsed, fmtTime } from '../../data/nurseHelpers';
import { SYMBOLS } from '../../../../app/config/symbols';
import './AssignedPatientCard.css';

/** One assigned patient, with the start/stop visit buttons. */
export function AssignedPatientCard({ openStart, openStop, openDetails, p, run }) {
  return (
    <div className="patient-card">
      <div className="patient-card-top">
        <div><span className="patient-id">{p.id}</span><span className="patient-new">{SYMBOLS.SPARKLE} New Assignment</span></div>
        <div className="patient-badges"><span className="badge-pay">{p.payment}</span><span className="badge-status">{run ? "IN PROGRESS" : p.status}</span></div>
      </div>
      <h3 className="patient-name">{p.name}</h3>
      <div className="patient-grid">
        <div><label>{SYMBOLS.PHONE} PHONE NUMBER</label><b>{p.phone}</b></div>
        <div><label>{SYMBOLS.HEART_OUTLINE} PURPOSE / SERVICE</label><b className="blue">{p.service}</b></div>
        <div><label>{SYMBOLS.CLOCK_OUTLINE} TREATMENT TIME</label><b>{p.time}</b></div>
        <div><label>{SYMBOLS.CALENDAR} ASSIGNED DATE</label><b>{p.date}</b></div>
      </div>
      <div className="patient-block"><label>{SYMBOLS.ARROW_UP} PATIENT RESIDENCE ADDRESS</label><p>{p.address}</p></div>
      <div className="patient-block"><label>{SYMBOLS.GRID} CLINICAL CONDITION / DESCRIPTION</label><p className="condition-box">{p.condition}</p></div>
    
      {run && (
        <div className="timer-bar">
          <div className="timer-left">
            {run.photo && <img src={run.photo} alt="Visit selfie" className="timer-photo" />}
            <div><span className="timer-label"><span className="live-dot" /> VISIT IN PROGRESS</span><b className="timer-time">{fmtElapsed(run.elapsed)}</b><span className="timer-started">Started: {fmtTime(new Date(run.startedAt))}</span></div>
          </div>
          <button type="button" className="btn-stop" onClick={() => openStop(p)}>{SYMBOLS.SQUARE} Stop Visit</button>
        </div>
      )}
    
      <div className="patient-footer">
        <div className="visit-done"><span className="check">{SYMBOLS.CHECK}</span><span>{p.lastVisit}</span>{p.visitPhotoUrl && <span className="photo-verified">{SYMBOLS.CAMERA} Photo Verified</span>}</div>
        <div className="patient-actions">
          <button type="button" className="btn-view" onClick={() => openDetails(p)}>{SYMBOLS.EYE} View Details</button>
          {/* while a visit runs, its only Stop button is in the timer bar above */}
          {!run && <button type="button" className="btn-start" onClick={() => openStart(p)}>{SYMBOLS.PLAY} Start Follow-up Visit</button>}
        </div>
      </div>
    </div>
  );
}

export default AssignedPatientCard;
