import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, CreditCard, Lock, ShieldCheck } from 'lucide-react';
import { paymentApi } from '../../services';
import { money } from '../../utils/format';
import { Modal } from '../common/UI';

export default function RazorpayTestModal({ orderPayload, onClose, onVerified }) {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  if (!orderPayload) return null;
  const { payment, order, booking } = orderPayload;

  const handleSimulatedSuccess = async () => {
    setProcessing(true);
    setError('');
    try {
      const signed = await paymentApi.simulateCheckout({
        paymentId: payment._id,
        outcome: 'success',
      });
      const verified = await paymentApi.verify({
        paymentId: payment._id,
        razorpay_order_id: signed.razorpay_order_id,
        razorpay_payment_id: signed.razorpay_payment_id,
        razorpay_signature: signed.razorpay_signature,
      });
      onVerified(verified);
    } catch (err) {
      setError(err.message || 'Verification failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleSimulatedFail = async () => {
    setProcessing(true);
    setError('');
    try {
      await paymentApi.simulateCheckout({
        paymentId: payment._id,
        outcome: 'fail',
        failureReason: 'Simulated card authentication declined in Test Mode',
      });
      setError('Payment marked as Failed in Test Mode. Your slot hold remains intact until expiry.');
    } catch (err) {
      setError(err.message || 'Unable to simulate failure');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Modal title="Razorpay Test Mode Checkout" onClose={onClose}>
      <div className="rzp-box">
        <div className="rzp-banner">
          <Lock size={16} />
          <span>
            <b>Test Mode Only:</b> Real payments are disabled. No live card or UPI account will be charged.
          </span>
        </div>

        <div className="rzp-summary">
          <div>
            <span>Order ID</span>
            <b>{order.id}</b>
          </div>
          <div>
            <span>Booking Reference</span>
            <b>{booking?.bookingRef || '—'}</b>
          </div>
          <div>
            <span>Payment Type</span>
            <b>{payment.type}</b>
          </div>
          <div>
            <span>Payable Amount</span>
            <strong className="rzp-amount">{money(order.amountInr)}</strong>
          </div>
        </div>

        {booking?.holdExpiresAt && (
          <p className="muted">
            Temporary slot hold active until{' '}
            <b>{new Date(booking.holdExpiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</b>.
          </p>
        )}

        {error && (
          <div className="inline-alert error">
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}

        <div className="rzp-actions">
          <button
            type="button"
            className="primary-btn"
            disabled={processing}
            onClick={handleSimulatedSuccess}
          >
            <CheckCircle2 size={16} />
            {processing ? 'Verifying Signature...' : 'Simulate Successful Payment'}
          </button>

          <button
            type="button"
            className="secondary-btn"
            disabled={processing}
            onClick={handleSimulatedFail}
          >
            <CreditCard size={16} />
            Simulate Failed Payment
          </button>
        </div>

        <div className="rzp-security-note">
          <ShieldCheck size={14} />
          <span>HMAC-SHA256 signature verification executes exclusively on the Express backend.</span>
        </div>
      </div>
    </Modal>
  );
}
