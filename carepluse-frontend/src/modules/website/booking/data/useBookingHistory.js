/* Page state and actions for BookingHistory.jsx (kept in data/ so pages stay thin). */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getBookingHistory } from '../../../../services/bookingService';
import { getUserRequests } from '../../../../services/patientService';
import { verifyPaymentRequest } from '../../../../services/paymentService';
import { APP_EVENTS } from '../../../../app/config/storageKeys';
import { PAYMENT_STATUS } from '../../../../app/config/statuses';
import { BOOKING_MESSAGES } from './bookingData';
import { getRequestStatus } from './bookingHelpers';

export function useBookingHistory() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [activePaymentPatient, setActivePaymentPatient] = useState(null);

  const loadHistory = useCallback(async (background = false) => {
    if (background) setRefreshing(true);
    else setLoading(true);
    setLoadError('');

    const [bookingResult, requestResult] = await Promise.allSettled([
      getBookingHistory(),
      getUserRequests(),
    ]);

    const errors = [];
    if (bookingResult.status === 'fulfilled') {
      setBookings(bookingResult.value || []);
    } else {
      console.error('Error fetching completed booking history:', bookingResult.reason);
      setBookings([]);
      errors.push(BOOKING_MESSAGES.LOAD_BOOKINGS_FAILED);
    }

    if (requestResult.status === 'fulfilled') {
      setRequests(requestResult.value || []);
    } else {
      console.error('Error fetching care request history:', requestResult.reason);
      setRequests([]);
      if (requestResult.reason?.status === 403) {
        errors.push(BOOKING_MESSAGES.REQUESTS_FORBIDDEN);
      } else if (requestResult.reason?.status === 401) {
        errors.push(BOOKING_MESSAGES.REQUESTS_UNAUTHORIZED);
      } else {
        errors.push(requestResult.reason?.message || BOOKING_MESSAGES.REQUESTS_FAILED);
      }
    }

    setLoadError(errors.join(' '));
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadHistory();
    const handleUpdate = () => loadHistory(true);
    window.addEventListener(APP_EVENTS.PATIENTS_UPDATED, handleUpdate);
    window.addEventListener(APP_EVENTS.BOOKINGS_UPDATED, handleUpdate);
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') loadHistory(true);
    }, 15000);
    return () => {
      window.removeEventListener(APP_EVENTS.PATIENTS_UPDATED, handleUpdate);
      window.removeEventListener(APP_EVENTS.BOOKINGS_UPDATED, handleUpdate);
      clearInterval(timer);
    };
  }, [loadHistory]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentRequestId = params.get('paymentRequestId');
    if (params.get('cashfree') !== 'return' || !paymentRequestId) return;

    const verifyReturnedPayment = async () => {
      try {
        await verifyPaymentRequest(paymentRequestId);
        window.dispatchEvent(new CustomEvent(APP_EVENTS.PATIENTS_UPDATED));
      } catch (error) {
        console.error('Cashfree return verification failed:', error);
        setLoadError(error.message || BOOKING_MESSAGES.VERIFY_PAYMENT_FAILED);
      } finally {
        navigate(window.location.pathname, { replace: true });
      }
    };

    verifyReturnedPayment();
  }, [navigate]);

  const completedBookings = useMemo(() => {
    const requestIds = new Set(requests.map((request) => request.id));
    return bookings.filter((booking) => !booking.patientRequestId || !requestIds.has(booking.patientRequestId));
  }, [bookings, requests]);

  const requestCards = useMemo(() => requests.map((request) => {
    const status = getRequestStatus(request);
    return {
      request,
      status,
      isPaymentPending: status === PAYMENT_STATUS.PENDING,
      nurse: request.assignedAgent,
    };
  }), [requests]);

  const hasHistory = requests.length > 0 || completedBookings.length > 0;

  return {
    navigate,
    loading,
    refreshing,
    loadError,
    loadHistory,
    selectedBooking,
    setSelectedBooking,
    activePaymentPatient,
    setActivePaymentPatient,
    requestCards,
    completedBookings,
    hasHistory,
  };
}
