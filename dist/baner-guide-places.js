import {osmPlaces,osmDate} from './baner-osm-places.js';
import {overturePlaces,overtureRelease} from './baner-overture.js';
import {menuFacts,retiredFood} from './baner-menu-facts.js';
import {branchUpdates} from './baner-branch-updates.js';
import {addRestaurants} from './baner-restaurant-menus.js';
import {centreTenants} from './baner-tenants-centre.js';
import {middleTenants} from './baner-tenants-middle.js';
import {outerTenants} from './baner-tenants-outer.js';
import {publicWay,segment} from './baner-world.js';
import {roadExtent} from './baner-amar.js';

// The game's street coordinates are east and south in metres, independent of camera scale.
const origin=[18.5662296,73.7718478],east=105561.833,south=110686.936;
export const position=({lat,lon})=>[(lon-origin[1])*east,(origin[0]-lat)*south];
export const coordinates=([x,y])=>({lat:+(origin[0]-y/south).toFixed(7),lon:+(origin[1]+x/east).toFixed(7)});
export const amar=[17.9,-40.6];
export const separation=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const fold=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^\p{Letter}\p{Mark}\d]+/gu,' ').trim();
const key=s=>fold(s).replaceAll(' ','');
const today='2026-12-26';
const syngenta='https://www.syngenta.co.in/our-locations';
export const branchFacts=[
  ...centreTenants,...middleTenants,...outerTenants,
  {id:'ov-71da74a4-fad9-4149-8b22-fab43344541a',name:'Anura Wellness',kind:'spa',...coordinates([-38,-55]),
    aliases:['Anura Wellness Spa & Salon','Elvis Wellness Spa and Salon Baner','Elvis Spa'],address:'A-101, first floor, Baner Biz Bay, above CSB Bank, Baner',
    phone:'+918421444859',hours:Array(7).fill('10:30-21:00'),url:'https://anurawellness.in/spa-in-baner/'},
  {id:'front-smallwonderkidsclinic',name:'Small Wonder Kids Clinic',kind:'clinic',...coordinates([-33,-79]),
    address:'C-103, first floor, Baner Biz Bay, above Thorat Misal, Baner',
    hoursNote:'Monday to Saturday, 11 am to 1 pm and 6 to 9 pm. Check Sunday appointments with the clinic.',
    url:'https://www.practo.com/pune/clinic/small-wonder-kids-clinic-baner'},
  {id:'front-canarabank',name:'Canara Bank',kind:'bank',...coordinates([-35,-66]),
    address:'B wing, Baner Biz Bay, Survey 110/11/23, Aundh–Baner Road, Baner',
    url:'https://razorpay.com/ifsc-code/canara-bank/maharashtra/pune/baner-pune/CNRB0015338/'},
  {id:'front-statebankofindiaracpciii',name:'State Bank of India · RACPC III',kind:'bank',...coordinates([239,122]),
    aliases:['SBI RACPC III'],address:'Icon Tower, Survey 114/115, Baner Link Road, Baner',
    url:'https://sbi.bank.in/webfiles/uploads/files_2122/1504211646-FINAL%20RFP%20MAHARASHTRA.pdf#page=41'},
  {id:'n6116153824',name:'IndusInd Bank ATM',kind:'atm',aliases:['IndusInd ATM'],
    address:'Shop 103, first floor, plot B, Icon Tower, Baner Road',
    url:'https://www.indusind.com/content/dam/indusind-corporate/Other/ATM-List-for-Special-Needs-and-Persons-with-Disabilities.pdf#page=36'},
  {id:'w359719218',name:'Mindseed Preschool & Daycare',aliases:['Mindseed Balewadi'],
    address:'Survey 110/11/23, Mahalunge Road, opposite Xoriant IT Hub, Laxman Nagar, Baner',
    url:'https://mindseed.in/preschool/pune/'},
  {id:'w1389330265',name:'Central Pollution Control Board',aliases:['CPCB','CPCB Regional Directorate'],
    address:'Survey 110, Dhankude Multipurpose Hall, Baner Road, Baner',url:'https://cpcb.nic.in/upload/REGIONAL_DIRECTORATE.pdf#page=1'},
  {id:'front-ideas',name:'IDeaS',kind:'office',...coordinates([-243,-71]),aliases:['IDeaS Pune Technology Center'],
    address:'Third floor, Amar Megaplex, Survey 110, plot 11/24, Baner Road',phone:'+912066002000',url:'https://ideas.com/about/locations/'},
  {id:'front-sodaleslabsindia',name:'Sodales Labs India',kind:'office',...coordinates([-243,-71]),aliases:['Sodales Solutions'],
    address:'Fifth floor, Amar Megaplex, above DMart, Laxman Nagar, Baner Road',
    phone:'+919923421188',url:'https://sodalessolutions.com/book-demo/'},
  {id:'w1462856902',name:'Greystone',aliases:['Tremont Greystone','Grey Stone'],address:'Baner Road, Veerbhadra Nagar, Pune',
    url:'https://tremontcorp.com/greystone'},
  {id:'w1389330294',name:'45 Baner Street Raichandani',aliases:['45 Baner Street','Raichandani 45 Baner Street'],
    url:'https://raichandanigroup.com/project/45-baner-street/'},
  {id:'front-aspirations',name:'Aspirations',kind:'commercial',...coordinates([106.8,32.2]),
    aliases:['Sanskriti Aspirations'],address:'Sanskriti Aspirations, Baner Road, Pune',url:'https://www.thebrainyinsights.com/contact/'},
  {id:'front-syngentaglobalcapabilitycenter',name:'Syngenta Global Capability Center',kind:'office',...coordinates(amar),
    aliases:['Syngenta GCC'],address:'Office 102 and third floor, Amar Paradigm, Baner Road, Pune',url:syngenta},
  {id:'ov-6224a6bb-e394-4a09-b3f3-47c1bff7a07e',name:'Acutus Business Advisors LLP',kind:'office',
    address:'101, Vasundhara Pride, near Daffodils School, Laxman Nagar, Balewadi',phone:'+917414999070',url:'https://acutus.in/'},
  {id:'ov-d106fc5c-a450-4f82-973a-f4d3ba64ac50',name:'Treebo Trip Ivy Stays',kind:'hotel',
    address:'Plot 2, Survey 22/2/19, Lane 5, behind Crosswinds Society, Laxman Nagar, Baner',
    url:'https://www.tripadvisor.co.uk/Hotel_Review-g297654-d21294103-Reviews-Treebo_Trip_Ivy_Stays_Baner-Pune_Pune_District_Maharashtra.html'},
  {id:'ov-77f44f5b-9a4b-4b7a-8d2f-8c81cbc22871',name:'Eurolittles Preschool and Day Care',kind:'kindergarten',
    address:'Lane between Exoria Business Centre and Modi Square, Laxman Nagar, Baner',
    hoursNote:'Preschool Monday to Friday. Daycare Monday to Saturday, 9 am to 7 pm.',
    url:'https://www.proeves.com/maharashtra/pune/baner/daycare-baner/eurolittles-preschool-and-day-care-12719'},
  {id:'w359770208',name:'Baner Biz Bay',aliases:['Biz Bay'],address:'110/11/23, Laxman Nagar, Baner Road',
    url:'https://properties.cityinfoservices.com/baner-biz-bay-baner-pune/7u962ux/pjd'},
  {id:'w359931897',name:'Shriniwas Enclave',aliases:['Shrinivas','Shriniwas'],
    address:'Survey 110/11, DP Road, near DMart, Baner',url:'https://sanctushealthcare.com/contact/'},
  // Auto Casaa lists plot 108. The Chinar CHS address is also recorded at
  // https://www.tofler.in/auto-casa-private-limited/company/U50400PN2021PTC204925
  {id:'ov-4a41ec88-18ad-4970-9150-a4fabc89c6c5',name:'Auto Casaa',aliases:['Auto Casa'],kind:'car',
    address:'Ground and first floor, Chinar CHS, Survey 108/1B, Balewadi High Street, Baner',
    url:'https://in.linkedin.com/company/autocasaa'},
  {id:'ov-65f67f0c-7d80-4e55-b4bf-3d6dee6760fa',name:'Vivero International Pre-school & Child Care',kind:'kindergarten',
    aliases:['Vivero Balewadi','Vivero International Pre-school & childcare, Balewadi - Pune'],
    address:'Commercial building E, Chinar CHS, Survey 108/1B, opposite Netsurf, Baner Road',
    url:'https://www.uniapply.com/school/vivero-international-pre-school-and-child-care-balewadi-pune/'},
  {id:'n13418325180',name:'Bank of Baroda',address:'110/11, Unecha Estate, Baner–Mahalunge Road, Pune',
    hours:[...Array(6).fill('10:00-16:00'),''],closedSaturdays:[2,4],hoursNote:'Closed on the second and fourth Saturdays.',
    url:'https://bankofbaroda.bank.in/locate-us/branches/maharashtra/pune/baner-mahalunge-road/dbbane'},
  {id:'n10278685997',name:'Ola Electric Store',aliases:['Ola','Ola Experience Centre'],
    address:'Icon Tower, Baner–Aundh Road, Pune',phone:'+918068964050',hours:Array(7).fill('10:00-20:30'),
    url:'https://www.olaelectric.com/find-ola-dealer/electric-scooters-in-pune/Baner'},
  {id:'n13706671673',name:'7A Detailing',aliases:['7A Dettailing'],kind:'car_wash',
    address:'Survey 114/1, Veerbhadra Nagar Road, Baner',phone:'+918481002900',
    hours:[...Array(5).fill('08:00-20:00'),'09:00-19:00','09:00-21:00'],url:'https://www.7adetailing.com/contact'},
  {id:'n13706671656',name:'Sanctus Healthcare',aliases:['Sanctus Care'],address:'Shriniwas Enclave, Survey 110/11, DP Road, near DMart, Baner',
    hours:[...Array(6).fill('10:00-19:00'),'10:00-14:00'],hoursNote:'Contact hours. The nursing centre operates around the clock.',
    phone:'+918380087093',url:'https://sanctushealthcare.com/contact/'},
  {id:'ov-7a120bb4-cbd4-484e-b1e1-24c1d420598b',name:'Dr Vinayak Ghanate',
    address:'Manipal Hospital, Veerbhadra Nagar Road, opposite DMart, Baner',url:'https://drvinayakghanate.com/contact/'},
  {id:'ov-badef332-e0d2-4822-887c-ab900ce3aeb1',name:'Dr. Sumitz Orthopedic & Physiotherapy Clinic',kind:'clinic',
    aliases:['Dr. Sumitz Clinic Orthopedic Physio Xray','Sumitz Clinic','Sumitz Physiotherapy Centre'],
    address:'First floor, Krishna Avenue, above Domino’s, opposite DMart, Baner',
    hoursNote:'Monday to Saturday, 9 am to 9 pm. Sunday by appointment.',
    phone:'+919545559434',url:'https://www.drsumitz.com/contact-us'},
  {id:'ov-d7790111-84fa-43c2-9015-7c47b6243def',name:'House of Tooth',kind:'dentist',
    address:'202, Yugal Parnavi, Lane 4, Laxman Nagar, Baner',phone:'+917019602137',
    hours:[...Array(6).fill('10:00-20:00'),'10:00-15:00'],url:'https://houseoftooth.in/'},
  {id:'ov-98ad763e-8be8-4147-ad45-b45e0f71bf2b',name:'Glow Skin Laser Hair Clinic',kind:'clinic',
    address:'Krishna Avenue, opposite DMart, Baner',url:'https://www.glowskinlaser.com/contact-us/'},
  {id:'ov-9ebc9a29-ccb3-45fd-8ec7-d028d6f44b27',name:'Fortune Business Insights',kind:'office',
    address:'Office A, ninth floor, Icon Tower, opposite KFC, Baner',url:'https://www.fortunebusinessinsights.com/contact-us'},
  {id:'n13920500449',name:'Komax',kind:'office',aliases:['Komax Software Development Center'],
    address:'Fifth floor, iSprout Greystone, Baner Road, Veerbhadra Nagar, Baner',
    url:'https://www.komaxgroup.com/en/about-komax/contacts-and-locations'},
  // Overture 5c9f87ee-37bd-4c0e-add4-47c9935b237a locates the same studio in Lane 5.
  // The newer source has the matching address and contact but pins it on Baner Road.
  {id:'ov-f1f64ade-3857-438e-b531-6e16b7da8fb4',name:'Kalyani Yoga',kind:'fitness_centre',lat:18.5691512,lon:73.7702369,
    address:'Row house 1, Shubhamkaroti Lane 5, behind DMart, Laxman Nagar, Balewadi',
    url:'https://www.whatshot.in/pune/kalyani-yoga-pune-v-163229'},
  {id:'ov-1e7a5df9-4d99-48d9-8e08-7b3f9991ba51',name:'Parihar Furniture',aliases:['Sleepwell','Sleepwell Parihar Furniture'],kind:'furniture',
    address:'Shop 2, opposite SBI, near KFC, Baner–Mahalunge Road, Baner',
    url:'https://in.infoaboutcompanies.com/Catalog/MH/Pune/Furniture-Shop/PARIHAR-FURNITURE'},
  {id:'ov-b81a1ba9-1c82-45bb-b80d-b55937a682b5',name:'Emirus',kind:'commercial',aliases:['Emirus Wing G'],
    address:'Survey 107, Baner Road, Baner',url:'https://gmkgroup.co.in/post%20ec%20report%20for%20june%202022.pdf#page=1'},
  {id:'ov-367f6158-8caa-42a1-b060-6e3c763aecdb',name:'Pyramid Axis',kind:'commercial',
    address:'Survey 112/1/2, behind Croma, Veerbhadra Nagar, Baner',url:'https://www.pyramidlifestyle.com/contact-us.html'},
  {id:'local-krishna-avenue',name:'Krishna Avenue',kind:'commercial',...coordinates([-278.5,-14.3]),
    address:'Opposite DMart, Veerbhadra Nagar, Baner',url:'https://www.drsumitz.com/contact-us'},
  {id:'local-modi-square',name:'Modi Square',kind:'commercial',...coordinates([-6.7,-288.2]),
    address:'Sai Chowk Road, opposite Emirus, Baner',url:'https://www.district.in/dining/pune/maratha-samrat-baner'},
  {id:'w359809155',name:'FabHotel Kohinoor Residency I',aliases:['Hotel Kohinoor Residency','Kohinoor Residency'],
    address:'Plot 3, Survey 110/11, behind Techlead, Baner Road',
    url:'https://www.makemytrip.com/hotels/fabhotel_kohinoor_residency_i_nr_dmart_baner-details-pune.html'},
  {id:'front-drnaiduhospital',name:'Dr Naidu Hospital',aliases:['PMC Naidu Hospital'],kind:'hospital',
    ...coordinates([249.9,-147.5]),address:'Near Balewadi High Street, Baner, Pune',
    url:'https://www.punekarnews.in/pune-dengue-cases-near-2025-levels-naval-kishore-ram-reviews-preparedness-at-dr-naidu-hospital/'},
  {id:'front-mylabdiscoverysolutions',name:'Mylab Discovery Solutions',kind:'office',...coordinates(amar),
    address:'Fifth floor, Amar Paradigm, Survey 110/11/3, Baner Road',url:'https://mylabglobal.com/support/'},
  {id:'front-flytbaselabs',name:'FlytBase Labs',aliases:['FlytBase'],kind:'office',...coordinates(amar),
    address:'701, seventh floor, Amar Paradigm, Baner Road',url:'https://in.linkedin.com/company/flytbase'},
  {id:'front-315workavenue',name:'315Work Avenue',aliases:['315 Work Avenue'],kind:'coworking_space',...coordinates(amar),
    address:'Amar Paradigm, Baner Road',url:'https://315workavenue.com/coworking-office-space-pune/'},
  {id:'front-digicloud',name:'digiCloud',kind:'office',...coordinates([103,66]),
    address:'301, third floor, Aspirations, Baner Road',url:'https://digicloudsolns.com/contact-digicloud-salesforce-partner-in-baner-pune/'},
  {id:'front-workflobyoyo',name:'Workflo by OYO',kind:'coworking_space',...coordinates([239,122]),
    address:'702, seventh floor, Icon Tower, Baner Road',url:'https://www.innov8.work/coworking-space/pune/icon-tower--5e3bee69f715a600011f243a/'},
  {id:'front-isprout',name:'iSprout',kind:'coworking_space',...coordinates([201,146]),
    address:'Tremont Greystone, Baner Road',url:'https://isprout.in/office/grey-stone/'},
  {id:'n13767096893',name:'Snitch',kind:'clothes',address:'Shop 11, Amar Business Zone, Baner Road',
    url:'https://www.snitch.com/store-near-me/baner-pune-411045',hours:Array(7).fill('11:00-22:00')},
  {id:'n13706671659',name:'ONP Silver Homes',aliases:['Silver Homes'],kind:'social_facility',
    address:'Survey 110/11, behind Way Down South, near DMart, Baner',url:'https://onpsilverhomes.com/contact-us-2/'},
  {id:'n13418325166',name:'Traya Hairloss Solutions',aliases:['Traya','Traya Baner'],address:'Mitranagar Colony, Baner Road',
    hours:Array(7).fill('10:00-22:00'),url:'https://traya.health/pages/centres'},
  {id:'n13461268165',name:'0 to 9 Women’s Care & Fertility Center',
    address:'Unity Commercial, near KFC, Veerbhadra Nagar, Baner Road',hours:Array(7).fill('00:00-24:00'),
    hoursNote:'The centre lists 24-hour access. Call for consultation times.',url:'https://drrashmibhamare.com/contact'},
  {id:'ov-8ef0cd1e-bc67-4d8a-8856-48cb382b26ac',name:'Treebo Kuval Inn',aliases:['Kuval Inn'],
    address:'Enzigma HQ2 Lane, Veerbhadra Nagar, Baner',url:'https://www.treebo.com/hotels-in-pune/treebo-kuval-inn-baner-4076/'},
  {id:'w1389631779',name:'Treebo Sumati Baner',address:'Survey 11/11/2, Baner–Mahalunge Road, beside Syngenta, near DMart',
    url:'https://www.treebo.com/hotels-in-pune/treebo-sumati-baner-baner-2654/'},
  {id:'ov-95b8a206-b427-464f-9718-4993073e3412',name:'Townhouse 1237 Balewadi',address:'23/6B, Laxman Nagar, Balewadi',
    url:'https://www.oyorooms.com/213623/'},
  {id:'ov-689b6bcd-0577-46f2-837d-b82f49b7faab',name:'Crane Worldwide Logistics',kind:'office',lat:18.5726974,lon:73.7713438,
    address:'Unit 710, seventh floor, Building B, Nandan Pro Biz, Balewadi',hours:[...Array(5).fill('09:00-17:00'),'',''],
    url:'https://www.craneww.com/locations/india/pune'},
  {id:'ov-dfa86629-d616-4883-b781-11dac48ce104',name:'Neo Plant Advance Hair and Skin Clinic',
    aliases:['Neo Plant Hair Clinic'],address:'306, third floor, Altus, Sai Chowk Road, Balewadi High Street',
    lat:18.5723333,lon:73.7705964,url:'https://neoplanthairclinic.com/contact/'},
  {id:'ov-86fab55b-c0b8-41b3-a9cd-bdaebd070b3a',name:'DENTOkraft',kind:'dentist',lat:18.571699,lon:73.770936,
    address:'First floor, Sneh Symphony, Laxman Nagar, Balewadi',hours:[...Array(6).fill('09:00-20:00'),''],
    url:'https://dentokraft.in/about.html'},
  {id:'n7207627096',name:'KTM Husqvarna Baner',aliases:['KTM','Husqvarna Baner'],kind:'motorcycle',
    address:'Balewadi High Street, Baner',url:'https://www.ktm-husqvarna-baner.com/'},
  {id:'front-lenskartbalewadi',name:'Lenskart Balewadi',kind:'optician',lat:18.5721111,lon:73.7749161,
    address:'Shop 1, Park Grandeur, Laxman Nagar, Balewadi High Street',
    url:'https://www.lenskart.com/stores/lenskart-com-balewadi-banner-baner-pune-479048/home'},
  {id:'w359567758',name:'Aurum Avenue',kind:'commercial',address:'Survey 109/4, Balewadi High Street, Baner',
    url:'https://property.jll.co.in/listings/aurum-avenue-survey-no-109-4-near-bharti-vidhyapith-schoolbalewadi-high-street-baner'},
  {id:'w1389359453',name:'One West',kind:'commercial',address:'One West, Balewadi High Street, Baner',
    aliases:['OneWest','One West Commercial Building'],url:'https://www.panditjavdekar.com/projects/one-west/'},
  {id:'local-spacia-one-west',name:'Spacia Workspace · One West',kind:'coworking_space',lat:18.566816,lon:73.7759012,
    aliases:['Insspire Coworking One West','Spacia Workspace Balewadi'],
    address:'Floors 8 and 10, One West, Balewadi High Street',url:'https://www.spaciaworkspace.com/our-locations/'},
  {id:'ov-c076e530-dfe0-4029-b676-d883e04780a2',name:'WanderTrust',kind:'travel_agency',
    aliases:['WanderTrust - Trip Planner'],address:'MVMP Spark, near Balewadi High Street, Balewadi Phata, Baner',
    url:'https://wandertrust.in/contact-us/'},
  {id:'n12861335419',name:'IDFC FIRST Bank · Balewadi',kind:'bank',aliases:['IDFC Bank','IDFC First Bank'],
    address:'Ground floor, Royal Space, opposite My World Society, Balewadi High Street',
    url:'https://razorpay.com/ifsc-code/idfc-first-bank/maharashtra/pune/pune-balewadi-branch/IDFB0041433/'},
  {id:'local-solitaire-baner',name:'Solitaire Business Hub',kind:'commercial',...coordinates([521,-20]),
    aliases:['Solitaire Business Hub 1','Solitaire Business Hub Baner','Solitare Business Hub'],
    address:'Survey 121/1A/2/1, Balewadi High Street, Baner',
    url:'https://properties.cityinfoservices.com/solitaire-business-hub-baner-baner-pune/j5uyarv/pjd'},
  {id:'local-aromica-cummins',name:'Caffee Aromica · Cummins',kind:'cafe',lat:18.57006,lon:73.77504,
    address:'Survey 17/1/1/1, opposite Cummins, Balewadi High Street',cuisine:'Coffee',
    aliases:['Caffe Aromica','Cafe Aromica Cummins','Caffee Aromica Balewadi'],url:'https://caffeearomica.com/',
    hours:Array(7).fill('08:00-03:00'),phone:'+918055683334'},
  {id:'ov-83fc5d9e-0a24-40d0-8988-4d25a9fc209b',name:'The Sleep Company',kind:'furniture',
    aliases:['The Sleep Company Experience Store - Baner'],address:'Shop 2, Solitaire Business Hub, Balewadi High Street, Baner',
    url:'https://thesleepcompany.in/pages/mattress-store-in-pune'},
  {id:'front-alten',name:'ALTEN',kind:'office',...coordinates(amar),
    aliases:['Expert Global Solutions','Expert Global Solutions (An ALTEN Company)'],
    address:'Second floor, Amar Paradigm, 110/11/3, Baner Road',url:'https://www.alten-india.com/'},
  {id:'local-machutattoos',name:'Machu Tattoo & Piercing Studio',aliases:['Machu Tattoos Baner'],
    kind:'tattoo',lat:18.566356,lon:73.7713448,address:'Sixth floor, Ellora Pride, 110/11, Baner Road',
    phone:'+919659959593',hours:[...Array(4).fill('10:00-22:00'),...Array(3).fill('08:00-23:30')],
    hoursNote:'Message ahead for an artist appointment.',url:'https://machutattoos.com/best-tattoo-artist-in-baner-pune/'},
  {id:'local-amtoam',name:'AM To AM Salon Baner',kind:'salon',lat:18.5663225,lon:73.7723448,
    address:'Bungalow 2, Plot 4, beside Serenade, behind Fabindia, Baner',phone:'+919955220038',
    hours:Array(7).fill('11:00-20:00'),url:'https://www.dealsnearby.in/discover/beauty-and-wellness/am-to-am-salon-baner-0038',
    hoursUrl:'https://www.google.com/maps/place/AM+To+AM+Salon+Baner/@18.5667857,73.771366,19z/data=!4m6!3m5!1s0x3bc2bf599cce7d45:0xd5982020c39046d6!8m2!3d18.5663225!4d73.7723448!16s%2Fg%2F11yrnmq11k'},
  {id:'local-organicindia',name:'Organic India Store',kind:'shop',...coordinates([38,26]),phone:'+918037762767',
    address:'Avenue Imperia, Survey 110/11/2, Baner Road',
    url:'https://store.organicindia.com/organic-india/pune/baner/organic-india-store-in-baner-pune--c393db8b-1cd2-434a-81fb-31057f77f8b7/home'},
  {id:'local-hastens',name:'Hästens Pune',kind:'furniture',lat:18.5663414,lon:73.7712179,
    address:'Inside Zeqon, showroom 2, Prime Business Bay, Baner Road',phone:'+918007507507',
    hours:[...Array(6).fill('11:00-19:00'),''],url:'https://www.hastens.com/en/retail/india/Pune/jPrimeBusinessBay'},
  {id:'local-exicom',name:'EXICOM Charging Station',kind:'charging_station',lat:18.5672759,lon:73.7718907,
    aliases:['EV charging Laxman Nagar'],address:'HQ8C+WQ6, Laxman Nagar, Baner',
    url:'https://evsaathi.in/listing/e91b6e8f-7eb3-4a99-944e-c6f70d2462af'},
  {id:'local-taiso',name:'Taiso Fitness Baner',kind:'fitness_centre',lat:18.5659314,lon:73.7734711,
    aliases:['Taiso gym'],address:'Baner Road, beside FabHotel Imperio, opposite The Rustle Nest',
    hours:Array(7).fill('00:00-24:00'),phone:'+917718845104',url:'https://taisoindia.com/gym-baner-pune.php'},
  {id:'local-kidzee',name:'Kidzee Baner Preschool',kind:'kindergarten',lat:18.5661178,lon:73.7732557,
    address:'Shree Vihar, by Satej Hotel, opposite Rajyog Colony, Baner',
    hours:[...Array(5).fill('09:00-18:00'),'10:00-13:30',''],url:'https://www.kidzee.com/best-preschool-in-pune',
    hoursUrl:'https://www.google.com/maps/place/Kidzee+Baner+Preschool/@18.5661178,73.7732557,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2bfbf5e38917d:0x55324a0653fe5c2e!8m2!3d18.5661178!4d73.7732557!16s%2Fg%2F11l35pd16g'},
  {id:'local-enzigma',name:'Enzigma Solutions LLP',kind:'office',lat:18.5644314,lon:73.7712608,
    aliases:['Enzigma HQ2'],address:'104, Enzigma HQ2, Veerbhadra Nagar, off Baner Road',
    phone:'+918448843694',hours:[...Array(5).fill('09:30-19:00'),'',''],url:'https://www.enzigma.com/contact-us/'},
  {id:'local-pandharpuri-office',name:'Pandharpuri Chai',kind:'office',lat:18.567426,lon:73.7655741,
    address:'Office 102, B Wing, Pride Prakalap, near Orchid Hotel, Baner',
    url:'https://pandharpurichai.com/contact-me.php'},
  {id:'ov-aee37909-b2c8-49ef-9e39-537011f79daf',name:'Nova IVF',kind:'clinic',...coordinates([-52,-12]),
    aliases:['Nova IVF Fertility Center'],address:'Fifth floor, Ellora Pride, Baner Road',
    url:'https://www.novaivffertility.com/ivf-centre/pune'},
  {id:'front-femcarefertility',name:'Femcare Fertility',kind:'clinic',...coordinates([38,26]),
    address:'Second floor, Avenue Imperia, Baner Road',phone:'+919967050566',
    hours:[...Array(6).fill('09:00-18:00'),''],url:'https://www.femcarefertility.com/ivf-centers/ivf-center-in-pune-baner'},
  {id:'local-vcn-imperia',name:'VCN Coworking',aliases:['VCN Coworking Space · Avenue Imperia'],kind:'coworking_space',
    ...coordinates([38,26]),address:'301–303, Avenue Imperia, above Fabindia, Baner Road',
    url:'https://coworkingers.com/india/maharashtra/pune/baner/vcn-co-working-space/'},
  {id:'ov-4a75fc63-a6cc-493e-89ec-cfc76c49efbd',name:'MOC Cancer Care',kind:'clinic',
    aliases:['M | O | C Cancer Care & Research Centre'],address:'Sixth floor, Pride Gateway, above Croma, Baner Road',
    url:'https://www.mocindia.co.in/our-centers/Baner'},
  {id:'ov-d979f96f-a6bb-4692-bbaf-711568e61f6d',name:'INSD',kind:'college',...coordinates([-145,-47]),
    aliases:['International School of Design','INSD Pune Baner Balewadi'],address:'First floor, Unecha Estate, above Bank of Baroda, Baner Road',
    url:'https://insdpunebaner.com/contact-us/'},
  {id:'ov-5918475c-48a6-4aae-8618-7d3e620c673b',name:'Benecare Hospital',kind:'hospital',...coordinates([543,256]),
    aliases:['Benecare Superspeciality Hospital'],address:'Floors 1–4, SK Business Park, Ganraj Chowk, Baner Road',
    url:'https://benecarehospital.com/contact/'},
  {id:'local-benecare-ivf',name:'Benecare IVF',kind:'clinic',...coordinates([538.7,247.7]),
    address:'Benecare Hospital, SK Business Park, Ganraj Chowk, Baner Road',
    url:'https://benecarehospital.com/ivf-treatment/'},
  {id:'ov-1fd7645f-91bf-4ad5-9611-466fe76aedca',name:'Kargar Facility Services',kind:'office',...coordinates([316,195]),
    address:'301–302, Unity Commercial, Baner Road',url:'https://magicpin.in/Pune/Veerbhadra-Nagar/Home-Improvement/Kargar-Facility-Management/store/1a7c998'},
  {id:'ov-e53e3929-d20c-479a-9e4d-e4ecc8b2ae10',name:'Saafa Banquets',kind:'events',
    address:'Sai Chowk Road, Laxman Nagar, Balewadi High Street',url:'https://in.bookmyshow.com/explore/c/venues/saafa-banquets-pune/jrlk'},
  {id:'w359567759',name:'Amar Paradigm',kind:'commercial',...coordinates(amar),address:'110/11/3, Baner Road, Pune 411045',url:syngenta},
  {id:'n13418738392',name:'Syngenta India',address:'Amar Paradigm, 110/11/3, Baner Road',url:syngenta},
  {id:'n13706671662',name:'Zeqon',kind:'shop',address:'Showroom 2, Prime Business Bay, Baner Road',url:'https://zeqon.co/contact-zeqon/'},
  {id:'local-cloud-intellect',name:'Cloud Intellect',kind:'office',...coordinates([-35,-66]),
    address:'306, third floor, Baner Biz Bay, Laxman Nagar',url:'https://cloudintellect.in/contact'},
  {id:'local-nilons',name:'Nilon’s',kind:'office',...coordinates([-35,-66]),
    address:'Sixth floor, Baner Biz Bay, opposite Syngenta',url:'https://www.nilons.com/contact-us'},
  {id:'front-theboardroom',name:'The Boardroom',kind:'coworking_space',...coordinates([-65,41]),
    address:'Ninth floor, Pride Gateway, Baner Road, Pune 411045',url:'https://theboardroom.in/contact/',
    hours:[...Array(5).fill('10:00-19:00'),'',''],hoursNote:'Managed office hours. Contact the location about access.',
    hoursUrl:'https://www.qdesq.com/brand/the-boardroom-managed-office-space/baner-pune-pun375',
    amenities:['Wi-Fi','Parking'],amenitiesUrl:'https://theboardroom.in/pune-coworking/'},
  {id:'ov-584be831-d501-4f56-b382-dab99aa7480d',name:'Ellipsa Fitness Studio',kind:'gym',
    address:'Modi Square, Sai Chowk Road, Laxman Nagar',hours:[...Array(6).fill('07:00-20:30'),'11:00-18:00'],
    hoursUrl:'https://pagenearby.com/pune/baner/ellipsa-fitness-studio/'},
  {id:'ov-d5edbdb9-0518-4d0b-9278-8fa5763c7ecb',name:'Bajaj Finance Limited',
    address:'Upper ground floor, Ellora Pride, Baner Road, opposite Croma',
    url:'https://nearme.bajajfinserv.in/investments/bajaj-finance-fixed-deposit-investment-company-baner-pune-172617/Home'},
  {id:'ov-c0748b7f-c94a-4009-a2eb-c172a0a2a346',name:'Marvex Fitness Baner',kind:'gym',
    address:'Sixth floor, 45 Baner Street, above Atithi, opposite DMart',url:'https://www.marvexfitness.com/index.html'},
  {id:'ov-b9b92fef-2f4d-4dbe-8b67-7611d5e8797d',name:'CrelioHealth',kind:'office',
    address:'Eighth floor, Baner Biz Bay, near Croma',url:'https://creliohealth.com/contact-us/'},
  {id:'n13602828672',name:'Wooden Street',kind:'furniture',address:'Showroom 2, stilt floor, Golden Empire, Baner Road',
    hours:Array(7).fill('10:00-22:00'),url:'https://www.woodenstreet.com/furniture-store-baner-pune'},
  {id:'n10692810830',name:'CSB Bank',address:'A/1, upper ground floor, Baner Biz Bay',phone:'+918045952519',
    hours:[...Array(6).fill('09:30-16:00'),''],closedSaturdays:[2,4],hoursNote:'Closed on the second and fourth Saturdays. Cash counter closes at 3:30 pm.',
    url:'https://branch.csb.bank.in/csb-bank-ltd-baner-banks-baner-pune-299399/Home'},
  {id:'n6116153862',name:'Croma',kind:'electronics',address:'Ground floor, Pride Gateway, Baner Road',url:'https://store.croma.com/croma-baner-electronics-retail-and-repair-shop-baner-pune-263525/Home'},
];
// BANER-REFERENCES.md documents the current Emirus façades, Baner Biz Bay and
// other authored entrances. Old pins in this block are still in the OSM export.
const retired=new Set(['n6116153828','n6116153829','n6116153830','n670298363','n6116153826',
  'n6128879920','n6128879921','n6116153848','n13597514623','w1122248412',
  'ov-30d172be-0cb3-493a-afa5-5add4b5b78ac', // former Cabaret at Aspirations
  'ov-0d6f9487-ce0e-4295-bd1e-075ebd854a8c', // Crystal Kia is at Axis Centra, 1 km south, opposite Bitwise
  'ov-11a4e39c-c733-4a41-9276-8cd399c9e8c9', // OYO 45843 is in Indore
  'ov-4f5116b6-e466-4e4d-82e5-6a3ffed1e1c0', // Pepperfry moved to Trident Business Centre
  'ov-5bdb6fda-bd4b-4c81-963a-2f0bae7e87cb', // Royal Vatika, Balewadi Gaon https://www.practo.com/pune/clinic/dentheal-family-dental-care-balewadi
  'ov-65799377-51e1-419d-84a7-c51c9905971b', // First Five, Pallod Farm https://www.edufrog.in/schools/first-five-preschool-pune-p65ahdcew.html
  'ov-9f0d94fe-12c7-4ca0-9492-971e67961095', // Decent Homes, Ganraj Chowk https://www.drrajeshdhakeurologist.com/contact-us/
  ...retiredFood.map(p=>p.id)]);
