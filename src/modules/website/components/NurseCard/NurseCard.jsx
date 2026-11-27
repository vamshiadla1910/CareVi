import React from "react";
import "./NurseCard.css";

const team = [
  {
    name: "Sister Anjali Sharma",
    qual: "B.Sc Nursing, Critical Care Fellowship",
    exp: "9+ Years Experience",
    desc: "Former Senior ICU In-charge with extensive expertise in mechanical ventilation, critical care protocols, and rapid emergency response.",
    img: "/assets/images/anjali.jpg",
    badge: "ICU & High-Dependency Nursing",
  },
  {
    name: "Sister Priya Menon",
    qual: "M.Sc Nursing (Geriatric Care)",
    exp: "7+ Years Experience",
    desc: "Dedicated geriatric specialist known for compassionate dementia care, fall-prevention planning, and family counseling.",
    img: "/assets/images/priya.jpg",
    badge: "Geriatric & Dementia Care",
  },
  {
    name: "Brother Rahul Verma",
    qual: "B.Sc Nursing, Certified Wound Specialist",
    exp: "8+ Years Experience",
    desc: "Specialized in post-surgical incision recovery, negative pressure wound therapy, and sterile surgical dressing protocols.",
    img: "/assets/images/rahul.jpg",
    badge: "Surgical & Advanced Wound Care",
  },
  {
    name: "Sister Divya Nair",
    qual: "Post-Basic B.Sc Nursing, Neonatal Certificate",
    exp: "6+ Years Experience",
    desc: "Gentle and attentive neonatal nursing officer specializing in premature infant care, phototherapy, and newborn monitoring.",
    img: "/assets/images/divya.jpg",
    badge: "Pediatric & Neonatal Care",
  },
];

export default function NurseCard() {
  return (
    <section className="cp-team">
      <div className="cp-team-inner">
        <span className="cp-team-pill">ELITE MEDICAL STAFF</span>
        <h2 className="cp-team-title">
          Meet Our <span className="cp-grad-text">Healthcare Professionals</span>
        </h2>
        <p className="cp-team-sub">
          Every nurse in our team is a certified, background-verified clinician committed to patient dignity and medical precision.
        </p>

        <div className="cp-team-grid">
          {team.map((t, i) => (
            <article key={t.name} className="cp-team-card" style={{ "--d": `${i * 0.1}s` }}>
              <div className="cp-team-img">
                <img src={t.img} alt={t.name} />
                <span className="cp-team-badge">{t.badge}</span>
              </div>
              <div className="cp-team-body">
                <h3>{t.name}</h3>
                <p className="cp-team-qual">🎓 {t.qual}</p>
                <p className="cp-team-exp">💼 {t.exp}</p>
                <p className="cp-team-desc">{t.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}