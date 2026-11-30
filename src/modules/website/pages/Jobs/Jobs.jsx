import React, { useState, useEffect } from 'react';
import JobCard from '../../components/JobCard/JobCard';
import JobApplicationModal from '../../components/JobApplicationModal/JobApplicationModal';
import Button from '../../../../components/Button/Button';
import { getJobs } from '../../../../services/jobService';
import {
  Briefcase,
  CheckCircle2,
  ArrowDown,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import './Jobs.css';

const heroCarouselCards = [
  {
    title: 'Care with purpose',
    caption: 'Make every shift matter',
    image: 'https://images.pexels.com/photos/7659568/pexels-photo-7659568.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: "Nurse checking a patient's blood pressure during a consultation",
  },
  {
    title: 'Clinical excellence',
    caption: 'Grow your expertise',
    image: 'https://images.pexels.com/photos/5214958/pexels-photo-5214958.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Doctor reviewing a patient chart',
  },
  {
    title: 'Stronger together',
    caption: 'Join a team that cares',
    image: 'https://images.pexels.com/photos/6129507/pexels-photo-6129507.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Healthcare team standing together in a hospital',
  },
  {
    title: 'Supportive teams',
    caption: 'Find your people',
    image: 'https://images.pexels.com/photos/5327585/pexels-photo-5327585.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Nurse in clinical attire with a stethoscope',
  },
  {
    title: 'Room to grow',
    caption: 'Build your next chapter',
    image: 'https://images.pexels.com/photos/8460157/pexels-photo-8460157.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Doctor in blue scrubs in a clinical setting',
  },
];

export function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJobForApply, setSelectedJobForApply] = useState(null);
  const [activeCarouselCard, setActiveCarouselCard] = useState(0);
  const [carouselHovered, setCarouselHovered] = useState(false);

  const fetchJobListings = async () => {
    setLoading(true);
    try {
      const data = await getJobs();
      setJobs(data);
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobListings();
  }, []);

  useEffect(() => {
    if (carouselHovered || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const timerId = window.setInterval(() => {
      setActiveCarouselCard((current) => (current + 1) % heroCarouselCards.length);
    }, 2400);

    return () => window.clearInterval(timerId);
  }, [carouselHovered]);

  const scrollToJobs = () => {
    const el = document.getElementById('jobs-listing-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const showPreviousCarouselCard = () => {
    setActiveCarouselCard((current) =>
      (current - 1 + heroCarouselCards.length) % heroCarouselCards.length
    );
  };

  const showNextCarouselCard = () => {
    setActiveCarouselCard((current) => (current + 1) % heroCarouselCards.length);
  };

  return (
    <div className="jobs-portal-page">
      {/* 1. Hero Section */}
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
                    <img src={card.image} alt={card.alt} loading="eager" decoding="async" />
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

      {/* 2. Jobs Listing Section */}
      <section id="jobs-listing-section" className="jobs-main-section section-padding">
        <div className="container">
          {/* Results Count */}
          <div className="jobs-meta-header">
            <span>
              Showing <strong>{jobs.length}</strong> active nursing vacancy listings
            </span>
          </div>

          {/* Job Cards Grid */}
          {loading ? (
            <div className="jobs-loading">Loading career vacancies...</div>
          ) : jobs.length > 0 ? (
            <div className="jobs-cards-grid">
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onApply={(targetJob) => setSelectedJobForApply(targetJob)}
                />
              ))}
            </div>
          ) : (
            <div className="no-jobs-found">
              <Briefcase size={48} className="no-jobs-icon" />
              <h3>No jobs found matching your criteria</h3>
              <p>Check back soon for new nursing career opportunities.</p>
            </div>
          )}
        </div>
      </section>

      {/* 3. Job Application Modal */}
      {selectedJobForApply && (
        <JobApplicationModal
          isOpen={Boolean(selectedJobForApply)}
          onClose={() => setSelectedJobForApply(null)}
          job={selectedJobForApply}
        />
      )}
    </div>
  );
}

export default Jobs;
