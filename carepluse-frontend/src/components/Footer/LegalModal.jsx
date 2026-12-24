import React, { useEffect, useState } from "react";
import "./LegalModal.css";
import { ROUTES } from '../../app/config/routes';
import { SYMBOLS } from '../../app/config/symbols';

const CONTENT = {
  terms: {
    eyebrow: "CAREPULSE • HYDERABAD",
    title: "Terms & Conditions",
    sub: "Draft v1.0 • For Hyderabad Home Nursing Services Platform • Please read carefully before booking.",
    leftTitle: <>Care With<br />Compassion,<br />Backed By<br />Compliance.</>,
    leftText: "Verified nurses • Doctor-coordinated care • 24/7 clinical support",
    badge: `${SYMBOLS.CHECK} Trusted Care`,
    image: "/assets/images/about-clinical.jpg",
    sections: [
      { h: "1. Introduction, Acceptance & Definitions", p: "By creating an account, submitting a request or applying for work on this platform, you agree to these Terms. If you do not agree, please do not use the platform. CarePulse, Hyderabad, Telangana, India (\"we\", \"us\") operates this platform. Definitions: Platform, Company, Patient, Requester, Nurse / Provider, Admin, Service, Request, Application, Booking, Advance Amount, Verified Nurse. Version: Draft v1.0. We will inform users about material changes." },
      { h: "2. Our Role: A Platform, Not An Emergency Or Medical Provider", p: "The platform connects patients with nurses and allied professionals who have been through our verification process. Each professional is responsible for the care they provide. The platform is NOT an emergency service. In an emergency, call 112 / local emergency services or go to the nearest hospital immediately. Nothing on this platform is medical advice. Care is delivered only in line with the patient's doctor's instructions and the nurse's verified scope." },
      { h: "3. Eligibility & Accounts", p: "You confirm that you are at least 18 years old and that the information you give us is true, complete and kept up to date. If you make a request for someone else, you confirm you are authorised to do so and to share their information with us. Registration is with a verified mobile number (OTP). One account per person. Keep your login details confidential and tell us about any unauthorised use. We may refuse, suspend or close accounts that break these Terms." },
      { h: "4. Patient Responsibilities", p: "Give accurate condition, mobility, allergy, medication and doctor's-instruction details. Upload only documents you are entitled to share. Provide a safe, accessible service address, an adult present where needed, and keep pets secured. Arrange consumables and equipment the nurse cannot supply. Do not ask a nurse to do anything outside the booked service, outside their qualification, or against medical orders. Treat nurses with respect. Do not contact the nurse to bypass the platform. Tell us promptly of any change in the patient's condition; in a deteriorating condition, call emergency services first." },
      { h: "5. Nurse & Professional Responsibilities", p: "You may apply only for requests that fall within the services and areas approved on your profile. You must not perform any procedure for which you are not qualified, registered or authorised, or which is not supported by appropriate medical instructions. Keep registrations and certificates valid. Tell us immediately about expiry, suspension, complaints or legal proceedings. Follow professional standards, infection-control practice and incident-reporting rules. Keep patient information confidential. No requests for extra payment, gifts or off-platform dealings." },
      { h: "6. What Verification Does & Does Not Mean", p: "\"Verified\" means we have reviewed the nurse's submitted documents and, where feasible, confirmed them with the issuing body. It is a point-in-time check based on documents and available sources. It is not a guarantee of any particular clinical outcome. Nurses are re-checked on expiry or on complaint. Status can change at any time." },
      { h: "7. How Requests, Applications & Bookings Work", p: "Submitting a request does not guarantee that a nurse will be available. A booking is confirmed only when we send you a booking ID confirming that a nurse has been assigned and your advance payment has been received. We may review, ask for more information, decline or modify a request for clinical or safety reasons. Admin selects and assigns the nurse. We may replace an assigned nurse for illness, emergency or safety, and will tell the patient." },
      { h: "8. Fees, Payments & Taxes", p: "The total price, advance amount and applicable taxes (GST where applicable) are shown before you pay. Payments are processed by an authorised gateway. We do not store your card or bank / UPI details. Booking is not confirmed until payment is verified. Price changes for extra hours, travel, or changes to the booked service will be taken only with consent. Receipts and invoices will be issued." },
      { h: "9. Cancellations, Rescheduling & Refunds", p: "Cancellations, rescheduling and refunds are governed by our Refund and Cancellation Policy, which forms part of these Terms." },
      { h: "10. Clinical Scope, Safety & Right To Refuse", p: "Services are provided only as listed and only where clinically appropriate. Some services need a valid prescription or medical order. A nurse may refuse or stop a service where it is unsafe, outside their qualifications, or not supported by appropriate medical instructions. Such a decision is made in the interest of patient safety." },
      { h: "11. No Dealing Outside The Platform", p: "Please do not arrange or pay for services outside the platform with a person you met through it. Doing so removes the protections we offer and may lead to suspension. For 12 months after first introduction, users must not arrange paid services directly with each other to avoid the platform." },
      { h: "12. Ratings, Feedback & Complaints", p: "Feedback is linked to completed bookings and must be honest and lawful. We may moderate or remove abusive or false reviews. You can raise a complaint or incident report, and we will investigate and share the outcome." },
      { h: "13. Prohibited Conduct, Suspension & Termination", p: "No false information, impersonation, fraud, harassment, discrimination, unlawful use, scraping, or attempts to access other users' data. We may suspend or terminate immediately for serious breach or safety risk. Payment obligations, confidentiality and liability clauses survive termination." },
      { h: "14. Intellectual Property & Licence", p: "Platform content, brand and software belong to the company. You get a limited, non-transferable licence to use the platform. You keep ownership of your uploaded content but give us a licence to use it to run the service." },
      { h: "15. Privacy & Communications", p: "Your personal information is handled as described in our Privacy Policy. By using the platform you agree to receive messages about your requests and bookings. Promotional messages only with separate opt-in." },
      { h: "16. Disclaimers & Liability", p: "Services are provided by independent professionals. We do not control the clinical decisions they make. The platform is provided \"as available\" with no guarantee of uninterrupted service. Liability is limited as permitted by law. This section needs final lawyer review before publishing." },
      { h: "17. Force Majeure", p: "Events outside reasonable control include natural disasters, strikes, curfews, epidemics, government orders, and network or power failures. Bookings and refunds in such cases will be handled as per the Refund Policy." },
      { h: "18. Grievance Redressal", p: "Grievance Officer: [Name], [Email], [Phone], Mon–Sat, 10:00–18:00. We will acknowledge your complaint within 48 hours and aim to resolve it within the timeline required by law. Contact: care@carepulse.in, +91 (022) 2854-9900." },
      { h: "19. Governing Law & Disputes", p: "These Terms are governed by the laws of India. Subject to any arbitration clause, the courts at Hyderabad, Telangana have jurisdiction over any dispute. We may amend the Terms with notice. Continued use means acceptance." },
    ],
    note: "Note: Working draft from your PDF, prepared for lawyer review. It is not legal advice. Fill [bracket] details — company legal name, registered address, CIN / GSTIN, Grievance Officer — before publishing.",
    agreeText: "I have read and agree to the Terms & Conditions",
    button: `Accept & Continue ${SYMBOLS.ARROW_RIGHT}`,
  },
  privacy: {
    eyebrow: "CAREPULSE • HYDERABAD",
    title: "Patient Privacy Policy",
    sub: "Draft v1.0 • How we collect, use, store and protect your health data • DPDP Act 2023",
    leftTitle: <>Your Data.<br />Your Privacy.<br />Our<br />Responsibility.</>,
    leftText: "Consent-first • Minimum data • Secure storage • No selling of data",
    badge: `${SYMBOLS.LOCK} 100% Private`,
    image: "/assets/images/about-mission.jpg",
    sections: [
      { h: "1. What We Collect", p: "Name, age, gender, phone, address, location, patient condition, mobility, allergies, medication, doctor's instructions, prescriptions, ID documents, and booking / payment details. We collect only what is needed to arrange safe nursing care." },
      { h: "2. Why We Collect It", p: "To verify identity, match the right nurse, share only the care details a nurse needs, send booking updates, process payment, and meet legal / safety duties. Health data is used only for care delivery, never for unrelated marketing." },
      { h: "3. Consent — Separate & Unticked", p: "Consent for health data, documents, WhatsApp / SMS and marketing are separate and unticked by default. You can withdraw consent at any time. Service messages cannot be fully switched off while a booking is active, because they are needed for safety." },
      { h: "4. Who Sees Your Data", p: "Patient-identifying information is NOT shown to nurses before selection. After assignment, only the assigned nurse, the clinical supervisor and admin see the care details they need. We do not sell personal or health data." },
      { h: "5. How We Protect It", p: "Role-based access, OTP login, encrypted storage, limited admin access, and audit logs. Staff and nurses are bound by confidentiality. Documents are stored only for the retention period approved by the company." },
      { h: "6. Cookies & Analytics", p: "Essential cookies run the site. Analytics / marketing cookies run only after your consent. You can change cookie settings in your browser or on the site. No non-essential cookies are set before consent." },
      { h: "7. Your Rights", p: "You can ask to access, correct, or erase your data, and to withdraw consent. Write to care@carepulse.in. We will reply within the timeline required by law. If you are not satisfied, you may complain to the Data Protection Board of India." },
      { h: "8. Data Breaches", p: "We commit to report personal data breaches to the Data Protection Board and to affected persons as the law requires. Our internal incident process and contact route are documented and tested." },
      { h: "9. Retention & Deletion", p: "Data is kept only as long as needed for care, billing, legal and safety records, then deleted or anonymised. Deletion jobs and retention periods are approved before publishing." },
      { h: "10. Updates To This Policy", p: "Effective date and version will be shown here. Material changes will be informed by email, SMS or banner. Old versions will be archived." },
    ],
    note: "Note: Working draft from your Privacy Policy PDF, prepared for lawyer review against DPDP Act 2023 and Rules 2025. It is not legal advice.",
    agreeText: "I have read and understood the Privacy Policy",
    button: `Got It ${SYMBOLS.ARROW_RIGHT}`,
  },
  governance: {
    eyebrow: "CAREPULSE • CLINICAL QUALITY",
    title: "Clinical Governance",
    sub: "How we keep every home visit safe, supervised and accountable.",
    leftTitle: <>Safe Care.<br />Supervised<br />Nurses.<br />Every Visit.</>,
    leftText: "Verified nurses • Clinical supervisor • Incident reporting • Audits",
    badge: `${SYMBOLS.SHIELD} NABH & ISO Standards`,
    image: "/assets/images/about-clinical.jpg",
    sections: [
      { h: "1. Nurse Verification", p: "Every nurse passes identity, address, qualification, council registration and experience checks before activation. Documents are re-checked on expiry or on complaint. \"Verified\" is a point-in-time check, not a guarantee of outcome." },
      { h: "2. Scope Of Practice", p: "Nurses work only within their verified scope and only on valid doctor's instructions. No procedure outside qualification, registration or medical orders is permitted. If a service is outside scope, it is declined or escalated." },
      { h: "3. Clinical Supervision", p: "A clinical supervisor reviews new requests, care plans and high-risk cases, assigns the right nurse, and is available 24/7 for escalation. Supervisors can change the nurse or pause a service for safety." },
      { h: "4. Care Plans & Documentation", p: "Every booking has a written care plan — condition, medication, wound / vitals, mobility, allergies and doctor's orders. Nurses record visit start / stop, vitals, procedures done, and any change in condition in the system." },
      { h: "5. Infection Control & Safety", p: "Nurses follow hand hygiene, PPE, sterile dressing and waste-disposal practice. Home safety is checked before care starts. If the environment is unsafe, the nurse may stop the service and escalate." },
      { h: "6. Incident Reporting", p: "Falls, medication errors, deterioration, unsafe conditions or complaints are reported the same day, investigated by the supervisor, and closed with corrective action. Serious incidents are reported to authorities where required." },
      { h: "7. Emergency Escalation", p: "CarePulse is NOT an emergency service. In an emergency, the nurse / family must call 112 or go to the nearest hospital first, then inform us. The nurse will advise calling emergency services or the patient's doctor." },
      { h: "8. Quality Audits & Feedback", p: "We audit visits, documents, ratings and complaints every month. Patient feedback after completed bookings is reviewed and drives training, re-verification or removal where needed." },
      { h: "9. Training & Competency", p: "Nurses complete induction, infection-control, elderly / ICU / palliative care training as per their role, plus refresher training on incidents and audit findings. Expired certificates block new assignments." },
      { h: "10. Patient Rights", p: "Patients have the right to safe, respectful, confidential care, to know the nurse's name and ID, to ask questions, to refuse a service, and to complain without fear of reduced care." },
    ],
    note: "Note: This page summarises CarePulse clinical governance for patients and families. Full SOPs, audit checklists and training records are maintained internally by the clinical team.",
    agreeText: "I have read the Clinical Governance standards",
    button: `Got It ${SYMBOLS.ARROW_RIGHT}`,
  },
};

