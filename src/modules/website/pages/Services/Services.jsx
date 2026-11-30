import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Bandage,
  HeartPulse,
  HeartHandshake,
  Activity,
  Check,
  X,
  ArrowRight,
  CalendarCheck,
} from "lucide-react";
import "./Services.css";
import HomeServices from "./HomeServices";
import ServiceCategories from "./ServiceCategories";

const services = [
  {
    id: 1,
    icon: Bandage,
    tone: "teal",
    tag: "Post-operative care",
    title: "Post-Surgical & Wound Management",
    sub: "Wound & surgical recovery",
    img: "/assets/images/wound.jpg",
    alt: "Nurse dressing a surgical wound for a recovering patient",
    points: [
      "Aseptic dressing changes & wound healing monitoring",
      "Surgical drain & catheter care (Foley, Ryle's tube)",
      "Medication administration & IV antibiotic therapy",
    ],
    detail:
      "Our certified surgical nurses provide clinical-grade wound debridement, dressing, suture removal, pain management and infection surveillance at home.",
    inclusions: [
      "Aseptic dressing changes & wound healing monitoring",
      "Surgical drain & catheter care (Foley, Ryle's tube)",
      "Medication administration & IV antibiotic therapy",
      "Early mobilization & post-operative vital monitoring",
    ],
    suited: "Post-operative discharges, orthopedic recovery and complex surgical wounds.",
    badge: "Critical & post-operative care",
  },
  {
    id: 2,
    icon: Activity,
    tone: "blue",
    tag: "Critical care",
    title: "ICU & High-Dependency Home Care",
    sub: "Critical care at home",
    img: "/assets/images/icu.jpg",
    alt: "Nurse monitoring a patient in a home ICU setup",
    points: [
      "Ventilator (BIPAP / CPAP) and oxygen therapy management",
      "Tracheostomy care & suctioning",
      "Continuous vitals, SpO2 & cardiac monitoring",
    ],
    detail:
      "Hospital-level ICU care at home with trained critical-care nurses, ventilator management and 24/7 vitals monitoring.",
    inclusions: [
      "Ventilator (BIPAP / CPAP) and oxygen therapy management",
      "Tracheostomy care & suctioning",
      "Continuous vitals, SpO2 & cardiac monitoring",
      "Doctor coordination & emergency escalation",
    ],
    suited: "Patients discharged from ICU, ventilator-dependent patients and high-dependency cases.",
    badge: "Critical & ICU care",
  },
  {
    id: 3,
    icon: HeartHandshake,
    tone: "blue",
    tag: "Elderly & geriatric care",
    title: "Elderly & Geriatric Nursing Care",
    sub: "Dignity, mobility, comfort",
    img: "/assets/images/elderly.jpg",
    alt: "Nurse supporting a smiling senior woman",
    points: [
      "24/7 or shift-based compassionate senior assistance",
      "Fall-prevention & mobility training",
      "Diabetes, BP & chronic condition monitoring",
    ],
    detail:
      "Compassionate, dignified care for elders — daily assistance, mobility support, chronic disease monitoring and companionship.",
    inclusions: [
      "24/7 or shift-based compassionate senior assistance",
      "Fall-prevention & mobility training",
      "Diabetes, BP & chronic condition monitoring",
      "Medication reminders & daily routine support",
    ],
    suited: "Elderly parents living alone, post-stroke recovery and dementia / Parkinson's care.",
    badge: "Elderly & geriatric care",
  },
  {
    id: 4,
    icon: HeartPulse,
    tone: "teal",
    tag: "Specialized medical nursing",
    title: "Palliative & Hospice Nursing Care",
    sub: "Comfort & family support",
    img: "/assets/images/palliative.jpg",
    alt: "Caregiver holding the hand of a patient receiving palliative care",
    points: [
      "Specialized oncological pain management & titration",
      "Symptom control: nausea, breathlessness, anxiety",
      "Emotional & spiritual reassurance",
    ],
    detail:
      "Gentle palliative care focused on pain relief, comfort, dignity and family support during serious illness.",
    inclusions: [
      "Specialized oncological pain management & titration",
      "Symptom control: nausea, breathlessness, anxiety",
      "Emotional & spiritual reassurance",
      "Family counselling & end-of-life support",
    ],
    suited: "Cancer care, advanced illness, chronic pain and end-of-life comfort care.",
    badge: "Palliative & hospice care",
  },
];

