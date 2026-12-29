import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import './AboutCta.css';
import { ROUTES } from '../../../../../app/config/routes';

/** 6. Closing call to action — book an appointment or contact us. */
export function AboutCta() {
  return (
    <section className="about-cta" aria-labelledby="about-cta-title">
      <div className="container">
        <div className="about-cta-box">
          <div className="about-cta-text">
            <h2 id="about-cta-title">Need skilled nursing care for a loved one?</h2>
            <p>
              Speak with our care coordinators to plan in-home nursing, post-hospital recovery, or institutional staffing tailored to your needs.
            </p>
          </div>
          <div className="about-cta-actions">
            <Link to={ROUTES.BOOK_APPOINTMENT} className="about-cta-btn about-cta-btn--solid">
              Book an Appointment <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to={ROUTES.CONTACT} className="about-cta-btn about-cta-btn--outline">
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutCta;
