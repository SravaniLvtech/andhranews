import * as mongoose from 'mongoose';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/newspaper';

// Category assignments based on visual analysis of each clipping image
const ASSIGNMENTS: { clipId: string; categories: string[] }[] = [
  { clipId: 'andhrajyothi_district_p1_1', categories: ['crime', 'accidents'] },
  { clipId: 'andhrajyothi_district_p1_2', categories: ['government'] },
  { clipId: 'andhrajyothi_district_p1_3', categories: ['government'] },
  { clipId: 'andhrajyothi_district_p1_4', categories: ['crime'] },
  { clipId: 'andhrajyothi_district_p1_5', categories: ['government', 'farmers'] },
  { clipId: 'andhrajyothi_district_p1_6', categories: ['politics'] },
  { clipId: 'eenadu_district_p2_1', categories: ['government'] },
  { clipId: 'eenadu_district_p2_2', categories: ['politics', 'government'] },
  { clipId: 'eenadu_district_p2_3', categories: ['government'] },
  { clipId: 'eenadu_district_p2_4', categories: ['accidents'] },
  { clipId: 'eenadu_district_p2_5', categories: ['accidents', 'crime'] },
  { clipId: 'eenadu_district_p2_6', categories: ['accidents'] },
  { clipId: 'eenadu_district_p3_1', categories: ['real-estate', 'government'] },
  { clipId: 'eenadu_district_p3_2', categories: ['politics'] },
  { clipId: 'eenadu_district_p3_3', categories: ['crime', 'business'] },
  { clipId: 'eenadu_district_p3_4', categories: ['business', 'government'] },
  { clipId: 'eenadu_district_p4_1', categories: ['politics', 'government'] },
  { clipId: 'eenadu_district_p4_2', categories: ['accidents', 'crime'] },
  { clipId: 'eenadu_district_p4_3', categories: ['crime', 'government'] },
  { clipId: 'eenadu_district_p4_4', categories: ['crime'] },
  { clipId: 'eenadu_district_p4_5', categories: ['politics', 'crime'] },
  { clipId: 'eenadu_district_p4_6', categories: ['government', 'farmers'] },
  { clipId: 'eenadu_district_p4_7', categories: ['politics'] },
  { clipId: 'eenadu_district_p5_1', categories: ['sports'] },
  { clipId: 'eenadu_district_p5_2', categories: ['government'] },
  { clipId: 'eenadu_district_p5_3', categories: ['government', 'politics'] },
  { clipId: 'eenadu_district_p5_4', categories: ['politics', 'government'] },
  { clipId: 'eenadu_main_p6_1', categories: ['crime', 'government'] },
  { clipId: 'eenadu_main_p6_2', categories: ['politics', 'government', 'business'] },
  { clipId: 'eenadu_main_p6_3', categories: ['business', 'government'] },
  { clipId: 'eenadu_main_p7_1', categories: ['crime'] },
  { clipId: 'eenadu_main_p7_2', categories: ['crime', 'government'] },
  { clipId: 'eenadu_main_p8_1', categories: ['crime', 'accidents'] },
  { clipId: 'eenadu_main_p8_2', categories: ['crime'] },
  { clipId: 'eenadu_main_p9_1', categories: ['government', 'real-estate'] },
  { clipId: 'eenadu_main_p9_2', categories: ['health', 'government'] },
  { clipId: 'eenadu_main_p9_3', categories: ['government', 'politics'] },
  { clipId: 'sakshi_district_p10_1', categories: ['government', 'politics'] },
  { clipId: 'sakshi_district_p10_2', categories: ['politics', 'government'] },
  { clipId: 'sakshi_district_p10_3', categories: ['government', 'politics'] },
  { clipId: 'sakshi_district_p10_4', categories: ['crime'] },
  { clipId: 'sakshi_district_p11_1', categories: ['real-estate', 'farmers'] },
  { clipId: 'sakshi_district_p11_2', categories: ['government'] },
  { clipId: 'sakshi_district_p11_3', categories: ['government', 'business'] },
  { clipId: 'sakshi_district_p11_4', categories: ['government', 'politics'] },
  { clipId: 'sakshi_district_p11_5', categories: ['crime'] },
  { clipId: 'sakshi_district_p11_6', categories: ['crime'] },
  { clipId: 'sakshi_district_p12_1', categories: ['sports', 'politics'] },
  { clipId: 'sakshi_district_p12_2', categories: ['government'] },
  { clipId: 'sakshi_district_p12_3', categories: ['crime'] },
  { clipId: 'sakshi_district_p12_4', categories: ['business', 'government'] },
  { clipId: 'sakshi_district_p13_1', categories: ['accidents', 'environment'] },
  { clipId: 'sakshi_district_p13_2', categories: ['government', 'crime'] },
  { clipId: 'sakshi_main_p14_1', categories: ['politics', 'crime'] },
  { clipId: 'sakshi_main_p14_2', categories: ['politics'] },
  { clipId: 'sakshi_main_p14_3', categories: ['crime', 'politics'] },
  { clipId: 'sakshi_main_p14_4', categories: ['politics'] },
  { clipId: 'sakshi_main_p15_1', categories: ['government', 'politics'] },
  { clipId: 'sakshi_main_p15_2', categories: ['government'] },
  { clipId: 'sakshi_main_p15_3', categories: ['government', 'crime'] },
  { clipId: 'andhrajyothi_district_p16_1', categories: ['government', 'crime'] },
  { clipId: 'andhrajyothi_district_p16_2', categories: ['accidents'] },
  { clipId: 'andhrajyothi_district_p16_3', categories: ['politics'] },
  { clipId: 'andhrajyothi_district_p17_1', categories: ['crime', 'business'] },
  { clipId: 'andhrajyothi_district_p17_2', categories: ['accidents'] },
  { clipId: 'andhrajyothi_district_p17_3', categories: ['government', 'business'] },
  { clipId: 'andhrajyothi_district_p17_4', categories: ['government'] },
  { clipId: 'andhrajyothi_district_p17_5', categories: ['accidents'] },
  { clipId: 'andhrajyothi_district_p18_1', categories: ['environment', 'government'] },
  { clipId: 'andhrajyothi_district_p18_2', categories: ['government'] },
  { clipId: 'andhrajyothi_district_p18_3', categories: ['crime'] },
  { clipId: 'andhrajyothi_district_p18_4', categories: ['government'] },
  { clipId: 'andhrajyothi_district_p18_5', categories: ['business', 'government'] },
  { clipId: 'andhrajyothi_main_p19_1', categories: ['politics', 'crime'] },
  { clipId: 'andhrajyothi_main_p19_2', categories: ['politics', 'crime'] },
  { clipId: 'andhrajyothi_main_p19_3', categories: ['crime', 'accidents'] },
  { clipId: 'andhra_prabha_district_p20_1', categories: ['government', 'crime'] },
  { clipId: 'andhra_prabha_district_p20_2', categories: ['government'] },
  { clipId: 'andhra_prabha_district_p20_3', categories: ['environment', 'real-estate'] },
  { clipId: 'andhra_prabha_district_p21_1', categories: ['environment', 'real-estate'] },
  { clipId: 'andhra_prabha_district_p22_1', categories: ['sports', 'politics'] },
  { clipId: 'andhra_prabha_district_p22_2', categories: ['government', 'crime'] },
  { clipId: 'andhra_prabha_district_p22_3', categories: ['crime', 'government'] },
  { clipId: 'andhra_prabha_main_p23_1', categories: ['government'] },
  { clipId: 'andhra_prabha_main_p23_2', categories: ['politics', 'government', 'business'] },
];

