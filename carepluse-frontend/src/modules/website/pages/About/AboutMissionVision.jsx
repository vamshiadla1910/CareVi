import React from 'react';
import {
  Target,
  Eye,
  ShieldCheck,
  Home as HomeIcon,
  HeartHandshake,
  Award,
  Activity,
  Users
} from 'lucide-react';
import './AboutMissionVision.css';

const UNSPLASH = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const MISSION_VISION = [
  {
    icon: Target,
    tone: 'mission',
    eyebrow: 'Why we exist',
    title: 'Our Mission',
    image: '/assets/images/about-mission-home-care.jpg',
    imagePos: 'center top', // keep the nurse's head in frame when cropped
    alt: 'Nurse in gloves treating an elderly man in his living room at home',
    inset: UNSPLASH('1584432810601-6c7f27d2362b', 500),
    insetAlt: 'Nurse in uniform with a stethoscope',
    text: 'To provide certified, patient-centric, and medically rigorous nursing care within the safe comfort of home, empowering individuals to heal faster and live with dignity, comfort, and independence.',
    points: [
      { icon: ShieldCheck, label: 'Certified care' },
      { icon: HomeIcon, label: 'Recovery at home' },
      { icon: HeartHandshake, label: 'Dignity first' }
    ]
  },
  {
    icon: Eye,
    tone: 'vision',
    eyebrow: 'Where we are going',
    title: 'Our Vision',
    image: '/assets/images/about-vision-bedside-care.jpg',
    alt: 'Nurse checking the pulse of an elderly woman resting in her bedroom',
    inset: UNSPLASH('1551601651-2a8555f1a136', 500),
    insetAlt: 'Surgical team working together in an operating theatre',
    text: 'To be the most trusted, dependable, and clinically benchmarked nursing consultancy in the country, recognized for elevating healthcare standards and nurturing a community of world-class nursing professionals.',
    points: [
      { icon: Award, label: 'Most trusted' },
      { icon: Activity, label: 'Benchmarked' },
      { icon: Users, label: 'World-class team' }
    ]
  }
];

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
