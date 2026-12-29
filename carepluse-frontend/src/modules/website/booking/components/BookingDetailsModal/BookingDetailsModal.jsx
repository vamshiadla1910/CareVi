import React from 'react';
import Modal from '../../../../../components/Shared/Modal/Modal';
import Button from '../../../../../components/Button/Button';
import { ROUTES } from '../../../../../app/config/routes';
import './BookingDetailsModal.css';

/** Booking details pop-up. */
export function BookingDetailsModal({ navigate, selectedBooking, setSelectedBooking }) {
  return (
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
                navigate(ROUTES.PROFILE_NURSE_REPLACEMENT, { state: { booking: b } });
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
  );
}

export default BookingDetailsModal;
