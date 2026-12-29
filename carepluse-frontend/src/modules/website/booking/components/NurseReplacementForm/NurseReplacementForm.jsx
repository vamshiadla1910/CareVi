import React from 'react';
import { CheckCircle2, Stethoscope, Hash, CalendarClock, AlertCircle, Send } from 'lucide-react';
import { REPLACEMENT_REASONS as REASONS, MAX_DETAILS, MIN_DETAILS } from '../../data/bookingData';
import Button from '../../../../../components/Button/Button';
import './NurseReplacementForm.css';

/** Request a different nurse: reason and details. */
export function NurseReplacementForm({ activeBooking, activeBookings, setActiveBooking, details, error, handleSubmit, lastSubmittedId, reason, setDetails, setError, setReason, submitting }) {
  return (
    <form onSubmit={handleSubmit} className="nr-form" noValidate>
      {lastSubmittedId && (
        <div className="nr-success" role="status">
          <CheckCircle2 size={22} aria-hidden="true" />
          <span>
            <strong>{lastSubmittedId} submitted.</strong> We'll call you within 24 hours — your current nurse continues care meanwhile.
          </span>
        </div>
      )}
    
      {/* Current nurse */}
      {activeBookings.length > 1 && (
        <label className="nr-field">
          Booking to update
          <select value={activeBooking.bookingId} onChange={(event) => setActiveBooking(activeBookings.find((booking) => booking.bookingId === event.target.value))}>
            {activeBookings.map((booking) => <option key={booking.bookingId} value={booking.bookingId}>{booking.id} — {booking.patientName}</option>)}
          </select>
        </label>
      )}
      <div className="nr-nurse">
        {activeBooking.nursePhoto && <img src={activeBooking.nursePhoto} alt={activeBooking.nurseName} className="nr-nurse-photo" />}
        <div className="nr-nurse-info">
          <span className="nr-nurse-tag"><span className="nr-dot" aria-hidden="true" /> Currently assigned nurse</span>
          <h3>{activeBooking.nurseName}</h3>
          <div className="nr-nurse-meta">
            <span><Stethoscope size={15} aria-hidden="true" /> {activeBooking.serviceChosen}</span>
            <span><Hash size={15} aria-hidden="true" /> {activeBooking.id}</span>
            <span><CalendarClock size={15} aria-hidden="true" /> {activeBooking.treatmentTime}</span>
          </div>
        </div>
      </div>
    
      {/* Reason (optional) */}
      <fieldset className="nr-field">
        <legend>Main reason <span className="nr-optional">(optional)</span></legend>
        <div className="nr-pills">
          {REASONS.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={reason === r}
              className={`nr-pill${reason === r ? ' is-active' : ''}`}
              onClick={() => setReason((cur) => (cur === r ? '' : r))}
            >
              {reason === r && <CheckCircle2 size={14} aria-hidden="true" />}
              {r}
            </button>
          ))}
        </div>
      </fieldset>
    
      {/* Details (required) */}
      <div className="nr-field">
        <label htmlFor="reasonText">Why do you need to change? <span className="nr-req">*</span></label>
        <textarea
          id="reasonText"
          rows="4"
          maxLength={MAX_DETAILS}
          placeholder="e.g. We now need overnight cover, and a nurse who speaks Telugu would help my mother feel more comfortable."
          value={details}
          onChange={(e) => { setDetails(e.target.value); if (error) setError(''); }}
          aria-invalid={!!error}
          aria-describedby="reasonHelp"
          className={`nr-input nr-textarea${error ? ' nr-input--error' : ''}`}
        />
        <div className="nr-field-foot" id="reasonHelp">
          {error ? (
            <span className="nr-error-text" role="alert"><AlertCircle size={14} aria-hidden="true" /> {error}</span>
          ) : (
            <span className="nr-hint">Minimum {MIN_DETAILS} characters.</span>
          )}
          <span className={`nr-counter${details.trim().length >= MIN_DETAILS ? ' is-ok' : ''}`}>{details.length}/{MAX_DETAILS}</span>
        </div>
      </div>
    
      <div className="nr-submit-row">
        <Button type="submit" variant="primary" size="lg" loading={submitting} icon={Send} iconPosition="right" className="nr-btn-grad">
          Submit Request
        </Button>
      </div>
    </form>
  );
}

export default NurseReplacementForm;
