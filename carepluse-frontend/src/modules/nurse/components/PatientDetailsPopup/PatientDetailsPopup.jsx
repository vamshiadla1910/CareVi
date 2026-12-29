import React from 'react';
import { SYMBOLS } from '../../../../app/config/symbols';
import './PatientDetailsPopup.css';

/** View details pop-up. */
export function PatientDetailsPopup({
  assignmentError,
  detailPatient,
  onAssignmentDecision,
  responding,
  setDetailPatient,
}) {
  return (
    <div className="np-overlay" onClick={() => setDetailPatient(null)}>
      <div className="np-modal np-detail-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="np-close np-close-abs" onClick={() => setDetailPatient(null)}>{SYMBOLS.CLOSE}</button>
        <div className="np-detail-top">
          <span className="patient-id">{detailPatient.id}</span>
          <span className="badge-pay">{detailPatient.payment}</span>
          <span className="badge-status">
            {detailPatient.assignmentId
              ? 'NURSE RESPONSE PENDING'
              : `NURSE ${String(detailPatient.nurseAssignmentStatus || 'accepted').toUpperCase()} · VISIT ${detailPatient.status}`}
          </span>
        </div>
        <h3 className="np-detail-name">{detailPatient.name}</h3>
        <div className="np-detail-grid">
          <div><label>{SYMBOLS.PHONE} PHONE NUMBER</label><b>{detailPatient.phone}</b></div>
          {detailPatient.patientEmail && <div><label>ACCOUNT EMAIL</label><b>{detailPatient.patientEmail}</b></div>}
          <div><label>{SYMBOLS.HEART_OUTLINE} PURPOSE / SERVICE</label><b className="blue">{detailPatient.service}</b></div>
          <div><label>{SYMBOLS.CLOCK_OUTLINE} TREATMENT TIME</label><b>{detailPatient.time}</b></div>
          <div><label>{SYMBOLS.CALENDAR} ASSIGNED DATE</label><b>{detailPatient.date}</b></div>
        </div>
        <div className="patient-block"><label>{SYMBOLS.ARROW_UP} PATIENT RESIDENCE ADDRESS</label><p>{detailPatient.address}</p></div>
        <div className="patient-block"><label>{SYMBOLS.GRID} CLINICAL CONDITION / DESCRIPTION</label><p className="condition-box">{detailPatient.condition}</p></div>
        {detailPatient.additionalNotes && (
          <div className="patient-block"><label>ADDITIONAL PATIENT NOTES</label><p>{detailPatient.additionalNotes}</p></div>
        )}
        <div className="np-detail-visit">
          <span className="check">{SYMBOLS.CHECK}</span>
          <span>{detailPatient.lastVisit}</span>
          {(detailPatient.visitPhotoUrl || detailPatient.endPhoto) && (
            <span className="photo-verified">{SYMBOLS.CAMERA} Photo Verified</span>
          )}
        </div>
        {(detailPatient.visitPhotoUrl || detailPatient.endPhoto) && (
          <div className="np-detail-photos">
            {detailPatient.visitPhotoUrl && <figure><img src={detailPatient.visitPhotoUrl} alt="Visit start" className="np-detail-photo" /><figcaption>Start photo</figcaption></figure>}
            {detailPatient.endPhoto && <figure><img src={detailPatient.endPhoto} alt="Visit end" className="np-detail-photo" /><figcaption>End photo</figcaption></figure>}
          </div>
        )}
        {assignmentError && <p className="np-error" role="alert">{assignmentError}</p>}
        {detailPatient.visits?.length > 0 && (
          <section className="np-visit-history">
            <h4>Visit history</h4>
            {detailPatient.visits.map((visit) => (
              <article key={visit.id}>
                <b>{visit.status_label || visit.status}</b>
                <span>{visit.started_at ? new Date(visit.started_at).toLocaleString() : 'Not started'}</span>
                {visit.notes && <p>{visit.notes}</p>}
              </article>
            ))}
          </section>
        )}
        <div className="np-modal-actions np-only-close">
          {detailPatient.assignmentId ? (
            <>
              <button
                type="button"
                className="np-btn-reject-assignment"
                disabled={responding}
                onClick={() => onAssignmentDecision(detailPatient.assignmentId, 'rejected')}
              >
                {responding ? 'Please wait…' : 'Reject Patient'}
              </button>
              <button
                type="button"
                className="np-btn-accept-assignment"
                disabled={responding}
                onClick={() => onAssignmentDecision(detailPatient.assignmentId, 'accepted')}
              >
                {responding ? 'Please wait…' : 'Accept Patient'}
              </button>
            </>
          ) : (
            <button type="button" className="np-btn-close-full" onClick={() => setDetailPatient(null)}>Close</button>
          )}
        </div>
      </div>
    </div>
  );
}

export default PatientDetailsPopup;
