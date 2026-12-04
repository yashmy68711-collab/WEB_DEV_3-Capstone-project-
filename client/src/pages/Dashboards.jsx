import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context.jsx';
import { useFetch, useForm, Loader, Empty, Badge, inr, fmt } from '../components.jsx';

export function Dashboard() {
  const { user } = useAuth();
  return <div className="wrap"><h1>Hello, {user.name}</h1>{user.role === 'admin' ? <Admin /> : user.role === 'provider' ? <Provider /> : <Traveller />}</div>;
}

function Traveller() {
  const [bk] = useFetch('/bookings/mine'), [trips] = useFetch('/trips');
  if (!bk || !trips) return <Loader />;
  const up = bk.filter(x => ['pending', 'confirmed'].includes(x.status));
  return <><div className="stats"><div><b>{trips.length}</b>Trips planned</div><div><b>{up.length}</b>Upcoming bookings</div><div><b>{bk.filter(x => x.status === 'completed').length}</b>Completed trips</div></div>
    <div className="split"><div><h2>Upcoming bookings</h2>{up.length ? up.map(x => <div className="item" key={x._id}><span>{x.packageId?.title}, {fmt(x.startDate)}</span><Link to={'/bookings/' + x._id}>{x.bookingRef}</Link></div>) : <Empty text="No upcoming bookings." to="/packages" cta="Find a package" />}</div>
      <div><h2>Your trips</h2>{trips.length ? trips.map(t => <div className="item" key={t._id}><span>{t.title}</span><Link to={'/trips/' + t._id}>Itinerary</Link></div>) : <Empty text="Start planning your first trip." to="/trips" cta="Plan a trip" />}</div></div></>;
}

const blank = { title: '', destinationId: '', price: '', capacity: '', durationDays: '', images: '', inclusions: '', description: '', status: 'active' };
function Provider() {
  const { toast } = useAuth(), [pk, loadP] = useFetch('/packages/mine'), [bk, loadB] = useFetch('/bookings/provider'), [ds] = useFetch('/destinations?limit=100');
  const [f, b, setF] = useForm(blank), [editing, setEditing] = useState(null);
  const run = async (fn, msg, after) => { try { await fn(); toast(msg); after?.(); } catch (e) { toast(e.message, true); } };
  const save = e => { e.preventDefault(); if (!f.title || !f.destinationId || !(+f.price >= 0) || !(+f.capacity >= 1) || !(+f.durationDays >= 1)) return toast('Fill in title, destination, price, capacity and duration', true);
    const body = { ...f, images: f.images ? [f.images] : [], inclusions: f.inclusions.split(',').map(s => s.trim()).filter(Boolean) };
    run(() => api('/packages' + (editing ? '/' + editing : ''), { method: editing ? 'PUT' : 'POST', body }), editing ? 'Package updated' : 'Package created', () => { setEditing(null); setF(blank); loadP(); }); };
  const edit = p => { setEditing(p._id); setF({ ...p, destinationId: p.destinationId?._id || p.destinationId, images: p.images?.[0] || '', inclusions: p.inclusions.join(', ') }); window.scrollTo(0, 0); };
  const del = p => confirm(`Delete "${p.title}"?`) && run(() => api('/packages/' + p._id, { method: 'DELETE' }), 'Package deleted', loadP);
  const setS = (x, status) => run(() => api(`/bookings/${x._id}/status`, { method: 'PATCH', body: { status } }), 'Booking ' + status, loadB);
  return <><div className="split"><div><h2>Your packages</h2>{!pk ? <Loader /> : pk.length ? pk.map(p => <div className="panel" key={p._id}><b>{p.title}</b> <Badge s={p.status} /><p className="muted">{p.destinationId?.name}, {inr(p.price)}, {p.durationDays} days, capacity {p.capacity}</p>
      <div className="actions"><button className="btn ghost" onClick={() => edit(p)}>Edit</button><button className="btn ghost" onClick={() => del(p)}>Delete</button></div></div>) : <Empty text="No packages yet. Add your first one." />}</div>
    <form className="form" onSubmit={save}><h3>{editing ? 'Edit package' : 'Add package'}</h3><label>Title<input {...b('title')} /></label>
      <label>Destination<select {...b('destinationId')}><option value="">Select</option>{ds?.items.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}</select></label>
      <div className="row"><label>Price (₹)<input type="number" min="0" {...b('price')} /></label><label>Capacity<input type="number" min="1" {...b('capacity')} /></label></div>
      <div className="row"><label>Days<input type="number" min="1" {...b('durationDays')} /></label><label>Status<select {...b('status')}><option>active</option><option>inactive</option></select></label></div>
      <label>Image URL<input {...b('images')} /></label><label>Inclusions (comma separated)<input {...b('inclusions')} /></label><label>Description<textarea rows="3" {...b('description')} /></label>
      <p className="actions"><button className="btn">{editing ? 'Save package' : 'Create package'}</button>{editing && <button type="button" className="btn ghost" onClick={() => { setEditing(null); setF(blank); }}>Cancel</button>}</p></form></div>
    <h2>Booking requests</h2>{!bk ? <Loader /> : bk.length ? <div className="tablewrap"><table><thead><tr><th>Ref</th><th>Traveller</th><th>Package</th><th>Dates</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>
      {bk.map(x => <tr key={x._id}><td>{x.bookingRef}</td><td>{x.userId?.name}</td><td>{x.packageId?.title}</td><td>{fmt(x.startDate)}</td><td>{inr(x.total)}</td><td><Badge s={x.status} /></td>
        <td className="actions">{x.status === 'pending' && <><button className="btn" onClick={() => setS(x, 'confirmed')}>Confirm</button><button className="btn ghost" onClick={() => setS(x, 'rejected')}>Reject</button></>}{x.status === 'confirmed' && <button className="btn" onClick={() => setS(x, 'completed')}>Mark completed</button>}</td></tr>)}</tbody></table></div> : <Empty text="No booking requests yet." />}</>;
}

