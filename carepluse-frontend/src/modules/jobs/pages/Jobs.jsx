import React from 'react';
// JobsListing first: it brings in JobCard, whose styles must load before the application form's (as before)
import JobsListing from '../components/JobsListing/JobsListing';
import JobApplicationModal from '../components/JobApplicationModal/JobApplicationModal';
import JobsHero from '../components/JobsHero/JobsHero';
import './Jobs.css';
import { useJobs } from '../data/useJobs';

export function Jobs() {
  const {
    activeCarouselCard,
    jobs,
    loading,
    navigate,
    scrollToJobs,
    selectedJobForApply,
    setActiveCarouselCard,
    setCarouselHovered,
    setSelectedJobForApply,
    showNextCarouselCard,
    showPreviousCarouselCard,
  } = useJobs();

  return (
    <div className="jobs-portal-page">
      {/* 1. Hero Section */}
      <JobsHero activeCarouselCard={activeCarouselCard} navigate={navigate} scrollToJobs={scrollToJobs} setActiveCarouselCard={setActiveCarouselCard} setCarouselHovered={setCarouselHovered} showNextCarouselCard={showNextCarouselCard} showPreviousCarouselCard={showPreviousCarouselCard} />

      {/* 2. Jobs Listing Section */}
      <JobsListing jobs={jobs} loading={loading} setSelectedJobForApply={setSelectedJobForApply} />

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
