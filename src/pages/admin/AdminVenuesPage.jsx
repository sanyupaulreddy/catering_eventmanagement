import React, { useState } from 'react';
import { Building2, Lock, MapPin, Plus, Trash2, Upload } from 'lucide-react';
import { catalogApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import { formatDateReadable, formatTime12h } from '../../utils/format';
import { getMediaUrl, getVenueFallbackSvg } from '../../assets/visuals';
import { DataTable, Field, LoadingState, Modal, PageHeader, Pill } from '../../components/common/UI';

export default function AdminVenuesPage() {
  const { showToast } = useToast();
  const { data, loading, reload } = useAsync(async () => {
    const [venues, blocks] = await Promise.all([
      catalogApi.getAdminVenues(),
      catalogApi.getVenueBlocks(),
    ]);
    return { venues, blocks };
  }, []);

  const [modalVenue, setModalVenue] = useState(null);
  const [form, setForm] = useState({
    name: '',
    city: 'Hyderabad',
    venueType: '',
    setting: '',
    address: '',
    capacity: 300,
    description: '',
    facilitiesText: '',
    opStart: '07:00',
    opEnd: '23:59',
    defaultDurationMinutes: 240,
    bufferMinutes: 60,
    slotPresetsText: '07:00-11:00, 12:00-16:00, 17:00-21:00, 22:00-23:59',
    spaces: [],
    images: [],
    active: true,
  });

  const [blockForm, setBlockForm] = useState({
    venueId: '',
    spaceId: '',
    date: '2027-01-16',
    startTime: '07:00',
    endTime: '12:00',
    reason: 'Maintenance & Deep Cleaning',
  });

  const venues = data?.venues || [];
  const blocks = data?.blocks || [];

  const openEditor = (v = null) => {
    setModalVenue(v || {});
    setForm({
      name: v?.name || '',
      city: v?.city || 'Hyderabad',
      venueType: v?.venueType || '',
      setting: v?.setting || '',
      address: v?.address || '',
      capacity: v?.capacity ?? 300,
      description: v?.description || '',
      facilitiesText: (v?.facilities || []).join(', '),
      opStart: v?.operatingHours?.start || '07:00',
      opEnd: v?.operatingHours?.end || '23:59',
      defaultDurationMinutes: v?.defaultDurationMinutes ?? 240,
      bufferMinutes: v?.bufferMinutes ?? 60,
      slotPresetsText:
        (v?.slotPresets || []).map((s) => `${s.start}-${s.end}`).join(', ') ||
        '07:00-11:00, 12:00-16:00, 17:00-21:00',
      spaces:
        v?.spaces?.length > 0
          ? v.spaces
          : [{ name: 'Main Convention Hall', capacity: 300, description: '', active: true }],
      images: v?.images || [],
      active: v?.active ?? true,
    });
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    try {
      const res = await catalogApi.uploadVenueImages(files);
      setForm((f) => ({ ...f, images: [...f.images, ...res.imageUrls] }));
      showToast(`${res.imageUrls.length} venue photo(s) uploaded`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveVenue = async (e) => {
    e.preventDefault();
    try {
      const slotPresets = form.slotPresetsText
        .split(',')
        .map((x) => x.trim())
        .filter((x) => x.includes('-'))
        .map((x) => {
          const [start, end] = x.split('-').map((t) => t.trim());
          return { start, end };
        });

      const payload = {
        name: form.name,
        city: form.city,
        venueType: form.venueType,
        setting: form.setting,
        address: form.address,
        capacity: Number(form.capacity),
        description: form.description,
        facilities: form.facilitiesText.split(',').map((s) => s.trim()).filter(Boolean),
        images: form.images,
        operatingHours: { start: form.opStart, end: form.opEnd },
        defaultDurationMinutes: Number(form.defaultDurationMinutes),
        bufferMinutes: Number(form.bufferMinutes),
        slotPresets,
        spaces: form.spaces,
        active: form.active,
      };

      if (modalVenue?._id) {
        await catalogApi.updateVenue(modalVenue._id, payload);
        showToast('Venue updated');
      } else {
        await catalogApi.createVenue(payload);
        showToast('Venue created');
      }
      setModalVenue(null);
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateBlock = async (e) => {
    e.preventDefault();
    const targetVenueId = blockForm.venueId || venues[0]?._id;
    const targetVenue = venues.find((v) => v._id === targetVenueId);
    const targetSpaceId = blockForm.spaceId || targetVenue?.spaces?.[0]?._id;
    try {
      await catalogApi.createVenueBlock({
        ...blockForm,
        venueId: targetVenueId,
        spaceId: targetSpaceId,
      });
      showToast('Manual slot block added');
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteBlock = async (id) => {
    try {
      await catalogApi.deleteVenueBlock(id);
      showToast('Block removed');
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const activeBlockVenue = venues.find((v) => v._id === (blockForm.venueId || venues[0]?._id));

  return (
    <>
      <PageHeader
        title="Venues, Halls & Slot Rules"
        description="Configure multi-hall venues, operating hours, setup/cleaning buffers, photos, and manual time blocks."
        action={
          <button type="button" className="primary-btn" onClick={() => openEditor(null)}>
            <Plus size={16} /> Add Venue
          </button>
        }
      />

      {loading ? (
        <LoadingState text="Loading venues..." />
      ) : (
        <>
          <div className="venue-grid">
            {venues.map((v) => (
              <div className="venue-card" key={v._id}>
                <div className="venue-visual">
                  <img
                    src={getMediaUrl(v.images?.[0], getVenueFallbackSvg(v.name))}
                    alt={v.name}
                    className="venue-thumb"
                  />
                  <span>{v.active ? 'ACTIVE' : 'INACTIVE'}</span>
                </div>
                <div className="venue-body">
                  <h3>{v.name}</h3>
                  <p><MapPin size={14} /> {v.city} · Max {v.capacity} guests · {v.spaces?.length || 0} hall(s)</p>
                  <p>{v.description}</p>
                  <div className="slot-list">
                    <b>Buffer {v.bufferMinutes}m</b>
                    {(v.slotPresets || []).map((s, i) => (
                      <span key={i}>{s.start}–{s.end}</span>
                    ))}
                  </div>
                  <div className="package-actions">
                    <button type="button" className="small-btn" onClick={() => openEditor(v)}>
                      Edit venue / halls / rules
                    </button>
                    {v.active && (
                      <button
                        type="button"
                        className="small-btn danger-btn"
                        onClick={async () => {
                          await catalogApi.deactivateVenue(v._id);
                          showToast('Venue deactivated');
                          reload();
                        }}
                      >
                        Deactivate
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Manual Time Window Blocks</h2>
                <p>Block a specific hall, date, and time window for maintenance or private holds.</p>
              </div>
            </div>
            <div className="panel-body">
              <form className="inline-add wrap-mobile" onSubmit={handleCreateBlock} style={{ marginBottom: 16 }}>
                <select
                  value={blockForm.venueId || venues[0]?._id || ''}
                  onChange={(e) => {
                    const v = venues.find((x) => x._id === e.target.value);
                    setBlockForm({ ...blockForm, venueId: e.target.value, spaceId: v?.spaces?.[0]?._id || '' });
                  }}
                >
                  {venues.map((v) => (
                    <option key={v._id} value={v._id}>{v.name}</option>
                  ))}
                </select>
                <select
                  value={blockForm.spaceId || activeBlockVenue?.spaces?.[0]?._id || ''}
                  onChange={(e) => setBlockForm({ ...blockForm, spaceId: e.target.value })}
                >
                  {(activeBlockVenue?.spaces || []).map((s) => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
                <input
                  type="date"
                  value={blockForm.date}
                  onChange={(e) => setBlockForm({ ...blockForm, date: e.target.value })}
                  required
                />
                <input
                  type="time"
                  value={blockForm.startTime}
                  onChange={(e) => setBlockForm({ ...blockForm, startTime: e.target.value })}
                  required
                />
                <input
                  type="time"
                  value={blockForm.endTime}
                  onChange={(e) => setBlockForm({ ...blockForm, endTime: e.target.value })}
                  required
                />
                <input
                  placeholder="Block reason"
                  value={blockForm.reason}
                  onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })}
                />
                <button type="submit" className="primary-btn compact-btn">
                  <Lock size={14} /> Block Slot
                </button>
              </form>

              <DataTable
                headers={['Venue', 'Hall / Space', 'Date', 'Blocked Window', 'Reason', 'Action']}
                rows={blocks.map((blk) => (
                  <tr key={blk._id}>
                    <td>{blk.venueId?.name || '—'}</td>
                    <td>{blk.spaceName}</td>
                    <td>{formatDateReadable(blk.date)}</td>
                    <td><Pill tone="red">{formatTime12h(blk.startTime)} – {formatTime12h(blk.endTime)}</Pill></td>
                    <td>{blk.reason}</td>
                    <td>
                      <button type="button" className="icon-btn danger-icon" onClick={() => handleDeleteBlock(blk._id)}>
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              />
            </div>
          </section>
        </>
      )}

      {modalVenue && (
        <Modal title={modalVenue._id ? 'Edit Venue & Slot Config' : 'Add Venue'} onClose={() => setModalVenue(null)} wide>
          <form className="form-grid" onSubmit={handleSaveVenue}>
            <Field label="Venue Name *">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </Field>
            <Field label="Venue type"><input value={form.venueType} onChange={(e) => setForm({ ...form, venueType: e.target.value })} /></Field>
            <Field label="Setting"><select value={form.setting} onChange={(e) => setForm({ ...form, setting: e.target.value })}><option value="">Not specified</option><option>Indoor</option><option>Outdoor</option><option>Indoor &amp; Outdoor</option></select></Field>
            <Field label="City *">
              <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
            </Field>
            <Field label="Address" full>
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </Field>
            <Field label="Overall Capacity *">
              <input
                type="number"
                min="1"
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                required
              />
            </Field>
            <Field label="Facilities (comma separated)">
              <input
                value={form.facilitiesText}
                onChange={(e) => setForm({ ...form, facilitiesText: e.target.value })}
              />
            </Field>
            <Field label="Operating Start">
              <input type="time" value={form.opStart} onChange={(e) => setForm({ ...form, opStart: e.target.value })} />
            </Field>
            <Field label="Operating End">
              <input type="time" value={form.opEnd} onChange={(e) => setForm({ ...form, opEnd: e.target.value })} />
            </Field>
            <Field label="Default Event Duration (mins)">
              <input
                type="number"
                min="60"
                value={form.defaultDurationMinutes}
                onChange={(e) => setForm({ ...form, defaultDurationMinutes: e.target.value })}
              />
            </Field>
            <Field label="Setup / Cleaning Buffer (mins)">
              <input
                type="number"
                min="0"
                value={form.bufferMinutes}
                onChange={(e) => setForm({ ...form, bufferMinutes: e.target.value })}
              />
            </Field>
            <Field label="Session Presets (comma-separated HH:mm-HH:mm)" full>
              <input
                value={form.slotPresetsText}
                onChange={(e) => setForm({ ...form, slotPresetsText: e.target.value })}
              />
            </Field>
            <Field label="Description" full>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Field>

            <div className="full">
              <span className="section-mini-label">Bookable Halls / Spaces</span>
              {form.spaces.map((sp, idx) => (
                <div className="inline-add wrap-mobile" key={idx}>
                  <input
                    placeholder="Hall name"
                    value={sp.name}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        spaces: f.spaces.map((s, i) => (i === idx ? { ...s, name: e.target.value } : s)),
                      }))
                    }
                    required
                  />
                  <input
                    type="number"
                    min="1"
                    placeholder="Capacity"
                    value={sp.capacity}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        spaces: f.spaces.map((s, i) => (i === idx ? { ...s, capacity: Number(e.target.value) } : s)),
                      }))
                    }
                    required
                  />
                  {form.spaces.length > 1 && (
                    <button
                      type="button"
                      className="icon-btn danger-icon"
                      onClick={() =>
                        setForm((f) => ({ ...f, spaces: f.spaces.filter((_, i) => i !== idx) }))
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                className="small-btn"
                style={{ marginTop: 8 }}
                onClick={() =>
                  setForm((f) => ({
                    ...f,
                    spaces: [...f.spaces, { name: 'New Hall / Lawn', capacity: 200, active: true }],
                  }))
                }
              >
                <Building2 size={14} /> Add Bookable Hall
              </button>
            </div>

            <Field label="Upload Venue Photographs" full>
              <label className="small-btn">
                <Upload size={14} /> Upload Photos
                <input type="file" multiple accept="image/jpeg,image/png,image/webp" hidden onChange={handleImageUpload} />
              </label>
              {form.images.length > 0 && (
                <div className="venue-image-editor">{form.images.map((url, index) => <div key={`${url}-${index}`}><img src={getMediaUrl(url)} alt={`Venue photo ${index + 1}`} loading="lazy" /><button type="button" className="small-btn danger-btn" onClick={() => setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== index) }))}>Remove photo {index + 1}</button></div>)}</div>
              )}
            </Field>

            <label className="check-field full">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              Active &amp; visible to customers
            </label>

            <div className="form-actions">
              <button type="button" className="secondary-btn" onClick={() => setModalVenue(null)}>Cancel</button>
              <button type="submit" className="primary-btn">Save Venue</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
