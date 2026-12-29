import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../../components/Button/Button';
import {
  ArrowLeft,
  AlertCircle
} from 'lucide-react';
import NurseReplacementHeader from '../components/NurseReplacementHeader/NurseReplacementHeader';
import NurseReplacementForm from '../components/NurseReplacementForm/NurseReplacementForm';
import NurseReplacementHistory from '../components/NurseReplacementHistory/NurseReplacementHistory';
import './NurseReplacement.css';
import { ROUTES } from '../../../../app/config/routes';
import { useNurseReplacement } from '../data/useNurseReplacement';

export function NurseReplacement() {
  const {
    activeBooking,
    activeBookings,
    confirmDeleteId,
    deletingId,
    details,
    error,
    handleDelete,
    handleSubmit,
    lastSubmittedId,
    loading,
    myRequests,
    navigate,
    reason,
    setConfirmDeleteId,
    setDetails,
    setError,
    setActiveBooking,
    setReason,
    submitting,
  } = useNurseReplacement();

  return (
    <div className="nr-page">
      <div className="nr-container">
        <Link to={ROUTES.PROFILE} className="nr-back">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Profile</span>
        </Link>

        <NurseReplacementHeader />

        {/* ===== Simple one-page form ===== */}
        <section className="nr-card" aria-label="Nurse replacement request">
          {loading ? (
            <div className="nr-skeleton" aria-busy="true" aria-live="polite">
              <span className="nr-skel nr-skel--avatar" />
              <span className="nr-skel nr-skel--line" />
              <span className="nr-skel nr-skel--line nr-skel--short" />
              <span className="visually-hidden">Loading your active booking…</span>
            </div>
          ) : !activeBooking ? (
            <div className="nr-empty">
              <span className="nr-empty-icon"><AlertCircle size={28} aria-hidden="true" /></span>
              <h2>No active booking yet</h2>
              <p>You need an active nursing booking before you can request a nurse replacement.</p>
              <Button variant="outline" size="sm" onClick={() => navigate(ROUTES.SERVICES)}>View Nursing Services</Button>
            </div>
          ) : (
            <NurseReplacementForm activeBooking={activeBooking} activeBookings={activeBookings} setActiveBooking={setActiveBooking} details={details} error={error} handleSubmit={handleSubmit} lastSubmittedId={lastSubmittedId} reason={reason} setDetails={setDetails} setError={setError} setReason={setReason} submitting={submitting} />
          )}
        </section>

        {/* ===== My requests ===== */}
        <NurseReplacementHistory confirmDeleteId={confirmDeleteId} deletingId={deletingId} handleDelete={handleDelete} myRequests={myRequests} setConfirmDeleteId={setConfirmDeleteId} />
      </div>
    </div>
  );
}

export default NurseReplacement;
