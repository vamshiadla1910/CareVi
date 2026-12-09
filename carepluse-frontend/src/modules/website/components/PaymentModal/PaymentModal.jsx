import React, { useState } from 'react';
import Modal from '../../../../components/Shared/Modal/Modal';
import Button from '../../../../components/Button/Button';
import { processPayment } from '../../../../services/paymentService';
import { recordPaymentSuccess } from '../../../../services/patientService';
import { useNotification } from '../../../../context/NotificationContext';
import {
  CreditCard,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Lock,
  Smartphone,
  Building,
  RefreshCw
} from 'lucide-react';
import './PaymentModal.css';

export function PaymentModal({ isOpen, onClose, patient, onPaymentSuccess }) {
  const { addToast } = useNotification();

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('ananya@okhdfcbank');
  const [cardNumber, setCardNumber] = useState('•••• •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('•••');
  const [cardHolder, setCardHolder] = useState('Ananya Deshpande');
  const [bankName, setBankName] = useState('HDFC Bank');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!patient) return null;

  const handlePayNow = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setProcessing(true);

    try {
      // 1. Process payment via secure service abstraction
      const paymentResult = await processPayment({
        patientId: patient.id,
        amount: patient.paymentAmount,
        paymentMethod: paymentMethod === 'UPI' ? `UPI (${upiId})` : paymentMethod === 'Card' ? 'Credit Card (Online)' : `Net Banking (${bankName})`,
        simulateFailure,
      });

      // 2. Update patient record with verified payment details
      await recordPaymentSuccess(patient.id, {
        transactionId: paymentResult.transactionId,
        paymentMethod: paymentMethod === 'UPI' ? 'UPI / Online' : paymentMethod === 'Card' ? 'Credit Card' : 'Net Banking',
        paidDate: paymentResult.paidDate,
        amount: patient.paymentAmount,
      });

      addToast('Payment verified successfully!', 'success');
      if (onPaymentSuccess) {
        onPaymentSuccess({
          transactionId: paymentResult.transactionId,
          amount: patient.paymentAmount,
          paymentDate: paymentResult.paidDate,
          paymentMethod: paymentMethod === 'UPI' ? 'UPI / QR' : paymentMethod === 'Card' ? 'Credit Card' : 'Net Banking',
        });
      }
      onClose();
    } catch (err) {
      setErrorMessage(err.message || 'Payment transaction failed. Please retry.');
      addToast(err.message || 'Payment declined.', 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Secure Healthcare Service Checkout"
      maxWidth="580px"
      footer={
        <div className="payment-modal-footer">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={processing}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            loading={processing}
            icon={Lock}
            iconPosition="left"
            onClick={handlePayNow}
          >
            {processing ? 'Verifying Transaction...' : `Pay ${patient.paymentAmount || '₹10,000'}`}
          </Button>
        </div>
      }
    >
      <div className="payment-modal-content">
        {/* Order Summary Box */}
        <div className="checkout-summary-box">
          <div className="summary-line">
            <span className="summary-label">Patient Request ID:</span>
            <strong className="summary-val monospace">{patient.id}</strong>
          </div>
          <div className="summary-line">
            <span className="summary-label">Patient Name:</span>
            <span className="summary-val">{patient.patientName}</span>
          </div>
          <div className="summary-line">
            <span className="summary-label">Care Service:</span>
            <span className="summary-val text-primary">{patient.purpose}</span>
          </div>
          <div className="summary-line highlight-line">
            <span className="summary-label">Total Amount Payable:</span>
            <strong className="summary-amount">{patient.paymentAmount || '₹10,000'}</strong>
          </div>
          {patient.paymentDescription && (
            <p className="summary-desc">{patient.paymentDescription}</p>
          )}
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="payment-error-alert" role="alert">
            <AlertCircle size={18} className="error-icon" />
            <div>
              <strong>Payment Failed</strong>
              <p>{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Payment Method Selector Tabs */}
        <div className="payment-method-selector">
          <label className="section-title">Select Payment Method:</label>
          <div className="method-tabs-grid">
            <button
              type="button"
              className={`method-tab-btn ${paymentMethod === 'UPI' ? 'tab-active' : ''}`}
              onClick={() => { setPaymentMethod('UPI'); setErrorMessage(''); }}
            >
              <Smartphone size={18} />
              <span>UPI / QR</span>
            </button>

            <button
              type="button"
              className={`method-tab-btn ${paymentMethod === 'Card' ? 'tab-active' : ''}`}
              onClick={() => { setPaymentMethod('Card'); setErrorMessage(''); }}
            >
              <CreditCard size={18} />
              <span>Debit / Credit Card</span>
            </button>

            <button
              type="button"
              className={`method-tab-btn ${paymentMethod === 'NetBanking' ? 'tab-active' : ''}`}
              onClick={() => { setPaymentMethod('NetBanking'); setErrorMessage(''); }}
            >
              <Building size={18} />
              <span>Net Banking</span>
            </button>
          </div>
        </div>

        {/* Method Specific Form */}
        <div className="method-form-container">
          {paymentMethod === 'UPI' && (
            <div className="upi-form">
              <label className="field-lbl">Enter UPI ID (VPA)</label>
              <input
                type="text"
                placeholder="e.g. yourname@okhdfcbank"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="checkout-input"
                required
              />
              <span className="field-hint">Supports Google Pay, PhonePe, Paytm, BHIM UPI.</span>
            </div>
          )}

          {paymentMethod === 'Card' && (
            <div className="card-form-grid">
              <div className="form-cell full">
                <label className="field-lbl">Cardholder Name</label>
                <input
                  type="text"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  className="checkout-input"
                  required
                />
              </div>
              <div className="form-cell full">
                <label className="field-lbl">Card Number</label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="checkout-input"
                  required
                />
              </div>
              <div className="form-cell">
                <label className="field-lbl">Valid Thru (MM/YY)</label>
                <input
                  type="text"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  className="checkout-input"
                  required
                />
              </div>
              <div className="form-cell">
                <label className="field-lbl">CVV</label>
                <input
                  type="password"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value)}
                  className="checkout-input"
                  maxLength="4"
                  required
                />
              </div>
            </div>
          )}

          {paymentMethod === 'NetBanking' && (
            <div className="netbanking-form">
              <label className="field-lbl">Select Your Bank</label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="checkout-select"
              >
                <option value="HDFC Bank">HDFC Bank</option>
                <option value="State Bank of India">State Bank of India (SBI)</option>
                <option value="ICICI Bank">ICICI Bank</option>
                <option value="Axis Bank">Axis Bank</option>
                <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
              </select>
            </div>
          )}
        </div>

        {/* Security Assurance Badge */}
        <div className="security-assurance-banner">
          <ShieldCheck size={20} className="shield-icon" />
          <p>
            256-bit Encrypted Healthcare Payment Gateway. Card details are never stored. Your nursing request advances immediately upon bank clearance.
          </p>
        </div>

        {/* Development Failure Simulator Toggle */}
        <div className="failure-simulation-row">
          <label className="simulation-checkbox-label">
            <input
              type="checkbox"
              checked={simulateFailure}
              onChange={(e) => setSimulateFailure(e.target.checked)}
            />
            <span>Simulate Bank Decline (Test Error Handling & Retry)</span>
          </label>
        </div>
      </div>
    </Modal>
  );
}

export default PaymentModal;
