import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Building2, CalendarDays, ChefHat, ClipboardList, FileText, LayoutDashboard, Package, Users, Utensils, Wallet } from 'lucide-react';
import { prototypeCatalog as catalog, readDemo, submitEnquiry, ensureEstimate, sendQuote, counterQuote, slotAvailable } from '../../services/prototypeStore';
import { money } from '../../utils/format';
import { PageHeader } from '../../components/common/UI';

const today = () => new Date(Date.now() + 86400000).toLocaleDateString('en-CA');
function DemoNote() { return <p className="prototype-note">Prototype demonstration: data is saved only in this browser. No real booking or payment is made.</p>; }
function venueName(id) { return catalog.venues.find(v=>v._id===id)?.name || 'Catering only'; }
function packageName(id) { return catalog.packages.find(p=>p._id===id)?.name || 'Custom menu'; }
function useData() { const [data,setData]=useState(readDemo); const reload=()=>setData(readDemo()); return [data,reload]; }

export function PrototypeEnquiry() {
 const [query]=useSearchParams(); const navigate=useNavigate(); const [data]=useData();
 const [form,setForm]=useState({name:'',phone:'',email:'',eventType:'Wedding',date:query.get('date') || today(),startTime:query.get('startTime') || '12:00',endTime:query.get('endTime') || '16:00',guests:100,serviceType:query.get('venueId') ? 'venue' : 'catering',venueId:query.get('venueId') || '',packageId:query.get('packageId') || '',items:[],notes:''});
 const [search,setSearch]=useState('');const [error,setError]=useState('');const change=(key,value)=>setForm(f=>({...f,[key]:value}));
 const matches=catalog.menu.filter(x=>x.name.toLowerCase().includes(search.toLowerCase())); const venue=form.serviceType==='venue' ? form.venueId : '';
 const available=venue && form.startTime<form.endTime && slotAvailable(data,venue,form.date,form.startTime,form.endTime);
 const submit=e=>{e.preventDefault();setError('');try{if(!/^\d{10}$/.test(form.phone.replace(/\D/g,'')))throw new Error('Enter a 10-digit phone number.'); if(form.startTime>=form.endTime)throw new Error('End time must be after start time.'); if(form.serviceType==='venue'&&!form.venueId)throw new Error('Choose a venue.'); if(!form.packageId&&!form.items.length)throw new Error('Choose a package or at least one dish.');const record=submitEnquiry({...form,venueId:venue,guests:Number(form.guests)});navigate(`/booking-status?ref=${record.enquiryRef}`);}catch(err){setError(err.message)}};
 return <div className="container section-pad"><PageHeader eyebrow="PLAN YOUR EVENT" title="Request your custom quote" description="Choose catering, add a venue if needed, and tell us what you would like."/><DemoNote/><form onSubmit={submit} className="enquiry-layout"><div className="panel"><div className="panel-body form-grid">
 <label className="field"><span>Name *</span><input required value={form.name} onChange={e=>change('name',e.target.value)} /></label><label className="field"><span>Phone *</span><input required value={form.phone} onChange={e=>change('phone',e.target.value)} /></label><label className="field"><span>Email</span><input type="email" value={form.email} onChange={e=>change('email',e.target.value)} /></label><label className="field"><span>Event</span><select value={form.eventType} onChange={e=>change('eventType',e.target.value)}>{['Wedding','Reception','Engagement','Birthday','Corporate','Other'].map(x=><option key={x}>{x}</option>)}</select></label>
 <label className="field"><span>Guests *</span><input type="number" min="1" required value={form.guests} onChange={e=>change('guests',e.target.value)} /></label><label className="field"><span>Service required</span><select value={form.serviceType} onChange={e=>change('serviceType',e.target.value)}><option value="catering">Catering only</option><option value="venue">Catering and venue</option></select></label>
 <label className="field"><span>Event date *</span><input type="date" required value={form.date} onChange={e=>change('date',e.target.value)} /></label><label className="field"><span>Start time *</span><input type="time" required value={form.startTime} onChange={e=>change('startTime',e.target.value)} /></label><label className="field"><span>End time *</span><input type="time" required value={form.endTime} onChange={e=>change('endTime',e.target.value)} /></label>
 {form.serviceType==='venue'&&<label className="field full"><span>Venue *</span><select required value={form.venueId} onChange={e=>change('venueId',e.target.value)}><option value="">Choose a venue</option>{catalog.venues.map(v=><option key={v._id} value={v._id}>{v.name} (up to {v.capacity})</option>)}</select><small>{form.venueId ? (available ? 'This time is available in this browser’s prototype calendar.' : 'This time conflicts with a demo booking or setup buffer.') : 'Choose a venue to check the demo calendar.'}</small></label>}
 <label className="field full"><span>Catering package</span><select value={form.packageId} onChange={e=>change('packageId',e.target.value)}><option value="">Choose dishes instead</option>{catalog.packages.map(p=><option key={p._id} value={p._id}>{p.name} - sample {money(p.pricePerPlate)} / guest</option>)}</select></label>
 <label className="field full"><span>Notes</span><textarea value={form.notes} onChange={e=>change('notes',e.target.value)} /></label></div></div>
 <div className="panel"><div className="panel-head"><div><h2>Choose dishes</h2><p>Select additional dishes or create your own menu.</p></div></div><div className="panel-body"><input className="prototype-search" placeholder="Search all dishes" value={search} onChange={e=>setSearch(e.target.value)} /><div className="prototype-dish-list">{matches.map(item=><label key={item._id} className="prototype-dish"><input type="checkbox" checked={form.items.includes(item._id)} onChange={e=>change('items',e.target.checked?[...form.items,item._id]:form.items.filter(id=>id!==item._id))}/><span>{item.name} <small>({item.dietaryType})</small></span><b>{money(item.price)}</b></label>)}</div><p>{form.items.length} dishes selected. An illustrative estimate and 25% advance will be calculated automatically. The business can revise the quote.</p>{error&&<div className="inline-alert error" role="alert">{error}</div>}<button type="submit" className="primary-btn full-width">Send demo quote request</button></div></div></form></div>;
}

