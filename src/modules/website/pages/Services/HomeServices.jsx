import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./HomeServices.css";

const services = [
  {
    id: 1,
    tag: "Post-operative care",
    title: "Post-Surgical & Wound Management",
    sub: "Wound & surgical recovery",
    img: "/assets/images/svc-procedures-dressing.jpg",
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
    badge: "CRITICAL & POST-OPERATIVE CARE",
  },
  {
    id: 2,
    tag: "Post-operative care",
    title: "ICU & High-Dependency Home Care",
    sub: "Critical care at home",
    img: "/assets/images/svc-health-monitoring.jpg",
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
    badge: "CRITICAL & ICU CARE",
  },
  {
    id: 3,
    tag: "Elderly & geriatric care",
    title: "Elderly & Geriatric Nursing Care",
    sub: "Dignity, mobility, comfort",
    img: "/assets/images/svc-bedridden-care.jpg",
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
    badge: "ELDERLY & GERIATRIC CARE",
  },
  {
    id: 4,
    tag: "Specialized medical nursing",
    title: "Palliative & Hospice Nursing Care",
    sub: "Comfort & family support",
    img: "/assets/images/svc-equipment-oxygen.jpg",
    imgPos: "center 6%", // faces sit in the top part of this photo — keep them in the short card image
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
    badge: "PALLIATIVE & HOSPICE CARE",
  },
];

/**
 * Original services section — shown on the Home page (unchanged design).
 * The redesigned version is used only on the /services page (see Services.jsx).
 */
export default function HomeServices() {
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  const bookSelectedService = () => {
    const service = selected;
    setSelected(null);
    navigate("/book-appointment", { state: { purpose: service.title } });
  };

  return (
    <section className="cp-serv" aria-label="Nursing services">
      <div className="cp-serv-inner">
        <div className="cp-serv-row">
          {services.map((s, i) => (
            <article
              key={s.id}
              className="cp-row-card"
              style={{ "--d": `${i * 0.1}s` }}
            >
              <div className="cp-row-img">
                <img
                  src={s.img}
                  alt={s.title}
                  style={s.imgPos ? { objectPosition: s.imgPos, transformOrigin: s.imgPos } : undefined}
                />
              </div>

              <div className="cp-row-body">
                <div className="cp-row-head">
                  <span className="cp-row-icon">
                    {i === 0 ? "〰" : i === 1 ? "♥" : i === 2 ? "◉" : "◆"}
                  </span>
                  <div>
                    <h3>{s.title}</h3>
                    <p className="cp-row-sub">{s.sub}</p>
                  </div>
                </div>

                <ul>
                  {s.points.map((p) => (
                    <li key={p}>
                      <span>✓</span>
                      {p}
                    </li>
                  ))}
                </ul>

                <button
                  className="cp-row-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelected(s);
                  }}
                >
                  View Details →
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {selected && (
        <div className="cp-modal-backdrop" onClick={() => setSelected(null)}>
          <div className="cp-modal" onClick={(e) => e.stopPropagation()}>
            <button className="cp-modal-close" onClick={() => setSelected(null)}>
              ✕
            </button>
            <h3 className="cp-modal-title">{selected.title}</h3>
            <div className="cp-modal-badge">{selected.badge}</div>
            <p className="cp-modal-desc">{selected.detail}</p>
            <h4>Key Clinical Inclusions:</h4>
            <ul className="cp-modal-list">
              {selected.inclusions.map((p) => (
                <li key={p}>
                  <span>✓</span>
                  {p}
                </li>
              ))}
            </ul>
            <div className="cp-modal-suited">
              <b>Best Suited For:</b>
              <p>{selected.suited}</p>
            </div>
            <div className="cp-modal-actions">
              <button className="cp-modal-cancel" onClick={() => setSelected(null)}>
                Close
              </button>
              <button className="cp-modal-book" onClick={bookSelectedService}>
                Book This Service
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}