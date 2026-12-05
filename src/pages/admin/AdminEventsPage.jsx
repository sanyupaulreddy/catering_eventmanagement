import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react';
import { eventApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { formatDateReadable, formatTime12h, money } from '../../utils/format';
import { EmptyState, LoadingState, PageHeader, Pill } from '../../components/common/UI';
import EventWorkspaceModal from '../../components/admin/EventWorkspaceModal';

export default function AdminEventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: events, loading, reload } = useAsync(() => eventApi.listAdmin(), []);
  const [openEventId, setOpenEventId] = useState(searchParams.get('open') || '');

  useEffect(() => {
    const param = searchParams.get('open');
    if (param) setOpenEventId(param);
  }, [searchParams]);

  const closeModal = () => {
    setOpenEventId('');
    if (searchParams.has('open')) {
      searchParams.delete('open');
      setSearchParams(searchParams);
    }
  };

  return (
    <>
      <PageHeader
        title="Event Operations"
        description="Automatically created workspaces for confirmed bookings: staff assignments, procurement, expenses, final payments, and feedback."
      />

      {loading ? (
        <LoadingState text="Loading event workspaces..." />
      ) : (events || []).length > 0 ? (
        <div className="event-cards">
          {events.map((ev) => {
            const pct = ev.taskCount ? Math.round((ev.tasksDone / ev.taskCount) * 100) : 0;
            return (
              <article className="event-card" key={ev._id}>
                <div className="event-card-top">
                  <span className="event-id">{ev.eventRef}</span>
                  <Pill>{ev.status}</Pill>
                </div>
                <h3>{ev.title}</h3>
                <p>
                  <CalendarDays size={14} /> {formatDateReadable(ev.date)} · {formatTime12h(ev.startTime)}–
                  {formatTime12h(ev.endTime)} · {ev.guests} guests
                </p>
                <p>
                  <MapPin size={14} /> {ev.venueId?.name || '—'} ({ev.spaceName})
                </p>
                <div className="progress-label">
                  <span>Preparation &amp; procurement checklist</span>
                  <b>{ev.tasksDone}/{ev.taskCount}</b>
                </div>
                <div className="progress">
                  <i style={{ width: `${pct}%` }} />
                </div>
                <div className="event-card-bottom">
                  <span>{ev.assignedStaff?.length || 0} staff · Expenses {money(ev.totalExpenses)}</span>
                  <button type="button" className="text-btn" onClick={() => setOpenEventId(ev._id)}>
                    Open workspace <ArrowUpRight size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="panel">
          <EmptyState text="An event workspace is automatically created when a booking is confirmed." />
        </div>
      )}

      {openEventId && (
        <EventWorkspaceModal
          eventId={openEventId}
          onClose={closeModal}
          onUpdated={reload}
        />
      )}
    </>
  );
}
