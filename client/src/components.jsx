import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api } from './api.js';
import { useAuth } from './context.jsx';

export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
export const fmt = (d) => new Date(d).toLocaleDateString('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
});

export const Loader = () => (
  <div className="loading-state" role="status" aria-live="polite">
    <span className="loading-dot" />
    <span>Loading</span>
  </div>
);

export const Empty = ({ text, to, cta }) => (
  <div className="empty-state">
    <span className="empty-mark" aria-hidden="true">—</span>
    <p>{text}</p>
    {to && <Link className="button button-secondary" to={to}>{cta}</Link>}
  </div>
);

export const Badge = ({ s = 'pending' }) => (
  <span className={'status-badge status-' + String(s).replace(/[^a-z0-9_-]/gi, '').toLowerCase()}>
    {String(s).replaceAll('_', ' ')}
  </span>
);

export const Pager = ({ page, pages, set }) => pages > 1 && (
  <div className="pagination">
    <button className="button button-secondary" disabled={page <= 1} onClick={() => set(page - 1)}>Previous</button>
    <span>Page {page} of {pages}</span>
    <button className="button button-secondary" disabled={page >= pages} onClick={() => set(page + 1)}>Next</button>
  </div>
);

export function useForm(init) {
  const [f, setF] = useState(init);
  return [
    f,
    (k) => ({
      name: k,
      value: f[k] ?? '',
      onChange: (e) => setF((s) => ({ ...s, [k]: e.target.value }))
    }),
    setF
  ];
}

export function useFetch(path) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const load = () => api(path).then(setD).catch((e) => setErr(e.message));

  useEffect(() => {
    let active = true;
    setD(null);
    setErr('');
    api(path)
      .then((data) => { if (active) setD(data); })
      .catch((e) => { if (active) setErr(e.message); });
    return () => { active = false; };
  }, [path]);

  return [d, load, err];
}

export function Protected({ roles, children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

export function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  const leave = () => {
    logout();
    closeMenu();
    nav('/');
  };

  return (
    <header className="site-header">
      <div className="nav-shell">
        <Link to="/" className="brand" aria-label="Wayfare home" onClick={closeMenu}>
          <span className="brand-symbol">w</span>
          <span className="brand-lockup">
            <strong>wayfare</strong>
            <small>TRAVEL, CONSIDERED</small>
          </span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>

        <nav className={'site-nav' + (menuOpen ? ' is-open' : '')} aria-label="Main navigation">
          <div className="nav-links">
            <NavLink to="/destinations" onClick={closeMenu}>Destinations</NavLink>
            <NavLink to="/packages" onClick={closeMenu}>Experiences</NavLink>
            {user?.role === 'traveller' && <>
              <NavLink to="/trips" onClick={closeMenu}>My trips</NavLink>
              <NavLink to="/bookings" onClick={closeMenu}>Bookings</NavLink>
            </>}
          </div>

          <div className="nav-account">
            {user ? <>
              <NavLink to="/dashboard" onClick={closeMenu}>Dashboard</NavLink>
              <NavLink to="/profile" onClick={closeMenu}>Profile</NavLink>
              <button type="button" className="nav-signout" onClick={leave}>Sign out</button>
            </> : <>
              <NavLink to="/login" onClick={closeMenu}>Log in</NavLink>
              <Link to="/register" className="nav-join" onClick={closeMenu}>Create an account <span>↗</span></Link>
            </>}
          </div>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main section-shell">
        <div className="footer-brand-block">
          <Link to="/" className="brand footer-brand" aria-label="Wayfare home">
            <span className="brand-symbol">w</span>
            <span className="brand-lockup">
              <strong>wayfare</strong>
              <small>TRAVEL, CONSIDERED</small>
            </span>
          </Link>
          <p>A thoughtful place to begin your next journey.</p>
        </div>
        <div className="footer-links">
          <span>EXPLORE</span>
          <Link to="/destinations">Destinations</Link>
          <Link to="/packages">Experiences</Link>
        </div>
        <div className="footer-links">
          <span>YOUR WAYFARE</span>
          <Link to="/trips">Trip planner</Link>
          <Link to="/bookings">Bookings</Link>
          <Link to="/profile">Account</Link>
        </div>
        <div className="footer-note">
          <span>GO WITH CURIOSITY.</span>
          <p>Take the scenic route when you can.</p>
        </div>
      </div>
      <div className="footer-bottom section-shell">
        <span>© {new Date().getFullYear()} Wayfare</span>
        <span>Made for the journey.</span>
      </div>
    </footer>
  );
}
