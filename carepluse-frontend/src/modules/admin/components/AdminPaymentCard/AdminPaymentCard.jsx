import React, { useState, useEffect } from 'react';
import Button from '../../../../components/Button/Button';
import PaymentStatusBadge from '../PaymentStatusBadge/PaymentStatusBadge';
import { sendPaymentRequestToPatient } from '../../../../services/patientService';
import { useNotification } from '../../../../context/NotificationContext';
import { Send, CheckCircle2, AlertCircle, Clock, Receipt } from 'lucide-react';
import './AdminPaymentCard.css';
import { REQUEST_STATUS, LEGACY_REQUEST_STATUS, PAYMENT_STATUS } from '../../../../app/config/statuses';

export function AdminPaymentCard({ patient, onPaymentSent }) {
  const { addToast } = useNotification();
  const [amount, setAmount] = useState('5000');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  if (!patient) return null;

  const isPendingApproval = patient.status === REQUEST_STATUS.PENDING_APPROVAL || patient.status === LEGACY_REQUEST_STATUS.NEW_REQUEST || patient.requestStatus === REQUEST_STATUS.PENDING_APPROVAL;
  const isRejected = patient.status === REQUEST_STATUS.REJECTED || patient.requestStatus === REQUEST_STATUS.REJECTED;
  const isAccepted = !isPendingApproval && !isRejected;
  const isPaid = patient.paymentStatus === PAYMENT_STATUS.SUCCESSFUL || patient.status === PAYMENT_STATUS.SUCCESSFUL;
  const isPendingPayment = patient.paymentStatus === PAYMENT_STATUS.PENDING || patient.status === PAYMENT_STATUS.PENDING;

  useEffect(() => {
    if (patient) {
      const cleanNum = patient.numericAmount || (patient.paymentAmount ? String(patient.paymentAmount).replace(/[^0-9.]/g, '') : '5000');
      setAmount(cleanNum || '5000');
      setDescription(patient.paymentDescription || `Nursing Service Advance Payment for ${patient.purpose || 'Clinical Care'}`);
      setDueDate(patient.paymentDueDate || '');
      setNotes(patient.paymentNotes || '');
      setShowEditForm(!patient.paymentStatus || patient.paymentStatus === PAYMENT_STATUS.NOT_INITIATED);
    }
  }, [patient?.id, patient?.status, patient?.paymentStatus, patient?.paymentAmount, patient?.paymentDescription, patient?.paymentNotes, patient?.paymentDueDate]);

  const handleSendPayment = async (e) => {
    e.preventDefault();
    if (loading) return;
    const numAmount = parseFloat(String(amount).replace(/[^0-9.]/g, ''));
    if (!numAmount || numAmount <= 0) { addToast('Please enter a valid numeric payment amount.', 'error'); return; }
    if (!description.trim()) { addToast('Please enter a payment description.', 'error'); return; }
    if (!isAccepted) { addToast('Accept this patient request before sending a payment request.', 'error'); return; }
    setLoading(true);
    try {
      const updated = await sendPaymentRequestToPatient(patient.id, { amount: numAmount, description: description.trim(), notes: notes.trim(), dueDate: dueDate || null });
      addToast(`Payment request of ${updated.paymentAmount} dispatched successfully.`, 'success');
      setShowEditForm(false);
      if (onPaymentSent) onPaymentSent(updated);
    } catch (err) { addToast(err.message || 'Failed to send payment request.', 'error'); }
    finally { setLoading(false); }
  };

  return (
    <section className="admin-payment-card">
      <div className="payment-card-header">
        <div className="payment-header-left">
          <Receipt size={22} className="payment-card-icon" />
          <h4 className="heading-gradient payment-title">Payment Details / Send Payment</h4>
        </div>
        <PaymentStatusBadge status={patient.paymentStatus} size="md" />
      </div>

      {isPendingApproval && (
        <div className="payment-alert alert-warning"><Clock size={18} /><div><strong>Action Required:</strong> Accept this patient request before sending a payment request.</div></div>
      )}
      {isRejected && (
        <div className="payment-alert alert-danger"><AlertCircle size={18} /><div><strong>Request Rejected:</strong> Payment requests are not available for rejected applications.</div></div>
      )}

      {isPaid && (
        <div className="payment-success-box">
          <div className="success-badge-top"><CheckCircle2 size={18} /><strong className="heading-gradient">Payment Confirmed & Verified</strong></div>
          <div className="payment-meta-grid">
            <div className="meta-item"><span className="sub-hash meta-label">Paid Amount</span><strong className="meta-val">{patient.paymentAmount}</strong></div>
            <div className="meta-item"><span className="sub-hash meta-label">Transaction ID</span><strong className="meta-val monospace">{patient.transactionId || 'TXN-VERIFIED'}</strong></div>
            <div className="meta-item"><span className="sub-hash meta-label">Payment Date</span><span className="meta-val">{patient.paymentDate || 'Verified'}</span></div>
            <div className="meta-item"><span className="sub-hash meta-label">Payment Method</span><span className="meta-val">{patient.paymentMethod || 'Online Payment'}</span></div>
          </div>
        </div>
      )}

      {isPendingPayment && !showEditForm && (
        <div className="payment-pending-box">
          <div className="pending-badge-top"><Clock size={18} /><strong className="heading-gradient">Payment Request Dispatched (Payment Pending)</strong></div>
          <div className="payment-meta-grid">
            <div className="meta-item"><span className="sub-hash meta-label">Payment Amount</span><strong className="meta-val">{patient.paymentAmount}</strong></div>
            <div className="meta-item"><span className="sub-hash meta-label">Date Requested</span><span className="meta-val">{patient.paymentRequestDate || 'Recent'}</span></div>
            {patient.paymentDueDate && (<div className="meta-item"><span className="sub-hash meta-label">Payment Due Date</span><span className="meta-val">{patient.paymentDueDate}</span></div>)}
            <div className="meta-item full"><span className="sub-hash meta-label">Payment Description</span><p className="meta-desc">{patient.paymentDescription}</p></div>
            {patient.paymentNotes && (<div className="meta-item full"><span className="sub-hash meta-label">Payment Notes</span><p className="meta-desc">{patient.paymentNotes}</p></div>)}
          </div>
          <div className="pending-actions"><Button type="button" variant="outline" size="sm" onClick={() => setShowEditForm(true)}>Update / Resend Payment Request</Button></div>
        </div>
      )}

      {(!isPaid || showEditForm) && (!isPendingPayment || showEditForm) && (
        <form onSubmit={handleSendPayment} className="admin-payment-form" noValidate>
          <div className="form-row">
            <div className="form-group flex-1">
              <label className="sub-hash field-label" htmlFor="payment-amount-input">Payment Amount (₹) <span className="req">*</span></label>
              <div className="input-with-symbol"><span className="currency-symbol">₹</span>
                <input id="payment-amount-input" type="number" placeholder="e.g. 5000" value={amount} onChange={(e) => setAmount(e.target.value)} className="payment-input" required min="1" disabled={!isAccepted || loading} />
              </div>
            </div>
            <div className="form-group flex-1">
              <label className="sub-hash field-label" htmlFor="payment-due-date-input">Payment Due Date (Optional)</label>
              <input id="payment-due-date-input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="payment-input" disabled={!isAccepted || loading} />
            </div>
          </div>
          <div className="form-group">
            <label className="sub-hash field-label" htmlFor="payment-description-input">Payment Description <span className="req">*</span></label>
            <input id="payment-description-input" type="text" placeholder="e.g. Nursing Service Advance Payment" value={description} onChange={(e) => setDescription(e.target.value)} className="payment-input" required disabled={!isAccepted || loading} />
          </div>
          <div className="form-group">
            <label className="sub-hash field-label" htmlFor="payment-notes-input">Payment Notes (Optional)</label>
            <textarea id="payment-notes-input" rows="2" placeholder="Optional notes or instructions for the patient..." value={notes} onChange={(e) => setNotes(e.target.value)} className="payment-textarea" disabled={!isAccepted || loading} />
          </div>
          <div className="form-actions-row">
            {showEditForm && isPendingPayment && (<Button type="button" variant="ghost" size="sm" onClick={() => setShowEditForm(false)} disabled={loading}>Cancel</Button>)}
            <Button type="submit" variant="primary" size="sm" loading={loading} disabled={!isAccepted || loading} icon={Send} iconPosition="right">Send Payment</Button>
          </div>
        </form>
      )}
    </section>
  );
}
export default AdminPaymentCard;