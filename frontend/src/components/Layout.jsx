import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Award,
  ClipboardList,
  Home,
  Menu,
  Monitor,
  Plus,
  UserCheck,
  Users,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/agents', label: 'Agents', icon: UserCheck },
  { to: '/skills', label: 'Skills', icon: Award },
  { to: '/counters', label: 'Counters', icon: Monitor },
  { to: '/service-requests', label: 'Service requests', icon: ClipboardList },
];

const ROUTE_TITLES = [
  { match: /^\/$/, title: 'Dashboard Overview' },
  { match: /^\/customers\/[^/]+\/service-notes/, title: 'Customer Service Note History' },
  { match: /^\/customers/, title: 'Customer Directory' },
  { match: /^\/agents\/[^/]+/, title: 'Agent Profile & Assignments' },
  { match: /^\/agents/, title: 'Service Agents' },
  { match: /^\/skills/, title: 'Agent Skills' },
  { match: /^\/counters/, title: 'Service Counters' },
  { match: /^\/service-requests\/new/, title: 'New Service Request' },
  { match: /^\/service-requests\/[^/]+/, title: 'Service Request Details' },
  { match: /^\/service-requests/, title: 'Service Requests' },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const currentTitle =
    ROUTE_TITLES.find((entry) => entry.match.test(location.pathname))?.title ||
    'Shenmo System';

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark" aria-hidden="true">
            S
          </div>
          <div className="brand-text">
            <span className="brand-title">Shenmo System</span>
            <span className="brand-subtitle">Customer Service Ops</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Primary">
          <div className="nav-section-label">Navigation</div>
          <ul className="nav-list">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className="nav-link"
                  onClick={closeSidebar}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <strong>MUGANWA Christian</strong>
          <span>Student ID: 26359</span>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h2 className="topbar-title">{currentTitle}</h2>
          </div>

          <div className="topbar-actions">
            <span className="api-pill" title="Connected Spring Boot API">
              <span className="api-dot" aria-hidden="true" />
              Spring Boot API
            </span>
            <Link to="/service-requests/new" className="btn btn-primary btn-sm">
              <Plus size={16} aria-hidden="true" />
              New Request
            </Link>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