const categorySchema = new mongoose.Schema({
  slug: String,
  name: String,
  nameInTelugu: String,
  icon: String,
  order: Number,
}, { timestamps: true });

const clippingSchema = new mongoose.Schema({
  clipId: String,
  categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
}, { timestamps: true });

async function assignCategories() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGO_URI);
  console.log('Connected.');

  const CategoryModel = mongoose.model('Category', categorySchema);
  const ClippingModel = mongoose.model('Clipping', clippingSchema);

  // Build slug → ObjectId map
  const allCategories = await CategoryModel.find({}).lean() as any[];
  const slugToId: Record<string, mongoose.Types.ObjectId> = {};
  allCategories.forEach((c: any) => { slugToId[c.slug] = c._id; });
  console.log(`Loaded ${allCategories.length} categories`);

  let updated = 0;
  for (const item of ASSIGNMENTS) {
    const catIds = item.categories
      .map(slug => slugToId[slug])
      .filter(Boolean);

    const result = await ClippingModel.updateOne(
      { clipId: item.clipId },
      { $set: { categories: catIds } }
    );
    if (result.matchedCount > 0) {
      updated++;
      console.log(`  ✓ ${item.clipId} → [${item.categories.join(', ')}]`);
    } else {
      console.log(`  ✗ NOT FOUND: ${item.clipId}`);
    }
  }

  console.log(`\nDone. Updated ${updated}/${ASSIGNMENTS.length} clippings.`);
  await mongoose.disconnect();
}

assignCategories().catch(err => { console.error(err); process.exit(1); });
