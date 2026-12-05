import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, MapPin, ShieldCheck, Users } from 'lucide-react';
import { catalogApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { getMediaUrl, getVenueFallbackSvg } from '../../assets/visuals';
import { LoadingState } from '../../components/common/UI';
import SlotAvailabilityPicker from '../../components/customer/SlotAvailabilityPicker';

export default function VenueDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: venue, loading, error, reload } = useAsync(() => catalogApi.getPublicVenue(id), [id]);

  const [spaceId, setSpaceId] = useState('');
  const [date, setDate] = useState('2027-01-15');
  const [startTime, setStartTime] = useState('12:00');
  const [endTime, setEndTime] = useState('16:00');

  useEffect(() => {
    if (venue?.spaces?.length && !spaceId) {
      setSpaceId(venue.spaces[0]._id);
    }
  }, [venue, spaceId]);

  if (loading) {
    return (
      <div className="container section-pad">
        <LoadingState text="Loading venue details and spaces..." />
      </div>
    );
  }

  if (error || !venue) {
    return (
      <div className="container section-pad">
        <div className="inline-alert error">{error || 'Venue not found.'} <button type="button" onClick={reload}>Retry</button></div>
        <Link to="/venues" className="secondary-btn" style={{ marginTop: 16 }}>
          <ArrowLeft size={16} /> Back to Venues
        </Link>
      </div>
    );
  }

  const proceedToEnquiry = () => {
    const q = new URLSearchParams({
      venueId: venue._id,
      spaceId: spaceId || venue.spaces?.[0]?._id || '',
      date,
      startTime,
      endTime,
    }).toString();
    navigate(`/enquiry?${q}`);
  };

  return (
    <div className="container section-pad">
      <Link to="/venues" className="text-btn back-link">
        <ArrowLeft size={15} /> All Partner Venues
      </Link>

      <div className="venue-detail-hero">
        <div className="venue-gallery">
          <img
            src={getMediaUrl(venue.images?.[0], getVenueFallbackSvg(venue.name))}
            alt={venue.name}
            className="venue-main-img"
          />
          {!venue.images?.[0] && venue.name.trim().toLowerCase() === 'the lakeview banquets' && <p className="illustration-note">Illustrative image; not a photograph of this venue.</p>}
          {!venue.images?.[0] && venue.isSample && <p className="illustration-note">Venue photo unavailable.</p>}
          {venue.images?.length > 1 && (
            <div className="venue-thumb-row">
              {venue.images.slice(1, 5).map((img, i) => (
                <img key={i} src={getMediaUrl(img)} alt={`${venue.name} ${i + 2}`} />
              ))}
            </div>
          )}
        </div>

        <div className="venue-detail-info">
          <div className="eyebrow">{venue.city}</div>
          <h1>{venue.name}</h1>
          {venue.isSample && <p><b>Demo venue.</b> Location, capacity, facilities and availability are illustrative. Quotation only.</p>}
          {(venue.venueType || venue.setting) && <p>{[venue.venueType, venue.setting].filter(Boolean).join(' - ')}</p>}
          <p className="venue-address"><MapPin size={15} /> {venue.address || venue.city}</p>
          <p>{venue.description}</p>

          <div className="venue-stat-chips">
            <span><Users size={15} /> Max {venue.capacity} guests</span>
            <span><ShieldCheck size={15} /> {venue.bufferMinutes} min setup/cleaning buffer</span>
          </div>

          <div className="facility-tags">
            {(venue.facilities || []).map((f) => (
              <span key={f}>{f}</span>
            ))}
          </div>

          {venue.spaces?.length > 0 && (
            <div className="spaces-list">
              <h3>Bookable Halls &amp; Spaces</h3>
              <div className="spaces-mini-grid">
                {venue.spaces.map((sp) => (
                  <div
                    key={sp._id}
                    className={`space-mini-card ${String(spaceId) === String(sp._id) ? 'selected' : ''}`}
                    onClick={() => setSpaceId(sp._id)}
                  >
                    <b>{sp.name}</b>
                    <small>Capacity: {sp.capacity} guests</small>
                    <p>{sp.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {venue.isDemoFallback ? <div className="inline-alert">This is an illustrative demo venue. Live availability and booking are unavailable until the service reconnects.</div> : <section className="panel availability-section">
        <div className="panel-head">
          <div>
            <h2>Check Live Date &amp; Time Slot Availability</h2>
            <p>
              Select a hall and date (for example, try <b>2027-01-15</b> to view existing multi-slot bookings) and pick
              an open window.
            </p>
          </div>
          <button type="button" className="primary-btn" onClick={proceedToEnquiry}>
            <CalendarCheck size={16} /> Enquire for Selected Window
          </button>
        </div>

        <div className="panel-body">
          <SlotAvailabilityPicker
            venue={venue}
            selectedSpaceId={spaceId}
            onSpaceChange={setSpaceId}
            date={date}
            onDateChange={setDate}
            startTime={startTime}
            endTime={endTime}
            onTimeChange={(s, e) => {
              setStartTime(s);
              setEndTime(e);
            }}
          />
        </div>
      </section>}
    </div>
  );
}
