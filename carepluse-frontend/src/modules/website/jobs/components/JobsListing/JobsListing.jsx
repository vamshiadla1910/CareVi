import React from 'react';
import { Briefcase } from 'lucide-react';
import JobCard from '../JobCard/JobCard';
import './JobsListing.css';

/** 2. Open positions — the list of job cards. */
export function JobsListing({ jobs, loading, setSelectedJobForApply }) {
  return (
    <section id="jobs-listing-section" className="jobs-main-section section-padding">
      <div className="container">
        <header className="jobs-list-head">
          <span className="jobs-list-pill">
            <Briefcase size={14} aria-hidden="true" /> Open Positions
          </span>
          <h2>
            Find Your Next <span>Nursing Job</span>
          </h2>
          <p>Compare pay, location and shifts, then apply for the role that suits you.</p>
        </header>
    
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
  );
}

export default JobsListing;
