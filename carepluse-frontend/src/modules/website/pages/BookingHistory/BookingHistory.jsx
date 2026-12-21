import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getBookingHistory } from '../../../../services/bookingService';
import { getUserRequests } from '../../../../services/patientService';
import { verifyPaymentRequest } from '../../../../services/paymentService';
import Card from '../../../../components/Shared/Card/Card';
import Button from '../../../../components/Button/Button';
import Modal from '../../../../components/Shared/Modal/Modal';
import PaymentModal from '../../components/PaymentModal/PaymentModal';
import {
  CalendarCheck,
  Calendar,
  Clock,
  RefreshCw,
  Eye,
  ArrowLeft,
  CreditCard,
  UserCheck,
} from 'lucide-react';
import './BookingHistory.css';

function getRequestStatus(request) {
  if (request.status === 'Rejected' || request.bookingStatus === 'REJECTED') return 'Rejected';
  if (request.status === 'Cancelled' || request.bookingStatus === 'CANCELLED') return 'Cancelled';
  if (request.assignedAgent || request.assignmentStatus === 'Nurse Assigned' || request.status === 'Nurse Assigned') {
    return 'Nurse Assigned';
  }
  if (request.paymentStatus === 'Payment Successful' || request.status === 'Payment Successful') {
    return 'Waiting for Nurse';
  }
  if (request.paymentStatus === 'Payment Pending' || request.status === 'Payment Pending') {
    return 'Payment Pending';
  }
  if (request.status === 'Accepted') return 'Accepted';
  return request.status || request.requestStatus || 'Pending Approval';
}

function getRequestMessage(request, status) {
  if (status === 'Pending Approval') return 'Your request is waiting for clinical administrator approval.';
  if (status === 'Accepted') return 'Your request was approved. The care team will send your payment request next.';
  if (status === 'Payment Pending') return 'Your payment request is ready. Complete payment to continue with nurse assignment.';
  if (status === 'Waiting for Nurse') return 'Payment is confirmed. Your request is now waiting for a nurse assignment.';
  if (status === 'Nurse Assigned') return 'A nurse has been assigned to your request.';
  if (status === 'Rejected') return request.rejectionReason || 'The care team was unable to accept this request.';
  if (status === 'Cancelled') return 'This request has been cancelled.';
  return 'Your nursing care request is being processed.';
}

export function BookingHistory() {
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
      errors.push('Could not load completed bookings.');
    }

    if (requestResult.status === 'fulfilled') {
      setRequests(requestResult.value || []);
    } else {
      console.error('Error fetching care request history:', requestResult.reason);
      setRequests([]);
      if (requestResult.reason?.status === 403) {
        errors.push('This account cannot view patient requests. Sign in with the patient account that submitted the booking.');
      } else if (requestResult.reason?.status === 401) {
        errors.push('Your session has expired. Sign in again to view your booking history.');
      } else {
        errors.push(requestResult.reason?.message || 'Could not load your care requests.');
      }
    }

    setLoadError(errors.join(' '));
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadHistory();
    const handleUpdate = () => loadHistory(true);
    window.addEventListener('carepulse_patients_updated', handleUpdate);
    window.addEventListener('carepulse_bookings_updated', handleUpdate);
    return () => {
      window.removeEventListener('carepulse_patients_updated', handleUpdate);
      window.removeEventListener('carepulse_bookings_updated', handleUpdate);
    };
  }, [loadHistory]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentRequestId = params.get('paymentRequestId');
    if (params.get('cashfree') !== 'return' || !paymentRequestId) return;

    const verifyReturnedPayment = async () => {
      try {
        await verifyPaymentRequest(paymentRequestId);
        window.dispatchEvent(new CustomEvent('carepulse_patients_updated'));
      } catch (error) {
        console.error('Cashfree return verification failed:', error);
        setLoadError(error.message || 'Unable to verify your payment. Refresh your booking history or contact the care team.');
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

  const hasHistory = requests.length > 0 || completedBookings.length > 0;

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
              <p>Track each request from administrator approval and payment through nurse assignment and completed care.</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadHistory(true)}
              loading={refreshing}
              icon={RefreshCw}
              iconPosition="left"
            >
              Refresh History
            </Button>
          </div>
        </div>

        {/* Bookings List */}
        {loading ? (
          <div className="bookings-loading">Loading your booking history...</div>
        ) : (
          <>
            {loadError && <div className="booking-history-error" role="alert">{loadError}</div>}
            {hasHistory ? (
          <div className="bookings-cards-grid">
            {requests.map((request) => {
              const status = getRequestStatus(request);
              const isPaymentPending = status === 'Payment Pending';
              const nurse = request.assignedAgent;
              return (
                <Card key={`request-${request.id}`} className="booking-item-card request-history-card" hoverable>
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
                      {status === 'Nurse Assigned' ? <UserCheck size={18} /> : <Clock size={18} />}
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
                        <strong className={request.paymentStatus === 'Payment Successful' ? 'b-amount' : ''}>
                          {request.paymentAmount || 'Amount not set'}
                        </strong>
                        <small className="b-pay-status">{request.paymentStatus || 'Not Initiated'}</small>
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
            })}

            {completedBookings.map((booking) => (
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
            <h3>No Requests or Bookings Found</h3>
            <p>Your appointment requests and confirmed nursing care bookings will appear here.</p>
            <Button variant="primary" size="md" onClick={() => navigate('/services')}>
              Book Nursing Care
            </Button>
          </Card>
            )}
          </>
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

      {activePaymentPatient && (
        <PaymentModal
          isOpen={Boolean(activePaymentPatient)}
          onClose={() => setActivePaymentPatient(null)}
          patient={activePaymentPatient}
        />
      )}
    </div>
  );
}

export default BookingHistory;
