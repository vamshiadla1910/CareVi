import React, { useState, useEffect } from 'react';
import Card from '../../../../components/Shared/Card/Card';
import Button from '../../../../components/Button/Button';
import Modal from '../../../../components/Shared/Modal/Modal';
import { getAllReplacements, updateReplacementStatus } from '../../../../services/replacementService';
import { useNotification } from '../../../../context/NotificationContext';
import {
  RefreshCw,
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Phone,
  Calendar,
  AlertCircle,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import './NurseChangeRequests.css';

// ===== BACKGROUND LOCK ONLY - NO UI CHANGE =====
function useLockBackground(isOpen) {
  useEffect(() => {
    if (!isOpen) return;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const oldOverflow = document.body.style.overflow;
    const oldPadding = document.body.style.paddingRight;
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = scrollbarWidth + 'px';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = oldOverflow;
      document.body.style.paddingRight = oldPadding;
      document.documentElement.style.overflow = '';
    };
  }, [isOpen]);
}

const REPLACEMENT_CANDIDATES = [
  { id: 'agt-1', name: 'Staff Nurse Rajesh K.', dept: 'Post-Surgical & Wound Care' },
  { id: 'agt-2', name: 'Sister Sunita Patel', dept: 'Elderly & Geriatric Assistance' },
  { id: 'agt-3', name: 'Staff Nurse Arun Varghese', dept: 'ICU & Tracheostomy Home Care' },
  { id: 'agt-4', name: 'Sister Neha Kapoor', dept: 'Pediatric & Neonatal Care' },
  { id: 'agt-5', name: 'Sister Priya Sharma', dept: 'Infusion & IV Antibiotic Therapy' },
];

