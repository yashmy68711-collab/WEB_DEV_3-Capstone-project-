import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = m => ({ type: Schema.Types.ObjectId, ref: m, required: true });

const userS = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['admin', 'traveller', 'provider'], default: 'traveller' },
  active: { type: Boolean, default: true },
  preferences: { type: String, default: '' },
  savedTravellers: [{ name: String, age: Number }],
  savedDestinations: [{ type: Schema.Types.ObjectId, ref: 'Destination' }],
}, { timestamps: true });
userS.set('toJSON', { transform: (d, r) => { delete r.passwordHash; return r; } });
export const User = model('User', userS);

export const Destination = model('Destination', new Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: { type: String, required: true },
  images: [String],
  category: { type: String, required: true, enum: ['Beach', 'Mountain', 'City', 'Heritage', 'Wildlife', 'Adventure'] },
  bestSeason: { type: String, required: true },
  country: String,
}));

export const Package = model('Package', new Schema({
  providerId: ref('User'), destinationId: ref('Destination'),
  title: { type: String, required: true, trim: true },
  description: String, inclusions: [String], images: [String],
  price: { type: Number, required: true, min: 0 },
  capacity: { type: Number, required: true, min: 1 },
  durationDays: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true }));

export const Trip = model('Trip', new Schema({
  userId: ref('User'), title: { type: String, required: true, trim: true },
  destination: { type: String, required: true },
  startDate: { type: Date, required: true }, endDate: { type: Date, required: true },
  travellers: { type: Number, min: 1, default: 1 },
}, { timestamps: true }));

export const ItineraryItem = model('ItineraryItem', new Schema({
  tripId: ref('Trip'), dayNumber: { type: Number, required: true, min: 1 },
  title: { type: String, required: true }, location: String, notes: String, time: String,
  order: { type: Number, default: 0 },
}));

export const Booking = model('Booking', new Schema({
  userId: ref('User'), packageId: ref('Package'),
  startDate: { type: Date, required: true }, endDate: { type: Date, required: true },
  travellers: { type: Number, required: true, min: 1 }, total: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'rejected', 'cancelled', 'completed'], default: 'pending' },
  paymentStatus: { type: String, enum: ['unpaid', 'paid_test', 'refunded_test'], default: 'unpaid' },
  bookingRef: { type: String, unique: true },
}, { timestamps: true }));

const reviewS = new Schema({
  userId: ref('User'), packageId: ref('Package'),
  rating: { type: Number, required: true, min: 1, max: 5 }, comment: { type: String, maxlength: 1000 },
}, { timestamps: true });
reviewS.index({ userId: 1, packageId: 1 }, { unique: true });
export const Review = model('Review', reviewS);
