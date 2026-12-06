import 'dotenv/config';
import mongoose from 'mongoose';
import { Destination } from './models/index.js';

const destinations = [
  {
    name: 'Andaman Islands',
    country: 'India',
    category: 'Beach',
    bestSeason: 'Oct to May',
    description: 'Clear turquoise water, quiet islands, coral reefs and beautiful beaches make the Andaman Islands ideal for a tropical escape.',
    images: [
      'https://images.pexels.com/photos/36505898/pexels-photo-36505898.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ]
  },
  {
    name: 'Pondicherry',
    country: 'India',
    category: 'Beach',
    bestSeason: 'Oct to Mar',
    description: 'A coastal town known for its French-inspired streets, colourful cafés, promenades and relaxed seaside atmosphere.',
    images: [
      'https://images.pexels.com/photos/32661287/pexels-photo-32661287.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ]
  },
  {
    name: 'Munnar',
    country: 'India',
    category: 'Mountain',
    bestSeason: 'Sep to Mar',
    description: 'Spend slow mornings among rolling tea plantations, misty hills and winding roads in the Western Ghats.',
    images: [
      'https://images.pexels.com/photos/29023410/pexels-photo-29023410.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ]
  },
  {
    name: 'Darjeeling',
    country: 'India',
    category: 'Mountain',
    bestSeason: 'Mar to May and Oct to Dec',
    description: 'Explore tea gardens, mountain viewpoints and old neighbourhoods with views of the eastern Himalayas.',
    images: [
      'https://images.pexels.com/photos/33263641/pexels-photo-33263641.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ]
  },
  {
    name: 'Leh Ladakh',
    country: 'India',
    category: 'Mountain',
    bestSeason: 'May to Sep',
    description: 'High-altitude landscapes, dramatic mountain passes, monasteries and the striking blue waters of Pangong Tso.',
    images: [
      'https://images.unsplash.com/photo-1732793380032-0bd9322551f7?auto=format&fit=crop&fm=jpg&q=80&w=1400'
    ]
  },
  {
    name: 'Gangtok',
    country: 'India',
    category: 'Mountain',
    bestSeason: 'Mar to May and Oct to Nov',
    description: 'A mountain town with monastery visits, peaceful viewpoints, local food and spectacular Himalayan scenery.',
    images: [
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85'
    ]
  },
  {
    name: 'Udaipur',
    country: 'India',
    category: 'Heritage',
    bestSeason: 'Oct to Mar',
    description: 'Discover lakeside palaces, historic havelis, narrow old-city lanes and beautiful sunset views.',
    images: [
      'https://images.pexels.com/photos/33230279/pexels-photo-33230279.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ]
  },
  {
    name: 'Varanasi',
    country: 'India',
    category: 'Heritage',
    bestSeason: 'Oct to Mar',
    description: 'Experience the old riverfront, historic ghats, traditional markets and the cultural life of the Ganges.',
    images: [
      'https://images.pexels.com/photos/35868472/pexels-photo-35868472.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ]
  },
  {
    name: 'Agra',
    country: 'India',
    category: 'Heritage',
    bestSeason: 'Oct to Mar',
    description: 'Visit the Taj Mahal, explore Mughal architecture and discover the history of one of India’s most famous cities.',
    images: [
      'https://images.unsplash.com/photo-1696679198508-118f1bc9c0f2?auto=format&fit=crop&w=1400&q=85'
    ]
  },
  {
    name: 'Jaisalmer',
    country: 'India',
    category: 'Heritage',
    bestSeason: 'Nov to Feb',
    description: 'Golden sandstone architecture, desert landscapes, old havelis and evenings under the Thar Desert sky.',
    images: [
      'https://images.pexels.com/photos/33823962/pexels-photo-33823962.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ]
  },
  {
    name: 'Hampi',
    country: 'India',
    category: 'Heritage',
    bestSeason: 'Oct to Feb',
    description: 'Explore the remains of the Vijayanagara Empire, ancient temples and remarkable boulder-strewn landscapes.',
    images: [
      'https://images.pexels.com/photos/37609541/pexels-photo-37609541.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ]
  },
  {
    name: 'Mumbai',
    country: 'India',
    category: 'City',
    bestSeason: 'Nov to Feb',
    description: 'A city of waterfront promenades, historic architecture, neighbourhood cafés, street food and creative energy.',
    images: [
      'https://images.pexels.com/photos/3454027/pexels-photo-3454027.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ]
  },
  {
    name: 'Delhi',
    country: 'India',
    category: 'City',
    bestSeason: 'Oct to Mar',
    description: 'Discover historic monuments, bustling bazaars, contemporary restaurants and neighbourhoods full of character.',
    images: [
      'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1400&q=85'
    ]
  },
  {
    name: 'Kaziranga National Park',
    country: 'India',
    category: 'Wildlife',
    bestSeason: 'Nov to Apr',
    description: 'Explore grasslands and wetlands known for wildlife, birdlife and the one-horned rhinoceros.',
    images: [
      'https://images.unsplash.com/photo-1655288212872-98a5a2a2beee?auto=format&fit=crop&w=1200&q=85'
    ]
  },
  {
    name: 'Bir Billing',
    country: 'India',
    category: 'Adventure',
    bestSeason: 'Mar to Jun and Sep to Nov',
    description: 'A Himalayan destination known for paragliding, mountain views, quiet cafés and outdoor adventures.',
    images: [
      'https://images.pexels.com/photos/20137380/pexels-photo-20137380.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ]
  },
  {
    name: 'Coorg',
    country: 'India',
    category: 'Mountain',
    bestSeason: 'Oct to Mar',
    description: 'Stay among coffee plantations, forest trails, rolling hills and the relaxed countryside of Karnataka.',
    images: [
      'https://images.pexels.com/photos/33046721/pexels-photo-33046721.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ]
  },

  // Refresh the existing Rishikesh photograph.
  {
    name: 'Rishikesh',
    country: 'India',
    category: 'Adventure',
    bestSeason: 'Sep to Nov',
    description: 'A riverside destination for rafting, mountain scenery, yoga, riverside walks and outdoor adventures.',
    images: [
      'https://images.pexels.com/photos/37613726/pexels-photo-37613726.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ]
  }
];

async function addDestinations() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from server/.env');
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log('Connected to MongoDB');

    let added = 0;
    let updated = 0;

    for (const place of destinations) {
      const result = await Destination.updateOne(
        { name: place.name },
        { $set: place },
        { upsert: true, runValidators: true }
      );

      if (result.upsertedCount > 0) {
        added++;
        console.log('Added:', place.name);
      } else {
        updated++;
        console.log('Updated:', place.name);
      }
    }

    const total = await Destination.countDocuments();

    console.log('\n--------------------------------');
    console.log('DESTINATION UPDATE COMPLETED');
    console.log('--------------------------------');
    console.log('New destinations added:', added);
    console.log('Existing destinations updated:', updated);
    console.log('Total destinations in database:', total);
    console.log('--------------------------------\n');

  } catch (error) {
    console.error('Could not update destinations:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

addDestinations();
