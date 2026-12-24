import React from 'react';
import Badge from '../../../../components/Shared/Badge/Badge';
import './StatusBadge.css';
import { LEGACY_REQUEST_STATUS, REQUEST_STATUS, APPLICATION_STATUS_LABELS, PAYMENT_STATUS } from '../../../../app/config/statuses';
import { REPLACEMENT_STATUS } from '../../data/adminData';
export function StatusBadge({ status, size = 'md' }) {
  let variant = 'default';
  switch (status) {
    case LEGACY_REQUEST_STATUS.NEW_REQUEST: case REQUEST_STATUS.PENDING_APPROVAL: variant = 'pending-approval'; break;
    case REQUEST_STATUS.ACCEPTED: case LEGACY_REQUEST_STATUS.CONFIRMED: case APPLICATION_STATUS_LABELS.APPROVED: case APPLICATION_STATUS_LABELS.EMAIL_SENT: variant = 'accepted'; break;
    case PAYMENT_STATUS.PENDING: variant = 'payment-pending'; break;
    case 'Payment Processing': variant = 'payment-processing'; break;
    case PAYMENT_STATUS.SUCCESSFUL: variant = 'payment-successful'; break;
    case REQUEST_STATUS.NURSE_ASSIGNED: case LEGACY_REQUEST_STATUS.ASSIGNED_TO_AGENT: case LEGACY_REQUEST_STATUS.ASSIGNED: variant = 'nurse-assigned'; break;
    case 'Contacted': variant = 'contacted'; break;
    case APPLICATION_STATUS_LABELS.SUBMITTED: variant = 'submitted'; break;
    case REPLACEMENT_STATUS.UNDER_REVIEW: variant = 'under-review'; break;
    case APPLICATION_STATUS_LABELS.SHORTLISTED: variant = 'shortlisted'; break;
    case REQUEST_STATUS.REJECTED: variant = 'rejected'; break;
    default: variant = 'default';
  }
  return <Badge variant={variant} size={size} className="admin-status-badge">{status}</Badge>;
}
export default StatusBadge;