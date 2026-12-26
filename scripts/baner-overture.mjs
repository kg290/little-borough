// Local extraction from Overture Places, separate from the ODbL street map.
// Usage and the upstream source licences are in BANER-OVERTURE.md.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

// The footprint centre is 17.9 m east and 40.6 m north of the map origin.
const centre=[73.7720174,18.5665964], bbox='73.76535,18.56024,73.77868,18.57295';
const distance=([x,y],[lon,lat])=>Math.hypot((x-lon)*105561.833,(y-lat)*110686.936);
const releasePattern=/^\d{4}-\d\d-\d\d\.\d+$/;
const providers=new Map([
  ['meta','Meta'],['Microsoft','Microsoft'],['PinMeTo','PinMeTo'],
  ['Uberall','Uberall'],['AllThePlaces','AllThePlaces'],['Overture','Overture']
]);
// Exclude individual bad source pins, so a new branch with the same name remains eligible.
const excluded=new Set([
  '35a35054-9efe-44d6-86eb-dd8468b765ca', // Livpure counter inside Croma
  '26e39cb6-7aa2-4ae5-b99e-d0e7daea9d8f', // Go Fashion and Go Colors, same storefront
  '64b6dce0-a072-4757-88a7-55580505e8ca', // Pepperfry Shop 11 duplicate
  '8280b67c-d242-47ca-877a-7d9ccf0d9801', // The Flour Works, old Plot 5 pin at The Rustle Nest
  '5c9f87ee-37bd-4c0e-add4-47c9935b237a', // Lower confidence Kalyani Yoga pin, same lane
  'e0bd7e96-4f83-47b4-9b5f-a0d9db45b661', // A5 Fitness and A5 Urbounce share the same phone and site
  'c0b28e04-97fd-4193-a475-5a47def3c995', // Gravity Inn is beside Jupiter Hospital, outside the 700 m area
  '8e82ff79-d3bd-4300-8bff-d35e0b05658e', // Aundh branch
  '3fe3e49c-e19e-49c6-917b-ab7e0a81a037', // Non-retail services tagged as shops
  '8e307b90-7f41-49d4-b8ed-68f21e16ff7e',
  '0d1dc943-30cf-45bf-b2bf-66a3edb4f1d2',
]);
const categories=new Map(Object.entries({
  coffee_shop:'cafe',cafe:'cafe',bakery:'bakery',ice_cream_shop:'ice_cream',
  frozen_yogurt_shop:'ice_cream',fast_food_restaurant:'fast_food',food_truck_stand:'fast_food',
  bar:'bar',brewery:'bar',cocktail_bar:'bar',pub:'pub',gastropub:'pub',
  bank_or_credit_union:'bank',bank:'bank',atm:'atm',pharmacy:'pharmacy',hospital:'hospital',
  music_venue:'arts_centre',dance_club:'arts_centre',cultural_center:'arts_centre',
  fitness_studio:'gym',gym:'gym',coworking_space:'coworking_space',hotel:'hotel',
  supermarket:'supermarket',electronics_store:'shop',fashion_and_apparel_store:'shop',
  shopping:'shop',sporting_goods_store:'shop',hardware_home_and_garden_store:'shop',
  personal_or_beauty_service:'salon',corporate_or_business_office:'office',technical_service:'office',
  specialized_medical_facility:'clinic',specialized_health_care:'clinic',medical_service:'clinic',
  dental_clinic:'dentist',health_care:'clinic',surgery:'clinic',diagnostics_imaging_or_lab_service:'laboratory',
  physical_medicine_and_rehabilitation:'clinic',reproductive_perinatal_and_womens_care:'clinic',
  behavioral_or_mental_health_clinic:'clinic',vision_or_eye_care_clinic:'clinic',complementary_and_alternative_medicine:'clinic',
  kindergarten:'kindergarten',preschool:'kindergarten',education:'school',tutoring_service:'tuition',
  specialty_school:'school',college_university:'college',research_institute:'research',sports_complex:'sports_centre',
  building_or_construction_service:'office',financial_service:'financial',legal_service:'office',
  attorney_or_law_firm:'office',manufacturer:'company',real_estate_service:'estate_agent',
  professional_service:'office',b2b_office_and_professional_service:'office',design_service:'office',
  b2b_transportation_and_storage_service:'office',b2b_industrial_and_machine_service:'company',
  auto_dealer:'car',vehicle_dealer:'car',automotive_service:'car_repair',vehicle_parts_store:'car_parts',
  event_or_party_service:'events',travel_service:'travel_agency',animal_or_pet_service:'pet',
  home_service:'service',laundry_service:'laundry',wellness_service:'spa',shopping_mall:'mall',
  books_music_and_video_store:'books',resort:'hotel',lodging:'hotel',private_lodging:'guest_house',
  christian_place_of_worship:'place_of_worship',government_office:'government',historic_site:'historic',
  rental_service:'rental',supplier_or_distributor:'wholesale'
}));