const displayNames={
  n10692796478:'Axis Bank ATM',
  'w1389330272':'Serenade Royale','w359935319':'FabHotel Imperio',
  'ov-7991c52b-947e-4926-a740-b60f3fd58bc7':'Dr Batra’s',
  'ov-c48aac9a-77b6-4978-9436-656b7bfb09b0':'Tata AIA Life Insurance',
  'ov-e40bf336-50df-4edc-8684-e82a065b98e0':'VCN Coworking Space · Amar Business Zone'
};
const streetAliases={
  'Café Natural':'Coffee kiosk','Ola Electric Store':'Ola',
  'P. N. Gadgil':'P. N. Gadgil Exclusive',
  'Vishal Xerox & Stationery Flex Printing & Led Board':'Vishal Xerox','Subway':'Subway Balewadi',
  'Third Wave Coffee · Baner':'Third Wave Coffee Roasters','Benecare Hospital':'Benecare Superspeciality Hospital',
  'KTM Husqvarna Baner':'KTM',
  'Crompton Signature Studio - Sharman Enterprises':'Crompton','Lakmé Salon':'Lakmé Salon Balewadi',
  'Habibs Hair and Beauty salon':'Habibs Balewadi',
  'We Idliwale Mini':'We Idli Wale',"Thorat's Barbeque Misal":'Thorat’s Baarbeque Misal',
  'Taste of Indore':'A Taste of Indore','Bank of Baroda':'Bank of Baroda · Unecha Estate',
  'FabHotel Gargi Inn':'Gargi Inn','Airawat Furniture and Handicraft':'Airawat Handicraft'
};
// A node and its footprint or an older trading name can describe one place.
// Preserve old share links. Bus stops on opposite pavements stay separate.
const sameAddress={
  'ov-b3f60a2c-4cbf-4a8f-aae7-01a4431a3f6f':'ov-4a41ec88-18ad-4970-9150-a4fabc89c6c5', // Chinar CHS, not Chinar Garden
  'front-anurawellness':'ov-71da74a4-fad9-4149-8b22-fab43344541a', // Elvis and Anura share suite A-101 and the same phone
  'ov-990444a0-d865-4d65-94b9-dee64c3373b3':'w359809155',
  'ov-d11aa414-4968-40d8-bb0b-3ff567105746':'n7207627096',
  'ov-5918475c-48a6-4aae-8618-7d3e620c673b':'n9403075422',
  'ov-ebdddf88-52f7-45f0-943d-d7739e35b44f':'n12861335429',
  'w1149385916':'n12861335419',
  'front-pngadgilexclusive':'n13461268169',
  'ov-41428958-79b4-418d-841f-91f41c5fd2ef':'n13597514620',
  'ov-48ddde3a-d073-437b-84ac-48d4a1765685':'n13767096891',
  'ov-ba8d5464-42cc-4bfc-97d2-64cb2ccd3517':'n6113451228',
  'w1414290416':'n10010729790','w1481769133':'n13647113368',
  'front-novaivf':'ov-aee37909-b2c8-49ef-9e39-537011f79daf',
  'front-insd':'ov-d979f96f-a6bb-4692-bbaf-711568e61f6d',
  'ov-dcc24399-81e8-49b2-bbc3-0162c9370d78':'w359935319',
  'ov-91aef379-5684-44ce-9eb2-2ab3015376b3':'n13920500464',
  'ov-356a2926-f1e9-4b0e-962b-4c98d672d662':'n13920500464',
  'ov-83d803a7-968d-45fa-a1e9-a0d2c42fa05b':'ov-e53e3929-d20c-479a-9e4d-e4ecc8b2ae10',
  'ov-d7265fd3-828d-43a6-b10c-213cda8fdd9d':'ov-086d189d-1976-4734-bdba-d53dc8281afd',
  'ov-8f7c5bcc-31d2-474d-a41c-aa30fe921fab':'ov-66ec9a7a-86d7-470a-89a9-2d692aaeb5cf',
  'ov-09442cd9-8a3a-44ce-85c5-7d73dd8c0fdb':'ov-4e357514-0400-4ab8-92ee-5dcb8e7b602b',
  'ov-e62b337c-4755-4912-bcf1-6e07a4ddb611':'n6113753532',
  'ov-3df971b7-4f93-4a47-b3c1-b619fbdbd019':'n10278530164'
};
// A null block marks a street counter or a stop independent of the closest
// building. Address centroids can fall just inside the neighbouring plot.
const inBuilding={
  // Shared Chinar CHS site opposite Emirus. Both published pins are walkable.
  // The commercial infill is for grouping, without claiming a specific door.
  'ov-4a41ec88-18ad-4970-9150-a4fabc89c6c5':[903804456556],
  'ov-65f67f0c-7d80-4e55-b4bf-3d6dee6760fa':[903804456556],
  'local-exoria-business-centre':[1389631745,[7.5,-260.5]],
  'local-krishna-avenue':[1122248413,[-282,-33]],
  'local-modi-square':[358553556965,[-8,-279]],
  'front-drnaiduhospital':[1389359455,[223.7,-147]],
  'ov-8b62ed70-da3d-4c7e-b139-c3da2e29b38d':[359935310,[180,27]], // The Rustle Nest, plot 5
  'ov-367f6158-8caa-42a1-b060-6e3c763aecdb':[1567159823,[-105,233]],
  'local-bob-atm-unecha':[359719270,[-144,-34]],
  'local-csb-atm-baner':[359770208,[-38,-55]],
  n6116153818:[359786462,[103,66]], // Dhande Lab, below the Aspirations offices
  'local-cafe-natural':[null,[-22,-99]],
  'local-taiso':[1389631780,[169.9,30]], // Opposite The Rustle Nest, north end of the gym
  'ov-1e7a5df9-4d99-48d9-8e08-7b3f9991ba51':[null,[229,158]], // Opposite SBI, not inside Icon Tower
  'ir-kxxba582ag':[null,[-35.1,-95.8]], // Ramsmruti, across the lane from Baner Biz Bay
  'ir-ay5vctbc7j':[null,[-36.8,-96.1]],
  'ir-zh5kr8t0dw':[null,[-31.4,-95.4]],
  'ir-ze8pcabzg5':[null,[-39,-96.8]],
  'ir-wn2t9p6jwb':[null,[128.2,86.5]],
  'ir-8h1c4t5pxd':[null,[-71.4,-262.9]],
  n6128879918:[null,[-66.7,3.1]], // Rajyog Society, opposite pavements
  n13418738391:[null,[-119.7,5.6]],
  n9825097761:[null,[-265.8,-50.5]],
  n13418325168:[1462856903,[133.5,88.5]],
  n13418325167:[1462856904,[141,91.3]],
  n13706671663:[654020977,[-74,-7]],
  n6116153861:[652379169,[-53.8,56.4]],
  n6116153824:[359567489,[250,122.6]],
  w359935318:[359935318,[-97,79]],
  w359809155:[359809155,[-142.6,-103.6]],
  w359935319:[359935319,[171.3,72.7]],
  'ir-batc0rp0vs':[359567713,[271,9]],
  'local-benecare-ivf':[1019511316,[538.7,247.7]],
  'n9403075422':[1019511316,[536.7,264]],
  'local-we-idliwale-barroom':[1389359453,[435.3,-76.4]],
  'local-hastens':[654020977,[-67,-6]],
  'n13706671675':[1462856918,[164,130]],
  'n13920500464':[1019511316,[538.7,247.7]],
  'local-annies-baner':[359786462,[103,66]],
  'w359719218':[359719218,[-63.8,-117]], // Mindseed, north entrance
  'front-theboardroom':[652379169,[-53.8,56.4]], // Pride Gateway office lobby
  'ov-3a6e329e-63b8-40fd-afdd-4d93f9972a81':[652379169,[-53.8,56.4]],
  'local-cloud-intellect':[359770208,[-35,-66]],
  'local-nilons':[359770208,[-35,-66]],
  'ov-b9b92fef-2f4d-4dbe-8b67-7611d5e8797d':[359770208,[-35,-66]],
  'n12307314917':[358553556965,[-8,-279]], // Modi Square, first floor
  'ov-584be831-d501-4f56-b382-dab99aa7480d':[358553556965,[-8,-279]],
  'ov-d5edbdb9-0518-4d0b-9278-8fa5763c7ecb':[652379168,[-45,-19]], // Ellora Pride
  'ov-6ed1ea6b-5702-4ae7-8916-ec61507a76a2':[359786407,[277,141]], // Shrileela Plaza
  'ov-d05ddda0-d6b2-4261-bc4d-adc9393ff323':[1389330294,[-208,-24]], // 45 Baner Street
  'ov-c0748b7f-c94a-4009-a2eb-c172a0a2a346':[1389330294,[-208,-24]],
  'ov-f787655e-235b-4b41-9b43-c9fba005c633':[668673535], // Balewadi High Street
};
const marked=[
  ['Crosswinds Society','apartments'],
  ['Golden Empire','commercial'],['Prime Business Bay','commercial'],['Emirus','commercial'],
  ['Pride Gateway','commercial'],['Canara Bank','bank'],['315Work Avenue','coworking_space'],
  ['Mylab Discovery Solutions','office'],['FlytBase Labs','office'],['ALTEN','office'],
  ['Small Wonder Kids Clinic','clinic'],['Anura Wellness','spa'],['La Chérie','bakery'],
  ['MystyQ Spa','beauty'],['Nova IVF','clinic'],['Femcare Fertility','clinic'],
  ['Antara Snacks','fast_food'],['Davangiri Loni Dosa','fast_food'],['PMPML Baner E-Bus Depot','bus_station'],
  ['HDFC Life','office'],['INSD','college'],['iSprout','coworking_space'],
  ['Dynamic Distributors','electronics'],['Kidz Avenue','clothes'],
  ['Ellora Pride','commercial'],['FlexifyMe','clinic'],['Aspirations','commercial'],
  ['Interior Company','office'],['digiCloud','office'],
  ['Syngenta Global Capability Center','office'],['Raichandani Galaxy','commercial'],
  ['Atithi Pure Veg','restaurant'],['IDeaS','office'],['Sodales Labs India','office'],
  ['Kool Look','salon'],['Keratis Clinic','clinic'],['Workflo by OYO','coworking_space'],
  ['Eureka Coworking','coworking_space'],['Kinghills Travels','travel_agency'],
  ['Orchid Towers','apartments'],['Serenade Royale','apartments'],
  ['Emirus garden','garden'],['Roll Ball & Skating','sports_centre'],['Pyramid Corporate Park','commercial'],
  ['State Bank of India · RACPC III','bank'],['P. N. Gadgil Exclusive','jewelry'],['Bello by Livspace','furniture'],
  ['Motion Education','school'],['Aavas Financiers','financial'],['Sangriya Developers','office'],
  ['Rubiscape','office'],['Inteliment House','office'],['Dental & Cosmetic House','dentist'],
  ['SK Business Bay','commercial'],['RentoMojo','furniture'],['CMT','office'],['Four Fountains De-Stress Spa','spa'],
  ['Drushya Productions & Studio','office'],['Jagdamba Traders','shop'],['Unique Shop','shop'],
  ['Gurugyan Academy','school'],['Arkule Costumes','clothes'],['Ear Nose Throat Clinic','clinic'],
  ['Panchshil IT Park','commercial'],['DermaBright','clinic'],['GIVA','jewelry'],['Sweet Palace','building'],
  ['Vastrakala','clothes'],['Scintillate Unisex Salon','salon'],['Panchshil Business Park West','commercial'],
  ['Amar Sadanand Tech Park','commercial'],['Pooja Super Mart','supermarket'],['Limelight','jewelry'],
  ['Solitario','jewelry'],['Clear Skin','clinic'],['Cut & Beard','salon'],['Finolex','electronics'],
  ['Maruti Mobile','mobile_phone_accessories'],['Sky View','building'],['Nandan PRO BIZ','commercial'],
  ['Lenskart Balewadi','optician'],['Ishwari Optical','optician'],['Titan Royal Time','watches'],['La Commercia','commercial'],
  ['Stats Rooftop Sports Lounge','pub'],['Paramhans Pure Veg','restaurant'],['Kolhapuri Khanaval','restaurant'],['Belgè','bakery'],
  ['Cream Stone','ice_cream'],['Toscano','restaurant'],['Tea Post','cafe'],['Merwans Cake Stop','bakery'],
  ['Bake Time Cake Shop','bakery'],['Cake Circle','bakery'],['Subhedar Biryani','restaurant'],
  ['The Momo Wala','fast_food'],['King Shawarma','fast_food'],['Raju Wadewale','fast_food'],
  ['Thecha Vadapav','fast_food'],['Chai Street','cafe'],['Bombay Chaap Corner','fast_food'],
  ['Jhakaas','restaurant'],['Shandar Momo','fast_food'],['S. Kumar Wadewale','fast_food'],['The High Street Chaap','fast_food']
];
export function groupFor(kind){
  if(['cafe','bakery','ice_cream','pastry','confectionery'].includes(kind))return 'Cafés';
  if(['fast_food','restaurant','pub','bar','food_court','caterer'].includes(kind))return 'Food';
  if(['optician','car_parts','copyshop','alcohol','butcher','mall','pet'].includes(kind))return 'Shops';
  if(['shop','supermarket','bicycle','clothes','convenience','car','electronics','furniture','watches','jewelry','toys','shoes','bag','interior_decoration','stationery','general','nuts','mobile_phone_accessories','motorcycle','retail','kiosk'].includes(kind))return 'Shops';
  if(['office','coworking_space','commercial','company','research'].includes(kind))return 'Work';
  if(['gym','fitness_centre','sports_centre','arts_centre','amusement_arcade','park','garden','community_centre','events','historic'].includes(kind))return 'Activities';
  return 'Services';
}
function sameBranch(a,b){
  if((a.kind==='atm')!==(b.kind==='atm'))return false;
  if(['bus_stop','bus_station','station','train_station'].includes(a.kind))return false;
  const x=key(a.name),y=key(b.name);
  if(!x||!y)return false;
  if(x===y)return true;
  if(a.kind==='commercial'||b.kind==='commercial')return false;
  return Math.min(x.length,y.length)>=4&&(x.startsWith(y)||y.startsWith(x));
}
function joinSources(){
  const rows=new Map(),alias=new Map();
  // Match the imports before removing retired branches. Otherwise a second
  // provider's stale copy can reappear as a separate restaurant.
  for(const item of osmPlaces){
    rows.set(item.id,{...item,osm:item.id,sourceDate:osmDate});
  }
  for(const extra of overturePlaces){
    const short=extra.name.replace(/^M \| O \| C /,'MOC ').split(' | ')[0].replace(/ - (Furniture Shop\/Store|Furniture Store |Premium Shared|Hotel in Baner|Best Maternity Hospital|Best IVF Centre).*/i,'');
    const entry={...extra,name:short,overture:extra.id};
    const match=rows.get(sameAddress[entry.id])||[...rows.values()].find(p=>p.osm&&!p.overture&&sameBranch(p,entry)&&
      separation(position(p),position(entry))<90);
    if(match){
      alias.set(entry.id,match.id);
      const aliases=[...new Set([...(match.aliases||[]),entry.name].filter(name=>key(name)!==key(match.name)))];
      rows.set(match.id,{...entry,...match,...(aliases.length&&{aliases}),overture:entry.id});
    }else rows.set(entry.id,entry);
  }
  for(const [other,id] of Object.entries(sameAddress)){
    if(!rows.has(id))continue;
    alias.set(other,id);
    rows.delete(other);
  }
  for(const id of retired)rows.delete(alias.get(id)||id);
  for(const [id,name] of Object.entries(displayNames)){
    const p=rows.get(id);
    if(p){p.aliases=[...(p.aliases||[]),p.name];p.name=name;}
  }
  for(const fact of [...branchFacts,...menuFacts]){
    const id=alias.get(fact.id)||fact.id;
    if(retired.has(id))continue;
    let base=rows.get(id);
    if(!base&&fact.id.startsWith('local-')){
      base=[...rows.values()].find(p=>key(p.name)===key(fact.name)&&separation(position(p),position(fact))<70);
      if(base){alias.set(base.id,id);rows.delete(base.id);}
    }
    const result={...base,checked:today,...fact,id};
    const update=branchUpdates[fact.id];
    if(update&&!fact.hoursChecked)Object.assign(result,{hours:update.hours,hoursChecked:update.checked,hoursUrl:fact.url});
    if(!Number.isFinite(result.lat+result.lon)||!result.kind)continue;
    rows.set(id,result);
  }
  return {rows,alias};
}
function contains(poly,[x,y]){
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [u,v]=poly[i],[a,b]=poly[j];
    if((v>y)!==(b>y)&&x<(a-u)*(y-v)/(b-v)+u)inside=!inside;
  }
  return inside;
}
// The routing graph runs down the centre of roads. An unmarked shop needs a
// walking destination on its own side, even when its source pin is indoors.
function walkingApproach(roads,paths){
  const lanes=roads.filter(r=>publicWay(r)&&!['footway','cycleway','path','pedestrian','steps'].includes(r.kind)
    &&r.poly.some(p=>separation(p,amar)<550));
  const safe=([x,y])=>paths.canWalk(x,y)&&!lanes.some(r=>r.poly.some((b,i)=>{
    if(!i)return false;
    const a=r.poly[i-1],side=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);
    return segment(x,y,a,b)[2]<roadExtent(r,y,side)+.35;
  }));
  return pos=>{
    if(safe(pos))return pos;
    const street=paths.nearest(...pos);
    if(!street)return;
    const length=separation(pos,street)||1;
    const dx=(pos[0]-street[0])/length,dy=(pos[1]-street[1])/length;
    // A wall can touch the kerb. Walk a few metres along the frontage.
    for(const offset of [0,2,-2,4,-4,6,-6,8,-8])for(let d=1;d<=12;d+=.5){
      const point=[street[0]+d*dx-offset*dy,street[1]+d*dy+offset*dx];
      if(safe(point)&&paths.clear(street,point))return point;
    }
    return street;
  };
}
const blockLabels={
  359809155:'FabHotel Kohinoor Residency I',359931897:'Shriniwas Enclave',903804456556:'Chinar CHS',
  1389330272:'Serenade Royale',359935319:'FabHotel Imperio',359931901:'Techlead Bhavan',
  1389359455:'Dr Naidu Hospital',359770248:'Crosswinds Society',359935310:'The Rustle Nest',
  1122248413:'Krishna Avenue',1567159823:'Pyramid Axis',358553556965:'Modi Square',
  1389631760:'Vasundhara Pride'
};
export function createDirectory({map,places,paths}){
  const {rows,alias}=joinSources();
  const street=new Map(places.filter(p=>p.approach&&separation(p.approach,amar)<830).map(p=>[key(p.name),p]));
  const gates=new Map([...street.values()].filter(p=>p.key&&p.gates).map(p=>[p.key,p.gates]));
  const approach=walkingApproach(map.roads,paths);
  const names=new Set([...rows.values()].map(p=>key(p.name)));
  const blockNames=new Map([...street.values()].filter(p=>p.key&&marked.some(([n,k])=>n===p.name&&k==='commercial')).map(p=>[p.key,p.name]));
  for(const [name,kind] of marked){
    const pin=street.get(key(name));
    if(!pin||names.has(key(name)))continue;
    const id='front-'+key(name);
    if(retired.has(id)||alias.has(id)||rows.has(id))continue;
    rows.set(id,{id,name,kind,...coordinates(pin.approach),survey:true,...menuFacts.find(p=>p.id===id)});
  }
  addRestaurants(rows,alias);
  const footprints=map.buildings.filter(b=>Math.hypot(b.x-amar[0],b.y-amar[1])<880);
  const blocks=new Map(footprints.map(b=>[b.id,b]));
  const buildings=new Map(),byId=new Map(),all=[];
  for(const p of rows.values()){
    const pos=position(p);
    p.radius=Math.round(separation(pos,amar));
    if(p.radius>700)continue;
    const candidate=street.get(key(streetName(p)));
    const pin=candidate&&separation(candidate.approach,pos)<145?candidate:null;
    const [block,door]=inBuilding[p.id]||(!pin&&officeEntrance(p))||[];
    const building=block===null?undefined:blocks.get(block||pin?.key)||blocks.get(p.osm?.startsWith('w')?Number(p.osm.slice(1)):null)||
      footprints.find(b=>contains(b.poly,pos));
    const lobby=p.radius<=300&&building?.name&&street.get(key(building.name));
    const entry=door||pin?.approach||(lobby?.key===building?.id&&lobby?.approach);
    p.approach=entry&&paths.canWalk(...entry)?entry:p.radius<=300?approach(pos):paths.nearest(...pos);
    if(!p.approach)continue;
    p.pos=pos;p.key=building?.id;p.group=groupFor(p.kind);
    p.entrance=!!entry&&p.approach===entry;
    p.building=blockLabels[p.key]||building?.name||blockNames.get(p.key)||'';
    p.gates=pin?.gates||gates.get(p.key);
    p.location=pin?.subtitle||p.building;
    if(pin&&key(pin.name)!==key(p.name))p.aliases=[...new Set([...(p.aliases||[]),pin.name])];
    if(building){
      if(!buildings.has(building.id))buildings.set(building.id,[]);
      buildings.get(building.id).push(p);
    }
    byId.set(p.id,p);all.push(p);
  }
  // A named complex may have an unnamed footprint in the street export.
  for(const occupants of buildings.values()){
    const building=occupants.find(p=>p.kind==='commercial');
    if(building)for(const p of occupants){
      p.building||=building.name;
      p.location||=p.building;
    }
  }
  for(const [id,canonical] of alias)if(byId.has(canonical))byId.set(id,byId.get(canonical));
  all.sort((a,b)=>a.radius-b.radius||a.name.localeCompare(b.name));
  const named=new Map();
  for(const p of all)for(const n of [p.name,...(p.aliases||[])]){
    if(!named.has(key(n))||!['atm','bus_stop'].includes(p.kind)&&p.entrance)named.set(key(n),p);
  }
  named.set('syngenta',byId.get('n13418738392'));
  for(const [name,aka] of Object.entries(streetAliases)){
    const place=named.get(key(name));
    if(place&&!named.has(key(aka)))named.set(key(aka),place);
  }
  function forSpot(spot){
    if(!spot)return;
    const exact=byId.get(spot.guideId||spot.id)||buildings.get(spot.key)?.find(p=>key(p.name)===key(spot.name||''))||named.get(key(spot.name||''));
    if(exact&&(!spot.pos||separation(spot.pos,exact.pos)<150))return exact;
    const occupants=buildings.get(spot.key);
    return occupants?.find(p=>p.kind==='commercial')||occupants?.[0];
  }
  // Index the interaction radius once. The outdoor HUD asks for a nearby
  // place on every frame, including when most of the guide is off camera.
  const doorCells=new Map();
  const cell=(x,y)=>Math.floor(x/8)+','+Math.floor(y/8);
  for(const place of all){
    const [x,y]=place.approach;
    if(place.deliveryOnly||place.temporarilyClosed||!place.entrance&&separation(place.pos,place.approach)>18)continue;
    for(const dx of [-4,4])for(const dy of [-4,4]){
      const key=cell(x+dx,y+dy);
      if(!doorCells.has(key))doorCells.set(key,[]);
      doorCells.get(key).push(place);
    }
  }
  function near(point,chosen){
    // Two different floors or counters can share the same game door.
    if(chosen&&separation(point,chosen.approach)<4)return chosen;
    let nearest,range=4;
    for(const p of doorCells.get(cell(...point))||[]){
      const d=separation(p.approach,point);
      if(d<range){nearest=p;range=d;}
    }
    return nearest;
  }
  // A guest can browse before starting play, when the carts have yet to spawn.
  let atlas,sourceSize;
  return {all,byId,buildings,forSpot,near,osmDate,overtureRelease,
    get atlas(){
      if(sourceSize!==places.length){atlas=mapDirectory(places,all,byId);sourceSize=places.length;}
      return atlas;
    }
  };
}

