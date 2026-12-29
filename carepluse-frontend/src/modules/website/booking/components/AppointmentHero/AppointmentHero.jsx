import React from 'react';
import { CalendarCheck, ShieldCheck, Clock, CheckCircle2 } from 'lucide-react';
import './AppointmentHero.css';

/** 1. Booking hero — title and reassurance pills. */
export function AppointmentHero() {
  return (
    <section className="appointment-hero-section">
      <div className="container text-center">
        <span className="section-badge"><CalendarCheck size={14} /> CareVi Clinical Intake</span>
        <h1 className="appointment-hero-title">Book a Nursing Care Appointment</h1>
        <p className="appointment-hero-sub">Request professional nursing care for yourself or your loved ones. Submit your appointment request, and our team will contact you after reviewing your requirements.</p>
        <div className="hero-reassurance-pills">
          <div className="reassurance-pill"><ShieldCheck size={16} /><span>Verified RN & GNM Nurses</span></div>
          <div className="reassurance-pill"><Clock size={16} /><span>Review Within 30 Minutes</span></div>
          <div className="reassurance-pill"><CheckCircle2 size={16} /><span>Transparent Advance Quotations</span></div>
        </div>
      </div>
    </section>
  );
}

export default AppointmentHero;
