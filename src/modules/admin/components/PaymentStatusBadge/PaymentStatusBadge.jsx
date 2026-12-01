import React from 'react';
import './PaymentStatusBadge.css';
export function PaymentStatusBadge({ status, size = 'sm' }) {
  const cleanStatus = status || 'Not Initiated';
  return <span className={`payment-status-badge size-${size}`}>{cleanStatus}</span>;
}
export default PaymentStatusBadge;