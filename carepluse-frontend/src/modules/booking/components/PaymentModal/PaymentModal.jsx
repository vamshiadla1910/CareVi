import React, { useState } from 'react';
import Modal from '../../../../components/Shared/Modal/Modal';
import Button from '../../../../components/Button/Button';
import { AlertCircle, CheckCircle2, CreditCard, LockKeyhole, ShieldCheck } from 'lucide-react';
import { createCashfreeCheckout, verifyPaymentRequest } from '../../../../services/paymentService';
import './PaymentModal.css';

let cashfreeSdkPromise;

function loadCashfreeSdk() {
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

function formatAmount(value, currency = 'INR') {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return 'Amount unavailable';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function PaymentModal({ isOpen, onClose, patient }) {
  const [processing, setProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [paymentRequest, setPaymentRequest] = useState(null);

  if (!patient) return null;

  const amount = formatAmount(patient.numericAmount ?? patient.paymentAmount);
  const paid = paymentRequest?.status === 'PAID';

  const handlePayNow = async () => {
    if (!patient.paymentRequestId) {
      setErrorMessage('This booking does not have a payment request yet. Please contact the care team.');
      return;
    }

    setProcessing(true);
    setErrorMessage('');
    try {
      const checkout = await createCashfreeCheckout(patient.paymentRequestId);
      if (!checkout.payment_session_id) {
        if (checkout.mode === 'local_simulation') {
          throw new Error('The backend is still using local_simulation. Restart it with PAYMENT_MODE=cashfree_sandbox and configure rotated Cashfree sandbox keys.');
        }
        throw new Error(`Cashfree did not return a payment session (backend mode: ${checkout.mode || 'unknown'}). Check the backend mode and sandbox credentials.`);
      }
      const Cashfree = await loadCashfreeSdk();
      const cashfree = Cashfree({
        mode: checkout.mode === 'cashfree_production' || checkout.environment === 'production'
          ? 'production'
          : 'sandbox',
      });
      const checkoutResult = await cashfree.checkout({
        paymentSessionId: checkout.payment_session_id,
        redirectTarget: '_modal',
      });
      if (checkoutResult?.error) {
        setErrorMessage(checkoutResult.error.message || 'Checkout was closed or could not be completed.');
        return;
      }
      if (checkoutResult?.redirect) return;

      const verified = await verifyPaymentRequest(patient.paymentRequestId);
      setPaymentRequest(verified);
      window.dispatchEvent(new CustomEvent('carepulse_patients_updated'));
      if (verified.status !== 'PAID') {
        setErrorMessage('Payment is not confirmed yet. If your account was debited, please refresh your booking history before trying again.');
      }
    } catch (error) {
      setErrorMessage(error.message || 'Unable to open secure checkout. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={paid ? 'Payment confirmed' : 'Complete your payment'}
      maxWidth="680px"
      footer={(
        <div className="payment-modal-footer">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={processing}>
            Close
          </Button>
          {!paid && (
            <Button
              variant="primary"
              size="md"
              loading={processing}
              icon={LockKeyhole}
              iconPosition="left"
              onClick={handlePayNow}
            >
              {processing ? 'Opening secure checkout...' : `Continue to pay ${amount}`}
            </Button>
          )}
        </div>
      )}
    >
      <div className="payment-modal-content">
        <div className="payment-checkout-heading">
          <div>
            <span className="payment-eyebrow">SECURE PATIENT PAYMENT</span>
            <h2>{paid ? 'Your payment is confirmed' : 'Pay securely with Cashfree'}</h2>
            <p>
              {paid
                ? 'The care team can now continue with your booking.'
                : 'Choose UPI, PhonePe, cards, net banking, or another supported method in Cashfree checkout.'}
            </p>
          </div>
          <div className="payment-amount-card">
            <span>Amount due</span>
            <strong>{amount}</strong>
          </div>
        </div>

        <div className="checkout-summary-box">
          <div className="summary-line">
            <span className="summary-label">Patient</span>
            <strong className="summary-val">{patient.patientName || 'Patient'}</strong>
          </div>
          <div className="summary-line">
            <span className="summary-label">Request ID</span>
            <strong className="summary-val monospace">{patient.id}</strong>
          </div>
          <div className="summary-line">
            <span className="summary-label">Care service</span>
            <strong className="summary-val">{patient.purpose || 'Nursing care service'}</strong>
          </div>
          {patient.paymentDescription && (
            <p className="summary-desc">{patient.paymentDescription}</p>
          )}
        </div>

        {errorMessage && (
          <div className="payment-error-alert" role="alert">
            <AlertCircle size={18} />
            <p>{errorMessage}</p>
          </div>
        )}

        {paid ? (
          <div className="payment-demo-result">
            <div className="demo-result-icon"><CheckCircle2 size={32} /></div>
            <p>Payment status: <strong>Verified by the server</strong></p>
            {paymentRequest.payment_method && <p>Method: {paymentRequest.payment_method}</p>}
          </div>
        ) : (
          <div className="security-assurance-banner" role="note">
            <ShieldCheck size={19} />
            <p>
              <strong>Secure gateway checkout.</strong> Payment details are entered on Cashfree;
              this site never collects or stores your card or UPI credentials.
            </p>
            <CreditCard size={19} />
          </div>
        )}
      </div>
    </Modal>
  );
}

export default PaymentModal;
