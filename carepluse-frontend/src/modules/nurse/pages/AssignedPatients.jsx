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
    assignmentError,
    assignmentRequests,
    canvasRef,
    capturePhoto,
    closeStart,
    closeStop,
    confirmStop,
    detailPatient,
    filtered,
    loadError,
    loading,
    notes,
    openStart,
    openStop,
    openDetails,
    openAssignmentDetails,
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
  } = useAssignedPatients();

  return (
    <div className="assigned-page">
      <AssignedPatientsHeader />

      <AssignedPatientsToolbar search={search} setSearch={setSearch} setVisitStatus={setVisitStatus} visitStatus={visitStatus} />

      {loadError && <p role="alert" className="np-error">{loadError}</p>}
      {assignmentRequests.length > 0 && (
        <section className="ap-assignment-requests" aria-labelledby="ap-assignment-requests-title">
          <div className="ap-request-heading">
            <div>
              <h3 id="ap-assignment-requests-title">New patient assignments</h3>
              <p>Review the patient details and accept or reject this assignment.</p>
            </div>
            <span>{assignmentRequests.length} awaiting response</span>
          </div>
          {assignmentError && <p role="alert" className="np-error">{assignmentError}</p>}
          {assignmentRequests.map((assignment) => (
            <article className="ap-request-card" key={assignment.id}>
              <div>
                <span className="patient-id">{assignment.booking.id}</span>
                <h4>{assignment.booking.name}</h4>
                <p>{assignment.booking.service} · {assignment.booking.date}</p>
                <p>{assignment.booking.address}</p>
              </div>
              <div className="ap-request-actions">
                <button type="button" className="ap-request-view"
                  onClick={() => openAssignmentDetails(assignment)}>
                  View Details
                </button>
                <button type="button" className="ap-request-reject"
                  disabled={respondingId === assignment.id}
                  onClick={() => respondToAssignmentRequest(assignment.id, 'rejected')}>
                  {respondingId === assignment.id ? 'Please wait…' : 'Reject Patient'}
                </button>
                <button type="button" className="ap-request-accept"
                  disabled={respondingId === assignment.id}
                  onClick={() => respondToAssignmentRequest(assignment.id, 'accepted')}>
                  {respondingId === assignment.id ? 'Please wait…' : 'Accept Patient'}
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
      {loading ? <p aria-live="polite">Loading assigned patients…</p> : filtered.length ? filtered.map((p) => (
        <AssignedPatientCard key={p.bookingId} openStart={openStart} openStop={openStop} openDetails={openDetails} p={p} run={running[p.id]} />
      )) : !loadError && <p>No assigned patients found.</p>}

      {/* ===== VIEW DETAILS POPUP - NO START BUTTON, ONLY CLOSE ===== */}
      {detailPatient && (
        <PatientDetailsPopup
          detailPatient={detailPatient}
          setDetailPatient={setDetailPatient}
          assignmentError={assignmentError}
          responding={Boolean(respondingId)}
          onAssignmentDecision={respondToAssignmentRequest}
        />
      )}

      {/* ===== START POPUP - SELFIE ONLY, NO UPLOAD, NO CANCEL CAMERA, RETAKE KEPT ===== */}
      {startPatient && (
        <StartVisitPopup cameraError={cameraError} cameraOn={cameraOn} canvasRef={canvasRef} capturePhoto={capturePhoto} closeStart={closeStart} photo={photo} photoError={photoError} retakePhoto={retakePhoto} startCamera={startCamera} startPatient={startPatient} submitAndStart={submitAndStart} videoRef={videoRef} />
      )}

      {/* ===== STOP POPUP ===== */}
      {stopPatient && running[stopPatient.id] && (
        <StopVisitPopup cameraError={cameraError} cameraOn={cameraOn} canvasRef={canvasRef} capturePhoto={capturePhoto} closeStop={closeStop} confirmStop={confirmStop} notes={notes} setNotes={setNotes} photo={photo} photoError={photoError} retakePhoto={retakePhoto} running={running} startCamera={startCamera} stopPatient={stopPatient} videoRef={videoRef} />
      )}
    </div>
  );
}
