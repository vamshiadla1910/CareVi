import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Phone, Mail, MapPin, ShieldCheck, Activity } from "lucide-react";
import "./Footer.css";
import { ROUTES } from '../../app/config/routes';
import { SYMBOLS } from '../../app/config/symbols';

/* ================= DATA ================= */
const CONTENT = {
  privacy: {
    title: "Patient Privacy Policy",
    sub: "Draft v1.0 • How we collect, use, store and protect your health data • DPDP Act 2023",
    badge: `${SYMBOLS.LOCK} 100% Private`,
    leftTitle: "Your Data. Your Privacy. Our Responsibility.",
    leftText: "Consent-first • Minimum data • Secure storage • No selling of data",
    image: "/assets/images/about-mission.jpg",
    agree: "I have read and understood the Privacy Policy",
    button: `Got It ${SYMBOLS.ARROW_RIGHT}`,
    sections: [
      ["1. What We Collect", "Name, age, gender, phone, address, location, patient condition, mobility, allergies, medication, doctor's instructions, prescriptions, ID documents, and booking / payment details. We collect only what is needed to arrange safe nursing care."],
      ["2. Why We Collect It", "To verify identity, match the right nurse, share only the care details a nurse needs, send booking updates, process payment, and meet legal / safety duties. Health data is used only for care delivery, never for unrelated marketing."],
      ["3. Consent — Separate & Unticked", "Consent for health data, documents, 【entity-WhatsApp¦canonical_name=WhatsApp】 / SMS and marketing are separate and unticked by default. You can withdraw consent at any time. Service messages cannot be fully switched off while a booking is active, because they are needed for safety."],
      ["4. Who Sees Your Data", "Patient-identifying information is NOT shown to nurses before selection. After assignment, only the assigned nurse, the clinical supervisor and admin see the care details they need. We do not sell personal or health data."],
      ["5. How We Protect It", "Role-based access, OTP login, encrypted storage, limited admin access, and audit logs. Staff and nurses are bound by confidentiality. Documents are stored only for the retention period approved by the company."],
      ["6. Cookies & Analytics", "Essential cookies run the site. Analytics / marketing cookies run only after your consent. You can change cookie settings in your browser or on the site. No non-essential cookies are set before consent."],
      ["7. Your Rights", "You can ask to access, correct, or erase your data, and to withdraw consent. Write to care@carepulse.in. We will reply within the timeline required by law. If you are not satisfied, you may complain to the Data Protection Board of India."],
      ["8. Data Breaches", "We commit to report personal data breaches to the Data Protection Board and to affected persons as the law requires."],
      ["9. Retention & Deletion", "Data is kept only as long as needed for care, billing, legal and safety records, then deleted or anonymised."],
      ["10. Updates To This Policy", "Effective date and version will be shown here. Material changes will be informed by email, SMS or banner. Old versions will be archived."],
    ],
    note: "Note: Working draft from your Privacy Policy PDF, prepared for lawyer review against DPDP Act 2023 and Rules 2025. It is not legal advice.",
  },
  governance: {
    title: "Clinical Governance",
    sub: "How we keep every home visit safe, supervised and accountable.",
    badge: `${SYMBOLS.SHIELD} NABH & ISO Standards`,
    leftTitle: "Safe Care. Supervised Nurses. Every Visit.",
    leftText: "Verified nurses • Clinical supervisor • Incident reporting • Audits",
    image: "/assets/images/about-clinical.jpg",
    agree: "I have read the Clinical Governance standards",
    button: `Got It ${SYMBOLS.ARROW_RIGHT}`,
    sections: [
      ["1. Nurse Verification", "Every nurse passes identity, address, qualification, council registration and experience checks before activation. Documents are re-checked on expiry or on complaint."],
      ["2. Scope Of Practice", "Nurses work only within their verified scope and only on valid doctor's instructions. No procedure outside qualification, registration or medical orders is permitted."],
      ["3. Clinical Supervision", "A clinical supervisor reviews new requests, care plans and high-risk cases, assigns the right nurse, and is available 24/7 for escalation."],
      ["4. Care Plans & Documentation", "Every booking has a written care plan — condition, medication, wound / vitals, mobility, allergies and doctor's orders. Nurses record visit start / stop, vitals, procedures done, and any change in condition."],
      ["5. Infection Control & Safety", "Nurses follow hand hygiene, PPE, sterile dressing and waste-disposal practice. Home safety is checked before care starts. If the environment is unsafe, the nurse may stop the service and escalate."],
      ["6. Incident Reporting", "Falls, medication errors, deterioration, unsafe conditions or complaints are reported the same day, investigated by the supervisor, and closed with corrective action."],
      ["7. Emergency Escalation", "CarePulse is NOT an emergency service. In an emergency, the nurse / family must call 112 or go to the nearest hospital first, then inform us."],
      ["8. Quality Audits & Feedback", "We audit visits, documents, ratings and complaints every month. Patient feedback after completed bookings is reviewed and drives training, re-verification or removal where needed."],
      ["9. Training & Competency", "Nurses complete induction, infection-control, elderly / ICU / palliative care training as per their role, plus refresher training on incidents and audit findings."],
      ["10. Patient Rights", "Patients have the right to safe, respectful, confidential care, to know the nurse's name and ID, to ask questions, to refuse a service, and to complain without fear of reduced care."],
    ],
    note: "Note: This page summarises CarePulse clinical governance for patients and families. Full SOPs and audit checklists are maintained internally.",
  },
  terms: {
    title: "Terms & Conditions",
    sub: "Draft v1.0 • For Hyderabad Home Nursing Services Platform • Please read carefully before booking.",
    badge: `${SYMBOLS.CHECK} Trusted Care`,
    leftTitle: "Care With Compassion, Backed By Compliance.",
    leftText: "Verified nurses • Doctor-coordinated care • 24/7 clinical support",
    image: "/assets/images/about-clinical.jpg",
    agree: "I have read and agree to the Terms & Conditions",
    button: `Accept & Continue ${SYMBOLS.ARROW_RIGHT}`,
    sections: [
      ["1. Introduction, Acceptance & Definitions", "By creating an account, submitting a request or applying for work on this platform, you agree to these Terms. If you do not agree, please do not use the platform. CarePulse, Hyderabad, Telangana, India (\"we\", \"us\") operates this platform. Definitions: Platform, Company, Patient, Requester, Nurse / Provider, Admin, Service, Request, Application, Booking, Advance Amount, Verified Nurse. Version: Draft v1.0."],
      ["2. Our Role: A Platform, Not An Emergency Or Medical Provider", "The platform connects patients with nurses and allied professionals who have been through our verification process. Each professional is responsible for the care they provide. The platform is NOT an emergency service. In an emergency, call 112 / local emergency services or go to the nearest hospital immediately. Nothing on this platform is medical advice. Care is delivered only in line with the patient's doctor's instructions and the nurse's verified scope."],
      ["3. Eligibility & Accounts", "You confirm that you are at least 18 years old and that the information you give us is true, complete and kept up to date. If you make a request for someone else, you confirm you are authorised to do so and to share their information with us. Registration is with a verified mobile number (OTP). One account per person. Keep your login details confidential. We may refuse, suspend or close accounts that break these Terms."],
      ["4. Patient Responsibilities", "Give accurate condition, mobility, allergy, medication and doctor's-instruction details. Upload only documents you are entitled to share. Provide a safe, accessible service address, an adult present where needed, and keep pets secured. Arrange consumables and equipment the nurse cannot supply. Do not ask a nurse to do anything outside the booked service, outside their qualification, or against medical orders. Treat nurses with respect. Do not contact the nurse to bypass the platform."],
      ["5. Nurse & Professional Responsibilities", "You may apply only for requests that fall within the services and areas approved on your profile. You must not perform any procedure for which you are not qualified, registered or authorised, or which is not supported by appropriate medical instructions. Keep registrations and certificates valid. Follow professional standards, infection-control practice and incident-reporting rules. Keep patient information confidential. No requests for extra payment, gifts or off-platform dealings."],
      ["6. What Verification Does & Does Not Mean", "\"Verified\" means we have reviewed the nurse's submitted documents and, where feasible, confirmed them with the issuing body. It is a point-in-time check. It is not a guarantee of any particular clinical outcome. Nurses are re-checked on expiry or on complaint."],
      ["7. How Requests, Applications & Bookings Work", "Submitting a request does not guarantee that a nurse will be available. A booking is confirmed only when we send you a booking ID confirming that a nurse has been assigned and your advance payment has been received. We may review, ask for more information, decline or modify a request for clinical or safety reasons. Admin selects and assigns the nurse."],
      ["8. Fees, Payments & Taxes", "The total price, advance amount and applicable taxes (GST where applicable) are shown before you pay. Payments are processed by an authorised gateway. We do not store your card or bank / UPI details. Booking is not confirmed until payment is verified."],
      ["9. Cancellations, Rescheduling & Refunds", "Cancellations, rescheduling and refunds are governed by our Refund and Cancellation Policy, which forms part of these Terms."],
      ["10. Clinical Scope, Safety & Right To Refuse", "Services are provided only as listed and only where clinically appropriate. Some services need a valid prescription or medical order. A nurse may refuse or stop a service where it is unsafe, outside their qualifications, or not supported by appropriate medical instructions."],
      ["11. No Dealing Outside The Platform", "Please do not arrange or pay for services outside the platform with a person you met through it. Doing so removes the protections we offer and may lead to suspension."],
      ["12. Ratings, Feedback & Complaints", "Feedback is linked to completed bookings and must be honest and lawful. We may moderate or remove abusive or false reviews. You can raise a complaint or incident report, and we will investigate and share the outcome."],
      ["13. Prohibited Conduct, Suspension & Termination", "No false information, impersonation, fraud, harassment, discrimination, unlawful use, scraping, or attempts to access other users' data. We may suspend or terminate immediately for serious breach or safety risk."],
      ["14. Intellectual Property & Licence", "Platform content, brand and software belong to the company. You get a limited, non-transferable licence to use the platform. You keep ownership of your uploaded content but give us a licence to use it to run the service."],
      ["15. Privacy & Communications", "Your personal information is handled as described in our Privacy Policy. By using the platform you agree to receive messages about your requests and bookings. Promotional messages only with separate opt-in."],
      ["16. Disclaimers & Liability", "Services are provided by independent professionals. We do not control the clinical decisions they make. The platform is provided \"as available\" with no guarantee of uninterrupted service. Liability is limited as permitted by law."],
      ["17. Force Majeure", "Events outside reasonable control include natural disasters, strikes, curfews, epidemics, government orders, and network or power failures. Bookings and refunds in such cases will be handled as per the Refund Policy."],
      ["18. Grievance Redressal", "Grievance Officer: [Name], [Email], [Phone], Mon–Sat, 10:00–18:00. We will acknowledge your complaint within 48 hours. Contact: care@carepulse.in, +91 (022) 2854-9900."],
      ["19. Governing Law & Disputes", "These Terms are governed by the laws of India. Subject to any arbitration clause, the courts at Hyderabad, Telangana have jurisdiction over any dispute. We may amend the Terms with notice. Continued use means acceptance."],
    ],
    note: "Note: Working draft from your PDF, prepared for lawyer review. It is not legal advice. Fill [bracket] details — company legal name, registered address, CIN / GSTIN, Grievance Officer — before publishing.",
  },
};