export function PrototypeStatus() {
 const [params] = useSearchParams();
 const [ref, setRef] = useState(params.get('ref') || '');
 const [search, setSearch] = useState(params.get('ref') || '');
 const [data, reload] = useData();
 const [offers, setOffers] = useState({});
 const [notes, setNotes] = useState({});
 const [checkout, setCheckout] = useState(null);
 const [checkoutStep, setCheckoutStep] = useState('bill');
 const [paymentMessage, setPaymentMessage] = useState('');
 const [paymentPending, setPaymentPending] = useState(false);
 const [error, setError] = useState('');

 const key = search.trim().toLowerCase();
 const enquiries = key
   ? data.enquiries.filter((enquiry) => [
       enquiry.enquiryRef,
       enquiry.phone,
       ...data.quotations.filter((quote) => quote.enquiryId === enquiry._id).map((quote) => quote.quotationRef),
       ...data.bookings.filter((booking) => booking.enquiryId === enquiry._id).map((booking) => booking.bookingRef),
     ].some((value) => String(value || '').toLowerCase() === key))
   : [];

 const makeEstimate = (enquiry) => {
   try { ensureEstimate(enquiry._id); setError(''); reload(); }
   catch (err) { setError(err.message); }
 };
 const counter = (quote) => {
   try { counterQuote(quote._id, offers[quote._id], notes[quote._id]); setError(''); reload(); }
   catch (err) { setError(err.message); }
 };
 const startRazorpayTestCheckout = async () => {
   const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
   if (!key) {
     setPaymentMessage('Razorpay test key is missing. Add VITE_RAZORPAY_KEY_ID to .env.local and restart Vite.');
     return;
   }
   const amount = Math.round(Number(checkout.advance) * 100);
   if (!Number.isSafeInteger(amount) || amount < 100) {
     setPaymentMessage('The test checkout amount must be at least ₹1.');
     return;
   }

   setPaymentPending(true);
   setPaymentMessage('');
   try {
     if (!window.Razorpay) {
       await new Promise((resolve, reject) => {
         const existingScript = document.querySelector('script[data-razorpay-checkout]');
         const script = existingScript || document.createElement('script');
         script.src = 'https://checkout.razorpay.com/v1/checkout.js';
         script.async = true;
         script.dataset.razorpayCheckout = 'true';
         script.onload = resolve;
         script.onerror = () => reject(new Error('Unable to load Razorpay Checkout. Check your internet connection and try again.'));
         if (!existingScript) document.body.appendChild(script);
       });
     }
     if (!window.Razorpay) throw new Error('Razorpay Checkout did not initialize. Please try again.');

     const widget = new window.Razorpay({
       key,
       amount,
       currency: 'INR',
       name: 'WOWFOOD',
       description: `${checkout.kind === 'balance' ? 'Balance' : 'Advance'} payment (Test Mode)`,
       handler: (response) => {
         setPaymentMessage(`Test checkout returned payment ${response.razorpay_payment_id}. This frontend demo cannot verify or record it.`);
         setPaymentPending(false);
       },
       modal: { ondismiss: () => setPaymentPending(false) },
       theme: { color: '#17324f' },
     });
     widget.on('payment.failed', (response) => {
       setPaymentMessage(response.error?.description || 'Test payment failed. No demo booking was changed.');
       setPaymentPending(false);
     });
     widget.open();
   } catch (err) {
     setPaymentMessage(err.message || 'Unable to open Razorpay Test Checkout.');
     setPaymentPending(false);
   }
 };

 return (
   <div className="container section-pad">
     <PageHeader title="Your requests and quotations" description="Find a prototype request using its reference or phone number." />
     <DemoNote />
     <form className="panel panel-body prototype-lookup" onSubmit={(event) => { event.preventDefault(); setSearch(ref); }}>
       <input required placeholder="Enquiry, quote, booking reference or phone" value={ref} onChange={(event) => setRef(event.target.value)} />
       <button className="primary-btn">Find request</button>
     </form>
     {error && <div className="inline-alert error" role="alert">{error}</div>}

     {search && !enquiries.length && <div className="empty">No local prototype request found. Check the reference and use the same browser.</div>}
     {enquiries.map((enquiry) => {
       const quotes = data.quotations.filter((quote) => quote.enquiryId === enquiry._id);
       const bookings = data.bookings.filter((booking) => booking.enquiryId === enquiry._id);
       return (
         <section className="panel" key={enquiry._id}>
           <div className="panel-body">
             <h2>{enquiry.enquiryRef} - {enquiry.status}</h2>
             <p>{enquiry.name} | {enquiry.eventType} | {enquiry.date} {enquiry.startTime}-{enquiry.endTime} | {venueName(enquiry.venueId)}</p>
             <p>{enquiry.guests} guests | {packageName(enquiry.packageId)} | {enquiry.items.length} selected dishes</p>
             {!quotes.length && <div><p>This earlier request does not have an estimate yet.</p><button type="button" className="secondary-btn" onClick={() => makeEstimate(enquiry)}>Calculate demo estimate</button></div>}
             {quotes.map((quote) => (
               <div className="prototype-quote" key={quote._id}>
                 <h3>{quote.quotationRef} - {quote.status}</h3>
                 {quote.isEstimate && <p>Automatically calculated demo estimate - no admin approval required.</p>}
                 <p>Total <b>{money(quote.total)}</b> | Advance {quote.advancePercent}%: <b>{money(quote.advance)}</b> | Balance: {money(quote.status === 'FullyPaid' ? 0 : quote.total - quote.advance)}</p>
                 {quote.notes && <p>{quote.notes}</p>}
                 <h4>Negotiation history</h4>
                 {quote.history.map((item, index) => <p key={index}>{item.who}: {money(item.amount)} {item.note && `- ${item.note}`}</p>)}
                 {quote.status === 'CounterOffered' && <p>Counter-offer sent. Awaiting business response.</p>}
                 {quote.status === 'Sent' && <>
                   <div className="prototype-row">
                     <input type="number" min="1" placeholder="Your counter-offer" value={offers[quote._id] || ''} onChange={(event) => setOffers({ ...offers, [quote._id]: event.target.value })} />
                     <input placeholder="Optional note" value={notes[quote._id] || ''} onChange={(event) => setNotes({ ...notes, [quote._id]: event.target.value })} />
                     <button type="button" className="secondary-btn" onClick={() => counter(quote)}>Send counter-offer</button>
                   </div>
                   <button type="button" className="primary-btn" onClick={() => { setPaymentMessage(''); setCheckoutStep('bill'); setCheckout({ ...quote, kind: 'advance', enquiry }); }}>Preview bill</button>
                 </>}
               </div>
             ))}
             {bookings.map((booking) => (
               <div className="prototype-quote" key={booking._id}>
                 <h3>{booking.bookingRef} - {booking.status}</h3>
                 <p>Demo payment: {money(booking.paid)} | Remaining: {money(booking.total - booking.paid)}</p>
                 <p>{venueName(booking.venueId)} | {booking.date} {booking.startTime}-{booking.endTime}</p>
                 {booking.total > booking.paid && <button type="button" className="secondary-btn" onClick={() => { setPaymentMessage(''); setCheckoutStep('payment'); setCheckout({ ...booking, kind: 'balance', advance: booking.total - booking.paid, advancePercent: null }); }}>Demo balance payment</button>}
               </div>
             ))}
           </div>
         </section>
       );
     })}

     {checkout && (
       <div className="overlay">
         <div className="modal" role="dialog" aria-modal="true" aria-label={checkoutStep === 'bill' ? 'Bill preview' : 'Demo payment checkout'}>
           {checkoutStep === 'bill' ? <>
             <h2>Bill preview</h2>
             <DemoNote />
             <p><b>{checkout.enquiry?.eventType}</b> | {checkout.enquiry?.guests} guests | {venueName(checkout.enquiry?.venueId)}</p>
             <p>{checkout.enquiry?.date} | {checkout.enquiry?.startTime} - {checkout.enquiry?.endTime}</p>
             <div className="prototype-quote">
               {(checkout.lines || [{ label: 'Quoted total', amount: checkout.total }]).map((line, index) => <div className="prototype-bill-line" key={index}><span>{line.label}</span><b>{money(line.amount)}</b></div>)}
               <div className="prototype-bill-line"><strong>Estimated total</strong><strong>{money(checkout.total)}</strong></div>
               <div className="prototype-bill-line"><span>Advance due ({checkout.advancePercent}%)</span><strong>{money(checkout.advance)}</strong></div>
               <div className="prototype-bill-line"><span>Remaining after advance</span><b>{money(checkout.total - checkout.advance)}</b></div>
             </div>
             {checkout.isEstimate && <p>Demo prices, venue charge and advance percentage are illustrative. Taxes are not included.</p>}
             <div className="prototype-row">
               <button type="button" className="primary-btn" onClick={() => { setPaymentMessage(''); setCheckoutStep('payment'); }}>Proceed to payment</button>
               <button type="button" className="secondary-btn" onClick={() => setCheckout(null)}>Close</button>
             </div>
           </> : <>
             <h2>Razorpay Test Mode</h2>
             <div className="prototype-note">Test checkout demo. The server order and signature verification steps are not configured in this frontend-only project; this response will not mark the booking as paid.</div>
             <div className="prototype-quote">
               <div className="prototype-bill-line"><span>Payment type</span><b>{checkout.kind === 'balance' ? 'Balance' : 'Advance'}</b></div>
               <div className="prototype-bill-line"><span>Amount due</span><strong>{money(checkout.advance)}</strong></div>
               <div className="prototype-bill-line"><span>Remaining after payment</span><b>{money(checkout.kind === 'balance' ? 0 : checkout.total - checkout.advance)}</b></div>
             </div>
             {paymentMessage && <div className={paymentMessage.startsWith('Test checkout returned') ? 'prototype-note' : 'inline-alert error'} role="status">{paymentMessage}</div>}
             <div className="prototype-row">
               <button type="button" className="primary-btn" disabled={paymentPending} onClick={startRazorpayTestCheckout}>{paymentPending ? 'Opening Razorpay…' : `Pay ${money(checkout.advance)} with Razorpay`}</button>
               <button type="button" className="secondary-btn" disabled={paymentPending} onClick={() => setCheckout(null)}>Cancel</button>
             </div>
           </>}
         </div>
       </div>
     )}
   </div>
 );
}