const dblank = { name: '', category: 'Beach', bestSeason: '', country: '', images: '', description: '' };
function Admin() {
  const { toast, user } = useAuth(), [tab, setTab] = useState('stats'), [st] = useFetch('/admin/stats'), [ds, loadD] = useFetch('/destinations?limit=100'), [pk, loadP] = useFetch('/packages/mine'),
    [us, loadU] = useFetch('/admin/users'), [bk, loadB] = useFetch('/bookings'), [f, b, setF] = useForm(dblank), [editing, setEditing] = useState(null);
  const run = async (fn, msg, after) => { try { await fn(); toast(msg); after?.(); } catch (e) { toast(e.message, true); } };
  const save = e => { e.preventDefault(); if (!f.name || !f.bestSeason || !f.description) return toast('Name, best season and description are required', true);
    run(() => api('/destinations' + (editing ? '/' + editing : ''), { method: editing ? 'PUT' : 'POST', body: { ...f, images: f.images ? [f.images] : [] } }), editing ? 'Destination updated' : 'Destination added', () => { setEditing(null); setF(dblank); loadD(); }); };
  const T = ['stats', 'destinations', 'packages', 'users', 'bookings'];
  return <><div className="tabs">{T.map(t => <button key={t} className={'btn' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>)}</div>
    {tab === 'stats' && (st ? <div className="stats"><div><b>{st.users}</b>Users</div><div><b>{st.destinations}</b>Destinations</div><div><b>{st.packages}</b>Packages</div><div><b>{st.bookings}</b>Bookings</div><div><b>{inr(st.revenue)}</b>Confirmed revenue (test)</div></div> : <Loader />)}
    {tab === 'destinations' && <div className="split"><div>{ds?.items.map(d => <div className="item" key={d._id}><span>{d.name} <span className="muted">{d.category}</span></span><span className="actions">
      <button className="btn ghost" onClick={() => { setEditing(d._id); setF({ ...d, images: d.images?.[0] || '' }); }}>Edit</button>
      <button className="btn ghost" onClick={() => confirm(`Delete ${d.name}?`) && run(() => api('/destinations/' + d._id, { method: 'DELETE' }), 'Destination deleted', loadD)}>Delete</button></span></div>)}</div>
      <form className="form" onSubmit={save}><h3>{editing ? 'Edit destination' : 'Add destination'}</h3><label>Name<input {...b('name')} /></label>
        <label>Category<select {...b('category')}>{['Beach', 'Mountain', 'City', 'Heritage', 'Wildlife', 'Adventure'].map(c => <option key={c}>{c}</option>)}</select></label>
        <label>Best season<input {...b('bestSeason')} /></label><label>Country<input {...b('country')} /></label><label>Image URL<input {...b('images')} /></label><label>Description<textarea rows="3" {...b('description')} /></label>
        <p className="actions"><button className="btn">{editing ? 'Save destination' : 'Add destination'}</button>{editing && <button type="button" className="btn ghost" onClick={() => { setEditing(null); setF(dblank); }}>Cancel</button>}</p></form></div>}
    {tab === 'packages' && (pk ? pk.map(p => <div className="item" key={p._id}><span>{p.title} <Badge s={p.status} /></span><button className="btn ghost" onClick={() => confirm(`Delete ${p.title}?`) && run(() => api('/packages/' + p._id, { method: 'DELETE' }), 'Package deleted', loadP)}>Delete</button></div>) : <Loader />)}
    {tab === 'users' && (us ? us.map(u => <div className="item" key={u._id}><span>{u.name}, {u.email} <Badge s={u.role === 'admin' ? 'active' : u.role} /> {!u.active && <Badge s="inactive" />}</span>
      {u._id !== user._id && <button className="btn ghost" onClick={() => run(() => api('/admin/users/' + u._id, { method: 'PATCH', body: { active: !u.active } }), u.active ? 'User deactivated' : 'User activated', loadU)}>{u.active ? 'Deactivate' : 'Activate'}</button>}</div>) : <Loader />)}
    {tab === 'bookings' && (bk ? bk.length ? <div className="tablewrap"><table><thead><tr><th>Ref</th><th>Traveller</th><th>Package</th><th>Total</th><th>Status</th></tr></thead><tbody>{bk.map(x => <tr key={x._id}><td>{x.bookingRef}</td><td>{x.userId?.name}</td><td>{x.packageId?.title}</td><td>{inr(x.total)}</td>
      <td><select value={x.status} aria-label="Booking status" onChange={e => run(() => api(`/bookings/${x._id}/status`, { method: 'PATCH', body: { status: e.target.value } }), 'Status updated', loadB)}>{['pending', 'confirmed', 'rejected', 'completed', 'cancelled'].filter(s => s !== 'pending' || x.status === 'pending').map(s => <option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div> : <Empty text="No bookings yet." /> : <Loader />)}</>;
}
