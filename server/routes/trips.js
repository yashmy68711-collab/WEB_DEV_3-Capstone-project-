import { Router } from 'express';
import { Trip, ItineraryItem } from '../models/index.js';
import { auth, role, err, pick } from '../middleware/auth.js';

const r = Router();
r.use(auth, role('traveller'));
const own = async req => { const t = await Trip.findOne({ _id: req.params.id, userId: req.user._id }); if (!t) throw err(404, 'Trip not found'); return t; };
const dates = b => { if (b.startDate && b.endDate && new Date(b.endDate) < new Date(b.startDate)) throw err(400, 'End date must be on or after start date'); };
const TF = ['title', 'destination', 'startDate', 'endDate', 'travellers'];
const IF = ['dayNumber', 'title', 'location', 'notes', 'time'];

r.get('/', async (req, res) => res.json(await Trip.find({ userId: req.user._id }).sort('startDate')));
r.post('/', async (req, res) => { const b = pick(req.body, TF); dates(b); res.status(201).json(await Trip.create({ ...b, userId: req.user._id })); });
r.get('/:id', async (req, res) => {
  const trip = await own(req);
  res.json({ trip, items: await ItineraryItem.find({ tripId: trip._id }).sort('dayNumber order') });
});
r.put('/:id', async (req, res) => {
  const t = await own(req); const b = pick(req.body, TF); dates({ startDate: t.startDate, endDate: t.endDate, ...b });
  Object.assign(t, b); res.json(await t.save());
});
r.delete('/:id', async (req, res) => { const t = await own(req); await ItineraryItem.deleteMany({ tripId: t._id }); await t.deleteOne(); res.json({ ok: true }); });
r.post('/:id/items', async (req, res) => {
  const t = await own(req); const b = pick(req.body, IF);
  const order = await ItineraryItem.countDocuments({ tripId: t._id, dayNumber: b.dayNumber });
  res.status(201).json(await ItineraryItem.create({ ...b, tripId: t._id, order }));
});
r.put('/:id/reorder', async (req, res) => { // body: { ids: [itemId,...] } in new order
  const t = await own(req); if (!Array.isArray(req.body.ids)) throw err(400, 'ids array required');
  await ItineraryItem.bulkWrite(req.body.ids.map((id, order) => ({ updateOne: { filter: { _id: id, tripId: t._id }, update: { order } } })));
  res.json({ ok: true });
});
r.put('/:id/items/:itemId', async (req, res) => {
  const t = await own(req);
  const it = await ItineraryItem.findOneAndUpdate({ _id: req.params.itemId, tripId: t._id }, pick(req.body, IF), { new: true, runValidators: true });
  if (!it) throw err(404, 'Item not found'); res.json(it);
});
r.delete('/:id/items/:itemId', async (req, res) => {
  const t = await own(req); await ItineraryItem.deleteOne({ _id: req.params.itemId, tripId: t._id }); res.json({ ok: true });
});
export default r;
