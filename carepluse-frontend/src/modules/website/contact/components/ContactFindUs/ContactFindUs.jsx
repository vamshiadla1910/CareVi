import React from 'react';
import { SYMBOLS } from '../../../../../app/config/symbols';
import './ContactFindUs.css';

/** 3. Find us — map and address. */
export function ContactFindUs() {
  return (
    <section className="contact-bottom">
      <div className="find-card">
        <h2>Find Us Easily</h2>
        <p className="find-sub">Located in the heart of Mumbai — easy to reach by metro & cab.</p>
        <div className="map-box">
          <iframe title="CareVi Location" src="https://www.google.com/maps?q=Bandra+Kurla+Complex,+Mumbai&output=embed" loading="lazy" />
          <div className="map-popup">
            <b>Bandra Kurla Complex</b>
            <p>Bandra Kurla Complex, Bandra East,<br />Mumbai, Maharashtra, India</p>
            <span>No reviews</span>
            <div className="map-popup-btns">
              <a href="https://www.google.com/maps?q=Bandra+Kurla+Complex,+Mumbai" target="_blank" rel="noreferrer">{SYMBOLS.ARROW_UP_RIGHT} Open in Maps</a>
              <span>{SYMBOLS.DIAMOND}</span>
            </div>
          </div>
        </div>
        <div className="find-info">
          <p>{SYMBOLS.LOCATION} Bandra Kurla Complex, Mumbai</p>
          <p>{SYMBOLS.PHONE} +91 (022) 2854-9900</p>
          <p>{SYMBOLS.CLOCK} Open 24 / 7 — All Days</p>
        </div>
      </div>
    </section>
  );
}

export default ContactFindUs;
