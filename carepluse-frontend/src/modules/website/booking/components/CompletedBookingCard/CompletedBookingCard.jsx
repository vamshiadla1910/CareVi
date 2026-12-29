import React from 'react';
import Card from '../../../../../components/Shared/Card/Card';
import { Calendar, Clock, Eye } from 'lucide-react';
import Button from '../../../../../components/Button/Button';
import { ROUTES } from '../../../../../app/config/routes';
import './CompletedBookingCard.css';

/** One completed booking. */
export function CompletedBookingCard({ booking, navigate, setSelectedBooking }) {
  return (
    <Card className="booking-item-card" hoverable>
      <div className="booking-card-top">
        <div className="booking-id-tag">
          <span className="id-label">Booking ID:</span>
          <strong>{booking.id}</strong>
        </div>
        <span className={`booking-status-badge status-${booking.bookingStatus.toLowerCase().replace(/\s+/g, '-')}`}>
          {booking.bookingStatus}
        </span>
      </div>
    
      <div className="booking-card-body">
        {/* Nurse Info */}
        <div className="booking-nurse-row">
          <img
            src={booking.nursePhoto}
            alt={booking.nurseName}
            className="booking-nurse-avatar"
          />
          <div>
            <span className="b-meta-label">Assigned Healthcare Nurse</span>
            <strong className="booking-nurse-name">{booking.nurseName}</strong>
          </div>
        </div>
    
        {/* Service & Details Grid */}
        <div className="booking-details-grid">
          <div className="b-detail-item">
            <span className="b-meta-label">Service Chosen</span>
            <strong className="b-service-name">{booking.serviceChosen}</strong>
          </div>
    
          <div className="b-detail-item">
            <span className="b-meta-label">Payment Amount Paid</span>
            <strong className="b-amount">{booking.amount}</strong>
            <small className="b-pay-status">{booking.paymentStatus}</small>
          </div>
    
          <div className="b-detail-item">
            <span className="b-meta-label">Booking Date</span>
            <span className="b-date-text">
              <Calendar size={14} /> {booking.bookingDate}
            </span>
          </div>
    
          <div className="b-detail-item">
            <span className="b-meta-label">Shift Duration</span>
            <span className="b-time-text">
              <Clock size={14} /> {booking.treatmentTime}
            </span>
          </div>
        </div>
      </div>
    
      <div className="booking-card-footer">
        <Button
          variant="primary"
          size="sm"
          onClick={() => setSelectedBooking(booking)}
          icon={Eye}
          iconPosition="left"
        >
          View Details
        </Button>
    
        {booking.bookingStatus === 'Active' && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(ROUTES.PROFILE_NURSE_REPLACEMENT, { state: { booking } })}
          >
            Request Change
          </Button>
        )}
      </div>
    </Card>
  );
}

export default CompletedBookingCard;
