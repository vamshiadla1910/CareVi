import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getPatients } from '../../../../services/patientService';
import { submitReplacementRequest, getUserReplacements, deleteReplacementRequest } from '../../../../services/replacementService';
import { useNotification } from '../../../../context/NotificationContext';
import { BOOKING_MESSAGES, MIN_DETAILS } from './bookingData';

function toActiveBooking(record) {
  return {
    id: record.id,
    bookingId: record.bookingId,
    patientName: record.patientName,
    patientPhone: record.phone,
    nurseId: record.nurseId,
    nurseName: record.assignedAgent.name,
    nursePhoto: record.assignedAgent.avatar || '',
    serviceChosen: record.serviceRequired,
    treatmentTime: record.treatmentTime,
  };
}

export function useNurseReplacement() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const [activeBookings, setActiveBookings] = useState([]);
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

  const loadData = async () => {
    setLoading(true);
    try {
      const [records, requests] = await Promise.all([getPatients(), getUserReplacements()]);
      const bookings = records
        .filter((record) => record.bookingStatus === 'APPROVED'
          && record.paymentStatus === 'Payment Successful'
          && record.assignedAgent?.id)
        .map(toActiveBooking);
      setActiveBookings(bookings);
      const requestedBookingId = location.state?.booking?.bookingId || location.state?.bookingId;
      setActiveBooking(bookings.find((booking) => booking.bookingId === requestedBookingId) || bookings[0] || null);
      setMyRequests(requests);
    } catch (requestError) {
      addToast(requestError.message || BOOKING_MESSAGES.REPLACEMENT_FAILED, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [location.state]);

  const handleSubmit = async (event) => {
    event.preventDefault();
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
      const response = await submitReplacementRequest({
        bookingId: activeBooking.bookingId,
        reason: reason ? `[${reason}] ${details.trim()}` : details.trim(),
      });
      setLastSubmittedId(response.request.reference);
      setMyRequests(await getUserReplacements());
      setReason('');
      setDetails('');
      setError('');
      addToast(BOOKING_MESSAGES.REPLACEMENT_SUCCESS, 'success');
    } catch (requestError) {
      addToast(requestError.message || BOOKING_MESSAGES.REPLACEMENT_FAILED, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteReplacementRequest(id);
      setMyRequests((requests) => requests.filter((request) => request.id !== id));
      if (lastSubmittedId === id) setLastSubmittedId(null);
      addToast(`Request ${id} deleted.`, 'success');
    } catch (requestError) {
      addToast(requestError.message || BOOKING_MESSAGES.REPLACEMENT_DELETE_FAILED, 'error');
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return {
    navigate,
    activeBooking,
    activeBookings,
    setActiveBooking,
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
