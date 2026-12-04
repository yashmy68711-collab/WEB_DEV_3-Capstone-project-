import { Router } from 'express';
import { Destination, Package, Review, Booking } from '../models/index.js';
import { auth, role, err, pick } from '../middleware/auth.js';

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ---------- Destinations ----------
export const destinations = Router();
destinations.get('/', async (req, res) => {
  const { q, category, page = 1 } = req.query, limit = Math.min(+req.query.limit || 9, 100), f = {};
  if (q) f.name = new RegExp(esc(q), 'i');
  if (category) f.category = category;
  const [items, total] = await Promise.all([
    Destination.find(f).sort('name').skip((Math.max(+page, 1) - 1) * limit).limit(limit), Destination.countDocuments(f)]);
  res.json({ items, pages: Math.ceil(total / limit) });
});
destinations.get('/:id', async (req, res) => {
  const d = await Destination.findById(req.params.id); if (!d) throw err(404, 'Destination not found'); res.json(d);
});
destinations.post('/', auth, role('admin'), async (req, res) => res.status(201).json(await Destination.create(req.body)));
destinations.put('/:id', auth, role('admin'), async (req, res) => {
  const d = await Destination.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!d) throw err(404, 'Destination not found'); res.json(d);
});
destinations.delete('/:id', auth, role('admin'), async (req, res) => {
  if (await Package.exists({ destinationId: req.params.id })) throw err(409, 'Remove this destination\'s packages first');
  await Destination.findByIdAndDelete(req.params.id); res.json({ ok: true });
});

// ---------- Packages ----------
export const packages = Router();
const FIELDS = ['destinationId', 'title', 'description', 'inclusions', 'images', 'price', 'capacity', 'durationDays', 'status'];
packages.get('/', async (req, res) => {
  const { q, destinationId, maxPrice } = req.query, f = { status: 'active' };
  if (q) f.title = new RegExp(esc(q), 'i');
  if (destinationId) f.destinationId = destinationId;
  if (maxPrice) f.price = { $lte: +maxPrice };
  res.json(await Package.find(f).populate('destinationId', 'name').sort('-createdAt'));
});
packages.get('/mine', auth, role('provider', 'admin'), async (req, res) =>
  res.json(await Package.find(req.user.role === 'admin' ? {} : { providerId: req.user._id }).populate('destinationId', 'name').sort('-createdAt')));
packages.get('/:id', async (req, res) => {
  const p = await Package.findById(req.params.id).populate('destinationId', 'name').populate('providerId', 'name');
  if (!p) throw err(404, 'Package not found'); res.json(p);
});
packages.post('/', auth, role('provider', 'admin'), async (req, res) =>
  res.status(201).json(await Package.create({ ...pick(req.body, FIELDS), providerId: req.user._id })));
const owned = async req => {
  const p = await Package.findById(req.params.id); if (!p) throw err(404, 'Package not found');
  if (req.user.role !== 'admin' && !p.providerId.equals(req.user._id)) throw err(403, 'This package belongs to another provider');
  return p;
};
packages.put('/:id', auth, role('provider', 'admin'), async (req, res) => {
  const p = await owned(req); Object.assign(p, pick(req.body, FIELDS)); res.json(await p.save());
});
packages.delete('/:id', auth, role('provider', 'admin'), async (req, res) => {
  const p = await owned(req);
  if (await Booking.exists({ packageId: p._id, status: { $in: ['pending', 'confirmed'] } })) throw err(409, 'Active bookings exist. Mark the package inactive instead.');
  await p.deleteOne(); res.json({ ok: true });
});

// ---------- Reviews ----------
export const reviews = Router();
reviews.get('/package/:id', async (req, res) =>
  res.json(await Review.find({ packageId: req.params.id }).populate('userId', 'name').sort('-createdAt')));
reviews.post('/', auth, role('traveller'), async (req, res) => {
  const { packageId, rating, comment } = req.body;
  if (!await Booking.exists({ userId: req.user._id, packageId, status: 'completed' })) throw err(403, 'You can review only completed trips');
  res.status(201).json(await Review.create({ userId: req.user._id, packageId, rating, comment }));
});
