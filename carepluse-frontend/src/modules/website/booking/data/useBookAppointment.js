/* Page state and actions for BookAppointment.jsx (kept in data/ so pages stay thin). */
import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { submitPatientRequest } from '../../../../services/patientService';
import { useNotification } from '../../../../context/NotificationContext';
import { useAuth } from '../../../../context/AuthContext';
import { STORAGE_KEYS } from '../../../../app/config/storageKeys';
import { ROUTES } from '../../../../app/config/routes';
import { VALIDATION_MESSAGES, VALIDATION_PATTERNS } from '../../../../app/config/validation';
import { BOOKING_MESSAGES, INITIAL_BOOKING_FORM } from './bookingData';
import { stripEmoji, toLocalTen, readDraft } from './bookingHelpers';

export function useBookAppointment() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const { user, isAuthenticated } = useAuth();
  const [restoredDraft] = useState(() => Boolean(readDraft()));
  const [formData, setFormData] = useState(() => ({
    ...INITIAL_BOOKING_FORM,
    ...(readDraft() || {}),
  }));
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(null);
  const [submittedData, setSubmittedData] = useState(null);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      patientName: prev.patientName || user?.name || user?.fullName || '',
      phone: prev.phone || toLocalTen(user?.phone),
      address: prev.address || user?.address || '',
      serviceRequired: location.state?.purpose || location.state?.service || prev.serviceRequired || '',
      purpose: location.state?.purpose || prev.purpose || '',
    }));
  }, [location.state, user]);

  const validate = () => {
    const errs = {};
    if (!formData.patientName.trim()) errs.patientName = BOOKING_MESSAGES.PATIENT_NAME_REQUIRED;
    else if (formData.patientName.trim().length < 3) errs.patientName = BOOKING_MESSAGES.PATIENT_NAME_MIN;
    if (!formData.phone) errs.phone = BOOKING_MESSAGES.PHONE_REQUIRED;
    else if (formData.phone.length !== 10) errs.phone = VALIDATION_MESSAGES.PHONE_LENGTH;
    else if (!VALIDATION_PATTERNS.INDIAN_MOBILE_START.test(formData.phone)) errs.phone = VALIDATION_MESSAGES.PHONE_INDIAN;
    if (!formData.address.trim()) errs.address = BOOKING_MESSAGES.ADDRESS_REQUIRED;
    if (!formData.serviceRequired.trim()) errs.serviceRequired = BOOKING_MESSAGES.SERVICE_REQUIRED;
    if (!formData.purpose.trim()) errs.purpose = BOOKING_MESSAGES.PURPOSE_REQUIRED;
    if (!formData.description.trim()) errs.description = BOOKING_MESSAGES.DESCRIPTION_REQUIRED;
    else if (formData.description.trim().length < 10) errs.description = BOOKING_MESSAGES.DESCRIPTION_MIN;
    if (!formData.treatmentTime.trim()) errs.treatmentTime = BOOKING_MESSAGES.TREATMENT_TIME_REQUIRED;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const cleanValue = (name === 'description' || name === 'purpose' || name === 'address') ? stripEmoji(value) : value;
    setFormData((prev) => ({ ...prev, [name]: cleanValue }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleNoEmojiPaste = (e) => {
    e.preventDefault();
    const pasted = stripEmoji(e.clipboardData.getData('text') || '');
    const { name } = e.target;
    const el = e.target;
    const start = el.selectionStart || 0;
    const end = el.selectionEnd || 0;
    const current = formData[name] || '';
    const next = current.slice(0, start) + pasted + current.slice(end);
    setFormData((prev) => ({ ...prev, [name]: next }));
  };

  const handleServiceSelect = (e) => {
    const selected = e.target.value;
    setFormData((prev) => ({ ...prev, serviceRequired: selected, purpose: prev.purpose && prev.purpose !== prev.serviceRequired ? prev.purpose : selected }));
    if (errors.serviceRequired) setErrors((prev) => ({ ...prev, serviceRequired: '' }));
  };

  const handleLocationChange = (address, pos) => {
    setFormData((prev) => ({ ...prev, address: stripEmoji(address || ''), lat: pos?.lat || '', lng: pos?.lng || '' }));
    if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) { addToast(BOOKING_MESSAGES.FORM_INCOMPLETE, 'error'); return; }
    if (!isAuthenticated) {
      try { sessionStorage.setItem(STORAGE_KEYS.BOOKING_DRAFT, JSON.stringify(formData)); } catch {}
      addToast(BOOKING_MESSAGES.ACCOUNT_REQUIRED, 'info');
      navigate(ROUTES.REGISTER, { state: { from: { pathname: ROUTES.BOOK_APPOINTMENT }, fromBooking: true } });
      return;
    }
    setLoading(true);
    try {
      const response = await submitPatientRequest({
        patientName: formData.patientName,
        phone: `+91 ${formData.phone.slice(0, 5)} ${formData.phone.slice(5)}`,
        address: stripEmoji(formData.address),
        lat: formData.lat, lng: formData.lng,
        locationUrl: formData.lat && formData.lng ? `https://www.google.com/maps?q=${formData.lat},${formData.lng}` : '',
        serviceRequired: formData.serviceRequired,
        purpose: stripEmoji(formData.purpose),
        description: stripEmoji(formData.description),
        treatmentTime: formData.treatmentTime,
        preferredDate: formData.preferredDate || null,
      });
      try { sessionStorage.removeItem(STORAGE_KEYS.BOOKING_DRAFT); } catch {}
      setSubmittedData({ ...formData, phone: `+91 ${formData.phone}` });
      setSubmissionSuccess(response.patient || response);
      addToast(BOOKING_MESSAGES.SUBMIT_SUCCESS, 'success');
      setFormData(INITIAL_BOOKING_FORM);
      setErrors({});
    } catch (err) {
      const msg = err.message || BOOKING_MESSAGES.SUBMIT_FAILED;
      // Show the backend's per-field messages under the matching inputs
      if (err.fieldErrors && Object.keys(err.fieldErrors).length) setErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      setSubmitError(msg);
      addToast(msg, 'error');
    } finally { setLoading(false); }
  };

  return {
    navigate,
    isAuthenticated,
    restoredDraft,
    formData,
    errors,
    loading,
    submissionSuccess,
    setSubmissionSuccess,
    submittedData,
    setSubmittedData,
    submitError,
    handleChange,
    handleNoEmojiPaste,
    handleServiceSelect,
    handleLocationChange,
    handleSubmit,
  };
}
