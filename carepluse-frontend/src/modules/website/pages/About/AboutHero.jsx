import React, { useCallback } from 'react';
import { ArrowRight, Home as HomeIcon, Activity, Users } from 'lucide-react';
import './AboutHero.css';

/* ---------- Hero config ---------- */
const HERO_IMAGE =
  'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=1400&q=80';
const HERO_IMAGE_FALLBACK =
  'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1400&q=80';

const HERO_AREAS = [
  { icon: HomeIcon, title: 'In-home nursing care', tone: 'teal' },
  { icon: Activity, title: 'ICU step-down interventions', tone: 'blue' },
  { icon: Users, title: 'Institutional nursing staffing', tone: 'teal' }
];

/** 1. About hero — teal split panel, diagonal photo, floating service strip. */
export function AboutHero() {
  const handleImgError = useCallback((e) => {
    if (e.currentTarget.src !== HERO_IMAGE_FALLBACK) e.currentTarget.src = HERO_IMAGE_FALLBACK;
  }, []);

  return (
    <section className="ath" aria-labelledby="about-hero-title">
      <div className="ath-split">
        {/* Teal panel */}
        <div className="ath-panel">
          <svg className="ath-ecg" viewBox="0 0 800 200" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M0 100 H220 L240 100 L255 40 L275 170 L295 20 L315 140 L330 100 H520 L540 100 L552 70 L568 130 L580 100 H800"
              fill="none"
              stroke="#fff"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div className="ath-content">
            <span className="ath-badge ath-up" style={{ animationDelay: '.05s' }}>
              About CarePulse
            </span>

            <h1 id="about-hero-title" className="ath-title">
              <span className="ath-up ath-line" style={{ animationDelay: '.15s' }}>
                Pioneering Compassionate,
              </span>
              <span className="ath-up ath-line" style={{ animationDelay: '.28s' }}>
                Professional
              </span>
              <span className="ath-up ath-line" style={{ animationDelay: '.41s' }}>
                Nursing <span className="ath-accent">Excellence</span>
              </span>
            </h1>

            <p className="ath-sub ath-up" style={{ animationDelay: '.55s' }}>
              Founded by clinical healthcare veterans, CarePulse Nursing Consultancy delivers comprehensive in-home nursing care, ICU step-down interventions, and institutional nursing staffing across premier healthcare ecosystems.
            </p>

            <div className="ath-ctas ath-up" style={{ animationDelay: '.68s' }}>
              <a href="#our-story" className="ath-btn ath-btn--solid">
                Our Story <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a href="#our-team" className="ath-btn ath-btn--outline">
                Meet Our Team
              </a>
            </div>
          </div>
        </div>

        {/* Photo with diagonal wipe */}
        <div className="ath-media">
          <div className="ath-wipe">
            <img
              className="ath-img"
              src={HERO_IMAGE}
              onError={handleImgError}
              alt="Nurse attending to a senior woman during a home care visit"
              fetchpriority="high"
              decoding="async"
            />
          </div>
        </div>
      </div>

      {/* Floating service strip */}
      <div className="ath-strip-wrap">
        <ul className="ath-strip ath-up" style={{ animationDelay: '.9s' }}>
          {HERO_AREAS.map(({ icon: Icon, title, tone }) => (
            <li key={title} className="ath-item">
              <span className={`ath-item-icon ath-item-icon--${tone}`}>
                <Icon size={22} aria-hidden="true" />
              </span>
              <span className="ath-item-title">{title}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default AboutHero;
