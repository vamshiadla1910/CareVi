import React from 'react';
import Modal from '../../../../components/Shared/Modal/Modal';
import { REVIEW_CODES, REVIEW_STATUS } from '../../../../app/config/statuses';
import Button from '../../../../components/Button/Button';
import { Star } from 'lucide-react';
import './ReviewDetailsModal.css';

/** Review details pop-up with approve / hide. */
export function ReviewDetailsModal({ changeStatus, saving, selectedReview, setSelectedReview }) {
  return (
    <Modal isOpen={Boolean(selectedReview)} onClose={() => setSelectedReview(null)} title={`Review Details - ${selectedReview.id}`} maxWidth="600px" footer={<>
      {selectedReview.statusCode !== REVIEW_CODES.APPROVED && <Button variant="primary" size="sm" loading={saving === REVIEW_CODES.APPROVED} disabled={Boolean(saving)} onClick={() => changeStatus(REVIEW_CODES.APPROVED)}>Approve (show on website)</Button>}
      {selectedReview.statusCode !== REVIEW_CODES.HIDDEN && <Button variant="outline" size="sm" loading={saving === REVIEW_CODES.HIDDEN} disabled={Boolean(saving)} onClick={() => changeStatus(REVIEW_CODES.HIDDEN)}>Hide</Button>}
      <Button variant="ghost" size="sm" onClick={() => setSelectedReview(null)}>Close Window</Button>
    </>}>
      <div className="review-modal-body">
        <div className="modal-rating-banner"><div className="banner-stars">{[1,2,3,4,5].map((star) => (<Star key={star} size={24} fill={star <= selectedReview.rating ? '#F59E0B' : 'transparent'} color={star <= selectedReview.rating ? '#F59E0B' : '#CBD5E1'} />))}</div><span className="banner-rating-num sub-hash">{selectedReview.rating} out of 5 Stars</span><span className="banner-status-badge">{selectedReview.status}</span></div>
        <div className="modal-details-grid">
          <div className="modal-detail-item"><span className="sub-hash modal-detail-label">Review ID</span><span className="modal-detail-val">{selectedReview.id}</span></div>
          <div className="modal-detail-item"><span className="sub-hash modal-detail-label">Patient / Reviewer</span><span className="modal-detail-val">{selectedReview.userName}</span></div>
          <div className="modal-detail-item"><span className="sub-hash modal-detail-label">Patient Email</span><span className="modal-detail-val">{selectedReview.email}</span></div>
          <div className="modal-detail-item"><span className="sub-hash modal-detail-label">Service Provided</span><span className="modal-detail-val">{selectedReview.serviceName}</span></div>
          <div className="modal-detail-item"><span className="sub-hash modal-detail-label">Submission Date</span><span className="modal-detail-val">{selectedReview.submissionDate}</span></div>
          <div className="modal-detail-item"><span className="sub-hash modal-detail-label">Status</span><span className="modal-detail-val">{selectedReview.status === REVIEW_STATUS.PENDING ? 'Pending - not on the website yet' : selectedReview.status === REVIEW_STATUS.APPROVED ? 'Approved - shown on the website' : 'Hidden - not on the website'}</span></div>
        </div>
        <div className="modal-feedback-box"><label className="sub-hash feedback-box-label">Full Patient Feedback & Commentary:</label><div className="feedback-box-content">"{selectedReview.description}"</div></div>
      </div>
    </Modal>
  );
}

export default ReviewDetailsModal;
