import React, { useState } from 'react';
import { CalendarCheck, FileText } from 'lucide-react';
import { bookingApi, enquiryApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import { formatDateReadable, formatTime12h, money } from '../../utils/format';
import { DataTable, LoadingState, Modal, PageHeader, SearchBar } from '../../components/common/UI';
import QuotationBuilderModal from '../../components/admin/QuotationBuilderModal';

const STATUSES = ['New', 'Contacted', 'QuotationSent', 'Approved', 'Converted', 'Cancelled'];

export default function AdminEnquiriesPage() {
  const { showToast } = useToast();
  const { data: enquiries, loading, reload } = useAsync(() => enquiryApi.listAdmin(), []);
  const [query, setQuery] = useState('');
  const [viewItem, setViewItem] = useState(null);
  const [quoteFor, setQuoteFor] = useState(null);

  const filtered = (enquiries || []).filter((e) => {
    const q = query.toLowerCase();
    return (
      !q ||
      e.enquiryRef.toLowerCase().includes(q) ||
      e.name.toLowerCase().includes(q) ||
      e.phone.includes(q) ||
      e.eventType.toLowerCase().includes(q)
    );
  });

  const handleStatusChange = async (id, status) => {
    try {
      await enquiryApi.updateStatus(id, status);
      showToast('Enquiry status updated');
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConvertDirect = async (enq) => {
    try {
      await bookingApi.createAdmin({
        venueId: enq.venueId?._id || enq.venueId,
        spaceId: enq.spaceId,
        date: enq.date,
        startTime: enq.startTime,
        endTime: enq.endTime,
        guests: enq.guests,
        customerName: enq.name,
        customerPhone: enq.phone,
        customerEmail: enq.email || '',
        eventType: enq.eventType,
        enquiryId: enq._id,
        totalAmount: enq.estimatedBudget || 0,
        advanceAmount: Math.round((enq.estimatedBudget || 0) * 0.25),
      });
      showToast(`Confirmed booking & event workspace created for ${enq.name}`);
      reload();
    } catch (err) {
      showToast(err.message || 'Unable to confirm slot', 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Event Enquiries"
        description="Review customer event requests, update progress, prepare quotations, or confirm bookings."
      />

      <SearchBar value={query} onChange={setQuery} placeholder="Search by reference, name, phone, or type..." />

      {loading ? (
        <LoadingState text="Loading enquiries..." />
      ) : (
        <div className="panel">
          <DataTable
            headers={['Ref / Customer', 'Event Details', 'Venue & Slot', 'Budget', 'Status', 'Actions']}
            rows={filtered.map((e) => (
              <tr key={e._id}>
                <td>
                  <b>{e.enquiryRef}</b>
                  <small>{e.name} · {e.phone}</small>
                </td>
                <td>
                  {e.eventType}
                  <small>{formatDateReadable(e.date)} · {e.guests} guests · {e.foodPreference}</small>
                </td>
                <td>
                  {e.venueId?.name || '—'}
                  <small>{formatTime12h(e.startTime)} – {formatTime12h(e.endTime)}</small>
                </td>
                <td>{money(e.estimatedBudget)}</td>
                <td>
                  <select
                    className="status-select"
                    value={e.status}
                    onChange={(ev) => handleStatusChange(e._id, ev.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <div className="actions">
                    <button type="button" className="small-btn" onClick={() => setViewItem(e)}>
                      View
                    </button>
                    <button type="button" className="small-btn" onClick={() => setQuoteFor(e)}>
                      <FileText size={13} /> Quote
                    </button>
                    {e.status !== 'Converted' && e.status !== 'Cancelled' && (
                      <button
                        type="button"
                        className="small-btn green-btn"
                        onClick={() => handleConvertDirect(e)}
                      >
                        <CalendarCheck size={13} /> Confirm
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          />
        </div>
      )}

      {viewItem && (
        <Modal title={`Enquiry ${viewItem.enquiryRef}`} onClose={() => setViewItem(null)}>
          <div className="detail-list">
            <div><span>Customer</span><b>{viewItem.name}</b></div>
            <div><span>Phone</span><b>{viewItem.phone}</b></div>
            <div><span>Email</span><b>{viewItem.email || '—'}</b></div>
            <div><span>Event Type</span><b>{viewItem.eventType}</b></div>
            <div><span>Date</span><b>{viewItem.date}</b></div>
            <div><span>Time Window</span><b>{viewItem.startTime} – {viewItem.endTime}</b></div>
            <div><span>Venue</span><b>{viewItem.venueId?.name || '—'}</b></div>
            <div><span>Guests</span><b>{viewItem.guests}</b></div>
            <div><span>Food Preference</span><b>{viewItem.foodPreference}</b></div>
            <div><span>Package</span><b>{viewItem.packageId?.name || 'Custom'}</b></div>
            <div><span>Estimated Budget</span><b>{money(viewItem.estimatedBudget)}</b></div>
            <div><span>Notes</span><b>{viewItem.notes || 'None'}</b></div>
          </div>
        </Modal>
      )}

      {quoteFor && (
        <QuotationBuilderModal
          initialEnquiry={quoteFor}
          onClose={() => setQuoteFor(null)}
          onCreated={() => {
            setQuoteFor(null);
            reload();
          }}
        />
      )}
    </>
  );
}