export function PrototypeAdmin() {
 const location=useLocation();
 const adminIcons={overview:LayoutDashboard,enquiries:ClipboardList,quotations:FileText,menu:Utensils,packages:Package,venues:Building2,bookings:CalendarDays,events:ChefHat,payments:Wallet,people:Users};
 const [data,reload]=useData();const [selected,setSelected]=useState('');const [form,setForm]=useState({total:'',advancePercent:25,notes:''});const [error,setError]=useState('');const e=data.enquiries.find(x=>x._id===selected);const quote=data.quotations.find(q=>q.enquiryId===selected&&!['AdvancePaid','FullyPaid'].includes(q.status));
 const select=(x)=>{setSelected(x._id);const pkg=catalog.packages.find(p=>p._id===x.packageId);const extras=x.items.map(id=>catalog.menu.find(i=>i._id===id)).filter(Boolean).reduce((n,i)=>n+i.price,0);const existing=data.quotations.find(q=>q.enquiryId===x._id&&!['AdvancePaid','FullyPaid'].includes(q.status));setForm({total:existing?.counterAmount || existing?.total || ((pkg?.pricePerPlate||0)+extras)*x.guests,advancePercent:existing?.advancePercent ?? 25,notes:existing?.notes||''});setError('')};
 const send=ev=>{ev.preventDefault();try{sendQuote(selected,form);reload();setError('');}catch(err){setError(err.message)}};
 return <div className="container section-pad"><PageHeader title="Business demonstration workspace" description="Review requests, negotiate prices and send custom quotations." action={<Link to="/" className="secondary-btn">Customer website</Link>}/><DemoNote/><div className="prototype-admin-nav"><div className="prototype-admin-brand"><div className="brand-mark"><ChefHat size={23}/></div><div><b>WOWFOOD</b><small>CATERERS &amp; EVENT MANAGEMENT</small></div></div>{[['overview','Overview'],['enquiries','Enquiries'],['quotations','Quotations'],['menu','Menu'],['packages','Packages'],['venues','Venues'],['bookings','Bookings'],['events','Events'],['payments','Payments'],['people','Customers & Staff']].map(([key,label]) => {const Icon=adminIcons[key]; return <Link key={key} to={['overview','enquiries','quotations'].includes(key) ? '/prototype/admin' : `/prototype/admin/${key}`} className={`secondary-btn ${location.pathname === '/prototype/admin' && key === 'overview' ? 'active' : ''}`}><Icon size={16}/><span>{label}</span></Link>})}</div><p>This local demonstration workspace is not an authenticated administrator account. Use the same browser for the customer and business sides.</p><div className="enquiry-layout"><section className="panel"><div className="panel-head"><h2>Requests ({data.enquiries.length})</h2></div><div className="panel-body">{!data.enquiries.length&&<p>No requests yet. <Link to="/enquiry" className="text-btn">Create a request</Link>.</p>}{data.enquiries.map(x=><button type="button" className="prototype-request" key={x._id} onClick={()=>select(x)}><b>{x.name} - {x.enquiryRef}</b><span>{x.eventType} | {x.date} | {x.status}</span><span>{venueName(x.venueId)} | {x.startTime}-{x.endTime}</span></button>)}</div></section><section className="panel"><div className="panel-head"><h2>Quotation and negotiation</h2></div><div className="panel-body">{!e?<p>Select a request to prepare a quotation.</p>:<><h3>{e.name} | {e.guests} guests</h3><p>{packageName(e.packageId)} | {venueName(e.venueId)}</p><p>Dishes: {e.items.map(id=>catalog.menu.find(i=>i._id===id)?.name).filter(Boolean).join(', ')||'Package selection'}</p><p>{e.notes}</p>{quote?.history?.map((h,i)=><p key={i}>{h.who}: {money(h.amount)} {h.note&&`- ${h.note}`}</p>)}<form onSubmit={send} className="prototype-form"><label className="field"><span>Custom total (INR)</span><input type="number" min="1" required value={form.total} onChange={ev=>setForm({...form,total:ev.target.value})}/></label><label className="field"><span>Advance percentage</span><input type="number" min="0" max="100" required value={form.advancePercent} onChange={ev=>setForm({...form,advancePercent:ev.target.value})}/></label><p>Advance: <b>{money(Math.round(Number(form.total||0)*Number(form.advancePercent||0)/100))}</b> | Balance: {money(Number(form.total||0)-Math.round(Number(form.total||0)*Number(form.advancePercent||0)/100))}</p><label className="field"><span>Message to customer</span><textarea value={form.notes} onChange={ev=>setForm({...form,notes:ev.target.value})}/></label>{error&&<div className="inline-alert error">{error}</div>}<button className="primary-btn">{quote ? 'Send revised quotation' : 'Send quotation'}</button></form><p><Link className="text-btn" to={`/booking-status?ref=${e.enquiryRef}`}>Open customer view</Link></p></>}</div></section></div><section className="panel"><div className="panel-head"><h2>Demo bookings ({data.bookings.length})</h2></div><div className="panel-body">{data.bookings.map(b=><p key={b._id}><b>{b.bookingRef}</b> | {venueName(b.venueId)} | {b.date} {b.startTime}-{b.endTime} | Advance {money(b.paid)} | Balance {money(b.total-b.paid)}</p>)}</div></section></div>;
}

