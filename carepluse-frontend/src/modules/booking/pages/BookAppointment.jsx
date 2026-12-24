import React from 'react';
import {
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import AppointmentHero from '../components/AppointmentHero/AppointmentHero';
import AppointmentFormHeader from '../components/AppointmentFormHeader/AppointmentFormHeader';
import AppointmentForm from '../components/AppointmentForm/AppointmentForm';
import AppointmentReassurance from '../components/AppointmentReassurance/AppointmentReassurance';
import './BookAppointment.css';
import IntakeCard from '../components/IntakeCard/IntakeCard';
import WaitingForApproval from '../components/WaitingForApproval/WaitingForApproval';
import { useBookAppointment } from '../data/useBookAppointment';

export function BookAppointment() {
  const {
    errors,
    formData,
    handleChange,
    handleLocationChange,
    handleNoEmojiPaste,
    handleServiceSelect,
    handleSubmit,
    isAuthenticated,
    loading,
    navigate,
    restoredDraft,
    setSubmissionSuccess,
    setSubmittedData,
    submissionSuccess,
    submitError,
    submittedData,
  } = useBookAppointment();

  return (
    <div className="book-appointment-page">
      <AppointmentHero />

      <section className="appointment-form-section section-padding">
        <div className="container appointment-container-narrow">
          {submissionSuccess ? (
            <IntakeCard>
              <WaitingForApproval
                patient={submissionSuccess}
                submitted={submittedData}
                onViewHistory={() => navigate('/booking-history')}
                onReset={() => { setSubmissionSuccess(null); setSubmittedData(null); }}
              />
            </IntakeCard>
          ) : (
            <IntakeCard>
              <AppointmentFormHeader />
              {restoredDraft && isAuthenticated && (
                <div className="appointment-draft-banner" role="status"><CheckCircle2 size={20} aria-hidden="true" /><span>Welcome! Your details are filled in. Check them and click <b>Submit Appointment Request</b>.</span></div>
              )}
              {submitError && (
                <div className="appointment-error-banner" role="alert"><AlertCircle size={20} /><span>{submitError}</span></div>
              )}
              <AppointmentForm errors={errors} formData={formData} handleChange={handleChange} handleLocationChange={handleLocationChange} handleNoEmojiPaste={handleNoEmojiPaste} handleServiceSelect={handleServiceSelect} handleSubmit={handleSubmit} loading={loading} />
            </IntakeCard>
          )}
        </div>
      </section>

      <AppointmentReassurance />
    </div>
  );
}

export default BookAppointment;
