import React from 'react';
import PaymentModal from '../../booking/components/PaymentModal/PaymentModal';
import UserRequestsHeader from '../components/UserRequestsHeader/UserRequestsHeader';
import UserRequestsEmpty from '../components/UserRequestsEmpty/UserRequestsEmpty';
import UserRequestCard from '../components/UserRequestCard/UserRequestCard';
import './UserRequests.css';
import { useUserRequests } from '../data/useUserRequests';

export function UserRequests() {
  const {
    activePaymentPatient,
    loadRequests,
    loading,
    navigate,
    requestCards,
    requests,
    setActivePaymentPatient,
  } = useUserRequests();

  return (
    <div className="user-requests-page section-padding">
      <div className="container">
        {/* Navigation & Header */}
        <UserRequestsHeader loadRequests={loadRequests} loading={loading} />

        {/* Requests Listing */}
        {loading ? (
          <div className="requests-loading">Loading your care requests...</div>
        ) : requests.length === 0 ? (
          <UserRequestsEmpty navigate={navigate} />
        ) : (
          <div className="requests-cards-stack">
            {requestCards.map(({ req, isAccepted, isNurseAssigned, isPaymentPending, isPaymentSuccessful, isPendingApproval, isRejected, isTarget }) => (
              <UserRequestCard key={req.id} isAccepted={isAccepted} isNurseAssigned={isNurseAssigned} isPaymentPending={isPaymentPending} isPaymentSuccessful={isPaymentSuccessful} isPendingApproval={isPendingApproval} isRejected={isRejected} isTarget={isTarget} req={req} setActivePaymentPatient={setActivePaymentPatient} />
            ))}
          </div>
        )}

        {/* Payment Checkout Modal */}
        {activePaymentPatient && (
          <PaymentModal
            isOpen={Boolean(activePaymentPatient)}
            onClose={() => setActivePaymentPatient(null)}
            patient={activePaymentPatient}
          />
        )}
      </div>
    </div>
  );
}

export default UserRequests;
