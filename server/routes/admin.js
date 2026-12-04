import { Router } from 'express';
import { User, Destination, Package, Booking } from '../models/index.js';
import { auth, role, err } from '../middleware/auth.js';

const r = Router();
r.use(auth, role('admin'));
r.get('/stats', async (req, res) => {
  const [users, destinations, packages, bookings, revenue] = await Promise.all([User.countDocuments(), Destination.countDocuments(), Package.countDocuments(), Booking.countDocuments(),
    Booking.aggregate([{ $match: { status: { $in: ['confirmed', 'completed'] } } }, { $group: { _id: null, t: { $sum: '$total' } } }])]);
  res.json({ users, destinations, packages, bookings, revenue: revenue[0]?.t || 0 });
});
r.get('/users', async (req, res) => res.json(await User.find().sort('-createdAt')));
r.patch('/users/:id', async (req, res) => {
  if (req.user._id.equals(req.params.id)) throw err(400, 'You cannot deactivate your own account');
  const u = await User.findByIdAndUpdate(req.params.id, { active: !!req.body.active }, { new: true }); if (!u) throw err(404, 'User not found'); res.json(u);
});
export default r;
