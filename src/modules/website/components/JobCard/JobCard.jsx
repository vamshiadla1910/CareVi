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

/** "Full-time" → "full", "Part-time" → "part", "Contract / Per-Visit" → "contract" */
const getTypeTone = (type = '') => {
  const t = type.toLowerCase();
  if (t.includes('part')) return 'part';
  if (t.includes('contract') || t.includes('visit')) return 'contract';
  return 'full';
};

/** "2026-11-10" → "10 Nov 2026" (falls back to the raw value) */
const formatDate = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export function JobCard({ job, onApply }) {
  const Icon = getSpecialtyIcon(job);
  const tone = getTypeTone(job.type);

  return (
    <article className={`jc jc--${tone}`}>
      <div className="jc-top">
        <span className="jc-icon" aria-hidden="true">
          <Icon size={24} />
        </span>
        <span className="jc-type">{job.type}</span>
      </div>

      <h3 className="jc-title">{job.title}</h3>
      <p className="jc-org">
        <Building2 size={15} aria-hidden="true" />
        <span>{job.organization}</span>
      </p>

      {job.salary && (
        <div className="jc-salary">
          <Wallet size={16} aria-hidden="true" />
          <span>{job.salary}</span>
        </div>
      )}

      <ul className="jc-meta" aria-label="Job details">
        <li><MapPin size={14} aria-hidden="true" /> {job.location}</li>
        <li><GraduationCap size={14} aria-hidden="true" /> {job.qualification}</li>
        <li><Briefcase size={14} aria-hidden="true" /> {job.experience}</li>
      </ul>

      <p className="jc-desc">{job.description}</p>

      <div className="jc-foot">
        <span className="jc-date">
          <CalendarDays size={14} aria-hidden="true" /> Posted {formatDate(job.postedDate)}
        </span>
        <button
          type="button"
          className="jc-apply"
          onClick={() => onApply(job)}
          aria-label={`Apply for ${job.title}`}
        >
          Apply Now <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

export default JobCard;
