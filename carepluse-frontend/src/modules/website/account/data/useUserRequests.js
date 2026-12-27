/* Page state and actions for UserRequests.jsx (kept in data/ so pages stay thin). */
import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getUserRequests, getPatientById } from '../../../../services/patientService';
import { STORAGE_KEYS, APP_EVENTS } from '../../../../app/config/storageKeys';
import { REQUEST_STATUS, LEGACY_REQUEST_STATUS, PAYMENT_STATUS } from '../../../../app/config/statuses';

export function useUserRequests() {
  const location = useLocation();
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activePaymentPatient, setActivePaymentPatient] = useState(null);

  // Read ?requestId=PT-XXXX if present
  const queryParams = new URLSearchParams(location.search);
  const targetRequestId = queryParams.get('requestId') || (typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.LATEST_REQUEST_ID) : null);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const data = await getUserRequests();
      // If there's a specific target request from query or localStorage not in user's list, attempt to fetch it
      if (targetRequestId && !data.some((r) => r.id === targetRequestId)) {
        try {
          const single = await getPatientById(targetRequestId);
          if (single) data.unshift(single);
        } catch (e) {
          // ignore
        }
      }
      setRequests(data);
    } catch (err) {
      console.error('Failed to load user care requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();

    const handleUpdate = () => loadRequests();
    window.addEventListener(APP_EVENTS.PATIENTS_UPDATED, handleUpdate);
    window.addEventListener(APP_EVENTS.PAYMENTS_UPDATED, handleUpdate);
    return () => {
      window.removeEventListener(APP_EVENTS.PATIENTS_UPDATED, handleUpdate);
      window.removeEventListener(APP_EVENTS.PAYMENTS_UPDATED, handleUpdate);
    };
  }, [targetRequestId]);

  const requestCards = useMemo(() => requests.map((req) => ({
    req,
    isTarget: req.id === targetRequestId,
    isPendingApproval: req.status === REQUEST_STATUS.PENDING_APPROVAL || req.status === LEGACY_REQUEST_STATUS.NEW_REQUEST,
    isAccepted: req.status === REQUEST_STATUS.ACCEPTED,
    isRejected: req.status === REQUEST_STATUS.REJECTED,
    isPaymentPending: req.paymentStatus === PAYMENT_STATUS.PENDING || req.status === PAYMENT_STATUS.PENDING,
    isPaymentSuccessful: req.paymentStatus === PAYMENT_STATUS.SUCCESSFUL || req.status === PAYMENT_STATUS.SUCCESSFUL,
    isNurseAssigned: req.status === REQUEST_STATUS.NURSE_ASSIGNED || req.assignmentStatus === REQUEST_STATUS.NURSE_ASSIGNED || req.assignedAgent,
  })), [requests, targetRequestId]);

  return {
    navigate,
    requests,
    requestCards,
    loading,
    loadRequests,
    activePaymentPatient,
    setActivePaymentPatient,
  };
}
