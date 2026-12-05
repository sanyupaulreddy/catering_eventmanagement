import React, { useState } from 'react';
import { Edit3, Plus, Trash2, Upload } from 'lucide-react';
import { catalogApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import { money } from '../../utils/format';
import { getFoodFallbackSvg, getMediaUrl } from '../../assets/visuals';
import { Field, LoadingState, Modal, PageHeader, Pill, SearchBar } from '../../components/common/UI';

export default function AdminMenuPage() {
  const { showToast } = useToast();
  const { data: items, loading, reload } = useAsync(() => catalogApi.getAdminMenu(), []);
  const [query, setQuery] = useState('');
  const [modalItem, setModalItem] = useState(null);
  const [form, setForm] = useState({
    name: '',
    category: 'Main Course',
    dietaryType: 'Veg',
    price: '',
    description: '',
    imageUrl: '',
    featured: false,
    active: true,
  });
  const [uploading, setUploading] = useState(false);

  const openEditor = (item = null) => {
    setModalItem(item || {});
    setForm({
      name: item?.name || '',
      category: item?.category || 'Main Course',
      dietaryType: item?.dietaryType || 'Veg',
      price: item?.price ?? '',
      description: item?.description || '',
      imageUrl: item?.imageUrl || '',
      featured: Boolean(item?.featured),
      active: item?.active ?? true,
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await catalogApi.uploadMenuImage(file);
      setForm((f) => ({ ...f, imageUrl: res.imageUrl }));
      showToast('Dish photo uploaded');
    } catch (err) {
      showToast(err.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, price: Number(form.price) };
      if (modalItem?._id) {
        await catalogApi.updateMenu(modalItem._id, payload);
        showToast('Menu item updated');
      } else {
        await catalogApi.createMenu(payload);
        showToast('Menu item added');
      }
      setModalItem(null);
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (item) => {
    if (!confirm(`Delete "${item.name}" from menu?`)) return;
    try {
      await catalogApi.deleteMenu(item._id);
      showToast('Menu item deleted');
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filtered = (items || []).filter((m) => {
    const q = query.toLowerCase();
    return !q || m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q);
  });

  return (
    <>
      <PageHeader
        title="Menu Catalogue"
        description="Manage dishes, upload food photography, and publish or hide items on the customer website."
        action={
          <button type="button" className="primary-btn" onClick={() => openEditor(null)}>
            <Plus size={16} /> Add Dish
          </button>
        }
      />

      <SearchBar value={query} onChange={setQuery} placeholder="Search dishes or categories..." />

      {loading ? (
        <LoadingState text="Loading menu catalogue..." />
      ) : (
        <div className="menu-grid">
          {filtered.map((m) => (
            <div className="menu-card" key={m._id}>
              <div className="food-art">
                <img
                  src={getMediaUrl(m.imageUrl, getFoodFallbackSvg(m.category, m.name))}
                  alt={m.name}
                  className="food-thumb"
                />
                <span>{m.dietaryType}</span>
              </div>
              <div className="menu-card-body">
                <div className="menu-meta">
                  {m.category}
                  <Pill tone={m.active ? 'green' : 'gray'}>{m.active ? 'Published' : 'Hidden'}</Pill>
                </div>
                <h3>{m.name}</h3>
                <p>{m.description}</p>
                <div className="menu-card-foot">
                  <b>{money(m.price)}</b>
                  <div className="actions">
                    <button type="button" className="icon-btn" onClick={() => openEditor(m)}>
                      <Edit3 size={16} />
                    </button>
                    <button type="button" className="icon-btn danger-icon" onClick={() => handleDelete(m)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalItem && (
        <Modal title={modalItem._id ? 'Edit Menu Item' : 'Add Menu Item'} onClose={() => setModalItem(null)}>
          <form className="form-grid" onSubmit={handleSave}>
            <Field label="Dish Name *">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </Field>
            <Field label="Category *">
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option>Starters</option>
                <option>Main Course</option>
                <option>Biryani &amp; Rice</option>
                <option>Indian Breads</option>
                <option>Desserts</option>
                <option>Beverages</option>
              </select>
            </Field>
            <Field label="Dietary Type *">
              <select value={form.dietaryType} onChange={(e) => setForm({ ...form, dietaryType: e.target.value })}>
                <option value="Veg">Veg</option>
                <option value="Non-Veg">Non-Veg</option>
              </select>
            </Field>
            <Field label="Price (₹) *">
              <input
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </Field>
            <Field label="Description" full>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </Field>
            <Field label="Upload Food Image (JPG/PNG/WebP)" full>
              <div className="upload-row">
                <label className="small-btn">
                  <Upload size={14} /> {uploading ? 'Uploading...' : 'Choose Image'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handleImageUpload} />
                </label>
                <input
                  placeholder="Or paste image URL"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                />
              </div>
            </Field>
            <label className="check-field">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              Published on website
            </label>
            <label className="check-field">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              Feature on Home page
            </label>
            <div className="form-actions">
              <button type="button" className="secondary-btn" onClick={() => setModalItem(null)}>Cancel</button>
              <button type="submit" className="primary-btn">Save Dish</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
