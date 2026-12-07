import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Phone, Mail, MapPin, ShieldCheck, Activity } from "lucide-react";
import "./Footer.css";

function Footer() {
  const { pathname } = useLocation();

  // Same as the navbar logo: go to Home. Already on Home → glide back to the top.
  const onLogoClick = () => {
    if (pathname === "/" || pathname === "/home") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="cp-footer">
      <div className="cp-footer-wrap">
        <div className="cp-footer-grid">

          {/* 1 - BRAND */}
          <div className="cp-col cp-brand">
            <Link to="/" className="cp-logo" onClick={onLogoClick} aria-label="CarePulse Nursing Consultancy – Home">
              <span className="cp-logo-icon"><Activity size={26} /></span>
              <div><strong>CarePulse</strong><small>NURSING CONSULTANCY</small></div>
            </Link>
            <p>Premier clinical nursing consultancy dedicated to providing certified, compassionate, and doctor-coordinated nursing care at home and across healthcare institutions.</p>
            <div className="cp-badge"><ShieldCheck size={16} /> NABH &amp; ISO 9001:2015 Compliant Standards</div>
          </div>

          {/* 2 - QUICK LINKS */}
          <div className="cp-col">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/book-appointment">Book Appointment</Link></li>
              <li><Link to="/admin">Admin Dashboard</Link></li>
            </ul>
          </div>

          {/* 3 - SERVICES */}
          <div className="cp-col">
            <h4>Our Nursing Services</h4>
            <ul>
              <li><Link to="/services">Post-Surgical &amp; Wound Management</Link></li>
              <li><Link to="/services">ICU &amp; High-Dependency Home Care</Link></li>
              <li><Link to="/services">Elderly &amp; Geriatric Nursing Care</Link></li>
              <li><Link to="/services">Palliative &amp; Hospice Support</Link></li>
              <li><Link to="/services">Pediatric &amp; Neonatal Specialized Care</Link></li>
              <li><Link to="/services">Infusion &amp; IV Antibiotic Therapy</Link></li>
            </ul>
          </div>

          {/* 4 - CONTACT */}
          <div className="cp-col">
            <h4>Contact Information</h4>
            <div className="cp-contact">
              <Phone size={19} />
              <div><strong>+91 (022) 2854-9900</strong><small>24/7 Clinical Emergency Line</small></div>
            </div>
            <div className="cp-contact">
              <Mail size={19} />
              <div><strong>care@carepulse.in</strong></div>
            </div>
            <div className="cp-contact">
              <MapPin size={19} />
              <div><strong>Hyderabad, Telangana, India</strong></div>
            </div>
            <div className="cp-social">
              <span>Follow Us:</span>
              <a href="#" aria-label="Facebook"><b>f</b></a>
              <a href="#" aria-label="Instagram"><b>IG</b></a>
              <a href="#" aria-label="Linkedin"><b>in</b></a>
            </div>
          </div>

        </div>
      </div>

      <div className="cp-bottom">
        <div className="cp-footer-wrap cp-bottom-inner">
          <span>© 2026 CarePulse. All rights reserved. Registered Healthcare Consultancy.</span>
          <span className="cp-bottom-links"><Link to="/">Patient Privacy Policy</Link> <i>•</i> <Link to="/">Clinical Governance</Link> <i>•</i> <Link to="/">Terms of Service</Link></span>
        </div>
      </div>
    </footer>
  );
}
export default Footer;