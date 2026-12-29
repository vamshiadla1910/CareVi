/* Page state and actions for TrackApplication.jsx (kept in data/ so pages stay thin). */
import { useState } from 'react';
import { trackApplication } from '../../../../services/applicationService';
import { VALIDATION_MESSAGES, VALIDATION_PATTERNS } from '../../../../app/config/validation';
import { APPLICATION_STATUS } from '../../../../app/config/statuses';
import {
  APPLICATION_FLOW as FLOW,
  APPLICATION_REJECTED_FLOW as REJECTED_FLOW,
  INITIAL_TRACK_FORM,
  TRACK_MESSAGES,
  UUID_RE,
} from './jobsData';

export function useTrackApplication() {
  const [form, setForm] = useState(INITIAL_TRACK_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [serverError, setServerError] = useState('');

  const set = (key, value) => {
    setForm((p) => ({ ...p, [key]: value }));
    setErrors((p) => ({ ...p, [key]: '' }));
    setServerError('');
  };

  const validate = () => {
    const e = {};
    if (!form.applicationId.trim()) e.applicationId = TRACK_MESSAGES.APP_ID_REQUIRED;
    else if (!UUID_RE.test(form.applicationId.trim())) e.applicationId = TRACK_MESSAGES.APP_ID_INVALID;
    if (!form.email.trim()) e.email = TRACK_MESSAGES.EMAIL_REQUIRED;
    else if (!VALIDATION_PATTERNS.EMAIL.test(form.email.trim())) e.email = VALIDATION_MESSAGES.EMAIL_INVALID;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setResult(null);
    try {
      setResult(await trackApplication(form));
    } catch (err) {
      setServerError(err.message || TRACK_MESSAGES.CHECK_FAILED);
    } finally {
      setLoading(false);
    }
  };

  const rejected = result?.status === APPLICATION_STATUS.REJECTED;
  const flow = rejected ? REJECTED_FLOW : FLOW;
  const doneIndex = result ? flow.findIndex((s) => s.value === result.status) : -1;

  return {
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
  };
}
