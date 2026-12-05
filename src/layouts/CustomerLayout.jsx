import React, { useEffect, useState } from 'react';
import IntroVideo from '../components/customer/IntroVideo';
import { prototypeEnabled } from '../services/prototypeStore';
import { contactPhone, telephoneUrl, whatsappUrl } from '../config/contact';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ChefHat, Menu, MessageCircle, Phone, ShieldCheck, X } from 'lucide-react';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/menu', label: 'Menu' },
  { to: '/packages', label: 'Packages' },
  { to: '/venues', label: 'Venues' },
  { to: '/about', label: 'About Us' },
  { to: '/enquiry', label: 'Book / Enquiry' },
  { to: '/booking-status', label: 'Booking Status' },
  { to: '/feedback', label: 'Feedback' },
];

// A new link opening starts a new experience; refresh and in-app navigation do not.
let introShownInDocument = false;
function shouldShowIntro() {
  if (introShownInDocument) return false;
  const navigation = window.performance?.getEntriesByType?.('navigation')?.[0];
  if (navigation?.type) return navigation.type === 'navigate';
  try { return sessionStorage.getItem('wowfood_intro_shown') !== '1'; } catch { return true; }
}

export default function CustomerLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const [manualIntro, setManualIntro] = useState(false);

  const [showIntro, setShowIntro] = useState(shouldShowIntro);

  useEffect(() => {
    if (showIntro) {
      introShownInDocument = true;
      try { sessionStorage.setItem('wowfood_intro_shown', '1'); } catch { /* Storage is optional. */ }
    }
  }, [showIntro]);

  useEffect(() => {
    const replay = () => { setManualIntro(true); setShowIntro(true); };
    window.addEventListener('wowfood-replay-intro', replay);
    return () => window.removeEventListener('wowfood-replay-intro', replay);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileOpen]);

  return (
    <div className="customer-shell">
      {showIntro && <IntroVideo manual={manualIntro} onClose={() => { setShowIntro(false); setManualIntro(false); }} />}
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="site-brand" onClick={() => setMobileOpen(false)}>
            <div className="brand-mark">
              <ChefHat size={22} />
            </div>
            <div>
              <b>
                WOWFOOD
              </b>
              <small>CATERERS &amp; EVENT MANAGEMENT</small>
            </div>
          </Link>

          <nav id="customer-navigation" aria-label="Customer navigation" className={`site-nav ${mobileOpen ? 'open' : ''}`}>
            <div className="mobile-nav-head">
              <b>Explore WOWFOOD</b>
              <button type="button" className="icon-btn" aria-label="Close navigation" onClick={() => setMobileOpen(false)}>
                <X size={20} />
              </button>
            </div>
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) => `site-nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                {l.label}
              </NavLink>
            ))}
            <Link to={prototypeEnabled ? "/prototype/admin" : "/admin/login"} className="site-nav-admin" onClick={() => setMobileOpen(false)}>
              <ShieldCheck size={15} /> Admin Portal
            </Link>
          </nav>

          <div className="header-cta-group">
            {contactPhone && <a href={telephoneUrl} className="secondary-btn compact-btn hide-sm"><Phone size={15} /> +{contactPhone}</a>}
            <Link to="/enquiry" className="primary-btn compact-btn">
              Request Quote
            </Link>
            <button
              type="button"
              className="icon-btn mobile-toggle"
              onClick={() => setMobileOpen((open) => !open)}
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileOpen}
              aria-controls="customer-navigation"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>
      {mobileOpen && <div className="scrim" onClick={() => setMobileOpen(false)} />}

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <div className="footer-brand">
              <ChefHat size={20} />
              <b>WOWFOOD</b>
            </div>
            <p>
              Thoughtfully crafted wedding banquets, corporate hospitality, and curated venue experiences across
              Hyderabad.
            </p>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/menu">Culinary Menu</Link></li>
              <li><Link to="/packages">Catering Packages</Link></li>
              <li><Link to="/venues">Wedding Venues</Link></li>
              <li><Link to="/booking-status">Check Booking Status</Link></li>
            </ul>
          </div>
          <div>
            <h4>Direct Concierge</h4>
            <p>Contact us about your event.</p>
            <div className="footer-actions">
              {contactPhone && <a href={telephoneUrl} className="small-btn"><Phone size={14} /> Call Concierge</a>}
              {contactPhone && <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="small-btn green-btn"
              >
                <MessageCircle size={14} /> WhatsApp
              </a>}
            </div>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} WOWFOOD - CATERERS &amp; EVENT MANAGEMENT</span>
          <div className="footer-bottom-links"><button type="button" className="replay-intro" onClick={() => { setManualIntro(true); setShowIntro(true); }}>Replay intro</button><Link to={prototypeEnabled ? "/prototype/admin" : "/admin/login"}>Administrator Login →</Link></div>
        </div>
      </footer>
    </div>
  );
}
