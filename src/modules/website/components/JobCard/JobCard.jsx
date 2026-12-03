import React from 'react';
import {
  Building2,
  MapPin,
  GraduationCap,
  Briefcase,
  Wallet,
  ArrowRight,
  CalendarDays,
  HeartPulse,
  HandHeart,
  Bandage,
  Baby,
  Syringe,
  Stethoscope,
} from 'lucide-react';
import './JobCard.css';

/** Pick a specialty icon from the job title/description */
const SPECIALTIES = [
  { keywords: ['critical', 'icu', 'intensive'], icon: HeartPulse },
  { keywords: ['geriatric', 'elderly', 'senior'], icon: HandHeart },
  { keywords: ['surgical', 'wound', 'post-operative'], icon: Bandage },
  { keywords: ['pediatric', 'neonatal', 'child'], icon: Baby },
  { keywords: ['infusion', 'phlebotomy', 'iv '], icon: Syringe },
];

const getSpecialtyIcon = (job) => {
  const text = `${job.title} ${job.description}`.toLowerCase();
  return SPECIALTIES.find(({ keywords }) => keywords.some((k) => text.includes(k)))?.icon || Stethoscope;
};

/** "2026-11-10" → "10 Nov 2026" (falls back to the raw value) */
const formatDate = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export function JobCard({ job, onApply }) {
  const Icon = getSpecialtyIcon(job);

  return (
    <article className="jc">
      <div className="jc-side">
        <span className="jc-icon" aria-hidden="true">
          <Icon size={34} />
        </span>
        <span className="jc-type">{job.type}</span>
      </div>

      <div className="jc-main">
        <h3 className="jc-title">{job.title}</h3>
        <p className="jc-org">
          <Building2 size={15} aria-hidden="true" />
          <span>{job.organization}</span>
        </p>
        <p className="jc-desc">{job.description}</p>
        <ul className="jc-meta" aria-label="Job details">
          <li><MapPin size={16} aria-hidden="true" /> {job.location}</li>
          <li><GraduationCap size={16} aria-hidden="true" /> {job.qualification}</li>
          <li><Briefcase size={16} aria-hidden="true" /> {job.experience}</li>
        </ul>
      </div>

      <div className="jc-end">
        {job.salary && (
          <p className="jc-salary">
            <span><Wallet size={15} aria-hidden="true" /> Salary</span>
            <strong>{job.salary}</strong>
          </p>
        )}
        <button
          type="button"
          className="jc-apply"
          onClick={() => onApply(job)}
          aria-label={`Apply Now for ${job.title}`}
        >
          Apply Now <ArrowRight size={16} aria-hidden="true" />
        </button>
        <span className="jc-date">
          <CalendarDays size={14} aria-hidden="true" /> Posted {formatDate(job.postedDate)}
        </span>
      </div>
    </article>
  );
}

export default JobCard;
