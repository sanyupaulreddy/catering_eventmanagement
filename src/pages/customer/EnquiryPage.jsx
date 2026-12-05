import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Send } from 'lucide-react';
import { catalogApi, enquiryApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import { Field, LoadingState, PageHeader } from '../../components/common/UI';
import SlotAvailabilityPicker from '../../components/customer/SlotAvailabilityPicker';

export default function EnquiryPage() {
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const { data: catalog, loading, error: catalogError, reload: reloadCatalog } = useAsync(async () => {
    const [venues, packages] = await Promise.all([
      catalogApi.getLiveVenues(),
      catalogApi.getLivePackages(),
    ]);
    return { venues, packages };
  }, []);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    eventType: 'Wedding',
    date: searchParams.get('date') || '2027-01-15',
    venueId: searchParams.get('venueId') || '',
    spaceId: searchParams.get('spaceId') || '',
    startTime: searchParams.get('startTime') || '12:00',
    endTime: searchParams.get('endTime') || '16:00',
    guests: '200',
    foodPreference: 'Veg + Non-Veg',
    packageId: searchParams.get('packageId') || '',
    estimatedBudget: '',
    notes: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  useEffect(() => {
    if (!catalog?.venues?.length) return;
    setForm((prev) => {
      const venue = catalog.venues.find((v) => v._id === prev.venueId) || catalog.venues[0];
      const space = venue.spaces?.find((s) => s._id === prev.spaceId) || venue.spaces?.[0];
      return {
        ...prev,
        venueId: venue._id,
        spaceId: space?._id || '',
      };
    });
  }, [catalog]);

  const activeVenue = (catalog?.venues || []).find((v) => v._id === form.venueId);

  const handleVenueChange = (newVenueId) => {
    const venue = (catalog?.venues || []).find((v) => v._id === newVenueId);
    setForm((f) => ({
      ...f,
      venueId: newVenueId,
      spaceId: venue?.spaces?.[0]?._id || '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\d{10}$/.test(form.phone.replace(/[\s+-]/g, '').slice(-10))) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (form.endTime <= form.startTime) {
      setError('End time must be later than start time.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await enquiryApi.submitPublic({
        ...form,
        guests: Number(form.guests),
        estimatedBudget: Number(form.estimatedBudget || 0),
        packageId: form.packageId || null,
      });
      setSubmittedRef(res.enquiryRef);
      showToast('Enquiry submitted! Our team will prepare your quotation.');
    } catch (err) {
      setError(err.message || 'Unable to submit enquiry');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container section-pad">
        <LoadingState text="Loading venues and packages..." />
      </div>
    );
  }

  if (catalogError) return <div className="container section-pad"><div className="inline-alert error" role="alert">Enquiries are temporarily unavailable because the live service cannot be reached.</div><button type="button" className="secondary-btn" onClick={reloadCatalog}>Retry</button></div>;

  if (submittedRef) {
    return (
      <div className="container section-pad">
        <div className="confirmation-card">
          <div className="confirm-icon">
            <CheckCircle2 size={36} />
          </div>
          <div className="eyebrow">ENQUIRY RECEIVED</div>
          <h1>Thank you, {form.name}!</h1>
          <p>
            Your enquiry reference is <strong className="ref-highlight">{submittedRef}</strong>. No login is
            required—keep this reference or your phone number to view your quotation and pay your advance once ready.
          </p>
          <div className="confirm-actions">
            <Link to={`/booking-status?ref=${submittedRef}`} className="primary-btn">
              Track Enquiry &amp; Quotation Status
            </Link>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => {
                setSubmittedRef('');
                setForm((f) => ({ ...f, notes: '', estimatedBudget: '' }));
              }}
            >
              Submit Another Enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container section-pad">
      <PageHeader
        eyebrow="EVENT ENQUIRY & SLOT REQUEST"
        title="Tell Us About Your Celebration"
        description="Check live venue availability and submit your requirements without creating an account."
      />

      <form className="enquiry-layout" onSubmit={handleSubmit}>
        <div className="panel">
          <div className="panel-head">
            <div>
              <h2>1. Contact &amp; Event Details</h2>
              <p>Fields marked * are required.</p>
            </div>
          </div>
          <div className="panel-body form-grid">
            <Field label="Customer Name *">
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Aarav Mehta"
                required
              />
            </Field>
            <Field label="Phone Number (10 digits) *">
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="e.g. 9876543210"
                required
              />
            </Field>
            <Field label="Email (Optional)">
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com"
              />
            </Field>
            <Field label="Event Type *">
              <select
                value={form.eventType}
                onChange={(e) => setForm({ ...form, eventType: e.target.value })}
              >
                <option>Wedding</option>
                <option>Reception</option>
                <option>Engagement</option>
                <option>Birthday</option>
                <option>Corporate</option>
                <option>Other</option>
              </select>
            </Field>
            <Field label="Estimated Guests *">
              <input
                type="number"
                min="1"
                value={form.guests}
                onChange={(e) => setForm({ ...form, guests: e.target.value })}
                required
              />
            </Field>
            <Field label="Food Preference *">
              <select
                value={form.foodPreference}
                onChange={(e) => setForm({ ...form, foodPreference: e.target.value })}
              >
                <option>Veg + Non-Veg</option>
                <option>Vegetarian</option>
                <option>Non-Vegetarian</option>
                <option>Jain</option>
              </select>
            </Field>
            <Field label="Preferred Catering Package">
              <select
                value={form.packageId}
                onChange={(e) => setForm({ ...form, packageId: e.target.value })}
              >
                <option value="">Custom Menu / Decide Later</option>
                {(catalog?.packages || []).map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.guestRange})
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Estimated Budget (₹)">
              <input
                type="number"
                min="0"
                value={form.estimatedBudget}
                onChange={(e) => setForm({ ...form, estimatedBudget: e.target.value })}
                placeholder="e.g. 200000"
              />
            </Field>
            <Field label="Additional Requirements & Notes" full>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Live counters, Jain kitchen requirements, decor notes, or preferred dishes..."
              />
            </Field>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h2>2. Venue, Hall &amp; Time Window</h2>
              <p>Inspect live bookings &amp; holds before submitting your preferred time slot.</p>
            </div>
          </div>
          <div className="panel-body">
            <Field label="Select Venue *">
              <select value={form.venueId} onChange={(e) => handleVenueChange(e.target.value)}>
                {(catalog?.venues || []).map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.name} — {v.city} (Max {v.capacity} guests)
                  </option>
                ))}
              </select>
            </Field>

            {activeVenue && (
              <div style={{ marginTop: 16 }}>
                <SlotAvailabilityPicker
                  venue={activeVenue}
                  selectedSpaceId={form.spaceId}
                  onSpaceChange={(spaceId) => setForm((f) => ({ ...f, spaceId }))}
                  date={form.date}
                  onDateChange={(date) => setForm((f) => ({ ...f, date }))}
                  startTime={form.startTime}
                  endTime={form.endTime}
                  onTimeChange={(startTime, endTime) => setForm((f) => ({ ...f, startTime, endTime }))}
                />
              </div>
            )}

            {error && (
              <div className="inline-alert error" style={{ marginTop: 16 }}>
                <span>{error}</span>
              </div>
            )}

            <div className="enquiry-submit-bar">
              <button type="submit" className="primary-btn full-width" disabled={submitting}>
                <Send size={16} />
                {submitting ? 'Submitting Enquiry...' : 'Submit Event Enquiry'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
