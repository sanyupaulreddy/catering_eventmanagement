import React, { useEffect, useState } from 'react';
import { AlertCircle, Calendar, CheckCircle2, Clock } from 'lucide-react';
import { catalogApi } from '../../services';
import { formatTime12h } from '../../utils/format';
import { Field, LoadingState, Pill } from '../common/UI';

export default function SlotAvailabilityPicker({
  venue,
  selectedSpaceId,
  onSpaceChange,
  date,
  onDateChange,
  startTime,
  endTime,
  onTimeChange,
}) {
  const spaces = (venue?.spaces || []).filter((s) => s.active !== false);
  const activeSpaceId = selectedSpaceId || spaces[0]?._id || '';
  const [durationMinutes, setDurationMinutes] = useState(venue?.defaultDurationMinutes || 240);
  const [availability, setAvailability] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!venue?._id || !date || !activeSpaceId) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    catalogApi
      .getVenueAvailability(venue._id, {
        date,
        spaceId: activeSpaceId,
        durationMinutes,
      })
      .then((res) => {
        if (!cancelled) setAvailability(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Unable to check availability');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [venue?._id, activeSpaceId, date, durationMinutes]);

  const applyPreset = (slot) => {
    if (slot.status !== 'Available') return;
    onTimeChange(slot.start, slot.end);
  };

  const applyStartWithDuration = (newStart) => {
    if (!newStart || !newStart.includes(':')) return;
    const [h, m] = newStart.split(':').map(Number);
    const total = Math.min(1439, h * 60 + m + Number(durationMinutes));
    const eh = String(Math.floor(total / 60)).padStart(2, '0');
    const em = String(total % 60).padStart(2, '0');
    onTimeChange(newStart, `${eh}:${em}`);
  };

  return (
    <div className="availability-box">
      <div className="availability-controls">
        {spaces.length > 0 && (
          <Field label="Bookable Hall / Space">
            <select
              value={activeSpaceId}
              onChange={(e) => onSpaceChange(e.target.value)}
            >
              {spaces.map((sp) => (
                <option key={sp._id} value={sp._id}>
                  {sp.name} (Cap. {sp.capacity})
                </option>
              ))}
            </select>
          </Field>
        )}

        <Field label="Event Date">
          <div className="input-icon-wrap">
            <Calendar size={15} />
            <input
              type="date"
              value={date}
              onChange={(e) => onDateChange(e.target.value)}
              required
            />
          </div>
        </Field>

        <Field label="Duration">
          <select
            value={durationMinutes}
            onChange={(e) => {
              const dur = Number(e.target.value);
              setDurationMinutes(dur);
              if (startTime) {
                const [h, m] = startTime.split(':').map(Number);
                const total = Math.min(1439, h * 60 + m + dur);
                onTimeChange(
                  startTime,
                  `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
                );
              }
            }}
          >
            <option value={180}>3 Hours</option>
            <option value={240}>4 Hours (Standard)</option>
            <option value={300}>5 Hours</option>
            <option value={360}>6 Hours</option>
            <option value={480}>8 Hours (Full Session)</option>
          </select>
        </Field>
      </div>

      {loading && <LoadingState text="Checking live hall schedule..." />}
      {error && (
        <div className="inline-alert error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {!loading && availability && (
        <>
          <div className="slot-legend">
            <span>Operating hours: <b>{formatTime12h(availability.venue.operatingHours?.start)} – {formatTime12h(availability.venue.operatingHours?.end)}</b></span>
            <span>Setup &amp; cleaning buffer: <b>{availability.venue.bufferMinutes} mins</b></span>
          </div>

          {availability.slotPresets?.length > 0 && (
            <div className="slot-section">
              <div className="slot-section-title">Session Presets (Click an available slot)</div>
              <div className="theatre-grid">
                {availability.slotPresets.map((slot) => {
                  const selected = startTime === slot.start && endTime === slot.end;
                  const disabled = slot.status !== 'Available';
                  return (
                    <button
                      type="button"
                      key={`${slot.start}-${slot.end}`}
                      disabled={disabled}
                      onClick={() => applyPreset(slot)}
                      className={`theatre-slot ${slot.status.toLowerCase()} ${selected ? 'selected' : ''}`}
                    >
                      <div className="theatre-slot-top">
                        <strong>{slot.startLabel} – {slot.endLabel}</strong>
                        <Pill>{slot.status}</Pill>
                      </div>
                      <small>{slot.label}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="slot-section">
            <div className="slot-section-title">Open Windows &amp; Occupied Periods on {date}</div>
            <div className="window-chips">
              {availability.availableWindows?.length > 0 ? (
                availability.availableWindows.map((w) => (
                  <button
                    type="button"
                    key={`${w.startTime}-${w.endTime}`}
                    className="window-chip available"
                    onClick={() => applyStartWithDuration(w.startTime)}
                    title="Click to start event at this window's opening time"
                  >
                    <CheckCircle2 size={13} /> Available: {w.startLabel} – {w.endLabel}
                  </button>
                ))
              ) : (
                <span className="muted">No open windows left on this date.</span>
              )}

              {availability.occupiedSlots?.map((occ, idx) => (
                <span key={idx} className="window-chip occupied">
                  <Clock size={13} /> {occ.type}: {occ.startLabel} – {occ.endLabel}
                </span>
              ))}
            </div>
          </div>

          <div className="custom-time-row">
            <Field label="Custom Start Time">
              <input
                type="time"
                value={startTime}
                onChange={(e) => onTimeChange(e.target.value, endTime)}
                required
              />
            </Field>
            <Field label="Custom End Time">
              <input
                type="time"
                value={endTime}
                onChange={(e) => onTimeChange(startTime, e.target.value)}
                required
              />
            </Field>
          </div>
        </>
      )}
    </div>
  );
}
