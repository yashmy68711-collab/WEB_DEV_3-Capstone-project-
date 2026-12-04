import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api } from './api.js';
import { useAuth } from './context.jsx';

export const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
export const fmt = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const Loader = () => <p className="muted">Loading…</p>;
export const Empty = ({ text, to, cta }) => <div className="empty"><p>{text}</p>{to && <Link className="btn" to={to}>{cta}</Link>}</div>;
export const Badge = ({ s }) => <span className={'badge ' + s}>{s.replace('_', ' ')}</span>;
export const Pager = ({ page, pages, set }) => pages > 1 && <div className="pager">
  <button className="btn ghost" disabled={page <= 1} onClick={() => set(page - 1)}>Previous</button><span>Page {page} of {pages}</span>
  <button className="btn ghost" disabled={page >= pages} onClick={() => set(page + 1)}>Next</button></div>;

export function useForm(init) {
  const [f, setF] = useState(init);
  return [f, k => ({ name: k, value: f[k] ?? '', onChange: e => setF(s => ({ ...s, [k]: e.target.value })) }), setF];
}
export function useFetch(path) {
  const [d, setD] = useState(null), [err, setErr] = useState('');
  const load = () => api(path).then(setD).catch(e => setErr(e.message));
  useEffect(() => { setD(null); setErr(''); load(); }, [path]);
  return [d, load, err];
}
export function Protected({ roles, children }) {
  const { user, loading } = useAuth(), loc = useLocation();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}
export function Navbar() {
  const { user, logout } = useAuth(), nav = useNavigate();
  return <header className="nav"><Link to="/" className="brand">Wayfare</Link>
    <nav>
      <NavLink to="/destinations">Destinations</NavLink><NavLink to="/packages">Packages</NavLink>
      {user?.role === 'traveller' && <><NavLink to="/trips">My trips</NavLink><NavLink to="/bookings">My bookings</NavLink></>}
      {user && <><NavLink to="/dashboard">Dashboard</NavLink><NavLink to="/profile">Profile</NavLink>
        <button className="btn ghost" onClick={() => { logout(); nav('/'); }}>Log out</button></>}
      {!user && <><NavLink to="/login">Log in</NavLink><Link className="btn" to="/register">Register</Link></>}
    </nav></header>;
}
