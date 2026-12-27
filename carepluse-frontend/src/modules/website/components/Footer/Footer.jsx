import { Fragment, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Phone, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { ROUTES } from '../../../../app/config/routes';
import { SYMBOLS } from '../../../../app/config/symbols';
import {
  FOOTER_CONTACT,
  FOOTER_LEGAL_LINKS,
  FOOTER_QUICK_LINKS,
  FOOTER_SERVICE_LINKS,
  FOOTER_SOCIAL_LINKS,
} from '../../data/footerData';
import FooterLegalModal from '../FooterLegalModal/FooterLegalModal';
import './Footer.css';

/* ================= FOOTER ================= */
function Footer() {
  const { pathname } = useLocation();
  const [legalType, setLegalType] = useState(null);

  const onLogoClick = () => {
    if (pathname === ROUTES.HOME || pathname === ROUTES.HOME_ALIAS) window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <footer className="cp-footer">
        <div className="cp-footer-wrap">
          <div className="cp-footer-grid">
            <div className="cp-col cp-brand">
              <Link to={ROUTES.HOME} className="cp-logo" onClick={onLogoClick} aria-label="CareVi – Home">
                <img src="/assets/images/carevi-logo.png" alt="CareVi - Care Today, Healthier Tomorrow" className="cp-logo-img" />
              </Link>
              <p>Premier clinical nursing consultancy dedicated to providing certified, compassionate, and doctor-coordinated nursing care at home and across healthcare institutions.</p>
              <div className="cp-badge"><ShieldCheck size={16} /> NABH &amp; ISO 9001:2015 Compliant Standards</div>
            </div>

            <div className="cp-col">
              <h4>Quick Links</h4>
              <ul>
                {FOOTER_QUICK_LINKS.map((link) => (
                  <li key={link.to}><Link to={link.to}>{link.label}</Link></li>
                ))}
              </ul>
            </div>

            <div className="cp-col">
              <h4>Our Nursing Services</h4>
              <ul>
                {FOOTER_SERVICE_LINKS.map((label) => (
                  <li key={label}><Link to={ROUTES.SERVICES}>{label}</Link></li>
                ))}
              </ul>
            </div>

            <div className="cp-col">
              <h4>Contact Information</h4>
              <div className="cp-contact"><Phone size={19} /><div><strong>{FOOTER_CONTACT.phone}</strong><small>{FOOTER_CONTACT.phoneSub}</small></div></div>
              <div className="cp-contact"><Mail size={19} /><div><strong>{FOOTER_CONTACT.email}</strong></div></div>
              <div className="cp-contact"><MapPin size={19} /><div><strong>{FOOTER_CONTACT.location}</strong></div></div>
              <div className="cp-social">
                <span>Follow Us:</span>
                {FOOTER_SOCIAL_LINKS.map((social) => (
                  <a key={social.label} href="#" aria-label={social.label}><b>{social.short}</b></a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="cp-bottom">
          <div className="cp-footer-wrap cp-bottom-inner">
            <span>{SYMBOLS.COPYRIGHT} 2026 CareVi. All rights reserved. Registered Healthcare Consultancy.</span>
            <span className="cp-bottom-links">
              {FOOTER_LEGAL_LINKS.map((legal, index) => (
                <Fragment key={legal.type}>
                  {index > 0 && <i>•</i>}
                  <button type="button" className="cp-legal-link" onClick={() => setLegalType(legal.type)}>{legal.label}</button>
                </Fragment>
              ))}
            </span>
          </div>
        </div>
      </footer>

      <FooterLegalModal type={legalType} onClose={() => setLegalType(null)} />
    </>
  );
}
export default Footer;
