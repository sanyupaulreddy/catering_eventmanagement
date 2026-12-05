import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, Download, FileText, Search } from 'lucide-react';
import { bookingApi, paymentApi } from '../../services';
import { getPdfDownloadUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateReadable, formatTime12h, money } from '../../utils/format';
import { EmptyState, LoadingState, PageHeader, Pill } from '../../components/common/UI';
import RazorpayTestModal from '../../components/customer/RazorpayTestModal';

export default function BookingStatusPage() {
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [refInput, setRefInput] = useState(searchParams.get('ref') || 'QT-DEMO01');
  const [phoneInput, setPhoneInput] = useState(searchParams.get('phone') || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [checkoutOrder, setCheckoutOrder] = useState(null);

  const runLookup = async (customRef, customPhone) => {
    const r = (customRef ?? refInput).trim();
    const p = (customPhone ?? phoneInput).trim();
    if (!r && !p) {
      setError('Enter a reference number (ENQ-..., QT-..., BK-...) or your 10-digit mobile number.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await bookingApi.lookupStatus({
        ...(r ? { ref: r } : {}),
        ...(p ? { phone: p } : {}),
      });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Lookup failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get('ref') || searchParams.get('phone')) {
      runLookup(searchParams.get('ref') || '', searchParams.get('phone') || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePayQuotation = async (quotation) => {
    try {
      const orderPayload = await paymentApi.createOrder({
        quotationId: quotation._id,
        type: 'Advance',
      });
      setCheckoutOrder(orderPayload);
    } catch (err) {
      showToast(err.message || 'Unable to start payment order', 'error');
    }
  };

  const handlePayBalance = async (booking) => {
    try {
      const orderPayload = await paymentApi.createOrder({
        bookingId: booking._id,
        type: 'Final',
      });
      setCheckoutOrder(orderPayload);
    } catch (err) {
      showToast(err.message || 'Unable to start balance payment', 'error');
    }
  };

  return (
    <div className="container section-pad">
      <PageHeader
        eyebrow="TRACK ENQUIRY, QUOTATION & PAYMENT"
        title="Booking & Quotation Status"
        description="Look up your enquiry, review & accept quotations, download PDF estimates, or pay your advance in Razorpay Test Mode."
      />

      <form
        className="panel lookup-bar"
        onSubmit={(e) => {
          e.preventDefault();
          runLookup();
        }}
      >
        <div className="lookup-fields">
          <label className="field">
            <span>Reference Number (ENQ / QT / BK)</span>
            <input
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              placeholder="e.g. QT-DEMO01 or BK-2001"
            />
          </label>
          <label className="field">
            <span>Or 10-Digit Phone Number</span>
            <input
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="e.g. 9876543210"
            />
          </label>
        </div>
        <div className="lookup-actions">
          <button type="submit" className="primary-btn" disabled={loading}>
            <Search size={16} /> Check Status
          </button>
          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              setRefInput('QT-DEMO01');
              setPhoneInput('');
              runLookup('QT-DEMO01', '');
            }}
          >
            Try Sample Quotation (QT-DEMO01)
          </button>
        </div>
      </form>

      {loading && <LoadingState text="Looking up records..." />}
      {error && <div className="inline-alert error">{error}</div>}

      {!loading && result && (
        <div className="status-results">
          {result.quotations?.length > 0 && (
            <section className="panel">
              <div className="panel-head">
                <div>
                  <h2>Quotations</h2>
                  <p>Review pricing breakdown, download PDF, and accept to hold your venue slot.</p>
                </div>
              </div>
              <div className="panel-body status-card-list">
                {result.quotations.map((qt) => (
                  <div className="quotation-card-public" key={qt._id}>
                    <div className="qt-head">
                      <div>
                        <span className="event-id">{qt.quotationRef}</span>
                        <h3>{qt.venueId?.name} · {formatDateReadable(qt.date)}</h3>
                        <small>
                          {formatTime12h(qt.startTime)} – {formatTime12h(qt.endTime)} · {qt.guests} guests
                        </small>
                      </div>
                      <Pill>{qt.status}</Pill>
                    </div>

                    <div className="qt-totals">
                      <div><span>Subtotal</span><b>{money(qt.subtotal)}</b></div>
                      <div><span>Tax ({qt.taxRate}%)</span><b>{money(qt.taxAmount)}</b></div>
                      <div><span>Total Quotation</span><strong>{money(qt.totalAmount)}</strong></div>
                      <div><span>Advance Required</span><strong>{money(qt.advanceAmount)}</strong></div>
                    </div>

                    {qt.notes && <p className="muted">{qt.notes}</p>}

                    <div className="qt-actions">
                      <a
                        href={getPdfDownloadUrl(qt._id)}
                        target="_blank"
                        rel="noreferrer"
                        className="secondary-btn compact-btn"
                      >
                        <Download size={15} /> Download PDF
                      </a>

                      {['Sent', 'Draft', 'Accepted'].includes(qt.status) && (
                        <button
                          type="button"
                          className="primary-btn compact-btn"
                          onClick={() => handlePayQuotation(qt)}
                        >
                          <CreditCard size={15} /> Accept &amp; Pay Advance ({money(qt.advanceAmount)})
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {result.bookings?.length > 0 && (
            <section className="panel">
              <div className="panel-head">
                <div>
                  <h2>Venue Bookings</h2>
                  <p>Confirmed reservations, temporary holds, and payment balance.</p>
                </div>
              </div>
              <div className="panel-body status-card-list">
                {result.bookings.map((bk) => {
                  const balance = Math.max(0, Number(bk.totalAmount || 0) - Number(bk.paidAmount || 0));
                  const linkedEvent = (result.events || []).find((e) => String(e.bookingId) === String(bk._id));
                  return (
                    <div className="quotation-card-public" key={bk._id}>
                      <div className="qt-head">
                        <div>
                          <span className="event-id">{bk.bookingRef}</span>
                          <h3>{bk.venueId?.name} — {bk.spaceName}</h3>
                          <small>
                            {formatDateReadable(bk.date)} · {formatTime12h(bk.startTime)} – {formatTime12h(bk.endTime)} ·{' '}
                            {bk.guests} guests
                          </small>
                        </div>
                        <Pill>{bk.status}</Pill>
                      </div>

                      <div className="qt-totals">
                        <div><span>Total</span><b>{money(bk.totalAmount)}</b></div>
                        <div><span>Paid</span><b>{money(bk.paidAmount)}</b></div>
                        <div><span>Balance</span><strong>{money(balance)}</strong></div>
                        {linkedEvent && <div><span>Event Status</span><Pill>{linkedEvent.status}</Pill></div>}
                      </div>

                      <div className="qt-actions">
                        {bk.status === 'Confirmed' && balance > 0 && (
                          <button
                            type="button"
                            className="primary-btn compact-btn"
                            onClick={() => handlePayBalance(bk)}
                          >
                            <CreditCard size={15} /> Pay Balance ({money(balance)})
                          </button>
                        )}
                        {linkedEvent?.status === 'Completed' && (
                          <Link to={`/feedback?bookingRef=${bk.bookingRef}&phone=${bk.customerPhone}`} className="small-btn green-btn">
                            <CheckCircle2 size={14} /> Leave Event Feedback
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {result.enquiries?.length > 0 && (
            <section className="panel">
              <div className="panel-head">
                <div>
                  <h2>Submitted Enquiries</h2>
                </div>
              </div>
              <div className="panel-body status-card-list">
                {result.enquiries.map((enq) => (
                  <div className="enquiry-status-row" key={enq._id}>
                    <div>
                      <span className="event-id">{enq.enquiryRef}</span>
                      <b> {enq.eventType} · {enq.venueId?.name}</b>
                      <small>
                        {formatDateReadable(enq.date)} · {formatTime12h(enq.startTime)} – {formatTime12h(enq.endTime)} ·{' '}
                        {enq.guests} guests
                      </small>
                    </div>
                    <Pill>{enq.status}</Pill>
                  </div>
                ))}
              </div>
            </section>
          )}

          {!result.enquiries?.length && !result.quotations?.length && !result.bookings?.length && (
            <div className="panel">
              <EmptyState text="No matching enquiry, quotation, or booking was found." />
            </div>
          )}
        </div>
      )}

      {!result && !loading && (
        <div className="panel empty-tip">
          <FileText size={20} />
          <span>
            Try searching <b>QT-DEMO01</b> (sample sent quotation ready for Test Mode payment) or <b>9876543210</b>.
          </span>
        </div>
      )}

      {checkoutOrder && (
        <RazorpayTestModal
          orderPayload={checkoutOrder}
          onClose={() => setCheckoutOrder(null)}
          onVerified={(verified) => {
            setCheckoutOrder(null);
            showToast(`Payment verified! Booking ${verified.booking?.bookingRef || ''} confirmed.`);
            runLookup(verified.booking?.bookingRef || refInput, '');
          }}
        />
      )}
    </div>
  );
}
