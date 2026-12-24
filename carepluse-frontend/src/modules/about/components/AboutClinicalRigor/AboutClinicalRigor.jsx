import React from 'react';
import { Quote } from 'lucide-react';
import './AboutClinicalRigor.css';
import { CLINICAL_RIGOR_IMAGE, CLINICAL_PROTOCOLS } from '../../data/aboutData';

/** 4. Clinical Rigor — photo + quote on the left, protocols on the right. */
export function AboutClinicalRigor() {
  return (
    <section className="cr section-padding" aria-labelledby="cr-title">
      <div className="container cr-layout">
        <figure className="cr-media">
          <div className="cr-photo">
            <img
              src={CLINICAL_RIGOR_IMAGE}
              alt="Nurse helping an elderly woman walk with a walker at home"
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption className="cr-quote">
            <Quote size={26} aria-hidden="true" className="cr-quote-icon" />
            <blockquote>
              <p>
                Our commitment is simple: every patient entrusted to our care receives the same uncompromising clinical vigilance and heartfelt warmth as our own family.
              </p>
            </blockquote>
            <cite>— Clinical Governing Board, CarePulse</cite>
          </figcaption>
        </figure>

        <div className="cr-content">
          <span className="cr-badge">Clinical Rigor</span>
          <h2 id="cr-title" className="cr-title">
            The Vital Importance of <span>Skilled Nursing</span>
          </h2>
          <p className="cr-lead">
            In acute recovery and chronic ailment management, untrained domestic care often overlooks early clinical red flags such as silent hypoxemia, wound dehiscence, micro-aspiration, or drug interactions.
          </p>

          <ul className="cr-list">
            {CLINICAL_PROTOCOLS.map(({ icon: Icon, title, text, tone }) => (
              <li key={title} className={`cr-item cr-item--${tone}`}>
                <span className="cr-item-icon">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <span className="cr-item-body">
                  <strong>{title}</strong>
                  <span>{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default AboutClinicalRigor;
