import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Building2,
  CalendarCheck,
  ChefHat,
  ClipboardList,
  IndianRupee,
  Utensils,
  Wallet,
} from 'lucide-react';
import { adminPeopleApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { formatDateReadable, money } from '../../utils/format';
import { EmptyState, LoadingState, PageHeader, Pill } from '../../components/common/UI';

export default function AdminOverviewPage() {
  const { data, loading, error } = useAsync(() => adminPeopleApi.getDashboard(), []);

  if (loading) return <LoadingState text="Loading dashboard metrics..." />;
  if (error) return <div className="inline-alert error">{error}</div>;

  const stats = data?.stats || {};
  const cards = [
    ['Total enquiries', stats.totalEnquiries || 0, ClipboardList, 'blue', `${stats.newEnquiries || 0} new`],
    ['Confirmed bookings', stats.confirmedBookings || 0, CalendarCheck, 'green', 'Active slots'],
    ['Upcoming events', stats.upcomingEventsCount || 0, ChefHat, 'violet', 'In operations'],
    ['Payments received', money(stats.paymentsReceived || 0), IndianRupee, 'amber', 'Verified ledger'],
  ];

  return (
    <>
      <PageHeader
        eyebrow="BUSINESS AT A GLANCE"
        title="Operations Dashboard"
        description="Live overview synced with MongoDB across enquiries, quotations, venue slots, and events."
        action={
          <Link to="/admin/quotations" className="primary-btn">
            Create Quotation
          </Link>
        }
      />

      <div className="stat-grid">
        {cards.map(([label, val, Icon, tone, sub]) => (
          <div className="stat-card" key={label}>
            <div className={`stat-icon ${tone}`}>
              <Icon size={19} />
            </div>
            <span>{label}</span>
            <strong>{val}</strong>
            <small>
              <span className="positive">●</span> {sub}
            </small>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Recent enquiries</h2>
              <p>Latest incoming celebration requests.</p>
            </div>
            <Link to="/admin/enquiries" className="text-btn">
              View all <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Guests</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(data?.recentEnquiries || []).map((e) => (
                  <tr key={e._id}>
                    <td>
                      <b>{e.name}</b>
                      <small>{e.eventType} · {e.venueId?.name || ''}</small>
                    </td>
                    <td>{formatDateReadable(e.date)}</td>
                    <td>{e.guests}</td>
                    <td><Pill>{e.status}</Pill></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel upcoming">
          <div className="panel-head">
            <div>
              <h2>Upcoming events</h2>
              <p>Active operational workspaces.</p>
            </div>
            <Link to="/admin/events" className="text-btn">
              Manage <ArrowUpRight size={15} />
            </Link>
          </div>
          {(data?.upcomingEvents || []).length > 0 ? (
            data.upcomingEvents.map((ev) => {
              const d = new Date(`${ev.date}T12:00:00`);
              return (
                <div className="event-mini" key={ev._id}>
                  <div className="date-tile">
                    <b>{d.getDate()}</b>
                    <small>{d.toLocaleString('en', { month: 'short' })}</small>
                  </div>
                  <div className="event-mini-info">
                    <b>{ev.title}</b>
                    <small>{ev.venueId?.name} · {ev.startTime}–{ev.endTime}</small>
                  </div>
                  <Link to={`/admin/events?open=${ev._id}`} className="icon-btn">
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              );
            })
          ) : (
            <EmptyState text="No upcoming events." />
          )}
        </section>
      </div>

      <div className="quick-grid">
        <Link to="/admin/menu" className="quick-link-card">
          <Utensils />
          <b>Manage menu</b>
          <small>Update dishes, photos &amp; prices</small>
        </Link>
        <Link to="/admin/venues" className="quick-link-card">
          <Building2 />
          <b>Venues &amp; slot blocks</b>
          <small>Configure hours, buffers &amp; halls</small>
        </Link>
        <Link to="/admin/payments" className="quick-link-card">
          <Wallet />
          <b>Track payments</b>
          <small>Razorpay Test &amp; final balances</small>
        </Link>
      </div>
    </>
  );
}
