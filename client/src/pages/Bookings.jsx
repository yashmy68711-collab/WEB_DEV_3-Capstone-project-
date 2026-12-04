import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context.jsx';
import { useFetch, useForm, Loader, Empty, Badge, inr, fmt } from '../components.jsx';

export function Checkout() {
  const { id } = useParams(), nav = useNavigate(), { toast } = useAuth(), [p] = useFetch('/packages/' + id);
  const [f, b] = useForm({ startDate: '', travellers: 1 }), [busy, setBusy] = useState(false);
  if (!p) return <div className="wrap"><Loader /></div>;
  const total = p.price * (+f.travellers || 0);
  const submit = async e => {
    e.preventDefault();
    if (!f.startDate || !(+f.travellers >= 1)) return toast('Choose a start date and number of travellers', true);
    setBusy(true);
    try { const bk = await api('/bookings', { method: 'POST', body: f }); await api(`/bookings/${bk._id}/pay`, { method: 'POST' }); toast('Booking requested. Test payment recorded.'); nav('/bookings/' + bk._id); }
    catch (er) { toast(er.message, true); } setBusy(false);
  };
  return <div className="wrap"><h1>Book: {p.title}</h1><form className="form" onSubmit={submit}>
    <p className="muted">{p.destinationId?.name}, {p.durationDays} days, {inr(p.price)} per person</p>
    <label>Start date<input type="date" {...b('startDate')} /></label><label>Travellers<input type="number" min="1" max={p.capacity} {...b('travellers')} /></label>
    <p><b>Total: {inr(total)}</b></p>
    <div className="panel"><b>Test payment</b><p className="muted">This is a simulated payment. No card details are collected or stored.</p></div>
    <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Request booking and pay (test)'}</button></form></div>;
}

export function MyBookings() {
  const { toast } = useAuth(), [bk, load] = useFetch('/bookings/mine');
  const cancel = async x => { if (!confirm(`Cancel booking ${x.bookingRef}?`)) return; try { await api(`/bookings/${x._id}/cancel`, { method: 'PATCH' }); toast('Booking cancelled'); load(); } catch (e) { toast(e.message, true); } };
  return <div className="wrap"><h1>My bookings</h1>{!bk ? <Loader /> : bk.length ? <div className="tablewrap"><table><thead><tr><th>Reference</th><th>Package</th><th>Dates</th><th>Total</th><th>Status</th><th>Payment</th><th></th></tr></thead><tbody>
    {bk.map(x => <tr key={x._id}><td>{x.bookingRef}</td><td>{x.packageId?.title}</td><td>{fmt(x.startDate)} to {fmt(x.endDate)}</td><td>{inr(x.total)}</td><td><Badge s={x.status} /></td><td><Badge s={x.paymentStatus} /></td>
      <td className="actions"><Link className="btn ghost" to={'/bookings/' + x._id}>Details</Link>{['pending', 'confirmed'].includes(x.status) && <button className="btn ghost" onClick={() => cancel(x)}>Cancel</button>}</td></tr>)}</tbody></table></div>
    : <Empty text="You have no bookings yet." to="/packages" cta="Browse packages" />}</div>;
}

export function BookingDetail() {
  const { id } = useParams(), { user, toast } = useAuth(), [x, load] = useFetch('/bookings/' + id), [f, b] = useForm({ rating: 5, comment: '' });
  if (!x) return <div className="wrap"><Loader /></div>;
  const review = async e => { e.preventDefault(); try { await api('/reviews', { method: 'POST', body: { packageId: x.packageId._id, ...f } }); toast('Review submitted'); } catch (er) { toast(er.message, true); } };
  return <div className="wrap"><h1>Booking {x.status === 'pending' ? 'requested' : x.status}</h1>
    <div className="pass"><div className="main"><h2>{x.packageId?.title}</h2><p>Traveller: {x.userId?.name}, {x.travellers} guest(s)</p><p>{fmt(x.startDate)} to {fmt(x.endDate)}</p>
      <p>Status <Badge s={x.status} /> Payment <Badge s={x.paymentStatus} /> <span className="muted">(test payment)</span></p></div>
      <div className="stub"><span>Booking reference</span><b>{x.bookingRef}</b><span>{inr(x.total)}</span></div></div>
    <p><Link to={user.role === 'traveller' ? '/bookings' : '/dashboard'}>Back</Link></p>
    {user.role === 'traveller' && x.status === 'completed' && <form className="form" onSubmit={review}><h3>Review this trip</h3>
      <label>Rating<select {...b('rating')}>{[5, 4, 3, 2, 1].map(n => <option key={n}>{n}</option>)}</select></label><label>Comment<textarea rows="3" {...b('comment')} /></label><button className="btn">Submit review</button></form>}</div>;
}