/* ================= POPUP — INSIDE SAME FILE ================= */
function LegalModal({ type, onClose }) {
  const [agreed, setAgreed] = useState(false);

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

  if (!type) return null;
  const d = CONTENT[type];

  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(10,30,60,.65)", zIndex: 99999, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ position: "relative", width: "min(1080px,100%)", height: "min(640px,92vh)", background: "#fff", borderRadius: 22, overflow: "hidden", display: "flex", boxShadow: "0 30px 80px rgba(0,0,0,.4)" }}
      >
        <button onClick={onClose} style={{ position: "absolute", top: 12, right: 12, zIndex: 10, width: 36, height: 36, border: 0, borderRadius: "50%", background: "#fff", color: "#123B5D", fontSize: 16, cursor: "pointer", boxShadow: "0 4px 14px rgba(0,0,0,.25)" }}>{SYMBOLS.CLOSE}</button>

        {/* LEFT IMAGE */}
        <div style={{ width: "38%", position: "relative", flexShrink: 0, overflow: "hidden", background: "#123B5D", display: "block" }}>
          <img src={d.image} alt={d.title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,.05) 0%, rgba(0,0,0,.30) 45%, rgba(8,30,52,.95) 80%)" }} />
          <div style={{ position: "absolute", left: 22, right: 22, bottom: 22, zIndex: 2, color: "#fff" }}>
            <span style={{ display: "inline-block", background: "#fff", color: "#008C83", fontWeight: 800, fontSize: 12, padding: "6px 12px", borderRadius: 20 }}>{d.badge}</span>
            <h3 style={{ fontFamily: "Inter,sans-serif", fontSize: 30, lineHeight: 1.15, margin: "14px 0 10px", color: "#fff", textShadow: "0 2px 12px rgba(0,0,0,.7)" }}>{d.leftTitle}</h3>
            <p style={{ fontSize: 13, lineHeight: 1.5, margin: 0, color: "#fff", textShadow: "0 1px 8px rgba(0,0,0,.6)" }}>{d.leftText}</p>
            <div style={{ marginTop: 16, background: "rgba(255,255,255,.18)", border: "1px solid rgba(255,255,255,.45)", borderRadius: 12, padding: "10px 12px" }}>
              <div style={{ fontSize: 12, color: "#eaf6ff" }}>24/7 Helpline</div>
              <div style={{ color: "#fff", fontWeight: 800, fontSize: 16 }}>+91 (022) 2854-9900</div>
            </div>
          </div>
        </div>

        {/* RIGHT MATTER */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, padding: "26px 28px 18px", background: "#fff" }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 2, fontWeight: 800, color: "#008C83" }}>CAREPULSE • HYDERABAD</div>
            <h2 style={{ fontFamily: "Inter,sans-serif", fontSize: 30, margin: "6px 0 4px", background: "linear-gradient(90deg,#008C83,#2563EB)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{d.title}</h2>
            <p style={{ fontSize: 13, color: "#5b6b7c", margin: 0, lineHeight: 1.5 }}>{d.sub}</p>
          </div>

          <div style={{ marginTop: 14, background: "#fff3f3", border: "1px solid #ffc9c9", borderRadius: 12, padding: "10px 12px", fontSize: 13, lineHeight: 1.5, color: "#7a1a1a" }}>
            <strong>{SYMBOLS.WARNING} Not an emergency service.</strong> In an emergency, call <b>112</b> or go to the nearest hospital immediately.
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "14px 6px 10px 0", marginTop: 4 }}>
            {d.sections.map(([h, p]) => (
              <div key={h} style={{ marginBottom: 16 }}>
                <h4 style={{ fontSize: 15, color: "#123B5D", margin: "0 0 6px" }}>{h}</h4>
                <p style={{ fontSize: 13.5, lineHeight: 1.65, color: "#3d4f61", margin: 0 }}>{p}</p>
              </div>
            ))}
            <p style={{ fontSize: 12, color: "#7a8a99", lineHeight: 1.6, background: "#f6f8fa", padding: 10, borderRadius: 10 }}>{d.note}</p>
          </div>

          <div style={{ borderTop: "1px solid #e8eef3", paddingTop: 14, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
            <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, color: "#123B5D", cursor: "pointer" }}>
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} style={{ width: 17, height: 17, accentColor: "#008C83" }} />
              <span>{d.agree}</span>
            </label>
            <button
              onClick={() => {
                if (!agreed) { alert("Please tick the checkbox to continue."); return; }
                onClose();
                if (type === "terms") window.location.href = ROUTES.BOOK_APPOINTMENT;
              }}
              style={{ border: 0, cursor: "pointer", whiteSpace: "nowrap", color: "#fff", fontWeight: 700, padding: "11px 18px", borderRadius: 30, background: "linear-gradient(90deg,#008C83,#2563EB)" }}
            >
              {d.button}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= FOOTER ================= */
