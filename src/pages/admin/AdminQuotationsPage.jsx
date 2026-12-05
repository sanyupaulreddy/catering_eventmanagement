import React, { useState } from 'react';
import { Download, ExternalLink, Plus, Send } from 'lucide-react';
import { quotationApi } from '../../services';
import { getPdfDownloadUrl } from '../../services/api';
import { useAsync } from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import { formatDateReadable, money } from '../../utils/format';
import { DataTable, LoadingState, PageHeader, Pill } from '../../components/common/UI';
import QuotationBuilderModal from '../../components/admin/QuotationBuilderModal';

export default function AdminQuotationsPage() {
  const { showToast } = useToast();
  const { data: quotations, loading, reload } = useAsync(() => quotationApi.listAdmin(), []);
  const [creating, setCreating] = useState(false);

  const handleSend = async (id) => {
    try {
      await quotationApi.sendAdmin(id);
      showToast('Quotation marked as Sent');
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Quotations & Estimates"
        description="Build itemised quotations from packages, menu dishes, and extra services, export PDFs, and share with customers."
        action={
          <button type="button" className="primary-btn" onClick={() => setCreating(true)}>
            <Plus size={16} /> New Quotation
          </button>
        }
      />

      {loading ? (
        <LoadingState text="Loading quotations..." />
      ) : (
        <div className="panel">
          <DataTable
            headers={['Reference / Customer', 'Event & Venue', 'Total', 'Advance', 'Status', 'Actions']}
            rows={(quotations || []).map((q) => (
              <tr key={q._id}>
                <td>
                  <b>{q.quotationRef}</b>
                  <small>{q.customerId?.name} · {q.customerId?.phone}</small>
                </td>
                <td>
                  {q.venueId?.name || '—'}
                  <small>{formatDateReadable(q.date)} · {q.guests} guests</small>
                </td>
                <td><b>{money(q.totalAmount)}</b></td>
                <td>{money(q.advanceAmount)}</td>
                <td><Pill>{q.status}</Pill></td>
                <td>
                  <div className="actions">
                    <a
                      href={getPdfDownloadUrl(q._id)}
                      target="_blank"
                      rel="noreferrer"
                      className="small-btn"
                    >
                      <Download size={13} /> PDF
                    </a>
                    <a
                      href={`/booking-status?ref=${q.quotationRef}`}
                      target="_blank"
                      rel="noreferrer"
                      className="small-btn"
                      title="Open customer quotation view"
                    >
                      <ExternalLink size={13} /> Customer Link
                    </a>
                    {q.status === 'Draft' && (
                      <button type="button" className="small-btn green-btn" onClick={() => handleSend(q._id)}>
                        <Send size={13} /> Send
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          />
        </div>
      )}

      {creating && (
        <QuotationBuilderModal
          onClose={() => setCreating(false)}
          onCreated={() => {
            setCreating(false);
            reload();
          }}
        />
      )}
    </>
  );
}
