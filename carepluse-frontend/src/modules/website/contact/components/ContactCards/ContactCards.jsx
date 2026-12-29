import React from 'react';
import { SYMBOLS } from '../../../../../app/config/symbols';
import './ContactCards.css';

/** 2. Ways to reach us — phone, email, visit and emergency cards. */
export function ContactCards() {
  return (
    <section className="contact-cards">
      <div className="contact-card">
        <div className="contact-card-icon">{SYMBOLS.PHONE}</div>
        <h3>Call Us</h3>
        <p className="contact-card-desc">Speak directly with our care coordinator for instant help and booking.</p>
        <p className="contact-card-main">+91 (022) 2854-9900</p>
        <p className="contact-card-sub">Emergency: <b>+91 98450 11999</b></p>
        <a className="contact-card-btn" href="tel:+9102228549900">{SYMBOLS.PHONE} Call Now</a>
      </div>
    
      <div className="contact-card">
        <div className="contact-card-icon">{SYMBOLS.EMAIL_EMOJI}</div>
        <h3>Email Us</h3>
        <p className="contact-card-desc">Send your care requirement, reports or questions — we reply fast.</p>
        <p className="contact-card-main">care@carepulsenursing.com</p>
        <p className="contact-card-sub">Response within <b>30 minutes</b></p>
        <a className="contact-card-btn" href="mailto:care@carepulsenursing.com">{SYMBOLS.EMAIL_EMOJI} Send Email</a>
      </div>
    
      <div className="contact-card">
        <div className="contact-card-icon">{SYMBOLS.LOCATION}</div>
        <h3>Visit Office</h3>
        <p className="contact-card-desc">Meet our team in person for consultation and care planning.</p>
        <p className="contact-card-main">Level 4, Medical Horizon Towers, Bandra Kurla Complex, Mumbai, MH - 400051</p>
        <p className="contact-card-sub"><b>Bandra Kurla Complex</b> • Mumbai</p>
        <a className="contact-card-btn" href="https://www.google.com/maps?q=Bandra+Kurla+Complex,+Mumbai" target="_blank" rel="noreferrer">{SYMBOLS.ARROW_UP_RIGHT} Get Directions</a>
      </div>
    
      <div className="contact-card">
        <div className="contact-card-icon">{SYMBOLS.CLOCK}</div>
        <h3>Working Hours</h3>
        <p className="contact-card-desc">Our nurses and support team are available round the clock.</p>
        <p className="contact-card-main">Open 24 / 7</p>
        <p className="contact-card-sub">Nurses available <b>Day & Night</b></p>
        {/* Same theme as the other card buttons; open 24/7, so it calls the round-the-clock line */}
        <a
          className="contact-card-btn"
          href="tel:+9102228549900"
          aria-label="Available now — call our 24/7 line"
        >
          {SYMBOLS.DOT} Available Now
        </a>
      </div>
    </section>
  );
}

export default ContactCards;