function Footer() {
  const { pathname } = useLocation();
  const [legalType, setLegalType] = useState(null);

  const onLogoClick = () => {
    if (pathname === ROUTES.HOME || pathname === ROUTES.HOME_ALIAS) window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const linkBtn = { background: "none", border: 0, color: "inherit", font: "inherit", cursor: "pointer", padding: 0, textDecoration: "underline" };

  return (
    <>
      <footer className="cp-footer">
        <div className="cp-footer-wrap">
          <div className="cp-footer-grid">
            <div className="cp-col cp-brand">
              <Link to={ROUTES.HOME} className="cp-logo" onClick={onLogoClick} aria-label="CarePulse Nursing Consultancy – Home">
                <span className="cp-logo-icon"><Activity size={26} /></span>
                <div><strong>CarePulse</strong><small>NURSING CONSULTANCY</small></div>
              </Link>
              <p>Premier clinical nursing consultancy dedicated to providing certified, compassionate, and doctor-coordinated nursing care at home and across healthcare institutions.</p>
              <div className="cp-badge"><ShieldCheck size={16} /> NABH &amp; ISO 9001:2015 Compliant Standards</div>
            </div>

            <div className="cp-col">
              <h4>Quick Links</h4>
              <ul>
                <li><Link to={ROUTES.HOME}>Home</Link></li>
                <li><Link to={ROUTES.SERVICES}>Services</Link></li>
                <li><Link to={ROUTES.ABOUT}>About Us</Link></li>
                <li><Link to={ROUTES.CONTACT}>Contact</Link></li>
                <li><Link to={ROUTES.BOOK_APPOINTMENT}>Book Appointment</Link></li>
                <li><Link to={ROUTES.ADMIN}>Admin Dashboard</Link></li>
              </ul>
            </div>

            <div className="cp-col">
              <h4>Our Nursing Services</h4>
              <ul>
                <li><Link to={ROUTES.SERVICES}>Post-Surgical &amp; Wound Management</Link></li>
                <li><Link to={ROUTES.SERVICES}>ICU &amp; High-Dependency Home Care</Link></li>
                <li><Link to={ROUTES.SERVICES}>Elderly &amp; Geriatric Nursing Care</Link></li>
                <li><Link to={ROUTES.SERVICES}>Palliative &amp; Hospice Support</Link></li>
                <li><Link to={ROUTES.SERVICES}>Pediatric &amp; Neonatal Specialized Care</Link></li>
                <li><Link to={ROUTES.SERVICES}>Infusion &amp; IV Antibiotic Therapy</Link></li>
              </ul>
            </div>

            <div className="cp-col">
              <h4>Contact Information</h4>
              <div className="cp-contact"><Phone size={19} /><div><strong>+91 (022) 2854-9900</strong><small>24/7 Clinical Emergency Line</small></div></div>
              <div className="cp-contact"><Mail size={19} /><div><strong>care@carepulse.in</strong></div></div>
              <div className="cp-contact"><MapPin size={19} /><div><strong>Hyderabad, Telangana, India</strong></div></div>
              <div className="cp-social">
                <span>Follow Us:</span>
                <a href="#" aria-label="Facebook"><b>f</b></a>
                <a href="#" aria-label="Instagram"><b>IG</b></a>
                <a href="#" aria-label="Linkedin"><b>in</b></a>
              </div>
            </div>
          </div>
        </div>

        <div className="cp-bottom">
          <div className="cp-footer-wrap cp-bottom-inner">
            <span>{SYMBOLS.COPYRIGHT} 2026 CarePulse. All rights reserved. Registered Healthcare Consultancy.</span>
            <span className="cp-bottom-links">
              <button type="button" style={linkBtn} onClick={() => setLegalType("privacy")}>Patient Privacy Policy</button>
              <i>•</i>
              <button type="button" style={linkBtn} onClick={() => setLegalType("governance")}>Clinical Governance</button>
              <i>•</i>
              <button type="button" style={linkBtn} onClick={() => setLegalType("terms")}>Terms of Service</button>
            </span>
          </div>
        </div>
      </footer>

      <LegalModal type={legalType} onClose={() => setLegalType(null)} />
    </>
  );
}
export default Footer;