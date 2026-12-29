import React from 'react';
import { ShieldCheck } from 'lucide-react';
import './AppointmentReassurance.css';

/** 3. What happens next — the workflow steps. */
export function AppointmentReassurance() {
  return (
    <section className="appointment-reassurance-section section-padding">
      <div className="container">
        <div className="text-center reassurance-header">
          <span className="section-badge"><ShieldCheck size={14} />CareVi Standard of Care</span>
          <h2 className="section-title">How Your Appointment Workflow Operates</h2>
          <p className="section-subtitle">We follow a rigorous clinical protocol to ensure every patient receives safe, doctor-aligned nursing care.</p>
        </div>
        <div className="workflow-steps-grid">
          <div className="step-card"><div className="step-number">01</div><h3>1. Intake & Requirements</h3><p>You submit your appointment request with medical details, diagnosis, and preferred shift duration.</p></div>
          <div className="step-card"><div className="step-number">02</div><h3>2. Clinical Review & Approval</h3><p>Our supervisory medical team reviews the requirements, confirms nurse availability, and approves the request.</p></div>
          <div className="step-card"><div className="step-number">03</div><h3>3. Payment & Verification</h3><p>You receive a transparent itemized payment request in your User Portal. Confirm payment securely online.</p></div>
          <div className="step-card"><div className="step-number">04</div><h3>4. Nurse Deployment</h3><p>A certified RN or GNM nurse is assigned with treatment orders and dispatched to your residence.</p></div>
        </div>
      </div>
    </section>
  );
}

export default AppointmentReassurance;
