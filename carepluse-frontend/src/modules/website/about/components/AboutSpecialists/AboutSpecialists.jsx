import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HEALTHCARE_PROFESSIONALS } from '../../../../../services/mockData';
import './AboutSpecialists.css';
import SpecialistCard from '../SpecialistCard/SpecialistCard';
import { ROUTES } from '../../../../../app/config/routes';

/** 5. Our Clinical Team — Meet Our Expert Specialists. */
export function AboutSpecialists() {
  return (
    <section id="our-team" className="about-nurses-section section-padding" aria-labelledby="sp-title">
      <div className="container">
        <div className="sp-head">
          <h2 id="sp-title" className="sp-title">
            Meet Our
            <span>Expert Specialists</span>
          </h2>
          <div className="sp-head-right">
            <p>
              Our team of licensed nursing officers, clinical preceptors, and specialized healthcare providers is dedicated to personalized care.
            </p>
            <Link to={ROUTES.BOOK_APPOINTMENT} className="sp-arrow" aria-label="Book an appointment with our specialists">
              <ArrowRight size={22} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="sp-grid">
          {HEALTHCARE_PROFESSIONALS.map((person) => (
            <SpecialistCard key={person.id} person={person} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default AboutSpecialists;
