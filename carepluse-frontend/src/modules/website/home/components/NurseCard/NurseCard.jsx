import React from "react";
import "./NurseCard.css";
import { NURSE_TEAM as team } from '../../data/homeData';
import { SYMBOLS } from '../../../../../app/config/symbols';

export default function NurseCard() {
  return (
    <section className="cp-team">
      <div className="cp-team-inner">
        <span className="cp-team-pill">ELITE MEDICAL STAFF</span>
        <h2 className="cp-team-title">
          Meet Our <span className="cp-grad-text">Healthcare Professionals</span>
        </h2>
        <p className="cp-team-sub">
          Every nurse in our team is a certified, background-verified clinician committed to patient dignity and medical precision.
        </p>

        <div className="cp-team-grid">
          {team.map((t, i) => (
            <article key={t.name} className="cp-team-card" style={{ "--d": `${i * 0.1}s` }}>
              <div className="cp-team-img">
                <img src={t.img} alt={t.name} />
                <span className="cp-team-badge">{t.badge}</span>
              </div>
              <div className="cp-team-body">
                <h3>{t.name}</h3>
                <p className="cp-team-qual">{SYMBOLS.GRADUATION} {t.qual}</p>
                <p className="cp-team-exp">{SYMBOLS.BRIEFCASE} {t.exp}</p>
                <p className="cp-team-desc">{t.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}