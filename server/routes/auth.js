import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { auth, err, pick } from '../middleware/auth.js';

const r = Router();
const sign = u => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const me = id => User.findById(id).populate('savedDestinations', 'name images category');

r.post('/register', async (req, res) => {
  const { name, email, password, role = 'traveller' } = req.body;
  if (!name || !email || !/^\S+@\S+\.\S+$/.test(email)) throw err(400, 'Enter a valid name and email');
  if (!password || password.length < 6) throw err(400, 'Password must be at least 6 characters');
  if (!['traveller', 'provider'].includes(role)) throw err(400, 'Invalid role'); // admin cannot self-register
  const user = await User.create({ name, email, role, passwordHash: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: sign(user), user });
});
r.post('/login', async (req, res) => {
  const user = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!user || !(await bcrypt.compare(req.body.password || '', user.passwordHash))) throw err(401, 'Incorrect email or password');
  if (!user.active) throw err(403, 'This account has been deactivated');
  res.json({ token: sign(user), user });
});
r.get('/me', auth, async (req, res) => res.json(await me(req.user._id)));
r.put('/me', auth, async (req, res) => {
  Object.assign(req.user, pick(req.body, ['name', 'preferences', 'savedTravellers']));
  await req.user.save();
  res.json(await me(req.user._id));
});
r.post('/save/:id', auth, async (req, res) => { // toggle saved destination
  const has = req.user.savedDestinations.some(d => d.equals(req.params.id));
  req.user.savedDestinations = has ? req.user.savedDestinations.filter(d => !d.equals(req.params.id)) : [...req.user.savedDestinations, req.params.id];
  await req.user.save();
  res.json(await me(req.user._id));
});
export default r;
