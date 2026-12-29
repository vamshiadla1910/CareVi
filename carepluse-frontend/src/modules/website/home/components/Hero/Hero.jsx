import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../../../components/Button/Button';
import { HeartHandshake, Clock, Award, ArrowRight, UserCheck } from 'lucide-react';
import './Hero.css';
import { ROUTES } from '../../../../../app/config/routes';

export function Hero() {
  const navigate = useNavigate();

  return (
    <section className="hero-section">
      {/* Background Image Only - Your Image */}
      <div className="hero-background-media">
        <img
          src="/assets/images/hero.jpg"
          alt="Certified nurse caring for elderly patient at home"
          className="hero-image"
        />
        <div className="hero-overlay" />
      </div>

      <div className="container hero-container">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="hero-badge-dot"></span>
            <span>Trusted Healthcare & Nursing Consultancy</span>
          </div>

          <h1 className="hero-title">
            Compassionate,<br />
            Certified &amp; Dedicated<br />
            <span>Nursing Care</span> at Your<br />
            Doorstep
          </h1>

          <p className="hero-description">
            We bridge the gap between clinical excellence and home comfort. From intensive ICU-level home monitoring and post-operative recovery to specialized elderly and palliative nursing, our registered healthcare professionals deliver dignified, doctor-aligned care 24/7.
          </p>

          <div className="hero-cta-group">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate(ROUTES.BOOK_APPOINTMENT)}
              icon={HeartHandshake}
              iconPosition="right"
              className="hero-primary-btn"
            >
              Get Nursing Assistance
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate(ROUTES.SERVICES)}
              className="hero-secondary-btn"
              icon={ArrowRight}
              iconPosition="right"
            >
              Explore Our Services
            </Button>
          </div>

          {/* Key Value Props Pill Row */}
          <div className="hero-trust-indicators">
            <div className="trust-pill">
              <UserCheck size={18} className="trust-icon" />
              <div>
                <strong>100% Verified</strong>
                <span>Registered Nurses</span>
              </div>
            </div>

            <div className="trust-pill">
              <Clock size={18} className="trust-icon" />
              <div>
                <strong>24/7 Rapid</strong>
                <span>Clinical Response</span>
              </div>
            </div>

            <div className="trust-pill">
              <Award size={18} className="trust-icon" />
              <div>
                <strong>NABH Aligned</strong>
                <span>Safety Protocols</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-bottom-line"></div>
    </section>
  );
}

export default Hero;