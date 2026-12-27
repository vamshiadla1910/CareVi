import React from 'react';
import Card from '../../../../../components/Shared/Card/Card';
import { REQUEST_STATUS, PAYMENT_STATUS } from '../../../../../app/config/statuses';
import { UserCheck, Clock, Calendar, CreditCard } from 'lucide-react';
import { getRequestMessage } from '../../data/bookingHelpers';
import Button from '../../../../../components/Button/Button';
import './BookingRequestCard.css';

/** One care request with its status, payment and nurse. */
export function BookingRequestCard({ isPaymentPending, nurse, request, setActivePaymentPatient, status }) {
  return (
    <Card className="booking-item-card request-history-card" hoverable>
      <div className="booking-card-top">
        <div className="booking-id-tag">
          <span className="id-label">Request ID:</span>
          <strong>{request.id}</strong>
        </div>
        <span className={`booking-status-badge status-${status.toLowerCase().replace(/\s+/g, '-')}`}>
          {status}
        </span>
      </div>
    
      <div className="booking-card-body">
        <div className="request-history-message">
          {status === REQUEST_STATUS.NURSE_ASSIGNED ? <UserCheck size={18} /> : <Clock size={18} />}
          <span>{getRequestMessage(request, status)}</span>
        </div>
    
        <div className="booking-details-grid">
          <div className="b-detail-item">
            <span className="b-meta-label">Patient</span>
            <strong>{request.patientName}</strong>
          </div>
          <div className="b-detail-item">
            <span className="b-meta-label">Service Requested</span>
            <strong className="b-service-name">{request.purpose || request.serviceRequired}</strong>
          </div>
          <div className="b-detail-item">
            <span className="b-meta-label">Request Date</span>
            <span className="b-date-text"><Calendar size={14} /> {request.requestDate || '—'}</span>
          </div>
          <div className="b-detail-item">
            <span className="b-meta-label">Treatment Time / Shift</span>
            <span className="b-time-text"><Clock size={14} /> {request.treatmentTime || '—'}</span>
          </div>
          <div className="b-detail-item">
            <span className="b-meta-label">Payment</span>
            <strong className={request.paymentStatus === PAYMENT_STATUS.SUCCESSFUL ? 'b-amount' : ''}>
              {request.paymentAmount || 'Amount not set'}
            </strong>
            <small className="b-pay-status">{request.paymentStatus || PAYMENT_STATUS.NOT_INITIATED}</small>
          </div>
        </div>
        {nurse && (
          <div className="booking-assigned-nurse">
            <img
              src={nurse.avatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80'}
              alt={nurse.name}
              className="booking-nurse-avatar"
            />
            <div className="booking-assigned-nurse-details">
              <span className="b-meta-label">Assigned Healthcare Nurse</span>
              <strong className="booking-nurse-name">{nurse.name}</strong>
              <span className="booking-assigned-nurse-id">{nurse.agentId || nurse.id}</span>
              <div className="booking-assigned-nurse-meta">
                <span>{nurse.qualification || 'Registered Nurse'}</span>
                <span>{nurse.specialization || 'Clinical Nursing Care'}</span>
                {nurse.phone && <span>{nurse.phone}</span>}
                {nurse.rating && <span>Rating: {nurse.rating}</span>}
                {nurse.assignedAt && <span>Assigned: {nurse.assignedAt}</span>}
              </div>
            </div>
          </div>
        )}
      </div>
    
      {isPaymentPending && (
        <div className="booking-card-footer">
          <span className="payment-action-hint">Payment is required before nurse assignment.</span>
          <Button
            variant="primary"
            size="sm"
            icon={CreditCard}
            iconPosition="left"
            onClick={() => setActivePaymentPatient(request)}
          >
            Complete Payment
          </Button>
        </div>
      )}
    </Card>
  );
}

export default BookingRequestCard;
