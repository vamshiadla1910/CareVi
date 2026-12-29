import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../../../context/AuthContext';
import Button from '../../../../../components/Button/Button';
import {
  CheckCircle2,
  Clock,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
  Home
} from 'lucide-react';
import './SubmissionWaitingScreen.css';
import { ROUTES } from '../../../../../app/config/routes';
import { STORAGE_KEYS } from '../../../../../app/config/storageKeys';

export function SubmissionWaitingScreen({ patient, onReset, message }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  if (!patient) return null;

  const leadMessage =
    message ||
    'Thank you for choosing our nursing care services. Your request has been received and is currently awaiting review by our team.';

  const handleViewMyRequest = () => {
    // Preserve request in localStorage
    try {
      localStorage.setItem(STORAGE_KEYS.LATEST_REQUEST_ID, patient.id);
    } catch (e) {
      // ignore
    }

    if (isAuthenticated) {
      navigate(`/profile/requests?requestId=${patient.id}`);
    } else {
      // Non-authenticated user: redirect to login or request tracker
      navigate(`/login?redirect=/profile/requests&requestId=${patient.id}`);
    }
  };

  return (
    <div className="submission-waiting-screen" role="region" aria-label="Submission Confirmation">
      <div className="waiting-card">
        {/* Top Success Badge */}
        <div className="waiting-icon-wrap">
          <CheckCircle2 size={48} className="waiting-success-icon" />
        </div>

        <h2 className="waiting-heading">Your Request Has Been Submitted!</h2>

        <p className="waiting-lead-message">
          {leadMessage}
        </p>

        {/* Request ID & Status Card */}
        <div className="waiting-meta-box">
          <div className="meta-row">
            <span className="meta-label">Request ID:</span>
            <strong className="meta-value request-id-tag">{patient.id}</strong>
          </div>

          <div className="meta-row">
            <span className="meta-label">Request Status:</span>
            <span className="status-badge-pending">
              <Clock size={14} className="spin-slow" /> Pending Approval
            </span>
          </div>

          <div className="meta-row">
            <span className="meta-label">Submitted Date & Time:</span>
            <span className="meta-value">{patient.requestDate || 'Just now'}</span>
          </div>

          <div className="meta-row">
            <span className="meta-label">Patient Name:</span>
            <span className="meta-value">{patient.patientName}</span>
          </div>

          <div className="meta-row">
            <span className="meta-label">Requested Service:</span>
            <span className="meta-value">{patient.purpose}</span>
          </div>
        </div>

        {/* Secondary Review Notice */}
        <div className="waiting-notification-notice">
          <ShieldCheck size={20} className="notice-shield-icon" />
          <p>
            You will be notified once your request has been reviewed. Our clinical supervisor will verify medical requirements and prepare the service quotation.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="waiting-actions-row">
          <Button
            variant="outline"
            size="lg"
            icon={Home}
            iconPosition="left"
            onClick={() => navigate(ROUTES.HOME)}
          >
            Return to Home
          </Button>

          <Button
            variant="primary"
            size="lg"
            icon={ArrowRight}
            iconPosition="right"
            onClick={handleViewMyRequest}
          >
            View My Requests
          </Button>

          {onReset && (
            <Button
              variant="ghost"
              size="sm"
              icon={RefreshCw}
              iconPosition="left"
              onClick={onReset}
            >
              Submit Another Request
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default SubmissionWaitingScreen;
