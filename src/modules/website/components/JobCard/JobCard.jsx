import React from 'react';
import Card from '../../../../components/Shared/Card/Card';
import Button from '../../../../components/Button/Button';
import { Building2, MapPin, Award, Briefcase, IndianRupee, Send } from 'lucide-react';
import './JobCard.css';

const jobImages = [
  {
    keywords: ['critical', 'icu', 'intensive'],
    image: 'https://images.pexels.com/photos/7659568/pexels-photo-7659568.jpeg?auto=compress&cs=tinysrgb&w=900',
  },
  {
    keywords: ['geriatric', 'elderly', 'senior'],
    image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80',
  },
  {
    keywords: ['surgical', 'wound', 'post-operative'],
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=900&q=80',
  },
  {
    keywords: ['pediatric', 'neonatal', 'child'],
    image: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=900&q=80',
  },
  {
    keywords: ['infusion', 'phlebotomy'],
    image: 'https://images.pexels.com/photos/5214958/pexels-photo-5214958.jpeg?auto=compress&cs=tinysrgb&w=900',
  },
];

const getJobImage = (job) => {
  if (job.image) return job.image;

  const jobDetails = `${job.title} ${job.description}`.toLowerCase();
  return jobImages.find(({ keywords }) =>
    keywords.some((keyword) => jobDetails.includes(keyword))
  )?.image ||
    'https://images.pexels.com/photos/6129507/pexels-photo-6129507.jpeg?auto=compress&cs=tinysrgb&w=900';
};

export function JobCard({ job, onApply }) {
  return (
    <Card className="job-card" hoverable>
      <img
        className="job-card-image"
        src={getJobImage(job)}
        alt={`Nursing care for ${job.title}`}
        loading="lazy"
        decoding="async"
      />
      <div className="job-card-content">
        <div className="job-card-header">
          <div>
            <span className="job-type-badge">{job.type}</span>
            <h3 className="job-title">{job.title}</h3>
            <div className="job-org-row">
              <Building2 size={16} className="job-meta-icon" />
              <span className="job-org">{job.organization}</span>
            </div>
          </div>
        </div>

        <div className="job-meta-grid">
          <div className="job-meta-item">
            <MapPin size={15} className="job-meta-icon" />
            <span>{job.location}</span>
          </div>
          <div className="job-meta-item">
            <Award size={15} className="job-meta-icon" />
            <span>{job.qualification}</span>
          </div>
          <div className="job-meta-item">
            <Briefcase size={15} className="job-meta-icon" />
            <span>{job.experience}</span>
          </div>
          {job.salary && (
            <div className="job-meta-item job-salary-item">
              <IndianRupee size={15} className="job-meta-icon" />
              <span>{job.salary}</span>
            </div>
          )}
        </div>

        <p className="job-description">{job.description}</p>

        <div className="job-card-footer">
          <span className="job-posted-date">Posted on: {job.postedDate}</span>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onApply(job)}
            icon={Send}
            iconPosition="right"
          >
            Apply Now
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default JobCard;
