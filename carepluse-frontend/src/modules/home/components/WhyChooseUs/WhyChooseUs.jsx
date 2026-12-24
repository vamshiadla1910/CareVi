import React from "react";
import "./WhyChooseUs.css";
import { WHY_CHOOSE_US as data } from '../../data/homeData';
import { SYMBOLS } from '../../../../app/config/symbols';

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
                {c.points.map((p) => <li key={p}><span>{SYMBOLS.CHECK}</span>{p}</li>)}
              </ul>
              <div className="cp-arrow">Explore {SYMBOLS.ARROW_RIGHT}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}