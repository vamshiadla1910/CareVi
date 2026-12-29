import { useState, useRef, useEffect, useCallback } from 'react';
import { APP_EVENTS } from '../../../app/config/storageKeys';
import {
  endVisit,
  getAssignmentRequests,
  getAssignedPatientDetail,
  getAssignedPatients,
  respondToAssignment,
  startVisit,
} from '../../../services/nurseService';
import { fmtTime } from './nurseHelpers';
import { NURSE_MESSAGES } from './nurseData';

export function useAssignedPatients() {
  const [search, setSearch] = useState('');
  const [visitStatus, setVisitStatus] = useState('All Statuses');
  const [patients, setPatients] = useState([]);
  const [assignmentRequests, setAssignmentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [assignmentError, setAssignmentError] = useState('');
  const [respondingId, setRespondingId] = useState('');
  const [startPatient, setStartPatient] = useState(null);
  const [detailPatient, setDetailPatient] = useState(null);
  const [stopPatient, setStopPatient] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [notes, setNotes] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [running, setRunning] = useState({});
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const refreshPatients = useCallback(async () => {
    setLoadError('');
    try {
      const [rows, requests] = await Promise.all([
        getAssignedPatients(),
        getAssignmentRequests(),
      ]);
      setPatients(rows);
      setAssignmentRequests(requests);
      setRunning(Object.fromEntries(rows
        .filter((patient) => patient.rawVisitStatus === 'in_progress')
        .map((patient) => {
          const startedAt = new Date(patient.rawVisitStartIso).getTime();
          return [patient.id, {
            bookingId: patient.bookingId,
            startedAt,
            elapsed: Math.max(0, Math.floor((Date.now() - startedAt) / 1000)),
            photo: patient.visitPhotoUrl,
          }];
        })));
    } catch (error) {
      setLoadError(error.message || 'Could not load assigned patients.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPatients();
    window.addEventListener(APP_EVENTS.NURSE_UPDATED, refreshPatients);
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') refreshPatients();
    }, 15000);
    return () => {
      window.removeEventListener(APP_EVENTS.NURSE_UPDATED, refreshPatients);
      clearInterval(timer);
    };
  }, [refreshPatients]);

  useEffect(() => {
    if (!Object.keys(running).length) return undefined;
    const timer = setInterval(() => {
      setRunning((previous) => Object.fromEntries(Object.entries(previous).map(([id, run]) => [
        id, { ...run, elapsed: Math.max(0, Math.floor((Date.now() - run.startedAt) / 1000)) },
      ])));
    }, 1000);
    return () => clearInterval(timer);
  }, [Object.keys(running).length]);

  useEffect(() => {
    const open = startPatient || stopPatient || detailPatient;
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [startPatient, stopPatient, detailPatient]);

  const stopCamera = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  };

  const startCamera = async () => {
    setCameraError('');
    setPhoto(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      setCameraOn(true);
      setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = stream; }, 50);
    } catch {
      setCameraError(NURSE_MESSAGES.CAMERA_ERROR);
      setCameraOn(false);
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    setPhoto(canvas.toDataURL('image/jpeg', 0.85));
    setPhotoError('');
    stopCamera();
  };

  const retakePhoto = () => { setPhoto(null); startCamera(); };
  const openStart = (patient) => {
    setStartPatient(patient);
    setPhoto(null);
    setPhotoError('');
    setCameraError('');
  };
  const closeStart = () => { stopCamera(); setStartPatient(null); setPhoto(null); };

  const submitAndStart = async () => {
    if (!photo) { setPhotoError(NURSE_MESSAGES.START_SELFIE_REQUIRED); return; }
    try {
      await startVisit(startPatient.bookingId, photo);
      closeStart();
      await refreshPatients();
    } catch (error) {
      setPhotoError(error.message || 'Could not start the visit.');
    }
  };

  const openStop = (patient) => {
    setStopPatient(patient);
    setPhoto(null);
    setNotes('');
    setPhotoError('');
    setCameraError('');
  };
  const closeStop = () => {
    stopCamera();
    setStopPatient(null);
    setPhoto(null);
    setPhotoError('');
    setNotes('');
  };

  const confirmStop = async () => {
    if (!photo) { setPhotoError(NURSE_MESSAGES.STOP_SELFIE_REQUIRED); return; }
    if (!notes.trim()) { setPhotoError('Enter visit notes before ending the visit.'); return; }
    try {
      await endVisit(stopPatient.bookingId, { photo, notes });
      closeStop();
      await refreshPatients();
    } catch (error) {
      setPhotoError(error.message || 'Could not end the visit.');
    }
  };

  const openDetails = async (patient) => {
    setDetailPatient(patient);
    try {
      const detail = await getAssignedPatientDetail(patient.bookingId);
      setDetailPatient({ ...detail.patient, visits: detail.visits });
    } catch (error) {
      setLoadError(error.message || 'Could not load patient details.');
    }
  };

  const openAssignmentDetails = (assignment) => {
    setDetailPatient({
      ...assignment.booking,
      assignmentId: assignment.id,
      assignmentStatus: assignment.status,
      visits: [],
    });
  };

  const respondToAssignmentRequest = async (assignmentId, decision) => {
    setRespondingId(assignmentId);
    setAssignmentError('');
    try {
      await respondToAssignment(assignmentId, decision);
      setDetailPatient((current) => (
        current?.assignmentId === assignmentId ? null : current
      ));
      await refreshPatients();
    } catch (error) {
      setAssignmentError(error.message || 'Could not update this assignment.');
    } finally {
      setRespondingId('');
    }
  };

  const filtered = patients.filter((patient) => {
    const query = search.toLowerCase();
    const matchesQuery = !query
      || patient.name.toLowerCase().includes(query)
      || patient.id.toLowerCase().includes(query)
      || patient.phone.toLowerCase().includes(query)
      || patient.service.toLowerCase().includes(query);
    const matchesStatus = visitStatus === 'All Statuses'
      || patient.visitStatus === visitStatus;
    return matchesQuery && matchesStatus;
  });

  return {
    cameraError,
    cameraOn,
    assignmentError,
    assignmentRequests,
    canvasRef,
    capturePhoto,
    closeStart,
    closeStop,
    confirmStop,
    detailPatient,
    filtered,
    loading,
    loadError,
    notes,
    openDetails,
    openAssignmentDetails,
    openStart,
    openStop,
    photo,
    photoError,
    retakePhoto,
    running,
    respondingId,
    respondToAssignmentRequest,
    search,
    setDetailPatient,
    setNotes,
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
