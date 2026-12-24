import React from 'react';
import PaymentModal from '../components/PaymentModal/PaymentModal';
import BookingHistoryHeader from '../components/BookingHistoryHeader/BookingHistoryHeader';
import BookingRequestCard from '../components/BookingRequestCard/BookingRequestCard';
import CompletedBookingCard from '../components/CompletedBookingCard/CompletedBookingCard';
import BookingHistoryEmpty from '../components/BookingHistoryEmpty/BookingHistoryEmpty';
import BookingDetailsModal from '../components/BookingDetailsModal/BookingDetailsModal';
import './BookingHistory.css';
import { useBookingHistory } from '../data/useBookingHistory';

export function BookingHistory() {
  const {
    activePaymentPatient,
    completedBookings,
    hasHistory,
    loadError,
    loadHistory,
    loading,
    navigate,
    refreshing,
    requestCards,
    selectedBooking,
    setActivePaymentPatient,
    setSelectedBooking,
  } = useBookingHistory();

  return (
    <div className="booking-history-page section-padding">
      <div className="container">
        {/* Back and Header */}
        <BookingHistoryHeader loadHistory={loadHistory} refreshing={refreshing} />

        {/* Bookings List */}
        {loading ? (
          <div className="bookings-loading">Loading your booking history...</div>
        ) : (
          <>
            {loadError && <div className="booking-history-error" role="alert">{loadError}</div>}
            {hasHistory ? (
          <div className="bookings-cards-grid">
            {requestCards.map(({ request, status, isPaymentPending, nurse }) => (
              <BookingRequestCard key={`request-${request.id}`} isPaymentPending={isPaymentPending} nurse={nurse} request={request} setActivePaymentPatient={setActivePaymentPatient} status={status} />
            ))}

            {completedBookings.map((booking) => (
              <CompletedBookingCard key={booking.id} booking={booking} navigate={navigate} setSelectedBooking={setSelectedBooking} />
            ))}
          </div>
            ) : (
          <BookingHistoryEmpty navigate={navigate} />
            )}
          </>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <BookingDetailsModal navigate={navigate} selectedBooking={selectedBooking} setSelectedBooking={setSelectedBooking} />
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