function streetName(p){
  if(p.id==='n6113753528')return 'ICICI Bank Park Grandeur';
  return streetAliases[p.name]||p.name;
}

// Prefer a known street entrance when an office address explicitly identifies
// the block. An opposite/nearby landmark does not identify the tenant's door.
const officeDoors=[
  [/\bAmar Paradigm\b/i,359567759,[-24,-41]],
  [/\bEmirus\b/i,652379167,[-23.6,-154.7]],
  [/\bKrishna Avenue\b/i,1122248413,[-282,-33]],
  [/\bPyramid Axis\b/i,1567159823,[-105,233]],
  [/\bGolden Empire\b/i,1379102888,[-16,50]],
  [/\bFabHotel Imperio\b/i,359935319,[171.3,72.7]],
  [/\bManipal Hospitals?\b/i,1122248412,[-260,-39]],
  [/\bAmar Sadanand Tech Park\b/i,1122248434,[-450.2,-198.2]],
  [/\bAmar Business Park\b/i,530735239,[-411,-213]],
  [/\bAmar Megaplex\b/i,359719405,[-243,-71]],
  [/\bIcon Tower\b/i,359567489,[239,122]],
  [/\bAria Tower\b/i,359786503,[323,156]],
  [/\bAchal Leela[ -]Darshan\b/i,359924624,[197,107.6]],
  [/\bIcon Business Spaces\b/i,359931846,[592.2,205.2]],
  [/\bSolitaire Business Hub (?:II|2)\b/i,1389631792,[490,198.2]],
  [/\bSolitaire Business Hub\b/i,709201554,[504.2,-48]],
  [/\bLa Commer[ct]ia\b/i,1429718506,[650,245.5]],
  [/\bAmar Business Zone\b/i,1016934080,[508,333]],
  [/\bPanchshil Business Park\b/i,1013273698,[158,-510]],
  [/\bExoria\b/i,1389631745,[7.5,-260.5]],
  [/\b45 Baner Street\b/i,1389330294,[-208,-24]],
  [/\bNandan Pro\s*Biz\b/i,1364743261,[-77.1,-714]],
  [/\b101\b.*\bOne West\b/i,1389359453,[434.8,-69.7]],
  [/\bOne West\b/i,1389359453,[434.1,-61.5]],
  [/\bPride Gateway\b/i,652379169,[-53.8,56.4]],
  [/\bAvenue Imperia\b/i,1389330264,[31,41]],
  [/\bEllora Pride\b/i,652379168,[-45,-19]],
  [/\bBaner Biz Bay\b/i,359770208,[-35,-66]],
  [/\bUnity Commercial\b/i,359719140,[316,188]],
  [/\bSK Business Park\b/i,1019511316,[538.7,247.7]],
  [/\bAspirations\b/i,359786462,[103,66]]
];
function officeEntrance(p){
  if(!p.address||p.kind==='commercial')return;
  const primary=p.address.split(/\b(?:near|next to|opp|opposite|behind|beside|between|adjacent|across from|(?:north|south|east|west) of)\b/i)[0];
  for(const [name,block,door] of officeDoors)if(name.test(primary)&&separation(position(p),door)<125)return [block,door];
}

