import React from 'react';
import './AboutMissionVision.css';
import { MISSION_VISION } from '../../data/aboutData';

/** 2. Our Mission & Our Vision — two half-photo / half-text cards. */
export function AboutMissionVision() {
  return (
    <section id="our-story" className="mission-vision-section section-padding" aria-labelledby="mv-title">
      <div className="container">
        {/* heading for screen readers / document outline; the cards carry the visual titles */}
        <h2 id="mv-title" className="about-sr-only">Our Mission and Vision</h2>

        <div className="mv-stack">
          {MISSION_VISION.map((item, i) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className={`mv2 mv2--${item.tone}${i % 2 ? ' mv2--reverse' : ''}`}
              >
                <div className="mv2-media">
                  <div className="mv2-photo">
                    <img src={item.image} alt={item.alt} loading="lazy" decoding="async" style={item.imagePos ? { objectPosition: item.imagePos } : undefined} />
                  </div>
                  <div className="mv2-inset">
                    <img src={item.inset} alt={item.insetAlt} loading="lazy" decoding="async" />
                  </div>
                </div>

                <div className="mv2-body">
                  <span className="mv2-eyebrow">
                    <span className="mv2-num">0{i + 1}</span>
                    {item.eyebrow}
                  </span>
                  <h3 className="mv2-title">
                    <span className="mv2-title-icon">
                      <Icon size={24} aria-hidden="true" />
                    </span>
                    {item.title}
                  </h3>
                  <p className="mv2-text">{item.text}</p>
                  <ul className="mv2-points">
                    {item.points.map(({ icon: PIcon, label }) => (
                      <li key={label} className="mv2-point">
                        <span className="mv2-point-icon">
                          <PIcon size={20} aria-hidden="true" />
                        </span>
                        {label}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default AboutMissionVision;
