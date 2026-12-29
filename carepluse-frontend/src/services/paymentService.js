import { backendRequest } from './authService';
import { adminBackendRequest } from './adminAuthService';

const PAYMENTS = '/api/v1/payments';
const PAYMENT_REQUESTS = `${PAYMENTS}/request/`;

function accountRequest(url, options) {
  const isAdminRoute = window.location.pathname.startsWith('/admin');
  return { true: adminBackendRequest, false: backendRequest }[isAdminRoute](url, options);
}

export async function createPaymentRequest({ patientId, amount, description, notes = '', dueDate = null }) {
  const numericAmount = Number(String(amount).replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error('Enter a valid payment amount.');
  }
  const data = await accountRequest(PAYMENT_REQUESTS, {
    method: 'POST',
    body: {
      booking_reference: patientId,
      patient_id: patientId,
      patientId,
      amount: numericAmount.toFixed(2),
      description: description || '',
      notes,
      due_date: dueDate || null,
      dueDate: dueDate || null,
    },
  });
  return data.payment_request || data.payment || data;
}

export async function getPaymentById(paymentRequestId) {
  const data = await accountRequest(`${PAYMENTS}/${paymentRequestId}/`);
  return data.payment_request || data.payment || null;
}

export async function getPaymentHistory() {
  const data = await accountRequest(`${PAYMENTS}/`);
  const requests = Array.isArray(data)
    ? data
    : data.payment_requests || data.payments || data.results || [];
  return requests.map((item) => item.payment_request || item.payment || item);
}

export async function createCashfreeCheckout(paymentRequestId) {
  return accountRequest(`${PAYMENTS}/${paymentRequestId}/order/`, { method: 'POST', body: {} });
}

export async function verifyPaymentRequest(paymentRequestId) {
  const data = await accountRequest(`${PAYMENTS}/${paymentRequestId}/verify/`, { method: 'POST', body: {} });
  return data.payment_request || data.payment || null;
}

/* Cashfree's checkout script, loaded once and shared (used by PaymentModal.jsx). */
let cashfreeSdkPromise;

export function loadCashfreeSdk() {
  if (window.Cashfree) return Promise.resolve(window.Cashfree);
  if (!cashfreeSdkPromise) {
    cashfreeSdkPromise = new Promise((resolve, reject) => {
      const existingScript = document.querySelector('script[data-cashfree-sdk]');
      const script = existingScript || document.createElement('script');
      script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
      script.async = true;
      script.dataset.cashfreeSdk = 'true';
      script.onload = () => {
        if (window.Cashfree) resolve(window.Cashfree);
        else reject(new Error('Cashfree checkout could not be initialized. Please try again.'));
      };
      script.onerror = () => reject(new Error('Cashfree checkout could not be loaded. Check your connection and try again.'));
      if (!existingScript) document.head.appendChild(script);
    }).catch((error) => {
      cashfreeSdkPromise = null;
      throw error;
    });
  }
  return cashfreeSdkPromise;
}

export default {
  createPaymentRequest,
  getPaymentById,
  getPaymentHistory,
  createCashfreeCheckout,
  verifyPaymentRequest,
};
