import React from 'react';
import { SYMBOLS } from '../../../../app/config/symbols';
import './StartVisitPopup.css';

/** Start visit pop-up (selfie). */
export function StartVisitPopup({ cameraError, cameraOn, canvasRef, capturePhoto, closeStart, photo, photoError, retakePhoto, startCamera, startPatient, submitAndStart, videoRef }) {
  return (
    <div className="np-overlay" onClick={closeStart}>
      <div className="np-modal" onClick={(e) => e.stopPropagation()}>
        <div className="np-modal-head">
          <div><h3>Start Follow-up Visit</h3><p>{startPatient.name} • {startPatient.id} • {startPatient.service}</p></div>
          <button type="button" className="np-close" onClick={closeStart}>{SYMBOLS.CLOSE}</button>
        </div>
        <p className="np-instruction">{SYMBOLS.CAMERA} Take a selfie at the patient's home. Timer starts only after you submit.</p>
        <div className="np-photo-area">
          {photo ? <img src={photo} alt="Captured" className="np-preview" />
          : cameraOn ? <video ref={videoRef} autoPlay playsInline muted className="np-video" />
          : <div className="np-placeholder"><span className="np-placeholder-icon">{SYMBOLS.CAMERA}</span><b>No photo yet</b><p>Take a selfie to start the visit</p></div>}
          <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
        <div className="np-photo-btns">
          {!cameraOn && !photo && <button type="button" className="np-btn-camera" onClick={startCamera}>{SYMBOLS.CAMERA} Take Selfie</button>}
          {cameraOn && !photo && <button type="button" className="np-btn-capture" onClick={capturePhoto}>{SYMBOLS.DOT} Click Photo</button>}
          {/* ❌ CANCEL CAMERA REMOVED */}
          {photo && <button type="button" className="np-btn-retake" onClick={retakePhoto}>{SYMBOLS.REFRESH} Retake</button>}
        </div>
        {cameraError && <p className="np-error">{cameraError}</p>}
        {photoError && <p className="np-error">{photoError}</p>}
        <div className="np-modal-actions">
          <button type="button" className="np-btn-cancel" onClick={closeStart}>Cancel</button>
          <button type="button" className="np-btn-submit" onClick={submitAndStart}>Submit &amp; Start Timer {SYMBOLS.ARROW_RIGHT}</button>
        </div>
      </div>
    </div>
  );
}

export default StartVisitPopup;
