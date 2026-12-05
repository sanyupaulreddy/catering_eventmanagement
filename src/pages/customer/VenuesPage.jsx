import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Clock, MapPin, Users } from 'lucide-react';
import { prototypeEnabled } from '../../services/prototypeStore';
import { catalogApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { formatTime12h } from '../../utils/format';
import { getMediaUrl, getVenueFallbackSvg } from '../../assets/visuals';
import { EmptyState, LoadingState, PageHeader, SearchBar } from '../../components/common/UI';

export default function VenuesPage() {
  const { data: venues, loading, error, reload } = useAsync(() => catalogApi.getPublicVenues(), []);
  const [query, setQuery] = useState('');
  const [minCapacity, setMinCapacity] = useState('');

  const filtered = (venues || []).filter((v) => {
    if (minCapacity && Number(v.capacity) < Number(minCapacity)) return false;
    if (query) {
      const q = query.toLowerCase();
      return (
        v.name.toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q) ||
        (v.description || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="container section-pad">
      <PageHeader
        eyebrow="WEDDING & EVENT VENUES"
        title="Partner Halls & Outdoor Lawns"
        description={prototypeEnabled ? "Explore demo venues and check their local prototype booking calendar." : "Inspect hall capacities, facilities, and live slot availability by date and time."}
      />

      <div className="venue-filter-row">
        <SearchBar value={query} onChange={setQuery} placeholder="Search by venue name or city..." />
        <label className="capacity-filter">
          <span>Min guests:</span>
          <input
            type="number"
            min="0"
            placeholder="e.g. 250"
            value={minCapacity}
            onChange={(e) => setMinCapacity(e.target.value)}
          />
        </label>
      </div>

      {loading && <LoadingState text="Loading venues..." />}
      {error && <div className="inline-alert error" role="alert">{error} <button type="button" onClick={reload}>Retry</button></div>}

      {!loading && !error && (
        filtered.length > 0 ? (
          <div className="customer-card-grid two">
            {filtered.map((venue) => (
              <article className="venue-showcase-card" key={venue._id}>
                <div className="venue-media">
                  <img
                    src={getMediaUrl(venue.images?.[0], getVenueFallbackSvg(venue.name))}
                    alt={venue.name}
                    loading="lazy"
                  />
                  {!venue.images?.[0] && venue.name.trim().toLowerCase() === 'the lakeview banquets' && <span className="illustration-label">Illustrative venue image</span>}
                      <span className="venue-cap-pill">
                    <Users size={13} /> Max {venue.capacity} guests
                  </span>
                </div>
                <div className="card-body">
                  <div className="venue-loc">
                    <MapPin size={14} /> {venue.city} · {venue.address}
                  </div>
                  {!venue.images?.[0] && venue.isSample && <small>Venue photo unavailable</small>}
                  <h3>{venue.name}</h3>
                  {venue.isSample && <p><b>Demo venue</b> - location, capacity and facilities are illustrative.</p>}
                  <p>{[venue.venueType, venue.setting].filter(Boolean).join(' - ')} {venue.isSample && ' - Quotation only'}</p>
                  <p>{venue.description}</p>
                  <div className="venue-hours-row">
                    <Clock size={14} />
                    <span>
                      Operating {formatTime12h(venue.operatingHours?.start)} – {formatTime12h(venue.operatingHours?.end)} ·{' '}
                      {venue.bufferMinutes}m setup/cleaning buffer
                    </span>
                  </div>
                  <div className="facility-tags">
                    {(venue.facilities || []).map((f) => (
                      <span key={f}>{f}</span>
                    ))}
                  </div>
                  <div className="card-actions-row">
                    <Link to={`/venues/${venue._id}`} className="primary-btn compact-btn">
                      <CalendarCheck size={15} /> {venue.isDemoFallback && !prototypeEnabled ? "View Demo Details" : "View Halls & Live Availability"}
                    </Link>
                    {(!venue.isDemoFallback || prototypeEnabled) && <Link to={`/enquiry?venueId=${venue._id}`} className="secondary-btn compact-btn">Enquire Now</Link>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState text="No venues match your search." />
        )
      )}
    </div>
  );
}
