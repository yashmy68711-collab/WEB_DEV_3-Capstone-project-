import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context.jsx';
import { useFetch, useForm, Loader, Empty, fmt } from '../components.jsx';

export function Trips() {
  const [sp] = useSearchParams(), { toast } = useAuth(), [trips, load] = useFetch('/trips');
  const [f, b, setF] = useForm({ title: '', destination: sp.get('dest') || '', startDate: '', endDate: '', travellers: 1 });
  const create = async e => {
    e.preventDefault();
    if (!f.title || !f.destination || !f.startDate || !f.endDate) return toast('Fill in title, destination and both dates', true);
    try { await api('/trips', { method: 'POST', body: f }); toast('Trip created'); setF({ ...f, title: '' }); load(); } catch (er) { toast(er.message, true); }
  };
  const del = async t => { if (!confirm(`Delete "${t.title}" and its itinerary?`)) return; try { await api('/trips/' + t._id, { method: 'DELETE' }); toast('Trip deleted'); load(); } catch (er) { toast(er.message, true); } };
  return <div className="wrap"><h1>Trip planner</h1><div className="split"><div>
    {!trips ? <Loader /> : trips.length ? trips.map(t => <div className="panel" key={t._id}><h3>{t.title}</h3>
      <p className="muted">{t.destination}, {fmt(t.startDate)} to {fmt(t.endDate)}, {t.travellers} traveller(s)</p>
      <div className="actions"><Link className="btn" to={'/trips/' + t._id}>Open itinerary</Link><button className="btn ghost" onClick={() => del(t)}>Delete</button></div></div>)
      : <Empty text="No trips yet. Create your first one." />}</div>
    <form className="form" onSubmit={create}><h3>New trip</h3><label>Trip title<input {...b('title')} /></label><label>Destination<input {...b('destination')} /></label>
      <div className="row"><label>Start<input type="date" {...b('startDate')} /></label><label>End<input type="date" {...b('endDate')} /></label></div>
      <label>Travellers<input type="number" min="1" {...b('travellers')} /></label><p><button className="btn">Create trip</button></p></form></div></div>;
}

export function Itinerary() {
  const { id } = useParams(), { toast } = useAuth(), [data, load] = useFetch('/trips/' + id), [editing, setEditing] = useState(null);
  const [f, b, setF] = useForm({ dayNumber: 1, title: '', location: '', time: '', notes: '' });
  if (!data) return <div className="wrap"><Loader /></div>;
  const { trip, items } = data, days = Math.max(1, Math.round((new Date(trip.endDate) - new Date(trip.startDate)) / 864e5) + 1);
  const reset = () => { setEditing(null); setF({ dayNumber: 1, title: '', location: '', time: '', notes: '' }); };
  const run = async fn => { try { await fn(); load(); } catch (e) { toast(e.message, true); } };
  const save = e => { e.preventDefault(); if (!f.title.trim()) return toast('Give the activity a title', true);
    run(async () => { await api(`/trips/${id}/items${editing ? '/' + editing : ''}`, { method: editing ? 'PUT' : 'POST', body: { ...f, dayNumber: +f.dayNumber } }); toast(editing ? 'Activity updated' : 'Activity added'); reset(); }); };
  const edit = it => { setEditing(it._id); setF({ dayNumber: it.dayNumber, title: it.title, location: it.location || '', time: it.time || '', notes: it.notes || '' }); };
  const del = it => { if (confirm(`Remove "${it.title}"?`)) run(async () => { await api(`/trips/${id}/items/${it._id}`, { method: 'DELETE' }); toast('Activity removed'); }); };
  const move = (it, dir) => { const list = [...items], i = list.findIndex(x => x._id === it._id), j = i + dir;
    if (!list[j] || list[j].dayNumber !== it.dayNumber) return; [list[i], list[j]] = [list[j], list[i]];
    run(() => api(`/trips/${id}/reorder`, { method: 'PUT', body: { ids: list.map(x => x._id) } })); };
  return <div className="wrap"><Link to="/trips">Back to trips</Link><h1>{trip.title}</h1><p className="muted">{trip.destination}, {fmt(trip.startDate)} to {fmt(trip.endDate)}</p>
    <div className="split"><div>{Array.from({ length: days }, (_, i) => i + 1).map(d => { const day = items.filter(x => x.dayNumber === d);
      return <div className="panel" key={d}><h3>Day {d}</h3>{day.length ? day.map((it, k) => <div className="item" key={it._id}>
        <div><b>{it.time && it.time + ' '}{it.title}</b>{it.location && <div className="muted">{it.location}</div>}{it.notes && <div>{it.notes}</div>}</div>
        <div className="actions"><button className="btn ghost" aria-label="Move up" disabled={k === 0} onClick={() => move(it, -1)}>Up</button><button className="btn ghost" aria-label="Move down" disabled={k === day.length - 1} onClick={() => move(it, 1)}>Down</button>
          <button className="btn ghost" onClick={() => edit(it)}>Edit</button><button className="btn ghost" onClick={() => del(it)}>Delete</button></div></div>) : <p className="muted">Nothing planned for this day.</p>}</div>; })}</div>
    <form className="form" onSubmit={save}><h3>{editing ? 'Edit activity' : 'Add activity'}</h3>
      <label>Day<select {...b('dayNumber')}>{Array.from({ length: days }, (_, i) => <option key={i} value={i + 1}>Day {i + 1}</option>)}</select></label>
      <label>Activity<input {...b('title')} /></label><label>Place<input {...b('location')} /></label><label>Time<input type="time" {...b('time')} /></label><label>Notes<textarea rows="2" {...b('notes')} /></label>
      <p className="actions"><button className="btn">{editing ? 'Save activity' : 'Add activity'}</button>{editing && <button type="button" className="btn ghost" onClick={reset}>Cancel</button>}</p></form></div></div>;
}
