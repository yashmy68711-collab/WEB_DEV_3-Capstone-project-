import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import auth from './routes/auth.js';
import { destinations, packages, reviews } from './routes/catalog.js';
import trips from './routes/trips.js';
import bookings from './routes/bookings.js';
import admin from './routes/admin.js';

const app = express();
app.use(cors(), express.json());
app.use('/api/auth', auth);
app.use('/api/destinations', destinations);
app.use('/api/packages', packages);
app.use('/api/reviews', reviews);
app.use('/api/trips', trips);
app.use('/api/bookings', bookings);
app.use('/api/admin', admin);
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
// centralized error handling
app.use((e, req, res, next) => {
  let status = e.status || 500, message = e.message || 'Server error';
  if (e.name === 'ValidationError') { status = 400; message = Object.values(e.errors).map(x => x.message).join(', '); }
  else if (e.name === 'CastError') { status = 400; message = 'Invalid id or value'; }
  else if (e.code === 11000) { status = 409; message = 'Already exists'; }
  if (status === 500) console.error(e);
  res.status(status).json({ message });
});
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('API running')))
  .catch(e => { console.error('DB connection failed', e.message); process.exit(1); });
