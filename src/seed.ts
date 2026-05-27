import * as mongoose from 'mongoose';
import * as clippingsData from './data/clippings.json';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/newspaper';

// ── Category definitions ──────────────────────────────────────────────────────
const CATEGORIES = [
  { slug: 'politics',    name: 'Politics',    nameInTelugu: 'రాజకీయాలు',   icon: '🏛️',  order: 1 },
  { slug: 'crime',       name: 'Crime',       nameInTelugu: 'నేరాలు',       icon: '⚠️',  order: 2 },
  { slug: 'accidents',   name: 'Accidents',   nameInTelugu: 'ప్రమాదాలు',    icon: '🚨',  order: 3 },
  { slug: 'sports',      name: 'Sports',      nameInTelugu: 'క్రీడలు',      icon: '🏏',  order: 4 },
  { slug: 'farmers',     name: 'Farmers',     nameInTelugu: 'రైతులు',       icon: '🌾',  order: 5 },
  { slug: 'real-estate', name: 'Real Estate', nameInTelugu: 'రియల్ ఎస్టేట్', icon: '🏗️', order: 6 },
  { slug: 'education',   name: 'Education',   nameInTelugu: 'విద్య',        icon: '📚',  order: 7 },
  { slug: 'health',      name: 'Health',      nameInTelugu: 'ఆరోగ్యం',      icon: '🏥',  order: 8 },
  { slug: 'government',  name: 'Government',  nameInTelugu: 'ప్రభుత్వం',    icon: '🏢',  order: 9 },
  { slug: 'business',    name: 'Business',    nameInTelugu: 'వ్యాపారం',     icon: '💼',  order: 10 },
  { slug: 'environment', name: 'Environment', nameInTelugu: 'పర్యావరణం',   icon: '🌿',  order: 11 },
  { slug: 'entertainment', name: 'Entertainment', nameInTelugu: 'వినోదం',  icon: '🎬',  order: 12 },
  { slug: 'devotional',   name: 'Devotional',    nameInTelugu: 'ఆధ్యాత్మికం', icon: '🙏', order: 13 },
];

// Mongoose schemas (inline for seed script)
const categorySchema = new mongoose.Schema({
  slug:          { type: String, required: true, unique: true },
  name:          { type: String, required: true },
  nameInTelugu:  { type: String, required: true },
  icon:          String,
  order:         { type: Number, default: 0 },
}, { timestamps: true });

const clippingSchema = new mongoose.Schema({
  clipId:     { type: String, required: true, unique: true },
  file:       String,
  url:        String,
  newspaper:  String,
  edition:    String,
  page:       Number,
  index:      Number,
  width:      Number,
  height:     Number,
  date:       String,
  district:   String,
  location:   String,
  categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
}, { timestamps: true });

async function seed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGO_URI);
  console.log('Connected.');

  const CategoryModel = mongoose.model('Category', categorySchema);
  const ClippingModel = mongoose.model('Clipping', clippingSchema);

  // ── Seed categories ─────────────────────────────────────────────────────────
  console.log('Seeding categories...');
  await CategoryModel.deleteMany({});
  const insertedCategories = await CategoryModel.insertMany(CATEGORIES);
  const catMap: Record<string, mongoose.Types.ObjectId> = {};
  insertedCategories.forEach((c: any) => { catMap[c.slug] = c._id; });
  console.log(`  Inserted ${insertedCategories.length} categories`);

  // ── Seed clippings ──────────────────────────────────────────────────────────
  console.log('Seeding clippings...');
  await ClippingModel.deleteMany({});

  const clippingDocs = clippingsData.clippings.map((c) => ({
    clipId:    c.id,
    file:      c.file,
    url:       c.url,
    newspaper: c.newspaper,
    edition:   c.edition,
    page:      c.page,
    index:     c.index,
    width:     c.width,
    height:    c.height,
    date:      c.date,
    district:  c.district,
    location:  c.location,
    categories: [],   // unassigned — will be set via API or admin
  }));

  await ClippingModel.insertMany(clippingDocs);
  console.log(`  Inserted ${clippingDocs.length} clippings`);

  console.log('\nSeed complete.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