export function PrototypeVenue() {
 const {id}=useParams();const venue=catalog.venues.find(v=>v._id===id);const [data]=useData();const [date,setDate]=useState(today());const [start,setStart]=useState('12:00');const [end,setEnd]=useState('16:00');if(!venue)return <div className="container section-pad">Venue not found. <Link to="/venues">View venues</Link></div>;const valid=start<end;const available=valid&&slotAvailable(data,id,date,start,end);const q=new URLSearchParams({venueId:id,date,startTime:start,endTime:end}).toString();return <div className="container section-pad"><PageHeader title={venue.name} description={venue.description}/><DemoNote/><p>{venue.setting} | Sample capacity: {venue.capacity} guests</p><p>{venue.facilities.join(' • ')}</p><section className="panel"><div className="panel-body"><h2>Check prototype availability</h2><div className="prototype-row"><label className="field"><span>Date</span><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label className="field"><span>Start</span><input type="time" value={start} onChange={e=>setStart(e.target.value)}/></label><label className="field"><span>End</span><input type="time" value={end} onChange={e=>setEnd(e.target.value)}/></label></div><p>{available?'Available in this browser’s demo calendar.':'Conflicts with a demo booking or setup buffer, or the time is invalid.'}</p>{available&&<Link className="primary-btn" to={`/enquiry?${q}`}>Request quote for this venue</Link>}</div></section></div>;
}
