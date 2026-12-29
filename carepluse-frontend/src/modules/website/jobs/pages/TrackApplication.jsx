import React from 'react';
import TrackApplicationForm from '../components/TrackApplicationForm/TrackApplicationForm';
import TrackApplicationResult from '../components/TrackApplicationResult/TrackApplicationResult';
import './TrackApplication.css';
import { useTrackApplication } from '../data/useTrackApplication';

/** Public page: an applicant checks their status with the Application ID and the email they applied with. */
export default function TrackApplication() {
  const {
    doneIndex,
    errors,
    flow,
    form,
    loading,
    rejected,
    result,
    serverError,
    set,
    submit,
  } = useTrackApplication();

  return (
    <section className="track-app section-padding">
      <div className="container track-app-inner">
        <h1 className="track-app-title">Track Your Application</h1>
        <p className="track-app-sub">
          Enter the Application ID you received after applying and the email address you used.
        </p>

        <TrackApplicationForm errors={errors} form={form} loading={loading} serverError={serverError} set={set} submit={submit} />

        {result && (
          <TrackApplicationResult doneIndex={doneIndex} flow={flow} rejected={rejected} result={result} />
        )}
      </div>
    </section>
  );
}
