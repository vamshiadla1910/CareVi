/* Page state and actions for NurseChangeRequests.jsx (kept in data/ so pages stay thin). */
import { useState, useEffect } from 'react';
import { getAllReplacements, updateReplacementStatus } from '../../../services/replacementService';
import { useNotification } from '../../../context/NotificationContext';
import { APP_EVENTS } from '../../../app/config/storageKeys';
import { REPLACEMENT_CANDIDATES } from './adminDemoData';
import { useLockBackground } from './useLockBackground';
import { ADMIN_PAGE_MESSAGES, REPLACEMENT_STATUS } from './adminData';

export function useNurseChangeRequests() {
  const { addToast } = useNotification();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal State
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [actionNotes, setActionNotes] = useState('');
  const [chosenReplacementNurse, setChosenReplacementNurse] = useState('');
  const [updating, setUpdating] = useState(false);
  useLockBackground(!!selectedRequest);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const data = await getAllReplacements({ search, status: statusFilter });
      setRequests(data);
    } catch (err) {
      console.error(err);
      addToast(ADMIN_PAGE_MESSAGES.LOAD_REPLACEMENTS_FAILED, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [search, statusFilter]);

  // Real-time synchronization
  useEffect(() => {
    const handleUpdate = () => {
      fetchRequests();
    };
    window.addEventListener(APP_EVENTS.REPLACEMENTS_UPDATED, handleUpdate);
    return () => window.removeEventListener(APP_EVENTS.REPLACEMENTS_UPDATED, handleUpdate);
  }, [search, statusFilter]);

  const handleOpenModal = (req) => {
    setSelectedRequest(req);
    setActionNotes(req.adminNotes || '');
    setChosenReplacementNurse(req.replacementNurse?.name || '');
  };

  const handleStatusUpdate = async (newStatus) => {
    if (!selectedRequest) return;
    setUpdating(true);
    try {
      let replacementObj = null;
      if (chosenReplacementNurse) {
        const found = REPLACEMENT_CANDIDATES.find((n) => n.name === chosenReplacementNurse);
        replacementObj = found ? { id: found.id, name: found.name, dept: found.dept } : { name: chosenReplacementNurse };
      }

      await updateReplacementStatus(
        selectedRequest.id,
        newStatus,
        actionNotes,
        replacementObj
      );

      addToast(`Replacement request marked as "${newStatus}"!`, 'success');
      setSelectedRequest((prev) => ({
        ...prev,
        status: newStatus,
        adminNotes: actionNotes,
        replacementNurse: replacementObj,
      }));
      fetchRequests();
    } catch (err) {
      addToast(err.message || ADMIN_PAGE_MESSAGES.REPLACEMENT_UPDATE_FAILED, 'error');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Pending Review':
        return 'status-pending';
      case REPLACEMENT_STATUS.UNDER_REVIEW:
        return 'status-under-review';
      case REPLACEMENT_STATUS.APPROVED:
        return 'status-approved';
      case REPLACEMENT_STATUS.REJECTED:
        return 'status-rejected';
      case REPLACEMENT_STATUS.RESOLVED:
        return 'status-resolved';
      default:
        return 'status-default';
    }
  };

  return {
    actionNotes,
    chosenReplacementNurse,
    fetchRequests,
    getStatusClass,
    handleOpenModal,
    handleStatusUpdate,
    loading,
    requests,
    search,
    selectedRequest,
    setActionNotes,
    setChosenReplacementNurse,
    setSearch,
    setSelectedRequest,
    setStatusFilter,
    statusFilter,
    updating,
  };
}
