import React from 'react';
import './AppointmentFormHeader.css';

/** Title row of the booking form card. */
export function AppointmentFormHeader() {
  return (
    <div className="appointment-form-header">
      <div>
        <h2 className="form-title">Patient Care Intake Form</h2>
        <p className="form-subtitle">Request professional nursing care for yourself or your loved ones. Submit your appointment request, and our team will contact you after reviewing your requirements.</p>
      </div>
    </div>
  );
}

export default AppointmentFormHeader;
