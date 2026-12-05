import React, { useState } from 'react';
import { Package, Plus, Trash2 } from 'lucide-react';
import { catalogApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import { money } from '../../utils/format';
import { Field, LoadingState, Modal, PageHeader, Pill } from '../../components/common/UI';

export default function AdminPackagesPage() {
  const { showToast } = useToast();
  const { data: packages, loading, reload } = useAsync(() => catalogApi.getAdminPackages(), []);
  const [modalItem, setModalItem] = useState(null);
  const [form, setForm] = useState({
    name: '',
    tier: 'Essential',
    guestRange: '50–150 guests',
    minGuests: 50,
    maxGuests: 150,
    pricePerPlate: 499,
    showPrice: true,
    description: '',
    inclusionsText: '',
    status: 'Published',
  });

  const openEditor = (p = null) => {
    setModalItem(p || {});
    setForm({
      name: p?.name || '',
      tier: p?.tier || 'Essential',
      guestRange: p?.guestRange || '50–150 guests',
      minGuests: p?.minGuests ?? 50,
      maxGuests: p?.maxGuests ?? 150,
      pricePerPlate: p?.pricePerPlate ?? 499,
      showPrice: p?.showPrice ?? true,
      description: p?.description || '',
      inclusionsText: (p?.inclusions || []).join('\n'),
      status: p?.status || 'Published',
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: form.name,
        tier: form.tier,
        guestRange: form.guestRange,
        minGuests: Number(form.minGuests),
        maxGuests: Number(form.maxGuests),
        pricePerPlate: Number(form.pricePerPlate),
        showPrice: form.showPrice,
        description: form.description,
        inclusions: form.inclusionsText.split('\n').map((s) => s.trim()).filter(Boolean),
        status: form.status,
      };
      if (modalItem?._id) {
        await catalogApi.updatePackage(modalItem._id, payload);
        showToast('Package updated');
      } else {
        await catalogApi.createPackage(payload);
        showToast('Package created');
      }
      setModalItem(null);
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (p) => {
    if (!confirm(`Delete package "${p.name}"?`)) return;
    try {
      await catalogApi.deletePackage(p._id);
      showToast('Package deleted');
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Catering Packages"
        description="Configure Essential, Grand, Royal, or custom tiers, guest ranges, and plate pricing."
        action={
          <button type="button" className="primary-btn" onClick={() => openEditor(null)}>
            <Plus size={16} /> Add Package
          </button>
        }
      />

      {loading ? (
        <LoadingState text="Loading packages..." />
      ) : (
        <div className="package-grid">
          {(packages || []).map((p) => (
            <div className="package-card" key={p._id}>
              <div className="package-top">
                <Package />
                <Pill>{p.status}</Pill>
              </div>
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <strong>
                {p.showPrice ? money(p.pricePerPlate) : 'Custom Quote'}{' '}
                <small>{p.showPrice ? '/ plate · ' : ''}{p.guestRange}</small>
              </strong>
              <div className="package-actions">
                <button type="button" className="small-btn" onClick={() => openEditor(p)}>
                  Edit package
                </button>
                <button type="button" className="icon-btn danger-icon" onClick={() => handleDelete(p)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalItem && (
        <Modal title={modalItem._id ? 'Edit Package' : 'Add Package'} onClose={() => setModalItem(null)}>
          <form className="form-grid" onSubmit={handleSave}>
            <Field label="Package Name *">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </Field>
            <Field label="Tier">
              <select value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value })}>
                <option>Essential</option>
                <option>Grand</option>
                <option>Royal</option>
                <option>Custom</option>
              </select>
            </Field>
            <Field label="Guest Range Label *">
              <input value={form.guestRange} onChange={(e) => setForm({ ...form, guestRange: e.target.value })} required />
            </Field>
            <Field label="Price Per Plate (₹)">
              <input
                type="number"
                min="0"
                value={form.pricePerPlate}
                onChange={(e) => setForm({ ...form, pricePerPlate: e.target.value })}
              />
            </Field>
            <Field label="Status">
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option>Published</option>
                <option>Draft</option>
                <option>Archived</option>
              </select>
            </Field>
            <label className="check-field" style={{ alignSelf: 'end', paddingBottom: 10 }}>
              <input
                type="checkbox"
                checked={form.showPrice}
                onChange={(e) => setForm({ ...form, showPrice: e.target.checked })}
              />
              Publish price on customer site
            </label>
            <Field label="Description" full>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Field>
            <Field label="Inclusions (one per line)" full>
              <textarea
                rows={4}
                value={form.inclusionsText}
                onChange={(e) => setForm({ ...form, inclusionsText: e.target.value })}
              />
            </Field>
            <div className="form-actions">
              <button type="button" className="secondary-btn" onClick={() => setModalItem(null)}>Cancel</button>
              <button type="submit" className="primary-btn">Save Package</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
