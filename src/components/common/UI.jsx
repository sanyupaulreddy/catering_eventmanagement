import React from 'react';
import { ClipboardList, Loader2, Search, X } from 'lucide-react';

const STATUS_TONES = {
  New: 'blue',
  Contacted: 'amber',
  QuotationSent: 'violet',
  Sent: 'violet',
  Approved: 'green',
  Accepted: 'green',
  Confirmed: 'green',
  Converted: 'green',
  AdvancePaid: 'blue',
  FullyPaid: 'green',
  Verified: 'green',
  Completed: 'green',
  Published: 'green',
  Scheduled: 'blue',
  InProgress: 'amber',
  Hold: 'amber',
  PendingApproval: 'amber',
  Pending: 'amber',
  Draft: 'gray',
  Hidden: 'gray',
  Archived: 'gray',
  Cancelled: 'red',
  Rejected: 'red',
  Expired: 'red',
  Failed: 'red',
  Booked: 'red',
  Blocked: 'red',
  Available: 'green',
};

export function Pill({ children, tone }) {
  const key = String(children || '');
  return <span className={`pill ${tone || STATUS_TONES[key] || 'gray'}`}>{children}</span>;
}

export function Modal({ title, onClose, children, wide = false }) {
  return (
    <div className="overlay" onMouseDown={onClose}>
      <div className={`modal ${wide ? 'modal-wide' : ''}`} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, hint, children, full = false }) {
  return (
    <label className={`field ${full ? 'full' : ''}`}>
      <span>{label}</span>
      {children}
      {hint && <small className="field-hint">{hint}</small>}
    </label>
  );
}

export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="page-heading-action">{action}</div>}
    </div>
  );
}

export function SearchBar({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div className="searchbar">
      <Search size={17} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

export function EmptyState({ text = 'No records found.' }) {
  return (
    <div className="empty">
      <ClipboardList size={22} />
      <span>{text}</span>
    </div>
  );
}

export function LoadingState({ text = 'Loading...' }) {
  return (
    <div className="loading-state">
      <Loader2 size={22} className="spin" />
      <span>{text}</span>
    </div>
  );
}

export function DataTable({ headers, rows, emptyText = 'No matching records found.' }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows
          ) : (
            <tr>
              <td colSpan={headers.length}>
                <EmptyState text={emptyText} />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
