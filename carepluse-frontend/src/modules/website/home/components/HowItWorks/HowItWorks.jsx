import React from "react";
import "./HowItWorks.css";
import { HOW_IT_WORKS_STEPS as steps } from '../../data/homeData';
import { useRevealOnScroll } from '../../data/useRevealOnScroll';
import { SYMBOLS } from '../../../../../app/config/symbols';

export default function HowItWorks() {
  const { refs, visible } = useRevealOnScroll(steps.length);

  return (
    <section className="cp-how">
      <div className="cp-how-inner">
        <span className="cp-how-pill">{SYMBOLS.DOT} STREAMLINED PROCESS</span>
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