import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getBookingHistory } from '../../../../services/bookingService';
import Card from '../../../../components/Shared/Card/Card';
import Button from '../../../../components/Button/Button';
import Modal from '../../../../components/Shared/Modal/Modal';
import {
  CalendarCheck,
  Calendar,
  CreditCard,
  User,
  Clock,
  MapPin,
  FileText,
  RefreshCw,
  Eye,
  ArrowLeft,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import './BookingHistory.css';

export function BookingHistory() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      try {
        const data = await getBookingHistory();
        setBookings(data);
      } catch (err) {
        console.error('Error fetching booking history:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  return (
    <div className="booking-history-page section-padding">
      <div className="container">
        {/* Back and Header */}
        <div className="history-header-block">
          <Link to="/profile" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Profile</span>
          </Link>
          <div className="header-text-row">
            <div>
              <span className="section-badge">Booking History</span>
              <h1>My Nursing Care Bookings</h1>
              <p>Review current and past nursing service assignments, payment receipts, and registered nurse details.</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/profile/nurse-replacement')}
              icon={RefreshCw}
              iconPosition="left"
            >
              Nurse Replacement Request
            </Button>
          </div>
        </div>

        {/* Bookings List */}
        {loading ? (
          <div className="bookings-loading">Loading your booking history...</div>
        ) : bookings.length > 0 ? (
          <div className="bookings-cards-grid">
            {bookings.map((booking) => (
              <Card key={booking.id} className="booking-item-card" hoverable>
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
                      onClick={() => navigate('/profile/nurse-replacement', { state: { booking } })}
                    >
                      Request Change
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="empty-bookings-card">
            <CalendarCheck size={56} className="empty-icon" />
            <h3>No Previous Bookings Found</h3>
            <p>You do not currently have any active or previous nursing care service bookings registered.</p>
            <Button variant="primary" size="md" onClick={() => navigate('/services')}>
              Explore Nursing Services
            </Button>
          </Card>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <Modal
          isOpen={Boolean(selectedBooking)}
          onClose={() => setSelectedBooking(null)}
          title={`Booking Details: ${selectedBooking.id}`}
          maxWidth="640px"
          footer={
            <>
              <Button variant="ghost" size="sm" onClick={() => setSelectedBooking(null)}>
                Close
              </Button>
              {selectedBooking.bookingStatus === 'Active' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const b = selectedBooking;
                    setSelectedBooking(null);
                    navigate('/profile/nurse-replacement', { state: { booking: b } });
                  }}
                >
                  Request Nurse Replacement
                </Button>
              )}
            </>
          }
        >
          <div className="modal-booking-details">
            <div className="modal-nurse-highlight">
              <img
                src={selectedBooking.nursePhoto}
                alt={selectedBooking.nurseName}
                className="modal-nurse-photo"
              />
              <div>
                <span className="modal-nurse-role">Assigned Registered Nurse</span>
                <h4>{selectedBooking.nurseName}</h4>
                <p>Status: <strong className="text-success">{selectedBooking.bookingStatus}</strong></p>
              </div>
            </div>

            <div className="modal-grid-two">
              <div className="modal-info-box">
                <span className="m-label">Patient Name</span>
                <strong>{selectedBooking.patientName}</strong>
              </div>

              <div className="modal-info-box">
                <span className="m-label">Contact Phone</span>
                <strong>{selectedBooking.patientPhone}</strong>
              </div>

              <div className="modal-info-box modal-box-full">
                <span className="m-label">Service Selected</span>
                <strong className="text-primary">{selectedBooking.serviceChosen}</strong>
              </div>

              <div className="modal-info-box modal-box-full">
                <span className="m-label">Residence Address</span>
                <p>{selectedBooking.patientAddress}</p>
              </div>

              <div className="modal-info-box">
                <span className="m-label">Payment Paid</span>
                <strong className="text-success">{selectedBooking.amount}</strong>
                <small>{selectedBooking.paymentStatus}</small>
              </div>

              <div className="modal-info-box">
                <span className="m-label">Treatment Time</span>
                <strong>{selectedBooking.treatmentTime}</strong>
              </div>

              <div className="modal-info-box modal-box-full">
                <span className="m-label">Clinical Care Description</span>
                <p>{selectedBooking.description}</p>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default BookingHistory;
