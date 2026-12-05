import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { catalogApi, quotationApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import { money } from '../../utils/format';
import { Field, LoadingState, Modal } from '../../components/common/UI';

export default function QuotationBuilderModal({ initialEnquiry = null, onClose, onCreated }) {
  const { showToast } = useToast();
  const { data: catalog, loading } = useAsync(async () => {
    const [venues, packages, menu] = await Promise.all([
      catalogApi.getAdminVenues(),
      catalogApi.getAdminPackages(),
      catalogApi.getAdminMenu(),
    ]);
    return { venues, packages, menu };
  }, []);

  const [customerName, setCustomerName] = useState(initialEnquiry?.name || '');
  const [customerPhone, setCustomerPhone] = useState(initialEnquiry?.phone || '');
  const [customerEmail, setCustomerEmail] = useState(initialEnquiry?.email || '');
  const [venueId, setVenueId] = useState(initialEnquiry?.venueId?._id || initialEnquiry?.venueId || '');
  const [spaceId, setSpaceId] = useState(initialEnquiry?.spaceId || '');
  const [date, setDate] = useState(initialEnquiry?.date || '2027-01-20');
  const [startTime, setStartTime] = useState(initialEnquiry?.startTime || '12:00');
  const [endTime, setEndTime] = useState(initialEnquiry?.endTime || '16:00');
  const [guests, setGuests] = useState(String(initialEnquiry?.guests || 200));
  const [packageId, setPackageId] = useState(initialEnquiry?.packageId?._id || initialEnquiry?.packageId || '');
  const [selectedMenu, setSelectedMenu] = useState([]);
  const [extraServices, setExtraServices] = useState([{ label: 'Live Chaat Counter & Setup', amount: '12000' }]);
  const [discount, setDiscount] = useState('0');
  const [taxRate, setTaxRate] = useState('5');
  const [advanceAmount, setAdvanceAmount] = useState('');
  const [notes, setNotes] = useState(initialEnquiry?.notes || '');
  const [sendImmediately, setSendImmediately] = useState(true);
  const [saving, setSaving] = useState(false);

  const venues = catalog?.venues || [];
  const activeVenue = venues.find((v) => v._id === venueId) || venues[0];
  const activePackage = (catalog?.packages || []).find((p) => p._id === packageId);

  const toggleMenuItem = (item) => {
    setSelectedMenu((prev) => {
      const exists = prev.find((x) => x.menuItemId === item._id);
      if (exists) return prev.filter((x) => x.menuItemId !== item._id);
      return [
        ...prev,
        { menuItemId: item._id, name: item.name, unitPrice: item.price, quantity: Number(guests || 100) },
      ];
    });
  };

  const totals = useMemo(() => {
    const g = Number(guests || 0);
    const pkgTotal = activePackage ? Number(activePackage.pricePerPlate || 0) * g : 0;
    const menuTotal = selectedMenu.reduce((s, m) => s + Number(m.unitPrice || 0) * Number(m.quantity || 0), 0);
    const extrasTotal = extraServices.reduce((s, x) => s + Number(x.amount || 0), 0);
    const subtotal = pkgTotal + menuTotal + extrasTotal;
    const disc = Math.min(subtotal, Math.max(0, Number(discount || 0)));
    const tax = Math.round((Math.max(0, subtotal - disc) * Number(taxRate || 0)) / 100);
    const total = Math.max(0, subtotal - disc) + tax;
    return { subtotal, tax, total, suggestedAdvance: Math.round(total * 0.25) };
  }, [guests, activePackage, selectedMenu, extraServices, discount, taxRate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await quotationApi.createAdmin({
        enquiryId: initialEnquiry?._id || null,
        customerName,
        customerPhone,
        customerEmail,
        venueId: activeVenue?._id,
        spaceId: spaceId || activeVenue?.spaces?.[0]?._id,
        date,
        startTime,
        endTime,
        guests: Number(guests),
        packageId: packageId || null,
        menuItemSelections: selectedMenu,
        extraServices: extraServices
          .filter((x) => x.label.trim() && Number(x.amount) >= 0)
          .map((x) => ({ label: x.label.trim(), amount: Number(x.amount) })),
        discount: Number(discount || 0),
        taxRate: Number(taxRate || 0),
        advanceAmount: advanceAmount ? Number(advanceAmount) : totals.suggestedAdvance,
        notes,
        sendImmediately,
      });
      showToast(`Quotation ${created.quotationRef} created`);
      onCreated(created);
    } catch (err) {
      showToast(err.message || 'Unable to create quotation', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={initialEnquiry ? `Prepare Quotation for ${initialEnquiry.name}` : 'Create Quotation'} onClose={onClose} wide>
      {loading ? (
        <LoadingState text="Loading packages, menu, and venues..." />
      ) : (
        <form className="form-grid" onSubmit={handleSubmit}>
          <Field label="Customer Name *">
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
          </Field>
          <Field label="Phone *">
            <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} required />
          </Field>
          <Field label="Venue *">
            <select
              value={activeVenue?._id || ''}
              onChange={(e) => {
                const v = venues.find((x) => x._id === e.target.value);
                setVenueId(e.target.value);
                setSpaceId(v?.spaces?.[0]?._id || '');
              }}
            >
              {venues.map((v) => (
                <option key={v._id} value={v._id}>{v.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Hall / Space *">
            <select value={spaceId || activeVenue?.spaces?.[0]?._id || ''} onChange={(e) => setSpaceId(e.target.value)}>
              {(activeVenue?.spaces || []).map((s) => (
                <option key={s._id} value={s._id}>{s.name} (Cap. {s.capacity})</option>
              ))}
            </select>
          </Field>
          <Field label="Event Date *">
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </Field>
          <Field label="Guests *">
            <input type="number" min="1" value={guests} onChange={(e) => setGuests(e.target.value)} required />
          </Field>
          <Field label="Start Time *">
            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
          </Field>
          <Field label="End Time *">
            <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
          </Field>

          <Field label="Base Catering Package" full>
            <select value={packageId} onChange={(e) => setPackageId(e.target.value)}>
              <option value="">None (Menu items only)</option>
              {(catalog?.packages || []).map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} — {money(p.pricePerPlate)} / plate
                </option>
              ))}
            </select>
          </Field>

          <div className="full">
            <span className="section-mini-label">Add Individual Menu Items</span>
            <div className="qt-menu-chips">
              {(catalog?.menu || []).map((item) => {
                const picked = selectedMenu.some((m) => m.menuItemId === item._id);
                return (
                  <button
                    type="button"
                    key={item._id}
                    className={`window-chip ${picked ? 'available' : ''}`}
                    onClick={() => toggleMenuItem(item)}
                  >
                    {picked ? '✓ ' : '+ '}
                    {item.name} ({money(item.price)})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="full">
            <span className="section-mini-label">Extra Services &amp; Charges</span>
            {extraServices.map((ex, idx) => (
              <div className="inline-add" key={idx}>
                <input
                  placeholder="Service description"
                  value={ex.label}
                  onChange={(e) =>
                    setExtraServices((arr) => arr.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))
                  }
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Amount ₹"
                  value={ex.amount}
                  onChange={(e) =>
                    setExtraServices((arr) => arr.map((x, i) => (i === idx ? { ...x, amount: e.target.value } : x)))
                  }
                />
              </div>
            ))}
            <button
              type="button"
              className="small-btn"
              style={{ marginTop: 8 }}
              onClick={() => setExtraServices((arr) => [...arr, { label: '', amount: '0' }])}
            >
              <Plus size={14} /> Add Extra Service
            </button>
          </div>

          <Field label="Discount (₹)">
            <input type="number" min="0" value={discount} onChange={(e) => setDiscount(e.target.value)} />
          </Field>
          <Field label="GST / Tax (%)">
            <input type="number" min="0" max="50" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} />
          </Field>
          <Field label={`Advance Required (Suggested ${money(totals.suggestedAdvance)})`}>
            <input
              type="number"
              min="1"
              value={advanceAmount}
              onChange={(e) => setAdvanceAmount(e.target.value)}
              placeholder={String(totals.suggestedAdvance)}
            />
          </Field>
          <Field label="Notes & Terms">
            <input value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>

          <div className="qt-live-total full">
            <span>Subtotal: <b>{money(totals.subtotal)}</b></span>
            <span>Tax: <b>{money(totals.tax)}</b></span>
            <strong>Total Quotation: {money(totals.total)}</strong>
          </div>

          <label className="check-field full">
            <input
              type="checkbox"
              checked={sendImmediately}
              onChange={(e) => setSendImmediately(e.target.checked)}
            />
            Send quotation to customer immediately (updates enquiry status to QuotationSent)
          </label>

          <div className="form-actions">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-btn" disabled={saving}>
              {saving ? 'Generating...' : 'Save Quotation'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
