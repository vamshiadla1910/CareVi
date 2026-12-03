import React from "react";
import ContactReviews from "../../components/ContactReviews/ContactReviews";
import "./Contact.css";


export default function Contact() {
  return (
    <div className="contact-page">

      {/* TOP */}
      <section className="contact-hero">
        <span className="contact-hero-pill">● We Reply Within 30 Minutes</span>
        <h1>Contact <span>CarePulse</span></h1>
        <p>Talk to our care team — 24/7 support for home nursing, ICU & elderly care.</p>
        <div className="contact-hero-pills">
          <span>🛡️ 500+ Verified Nurses</span>
          <span>⚡ 30 Min Response</span>
          <span>♡ Available 24 / 7</span>
        </div>
      </section>

      {/* 4 CARDS */}
      <section className="contact-cards">
        <div className="contact-card">
          <div className="contact-card-icon">📞</div>
          <h3>Call Us</h3>
          <p className="contact-card-desc">Speak directly with our care coordinator for instant help and booking.</p>
          <p className="contact-card-main">+91 (022) 2854-9900</p>
          <p className="contact-card-sub">Emergency: <b>+91 98450 11999</b></p>
          <a className="contact-card-btn" href="tel:+9102228549900">📞 Call Now</a>
        </div>

        <div className="contact-card">
          <div className="contact-card-icon">✉️</div>
          <h3>Email Us</h3>
          <p className="contact-card-desc">Send your care requirement, reports or questions — we reply fast.</p>
          <p className="contact-card-main">care@carepulsenursing.com</p>
          <p className="contact-card-sub">Response within <b>30 minutes</b></p>
          <a className="contact-card-btn" href="mailto:care@carepulsenursing.com">✉️ Send Email</a>
        </div>

        <div className="contact-card">
          <div className="contact-card-icon">📍</div>
          <h3>Visit Office</h3>
          <p className="contact-card-desc">Meet our team in person for consultation and care planning.</p>
          <p className="contact-card-main">Level 4, Medical Horizon Towers, Bandra Kurla Complex, Mumbai, MH - 400051</p>
          <p className="contact-card-sub"><b>Bandra Kurla Complex</b> • Mumbai</p>
          <a className="contact-card-btn" href="https://www.google.com/maps?q=Bandra+Kurla+Complex,+Mumbai" target="_blank" rel="noreferrer">↗ Get Directions</a>
        </div>

        <div className="contact-card">
          <div className="contact-card-icon">🕒</div>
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
            ● Available Now
          </a>
        </div>
      </section>

      {/* BOTTOM - LEFT FORM REMOVED, ONLY FIND US EASILY */}
      <section className="contact-bottom">
        <div className="find-card">
          <h2>Find Us Easily</h2>
          <p className="find-sub">Located in the heart of Mumbai — easy to reach by metro & cab.</p>
          <div className="map-box">
            <iframe title="CarePulse Location" src="https://www.google.com/maps?q=Bandra+Kurla+Complex,+Mumbai&output=embed" loading="lazy" />
            <div className="map-popup">
              <b>Bandra Kurla Complex</b>
              <p>Bandra Kurla Complex, Bandra East,<br />Mumbai, Maharashtra, India</p>
              <span>No reviews</span>
              <div className="map-popup-btns">
                <a href="https://www.google.com/maps?q=Bandra+Kurla+Complex,+Mumbai" target="_blank" rel="noreferrer">↗ Open in Maps</a>
                <span>◆</span>
              </div>
            </div>
          </div>
          <div className="find-info">
            <p>📍 Bandra Kurla Complex, Mumbai</p>
            <p>📞 +91 (022) 2854-9900</p>
            <p>🕒 Open 24 / 7 — All Days</p>
          </div>
        </div>
      </section>

      <ContactReviews />

    </div>
  );
}