export default function LegalModal({ type, onClose }) {
  const [agreed, setAgreed] = useState(false);
  const data = type ? CONTENT[type] : null;

  useEffect(() => {
    if (!type) return;
    setAgreed(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [type, onClose]);

  if (!type || !data) return null;

  return (
    <div className="legal-overlay" onClick={onClose}>
      <div className="legal-modal" onClick={(e) => e.stopPropagation()}>
        <button className="legal-close" onClick={onClose} aria-label="Close">{SYMBOLS.CLOSE}</button>

        {/* LEFT - IMAGE */}
        <div className="legal-left">
          <img src={data.image} alt={data.title} />
          <div className="legal-left-card">
            <span className="legal-badge">{data.badge}</span>
            <h3>{data.leftTitle}</h3>
            <p>{data.leftText}</p>
            <div className="legal-left-phone">
              <small>24/7 Helpline</small>
              <strong>+91 (022) 2854-9900</strong>
            </div>
          </div>
        </div>

        {/* RIGHT - MATTER */}
        <div className="legal-right">
          <div className="legal-head">
            <span className="legal-eyebrow">{data.eyebrow}</span>
            <h2>{data.title}</h2>
            <p className="legal-sub">{data.sub}</p>
          </div>

          {type === "terms" && (
            <>
              <div className="legal-alert"><strong>{SYMBOLS.WARNING} Not an emergency service.</strong><span> In an emergency, call <b>112</b> or go to the nearest hospital immediately.</span></div>
              <div className="legal-summary"><strong>In short:</strong> We connect you with verified nurses. We are not an emergency service. A booking is confirmed only after nurse assignment + payment verification.</div>
            </>
          )}
          {type === "governance" && (
            <div className="legal-alert"><strong>{SYMBOLS.WARNING} Not an emergency service.</strong><span> In an emergency, call <b>112</b> or go to the nearest hospital immediately.</span></div>
          )}

          <div className="legal-body">
            {data.sections.map((s) => (
              <div className="legal-sec" key={s.h}>
                <h4>{s.h}</h4>
                <p>{s.p}</p>
              </div>
            ))}
            <p className="legal-note">{data.note}</p>
          </div>

          <div className="legal-footer">
            <label className="legal-check">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              <span>{data.agreeText}</span>
            </label>
            <button
              className="legal-accept"
              onClick={() => {
                if (!agreed) { alert("Please tick the checkbox to continue."); return; }
                onClose();
                if (type === "terms") window.location.href = ROUTES.BOOK_APPOINTMENT;
              }}
            >
              {data.button}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}