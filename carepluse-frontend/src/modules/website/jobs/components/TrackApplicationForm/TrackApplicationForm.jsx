import React from 'react';
import Button from '../../../../../components/Button/Button';
import './TrackApplicationForm.css';

/** Application ID + email form. */
export function TrackApplicationForm({ errors, form, loading, serverError, set, submit }) {
  return (
    <form className="track-app-form" onSubmit={submit} noValidate>
      <label className="track-app-field">
        Application ID
        <input
          value={form.applicationId}
          onChange={(e) => set('applicationId', e.target.value)}
          placeholder="e.g. 3f2b8c1e-…"
          autoComplete="off"
          spellCheck="false"
          maxLength={64}
        />
        {errors.applicationId && <small>{errors.applicationId}</small>}
      </label>
      <label className="track-app-field">
        Email Address
        <input
          type="email"
          value={form.email}
          onChange={(e) => set('email', e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          maxLength={254}
        />
        {errors.email && <small>{errors.email}</small>}
      </label>
      {serverError && <p className="track-app-error" role="alert">{serverError}</p>}
      <Button variant="primary" size="md" type="submit" loading={loading}>Check Status</Button>
    </form>
  );
}

export default TrackApplicationForm;
