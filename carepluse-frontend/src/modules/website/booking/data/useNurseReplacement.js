/* Page state and actions for NurseReplacement.jsx (kept in data/ so pages stay thin). */
import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getActiveBooking } from '../../../../services/bookingService';
import { submitReplacementRequest, getUserReplacements, deleteReplacementRequest } from '../../../../services/replacementService';
import { useNotification } from '../../../../context/NotificationContext';
import { BOOKING_MESSAGES, MIN_DETAILS } from './bookingData';

export function useNurseReplacement() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useNotification();

  const [activeBooking, setActiveBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [myRequests, setMyRequests] = useState([]);

  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastSubmittedId, setLastSubmittedId] = useState(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        setActiveBooking(location.state?.booking || (await getActiveBooking()));
        setMyRequests(await getUserReplacements());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!details.trim()) {
      setError(BOOKING_MESSAGES.REPLACEMENT_REASON_REQUIRED);
      return;
    }
    if (details.trim().length < MIN_DETAILS) {
      setError(BOOKING_MESSAGES.REPLACEMENT_REASON_MIN);
      return;
    }
    if (!activeBooking) return;

    setSubmitting(true);
    try {
      const res = await submitReplacementRequest({
        bookingId: activeBooking.id,
        bookingUserId: activeBooking.userId,
        patientName: activeBooking.patientName,
        patientPhone: activeBooking.patientPhone,
        currentNurseId: activeBooking.nurseId,
        currentNurseName: activeBooking.nurseName,
        currentNursePhoto: activeBooking.nursePhoto,
        serviceName: activeBooking.serviceChosen,
        reason: reason ? `[${reason}] ${details.trim()}` : details.trim(),
      });
      setLastSubmittedId(res?.request?.id || 'Your request');
      setMyRequests(await getUserReplacements());
      setReason('');
      setDetails('');
      setError('');
      addToast(BOOKING_MESSAGES.REPLACEMENT_SUCCESS, 'success');
    } catch (err) {
      addToast(err.message || BOOKING_MESSAGES.REPLACEMENT_FAILED, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteReplacementRequest(id);
      setMyRequests((list) => list.filter((r) => r.id !== id));
      if (lastSubmittedId === id) setLastSubmittedId(null);
      addToast(`Request ${id} deleted.`, 'success');
    } catch (err) {
      addToast(err.message || BOOKING_MESSAGES.REPLACEMENT_DELETE_FAILED, 'error');
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return {
    navigate,
    activeBooking,
    loading,
    myRequests,
    reason,
    setReason,
    details,
    setDetails,
    error,
    setError,
    submitting,
    lastSubmittedId,
    confirmDeleteId,
    setConfirmDeleteId,
    deletingId,
    handleSubmit,
    handleDelete,
  };
}
