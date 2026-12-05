import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, XCircle } from 'lucide-react';
import { bookingApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import { formatDateReadable, formatTime12h, money } from '../../utils/format';
import { DataTable, Field, LoadingState, Modal, PageHeader, Pill, SearchBar } from '../../components/common/UI';

export default function AdminBookingsPage() {
  const { showToast } = useToast();
  const { data: bookings, loading, reload } = useAsync(() => bookingApi.listAdmin(), []);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');

  const filtered = (bookings || []).filter((b) => {
    if (statusFilter !== 'All' && b.status !== statusFilter) return false;
    const q = query.toLowerCase();
    return (
      !q ||
      b.bookingRef.toLowerCase().includes(q) ||
      b.customerName.toLowerCase().includes(q) ||
      b.customerPhone.includes(q) ||
      (b.venueId?.name || '').toLowerCase().includes(q)
    );
  });

  const handleConfirm = async (id) => {
    try {
      await bookingApi.confirmPending(id);
      showToast('Booking approved and event workspace ensured.');
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCancel = async (b) => {
    const reason = prompt(`Cancel booking ${b.bookingRef}? Enter reason:`, 'Cancelled by customer request');
    if (reason === null) return;
    try {
      await bookingApi.cancel(b._id, reason);
      showToast('Booking cancelled');
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openReschedule = (b) => {
    setRescheduleTarget(b);
    setNewDate(b.date);
    setNewStart(b.startTime);
    setNewEnd(b.endTime);
  };

  const submitReschedule = async (e) => {
    e.preventDefault();
    try {
      await bookingApi.reschedule(rescheduleTarget._id, {
        date: newDate,
        startTime: newStart,
        endTime: newEnd,
      });
      showToast('Booking rescheduled cleanly');
      setRescheduleTarget(null);
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Venue Bookings"
        description="View confirmed reservations, temporary holds, reschedule windows with conflict checking, or cancel bookings."
      />

      <div className="filter-bar">
        <SearchBar value={query} onChange={setQuery} placeholder="Search ref, customer, phone, or venue..." />
        <div className="filter-tabs">
          {['All', 'Confirmed', 'Hold', 'PendingApproval', 'Completed', 'Cancelled'].map((s) => (
            <button
              type="button"
              key={s}
              className={`filter-tab ${statusFilter === s ? 'active' : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingState text="Loading bookings..." />
      ) : (
        <div className="panel">
          <DataTable
            headers={['Booking', 'Venue & Hall', 'Date & Time', 'Guests', 'Payments', 'Status', 'Actions']}
            rows={filtered.map((b) => (
              <tr key={b._id}>
                <td>
                  <b>{b.bookingRef}</b>
                  <small>{b.customerName} · {b.customerPhone}</small>
                </td>
                <td>
                  {b.venueId?.name || '—'}
                  <small>{b.spaceName}</small>
                </td>
                <td>
                  {formatDateReadable(b.date)}
                  <small>{formatTime12h(b.startTime)} – {formatTime12h(b.endTime)} (+{b.bufferMinutes}m buf)</small>
                </td>
                <td>{b.guests}</td>
                <td>
                  {money(b.totalAmount)}
                  <small>Paid {money(b.paidAmount)}</small>
                </td>
                <td><Pill>{b.status}</Pill></td>
                <td>
                  <div className="actions">
                    {b.event && (
                      <Link to={`/admin/events?open=${b.event._id}`} className="small-btn">
                        Workspace
                      </Link>
                    )}
                    {b.status === 'PendingApproval' && (
                      <button type="button" className="small-btn green-btn" onClick={() => handleConfirm(b._id)}>
                        <CheckCircle2 size={13} /> Approve
                      </button>
                    )}
                    {['Confirmed', 'PendingApproval'].includes(b.status) && (
                      <button type="button" className="small-btn" onClick={() => openReschedule(b)}>
                        <Calendar size={13} /> Reschedule
                      </button>
                    )}
                    {b.status !== 'Cancelled' && b.status !== 'Completed' && (
                      <button type="button" className="small-btn danger-btn" onClick={() => handleCancel(b)}>
                        <XCircle size={13} /> Cancel
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          />
        </div>
      )}

      {rescheduleTarget && (
        <Modal title={`Reschedule ${rescheduleTarget.bookingRef}`} onClose={() => setRescheduleTarget(null)}>
          <form className="form-grid" onSubmit={submitReschedule}>
            <p className="muted full">
              Venue: <b>{rescheduleTarget.venueId?.name}</b> ({rescheduleTarget.spaceName}). Backend checks for slot
              overlaps and setup buffers automatically.
            </p>
            <Field label="New Date" full>
              <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} required />
            </Field>
            <Field label="Start Time">
              <input type="time" value={newStart} onChange={(e) => setNewStart(e.target.value)} required />
            </Field>
            <Field label="End Time">
              <input type="time" value={newEnd} onChange={(e) => setNewEnd(e.target.value)} required />
            </Field>
            <div className="form-actions">
              <button type="button" className="secondary-btn" onClick={() => setRescheduleTarget(null)}>Cancel</button>
              <button type="submit" className="primary-btn">Save New Slot</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
