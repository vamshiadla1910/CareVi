import React from "react";
import "./WhyChooseUs.css";

const data = [
  {
    icon: "◉",
    title: "Professional Nurses",
    desc: "Certified and highly trained nursing professionals delivering safe home healthcare.",
    points: ["Council Verified", "ACLS / BLS Certified", "Continuous Education"],
  },
  {
    icon: "◈",
    title: "Reliable Assistance",
    desc: "Dependable nursing coverage with emergency backup and punctual attendance.",
    points: ["Guaranteed Attendance", "Rapid Replacement", "Equipment Ready"],
  },
  {
    icon: "♥",
    title: "Patient Care",
    desc: "Personalized care plans focused on recovery, comfort and medical support.",
    points: ["Custom Plans", "Daily Monitoring", "Family Updates"],
    active: true,
  },
  {
    icon: "☎",
    title: "24/7 Support",
    desc: "Round-the-clock coordination managed by experienced nursing supervisors.",
    points: ["Instant Support", "Doctor Coordination", "Quality Audits"],
  },
];

export default function WhyChooseUs() {
  return (
    <section className="cp-why">
      <div className="cp-why-inner">
        <span className="cp-pill">WHY CHOOSE CARE PULSE</span>
        <h2 className="cp-main-title">
          Setting the Benchmark in <span className="cp-grad-text">Clinical Nursing</span>
        </h2>
        <p className="cp-sub">We combine hospital-level clinical expertise with compassionate care to create a safer healing environment at home.</p>

        <div className="cp-grid cp-grid-4">
          {data.map((c, i) => (
            <article className={`cp-card ${c.active ? "is-active" : ""}`} style={{ "--d": `${i * 0.12}s` }} key={c.title}>
              <div className="cp-top-line"></div>
              <div className="cp-icon">{c.icon}</div>
              <h3><span className="cp-grad-text">{c.title}</span></h3>
              <p>{c.desc}</p>
              <ul>
                {c.points.map((p) => <li key={p}><span>✓</span>{p}</li>)}
              </ul>
              <div className="cp-arrow">Explore →</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}