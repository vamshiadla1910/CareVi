import React, { useState, useRef, useEffect } from "react";
import "./AssignedPatients.css";

const PATIENTS = [
  {
    id: "PT-1004",
    name: "Meenakshi Sundaram",
    phone: "+91 94440 33221",
    service: "Infusion / IV Therapy",
    time: "Evening 06:00 PM (Daily 1 Hour)",
    date: "Today",
    address: "24/B, Gandhi Nagar, Adyar, Chennai - 600020",
    condition: "Prescribed 7-day course of IV Ceftriaxone antibiotic through peripheral line for severe urinary tract infection.",
    lastVisit: "Visit Completed (1 hr 10 mins) — Started: 2026-11-19 06:05 PM | Ended: 2026-11-19 07:15 PM",
    payment: "PAYMENT SUCCESSFUL",
    status: "COMPLETED",
  },
];

function fmtTime(d) {
  return d.toLocaleString("en-IN", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: true });
}
function fmtElapsed(sec) {
  const h = String(Math.floor(sec / 3600)).padStart(2, "0");
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${h} : ${m} : ${s}`;
}

export default function AssignedPatients() {
  const [search, setSearch] = useState("");
  const [visitStatus, setVisitStatus] = useState("All Statuses");
  const [patients, setPatients] = useState(PATIENTS);

  const [startPatient, setStartPatient] = useState(null);
  const [detailPatient, setDetailPatient] = useState(null);
  const [stopPatient, setStopPatient] = useState(null);

  const [photo, setPhoto] = useState(null);
  const [photoError, setPhotoError] = useState("");
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState("");

  const [running, setRunning] = useState({});
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    const open = startPatient || stopPatient || detailPatient;
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [startPatient, stopPatient, detailPatient]);

  useEffect(() => {
    if (!Object.keys(running).length) return;
    const t = setInterval(() => {
      setRunning((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((id) => {
          next[id] = { ...next[id], elapsed: Math.floor((Date.now() - next[id].startedAt) / 1000) };
        });
        return next;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [Object.keys(running).length]);

  const startCamera = async () => {
    setCameraError(""); setPhoto(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      streamRef.current = stream; setCameraOn(true);
      setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = stream; }, 50);
    } catch { setCameraError("Camera not allowed. Please allow camera permission and try again."); setCameraOn(false); }
  };
  const stopCamera = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null; setCameraOn(false);
  };
  const capturePhoto = () => {
    const video = videoRef.current, canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth || 640; canvas.height = video.videoHeight || 480;
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
    setPhoto(canvas.toDataURL("image/jpeg", 0.85));
    setPhotoError(""); stopCamera();
  };
  const retakePhoto = () => { setPhoto(null); startCamera(); };

  const openStart = (p) => { setStartPatient(p); setPhoto(null); setPhotoError(""); setCameraError(""); setCameraOn(false); };
  const closeStart = () => { stopCamera(); setStartPatient(null); setPhoto(null); };

  const submitAndStart = () => {
    if (!photo) { setPhotoError("Please take a selfie to start the visit."); return; }
    setRunning((prev) => ({ ...prev, [startPatient.id]: { startedAt: Date.now(), elapsed: 0, photo } }));
    closeStart();
  };

  // Stopping also needs a selfie: the timer stops only after the end photo is submitted
  const openStop = (p) => { setStopPatient(p); setPhoto(null); setPhotoError(""); setCameraError(""); setCameraOn(false); };
  const closeStop = () => { stopCamera(); setStopPatient(null); setPhoto(null); setPhotoError(""); };

  const confirmStop = () => {
    if (!photo) { setPhotoError("Please take a selfie to stop the visit."); return; }
    const run = running[stopPatient.id];
    const mins = Math.max(1, Math.round(run.elapsed / 60));
    const durText = Math.floor(mins / 60) > 0 ? `${Math.floor(mins / 60)} hr ${mins % 60} mins` : `${mins} mins`;
    const summary = `Visit Completed (${durText}) — Started: ${fmtTime(new Date(run.startedAt))} | Ended: ${fmtTime(new Date())}`;
    setPatients((prev) => prev.map((p) => p.id === stopPatient.id ? { ...p, lastVisit: summary, status: "COMPLETED", visitPhoto: run.photo, endPhoto: photo } : p));
    setRunning((prev) => { const n = { ...prev }; delete n[stopPatient.id]; return n; });
    closeStop();
  };

  const filtered = patients.filter((p) => {
    const q = search.toLowerCase();
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.phone.includes(q) || p.service.toLowerCase().includes(q);
    const matchS = visitStatus === "All Statuses" || (visitStatus === "Completed" && p.status === "COMPLETED") || (visitStatus === "In Progress" && running[p.id]);
    return matchQ && matchS;
  });

  return (
    <div className="assigned-page">
      <div className="ap-page-head">
        <div>
          <h2>Assigned Patient Details &amp; Visit Tracking</h2>
          <p>Review assigned patient medical requirements, record visit start and end times, and capture photo documentation.</p>
        </div>
        <button type="button" className="ap-refresh" onClick={() => window.location.reload()}>↻ Refresh Roster</button>
      </div>

      <div className="assigned-toolbar">
        <div className="assigned-search">🔍 <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by patient name, ID, contact number or service..." /></div>
        <label className="visit-label">Visit Status:</label>
        <select className="visit-select" value={visitStatus} onChange={(e) => setVisitStatus(e.target.value)}>
          <option>All Statuses</option><option>Completed</option><option>In Progress</option>
        </select>
      </div>

      {filtered.map((p) => {
        const run = running[p.id];
        return (
          <div key={p.id} className="patient-card">
            <div className="patient-card-top">
              <div><span className="patient-id">{p.id}</span><span className="patient-new">✦ New Assignment</span></div>
              <div className="patient-badges"><span className="badge-pay">{p.payment}</span><span className="badge-status">{run ? "IN PROGRESS" : p.status}</span></div>
            </div>
            <h3 className="patient-name">{p.name}</h3>
            <div className="patient-grid">
              <div><label>📞 PHONE NUMBER</label><b>{p.phone}</b></div>
              <div><label>♡ PURPOSE / SERVICE</label><b className="blue">{p.service}</b></div>
              <div><label>◷ TREATMENT TIME</label><b>{p.time}</b></div>
              <div><label>📅 ASSIGNED DATE</label><b>{p.date}</b></div>
            </div>
            <div className="patient-block"><label>⬆ PATIENT RESIDENCE ADDRESS</label><p>{p.address}</p></div>
            <div className="patient-block"><label>▦ CLINICAL CONDITION / DESCRIPTION</label><p className="condition-box">{p.condition}</p></div>

            {run && (
              <div className="timer-bar">
                <div className="timer-left">
                  {run.photo && <img src={run.photo} alt="Visit selfie" className="timer-photo" />}
                  <div><span className="timer-label"><span className="live-dot" /> VISIT IN PROGRESS</span><b className="timer-time">{fmtElapsed(run.elapsed)}</b><span className="timer-started">Started: {fmtTime(new Date(run.startedAt))}</span></div>
                </div>
                <button type="button" className="btn-stop" onClick={() => openStop(p)}>■ Stop Visit</button>
              </div>
            )}

            <div className="patient-footer">
              <div className="visit-done"><span className="check">✓</span><span>{p.lastVisit}</span><span className="photo-verified">📷 Photo Verified</span></div>
              <div className="patient-actions">
                <button type="button" className="btn-view" onClick={() => setDetailPatient(p)}>👁 View Details</button>
                {/* while a visit runs, its only Stop button is in the timer bar above */}
                {!run && <button type="button" className="btn-start" onClick={() => openStart(p)}>▶ Start Follow-up Visit</button>}
              </div>
            </div>
          </div>
        );
      })}

      {/* ===== VIEW DETAILS POPUP - NO START BUTTON, ONLY CLOSE ===== */}
      {detailPatient && (
        <div className="np-overlay" onClick={() => setDetailPatient(null)}>
          <div className="np-modal np-detail-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="np-close np-close-abs" onClick={() => setDetailPatient(null)}>✕</button>
            <div className="np-detail-top">
              <span className="patient-id">{detailPatient.id}</span>
              <span className="badge-pay">{detailPatient.payment}</span>
              <span className="badge-status">{detailPatient.status}</span>
            </div>
            <h3 className="np-detail-name">{detailPatient.name}</h3>
            <div className="np-detail-grid">
              <div><label>📞 PHONE NUMBER</label><b>{detailPatient.phone}</b></div>
              <div><label>♡ PURPOSE / SERVICE</label><b className="blue">{detailPatient.service}</b></div>
              <div><label>◷ TREATMENT TIME</label><b>{detailPatient.time}</b></div>
              <div><label>📅 ASSIGNED DATE</label><b>{detailPatient.date}</b></div>
            </div>
            <div className="patient-block"><label>⬆ PATIENT RESIDENCE ADDRESS</label><p>{detailPatient.address}</p></div>
            <div className="patient-block"><label>▦ CLINICAL CONDITION / DESCRIPTION</label><p className="condition-box">{detailPatient.condition}</p></div>
            <div className="np-detail-visit"><span className="check">✓</span><span>{detailPatient.lastVisit}</span><span className="photo-verified">📷 Photo Verified</span></div>
            {(detailPatient.visitPhoto || detailPatient.endPhoto) && (
              <div className="np-detail-photos">
                {detailPatient.visitPhoto && <figure><img src={detailPatient.visitPhoto} alt="Visit start" className="np-detail-photo" /><figcaption>Start photo</figcaption></figure>}
                {detailPatient.endPhoto && <figure><img src={detailPatient.endPhoto} alt="Visit end" className="np-detail-photo" /><figcaption>End photo</figcaption></figure>}
              </div>
            )}
            <div className="np-modal-actions np-only-close">
              <button type="button" className="np-btn-close-full" onClick={() => setDetailPatient(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ===== START POPUP - SELFIE ONLY, NO UPLOAD, NO CANCEL CAMERA, RETAKE KEPT ===== */}
      {startPatient && (
        <div className="np-overlay" onClick={closeStart}>
          <div className="np-modal" onClick={(e) => e.stopPropagation()}>
            <div className="np-modal-head">
              <div><h3>Start Follow-up Visit</h3><p>{startPatient.name} • {startPatient.id} • {startPatient.service}</p></div>
              <button type="button" className="np-close" onClick={closeStart}>✕</button>
            </div>
            <p className="np-instruction">📷 Take a selfie at the patient's home. Timer starts only after you submit.</p>
            <div className="np-photo-area">
              {photo ? <img src={photo} alt="Captured" className="np-preview" />
              : cameraOn ? <video ref={videoRef} autoPlay playsInline muted className="np-video" />
              : <div className="np-placeholder"><span className="np-placeholder-icon">📷</span><b>No photo yet</b><p>Take a selfie to start the visit</p></div>}
              <canvas ref={canvasRef} style={{ display: "none" }} />
            </div>
            <div className="np-photo-btns">
              {!cameraOn && !photo && <button type="button" className="np-btn-camera" onClick={startCamera}>📷 Take Selfie</button>}
              {cameraOn && !photo && <button type="button" className="np-btn-capture" onClick={capturePhoto}>● Click Photo</button>}
              {/* ❌ CANCEL CAMERA REMOVED */}
              {photo && <button type="button" className="np-btn-retake" onClick={retakePhoto}>↻ Retake</button>}
            </div>
            {cameraError && <p className="np-error">{cameraError}</p>}
            {photoError && <p className="np-error">{photoError}</p>}
            <div className="np-modal-actions">
              <button type="button" className="np-btn-cancel" onClick={closeStart}>Cancel</button>
              <button type="button" className="np-btn-submit" onClick={submitAndStart}>Submit &amp; Start Timer →</button>
            </div>
          </div>
        </div>
      )}

      {/* ===== STOP POPUP ===== */}
      {stopPatient && running[stopPatient.id] && (
        <div className="np-overlay" onClick={closeStop}>
          <div className="np-modal np-stop-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="np-close np-close-abs" onClick={closeStop}>✕</button>
            <div className="np-stop-icon">■</div>
            <h3>Stop Visit?</h3>
            <p className="np-stop-sub">{stopPatient.name} • {stopPatient.id}</p>
            <div className="np-stop-time"><span>Total Time</span><b>{fmtElapsed(running[stopPatient.id].elapsed)}</b><small>Started: {fmtTime(new Date(running[stopPatient.id].startedAt))}</small></div>
            <p className="np-instruction">📷 Take a selfie after completing the service. Timer stops only after you submit.</p>
            <div className="np-photo-area">
              {photo ? <img src={photo} alt="Captured" className="np-preview" />
              : cameraOn ? <video ref={videoRef} autoPlay playsInline muted className="np-video" />
              : <div className="np-placeholder"><span className="np-placeholder-icon">📷</span><b>No photo yet</b><p>Take a selfie to stop the visit</p></div>}
              <canvas ref={canvasRef} style={{ display: "none" }} />
            </div>
            <div className="np-photo-btns">
              {!cameraOn && !photo && <button type="button" className="np-btn-camera" onClick={startCamera}>📷 Take Selfie</button>}
              {cameraOn && !photo && <button type="button" className="np-btn-capture" onClick={capturePhoto}>● Click Photo</button>}
              {photo && <button type="button" className="np-btn-retake" onClick={retakePhoto}>↻ Retake</button>}
            </div>
            {cameraError && <p className="np-error">{cameraError}</p>}
            {photoError && <p className="np-error">{photoError}</p>}
            <div className="np-modal-actions">
              <button type="button" className="np-btn-cancel" onClick={closeStop}>Continue Visit</button>
              <button type="button" className="np-btn-stop" onClick={confirmStop}>■ Submit &amp; Stop Timer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}