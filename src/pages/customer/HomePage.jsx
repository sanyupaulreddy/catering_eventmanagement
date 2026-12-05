import React from 'react';
import VideoShowcase from '../../components/customer/VideoShowcase';
import { contactPhone, telephoneUrl, whatsappUrl } from '../../config/contact';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  Users,
} from 'lucide-react';
import { prototypeEnabled } from '../../services/prototypeStore';
import { catalogApi, feedbackApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { money } from '../../utils/format';
import { getFoodFallbackSvg, getMediaUrl, getVenueFallbackSvg } from '../../assets/visuals';
import { LoadingState, Pill } from '../../components/common/UI';

export default function HomePage() {
  const { data, loading, error, reload } = useAsync(async () => {
    const [menu, packages, venues, feedback] = await Promise.all([
      catalogApi.getPublicMenu({ featured: 'true' }),
      catalogApi.getPublicPackages(),
      catalogApi.getPublicVenues(),
      prototypeEnabled ? Promise.resolve([]) : feedbackApi.listPublic().catch(() => []),
    ]);
    return { menu, packages, venues, feedback };
  }, []);

  return (
    <div className="home-page">
      <VideoShowcase />

      {loading ? (
        <div className="container section-pad">
          <LoadingState text="Loading featured menus, packages, and venues..." />
        </div>
      ) : error ? (
        <div className="container section-pad"><div className="inline-alert error" role="alert">Unable to load featured content: {error} <button type="button" onClick={reload}>Retry</button></div></div>
      ) : (
        <>
          <section className="section-pad">
            <div className="container">
              <div className="section-head">
                <div>
                  <div className="eyebrow">SIGNATURE KITCHEN</div>
                  <h2>Featured Culinary Creations</h2>
                </div>
                <Link to="/menu" className="text-btn">
                  Explore full menu <ArrowRight size={15} />
                </Link>
              </div>
              <div className="customer-card-grid three food-card-grid">
                {(data?.menu || []).slice(0, 6).map((item) => (
                  <article className="culinary-card" key={item._id}>
                    <div className="card-media">
                      <img
                        src={getMediaUrl(item.imageUrl, getFoodFallbackSvg(item.category, item.name))}
                        alt={item.name}
                        loading="lazy"
                      />
                      <span className={`diet-badge ${item.dietaryType === 'Veg' ? 'veg' : 'nonveg'}`}>
                        {item.dietaryType}
                      </span>
                    </div>
                    <div className="card-body">
                      <div className="card-meta">
                        <span>{item.category}</span>
                        <b>{money(item.price)}</b>
                      </div>
                      <h3>{item.name}</h3>
                      <p>{item.description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="section-pad cream-band">
            <div className="container">
              <div className="section-head">
                <div>
                  <div className="eyebrow">CURATED EXPERIENCES</div>
                  <h2>Catering Package Highlights</h2>
                </div>
                <Link to="/packages" className="text-btn">
                  Compare all packages <ArrowRight size={15} />
                </Link>
              </div>
              <div className="customer-card-grid three">
                {(data?.packages || []).slice(0, 3).map((pkg) => (
                  <article className={`pkg-highlight-card ${pkg.tier === 'Grand' ? 'featured' : ''}`} key={pkg._id}>
                    <div className="pkg-top">
                      <Pill tone={pkg.tier === 'Royal' ? 'violet' : pkg.tier === 'Grand' ? 'amber' : 'green'}>
                        {pkg.tier}
                      </Pill>
                      <span><Users size={14} /> {pkg.guestRange}</span>
                    </div>
                    <h3>{pkg.name}</h3>
                    <p>{pkg.description}</p>
                    <div className="pkg-price">
                      {pkg.showPrice ? (
                        <>
                          <strong>{money(pkg.pricePerPlate)}</strong>
                          <span>/ plate</span>
                        </>
                      ) : (
                        <strong>Custom Quote</strong>
                      )}
                    </div>
                    <ul className="pkg-inclusions">
                      {(pkg.inclusions || []).slice(0, 4).map((inc, i) => (
                        <li key={i}><CheckCircle2 size={14} /> {inc}</li>
                      ))}
                    </ul>
                    <Link to={pkg.isDemoFallback && !prototypeEnabled ? "/packages" : `/enquiry?packageId=${pkg._id}`} className="primary-btn full-width">
                      {pkg.isDemoFallback && !prototypeEnabled ? "View Sample Package" : `Enquire for ${pkg.tier}`}
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="section-pad">
            <div className="container">
              <div className="section-head">
                <div>
                  <div className="eyebrow">PARTNER SPACES</div>
                  <h2>Featured Wedding &amp; Event Venues</h2>
                </div>
                <Link to="/venues" className="text-btn">
                  View all venues <ArrowRight size={15} />
                </Link>
              </div>
              <div className="customer-card-grid two">
                {(data?.venues || []).slice(0, 2).map((venue) => (
                  <article className="venue-showcase-card" key={venue._id}>
                    <div className="venue-media">
                      <img
                        src={getMediaUrl(venue.images?.[0], getVenueFallbackSvg(venue.name))}
                        alt={venue.name}
                        loading="lazy"
                      />
                      {!venue.images?.[0] && venue.name.trim().toLowerCase() === 'the lakeview banquets' && <span className="illustration-label">Illustrative venue image</span>}
                      <span className="venue-cap-pill">
                        <Users size={13} /> Up to {venue.capacity} guests
                      </span>
                    </div>
                    <div className="card-body">
                      <div className="venue-loc">
                        <MapPin size={14} /> {venue.city} · {venue.spaces?.length || 1} bookable hall(s)
                      </div>
                      <h3>{venue.name}</h3>
                      <p>{venue.description}</p>
                      <div className="facility-tags">
                        {(venue.facilities || []).slice(0, 4).map((f) => (
                          <span key={f}>{f}</span>
                        ))}
                      </div>
                      <div className="card-actions-row">
                        <Link to={`/venues/${venue._id}`} className="primary-btn compact-btn">
                          <CalendarCheck size={15} /> Check Live Slots
                        </Link>
                        <Link to={`/enquiry?venueId=${venue._id}`} className="secondary-btn compact-btn">
                          Send Enquiry
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {(data?.feedback || []).length > 0 && (
            <section className="section-pad cream-band">
              <div className="container">
                <div className="section-head">
                  <div>
                    <div className="eyebrow">CLIENT STORIES</div>
                    <h2>Feedback (demo or unverified)</h2>
                  </div>
                  <Link to="/feedback" className="text-btn">
                    Share or view feedback <ArrowRight size={15} />
                  </Link>
                </div>
                <div className="customer-card-grid three">
                  {data.feedback.slice(0, 3).map((fb) => (
                    <article className="testimonial-card" key={fb._id}>
                      <div className="stars-row">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={15} fill={i < fb.rating ? '#d8b66a' : 'none'} color="#d8b66a" />
                        ))}
                      </div>
                      <p>“{fb.comment}”</p>
                      <div className="testimonial-author">
                        <b>{fb.customerName}</b>
                        <small>{fb.eventId?.eventType || 'Celebration'} · {fb.eventId?.venueId?.name || ''}</small>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      <section className="section-pad">
        <div className="container">
          <div className="cta-banner">
            <div>
              <div className="eyebrow">SPEAK WITH OUR EVENT CONCIERGE</div>
              <h2>Planning a wedding, reception, or corporate gala?</h2>
              <p>Submit an enquiry for a customised quotation or contact our team directly when contact details are available.</p>
            </div>
            <div className="cta-banner-actions">
              <Link to="/enquiry" className="primary-btn">Request an Enquiry</Link>
              {contactPhone && <a href={telephoneUrl} className="secondary-btn"><Phone size={16} /> Call +{contactPhone}</a>}
              {contactPhone && <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="primary-btn"
              >
                <MessageCircle size={16} /> Chat on WhatsApp
              </a>}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
