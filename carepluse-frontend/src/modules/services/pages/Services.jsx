import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Stethoscope,
  ShowerHead,
  Syringe,
  BedDouble,
  MonitorCog,
  ChartLine,
  HeartHandshake,
  Siren,
  Check,
  X,
  ArrowRight,
  CalendarCheck,
} from "lucide-react";
import "./Services.css";
import HomeServices from "../components/HomeServices/HomeServices";

/**
 * Home care nursing services — the 8 main categories and their sub-services.
 * `points` = 3 highlights shown on the card; `inclusions` = full sub-service list shown in View Details.
 */
const services = [
  {
    id: 1,
    icon: Stethoscope,
    tone: "teal",
    tag: "Vital signs",
    title: "Patient Assessment & Vital Signs",
    sub: "Accurate clinical check-ups at home",
    img: "/assets/images/about-clinical.jpg",
    alt: "Nurse measuring a patient's blood pressure next to a vitals monitor",
    points: [
      "General health, physical & pain assessment",
      "BP, pulse, temperature, SpO2 & respiratory rate",
      "Blood sugar, consciousness & neurological checks",
    ],
    detail:
      "A registered nurse carries out a complete clinical assessment at home and records every vital sign accurately, so your doctor has reliable readings to work with.",
    inclusions: [
      "General Health Assessment", "Blood Pressure Monitoring", "Pulse Monitoring", "Temperature Monitoring",
      "SpO2 Monitoring", "Respiratory Rate Monitoring", "Blood Sugar Monitoring", "Pain Assessment",
      "Consciousness Assessment", "Neurological Assessment", "Physical Assessment", "Fluid Intake & Output Monitoring",
    ],
    suited: "Routine check-ups, post-discharge follow-up and patients with chronic conditions.",
    badge: "Assessment & vital signs",
  },
  {
    id: 2,
    icon: ShowerHead,
    tone: "blue",
    tag: "Daily care",
    title: "Personal Hygiene & Daily Care",
    sub: "Comfort, hygiene & dignity",
    img: "/assets/images/about-empathy.jpg",
    alt: "Nurse chatting warmly with an elderly woman at home",
    points: [
      "Bed bath, sponge bath & full body bath",
      "Oral, hair, nail, perineal & skin care",
      "Toileting, feeding & grooming assistance",
    ],
    detail:
      "Gentle, respectful help with bathing, grooming and everyday routines, keeping your loved one clean, comfortable and dignified.",
    inclusions: [
      "Bed Bath", "Sponge Bath", "Full Body Bath", "Oral Care", "Hair Washing", "Hair Combing", "Nail Care",
      "Perineal Care", "Diaper Changing", "Clothes Changing", "Bed Making", "Toileting Assistance",
      "Feeding Assistance", "Grooming", "Skin Care",
    ],
    suited: "Elderly people, patients with limited mobility and anyone recovering at home.",
    badge: "Hygiene & daily care",
  },
  {
    id: 3,
    icon: Syringe,
    tone: "teal",
    tag: "Clinical procedures",
    title: "Nursing Procedures & Treatments",
    sub: "Hospital-grade procedures at home",
    img: "/assets/images/svc-procedures-dressing.jpg",
    imgPos: "30% center", // keep the nurse and patient in frame when cropped
    alt: "Nurse in gloves and apron applying a dressing to a patient at home",
    points: [
      "IV cannulation, IV fluids & IV medication",
      "IM / SC injections & insulin administration",
      "Wound, surgical dressing & catheter care",
    ],
    detail:
      "Trained nurses perform clinical procedures at home under strict aseptic technique, following your doctor's treatment orders.",
    inclusions: [
      "IV Cannulation", "IV Fluid Administration", "IV Medication Administration", "IM Injection", "SC Injection",
      "Insulin Administration", "Wound Dressing", "Surgical Dressing", "Catheter Insertion", "Catheter Care",
      "Ryle’s Tube Feeding", "PEG Tube Feeding", "Nebulization", "Oxygen Administration", "Suctioning",
      "Tracheostomy Care", "Enema Administration", "Colostomy Care", "Blood Sample Collection", "Urine Sample Collection",
    ],
    suited: "Post-operative recovery, IV therapy, tube feeding and patients needing regular injections.",
    badge: "Procedures & treatments",
  },
  {
    id: 4,
    icon: BedDouble,
    tone: "blue",
    tag: "Bedridden care",
    title: "Bedridden Patient Care",
    sub: "Comfort during long-term bed rest",
    img: "/assets/images/svc-bedridden-care.jpg",
    alt: "Nurse holding the hands of a smiling elderly woman lying in bed",
    points: [
      "Position changing & bedsore prevention",
      "Bedsore dressing, back & pressure area care",
      "Passive range of motion & limb exercises",
    ],
    detail:
      "Complete care for patients confined to bed — preventing bedsores, keeping them clean and fed, and keeping joints moving.",
    inclusions: [
      "Bedridden Patient Hygiene", "Position Changing (as prescribed / indicated)", "Bedsore Prevention",
      "Bedsore Dressing", "Back Care", "Passive Range of Motion Exercises", "Limb Exercises", "Diaper Care",
      "Urine Output Monitoring", "Stool Monitoring", "Aspiration Prevention", "Pressure Area Care",
      "Feeding Assistance", "Comfort Care",
    ],
    suited: "Paralysed, post-stroke, post-surgery and long-term bedridden patients.",
    badge: "Bedridden patient care",
  },
  {
    id: 5,
    icon: MonitorCog,
    tone: "teal",
    tag: "Equipment care",
    title: "Medical Equipment Management",
    sub: "Safe handling of home equipment",
    img: "/assets/images/svc-equipment-oxygen.jpg",
    alt: "Nurse setting up an oxygen concentrator for an elderly man at home",
    points: [
      "Oxygen concentrator & cylinder monitoring",
      "Suction, nebulizer, infusion & feeding pumps",
      "Tracheostomy equipment & catheter bag care",
    ],
    detail:
      "Our nurses set up, monitor and safely manage the medical equipment your patient depends on at home.",
    inclusions: [
      "Oxygen Concentrator Monitoring", "Oxygen Cylinder Monitoring", "Suction Machine Management",
      "Nebulizer Machine Management", "Infusion Pump Monitoring", "Feeding Pump Monitoring", "BP Apparatus Usage",
      "Glucometer Usage", "Pulse Oximeter Usage", "ECG Equipment Assistance", "Catheter Bag Management",
      "Tracheostomy Equipment Care",
    ],
    suited: "Patients on oxygen, tube feeding, infusion pumps or tracheostomy at home.",
    badge: "Equipment management",
  },
  {
    id: 6,
    icon: ChartLine,
    tone: "blue",
    tag: "Health monitoring",
    title: "Patient Health Monitoring",
    sub: "Daily tracking & early warning",
    img: "/assets/images/svc-health-monitoring.jpg",
    imgPos: "40% center", // keep both the nurse and the patient in frame when cropped
    alt: "Nurse checking a patient on oxygen with a vitals monitor and IV pump",
    points: [
      "BP, blood sugar, pulse, SpO2 & temperature",
      "Urine, stool & fluid balance monitoring",
      "Pain, sleep & mental status monitoring",
    ],
    detail:
      "Regular monitoring that spots warning signs early, with clear updates shared with the family and doctor.",
    inclusions: [
      "BP Monitoring", "Blood Sugar Monitoring", "Temperature Monitoring", "Pulse Monitoring", "SpO2 Monitoring",
      "Respiratory Monitoring", "Pain Monitoring", "Urine Output Monitoring", "Stool Monitoring",
      "Fluid Balance Monitoring", "Vomiting Monitoring", "Bleeding Observation", "Swelling Observation",
      "Sleep Monitoring", "Mental Status Monitoring",
    ],
    suited: "Chronic illness, recovery after hospital discharge and elderly patients living alone.",
    badge: "Health monitoring",
  },
  {
    id: 7,
    icon: HeartHandshake,
    tone: "teal",
    tag: "Specialized care",
    title: "Special Patient Care",
    sub: "Condition-specific nursing",
    img: "/assets/images/elderly.jpg",
    alt: "Nurse supporting a smiling senior woman in a wheelchair",
    points: [
      "Stroke, paralysis & post-operative care",
      "Cancer, cardiac, diabetic & respiratory care",
      "Dementia, palliative & rehabilitation support",
    ],
    detail:
      "Nurses experienced in specific conditions provide focused care plans for recovery, comfort and long-term support.",
    inclusions: [
      "Stroke Patient Care", "Paralysis Patient Care", "Post-operative Patient Care", "Cancer Patient Supportive Care",
      "Elderly Patient Care", "Diabetic Patient Care", "Cardiac Patient Care", "Respiratory Patient Care",
      "Palliative Care", "Dementia Patient Care", "Fracture Patient Care", "Neurological Patient Care",
      "Spinal Cord Injury Care", "Rehabilitation Support",
    ],
    suited: "Patients with stroke, cancer, heart, lung, neurological or spinal conditions.",
    badge: "Special patient care",
  },
  {
    id: 8,
    icon: Siren,
    tone: "blue",
    tag: "Emergency care",
    title: "Emergency & First Aid Care",
    sub: "Fast response when it matters",
    img: "/assets/images/about-reliability.jpg",
    alt: "Nurse arriving at a home with a first-aid bag",
    points: [
      "Basic first aid & CPR / BLS",
      "Choking, seizure & breathing difficulty response",
      "Emergency doctor & ambulance coordination",
    ],
    detail:
      "BLS-trained nurses respond to emergencies at home, give first aid and coordinate quickly with doctors and ambulances.",
    inclusions: [
      "Basic First Aid", "CPR / BLS", "Choking Emergency Response", "Seizure First Aid", "Fall Injury First Aid",
      "Bleeding Control", "Breathing Difficulty Response", "Emergency Oxygen Support",
      "Emergency Doctor Coordination", "Ambulance Coordination",
    ],
    suited: "High-risk patients, elderly people prone to falls and families wanting emergency cover.",
    badge: "Emergency & first aid",
  },
];

