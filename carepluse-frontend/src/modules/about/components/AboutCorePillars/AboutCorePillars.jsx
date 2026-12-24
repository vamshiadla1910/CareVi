import React from 'react';
import './AboutCorePillars.css';
import { CORE_VALUES } from '../../data/aboutData';

/** 3. Core Pillars — intro on the left, 2×2 value cards on the right. */
export function AboutCorePillars() {
  return (
    <section className="acp-section section-padding" aria-labelledby="acp-title">
      <div className="container">
        <div className="acp">
          <div className="acp-intro">
            <span className="acp-badge">Core Pillars</span>
            <h2 id="acp-title" className="acp-title">
              The Values That Guide Our <span>Hands &amp; Hearts</span>
            </h2>
            <p className="acp-sub">
              At CarePulse, clinical competence is inseparable from sincere human empathy.
            </p>
            <ol className="acp-index" aria-label="Our four pillars">
              {CORE_VALUES.map((val, i) => (
                <li key={val.title}>
                  <span>0{i + 1}</span>
                  {val.title}
                </li>
              ))}
            </ol>
          </div>

          <ul className="acp-grid">
            {CORE_VALUES.map((val, i) => {
              const Icon = val.icon;
              // checkerboard: 1 & 4 teal, 2 & 3 blue
              const tone = i === 0 || i === 3 ? 'teal' : 'blue';
              return (
                <li key={val.title} className={`acp-card acp-card--${tone}`}>
                  <div className="acp-card-top">
                    <span className="acp-icon">
                      <Icon size={22} aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="acp-card-title">{val.title}</h3>
                  <p className="acp-card-text">{val.desc}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default AboutCorePillars;
