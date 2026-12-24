import React from 'react';
import AssignedPatientsHeader from '../components/AssignedPatientsHeader/AssignedPatientsHeader';
import AssignedPatientsToolbar from '../components/AssignedPatientsToolbar/AssignedPatientsToolbar';
import AssignedPatientCard from '../components/AssignedPatientCard/AssignedPatientCard';
import PatientDetailsPopup from '../components/PatientDetailsPopup/PatientDetailsPopup';
import StartVisitPopup from '../components/StartVisitPopup/StartVisitPopup';
import StopVisitPopup from '../components/StopVisitPopup/StopVisitPopup';
import './AssignedPatients.css';
import { useAssignedPatients } from '../data/useAssignedPatients';

export default function AssignedPatients() {
  const {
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
  } = useAssignedPatients();

  return (
    <div className="assigned-page">
      <AssignedPatientsHeader />

      <AssignedPatientsToolbar search={search} setSearch={setSearch} setVisitStatus={setVisitStatus} visitStatus={visitStatus} />

      {filtered.map((p) => (
        <AssignedPatientCard key={p.id} openStart={openStart} openStop={openStop} p={p} run={running[p.id]} setDetailPatient={setDetailPatient} />
      ))}

      {/* ===== VIEW DETAILS POPUP - NO START BUTTON, ONLY CLOSE ===== */}
      {detailPatient && (
        <PatientDetailsPopup detailPatient={detailPatient} setDetailPatient={setDetailPatient} />
      )}

      {/* ===== START POPUP - SELFIE ONLY, NO UPLOAD, NO CANCEL CAMERA, RETAKE KEPT ===== */}
      {startPatient && (
        <StartVisitPopup cameraError={cameraError} cameraOn={cameraOn} canvasRef={canvasRef} capturePhoto={capturePhoto} closeStart={closeStart} photo={photo} photoError={photoError} retakePhoto={retakePhoto} startCamera={startCamera} startPatient={startPatient} submitAndStart={submitAndStart} videoRef={videoRef} />
      )}

      {/* ===== STOP POPUP ===== */}
      {stopPatient && running[stopPatient.id] && (
        <StopVisitPopup cameraError={cameraError} cameraOn={cameraOn} canvasRef={canvasRef} capturePhoto={capturePhoto} closeStop={closeStop} confirmStop={confirmStop} photo={photo} photoError={photoError} retakePhoto={retakePhoto} running={running} startCamera={startCamera} stopPatient={stopPatient} videoRef={videoRef} />
      )}
    </div>
  );
}
