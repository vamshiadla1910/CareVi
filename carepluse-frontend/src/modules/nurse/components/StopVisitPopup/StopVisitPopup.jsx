import React from 'react';
import { fmtElapsed, fmtTime } from '../../data/nurseHelpers';
import { SYMBOLS } from '../../../../app/config/symbols';
import './StopVisitPopup.css';

/** Stop visit pop-up. */
export function StopVisitPopup({ cameraError, cameraOn, canvasRef, capturePhoto, closeStop, confirmStop, notes, setNotes, photo, photoError, retakePhoto, running, startCamera, stopPatient, videoRef }) {
  return (
    <div className="np-overlay" onClick={closeStop}>
      <div className="np-modal np-stop-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="np-close np-close-abs" onClick={closeStop}>{SYMBOLS.CLOSE}</button>
        <div className="np-stop-icon">{SYMBOLS.SQUARE}</div>
        <h3>Stop Visit?</h3>
        <p className="np-stop-sub">{stopPatient.name} • {stopPatient.id}</p>
        <div className="np-stop-time"><span>Total Time</span><b>{fmtElapsed(running[stopPatient.id].elapsed)}</b><small>Started: {fmtTime(new Date(running[stopPatient.id].startedAt))}</small></div>
        <p className="np-instruction">{SYMBOLS.CAMERA} Take a selfie after completing the service. Timer stops only after you submit.</p>
        <div className="np-photo-area">
          {photo ? <img src={photo} alt="Captured" className="np-preview" />
          : cameraOn ? <video ref={videoRef} autoPlay playsInline muted className="np-video" />
          : <div className="np-placeholder"><span className="np-placeholder-icon">{SYMBOLS.CAMERA}</span><b>No photo yet</b><p>Take a selfie to stop the visit</p></div>}
          <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
        <div className="np-photo-btns">
          {!cameraOn && !photo && <button type="button" className="np-btn-camera" onClick={startCamera}>{SYMBOLS.CAMERA} Take Selfie</button>}
          {cameraOn && !photo && <button type="button" className="np-btn-capture" onClick={capturePhoto}>{SYMBOLS.DOT} Click Photo</button>}
          {photo && <button type="button" className="np-btn-retake" onClick={retakePhoto}>{SYMBOLS.REFRESH} Retake</button>}
        </div>
        {cameraError && <p className="np-error">{cameraError}</p>}
        {photoError && <p className="np-error">{photoError}</p>}
        <label className="np-visit-notes">
          Visit notes
          <textarea maxLength={2000} rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Record observations, care given, and patient status." />
        </label>
        <div className="np-modal-actions">
          <button type="button" className="np-btn-cancel" onClick={closeStop}>Continue Visit</button>
          <button type="button" className="np-btn-stop" onClick={confirmStop}>{SYMBOLS.SQUARE} Submit &amp; Stop Timer</button>
        </div>
      </div>
    </div>
  );
}

export default StopVisitPopup;
