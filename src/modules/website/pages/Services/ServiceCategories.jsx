import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Stethoscope,
  ShowerHead,
  Syringe,
  BedDouble,
  MonitorCog,
  ChartLine,
  HeartHandshake,
  Siren,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import "./ServiceCategories.css";

/** Home care nursing services — main categories & sub-services (sections 1–8). */
const CATEGORIES = [
  {
    id: 1,
    icon: Stethoscope,
    tone: "teal",
    title: "Patient Assessment & Vital Signs",
    items: [
      "General Health Assessment", "Blood Pressure Monitoring", "Pulse Monitoring", "Temperature Monitoring",
      "SpO2 Monitoring", "Respiratory Rate Monitoring", "Blood Sugar Monitoring", "Pain Assessment",
      "Consciousness Assessment", "Neurological Assessment", "Physical Assessment", "Fluid Intake & Output Monitoring",
    ],
  },
  {
    id: 2,
    icon: ShowerHead,
    tone: "blue",
    title: "Personal Hygiene & Daily Care",
    items: [
      "Bed Bath", "Sponge Bath", "Full Body Bath", "Oral Care", "Hair Washing", "Hair Combing", "Nail Care",
      "Perineal Care", "Diaper Changing", "Clothes Changing", "Bed Making", "Toileting Assistance",
      "Feeding Assistance", "Grooming", "Skin Care",
    ],
  },
  {
    id: 3,
    icon: Syringe,
    tone: "teal",
    title: "Nursing Procedures & Treatments",
    items: [
      "IV Cannulation", "IV Fluid Administration", "IV Medication Administration", "IM Injection", "SC Injection",
      "Insulin Administration", "Wound Dressing", "Surgical Dressing", "Catheter Insertion", "Catheter Care",
      "Ryle’s Tube Feeding", "PEG Tube Feeding", "Nebulization", "Oxygen Administration", "Suctioning",
      "Tracheostomy Care", "Enema Administration", "Colostomy Care", "Blood Sample Collection", "Urine Sample Collection",
    ],
  },
  {
    id: 4,
    icon: BedDouble,
    tone: "blue",
    title: "Bedridden Patient Care",
    items: [
      "Bedridden Patient Hygiene", "Position Changing (as prescribed / indicated)", "Bedsore Prevention",
      "Bedsore Dressing", "Back Care", "Passive Range of Motion Exercises", "Limb Exercises", "Diaper Care",
      "Urine Output Monitoring", "Stool Monitoring", "Aspiration Prevention", "Pressure Area Care",
      "Feeding Assistance", "Comfort Care",
    ],
  },
  {
    id: 5,
    icon: MonitorCog,
    tone: "teal",
    title: "Medical Equipment Management",
    items: [
      "Oxygen Concentrator Monitoring", "Oxygen Cylinder Monitoring", "Suction Machine Management",
      "Nebulizer Machine Management", "Infusion Pump Monitoring", "Feeding Pump Monitoring", "BP Apparatus Usage",
      "Glucometer Usage", "Pulse Oximeter Usage", "ECG Equipment Assistance", "Catheter Bag Management",
      "Tracheostomy Equipment Care",
    ],
  },
  {
    id: 6,
    icon: ChartLine,
    tone: "blue",
    title: "Patient Health Monitoring",
    items: [
      "BP Monitoring", "Blood Sugar Monitoring", "Temperature Monitoring", "Pulse Monitoring", "SpO2 Monitoring",
      "Respiratory Monitoring", "Pain Monitoring", "Urine Output Monitoring", "Stool Monitoring",
      "Fluid Balance Monitoring", "Vomiting Monitoring", "Bleeding Observation", "Swelling Observation",
      "Sleep Monitoring", "Mental Status Monitoring",
    ],
  },
  {
    id: 7,
    icon: HeartHandshake,
    tone: "teal",
    title: "Special Patient Care",
    items: [
      "Stroke Patient Care", "Paralysis Patient Care", "Post-operative Patient Care", "Cancer Patient Supportive Care",
      "Elderly Patient Care", "Diabetic Patient Care", "Cardiac Patient Care", "Respiratory Patient Care",
      "Palliative Care", "Dementia Patient Care", "Fracture Patient Care", "Neurological Patient Care",
      "Spinal Cord Injury Care", "Rehabilitation Support",
    ],
  },
  {
    id: 8,
    icon: Siren,
    tone: "blue",
    title: "Emergency & First Aid Care",
    items: [
      "Basic First Aid", "CPR / BLS", "Choking Emergency Response", "Seizure First Aid", "Fall Injury First Aid",
      "Bleeding Control", "Breathing Difficulty Response", "Emergency Oxygen Support",
      "Emergency Doctor Coordination", "Ambulance Coordination",
    ],
  },
];

const PREVIEW_COUNT = 6;

function CategoryCard({ category }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = category.icon;
  const listId = `svc-cat-list-${category.id}`;
  const hiddenCount = category.items.length - PREVIEW_COUNT;
  const visible = expanded ? category.items : category.items.slice(0, PREVIEW_COUNT);

  return (
    <article className={`svc-cat-card svc-cat-card--${category.tone}`}>
      <div className="svc-cat-head">
        <span className="svc-cat-icon">
          <Icon size={22} aria-hidden="true" />
        </span>
        <div className="svc-cat-head-text">
          <span className="svc-cat-no">{String(category.id).padStart(2, "0")}</span>
          <h3 className="svc-cat-title">{category.title}</h3>
          <p className="svc-cat-count">{category.items.length} services</p>
        </div>
      </div>

      <ul className="svc-cat-list" id={listId}>
        {visible.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <div className="svc-cat-actions">
        {hiddenCount > 0 && (
          <button
            type="button"
            className="svc-cat-toggle"
            aria-expanded={expanded}
            aria-controls={listId}
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? "Show less" : `Show all ${category.items.length}`}
            <ChevronDown size={16} aria-hidden="true" className={expanded ? "is-up" : ""} />
          </button>
        )}
        <Link to="/book-appointment" className="svc-cat-book">
          Book <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

/** "Home Care Nursing Services" — the 8 main categories with their sub-services. */
export default function ServiceCategories() {
  return (
    <section className="svc-cat" aria-labelledby="svc-cat-title">
      <div className="svc-cat-inner">
        <header className="svc-cat-header">
          <span className="svc-pill">All Services</span>
          <h2 id="svc-cat-title" className="svc-title">
            Home Care <span>Nursing Services</span>
          </h2>
          <p className="svc-cat-lead">
            Everything our nurses can do at home, grouped into 8 categories. Tap a category to see all of its services.
          </p>
        </header>

        <div className="svc-cat-grid">
          {CATEGORIES.map((c) => (
            <CategoryCard key={c.id} category={c} />
          ))}
        </div>
      </div>
    </section>
  );
}
