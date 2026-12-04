import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Destination, Package, Trip, ItineraryItem, Booking, Review } from './models/index.js';

await mongoose.connect(process.env.MONGO_URI);
await Promise.all([User, Destination, Package, Trip, ItineraryItem, Booking, Review].map(m => m.deleteMany()));
const hash = await bcrypt.hash('Password@123', 10);
const [, prov] = await User.create([
  { name: 'Admin', email: 'admin@travel.test', role: 'admin', passwordHash: hash },
  { name: 'Himalaya Tours', email: 'provider@travel.test', role: 'provider', passwordHash: hash },
  { name: 'Asha Traveller', email: 'traveller@travel.test', role: 'traveller', passwordHash: hash }]);
const img = id => [`https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`];
const D = await Destination.create([
  { name: 'Goa', category: 'Beach', bestSeason: 'Nov to Feb', country: 'India', images: img('photo-1512343879784-a960bf40e7f2'), description: 'Palm-lined beaches, Portuguese quarters and lively night markets.' },
  { name: 'Manali', category: 'Mountain', bestSeason: 'Mar to Jun', country: 'India', images: img('photo-1626621341517-bbf3d9990a23'), description: 'Snow passes, pine valleys and river rafting in the Beas valley.' },
  { name: 'Jaipur', category: 'Heritage', bestSeason: 'Oct to Mar', country: 'India', images: img('photo-1477587458883-47145ed94245'), description: 'The Pink City of forts, palaces and bazaars.' },
  { name: 'Jim Corbett', category: 'Wildlife', bestSeason: 'Nov to Jun', country: 'India', images: img('photo-1549366021-9f761d450615'), description: 'Tiger reserve with jeep safaris and riverside stays.' },
  { name: 'Rishikesh', category: 'Adventure', bestSeason: 'Sep to Nov', country: 'India', images: img('photo-1600100397608-f010f41cd7b4'), description: 'Rafting, bungee jumping and yoga on the Ganges.' }]);
const mk = (i, title, price, capacity, durationDays, inclusions) => ({ providerId: prov._id, destinationId: D[i]._id, title, price, capacity, durationDays, inclusions, images: D[i].images, description: `${title}: a guided package with local hosts.` });
await Package.create([
  mk(0, 'Goa Beach Escape', 18500, 12, 4, ['Beach resort', 'Breakfast', 'Airport transfers']),
  mk(1, 'Manali Snow Trail', 22000, 10, 5, ['Hotel', 'Sightseeing cab', 'Solang Valley pass']),
  mk(2, 'Royal Jaipur Weekend', 12500, 15, 3, ['Heritage haveli', 'Guide', 'Fort tickets']),
  mk(3, 'Corbett Tiger Safari', 16800, 8, 3, ['Jungle lodge', 'Two safaris', 'Meals']),
  mk(4, 'Rishikesh Rafting Camp', 9800, 20, 2, ['Riverside camp', 'Rafting', 'Yoga session'])]);
console.log('Seeded. Password for all demo users: Password@123');
process.exit(0);
