import React, { useState } from "react";
import "./Contact.css";
import {
  Phone, Mail, MapPin, Clock,
  Send, User, MessageSquare, CheckCircle2, Navigation, ShieldCheck, Zap, HeartPulse
} from "lucide-react";

const Contact = () => {
  const [form, setForm] = useState({ name: "", phone: "", service: "Home Nursing", message: "" });
  const [sent, setSent] = useState(false);
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.message) return;
    setSent(true);
    setTimeout(() => setSent(false), 4000);
    setForm({ name: "", phone: "", service: "Home Nursing", message: "" });
  };

  return (
    <div className="contact-page">
      {/* ===== TOP HERO - SAME NAVBAR SIZE ===== */}
      <section className="contact-hero">
        <div className="hero-circle c1"></div>
        <div className="hero-circle c2"></div>
        <div className="hero-circle c3"></div>
        <div className="container contact-hero-inner">
          <span className="contact-badge"><span className="badge-dot"></span> We Reply Within 30 Minutes</span>
          <h1>Contact <span>CarePulse</span></h1>
          <p>Talk to our care team — 24/7 support for home nursing, ICU & elderly care.</p>
          <div className="hero-stats">
            <span><ShieldCheck size={17} /> 500+ Verified Nurses</span>
            <span><Zap size={17} /> 30 Min Response</span>
            <span><HeartPulse size={17} /> Available 24 / 7</span>
          </div>
        </div>
      </section>

      {/* ===== INFO CARDS - SAME NAVBAR SIZE ===== */}
      <section className="contact-info">
        <div className="container">
          <div className="contact-info-grid">
            <div className="contact-card phone">
              <div className="contact-icon"><Phone size={26} /></div>
              <h3>Call Us</h3>
              <p>Speak directly with our care coordinator for instant help and booking.</p>
              <div className="contact-body">
                <div className="contact-main">+91 (022) 2854-9900</div>
                <span className="contact-sub">Emergency: <b>+91 98450 11999</b></span>
              </div>
              <a href="tel:+9102228549900" className="contact-btn"><Phone size={17} /> Call Now</a>
            </div>

            <div className="contact-card email">
              <div className="contact-icon"><Mail size={26} /></div>
              <h3>Email Us</h3>
              <p>Send your care requirement, reports or questions — we reply fast.</p>
              <div className="contact-body">
                <div className="contact-main">care@carepulsenursing.com</div>
                <span className="contact-sub">Response within <b>30 minutes</b></span>
              </div>
              <a href="mailto:care@carepulsenursing.com" className="contact-btn"><Mail size={17} /> Send Email</a>
            </div>

            <div className="contact-card office">
              <div className="contact-icon"><MapPin size={26} /></div>
              <h3>Visit Office</h3>
              <p>Meet our team in person for consultation and care planning.</p>
              <div className="contact-body">
                <div className="contact-main">Level 4, Medical Horizon Towers, Bandra Kurla Complex, Mumbai, MH - 400051</div>
                <span className="contact-sub"><b>Bandra Kurla Complex</b> • Mumbai</span>
              </div>
              <a href="https://www.google.com/maps/search/?api=1&query=Bandra+Kurla+Complex+Mumbai" target="_blank" rel="noreferrer" className="contact-btn"><Navigation size={17} /> Get Directions</a>
            </div>

            <div className="contact-card hours">
              <div className="contact-icon"><Clock size={26} /></div>
              <h3>Working Hours</h3>
              <p>Our nurses and support team are available round the clock.</p>
              <div className="contact-body">
                <div className="contact-main">Open 24 / 7</div>
                <span className="contact-sub">Nurses available <b>Day & Night</b></span>
              </div>
              <div className="contact-pill"><span className="live-dot"></span> Available Now</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FORM + MAP - SAME NAVBAR SIZE ===== */}
      <section className="contact-form-section">
        <div className="container">
          <div className="contact-form-grid">
            <form className="contact-form" onSubmit={handleSubmit}>
              <h2>Request a Callback</h2>
              <p className="form-sub">Fill this form — our team will call you back within 30 minutes.</p>
              <label>Full Name *</label>
              <div className="input-box"><User size={18} /><input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Enter your name" required /></div>
              <label>Phone Number *</label>
              <div className="input-box"><Phone size={18} /><input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="Enter phone number" required /></div>
              <label>Service Needed</label>
              <select name="service" value={form.service} onChange={handleChange}>
                <option>Home Nursing</option><option>ICU Care</option><option>Elderly Care</option><option>Palliative Care</option><option>Wound Care</option><option>Post-Surgery Care</option>
              </select>
              <label>Your Message *</label>
              <div className="input-box"><MessageSquare size={18} /><textarea name="message" value={form.message} onChange={handleChange} placeholder="Tell us what care you need..." rows="4" required /></div>
              <button type="submit" className="contact-submit"><Send size={18} /> Request Callback</button>
              {sent && <div className="contact-success"><CheckCircle2 size={18} /> Request Sent! We will call you back soon.</div>}
            </form>

            <div className="contact-map-card">
              <h3>Find Us Easily</h3>
              <p>Located in the heart of Mumbai — easy to reach by metro & cab.</p>
              <div className="map-wrap">
                <iframe title="CarePulse Location" src="https://www.google.com/maps?q=Bandra%20Kurla%20Complex%20Mumbai&output=embed" loading="lazy" />
              </div>
              <div className="map-mini">
                <span><MapPin size={17} /> Bandra Kurla Complex, Mumbai</span>
                <span><Phone size={17} /> +91 (022) 2854-9900</span>
                <span><Clock size={17} /> Open 24 / 7 — All Days</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
export default Contact;