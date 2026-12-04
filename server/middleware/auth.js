import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

export const auth = async (req, res, next) => {
  try {
    const { id } = jwt.verify((req.headers.authorization || '').slice(7), process.env.JWT_SECRET);
    const u = await User.findById(id);
    if (!u || !u.active) throw new Error();
    req.user = u; next();
  } catch { res.status(401).json({ message: 'Please log in to continue' }); }
};
export const role = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'You do not have permission for this action' });
export const err = (status, message) => Object.assign(new Error(message), { status });
export const pick = (o, ks) => Object.fromEntries(ks.filter(k => o[k] !== undefined).map(k => [k, o[k]]));
