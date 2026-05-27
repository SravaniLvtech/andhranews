import * as mongoose from 'mongoose';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/newspaper';

const HEADLINES: { clipId: string; headline: string }[] = [
  { clipId: 'andhrajyothi_district_p1_1', headline: 'బతుకు చెదిరి.. గూడు వదిలి..' },
  { clipId: 'andhrajyothi_district_p1_2', headline: 'పారిశుద్ధ్య కార్మికుల సమ్మె నోటీసు' },
  { clipId: 'andhrajyothi_district_p1_3', headline: 'తపాలా ఉద్యోగుల ధర్నా' },
  { clipId: 'andhrajyothi_district_p1_4', headline: 'వామపక్షాల డిఫెన్స్ ఆడాలు' },
  { clipId: 'andhrajyothi_district_p1_5', headline: 'కొరుకొండ: అభిలాషల మద్దతు' },
  { clipId: 'andhrajyothi_district_p1_6', headline: 'రాజకీయ వార్తలు' },
  { clipId: 'eenadu_district_p2_1', headline: 'ఉద్యోగుల సమస్యల పరిష్కారం' },
  { clipId: 'eenadu_district_p2_2', headline: 'కృష్ణా జలాలపై మన హక్కును కాపాడుకోవాలి' },
  { clipId: 'eenadu_district_p2_3', headline: 'రైలుతో అక్కారు మనసు దాచ్చిన ముమ్మర' },
  { clipId: 'eenadu_district_p2_4', headline: 'రోడ్డు ప్రమాదంలో మృతి' },
  { clipId: 'eenadu_district_p2_5', headline: 'ట్రాఫిక్ అంతరాయం' },
  { clipId: 'eenadu_district_p2_6', headline: 'ట్రాఫిక్ అంతరాయం' },
  { clipId: 'eenadu_district_p3_1', headline: 'రహదారుల విస్తరణ' },
  { clipId: 'eenadu_district_p3_2', headline: 'ఎమ్మెల్యే పుట్టినరోజు వేడుకలు' },
  { clipId: 'eenadu_district_p3_3', headline: '18 క్వింటాళ్ల చోకా బియ్యం స్వాధీనం' },
  { clipId: 'eenadu_district_p3_4', headline: 'బానసంచా వ్యాపారులు నిబంధనలు పాటించాలి' },
  { clipId: 'eenadu_district_p4_1', headline: 'టార్గెట్ రేవులూరు టీటీడీ తీర్థం' },
  { clipId: 'eenadu_district_p4_2', headline: 'ప్రమాదంలో స్త్రీకి గాయాలు' },
  { clipId: 'eenadu_district_p4_3', headline: 'భూసర్వేకు లంచం డిమాండ్' },
  { clipId: 'eenadu_district_p4_4', headline: 'జాదరుల అరెస్టు' },
  { clipId: 'eenadu_district_p4_5', headline: 'మోసాలను ప్రజలోకి తీసుకెళ్ళండి' },
  { clipId: 'eenadu_district_p4_6', headline: 'నిబంధనలు పాటించండి' },
  { clipId: 'eenadu_district_p4_7', headline: 'ఆలోచించి మాట్లాడండి' },
  { clipId: 'eenadu_district_p5_1', headline: 'పోశాపల ఎలా కాలుస్తారో చూస్తా!' },
  { clipId: 'eenadu_district_p5_2', headline: 'కేసుల దాఖలు' },
  { clipId: 'eenadu_district_p5_3', headline: 'వైకాపా నాయకులు అనేక ప్రాంతాలు' },
  { clipId: 'eenadu_district_p5_4', headline: 'అతి పెద్ద లొంగుబాటు' },
  { clipId: 'eenadu_main_p6_1', headline: 'జీఎస్టీ 2.0 సంబరం' },
  { clipId: 'eenadu_main_p6_2', headline: 'జీఎస్టీ 2.0 సంబరం' },
  { clipId: 'eenadu_main_p6_3', headline: 'రోజువారీ ధ్రువీకరణ' },
  { clipId: 'eenadu_main_p7_1', headline: 'చేతులను ఆదుకో' },
  { clipId: 'eenadu_main_p7_2', headline: 'బెల్లప్పాలు సదిశలపై పీడీ యాక్ట్ తెరవాలి' },
  { clipId: 'eenadu_main_p8_1', headline: 'విమానాల్లో ప్రయాణాలు.. రైళ్లలో డోపీలు' },
  { clipId: 'eenadu_main_p8_2', headline: 'ఆ ఘడియ దాటనీయోడు!' },
  { clipId: 'eenadu_main_p9_1', headline: 'డిసెంబర్ రెడ్డి కోసం వేనేగి వినికీడి కౌంట్' },
  { clipId: 'eenadu_main_p9_2', headline: 'మహిళలపై హింస పెరుగుతోంది' },
  { clipId: 'eenadu_main_p9_3', headline: 'వాతావరణ మార్పులపై చర్చ' },
  { clipId: 'sakshi_district_p10_1', headline: 'ప్రజా సమస్యలు గాలికి..' },
  { clipId: 'sakshi_district_p10_2', headline: 'యుద్ధ ప్రాతిపదికన పోలవరం పనులు' },
  { clipId: 'sakshi_district_p10_3', headline: 'శాంతి భద్రతలకు విఘాతం కలిగిస్తే చర్యలు' },
  { clipId: 'sakshi_district_p10_4', headline: 'ఫోన్ తాసుగోలలో రూ.1,03,890 నేరం' },
  { clipId: 'sakshi_district_p11_1', headline: 'భూముళ్ళకు హద్దులు చూపాలని ఆందోళన' },
  { clipId: 'sakshi_district_p11_2', headline: 'రేషన్ బియ్యం స్వాధీనం' },
  { clipId: 'sakshi_district_p11_3', headline: 'దుకాణదారులు నిబంధనలు పాటించాల్సిందే' },
  { clipId: 'sakshi_district_p11_4', headline: 'చార్జ్‌షీట్ దాఖలుపై సమీక్ష' },
  { clipId: 'sakshi_district_p11_5', headline: 'వ్యక్తిపై కేసు నమోదు' },
  { clipId: 'sakshi_district_p11_6', headline: '12 మంది అరెస్టు' },
  { clipId: 'sakshi_district_p12_1', headline: 'బురద చల్లడం ఈవీఎం ఎమ్మెల్యేకు అలవాటు' },
  { clipId: 'sakshi_district_p12_2', headline: 'తపాలా ఉద్యోగుల హక్కులు కాపాడాలి' },
  { clipId: 'sakshi_district_p12_3', headline: 'తొలి కేసు నమోదు' },
  { clipId: 'sakshi_district_p12_4', headline: 'బెల్ట్ షాపులు నిర్మిస్తే కఠిన చర్యలు' },
  { clipId: 'sakshi_district_p13_1', headline: 'ఆగకొండా కొల్లగొట్టి..' },
  { clipId: 'sakshi_district_p13_2', headline: 'బెయిల్ రద్దు పిటిషన్‌లో కౌంటర్ దాఖలు' },
  { clipId: 'sakshi_main_p14_1', headline: 'కోవర్తుకు టీడీపీ టికెట్ ఎలా ఇచ్చారు బాబూ!?' },
  { clipId: 'sakshi_main_p14_2', headline: 'తప్పుడు వాస్తవాల ప్రచారం' },
  { clipId: 'sakshi_main_p14_3', headline: "'సాక్షి'పై కుతంత్రం" },
  { clipId: 'sakshi_main_p14_4', headline: 'ప్రధాని మోడీకి ఏపీలో పర్యటించే అర్హత లేదు' },
  { clipId: 'sakshi_main_p15_1', headline: 'తపాసులు ఎలా కాలుస్తారో చూస్తా!' },
  { clipId: 'sakshi_main_p15_2', headline: 'విశాఖపట్నం నుండి కోల్‌కతాకు రైళ్లు' },
  { clipId: 'sakshi_main_p15_3', headline: 'పోలీసు సంఘంలో రాజీనామా' },
  { clipId: 'andhrajyothi_district_p16_1', headline: 'అండర్ ట్రయల్ రివ్యూ కమిటీ సమావేశం' },
  { clipId: 'andhrajyothi_district_p16_2', headline: 'లారీ ఢీకొని వ్యక్తి మృతి' },
  { clipId: 'andhrajyothi_district_p16_3', headline: 'ఏపీ ఉమ్మడిగా ఉంటేనే బాగుండేది..' },
  { clipId: 'andhrajyothi_district_p17_1', headline: 'సారా వ్యాపారం మూసుకుంటే పీడీ యాత్ర' },
  { clipId: 'andhrajyothi_district_p17_2', headline: 'అప్రమత్తత తప్పని మెమో' },
  { clipId: 'andhrajyothi_district_p17_3', headline: 'నిబంధనలు అతిక్రమిస్తే కఠిన చర్యలు: సీఏ సుమంత్' },
  { clipId: 'andhrajyothi_district_p17_4', headline: 'తపాలా ఉద్యోగుల ధర్నా' },
  { clipId: 'andhrajyothi_district_p17_5', headline: 'రోడ్డు ప్రమాదంలో ఒకరికి గాయాలు' },
  { clipId: 'andhrajyothi_district_p18_1', headline: '27న మహో నీరాజనం' },
  { clipId: 'andhrajyothi_district_p18_2', headline: 'గ్రామ ప్రొఫైల్ తయారుచేయండి: ఎసి' },
  { clipId: 'andhrajyothi_district_p18_3', headline: '12 మంది అరెస్టు' },
  { clipId: 'andhrajyothi_district_p18_4', headline: 'పీడీఎస్ బియ్యం పట్టివేత' },
  { clipId: 'andhrajyothi_district_p18_5', headline: 'బానసంచా దుకాణాలకు అనుమతి తప్పనిసరి' },
  { clipId: 'andhrajyothi_main_p19_1', headline: 'సోషల్ మీడియాలో దుష్ప్రచారం జైలే' },
  { clipId: 'andhrajyothi_main_p19_2', headline: 'ఆ కేసు ఇక్కడిది కాదు: టీఐఎస్ లావణ్య' },
  { clipId: 'andhrajyothi_main_p19_3', headline: 'కదులుతున్న రైల్లో అత్యాచారం' },
  { clipId: 'andhra_prabha_district_p20_1', headline: 'శాంతిభద్రతలకు ప్రజలు సహకరించాలి: సివి నాయక్' },
  { clipId: 'andhra_prabha_district_p20_2', headline: '13 గంటల పనిభానంపై కార్మికవర్గ ధర్నా' },
  { clipId: 'andhra_prabha_district_p20_3', headline: 'తోడేయ్.. దండేయ్' },
  { clipId: 'andhra_prabha_district_p21_1', headline: 'తోడేయ్.. దండేయ్' },
  { clipId: 'andhra_prabha_district_p22_1', headline: 'బురద జల్లడం ఈవీఎం ఎమ్మెల్యేకు అలవాటు' },
  { clipId: 'andhra_prabha_district_p22_2', headline: 'బీ అలర్ట్..' },
  { clipId: 'andhra_prabha_district_p22_3', headline: 'సోషల్ మీడియాలో దుష్ప్రచారం చేస్తే కఠిన చర్యలు' },
  { clipId: 'andhra_prabha_main_p23_1', headline: 'The Hans India' },
  { clipId: 'andhra_prabha_main_p23_2', headline: 'PM will launch ₹13k-cr projects today: Naidu' },
];

const clippingSchema = new mongoose.Schema({
  clipId: String,
  headline: String,
}, { strict: false, timestamps: true });

async function run() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected.');
  const ClippingModel = mongoose.model('Clipping', clippingSchema);

  let updated = 0;
  for (const item of HEADLINES) {
    const r = await ClippingModel.updateOne({ clipId: item.clipId }, { $set: { headline: item.headline } });
    if (r.matchedCount) { updated++; console.log(`✓ ${item.clipId}`); }
    else console.log(`✗ NOT FOUND: ${item.clipId}`);
  }
  console.log(`\nUpdated ${updated}/${HEADLINES.length}`);
  await mongoose.disconnect();
}

run().catch(e => { console.error(e); process.exit(1); });
