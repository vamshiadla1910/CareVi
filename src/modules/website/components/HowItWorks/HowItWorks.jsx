import React, { useEffect, useRef, useState } from "react";
import "./HowItWorks.css";

const steps = [
  {
    no: "01",
    tag: "NEW REQUEST",
    title: "Submit Your Request",
    desc: "Fill our simple online contact form with patient condition, doctor recommendations, and requested shift timings.",
    icon: "📋",
  },
  {
    no: "02",
    tag: "CONTACTED",
    title: "Admin Contacts You",
    desc: "Our clinical supervisor calls you within 30 minutes to review diagnosis, assess medical supplies, and understand home setup.",
    icon: "📞",
  },
  {
    no: "03",
    tag: "CONFIRMED",
    title: "Confirmation",
    desc: "Once clinical parameters and shift details are finalized, the consultation schedule is officially confirmed.",
    icon: "✅",
  },
  {
    no: "04",
    tag: "ASSIGNED TO AGENT",
    title: "Nurse Assignment",
    desc: "A licensed, credentialed nursing officer matching the specific clinical specialty is allocated and dispatched to your residence.",
    icon: "👩‍⚕️",
  },
];

/** Reveal each step when it scrolls into view (once). Shows everything at once if IntersectionObserver is missing. */
function useRevealOnScroll(count) {
  const refs = useRef([]);
  const [visible, setVisible] = useState(() => new Array(count).fill(false));

  useEffect(() => {
    const els = refs.current.filter(Boolean);
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setVisible(new Array(count).fill(true));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const i = Number(entry.target.dataset.step);
          setVisible((prev) => (prev[i] ? prev : prev.map((v, k) => (k === i ? true : v))));
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [count]);

  return { refs, visible };
}

export default function HowItWorks() {
  const { refs, visible } = useRevealOnScroll(steps.length);

  return (
    <section className="cp-how">
      <div className="cp-how-inner">
        <span className="cp-how-pill">● STREAMLINED PROCESS</span>
        <h2 className="cp-how-title">
          How Our Nursing Care <span className="cp-grad-text">Works</span>
        </h2>
        <p className="cp-how-sub">
          From initial enquiry to bedside care, our structured clinical protocol ensures safety,
          accuracy, and peace of mind at every step.
        </p>

        <div className="cp-how-wrap">
          <svg className="cp-how-line" viewBox="0 0 1200 110" fill="none" preserveAspectRatio="none">
            <path
              d="M10 55 C 160 5, 280 105, 430 55 S 700 5, 860 55 S 1080 105, 1190 55"
              stroke="#2563EB"
              strokeWidth="2.2"
              strokeDasharray="8 8"
              strokeLinecap="round"
            />
          </svg>

          <div className="cp-how-grid">
            {steps.map((s, i) => (
              <article
                key={s.no}
                ref={(el) => { refs.current[i] = el; }}
                data-step={i}
                className={`cp-how-card ${i % 2 === 1 ? "cp-down" : "cp-up"}${visible[i] ? " is-in" : ""}`}
                style={{ "--d": `${i * 0.15}s` }}
              >
                <div className="cp-how-top">
                  <span className="cp-how-no">{s.no}</span>
                  <span className="cp-how-icon">{s.icon}</span>
                </div>
                <p className="cp-how-tag">{s.tag}</p>
                <h3>{s.title}</h3>
                <p className="cp-how-desc">{s.desc}</p>
                <span className="cp-how-bar"></span>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}