import React from 'react';
import JobApplicationsHeader from '../components/JobApplicationsHeader/JobApplicationsHeader';
import JobApplicationsFilters from '../components/JobApplicationsFilters/JobApplicationsFilters';
import JobApplicationsTable from '../components/JobApplicationsTable/JobApplicationsTable';
import ApplicationReviewPopup from '../components/ApplicationReviewPopup/ApplicationReviewPopup';
import ApplicationDecisionConfirm from '../components/ApplicationDecisionConfirm/ApplicationDecisionConfirm';
import './JobApplications.css';
import { useJobApplications } from '../data/useJobApplications';

export default function JobApplications() {
  const {
    actions,
    apps,
    askConfirm,
    busy,
    canCreateCredentials,
    canResend,
    closeView,
    confirm,
    counts,
    decide,
    downloadResume,
    filter,
    filtered,
    load,
    loadError,
    loading,
    mail,
    mailError,
    openView,
    reason,
    reasonError,
    resend,
    resumeDoc,
    resumeError,
    search,
    setConfirm,
    setFilter,
    setReason,
    setReasonError,
    setSearch,
    setShowResume,
    showResume,
    viewApp,
  } = useJobApplications();

  return (
    <div className="ja-page">
      <JobApplicationsHeader load={load} loading={loading} />
      <JobApplicationsFilters counts={counts} filter={filter} search={search} setFilter={setFilter} setSearch={setSearch} />
      <JobApplicationsTable apps={apps} filtered={filtered} load={load} loadError={loadError} loading={loading} openView={openView} />

      {viewApp && !confirm && (
        <ApplicationReviewPopup actions={actions} askConfirm={askConfirm} busy={busy} canCreateCredentials={canCreateCredentials} canResend={canResend} closeView={closeView} downloadResume={downloadResume} resend={resend} resumeDoc={resumeDoc} resumeError={resumeError} setShowResume={setShowResume} showResume={showResume} viewApp={viewApp} />
      )}
      {confirm && (
        <ApplicationDecisionConfirm askConfirm={askConfirm} busy={busy} confirm={confirm} decide={decide} mail={mail} mailError={mailError} reason={reason} reasonError={reasonError} setConfirm={setConfirm} setReason={setReason} setReasonError={setReasonError} viewApp={viewApp} />
      )}
    </div>
  );
}