/** Wraps a card so it glides up the first time it is scrolled into view. */
function Reveal({ children }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setShown(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        io.disconnect();
      },
      { threshold: 0.12 }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`svc-reveal${shown ? " is-in" : ""}`}>
      <div className="svc-reveal-inner">{children}</div>
    </div>
  );
}

/** One service card — photo on one side, details on the other. */
function ServiceCard({ service, onView }) {
  const Icon = service.icon;
  return (
    <article className={`svc-card svc-card--${service.tone}`}>
      <div className="svc-card-media">
        <img
          src={service.img}
          alt={service.alt}
          loading="eager"
          decoding="async"
          style={service.imgPos ? { objectPosition: service.imgPos } : undefined}
        />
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
            <img
              src={service.img}
              alt=""
              aria-hidden="true"
              style={service.imgPos ? { objectPosition: service.imgPos } : undefined}
            />
          </div>

          <div className="svc-modal-body">
            <span className="svc-modal-badge">{service.badge}</span>
            <h3 id="svc-modal-title" className="svc-modal-title">{service.title}</h3>
            <p className="svc-modal-desc">{service.detail}</p>

            <h4 className="svc-modal-heading">Services included ({service.inclusions.length})</h4>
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
    <section
      className={`svc${isStandalonePage ? " svc--page" : ""}`}
      aria-labelledby="svc-title"
    >
      <div className="svc-inner">
        <header className="svc-intro">
          <span className="svc-pill">Our Services</span>
          <h1 id="svc-title" className="svc-title">
            Expert Nursing Care, <span>Right at Your Home</span>
          </h1>
          <p>From daily support to clinical procedures, find the care your family needs.</p>
        </header>

        <div className="svc-grid">
          {services.map((s) => (
            <Reveal key={s.id}>
              <ServiceCard service={s} onView={openDetails} />
            </Reveal>
          ))}
        </div>
      </div>

      <ServiceModal service={selected} onClose={closeDetails} />
    </section>
  );
}