function venueKind(name,p){
  // Some local pins have an unrelated source category, e.g. Blue Tokai is coded as jewellery.
  if(/^(Blue Tokai Coffee|Irani Cafe|Pandharpuri Chai)/i.test(name))return 'cafe';
  if(/^Wooden Street\b/i.test(name))return 'shop';
  if(/^(?:FabHotel|OYO |Treebo |Bloom Hotel|FabExpress|Kuval Inn)/i.test(name))return 'hotel';
  if(/^(?:Dr[ .]|Kilbil Children|Glow Skin|Nova IVF)/i.test(name))return 'clinic';
  if(/^Posh Puppy/i.test(name))return 'pet';
  if(/^JadeBlue/i.test(name))return 'clothes';
  if(/^Desai Judo|^Royal Runbhumi/i.test(name))return 'sports_centre';
  if(/^A 1 Thai spa/i.test(name))return 'spa';
  if(/^The Executive Centre|^VCN Coworking/i.test(name))return 'coworking_space';
  if(/^Emergys|^Thedigitaz|^Vtelebyte/i.test(name))return 'office';
  if(/^D[- ]?Mart$/i.test(name))return 'supermarket';
  if(/^Bolt\.Earth EV Charging Station/i.test(name))return 'charging_station';
  if(/^ICICI Bank\b/i.test(name))return 'bank';
  if(/co[- ]?working space|^Smartworks/i.test(name))return 'coworking_space';
  if(/^Cummins India Office Campus|^Pyramid Axis|^Bajaj Finance/i.test(name))return 'office';
  if(/^(FabHotel Gargi Inn|Treebo Sumati)/i.test(name))return 'hotel';
  return categories.get(p.taxonomy?.primary) || categories.get(p.basic_category)
    || (p.taxonomy?.hierarchy?.includes('food_and_drink')?'restaurant':undefined);
}

const text=value=>typeof value==='string'?value.replace(/\s+/g,' ').trim():'';
function website(raw){
  if(!URL.canParse(raw))return;
  const url=new URL(raw);
  if(!['https:','http:'].includes(url.protocol)||url.username||url.password)return;
  if(/(^|\.)(wa\.me|timescity\.com|zoma\.to)$/i.test(url.hostname))return;
  for(const key of [...url.searchParams.keys()])if(/^utm_/i.test(key))url.searchParams.delete(key);
  return url.href;
}

