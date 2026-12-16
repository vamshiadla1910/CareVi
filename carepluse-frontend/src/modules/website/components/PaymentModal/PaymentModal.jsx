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
  Building
} from 'lucide-react';
import './PaymentModal.css';

export function PaymentModal({ isOpen, onClose, patient, onPaymentSuccess }) {
  const { addToast } = useNotification();

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [bankName, setBankName] = useState('HDFC Bank');
  const [processing, setProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!patient) return null;

  const handlePayNow = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (paymentMethod === 'UPI') {
      const upi = upiId.trim();
      if (!upi || !/^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9.-]{2,}$/.test(upi)) {
        setErrorMessage('Enter a valid UPI ID, for example name@okhdfcbank.');
        return;
      }
    } else if (paymentMethod === 'Card') {
      const digits = cardNumber.replace(/\D/g, '');
      const expiryMatch = /^(\d{2})\/(\d{2})$/.exec(cardExpiry);
      const holderValid = cardHolder.trim().length >= 3;
      let expiryValid = false;
      if (expiryMatch) {
        const month = Number(expiryMatch[1]);
        const year = 2000 + Number(expiryMatch[2]);
        if (month >= 1 && month <= 12) {
          const expiry = new Date(year, month, 0, 23, 59, 59);
          expiryValid = expiry >= new Date();
        }
      }
      if (!holderValid) {
        setErrorMessage('Enter the cardholder name.');
        return;
      }
      if (digits.length !== 16) {
        setErrorMessage('Card number must contain exactly 16 digits.');
        return;
      }
      if (!expiryValid) {
        setErrorMessage('Enter a valid future expiry date in MM/YY format.');
        return;
      }
      if (!/^\d{3,4}$/.test(cardCvv)) {
        setErrorMessage('CVV must contain 3 or 4 digits.');
        return;
      }
    }

    setProcessing(true);

    try {
      // 1. Process payment via secure service abstraction
      const paymentResult = await processPayment({
        patientId: patient.id,
        amount: patient.paymentAmount,
        paymentMethod: paymentMethod === 'UPI' ? `UPI (${upiId})` : paymentMethod === 'Card' ? 'Credit Card (Online)' : `Net Banking (${bankName})`,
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
                  placeholder="Name on card"
                  autoComplete="cc-name"
                  required
                />
              </div>
              <div className="form-cell full">
                <label className="field-lbl">Card Number</label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                  className="checkout-input"
                  placeholder="16-digit card number"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  maxLength="16"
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
                  placeholder="MM/YY"
                  autoComplete="cc-exp"
                  maxLength="5"
                  required
                />
              </div>
              <div className="form-cell">
                <label className="field-lbl">CVV</label>
                <input
                  type="password"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="checkout-input"
                  placeholder="3 or 4 digits"
                  inputMode="numeric"
                  autoComplete="cc-csc"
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
            Demo checkout only: transactions are simulated, and no real payment is made. Do not enter real card or banking details.
          </p>
        </div>
      </div>
    </Modal>
  );
}

export default PaymentModal;
