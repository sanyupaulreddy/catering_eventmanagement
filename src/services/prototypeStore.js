import catalogue from '../data/demo/catalog.json';

export const prototypeEnabled = import.meta.env.VITE_PROTOTYPE_MODE !== 'false';
const KEY = 'wowfood_prototype_v1';
const ref = (prefix) => `${prefix}-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
const CATALOG_KEY = 'wowfood_prototype_catalog_v1';
const defaults = { menu: catalogue.menu, venues: catalogue.venues, packages: catalogue.packages.map((p, i) => ({ ...p, pricePerPlate: [499, 699, 599, 799, 999, 1299][i], showPrice: true })) };
export function readPrototypeCatalog() {
  try { const stored = JSON.parse(localStorage.getItem(CATALOG_KEY)); return { menu: stored?.menu || defaults.menu, venues: stored?.venues || defaults.venues, packages: stored?.packages || defaults.packages }; } catch { return defaults; }
}
export function savePrototypeCatalog(data) { localStorage.setItem(CATALOG_KEY, JSON.stringify(data)); }
export const prototypeCatalog = {
  get menu() { return readPrototypeCatalog().menu; },
  get venues() { return readPrototypeCatalog().venues; },
  get packages() { return readPrototypeCatalog().packages; },
};
export function updatePrototypeRecords(transform) { const data = readDemo(); transform(data); writeDemo(data); return data; }

export function readDemo() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); return { enquiries: d?.enquiries || [], quotations: d?.quotations || [], bookings: d?.bookings || [], staff: d?.staff || [], tasks: d?.tasks || [] }; }
  catch { return { enquiries: [], quotations: [], bookings: [], staff: [], tasks: [] }; }
}
function writeDemo(data) { localStorage.setItem(KEY, JSON.stringify(data)); window.dispatchEvent(new Event('wowfood-prototype-change')); }
function mins(t) { const [h,m] = String(t).split(':').map(Number); return h * 60 + m; }
export function slotAvailable(data, venueId, date, startTime, endTime, excludeId = '') {
  if (!venueId) return true;
  const venue = prototypeCatalog.venues.find(v => v._id === venueId);
  const buffer = venue?.bufferMinutes ?? 60;
  return !data.bookings.some(b => b._id !== excludeId && b.venueId === venueId && b.date === date && b.status === 'Confirmed' && mins(startTime) < mins(b.endTime) + buffer && mins(endTime) + buffer > mins(b.startTime));
}
// Illustrative prototype pricing, not a live commercial quote.
export function estimateEnquiry(enquiry) {
  const guests = Number(enquiry.guests);
  if (!Number.isFinite(guests) || guests < 1) throw new Error('Enter a valid guest count to calculate an estimate.');
  const selectedPackage = prototypeCatalog.packages.find(p => p._id === enquiry.packageId);
  const selectedItems = (enquiry.items || []).map(id => prototypeCatalog.menu.find(item => item._id === id)).filter(Boolean);
  const lines = [];
  if (selectedPackage) lines.push({ label: `${selectedPackage.name} (${guests} guests x ${selectedPackage.pricePerPlate})`, amount: selectedPackage.pricePerPlate * guests });
  for (const item of selectedItems) lines.push({ label: `${item.name} (${guests} guests x ${item.price})`, amount: item.price * guests });
  if (enquiry.venueId) lines.push({ label: 'Sample venue charge (illustrative flat rate)', amount: 25000 });
  const total = lines.reduce((sum, line) => sum + line.amount, 0);
  if (!Number.isFinite(total) || total <= 0) throw new Error('Select a package or dishes to calculate an estimate.');
  return { lines, total, advancePercent: 25, advance: Math.round(total * 0.25) };
}
function createEstimateRecord(enquiry) {
  const estimate = estimateEnquiry(enquiry);
  return { _id: ref('Q'), quotationRef: ref('QT'), enquiryId: enquiry._id, ...estimate, status: 'Sent', isEstimate: true, notes: 'Illustrative estimate. Menu additions are priced per guest; the venue charge and 25% advance are demonstration values. Taxes are not included.', history: [{ who: 'Automatic estimate', amount: estimate.total, note: '' }] };
}
export function ensureEstimate(enquiryId) {
  const data = readDemo();
  const enquiry = data.enquiries.find(item => item._id === enquiryId);
  if (!enquiry) throw new Error('Request not found.');
  const existing = data.quotations.find(item => item.enquiryId === enquiryId);
  if (existing) return existing;
  const quote = createEstimateRecord(enquiry);
  data.quotations.unshift(quote);
  enquiry.status = 'QuotationSent';
  writeDemo(data);
  return quote;
}
export function submitEnquiry(input) {
  const d = readDemo();
  if (input.venueId && !slotAvailable(d,input.venueId,input.date,input.startTime,input.endTime)) throw new Error('This venue time overlaps an existing demo booking or its setup buffer. Please choose another time.');
  const venue = prototypeCatalog.venues.find(v => v._id === input.venueId);
  if (venue && Number(input.guests) > venue.capacity) throw new Error('Guest count exceeds the sample venue capacity.');
  const e = { ...input, _id: ref('E'), enquiryRef: ref('ENQ'), status: 'New', createdAt: new Date().toISOString() };
  const quote = createEstimateRecord(e);
  e.status = 'QuotationSent';
  d.enquiries.unshift(e); d.quotations.unshift(quote); writeDemo(d); return e;
}
export function sendQuote(enquiryId, values) {
  const d=readDemo(); const e=d.enquiries.find(x=>x._id===enquiryId); if(!e) throw new Error('Enquiry not found.'); if(e.status==='Confirmed') throw new Error('This request already has a confirmed demo booking.');
  const total = Number(values.total); const pct=Number(values.advancePercent);
  if(!Number.isFinite(total)||total<=0||!Number.isFinite(pct)||pct<0||pct>100) throw new Error('Enter a positive total and an advance percentage between 0 and 100.');
  let q=d.quotations.find(x=>x.enquiryId===enquiryId && !['AdvancePaid','FullyPaid'].includes(x.status));
  if(!q){q={_id:ref('Q'),quotationRef:ref('QT'),enquiryId,history:[]}; d.quotations.unshift(q);}
  q.total=total; q.lines=[{ label:'Custom quotation from the business', amount:total }]; q.isEstimate=false; q.advancePercent=pct; q.advance=Math.round(total*pct/100); q.notes=values.notes || ''; q.status='Sent'; q.counterAmount=null; q.history.push({who:'Business', amount:total, note:q.notes}); e.status='QuotationSent'; writeDemo(d);return q;
}
export function counterQuote(id, amount, note) {
 const d=readDemo(); const q=d.quotations.find(x=>x._id===id); const n=Number(amount); if(!q || q.status!=='Sent') throw new Error('This quotation is not open for negotiation.'); if(!Number.isFinite(n)||n<=0) throw new Error('Enter a valid counter-offer.'); q.counterAmount=n;q.status='CounterOffered';q.history.push({who:'Customer',amount:n,note:note||''});writeDemo(d);
}
export function payAdvance(id) {
 const d=readDemo();const q=d.quotations.find(x=>x._id===id);if(!q||q.status!=='Sent')throw new Error('A sent quotation is required.');const e=d.enquiries.find(x=>x._id===q.enquiryId);if(!e)throw new Error('Enquiry not found.');
 if(e.venueId&&!slotAvailable(d,e.venueId,e.date,e.startTime,e.endTime))throw new Error('The venue slot has since been booked. Please ask the business for another time.');
 const booking={_id:ref('B'),bookingRef:ref('BK'),enquiryId:e._id,quotationId:q._id,venueId:e.venueId,date:e.date,startTime:e.startTime,endTime:e.endTime,total:q.total,paid:q.advance,status:'Confirmed'};d.bookings.unshift(booking);q.status=q.advance >= q.total ? 'FullyPaid' : 'AdvancePaid';e.status='Confirmed';writeDemo(d);return booking;
}

export function payBalance(id) {
  const d = readDemo(); const booking = d.bookings.find(b => b._id === id);
  if (!booking || booking.status !== 'Confirmed') throw new Error('Demo booking not found.');
  const balance = Math.max(0, Number(booking.total) - Number(booking.paid));
  if (!balance) throw new Error('There is no outstanding balance.');
  booking.paid = booking.total; const quote = d.quotations.find(q => q._id === booking.quotationId);
  if (quote) quote.status = 'FullyPaid'; writeDemo(d); return booking;
}

