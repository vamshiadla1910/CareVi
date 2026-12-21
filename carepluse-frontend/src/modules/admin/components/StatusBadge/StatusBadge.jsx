import React from 'react';
import Badge from '../../../../components/Shared/Badge/Badge';
import './StatusBadge.css';
export function StatusBadge({ status, size = 'md' }) {
  let variant = 'default';
  switch (status) {
    case 'New Request': case 'Pending Approval': variant = 'pending-approval'; break;
    case 'Accepted': case 'Confirmed': case 'Approved': case 'Email Sent': variant = 'accepted'; break;
    case 'Payment Pending': variant = 'payment-pending'; break;
    case 'Payment Processing': variant = 'payment-processing'; break;
    case 'Payment Successful': variant = 'payment-successful'; break;
    case 'Nurse Assigned': case 'Assigned to Agent': case 'Assigned': variant = 'nurse-assigned'; break;
    case 'Contacted': variant = 'contacted'; break;
    case 'Submitted': variant = 'submitted'; break;
    case 'Under Review': variant = 'under-review'; break;
    case 'Shortlisted': variant = 'shortlisted'; break;
    case 'Rejected': variant = 'rejected'; break;
    default: variant = 'default';
  }
  return <Badge variant={variant} size={size} className="admin-status-badge">{status}</Badge>;
}
export default StatusBadge;