/** One service card — photo on one side, details on the other. */
function ServiceCard({ service, onView }) {
  const Icon = service.icon;
  return (
    <article className={`svc-card svc-card--${service.tone}`}>
      <div className="svc-card-media">
        <img src={service.img} alt={service.alt} loading="lazy" decoding="async" />
        <span className="svc-card-tag">{service.tag}</span>
      </div>

      <div className="svc-card-body">
        <div className="svc-card-head">
          <span className="svc-card-icon">
            <Icon size={22} aria-hidden="true" />
          </span>
          <div>
            <h3 className="svc-card-title">{service.title}</h3>
            <p className="svc-card-sub">{service.sub}</p>
          </div>
        </div>

        <ul className="svc-card-points">
          {service.points.map((p) => (
            <li key={p}>
              <Check size={16} aria-hidden="true" />
              {p}
            </li>
          ))}
        </ul>

        <div className="svc-card-actions">
          <button
            type="button"
            className="svc-btn svc-btn--ghost"
            aria-haspopup="dialog"
            onClick={(e) => onView(service, e.currentTarget)}
          >
            View Details
          </button>
          <Link to="/book-appointment" className="svc-btn svc-btn--solid">
            Book Now <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

/**
 * Service details popup on the native <dialog>: focus stays inside,
 * Esc / backdrop click closes it, focus returns to the button that opened it.
 */
function ServiceModal({ service, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (service && !dialog.open) dialog.showModal();
    if (!service && dialog.open) dialog.close();
  }, [service]);

  useEffect(() => {
    if (!service) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [service]);

  return (
    <dialog
      ref={dialogRef}
      className="svc-modal"
      aria-labelledby="svc-modal-title"
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      {service && (
        <div className={`svc-modal-panel svc-card--${service.tone}`}>
          <button type="button" className="svc-modal-close" aria-label="Close details" onClick={onClose}>
            <X size={20} aria-hidden="true" />
          </button>

          <div className="svc-modal-media">
            <img src={service.img} alt="" aria-hidden="true" />
          </div>

          <div className="svc-modal-body">
            <span className="svc-modal-badge">{service.badge}</span>
            <h3 id="svc-modal-title" className="svc-modal-title">{service.title}</h3>
            <p className="svc-modal-desc">{service.detail}</p>

            <h4 className="svc-modal-heading">Key clinical inclusions</h4>
            <ul className="svc-modal-list">
              {service.inclusions.map((p) => (
                <li key={p}>
                  <Check size={16} aria-hidden="true" />
                  {p}
                </li>
              ))}
            </ul>

            <div className="svc-modal-suited">
              <strong>Best suited for</strong>
              <p>{service.suited}</p>
            </div>

            <div className="svc-modal-actions">
              <Link to="/book-appointment" className="svc-btn svc-btn--solid">
                <CalendarCheck size={17} aria-hidden="true" /> Book This Service
              </Link>
              <button type="button" className="svc-btn svc-btn--ghost" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

/**
 * Services entry point:
 *  - /services page → the redesigned section below
 *  - Home page (and anywhere else) → the original section, unchanged (HomeServices.jsx)
 */
export default function Services() {
  const { pathname } = useLocation();
  return pathname === "/services" ? <ServicesPageSection /> : <HomeServices />;
}

/** Redesigned services section — used only on the /services page. */
function ServicesPageSection() {
  const [selected, setSelected] = useState(null);
  const openerRef = useRef(null);
  // This is the first section on /services, so it must clear the floating navbar
  const isStandalonePage = true;

  const openDetails = useCallback((service, opener) => {
    openerRef.current = opener;
    setSelected(service);
  }, []);

  const closeDetails = useCallback(() => {
    setSelected(null);
    requestAnimationFrame(() => openerRef.current?.focus());
  }, []);

  return (
    <>
    <section
      className={`svc${isStandalonePage ? " svc--page" : ""}`}
      aria-labelledby="svc-title"
    >
      <div className="svc-inner">
        <header className="svc-head">
          <div>
            <span className="svc-pill">Clinical Offerings</span>
            <h2 id="svc-title" className="svc-title">
              Our Specialized <span>Nursing Services</span>
            </h2>
          </div>
          <div className="svc-head-right">
            <p>
              Hospital-grade nursing delivered with precision and personal compassion in your familiar home environment.
            </p>
            <Link to="/book-appointment" className="svc-btn svc-btn--solid">
              Book a Nurse <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </header>

        <div className="svc-grid">
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} onView={openDetails} />
          ))}
        </div>
      </div>

      <ServiceModal service={selected} onClose={closeDetails} />
    </section>

    <ServiceCategories />
    </>
  );
}
