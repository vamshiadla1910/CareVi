import React, { useState, useEffect } from "react";
import "./BookAppointment.css";
import {
  User, Phone, Smartphone, MapPin, Stethoscope, FileText,
  AlignLeft, Clock, Calendar, ShieldCheck, Send, CheckCircle2,
  BadgeCheck, Timer, Receipt, ArrowRight, X, PartyPopper
} from "lucide-react";

const SERVICES = [
  "Home Nursing",
  "ICU Care",
  "Elderly Care",
  "Palliative Care",
  "Wound Care",
  "Post-Surgery Care",
];

const initialForm = {
  patientName: "",
  phone: "",
  altPhone: "",
  address: "",
  service: "",
  purpose: "",
  description: "",
  serviceTime: "",
  startDate: "",
};

export default function BookAppointment() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPopup, setShowPopup] = useState(false);
  const [popupData, setPopupData] = useState(null);

  const today = new Date().toISOString().split("T")[0];

  // Lock background scroll when popup is open
  useEffect(() => {
    document.body.style.overflow = showPopup ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [showPopup]);

  const validateField = (name, value) => {
    const v = (value || "").trim();
    if (name === "patientName") {
      if (!v) return "Patient name is required";
      if (!/^[A-Za-z ]+$/.test(value)) return "Name should contain only letters";
      if (v.replace(/ /g, "").length < 3) return "Enter at least 3 letters";
      return "";
    }
    if (name === "phone") {
      if (!v) return "Phone number is required";
      if (!/^\d+$/.test(v)) return "Only numbers allowed";
      if (v.length !== 10) return "Enter exactly 10 digits";
      if (!/^[6-9]/.test(v)) return "Mobile must start with 6 / 7 / 8 / 9";
      return "";
    }
    if (name === "altPhone") {
      if (!v) return "";
      if (!/^\d+$/.test(v)) return "Only numbers allowed";
      if (v.length !== 10) return "Enter exactly 10 digits";
      if (!/^[6-9]/.test(v)) return "Mobile must start with 6 / 7 / 8 / 9";
      if (v === form.phone.trim()) return "Alternative number must be different";
      return "";
    }
    if (name === "address") {
      if (!v) return "Address is required";
      if (v.length < 10) return "Enter at least 10 characters";
      return "";
    }
    if (name === "service") {
      if (!v) return "Please select a service";
      return "";
    }
    if (name === "purpose") {
      if (!v) return "Purpose is required";
      if (v.length < 10) return "Enter at least 10 characters";
      return "";
    }
    if (name === "description") {
      if (!v) return "Description is required";
      if (v.length < 20) return "Enter at least 20 characters";
      return "";
    }
    if (name === "serviceTime") {
      if (!v) return "Service time is required";
      if (v.length < 5) return "Enter valid time / shift";
      return "";
    }
    if (name === "startDate") {
      if (!v) return "";
      if (v < today) return "Past date not allowed";
      return "";
    }
    return "";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let next = value;
    if (name === "patientName") next = value.replace(/[^A-Za-z ]/g, "");
    if (name === "phone" || name === "altPhone") next = value.replace(/\D/g, "").slice(0, 10);
    const newForm = { ...form, [name]: next };
    setForm(newForm);
    if (touched[name]) setErrors((p) => ({ ...p, [name]: validateField(name, next) }));
    if (name === "phone" && touched.altPhone) {
      setErrors((p) => ({ ...p, altPhone: validateField("altPhone", newForm.altPhone) }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((p) => ({ ...p, [name]: true }));
    setErrors((p) => ({ ...p, [name]: validateField(name, value) }));
  };

  const closePopup = () => {
    setShowPopup(false);
    setPopupData(null);
    setForm(initialForm);
    setErrors({});
    setTouched({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    Object.keys(initialForm).forEach((key) => {
      const err = validateField(key, form[key]);
      if (err) newErrors[key] = err;
    });
    if (form.altPhone.trim() && form.altPhone.trim() === form.phone.trim()) {
      newErrors.altPhone = "Alternative number must be different";
    }
    setErrors(newErrors);
    setTouched({
      patientName: true, phone: true, altPhone: true, address: true,
      service: true, purpose: true, description: true,
      serviceTime: true, startDate: true,
    });
    if (Object.keys(newErrors).length > 0) {
      const first = document.querySelector(".ba-field.has-error");
      if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    // ===== SUCCESS - SHOW POPUP =====
    setPopupData({
      name: form.patientName.trim(),
      phone: form.phone.trim(),
      service: form.service,
      date: form.startDate || "Our team will confirm",
      refId: "CP-" + Math.floor(100000 + Math.random() * 900000),
    });
    setShowPopup(true);
  };

  const fieldClass = (name) =>
    `ba-field ba-anim${errors[name] ? " has-error" : ""}${touched[name] && !errors[name] && form[name] ? " is-valid" : ""}`;

  return (
    <div className="ba-page">

      {/* ===== HERO ===== */}
      <section className="ba-hero">
        <div className="ba-hero-glow glow-1" />
        <div className="ba-hero-glow glow-2" />
        <div className="ba-wrap ba-hero-inner">
          <span className="ba-hero-pill ba-fade-down">CAREPULSE CLINICAL INTAKE</span>
          <h1 className="ba-fade-down d1">Book a Nursing Care Appointment</h1>
          <p className="ba-fade-down d2">Request professional nursing care for yourself or your loved ones. Submit your appointment request, and our team will contact you after reviewing your requirements.</p>
          <div className="ba-hero-pills ba-fade-down d3">
            <span><BadgeCheck size={16} /> Verified RN &amp; GNM Nurses</span>
            <span><Timer size={16} /> Review Within 30 Minutes</span>
            <span><Receipt size={16} /> Transparent Advance Quotations</span>
          </div>
        </div>
      </section>

      {/* ===== FORM ===== */}
      <section className="ba-form-section">
        <div className="ba-wrap">
          <div className="ba-form-card ba-rise">
            <div className="ba-form-head">
              <div className="ba-form-icon ba-float"><Stethoscope size={26} /></div>
              <div>
                <h2>Patient Care Intake Form</h2>
                <p>Request professional nursing care for yourself or your loved ones. Submit your appointment request, and our team will contact you after reviewing your requirements.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="ba-grid">
                <div className={fieldClass("patientName")}>
                  <label>Patient Name <span>*</span></label>
                  <div className="ba-input"><User size={18} /><input name="patientName" value={form.patientName} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. Rameshwar Dayal" /></div>
                  <small>Letters only, no numbers</small>
                  {errors.patientName && <em>{errors.patientName}</em>}
                </div>

                <div className={fieldClass("phone")}>
                  <label>Phone Number <span>*</span></label>
                  <div className="ba-input"><Phone size={18} /><input name="phone" value={form.phone} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. 98230 11223" inputMode="numeric" maxLength={10} /><b className="ba-count">{form.phone.length} / 10</b></div>
                  <small>10 digits only, without +91 / 0</small>
                  {errors.phone && <em>{errors.phone}</em>}
                </div>

                <div className={fieldClass("altPhone")}>
                  <label>Alternative Number <span className="ba-opt">(Optional)</span></label>
                  <div className="ba-input"><Smartphone size={18} /><input name="altPhone" value={form.altPhone} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. 98765 43210" inputMode="numeric" maxLength={10} /><b className="ba-count">{form.altPhone.length} / 10</b></div>
                  <small>If filled, must be 10 digits &amp; different from phone</small>
                  {errors.altPhone && <em>{errors.altPhone}</em>}
                </div>

                <div className={fieldClass("service")}>
                  <label>Service Required <span>*</span></label>
                  <div className="ba-input"><Stethoscope size={18} />
                    <select name="service" value={form.service} onChange={handleChange} onBlur={handleBlur}>
                      <option value="">Select Nursing Service...</option>
                      {SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  {errors.service && <em>{errors.service}</em>}
                </div>

                <div className={`${fieldClass("address")} ba-full`}>
                  <label>Patient Residence Address (Nurse Dispatch Location) <span>*</span></label>
                  <div className="ba-input"><MapPin size={18} /><input name="address" value={form.address} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. Flat B-402, Sunshine Heights, Powai, Mumbai - 400076" /></div>
                  {errors.address && <em>{errors.address}</em>}
                </div>

                <div className={fieldClass("purpose")}>
                  <label>Purpose of Service <span>*</span></label>
                  <div className="ba-input"><FileText size={18} /><input name="purpose" value={form.purpose} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. Post-operative wound care" /></div>
                  {errors.purpose && <em>{errors.purpose}</em>}
                </div>

                <div className={fieldClass("serviceTime")}>
                  <label>Preferred Treatment / Service Time <span>*</span></label>
                  <div className="ba-input"><Clock size={18} /><input name="serviceTime" value={form.serviceTime} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. 12-Hour Day Shift (8:00 AM - 8:00 PM)" /></div>
                  {errors.serviceTime && <em>{errors.serviceTime}</em>}
                </div>

                <div className={`${fieldClass("description")} ba-full`}>
                  <label>Description / Additional Care Details <span>*</span></label>
                  <div className="ba-input ba-textarea"><AlignLeft size={18} /><textarea name="description" value={form.description} onChange={handleChange} onBlur={handleBlur} placeholder="Describe diagnosis, doctor recommendations, catheter/drain status, mobility level, medications, etc." rows={4} /></div>
                  {errors.description && <em>{errors.description}</em>}
                </div>

                <div className={fieldClass("startDate")}>
                  <label>Preferred Start Date <span className="ba-opt">(Optional)</span></label>
                  <div className="ba-input"><Calendar size={18} /><input type="date" name="startDate" value={form.startDate} min={today} onChange={handleChange} onBlur={handleBlur} /></div>
                  {errors.startDate && <em>{errors.startDate}</em>}
                </div>
              </div>

              <button type="submit" className="ba-submit">
                <span className="ba-submit-shine" />
                Submit Appointment Request <Send size={17} />
              </button>
              <p className="ba-note"><ShieldCheck size={16} /> All patient clinical intake submissions are strictly confidential and HIPAA/NABH aligned.</p>
            </form>
          </div>
        </div>
      </section>

      {/* ===== WORKFLOW ===== */}
      <section className="ba-workflow">
        <div className="ba-wrap">
          <span className="ba-pill ba-fade-up">CAREPULSE STANDARD OF CARE</span>
          <h2 className="ba-fade-up d1">How Your Appointment<br /><span>Workflow Operates</span></h2>
          <p className="ba-sub ba-fade-up d2">We follow a rigorous clinical protocol to ensure every patient receives safe, doctor-aligned nursing care.</p>
          <div className="ba-cards">
            <div className="ba-card ba-card-1">
              <div className="ba-card-top"><b>01</b><span className="ba-card-arrow"><ArrowRight size={18} /></span></div>
              <h3>1. Intake &amp; Requirements</h3>
              <p>You submit your appointment request with medical details, diagnosis, and preferred shift duration.</p>
              <div className="ba-card-line" />
            </div>
            <div className="ba-card ba-card-2">
              <div className="ba-card-top"><b>02</b><span className="ba-card-arrow"><ArrowRight size={18} /></span></div>
              <h3>2. Clinical Review &amp; Approval</h3>
              <p>Our supervisory medical team reviews the requirements, confirms nurse availability, and approves the request.</p>
              <div className="ba-card-line" />
            </div>
            <div className="ba-card ba-card-3">
              <div className="ba-card-top"><b>03</b><span className="ba-card-arrow"><ArrowRight size={18} /></span></div>
              <h3>3. Payment &amp; Verification</h3>
              <p>You receive a transparent itemized payment request in your User Portal. Confirm payment securely online.</p>
              <div className="ba-card-line" />
            </div>
            <div className="ba-card ba-card-4">
              <div className="ba-card-top"><b>04</b><span className="ba-card-arrow"><ArrowRight size={18} /></span></div>
              <h3>4. Nurse Deployment</h3>
              <p>A certified RN or GNM nurse is assigned with treatment orders and dispatched to your residence.</p>
              <div className="ba-card-line" />
            </div>
          </div>
        </div>
      </section>

      {/* ===== SUCCESS POPUP ===== */}
      {showPopup && popupData && (
        <div className="ba-popup-overlay" onClick={closePopup}>
          <div className="ba-popup" onClick={(e) => e.stopPropagation()}>
            <button className="ba-popup-close" onClick={closePopup}><X size={18} /></button>

            <div className="ba-popup-check-wrap">
              <div className="ba-popup-check"><CheckCircle2 size={54} /></div>
              <div className="ba-popup-ring" />
            </div>

            <span className="ba-popup-pill"><PartyPopper size={14} /> BOOKING SUCCESSFUL</span>
            <h3>Appointment Request Sent!</h3>
            <p className="ba-popup-text">Thank you <b>{popupData.name}</b>. Our team will call you within <b>30 minutes</b> to confirm your nurse.</p>

            <div className="ba-popup-details">
              <div><span>Reference ID</span><b>{popupData.refId}</b></div>
              <div><span>Patient</span><b>{popupData.name}</b></div>
              <div><span>Phone</span><b>+91 {popupData.phone}</b></div>
              <div><span>Service</span><b>{popupData.service}</b></div>
              <div><span>Preferred Date</span><b>{popupData.date}</b></div>
            </div>

            <button className="ba-popup-btn" onClick={closePopup}>Done, Thank You <ArrowRight size={17} /></button>
            <p className="ba-popup-small">Keep your Reference ID for tracking. Check SMS / WhatsApp for updates.</p>
          </div>
        </div>
      )}

    </div>
  );
}