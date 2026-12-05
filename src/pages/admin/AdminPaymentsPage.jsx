import React from 'react';
import { Wallet } from 'lucide-react';
import { paymentApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { money } from '../../utils/format';
import { DataTable, LoadingState, PageHeader, Pill } from '../../components/common/UI';

export default function AdminPaymentsPage() {
  const { data: payments, loading } = useAsync(() => paymentApi.listAdmin(), []);

  const verifiedTotal = (payments || [])
    .filter((p) => p.status === 'Verified')
    .reduce((s, p) => s + Number(p.amount || 0), 0);

  return (
    <>
      <PageHeader
        title="Payments & Transactions"
        description="Track verified Razorpay Test Mode orders, manual ledger entries, and failed payment attempts."
      />

      <div className="stat-grid compact">
        <div className="stat-card">
          <span>Verified Payments</span>
          <strong>{money(verifiedTotal)}</strong>
        </div>
        <div className="stat-card">
          <span>Total Transactions</span>
          <strong>{(payments || []).length}</strong>
        </div>
      </div>

      {loading ? (
        <LoadingState text="Loading payment ledger..." />
      ) : (
        <div className="panel">
          <DataTable
            headers={['Payment Ref', 'Booking / Customer', 'Type', 'Provider / Order', 'Amount', 'Status']}
            rows={(payments || []).map((p) => (
              <tr key={p._id}>
                <td>
                  <b>{p.paymentRef}</b>
                  <small>{p.method}</small>
                </td>
                <td>
                  {p.bookingId?.bookingRef || '—'}
                  <small>{p.bookingId?.customerName || ''}</small>
                </td>
                <td>{p.type}</td>
                <td>
                  {p.provider}
                  <small>{p.razorpayOrderId || 'Manual entry'}</small>
                </td>
                <td><b>{money(p.amount)}</b></td>
                <td><Pill>{p.status}</Pill></td>
              </tr>
            ))}
          />
        </div>
      )}

      <p className="notice">
        <Wallet size={16} /> Razorpay operates in Test Mode / Simulated Test Mode until live credentials are explicitly configured in server environment variables.
      </p>
    </>
  );
}
