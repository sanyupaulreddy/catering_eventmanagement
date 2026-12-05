import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Building2,
  CalendarDays,
  ChefHat,
  ClipboardList,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Users,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/enquiries', label: 'Enquiries', icon: ClipboardList },
  { to: '/admin/quotations', label: 'Quotations', icon: FileText },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarDays },
  { to: '/admin/events', label: 'Event operations', icon: ChefHat },
  { to: '/admin/menu', label: 'Menu catalogue', icon: Utensils },
  { to: '/admin/packages', label: 'Packages', icon: Package },
  { to: '/admin/venues', label: 'Venues & slots', icon: Building2 },
  { to: '/admin/payments', label: 'Payments', icon: Wallet },
  { to: '/admin/people', label: 'Customers & staff', icon: Users },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const [mobileNav, setMobileNav] = useState(false);
  const location = useLocation();

  const currentNav =
    ADMIN_NAV.find((n) => (n.end ? location.pathname === n.to : location.pathname.startsWith(n.to))) ||
    ADMIN_NAV[0];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <ChefHat size={23} />
          </div>
          <div>
            <b>
              WOWFOOD
            </b>
            <small>CATERERS &amp; EVENT MANAGEMENT</small>
          </div>
          <button type="button" className="close-nav icon-btn" onClick={() => setMobileNav(false)}>
            <X />
          </button>
        </div>

        <div className="workspace-label">OPERATIONS</div>
        <nav>
          {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileNav(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <Link to="/" className="help-card help-link" onClick={() => setMobileNav(false)}>
            <b>Public Customer Site</b>
            <p>View live menu, packages, and theatre-style venue availability.</p>
            <span>
              Open website <ExternalLink size={12} />
            </span>
          </Link>

          <div className="profile">
            <div className="avatar">{admin?.name?.[0] || 'A'}</div>
            <div>
              <b>{admin?.name || 'Administrator'}</b>
              <small>{admin?.role || 'SuperAdmin'}</small>
            </div>
            <button type="button" className="icon-btn" title="Sign out" onClick={logout}>
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
      {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)} />}

      <main className="main-area">
        <header className="topbar">
          <div className="top-left">
            <button type="button" className="icon-btn mobile-menu" onClick={() => setMobileNav(true)}>
              <Menu />
            </button>
            <div className="breadcrumb">
              WOWFOOD Operations <span>/</span> <b>{currentNav.label}</b>
            </div>
          </div>
          <div className="top-actions">
            <span className="demo-tag">MONGODB LIVE</span>
            <Link to="/" className="small-btn hide-sm">
              Customer Site <ExternalLink size={13} />
            </Link>
            <div className="top-avatar">{admin?.name?.[0] || 'A'}</div>
          </div>
        </header>

        <div className="content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