export function NurseChangeRequests() {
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
      addToast('Failed to load nurse change requests.', 'error');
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
    window.addEventListener('carepulse_replacements_updated', handleUpdate);
    return () => window.removeEventListener('carepulse_replacements_updated', handleUpdate);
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
      addToast(err.message || 'Status update failed.', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Pending Review':
        return 'status-pending';
      case 'Under Review':
        return 'status-under-review';
      case 'Approved':
        return 'status-approved';
      case 'Rejected':
        return 'status-rejected';
      case 'Resolved':
        return 'status-resolved';
      default:
        return 'status-default';
    }
  };

  return (
    <div className="admin-replacement-page">
      {/* Header */}
      <div className="replacement-header">
        <div>
          <h1 className="replacement-title">Nurse Change & Replacement Requests</h1>
          <p className="replacement-subtitle">
            Manage patient escalation requests, review reasons for nurse change, and assign qualified replacement clinical staff.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          icon={RefreshCw}
          onClick={fetchRequests}
          loading={loading}
        >
          Refresh Feed
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <Card className="filter-bar-card">
        <div className="filters-row">
          <div className="search-input-group">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by patient name, phone, booking ID, nurse or reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-select-group">
            <label className="filter-label">Status Filter:</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="filter-select"
            >
              <option value="All">All Requests</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Under Review">Under Review</option>
              <option value="Approved">Approved</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {(search || statusFilter !== 'All') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch('');
                setStatusFilter('All');
              }}
            >
              Reset Filters
            </Button>
          )}
        </div>
      </Card>

      {/* Requests Table */}
      <Card className="replacement-table-card">
        {loading ? (
          <div className="loading-state">
            <RefreshCw size={24} className="spin-icon" />
            <p>Loading nurse replacement requests...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="empty-state">
            <ShieldCheck size={42} className="empty-icon" />
            <h3>No Replacement Requests Found</h3>
            <p>There are no nurse replacement requests matching your search query or status filter.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="dash-table replacement-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Patient Details</th>
                  <th>Booking ID</th>
                  <th>Current Nurse</th>
                  <th>Service Name</th>
                  <th>Reason for Replacement</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req.id}>
                    <td data-label="Request ID">
                      <span className="req-id-tag">{req.id}</span>
                    </td>
                    <td data-label="Patient Details">
                      <div className="patient-col">
                        <strong className="patient-name">{req.patientName}</strong>
                        <span className="patient-phone">
                          <Phone size={12} /> {req.patientPhone}
                        </span>
                      </div>
                    </td>
                    <td data-label="Booking ID">
                      <span className="booking-badge">{req.bookingId}</span>
                    </td>
                    <td data-label="Current Nurse">
                      <span className="nurse-name">{req.currentNurseName}</span>
                    </td>
                    <td data-label="Service Name">
                      <span className="service-name">{req.serviceName}</span>
                    </td>
                    <td data-label="Reason for Replacement">
                      <p className="reason-summary" title={req.reason}>
                        {req.reason}
                      </p>
                    </td>
                    <td data-label="Date">
                      <span className="date-text">{req.requestDate}</span>
                    </td>
                    <td data-label="Status">
                      <span className={`status-tag ${getStatusClass(req.status)}`}>
                        {req.status}
                      </span>
                    </td>
                    <td data-label="Action" className="text-right">
                      <Button
                        variant="primary"
                        size="sm"
                        icon={Eye}
                        onClick={() => handleOpenModal(req)}
                      >
                        Review
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Details & Review Action Modal */}
      {selectedRequest && (
        <Modal
          isOpen={Boolean(selectedRequest)}
          onClose={() => setSelectedRequest(null)}
          title={`Review Nurse Replacement Request - ${selectedRequest.id}`}
          maxWidth="700px"
          footer={null}
        >
          <div className="review-modal-content">
            {/* Header banner */}
            <div className="modal-banner">
              <div>
                <span className="banner-sub">Care Request Reference: {selectedRequest.bookingId}</span>
                <h3 className="banner-patient">{selectedRequest.patientName}</h3>
                <span className="banner-phone">{selectedRequest.patientPhone}</span>
              </div>
              <div className="banner-status-box">
                <span className="banner-status-label">Current Status</span>
                <span className={`status-tag ${getStatusClass(selectedRequest.status)}`}>
                  {selectedRequest.status}
                </span>
              </div>
            </div>

            {/* Information Grid */}
            <div className="modal-info-grid">
              <div className="info-cell">
                <span className="cell-label">Current Attending Nurse</span>
                <span className="cell-value cell-highlight">{selectedRequest.currentNurseName}</span>
              </div>
              <div className="info-cell">
                <span className="cell-label">Care Service Required</span>
                <span className="cell-value">{selectedRequest.serviceName}</span>
              </div>
              <div className="info-cell">
                <span className="cell-label">Logged-in Requester</span>
                <span className="cell-value">{selectedRequest.userName}</span>
              </div>
              <div className="info-cell">
                <span className="cell-label">Date Submitted</span>
                <span className="cell-value">{selectedRequest.requestDate}</span>
              </div>
            </div>

            {/* Reason Box */}
            <div className="modal-reason-box">
              <label className="section-label">Patient / Family Stated Reason for Replacement:</label>
              <div className="reason-content">
                "{selectedRequest.reason}"
              </div>
            </div>

            {/* Current Replacement Nurse Assigned if any */}
            {selectedRequest.replacementNurse && (
              <div className="replacement-assigned-banner">
                <UserCheck size={20} className="check-icon" />
                <div>
                  <strong>Assigned Replacement Nurse:</strong> {selectedRequest.replacementNurse.name} ({selectedRequest.replacementNurse.dept || 'Specialized Nurse'})
                </div>
              </div>
            )}

            {/* Admin Action & Reassignment Form */}
            <div className="admin-action-section">
              <h4 className="action-heading">Clinical Admin Decision & Reassignment</h4>

              <div className="form-group">
                <label className="field-label">Select Replacement Nurse (if approving/reassigning):</label>
                <select
                  value={chosenReplacementNurse}
                  onChange={(e) => setChosenReplacementNurse(e.target.value)}
                  className="modal-select"
                >
                  <option value="">-- Choose Qualified Replacement Staff Nurse --</option>
                  {REPLACEMENT_CANDIDATES.filter((n) => n.name !== selectedRequest.currentNurseName).map((cand) => (
                    <option key={cand.id} value={cand.name}>
                      {cand.name} - {cand.dept}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="field-label">Administrative Supervisor Notes:</label>
                <textarea
                  rows="3"
                  placeholder="Record verification call with family, nursing supervisor assessment, or dispatch instructions..."
                  value={actionNotes}
                  onChange={(e) => setActionNotes(e.target.value)}
                  className="modal-textarea"
                />
              </div>

              {/* ONLY APPROVE BUTTON */}
              <div className="status-buttons-row">
                <Button
                  variant="primary"
                  size="sm"
                  loading={updating}
                  icon={CheckCircle}
                  onClick={() => handleStatusUpdate('Approved')}
                >
                  Approve Replacement
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default NurseChangeRequests;