import React from 'react';
import Card from '../../../../components/Shared/Card/Card';
import { RefreshCw, ShieldCheck, Phone, Eye } from 'lucide-react';
import Button from '../../../../components/Button/Button';
import './ReplacementTable.css';

/** The nurse change requests table. */
export function ReplacementTable({ getStatusClass, handleOpenModal, loading, requests }) {
  return (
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
                    <span className="req-id-tag">{req.reference || req.id}</span>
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
  );
}

export default ReplacementTable;
