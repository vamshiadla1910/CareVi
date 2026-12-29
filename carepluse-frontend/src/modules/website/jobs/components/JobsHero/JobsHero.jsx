import React from 'react';
import { Briefcase, ArrowDown, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import Button from '../../../../../components/Button/Button';
import { ROUTES } from '../../../../../app/config/routes';
import { JOBS_HERO_CARDS as heroCarouselCards } from '../../data/jobsData';
import './JobsHero.css';

/** 1. Careers hero — heading, highlights and photo carousel. */
export function JobsHero({ activeCarouselCard, navigate, scrollToJobs, setActiveCarouselCard, setCarouselHovered, showNextCarouselCard, showPreviousCarouselCard }) {
  return (
    <section className="jobs-hero-section">
      <div className="container jobs-hero-content">
        <div className="jobs-hero-copy">
          <span className="section-badge">
            <Briefcase size={14} />
            Healthcare Careers
          </span>
          <h1 className="jobs-hero-title">Nursing Career Opportunities</h1>
          <p className="jobs-hero-sub">
            Join a premier network of healthcare providers. We offer rewarding career opportunities across intensive care home units, leading tertiary hospitals, and specialized clinical rehabilitation centers.
          </p>
    
          <div className="jobs-hero-actions">
            <Button
              variant="primary"
              size="lg"
              onClick={scrollToJobs}
              icon={ArrowDown}
              iconPosition="right"
            >
              Explore Open Jobs
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate(ROUTES.TRACK_APPLICATION)}>
              Track Application
            </Button>
          </div>
        </div>
    
        <div
          className="jobs-hero-carousel"
          role="region"
          aria-label="Featured nursing career stories"
          onMouseEnter={() => setCarouselHovered(true)}
          onMouseLeave={() => setCarouselHovered(false)}
        >
          <div className="jobs-carousel-stage">
            {heroCarouselCards.map((card, index) => {
              const relativePosition =
                (index - activeCarouselCard + heroCarouselCards.length) %
                heroCarouselCards.length;
              const position =
                relativePosition === 0
                  ? 0
                  : relativePosition === 1
                    ? 1
                    : relativePosition === heroCarouselCards.length - 1
                      ? 2
                      : 'hidden';
    
              return (
                <article
                  className={`jobs-carousel-card jobs-carousel-card--${position}`}
                  key={card.title}
                  aria-hidden={position === 'hidden'}
                >
                  <img
                    src={card.image}
                    alt={card.alt}
                    loading="eager"
                    decoding="async"
                    style={card.imagePos ? { objectPosition: card.imagePos } : undefined}
                  />
                  <div className="jobs-carousel-card-copy">
                    <span>{card.caption}</span>
                    <h2>{card.title}</h2>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="jobs-carousel-controls">
            <button
              type="button"
              className="jobs-carousel-arrow"
              onClick={showPreviousCarouselCard}
              aria-label="Show previous career story"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="jobs-carousel-dots" aria-label="Choose a career story">
              {heroCarouselCards.map((card, index) => (
                <button
                  type="button"
                  key={card.title}
                  className={`jobs-carousel-dot${index === activeCarouselCard ? ' is-active' : ''}`}
                  onClick={() => setActiveCarouselCard(index)}
                  aria-label={`Show ${card.title}`}
                  aria-current={index === activeCarouselCard ? 'true' : undefined}
                />
              ))}
            </div>
            <button
              type="button"
              className="jobs-carousel-arrow"
              onClick={showNextCarouselCard}
              aria-label="Show next career story"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
    
        {/* Perks Bar */}
        <div className="jobs-perks-row">
          <div className="perk-item">
            <CheckCircle2 size={16} />
            <span>Competitive Remuneration</span>
          </div>
          <div className="perk-item">
            <CheckCircle2 size={16} />
            <span>Health & Accidental Insurance</span>
          </div>
          <div className="perk-item">
            <CheckCircle2 size={16} />
            <span>Accredited Clinical Training</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default JobsHero;
