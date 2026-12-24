/* Page state and actions for AssignedPatients.jsx (kept in data/ so pages stay thin). */
import { useState, useRef, useEffect } from 'react';
import { VISIT_STATUS } from '../../../app/config/statuses';
import { ASSIGNED_PATIENTS as PATIENTS } from './nurseDemoData';
import { fmtTime } from './nurseHelpers';
import { ASSIGNED_PATIENT_STATUS, NURSE_MESSAGES } from './nurseData';

export function useAssignedPatients() {
  const [search, setSearch] = useState('');
  const [visitStatus, setVisitStatus] = useState('All Statuses');
  const [patients, setPatients] = useState(PATIENTS);

  const [startPatient, setStartPatient] = useState(null);
  const [detailPatient, setDetailPatient] = useState(null);
  const [stopPatient, setStopPatient] = useState(null);

  const [photo, setPhoto] = useState(null);
  const [photoError, setPhotoError] = useState('');
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const [running, setRunning] = useState({});
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    const open = startPatient || stopPatient || detailPatient;
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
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
    setCameraError(''); setPhoto(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      streamRef.current = stream; setCameraOn(true);
      setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = stream; }, 50);
    } catch { setCameraError(NURSE_MESSAGES.CAMERA_ERROR); setCameraOn(false); }
  };
  const stopCamera = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null; setCameraOn(false);
  };
  const capturePhoto = () => {
    const video = videoRef.current, canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth || 640; canvas.height = video.videoHeight || 480;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    setPhoto(canvas.toDataURL('image/jpeg', 0.85));
    setPhotoError(''); stopCamera();
  };
  const retakePhoto = () => { setPhoto(null); startCamera(); };

  const openStart = (p) => { setStartPatient(p); setPhoto(null); setPhotoError(''); setCameraError(''); setCameraOn(false); };
  const closeStart = () => { stopCamera(); setStartPatient(null); setPhoto(null); };

  const submitAndStart = () => {
    if (!photo) { setPhotoError(NURSE_MESSAGES.START_SELFIE_REQUIRED); return; }
    setRunning((prev) => ({ ...prev, [startPatient.id]: { startedAt: Date.now(), elapsed: 0, photo } }));
    closeStart();
  };

  // Stopping also needs a selfie: the timer stops only after the end photo is submitted
  const openStop = (p) => { setStopPatient(p); setPhoto(null); setPhotoError(''); setCameraError(''); setCameraOn(false); };
  const closeStop = () => { stopCamera(); setStopPatient(null); setPhoto(null); setPhotoError(''); };

  const confirmStop = () => {
    if (!photo) { setPhotoError(NURSE_MESSAGES.STOP_SELFIE_REQUIRED); return; }
    const run = running[stopPatient.id];
    const mins = Math.max(1, Math.round(run.elapsed / 60));
    const durText = Math.floor(mins / 60) > 0 ? `${Math.floor(mins / 60)} hr ${mins % 60} mins` : `${mins} mins`;
    const summary = `Visit Completed (${durText}) — Started: ${fmtTime(new Date(run.startedAt))} | Ended: ${fmtTime(new Date())}`;
    setPatients((prev) => prev.map((p) => p.id === stopPatient.id ? { ...p, lastVisit: summary, status: ASSIGNED_PATIENT_STATUS.COMPLETED, visitPhoto: run.photo, endPhoto: photo } : p));
    setRunning((prev) => { const n = { ...prev }; delete n[stopPatient.id]; return n; });
    closeStop();
  };

  const filtered = patients.filter((p) => {
    const q = search.toLowerCase();
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.phone.includes(q) || p.service.toLowerCase().includes(q);
    const matchS = visitStatus === 'All Statuses' || (visitStatus === VISIT_STATUS.COMPLETED && p.status === ASSIGNED_PATIENT_STATUS.COMPLETED) || (visitStatus === VISIT_STATUS.IN_PROGRESS && running[p.id]);
    return matchQ && matchS;
  });

  return {
    cameraError,
    cameraOn,
    canvasRef,
    capturePhoto,
    closeStart,
    closeStop,
    confirmStop,
    detailPatient,
    filtered,
    openStart,
    openStop,
    photo,
    photoError,
    retakePhoto,
    running,
    search,
    setDetailPatient,
    setSearch,
    setVisitStatus,
    startCamera,
    startPatient,
    stopPatient,
    submitAndStart,
    videoRef,
    visitStatus,
  };
}
