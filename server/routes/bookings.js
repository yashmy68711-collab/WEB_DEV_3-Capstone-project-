import { Router } from 'express';
import { Booking, Package } from '../models/index.js';
import { auth, role, err } from '../middleware/auth.js';

const r = Router();
r.use(auth);
const code = () => 'TRV-' + Math.random().toString(36).slice(2, 8).toUpperCase();
const POP = [{ path: 'packageId', select: 'title images providerId price durationDays' }, { path: 'userId', select: 'name email' }];

// Create booking request: validates availability (capacity per start date)
r.post('/', role('traveller'), async (req, res) => {
  const { packageId, startDate } = req.body, n = +req.body.travellers;
  if (!packageId || !startDate || !(n >= 1)) throw err(400, 'Package, start date and travellers are required');
  const p = await Package.findById(packageId); if (!p || p.status !== 'active') throw err(404, 'Package not available');
  const start = new Date(startDate); if (isNaN(start) || start < new Date()) throw err(400, 'Choose a future start date');
  const booked = (await Booking.aggregate([{ $match: { packageId: p._id, startDate: start, status: { $in: ['pending', 'confirmed'] } } },
    { $group: { _id: null, n: { $sum: '$travellers' } } }]))[0]?.n || 0;
  if (booked + n > p.capacity) throw err(409, `Only ${Math.max(p.capacity - booked, 0)} spots left on that date`);
  const end = new Date(start.getTime() + (p.durationDays - 1) * 864e5);
  res.status(201).json(await Booking.create({ userId: req.user._id, packageId, startDate: start, endDate: end, travellers: n, total: p.price * n, bookingRef: code() }));
});
r.get('/mine', role('traveller'), async (req, res) => res.json(await Booking.find({ userId: req.user._id }).populate(POP[0]).sort('-createdAt')));
r.get('/provider', role('provider'), async (req, res) => {
  const ids = (await Package.find({ providerId: req.user._id }).select('_id')).map(p => p._id);
  res.json(await Booking.find({ packageId: { $in: ids } }).populate(POP).sort('-createdAt'));
});
r.get('/', role('admin'), async (req, res) => res.json(await Booking.find().populate(POP).sort('-createdAt')));

const load = async req => {
  const b = await Booking.findById(req.params.id).populate(POP); if (!b) throw err(404, 'Booking not found');
  const mine = b.userId._id.equals(req.user._id), prov = b.packageId.providerId.equals(req.user._id);
  if (!(mine || prov || req.user.role === 'admin')) throw err(403, 'Not your booking');
  return { b, mine, prov };
};
r.get('/:id', async (req, res) => res.json((await load(req)).b));

// Mock payment: no card data is received or stored
r.post('/:id/pay', role('traveller'), async (req, res) => {
  const { b, mine } = await load(req); if (!mine) throw err(403, 'Not your booking');
  if (b.status !== 'pending' || b.paymentStatus !== 'unpaid') throw err(409, 'Payment is not possible for this booking');
  b.paymentStatus = 'paid_test'; await b.save(); res.json(b);
});
r.patch('/:id/cancel', role('traveller'), async (req, res) => {
  const { b, mine } = await load(req); if (!mine) throw err(403, 'Not your booking');
  if (!['pending', 'confirmed'].includes(b.status) || b.startDate < new Date()) throw err(409, 'This booking can no longer be cancelled');
  b.status = 'cancelled'; if (b.paymentStatus === 'paid_test') b.paymentStatus = 'refunded_test';
  await b.save(); res.json(b);
});
r.patch('/:id/status', role('provider', 'admin'), async (req, res) => {
  const { b, prov } = await load(req); const s = req.body.status;
  if (req.user.role === 'provider' && !prov) throw err(403, 'Not your package');
  const allowed = req.user.role === 'admin' ? ['confirmed', 'rejected', 'completed', 'cancelled'] : ['confirmed', 'rejected', 'completed'];
  if (!allowed.includes(s)) throw err(400, 'Invalid status');
  b.status = s; if (['rejected', 'cancelled'].includes(s) && b.paymentStatus === 'paid_test') b.paymentStatus = 'refunded_test';
  await b.save(); res.json(b);
});
export default r;
