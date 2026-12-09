import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../../context/AuthContext';
import { getUserRequests, getPatientById } from '../../../../services/patientService';
import Card from '../../../../components/Shared/Card/Card';
import Button from '../../../../components/Button/Button';
import PaymentModal from '../../components/PaymentModal/PaymentModal';
import {
  Clock,
  CheckCircle2,
  XCircle,
  CreditCard,
  UserCheck,
  ShieldCheck,
  Calendar,
  Phone,
  MapPin,
  FileText,
  ArrowLeft,
  Receipt,
  Award,
  Sparkles,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import './UserRequests.css';

export function UserRequests() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activePaymentPatient, setActivePaymentPatient] = useState(null);
  const [paymentSuccessData, setPaymentSuccessData] = useState(null);

  // Read ?requestId=PT-XXXX if present
  const queryParams = new URLSearchParams(location.search);
  const targetRequestId = queryParams.get('requestId') || (typeof window !== 'undefined' ? localStorage.getItem('carepulse_latest_request_id') : null);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const data = await getUserRequests();
      // If there's a specific target request from query or localStorage not in user's list, attempt to fetch it
      if (targetRequestId && !data.some((r) => r.id === targetRequestId)) {
        try {
          const single = await getPatientById(targetRequestId);
          if (single) data.unshift(single);
        } catch (e) {
          // ignore
        }
      }
      setRequests(data);
    } catch (err) {
      console.error('Failed to load user care requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();

    const handleUpdate = () => loadRequests();
    window.addEventListener('carepulse_patients_updated', handleUpdate);
    window.addEventListener('carepulse_payments_updated', handleUpdate);
    return () => {
      window.removeEventListener('carepulse_patients_updated', handleUpdate);
      window.removeEventListener('carepulse_payments_updated', handleUpdate);
    };
  }, [targetRequestId]);

  return (
    <div className="user-requests-page section-padding">
      <div className="container">
        {/* Navigation & Header */}
        <div className="requests-header-block">
          <Link to="/profile" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Patient Profile</span>
          </Link>
          <div className="header-flex-row">
            <div>
              <span className="section-badge">Care Request Tracker</span>
              <h1>My Nursing Service Requests & Approvals</h1>
              <p>Track request review status, view clinical quotations, complete secure payments, and see assigned nurse profiles.</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={loadRequests}
              loading={loading}
            >
              Refresh Status
            </Button>
          </div>
        </div>

        {/* Dedicated Payment Successful Confirmation Screen (Section 8) */}
        {paymentSuccessData && (
          <div className="payment-success-screen" role="alert">
            <div className="success-icon-badge">
              <CheckCircle2 size={48} className="success-icon-green" />
            </div>
            <h2>Payment Successful</h2>
            <p className="success-lead-message">
              Your payment has been completed successfully. Your nursing service request is now ready for nurse assignment.
            </p>

            <div className="success-receipt-card">
              <div className="receipt-row">
                <span className="receipt-lbl">Patient Request ID:</span>
                <strong className="receipt-val monospace">{paymentSuccessData.patientId || targetRequestId}</strong>
              </div>
              <div className="receipt-row">
                <span className="receipt-lbl">Paid Amount:</span>
                <strong className="receipt-val text-green">{paymentSuccessData.amount}</strong>
              </div>
              <div className="receipt-row">
                <span className="receipt-lbl">Transaction ID:</span>
                <strong className="receipt-val monospace">{paymentSuccessData.transactionId}</strong>
              </div>
              <div className="receipt-row">
                <span className="receipt-lbl">Payment Date:</span>
                <span className="receipt-val">{paymentSuccessData.paymentDate}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-lbl">Payment Method:</span>
                <span className="receipt-val">{paymentSuccessData.paymentMethod}</span>
              </div>
            </div>

            <div className="success-screen-actions">
              <Button
                variant="primary"
                size="md"
                onClick={() => setPaymentSuccessData(null)}
              >
                View Request Details
              </Button>
            </div>
          </div>
        )}

        {/* Requests Listing */}
        {loading ? (
          <div className="requests-loading">Loading your care requests...</div>
        ) : requests.length === 0 ? (
          <Card className="empty-requests-card">
            <Clock size={40} className="empty-icon" />
            <h3>No Nursing Requests Found</h3>
            <p>You have not submitted any nursing care requests yet. Schedule a professional nursing care appointment today.</p>
            <Button variant="primary" size="md" onClick={() => navigate('/book-appointment')}>
              Book Nursing Appointment
            </Button>
          </Card>
        ) : (
          <div className="requests-cards-stack">
            {requests.map((req) => {
              const isTarget = req.id === targetRequestId;
              const isPendingApproval = req.status === 'Pending Approval' || req.status === 'New Request';
              const isAccepted = req.status === 'Accepted';
              const isRejected = req.status === 'Rejected';
              const isPaymentPending = req.paymentStatus === 'Payment Pending' || req.status === 'Payment Pending';
              const isPaymentSuccessful = req.paymentStatus === 'Payment Successful' || req.status === 'Payment Successful';
              const isNurseAssigned = req.status === 'Nurse Assigned' || req.assignmentStatus === 'Nurse Assigned' || req.assignedAgent;

              return (
                <Card
                  key={req.id}
                  className={`request-master-card ${isTarget ? 'target-highlighted' : ''}`}
                >
                  {/* Top Bar */}
                  <div className="request-card-top-bar">
                    <div className="req-id-wrap">
                      <span className="req-id-tag">{req.id}</span>
                      <h3 className="req-patient-name">{req.patientName}</h3>
                    </div>

                    <div className="req-status-pill-wrap">
                      {isPendingApproval && (
                        <span className="lifecycle-badge badge-pending">
                          <Clock size={14} className="spin-slow" /> Pending Approval
                        </span>
                      )}
                      {isAccepted && !isPaymentPending && (
                        <span className="lifecycle-badge badge-accepted">
                          <CheckCircle2 size={14} /> Request Accepted
                        </span>
                      )}
                      {isRejected && (
                        <span className="lifecycle-badge badge-rejected">
                          <XCircle size={14} /> Request Rejected
                        </span>
                      )}
                      {isPaymentPending && (
                        <span className="lifecycle-badge badge-payment-pending">
                          <Receipt size={14} /> Payment Pending
                        </span>
                      )}
                      {isPaymentSuccessful && !isNurseAssigned && (
                        <span className="lifecycle-badge badge-paid">
                          <CheckCircle2 size={14} /> Payment Successful
                        </span>
                      )}
                      {isNurseAssigned && (
                        <span className="lifecycle-badge badge-assigned">
                          <UserCheck size={14} /> Nurse Assigned
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Clinical Intake Information Grid */}
                  <div className="request-clinical-grid">
                    <div className="c-item">
                      <span className="c-label">Patient Name</span>
                      <strong className="c-val">{req.patientName}</strong>
                    </div>

                    <div className="c-item">
                      <span className="c-label">Service Requested</span>
                      <strong className="c-val text-primary">{req.purpose}</strong>
                    </div>

                    <div className="c-item">
                      <span className="c-label">Request Submission Date</span>
                      <span className="c-val">{req.requestDate}</span>
                    </div>

                    <div className="c-item">
                      <span className="c-label">Request Status</span>
                      <span className="c-val font-semibold">{req.status || req.requestStatus || 'Pending Approval'}</span>
                    </div>

                    <div className="c-item">
                      <span className="c-label">Payment Status</span>
                      <span className="c-val font-semibold">{req.paymentStatus || 'Not Initiated'}</span>
                    </div>

                    <div className="c-item">
                      <span className="c-label">Treatment Time / Shift</span>
                      <strong className="c-val">{req.treatmentTime}</strong>
                    </div>

                    <div className="c-item full">
                      <span className="c-label">Residence Address for Nurse Dispatch</span>
                      <span className="c-val">{req.address}</span>
                    </div>

                    {req.description && (
                      <div className="c-item full">
                        <span className="c-label">Clinical Description</span>
                        <p className="c-desc">{req.description}</p>
                      </div>
                    )}
                  </div>

                  {/* ================= STAGE 1: PENDING APPROVAL ================= */}
                  {isPendingApproval && (
                    <div className="stage-card stage-pending-approval">
                      <div className="stage-icon-col">
                        <Clock size={28} className="stage-icon-amber" />
                      </div>
                      <div className="stage-text-col">
                        <h4>Pending Approval</h4>
                        <p>
                          Your request is currently under review by our team. Please wait for confirmation.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* ================= STAGE 2: ACCEPTED ================= */}
                  {isAccepted && !isPaymentPending && (
                    <div className="stage-card stage-accepted">
                      <div className="stage-icon-col">
                        <CheckCircle2 size={28} className="stage-icon-green" />
                      </div>
                      <div className="stage-text-col">
                        <h4>Request Accepted</h4>
                        <p>
                          Good news! Your request has been accepted. Please check your payment details below.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* ================= STAGE 3: REJECTED ================= */}
                  {isRejected && (
                    <div className="stage-card stage-rejected">
                      <div className="stage-icon-col">
                        <XCircle size={28} className="stage-icon-red" />
                      </div>
                      <div className="stage-text-col">
                        <h4>Request Rejected</h4>
                        <p>
                          Unfortunately, your request has been rejected.
                        </p>
                        {req.rejectionReason && (
                          <p className="rejection-reason-text">
                            <strong>Reason:</strong> {req.rejectionReason}
                          </p>
                        )}
                        <small className="rejected-date-text">Decision recorded on: {req.rejectedDate || 'Recently'}</small>
                      </div>
                    </div>
                  )}

                  {/* ================= STAGE 4: PAYMENT PENDING (Payment Details Card) ================= */}
                  {isPaymentPending && (
                    <div className="stage-card stage-payment-request">
                      <div className="payment-request-card-inner">
                        <div className="p-req-top">
                          <div className="p-req-title-wrap">
                            <Receipt size={22} className="receipt-icon" />
                            <div>
                              <h4>Payment Details</h4>
                              <p className="p-req-sub">Payment ID: {req.paymentId || req.paymentRequestId || `PAY-${req.id.replace(/\D/g, '')}`} • Request ID: {req.id}</p>
                            </div>
                          </div>
                          <div className="p-req-amount-box">
                            <span className="p-req-amount-label">Amount</span>
                            <strong className="p-req-amount">{req.paymentAmount || '₹5,000'}</strong>
                          </div>
                        </div>

                        <div className="p-req-desc-box">
                          <div><strong>Payment Description:</strong> {req.paymentDescription || 'Nursing Service Advance Payment'}</div>
                          {req.paymentNotes && (
                            <div style={{ marginTop: '6px' }}><strong>Payment Notes:</strong> {req.paymentNotes}</div>
                          )}
                        </div>

                        <div className="p-req-footer">
                          <div className="p-req-date-meta">
                            <span className="p-req-date-text">
                              Date Payment Was Requested: {req.paymentRequestDate || req.requestDate}
                            </span>
                            {req.paymentDueDate && (
                              <span className="p-req-date-text"> • Due Date: {req.paymentDueDate}</span>
                            )}
                            <span className="p-req-date-text"> • Status: <strong>{req.paymentStatus}</strong></span>
                          </div>
                          <Button
                            variant="primary"
                            size="md"
                            icon={CreditCard}
                            iconPosition="left"
                            onClick={() => setActivePaymentPatient(req)}
                          >
                            Pay Now
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ================= STAGE 5: PAYMENT SUCCESSFUL ================= */}
                  {isPaymentSuccessful && (
                    <div className="stage-card stage-payment-cleared">
                      <div className="stage-icon-col">
                        <CheckCircle2 size={28} className="stage-icon-green" />
                      </div>
                      <div className="stage-text-col">
                        <div className="cleared-header-row">
                          <h4>Payment Successful ({req.paymentAmount})</h4>
                          <span className="txn-id-tag">Txn: {req.transactionId || 'TXN-VERIFIED'}</span>
                        </div>
                        <p>
                          Your payment has been completed successfully. Your nursing service request is now ready for nurse assignment.
                        </p>
                        <div className="cleared-meta-row">
                          <span>Payment Date: {req.paymentDate || 'Verified'}</span>
                          <span>Method: {req.paymentMethod || 'Online Payment'}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ================= STAGE 6: NURSE ASSIGNED (Section 13) ================= */}
                  {isNurseAssigned && req.assignedAgent && (
                    <div className="stage-card stage-nurse-assigned">
                      <div className="nurse-assigned-header">
                        <div className="nurse-badge-heading">
                          <UserCheck size={20} className="nurse-check-icon" />
                          <h4>Assigned Healthcare Nurse</h4>
                        </div>
                        <span className="booking-active-badge">Booking Status: Active</span>
                      </div>

                      <div className="assigned-nurse-card">
                        <img
                          src={
                            req.assignedAgent.avatar ||
                            'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80'
                          }
                          alt={req.assignedAgent.name}
                          className="assigned-nurse-photo"
                        />
                        <div className="assigned-nurse-details">
                          <div className="nurse-name-line">
                            <strong className="assigned-nurse-name">{req.assignedAgent.name}</strong>
                            <span className="nurse-agent-id">{req.assignedAgent.agentId || 'CP-AGT-01'}</span>
                          </div>

                          <div className="nurse-creds-row">
                            <span className="cred-chip">
                              <Award size={13} /> {req.assignedAgent.qualification || 'B.Sc Nursing, BLS/ACLS'}
                            </span>
                            <span className="cred-chip">
                              <ShieldCheck size={13} /> {req.assignedAgent.specialization || 'Clinical Nursing'}
                            </span>
                            <span className="cred-chip rating">
                              ★ {req.assignedAgent.rating || '4.9 / 5.0'}
                            </span>
                          </div>

                          <div className="nurse-contact-bar">
                            <span>
                              <Phone size={13} /> Contact: {req.assignedAgent.phone || '+91 98765 43210'}
                            </span>
                            <span>Assigned On: {req.assignedAgent.assignedAt || req.requestDate}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        {/* Payment Checkout Modal */}
        {activePaymentPatient && (
          <PaymentModal
            isOpen={Boolean(activePaymentPatient)}
            onClose={() => setActivePaymentPatient(null)}
            patient={activePaymentPatient}
            onPaymentSuccess={(res) => {
              setPaymentSuccessData({
                ...res,
                patientId: activePaymentPatient.id,
              });
              loadRequests();
            }}
          />
        )}
      </div>
    </div>
  );
}

export default UserRequests;
