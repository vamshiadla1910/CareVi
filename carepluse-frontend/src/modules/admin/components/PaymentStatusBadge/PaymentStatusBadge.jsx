import React from 'react';
import './PaymentStatusBadge.css';
import { PAYMENT_STATUS } from '../../../../app/config/statuses';
export function PaymentStatusBadge({ status, size = 'sm' }) {
  const cleanStatus = status || PAYMENT_STATUS.NOT_INITIATED;
  return <span className={`payment-status-badge size-${size}`}>{cleanStatus}</span>;
}
export default PaymentStatusBadge;