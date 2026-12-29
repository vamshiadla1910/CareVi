import React from 'react';
import { SYMBOLS } from '../../../../../app/config/symbols';
import './ContactHero.css';

/** 1. Contact hero — title and quick contact pills. */
export function ContactHero() {
  return (
    <section className="contact-hero">
      <span className="contact-hero-pill">{SYMBOLS.DOT} We Reply Within 30 Minutes</span>
      <h1>Contact <span>CareVi</span></h1>
      <p>Talk to our care team — 24/7 support for home nursing, ICU & elderly care.</p>
      <div className="contact-hero-pills">
        <span>{SYMBOLS.SHIELD_EMOJI} 500+ Verified Nurses</span>
        <span>{SYMBOLS.BOLT} 30 Min Response</span>
        <span>{SYMBOLS.HEART_OUTLINE} Available 24 / 7</span>
      </div>
    </section>
  );
}

export default ContactHero;
