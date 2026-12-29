import React from 'react';
import { PhoneCall, Sparkles } from 'lucide-react';
import Button from '../../../../../components/Button/Button';
import { ROUTES } from '../../../../../app/config/routes';
import './HomeCta.css';

/** Closing call to action — book or call. */
export function HomeCta({ navigate }) {
  return (
    <section className="home-cta-section">
      <div className="container">
        <div className="home-cta-box">
          <div className="cta-left">
            <span className="cta-mini-tag">Immediate Care Consultation</span>
            <h2 className="cta-headline">Need Dedicated Nursing Care for Your Loved One?</h2>
            <p className="cta-sub">
              Our clinical supervisors are standing by 24/7 to formulate an individual care plan and assign the right registered nurse for your home.
            </p>
            <div className="cta-phone-highlight">
              <PhoneCall size={22} className="cta-phone-icon" />
              <div>
                <span>Call Our 24/7 Helpline:</span>
                <strong>+91 (022) 2854-9900</strong>
              </div>
            </div>
          </div>
    
          <div className="cta-right">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate(ROUTES.BOOK_APPOINTMENT)}
              className="cta-book-btn"
              icon={Sparkles}
              iconPosition="right"
            >
              Request Care Consultation
            </Button>
            <span className="cta-reassurance">No advance commitment required. Initial clinical intake is free.</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomeCta;
