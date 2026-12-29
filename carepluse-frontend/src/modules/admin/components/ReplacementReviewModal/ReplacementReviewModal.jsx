import React from 'react';
import Modal from '../../../../components/Shared/Modal/Modal';
import { UserCheck, CheckCircle, XCircle } from 'lucide-react';
import Button from '../../../../components/Button/Button';
import { REPLACEMENT_STATUS } from '../../data/adminData';
import './ReplacementReviewModal.css';

/** Review a request and choose a replacement nurse. */
export function ReplacementReviewModal({ actionNotes, availableNurses, chosenReplacementNurse, getStatusClass, handleStatusUpdate, selectedRequest, setActionNotes, setChosenReplacementNurse, setSelectedRequest, updating }) {
  return (
    <Modal
      isOpen={Boolean(selectedRequest)}
      onClose={() => setSelectedRequest(null)}
      title={`Review Nurse Replacement Request - ${selectedRequest.reference || selectedRequest.id}`}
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
              {availableNurses.filter((nurse) => nurse.id !== selectedRequest.currentNurseId).map((cand) => (
                <option key={cand.id} value={cand.id}>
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
    
          <div className="status-buttons-row">
            <Button
              variant="primary"
              size="sm"
              loading={updating}
              icon={CheckCircle}
              onClick={() => handleStatusUpdate(REPLACEMENT_STATUS.APPROVED)}
            >
              Approve Replacement
            </Button>
            <Button
              variant="ghost"
              size="sm"
              loading={updating}
              icon={XCircle}
              onClick={() => handleStatusUpdate(REPLACEMENT_STATUS.REJECTED)}
            >
              Reject Request
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default ReplacementReviewModal;
