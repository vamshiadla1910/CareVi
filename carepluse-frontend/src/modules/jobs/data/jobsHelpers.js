/* Helper functions for the jobs module (no React, no fixed content). */
import { SPECIALTIES } from './jobsData';
import { Stethoscope } from 'lucide-react';

// Used by JobCard.jsx
export const getSpecialtyIcon = (job) => {
  const text = `${job.title} ${job.description}`.toLowerCase();
  return SPECIALTIES.find(({ keywords }) => keywords.some((k) => text.includes(k)))?.icon || Stethoscope;
};
