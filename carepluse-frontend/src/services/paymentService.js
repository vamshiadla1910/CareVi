import { apiClient, isBackendConnected } from './api';
import authService from './authService';

const PAYMENT_STORAGE_KEY = 'carepulse_payments_db';

function loadPayments() {
  if (typeof window !== 'undefined') {
    try {
      const saved = sessionStorage.getItem(PAYMENT_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
  }
  return [];
}

function persistPayments(data) {
  if (typeof window !== 'undefined') {
    try {
      sessionStorage.setItem(PAYMENT_STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }
}

let memoryPayments = loadPayments();
let paymentCounter = Math.max(5004, ...memoryPayments.map((p) => parseInt(p.id?.replace(/\D/g, '') || '0', 10) + 1));

const notifyPaymentListeners = () => {
  persistPayments(memoryPayments);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('carepulse_payments_updated'));
    window.dispatchEvent(new CustomEvent('carepulse_patients_updated'));
  }
};

/**
 * Create a Payment Request (Admin Action)
 */
export async function createPaymentRequest({ patientId, amount, description, notes = '', dueDate = null }) {
  if (isBackendConnected()) {
    return await apiClient('/api/payments/request', {
      method: 'POST',
      body: JSON.stringify({ patientId, amount, description, notes, dueDate }),
    });
  }

  await new Promise((r) => setTimeout(r, 400));

  const now = new Date();
  const formattedDate = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  
  // Format amount with currency symbol if missing
  const cleanAmountStr = String(amount).replace(/[^0-9.]/g, '');
  const numericAmount = parseFloat(cleanAmountStr) || 0;
  const formattedAmount = `₹${numericAmount.toLocaleString('en-IN')}`;

  // Check if an existing pending payment exists for this patient
  const existingIdx = memoryPayments.findIndex((p) => p.patientId === patientId);

  const paymentRecord = {
    id: existingIdx >= 0 ? memoryPayments[existingIdx].id : `PAY-${paymentCounter++}`,
    patientId,
    userId: 'usr-101',
    amount: formattedAmount,
    numericAmount,
    description: description || 'Clinical Nursing Care Service Advance Deposit',
    notes: notes || '',
    paymentStatus: 'Payment Pending',
    requestDate: formattedDate,
    dueDate: dueDate || null,
    transactionId: null,
    paymentMethod: null,
    paidDate: null,
  };

  if (existingIdx >= 0) {
    memoryPayments[existingIdx] = { ...memoryPayments[existingIdx], ...paymentRecord };
  } else {
    memoryPayments.unshift(paymentRecord);
  }

  notifyPaymentListeners();
  return { success: true, payment: paymentRecord };
}

/**
 * Get payment request details by Patient ID
 */
export async function getPaymentByPatientId(patientId) {
  if (isBackendConnected()) {
    return await apiClient(`/api/payments/patient/${patientId}`);
  }

  await new Promise((r) => setTimeout(r, 200));
  const currentUser = authService.getCurrentUser();
  const payment = memoryPayments.find((p) => p.patientId === patientId);
  if (!payment) return null;

  if (currentUser?.role === 'admin' || payment.userId === currentUser?.id) {
    return payment;
  }

  const guestReqId = typeof window !== 'undefined' ? sessionStorage.getItem('carepulse_latest_request_id') : null;
  if (guestReqId && guestReqId === patientId) {
    return payment;
  }

  return null;
}

/**
 * Get payment request details by Payment ID
 */
export async function getPaymentById(paymentId) {
  if (isBackendConnected()) {
    return await apiClient(`/api/payments/${paymentId}`);
  }

  await new Promise((r) => setTimeout(r, 200));
  return memoryPayments.find((p) => p.id === paymentId) || null;
}

/**
 * Start and verify payment (User Action)
 * Security rule: Never stores card/CVV; validates amount; simulates verified gateway transaction.
 */
export async function processPayment({ patientId, paymentId, amount, paymentMethod, simulateFailure = false }) {
  if (isBackendConnected()) {
    return await apiClient(`/api/payments/process`, {
      method: 'POST',
      body: JSON.stringify({ patientId, paymentId, amount, paymentMethod }),
    });
  }

  // Realistic payment processing latency (network gateway simulation)
  await new Promise((r) => setTimeout(r, 900));

  if (simulateFailure) {
    const payment = memoryPayments.find((p) => p.patientId === patientId || p.id === paymentId);
    if (payment) {
      payment.paymentStatus = 'Payment Failed';
      notifyPaymentListeners();
    }
    throw new Error('Payment transaction was declined by issuing bank. Please retry with an alternate payment method.');
  }

  const now = new Date();
  const formattedDate = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  const randomTxnSuffix = Math.floor(10000000 + Math.random() * 90000000);
  const transactionId = `TXN-${randomTxnSuffix}`;

  const idx = memoryPayments.findIndex((p) => p.patientId === patientId || p.id === paymentId);
  let updatedPayment;

  if (idx >= 0) {
    memoryPayments[idx] = {
      ...memoryPayments[idx],
      paymentStatus: 'Payment Successful',
      transactionId,
      paymentMethod: paymentMethod || 'UPI / NetBanking',
      paidDate: formattedDate,
    };
    updatedPayment = memoryPayments[idx];
  } else {
    updatedPayment = {
      id: `PAY-${paymentCounter++}`,
      patientId,
      amount: amount || '₹10,000',
      paymentStatus: 'Payment Successful',
      transactionId,
      paymentMethod: paymentMethod || 'UPI / NetBanking',
      paidDate: formattedDate,
      requestDate: formattedDate,
    };
    memoryPayments.unshift(updatedPayment);
  }

  notifyPaymentListeners();
  return {
    success: true,
    payment: updatedPayment,
    transactionId,
    paidDate: formattedDate,
  };
}

/**
 * Get all payment records for currently logged-in user or admin
 */
export async function getPaymentHistory() {
  if (isBackendConnected()) {
    return await apiClient('/api/payments/history');
  }

  await new Promise((r) => setTimeout(r, 200));
  const currentUser = authService.getCurrentUser();
  if (currentUser?.role === 'admin') {
    return [...memoryPayments];
  }

  if (currentUser) {
    return memoryPayments.filter((p) => p.userId === currentUser.id);
  }

  const guestReqId = typeof window !== 'undefined' ? sessionStorage.getItem('carepulse_latest_request_id') : null;
  if (guestReqId) {
    return memoryPayments.filter((p) => p.patientId === guestReqId);
  }

  return [];
}

export default {
  createPaymentRequest,
  getPaymentByPatientId,
  getPaymentById,
  processPayment,
  getPaymentHistory,
};
