/* Page state and actions for NewNurse.jsx (kept in data/ so pages stay thin). */
import { useEffect, useState } from 'react';
import { createNurse, listNurses } from '../../../services/nurseAdminService';
import { VALIDATION_PATTERNS } from '../../../app/config/validation';
import { ADMIN_MESSAGES, ADMIN_PAGE_MESSAGES, INITIAL_NEW_NURSE_FORM, NAME_VALID } from './adminData';

export function useNewNurse() {
  const [form, setForm] = useState(INITIAL_NEW_NURSE_FORM);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const [nurseCount, setNurseCount] = useState(null);

  const loadCount = () => listNurses().then((r) => setNurseCount(r.count)).catch(() => setNurseCount(null));
  useEffect(() => { loadCount(); }, []);

  const set = (k, v) => { setForm((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, [k]: '' })); setSuccess(''); setSaveError(''); };

  const handleReset = () => {
    setForm(INITIAL_NEW_NURSE_FORM);
    setErrors({}); setSuccess(''); setSaveError('');
  };

  const handleAdd = async () => {
    if (saving) return;
    const e = {};
    if (form.name.trim().length < 3 || !NAME_VALID.test(form.name.trim())) e.name = ADMIN_PAGE_MESSAGES.NURSE_NAME_INVALID;
    if (!VALIDATION_PATTERNS.INDIAN_MOBILE.test(form.phone.trim())) e.phone = ADMIN_MESSAGES.PHONE_INVALID;
    if (!VALIDATION_PATTERNS.EMAIL.test(form.email.trim())) e.email = ADMIN_PAGE_MESSAGES.EMAIL_INVALID;
    if (!form.exp) e.exp = ADMIN_PAGE_MESSAGES.EXP_REQUIRED;
    if (!form.service) e.service = ADMIN_PAGE_MESSAGES.SERVICE_REQUIRED;
    if (!form.city.trim()) e.city = ADMIN_PAGE_MESSAGES.CITY_REQUIRED;
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    setSaveError('');
    try {
      // Saved in the backend as a nurse account; the nurse gets an email link to set their own password
      const res = await createNurse({
        fullName: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), experience: form.exp,
        specialization: form.service, city: form.city.trim(), preferredShift: form.shift, registrationNumber: form.cert.trim(),
      });
      setSuccess(`✓ ${res.message}`);
      setForm(INITIAL_NEW_NURSE_FORM);
      loadCount();
    } catch (err) {
      const fieldErrors = err.errors || {};
      setErrors({
        name: fieldErrors.fullName?.join(' ') || '', phone: fieldErrors.phone?.join(' ') || '',
        email: fieldErrors.email?.join(' ') || '', city: fieldErrors.city?.join(' ') || '',
      });
      setSaveError(err.message || ADMIN_PAGE_MESSAGES.ADD_NURSE_FAILED);
    } finally {
      setSaving(false);
    }
  };

  return {
    errors,
    form,
    handleAdd,
    handleReset,
    nurseCount,
    saveError,
    saving,
    set,
    success,
  };
}
