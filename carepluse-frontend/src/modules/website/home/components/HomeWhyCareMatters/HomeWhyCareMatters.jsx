import React from 'react';
import { Heart, CheckCircle2 } from 'lucide-react';
import { SYMBOLS } from '../../../../../app/config/symbols';
import './HomeWhyCareMatters.css';

/** Why nursing care matters — reasons and image layout. */
export function HomeWhyCareMatters() {
  return (
    <section className="why-care-matters-section">
      <div className="why-container">
        <div className="matters-layout">
          <div className="matters-image-col">
            <div className="matters-image-frame">
              <img
                src="/assets/images/why-nursing.jpg"
                alt="Compassionate nurse caring for patient"
                className="matters-img"
                loading="lazy"
              />
              <div className="matters-stat-badge">
                <Heart size={20} className="matters-heart-icon" />
                <div>
                  <strong>99.4%</strong>
                  <span>Patient Recovery &amp; Family Satisfaction Rate</span>
                </div>
              </div>
              <span className="matters-float-dot dot-1"></span>
              <span className="matters-float-dot dot-2"></span>
            </div>
          </div>
    
          <div className="matters-content-col">
            <span className="section-badge">{SYMBOLS.DOT} CLINICAL INSIGHT</span>
            <h2 className="section-title">
              Why Professional Nursing Care <span className="grad-text">Matters</span>
            </h2>
            <p className="matters-intro">
              Healing does not conclude at hospital discharge. The transitional period is critical to avoiding complications, preventing hospital readmissions, and promoting emotional well-being.
            </p>
    
            <div className="matters-points">
              <div className="matters-point" style={{ "--d": "0s" }}>
                <div className="matters-check">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <h4>Reduced Hospital-Acquired Infections</h4>
                  <p>Recovering at home with sterile nursing protocols drastically minimizes exposure to drug-resistant pathogens prevalent in hospital wards.</p>
                </div>
              </div>
    
              <div className="matters-point" style={{ "--d": "0.15s" }}>
                <div className="matters-check">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <h4>Individualized One-on-One Attention</h4>
                  <p>Unlike crowded hospital floors where one nurse monitors 6 to 10 patients, our dedicated nurses give 100% undivided focus to your loved one.</p>
                </div>
              </div>
    
              <div className="matters-point" style={{ "--d": "0.3s" }}>
                <div className="matters-check">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <h4>Preserving Patient Dignity &amp; Emotional Comfort</h4>
                  <p>Being surrounded by family, familiar routines, and favorite meals accelerates neuro-rehabilitation and psychological resilience.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomeWhyCareMatters;