// Search all guide categories on the main map. Merge by identity or a nearby
// storefront, retaining playable IDs, station links, stall state and menus.
function mapDirectory(places,all,byId){
  const named=new Map(),osm=new Map();
  for(const pin of places){
    if(/^osm\d+$/.test(pin.id))osm.set(pin.id.slice(3),pin);
    const k=key(pin.name);
    if(!named.has(k))named.set(k,[]);
    named.get(k).push(pin);
  }
  const changes=new Map(),extra=[];
  for(const p of all){
    const candidates=[osm.get(p.osm?.slice(1)),...(named.get(key(streetName(p)))||[])];
    const old=candidates.find(c=>c&&!changes.has(c)&&!c.stall&&(!c.station||p.kind==='station')&&
      (p.kind!=='atm'||c.kind==='atm')&&(p.kind!=='bus_stop'||c.kind==='bus_stop')&&
      separation(c.approach||c.pos,p.pos)<145);
    const pin={id:p.id,pos:p.pos,name:p.name,subtitle:p.cuisine||p.location,
      ...old,key:p.key??old?.key,approach:p.approach,guideId:p.id,address:p.address||old?.address,
      aliases:[p.name,...(p.aliases||[]),p.marathi].filter(Boolean),
      dishNames:[...(p.dishes||[]).map(d=>d.name),...(p.menuItems||[])]};
    if(!old?.approach){pin.name=p.name;pin.key=p.key;pin.pos=p.pos;pin.subtitle=p.cuisine||p.location||p.kind.replaceAll('_',' ');}
    const access=p.deliveryOnly?'Delivery only':p.temporarilyClosed?'Temporarily closed':'';
    if(access)pin.subtitle=[access,pin.subtitle].filter(Boolean).join(' · ');
    if(old)changes.set(old,pin);
    else extra.push(pin);
  }
  const catalog=places.filter(p=>{
    if(changes.has(p)||!/^osm\d+$/.test(p.id))return true;
    const id=p.id.slice(3);
    return !['n','w','r'].some(prefix=>retired.has(prefix+id)||byId.has(prefix+id));
  }).map(p=>changes.get(p)||p).concat(extra);
  return {catalog,restaurants:catalog.filter(p=>p.menu||p.stall||['Food','Cafés'].includes(byId.get(p.guideId)?.group))};
}
