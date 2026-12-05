import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { catalogApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { money } from '../../utils/format';
import { getFoodFallbackSvg, getMediaUrl } from '../../assets/visuals';
import { EmptyState, LoadingState, Modal, PageHeader, SearchBar } from '../../components/common/UI';

const CATEGORIES = ['Starters', 'Main Course', 'Biryani & Rice', 'Indian Breads', 'Desserts', 'Beverages'];
const categoryOf = (item) => /biryani/i.test(item.name) ? 'Biryani & Rice' : item.category;

export default function MenuPage() {
  const { data: items, loading, error, reload } = useAsync(() => catalogApi.getPublicMenu(), []);
  const [category, setCategory] = useState('All');
  const [dietary, setDietary] = useState('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const filtered = useMemo(() => (items || []).filter((item) => {
    const course = categoryOf(item);
    return (category === 'All' || course === category) && (dietary === 'All' || item.dietaryType === dietary) && `${item.name} ${item.description || ''} ${course}`.toLowerCase().includes(query.trim().toLowerCase());
  }), [items, category, dietary, query]);
  const image = (item) => getMediaUrl(item.imageUrl, getFoodFallbackSvg(item.category, item.name));
  const onImageError = (e, item) => { e.currentTarget.onerror = null; e.currentTarget.src = getFoodFallbackSvg(item.category, ''); };
  return (
    <div className="container section-pad">
      <PageHeader eyebrow="CULINARY CATALOGUE" title="Our Catering Menu" description="Browse dishes by course and dietary preference. Sample selections and prices are illustrative." action={<Link to="/enquiry" className="primary-btn">Request Custom Menu Quote</Link>} />
      <div className="filter-bar">
        <div className="filter-tabs" role="group" aria-label="Menu categories">{['All', ...CATEGORIES].map((c) => <button type="button" key={c} className={`filter-tab ${category === c ? 'active' : ''}`} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>)}</div>
        <div className="filter-tabs" role="group" aria-label="Dietary filter">{['All', 'Veg', 'Non-Veg'].map((d) => <button type="button" key={d} className={`filter-tab ${dietary === d ? 'active' : ''}`} aria-pressed={dietary === d} onClick={() => setDietary(d)}>{d === 'All' ? 'All Dietary' : d}</button>)}</div>
      </div>
      <SearchBar value={query} onChange={setQuery} placeholder="Search dishes, ingredients, or course..." />
      {loading && <LoadingState text="Loading culinary menu..." />}
      {error && <div className="inline-alert error" role="alert">{error} <button type="button" onClick={reload}>Retry</button></div>}
      {!loading && !error && (filtered.length ? CATEGORIES.map((course) => {
        const dishes = filtered.filter((item) => categoryOf(item) === course);
        if (!dishes.length) return null;
        return <section className="catalog-section" key={course}><h2>{course} <small>({dishes.length})</small></h2><div className="customer-card-grid three food-card-grid">{dishes.map((item) => <article className="culinary-card" key={item._id}>
          <div className="card-media"><img src={image(item)} alt={item.name} loading="lazy" onError={(e) => onImageError(e, item)} /><span className={`diet-badge ${item.dietaryType === 'Veg' ? 'veg' : 'nonveg'}`}>{item.dietaryType}</span></div>
          <div className="card-body">{!item.imageUrl && getFoodFallbackSvg(item.category, item.name).startsWith('data:') && <small className="field-hint">Photo unavailable</small>}<div className="card-meta"><span>{item.isSample ? 'Sample selection' : course}</span><b>{money(item.price)}</b></div><h3>{item.name}</h3><p>{item.description}</p><button type="button" className="text-btn" onClick={() => setSelected(item)}>View details</button></div>
        </article>)}</div></section>;
      }) : <EmptyState text="No dishes match your selected filters." />)}
      {selected && <Modal title={selected.name} onClose={() => setSelected(null)}><img className="food-detail-image" src={image(selected)} alt={selected.name} onError={(e) => onImageError(e, selected)} /><p><strong>{selected.dietaryType}</strong> - {categoryOf(selected)} - {selected.isSample ? 'Sample price: ' : ''}{money(selected.price)}</p><p>{selected.description || 'Please enquire for details.'}</p><p>Available to enquire about. Final availability is confirmed with your quotation.</p><Link to="/enquiry" className="primary-btn">Enquire about this dish</Link></Modal>}
    </div>
  );
}