function candidate({id,geometry,properties:p}){
  if(excluded.has(id)||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)||geometry?.type!=='Point')return;
  const coords=geometry.coordinates;
  if(!Array.isArray(coords)||coords.length<2||!coords.every(Number.isFinite)||distance(coords,centre)>700)return;
  if(!Number.isFinite(p?.confidence)||p.confidence<0.85||p.confidence>1)return;
  if(p.operating_status&&p.operating_status!=='open')return;
  const name=text(p.names?.primary), kind=venueKind(name,p);
  if(!name||!kind||name.length>95)return;
  const branch=p.addresses?.find(a=>a.country==='IN');
  if(!branch)return;
  const address=text(branch.freeform);
  // Some addresses describe different cities and one Starbucks links to a Bengaluru store.
  if(/Tal-Bhor|Pitampura|Fatehabad Road/i.test(address)||/bangalore/i.test(p.websites?.[0]||''))return;
  if(!p.sources?.length||!p.sources.every(s=>providers.has(s.dataset)
    &&s.license===(s.dataset==='AllThePlaces'?'CC0-1.0':'CDLA-Permissive-2.0')))return;
  const upstream=p.sources.filter(s=>s.dataset!=='Overture');
  const sources=[...new Set(upstream.map(s=>providers.get(s.dataset)))].sort();
  const sourceDate=upstream.map(s=>s.update_time?.slice(0,10)).filter(Boolean).sort().at(-1);
  if(!sources.length||!sourceDate||sourceDate<'2023-01-01')return;
  const url=website(p.websites?.[0]);
  const phone=text(p.phones?.[0]).replace(/[\s()-]/g,'');
  const [lon,lat]=coords.map(n=>Number(n.toFixed(7)));
  return {id:'ov-'+id,name,lat,lon,kind,category:p.taxonomy?.primary,
    ...(url&&{url}),...(/^\+91\d{10,11}$/.test(phone)&&{phone}),...(address&&{address}),
    confidence:Number(p.confidence.toFixed(3)),sources,sourceDate};
}

export function selectPlaces(features){
  const candidates=features.map(candidate).filter(Boolean)
    .sort((a,b)=>b.confidence-a.confidence||a.id.localeCompare(b.id));
  const places=[];
  for(const next of candidates){
    if(places.some(row=>row.id===next.id || (row.name===next.name &&
      (row.address&&row.address===next.address || distance([row.lon,row.lat],[next.lon,next.lat])<50))))continue;
    places.push(next);
  }
  return places.sort((a,b)=>a.id.localeCompare(b.id));
}

export function overtureModule(data,release){
  if(!releasePattern.test(release))throw Error('Expected an Overture release, e.g. 2026-12-16.0');
  if(data?.type!=='FeatureCollection'||!Array.isArray(data.features))throw Error('Expected Overture Places GeoJSON');
  const rows=selectPlaces(data.features);
  if(!rows.length)throw Error('Empty Overture Places neighbourhood');
  const sources=[...new Set(rows.flatMap(row=>row.sources))].sort();
  const credits='Overture Maps Foundation · '+sources.join(', ');
  return [
    '// Adapted Overture Places extract. See BANER-OVERTURE.md and CDLA-Permissive-2.0.txt.',
    '// Generated by scripts/baner-overture.mjs. Coordinates are source pins, not entrances.',
    'export const overtureRelease='+JSON.stringify(release)+';',
    'export const overtureCredits='+JSON.stringify(credits)+';',
    'export const overturePlaces=[',
    ...rows.map(row=>'  '+JSON.stringify(row)+','),
    '];',''
  ].join('\n');
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [input,version]=process.argv.slice(2);
  let json,release=version;
  if(input==='--refresh'){
    const catalog=await fetch('https://stac.overturemaps.org/catalog.json',{signal:AbortSignal.timeout(30000)});
    if(!catalog.ok)throw Error('STAC catalog returned '+catalog.status);
    release=(await catalog.json()).latest;
    if(!releasePattern.test(release))throw Error('Invalid STAC release');
    if(version===release){
      console.log('Overture Places '+release+' is current');
      process.exit(0);
    }
    json=execFileSync(process.env.OVERTUREMAPS_CLI||'overturemaps',[
      'download','--bbox='+bbox,'-t','place','-f','geojson','-r',release,'--stac'
    ],{encoding:'utf8',maxBuffer:16*1024*1024,timeout:180000,stdio:['ignore','pipe','inherit'],windowsHide:true});
  }else{
    if(!input||!release)throw Error('Usage: node scripts/baner-overture.mjs --refresh | <places.geojson> <release>');
    json=readFileSync(input,'utf8');
  }
  const output=overtureModule(JSON.parse(json),release);
  writeFileSync(new URL('../dist/baner-overture.js',import.meta.url),output);
  console.log('Wrote Overture Places '+release+' ('+Buffer.byteLength(output)+' bytes)');
}
