import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context.jsx';
import { useFetch, Loader, Empty, Pager, inr } from '../components.jsx';

const CATS = ['Beach', 'Mountain', 'City', 'Heritage', 'Wildlife', 'Adventure'];
export const DestCard = ({ d }) => <Link to={'/destinations/' + d._id} className="card"><img src={d.images?.[0]} alt={d.name} loading="lazy" />
  <div className="pad"><h3>{d.name}</h3><p className="muted">{d.category}. Best time: {d.bestSeason}</p></div></Link>;
const PkgCard = ({ p }) => <Link to={'/packages/' + p._id} className="card"><img src={p.images?.[0]} alt={p.title} loading="lazy" />
  <div className="pad"><h3>{p.title}</h3><p className="muted">{p.destinationId?.name}, {p.durationDays} days</p><b>{inr(p.price)}</b> per person</div></Link>;

export function Home() {
  const nav = useNavigate(), [q, setQ] = useState(''), [d] = useFetch('/destinations?limit=6');
  return <>
    <section className="hero"><h1>Plan the trip. Book the trip.</h1><p>Browse destinations, build a day-by-day itinerary and book a package from local hosts, all in one place.</p>
      <form onSubmit={e => { e.preventDefault(); nav('/destinations?q=' + encodeURIComponent(q)); }}>
        <input aria-label="Search destinations" placeholder="Try Goa or Manali" value={q} onChange={e => setQ(e.target.value)} /><button className="btn">Search</button></form></section>
    <div className="wrap"><h2>Browse by category</h2>
      <div className="chips">{CATS.map(c => <Link key={c} to={'/destinations?category=' + c}>{c}</Link>)}</div>
      <h2>Popular destinations</h2>{!d ? <Loader /> : d.items.length ? <div className="grid">{d.items.map(x => <DestCard key={x._id} d={x} />)}</div> : <Empty text="No destinations yet." />}</div></>;
}

export function Destinations() {
  const [sp, setSp] = useSearchParams(), q = sp.get('q') || '', category = sp.get('category') || '', page = +sp.get('page') || 1;
  const [d, , err] = useFetch(`/destinations?q=${encodeURIComponent(q)}&category=${category}&page=${page}`);
  const upd = o => setSp({ q, category, page: 1, ...o });
  return <div className="wrap"><h1>Destinations</h1>
    <form className="filters" onSubmit={e => { e.preventDefault(); upd({ q: e.target.q.value }); }}>
      <input name="q" defaultValue={q} placeholder="Search by name" aria-label="Search" />
      <select value={category} onChange={e => upd({ category: e.target.value })} aria-label="Category"><option value="">All categories</option>{CATS.map(c => <option key={c}>{c}</option>)}</select>
      <button className="btn">Search</button></form>
    {err && <p className="muted">{err}</p>}{!d ? <Loader /> : d.items.length ? <div className="grid">{d.items.map(x => <DestCard key={x._id} d={x} />)}</div> : <Empty text="No destinations match your search." to="/destinations" cta="Clear filters" />}
    {d && <Pager page={page} pages={d.pages} set={p => setSp({ q, category, page: p })} />}</div>;
}

export function DestinationDetail() {
  const { id } = useParams(), { user, setUser, toast } = useAuth(), [d] = useFetch('/destinations/' + id), [pk] = useFetch('/packages?destinationId=' + id);
  if (!d) return <div className="wrap"><Loader /></div>;
  const saved = user?.savedDestinations?.some(s => (s._id || s) === id);
  const save = async () => { try { setUser(await api('/auth/save/' + id, { method: 'POST' })); toast(saved ? 'Removed from saved' : 'Saved'); } catch (e) { toast(e.message, true); } };
  return <div className="wrap"><div className="split"><div><h1>{d.name}</h1><p>{d.description}</p><p className="muted">{d.category}. Best time to visit: {d.bestSeason}</p>
    <div className="actions">{user && <button className="btn ghost" style={{ color: 'var(--ink)' }} onClick={save}>{saved ? 'Remove from saved' : 'Save destination'}</button>}
      {user?.role === 'traveller' && <Link className="btn" to={'/trips?dest=' + encodeURIComponent(d.name)}>Plan a trip here</Link>}</div></div>
    <img src={d.images?.[0]} alt={d.name} style={{ borderRadius: 10 }} /></div>
    <h2 style={{ marginTop: 32 }}>Packages in {d.name}</h2>{!pk ? <Loader /> : pk.length ? <div className="grid">{pk.map(p => <PkgCard key={p._id} p={p} />)}</div> : <Empty text="No packages here yet." />}</div>;
}

export function Packages() {
  const [q, setQ] = useState(''), [max, setMax] = useState(''), [d] = useFetch(`/packages?q=${encodeURIComponent(q)}&maxPrice=${max}`);
  return <div className="wrap"><h1>Tour packages</h1><div className="filters"><input placeholder="Search packages" aria-label="Search packages" value={q} onChange={e => setQ(e.target.value)} />
    <input type="number" min="0" placeholder="Max price per person" aria-label="Max price" value={max} onChange={e => setMax(e.target.value)} /></div>
    {!d ? <Loader /> : d.length ? <div className="grid">{d.map(p => <PkgCard key={p._id} p={p} />)}</div> : <Empty text="No packages match those filters." />}</div>;
}

export function PackageDetail() {
  const { id } = useParams(), { user } = useAuth(), [p] = useFetch('/packages/' + id), [rv] = useFetch('/reviews/package/' + id);
  if (!p) return <div className="wrap"><Loader /></div>;
  const avg = rv?.length ? (rv.reduce((s, r) => s + r.rating, 0) / rv.length).toFixed(1) : null;
  return <div className="wrap"><div className="split"><div><h1>{p.title}</h1>
    <p className="muted">{p.destinationId?.name}, {p.durationDays} days, hosted by {p.providerId?.name}{avg && `, rated ${avg}/5`}</p><p>{p.description}</p>
    <h3>Inclusions</h3><ul>{p.inclusions.map(i => <li key={i}>{i}</li>)}</ul><p className="muted">Up to {p.capacity} travellers per departure.</p>
    <h2>{inr(p.price)} <small className="muted">per person</small></h2>
    {!user ? <Link className="btn" to="/login" state={{ from: '/packages/' + id }}>Log in to book</Link> : user.role === 'traveller' ? <Link className="btn" to={'/checkout/' + id}>Book this package</Link> : <p className="muted">Only travellers can book.</p>}</div>
    <img src={p.images?.[0]} alt={p.title} style={{ borderRadius: 10 }} /></div>
    <h2 style={{ marginTop: 32 }}>Reviews</h2>{!rv ? <Loader /> : rv.length ? rv.map(r => <div className="panel" key={r._id}><b>{r.userId?.name}</b> gave {r.rating}/5<p>{r.comment}</p></div>) : <Empty text="No reviews yet. Travellers can review after a completed trip." />}</div>;
}
