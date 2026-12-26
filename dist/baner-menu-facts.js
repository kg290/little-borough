// Selected listings for the Baner walk, checked against the linked branch pages.
// Prices in INR for the named serving. Ordering prices are labelled separately.
// Hours start on Monday. A closing time before opening rolls over to the next day.
import {branchUpdates} from './baner-branch-updates.js';
import {centreFood,retiredCentre} from './baner-food-centre.js';
import {middleFood,retiredMiddle} from './baner-food-middle.js';
import {outerFood,retiredOuter} from './baner-food-outer.js';
import {streetFood} from './baner-food-streets.js';
import {farmaish,upsouth} from './baner-delivery-menus.js';
const checked='2026-12-26';
const daily=hours=>Array(7).fill(hours);
const item=(name,price,meal,veg)=>({name,price,meal,...(veg===undefined?{}:{veg})});
const forTwo=(name,price)=>({...item(name+' (Pack of 2)',price,'Drink',true),servings:2});
const delivery={delivery:true,priceNote:'Delivery menu'};
const kfc='https://restaurants.kfc.co.in/kfc-kfc-baner-restaurants-baner-pune-35025/Home';
const pizzaHut='https://restaurants.pizzahut.co.in/pizza-hut-baner-pizza-delivery-baner-pune-44204/';
const district='https://www.district.in/dining/pune/';
const orders='https://www.swiggy.com/city/pune/';
const listings='https://indiarestros.com/r/';
const thirdWave='https://stores.thirdwavecoffeeroasters.com/store-pages/third-wave-coffee-';
const agastya='https://magicpin.in/Pune/Baner/Restaurant/Agastya-Pav-Bhaji-And-Misal-Pav/store/153a68c';

const original=[
  // These two branches are missing from both of the December map extracts.
  // Keep the public pin separate from the playable pavement in guide-places.
  {
    id:'local-food-farmaish',name:'Food Farmaish',kind:'restaurant',checked,
    aliases:['Food Pharmaish','Food Farmaaish','Food Pharmaaish'],mapsId:'ChIJ71PLyo-_wjsR7nlxP3g6z_o',
    lat:18.5657687,lon:73.7724668,address:'Plot 15, 110/11/2, Baner–Mahalunge Road, next to Fabindia, Baner',
    phone:'+919960606050',cuisine:'North Indian · Chinese',amenities:['Takeaway','Delivery'],
    url:listings+'food-farmaish-baner-baner-sk11qk40bq',
    hoursUrl:'https://www.google.com/maps/search/?api=1&query=Food%20Farmaish%2C%20Baner%2C%20Pune&query_place_id=ChIJ71PLyo-_wjsR7nlxP3g6z_o',
    hours:[...Array(6).fill('11:30-15:30,19:00-23:30'),''],
    hoursNote:'Lunch and dinner hours from the Baner listing on Google Maps. IndiaRestros lists slightly different times.',
    menuUrl:orders+'food-farmaish-baner-rest1105235',...delivery,
    dishes:farmaish
  },
  {
    id:'local-upsouth',name:'Upsouth',aliases:['Up South'],kind:'restaurant',checked,
    lat:18.5656821,lon:73.7734032,address:'Shop 1, Plot 4, Mahavir Park, 131/1A/A, Baner Road',
    phone:'+917450853780',cuisine:'South Indian',url:'https://www.upsouth.in/contactus',
    hoursUrl:'https://www.google.com/maps/place/Upsouth+-+Baner/@18.5656821,73.7734032,814m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3bc2bf4f325681e9:0xd4d50fee0dd88725!8m2!3d18.5656821!4d73.7734032!16s%2Fg%2F11ksnfnsdt',
    hours:daily('07:00-23:00'),menuUrl:orders+'upsouth-baner-rest750658',...delivery,
    dishes:upsouth
  },
  // Keep the IDs and entrance coordinates of the surveyed shopfronts in baner-world.
  {
    id:'front-lacherie',name:'La Chérie',kind:'bakery',survey:true,checked,
    lat:18.5668982,lon:73.7715257,address:'C-3, Baner Biz Bay, Baner',
    phone:'+917030540606',cuisine:'Bakery · Cheesecake · Desserts',amenities:['Takeaway'],
    url:'https://la-cherie.in/baner',menuUrl:'https://order.la-cherie.in/',
    amenitiesUrl:'https://magicpin.in/Pune/Baner/Restaurant/La-Cherie/store/564669',
    hoursUrl:'https://restaurant-guru.in/La-Cherie-Cheesecake-Pune',
    hours:[...Array(4).fill('10:00-23:00'),'10:00-00:00','10:00-00:00','10:00-23:00']
  },
  // The Baner Biz Bay counter is separate from the larger Barroom on High Street.
  {
    id:'ov-ab9bf5cc-1092-4264-b0b6-d819a6128cbb',name:'We Idliwale Mini',checked,
    url:'https://www.weidliwale.com/',phone:'+919307536165',cuisine:'South Indian',
    address:'Shop 2, ground floor, Baner Biz Bay, Laxman Nagar',
    hours:daily('07:00-22:30'),hoursUrl:listings+'we-idliwale-mini-baner-n9ymfnfv5e',
    menuUrl:listings+'we-idliwale-mini-baner-n9ymfnfv5e',priceNote:'Listed menu',
    dishes:[
      item('Idli & sambar (3)',100,'Breakfast',true),
      item('Idli & chutneys (3)',110,'Breakfast',true),
      item('Idli, sambar & chutney (3)',120,'Breakfast',true),
      item('Idli with Sri Lankan egg curry',260,'Lunch',false),
      item('Idli with chicken curry',380,'Lunch',false),
      item('Chicken parotta',399,'Dinner',false),
      item('Idli with mutton saru',520,'Dinner',false)
    ]
  },
  {
    id:'ov-46353365-2b13-4d0e-9ac6-a13c820d7948',name:"Thorat's Barbeque Misal",checked,
    url:district+'thorats-baarbeque-misal-baner',phone:'+918390690131',
    address:'C3, Baner Biz Bay, Baner',cuisine:'Maharashtrian · Misal pav',
    menuUrl:'https://www.swiggy.com/restaurants/pune/baner/thorat-s-baarbeque-misal-890708/dineout/menu'
  },
  {
    id:'n13706671664',name:'Spice Factory',checked,phone:'+919975075055',
    url:district+'spice-factory-baner',address:'5th floor, opposite Croma, Veerbhadra Nagar',
    cuisine:'North Indian · Indo-Chinese',hours:daily('11:30-01:30'),
    hoursUrl:listings+'spice-factory-baner-2vm8ppcjqv',
    menuUrl:listings+'spice-factory-baner-2vm8ppcjqv',priceNote:'Listed mocktails',
    dishes:[
      item('Sun Flash',525,'Drink',true),
      item('Virgin mojito',535,'Drink',true),
      item('Virgin piña colada',535,'Drink',true),
      item('Fresh fruit punch',545,'Drink',true)
    ]
  },
  {
    id:'local-irani',name:'Irani Cafe',kind:'cafe',lat:18.5674493,lon:73.7716242,checked,
    address:'C1, ground floor, G Wing, Emirus, Baner',phone:'+917420053998',
    url:'https://www.iranicafe.in/',cuisine:'Irani · Chai · Bakery',
    hours:daily('06:00-00:00'),hoursUrl:listings+'irani-cafe-baner-q48gkqcrpx',
    menuUrl:listings+'irani-cafe-baner-q48gkqcrpx',priceNote:'Listed menu',
    dishes:[
      item('Bun maska',72,'Breakfast',true),
      item('Jam bun maska',88,'Breakfast',true),
      item('Broon maska',61,'Breakfast',true),
      item('Cheese bun maska',102,'Snack',true),
      item('Cream roll',44,'Dessert'),
      forTwo('Tea',111),
      forTwo('Coffee',144),
      forTwo('Black tea',139)
    ]
  },
  {
    id:'n13602828674',name:'Mitra The Quarter Bar',checked,phone:'+919409940946',
    url:district+'mitra-the-quarter-bar-baner',address:'501, Golden Empire, Baner Road',
    cuisine:'North Indian · Indo-Chinese',hoursUrl:listings+'mitra-the-quarter-bar-baner-gpvc33ddsy',
    hours:['01:00-04:00,12:00-01:00',...Array(5).fill('12:00-01:00'),'12:00-00:00'],
    menuUrl:listings+'mitra-the-quarter-bar-baner-gpvc33ddsy',priceNote:'Listed menu',
    dishes:[
      item('Corn tikki',479,'Snack',true),
      item('Gobi Manchurian',539,'Snack',true),
      item('Paneer Koliwada',539,'Snack',true),
      item('Chicken xacuti dry',429,'Snack',false),
      item('Rava fried prawns',659,'Snack',false),
      item('Gulab jamun (2)',299,'Dessert')
    ]
  },
  {
    id:'local-baokin',name:'Baokin',kind:'restaurant',lat:18.5675324,lon:73.7716242,checked,
    address:'C2/1–2, ground floor, G Wing, Emirus, Baner',phone:'+917588803433',
    url:district+'baokin-1-baner',cuisine:'Chinese · Bao · Coffee',
    hours:['',...Array(6).fill('12:00-23:00')],hoursUrl:listings+'baokin-baner-er4epaf3re',
    menuUrl:'https://magicpin.in/Pune/Baner/Restaurant/Baokin/store/1737c69',...delivery,
    dishes:[
      item('Cappuccino',237,'Drink',true),
      item('Popeye bao',374,'Lunch',true),
      item('Chicken clear soup',374,'Snack',false),
      item('Bang bang chicken bao',437,'Dinner',false)
    ]
  },
  {
    id:'local-yana',name:'Yana Sizzlers & Wok',kind:'restaurant',lat:18.5675848,lon:73.7716242,checked,
    address:'C1, first floor, G Wing, Emirus, Baner',phone:'+919145295622',
    url:district+'yana-sizzlers-and-wok-baner',cuisine:'Sizzlers · Indo-Chinese',
    hours:[...Array(5).fill('12:00-22:45'),'12:00-23:00','12:00-23:00'],
    hoursUrl:listings+'yana-sizzlers-and-wok-baner-09zsjg71hw',
    menuUrl:'https://magicpin.in/Pune/Baner/Restaurant/Yana-Sizzlers-And-Wok/store/15a8670/delivery',...delivery,
    dishes:[
      item('Onion & cheese soup',312,'Snack',true),
      item('Chicken lollipop',528,'Snack',false),
      item('Vegetable sizzler',708,'Lunch',true),
      item('Paneer shashlik sizzler',984,'Dinner',true),
      item('Chicken tikka sizzler',1032,'Dinner',false)
    ]
  },
  {
    id:'n6116153831',name:'1BHK Superbar',checked,phone:'+919073649999',
    url:district+'1bhk-superbar-baner',cuisine:'North Indian · Italian',
    address:'C2/3–4, Emirus, Lane 107, Baner',amenities:['Outdoor seating'],
    hoursUrl:listings+'1bhk-superbar-baner-efjf8h5f6g',
    hours:['','00:00-01:00,12:00-01:00',...Array(4).fill('12:00-01:00'),'12:00-00:00'],
    menuUrl:listings+'1bhk-superbar-baner-efjf8h5f6g',priceNote:'Listed menu',
    dishes:[
      item('Veg minestrone',275,'Snack',true),
      item('Veg Manchow soup',285,'Snack',true),
      item('Vegetable thukpa',320,'Lunch',true),
      item('Delhi rajma chawal',360,'Lunch',true),
      item('Tagine curry & couscous',540,'Dinner',true),
      item('Mushroom Alabama & rice',550,'Dinner',true),
      {...item('Princess Veggie Mezze Platter [Serves 2]',1080,'Dinner',true),servings:2},
      {...item('Prince Non Veg Mezze Platter [Serves 2]',1385,'Dinner',false),servings:2}
    ]
  },
  {
    id:'front-davangirilonidosa',name:'Davangiri Loni Dosa',kind:'fast_food',survey:true,checked,
    lat:18.5655701,lon:73.7729562,address:'Survey 110/11/5, Baner–Mahalunge Road, Baner',
    url:listings+'davangiri-loni-dosa-veerbhadra-nagar-baner-abs54h1vyr',phone:'+917263931331',
    cuisine:'South Indian · Dosa · Idli',hours:daily('08:00-22:00'),
    menuUrl:orders+'davangiri-loni-dosa-baner-rest1246293',...delivery,
    dishes:[
      item('Sabudana khichdi',80,'Breakfast',true),
      item('Thatte idli',100,'Breakfast',true),
      item('Idli vada',100,'Breakfast',true),
      item('Udid vada',100,'Snack',true),
      item('Loni dosa',140,'Lunch',true),
      item('Sponge dosa',140,'Lunch',true),
      item('Loni sponge dosa',170,'Dinner',true),
      item('Lassi',60,'Drink',true)
    ]
  },
  {
    id:'ov-d05ddda0-d6b2-4261-bc4d-adc9393ff323',name:'De Dana Dan Restaurant Baner',checked,
    address:'Units 101–102, first floor, 45 Baner Street, opposite D Mart',
    url:'https://restaurant-guru.in/De-Dana-Dan-Restaurant-Baner-Pune',phone:'+919673333435',
    cuisine:'Vegetarian · Indian buffet',hours:daily('11:00-15:00,18:30-22:30')
  },
  {
    id:'front-atithipureveg',name:'Atithi Pure Veg',kind:'restaurant',survey:true,checked,
    lat:18.5664464,lon:73.7698774,address:'45 Baner Street, SK Builders, opposite D Mart',
    url:'https://magicpin.in/Pune/Baner/Restaurant/Atithi-Veg/store/1575391',phone:'+919175463041',
    cuisine:'Vegetarian · South Indian · Snacks',hours:daily('07:30-23:30'),
    hoursUrl:listings+'atithi-pure-veg-baner-baner-mqk5f6fb0h',
    menuUrl:listings+'atithi-pure-veg-baner-baner-mqk5f6fb0h',priceNote:'Listed menu',
    dishes:[
      item('Sabudana vada',140,'Breakfast',true),
      item('Sabudana khichdi',140,'Breakfast',true),
      item('Plain dosa',140,'Breakfast',true),
      item('Masala dosa',155,'Breakfast',true),
      item('Set dosa',155,'Lunch',true),
      {...item('Paper Masala Dosa',215,'Lunch',true),servings:2},
      item('Mysore sada dosa',155,'Dinner',true),
      item('Misal pav',140,'Lunch',true),
      item('Pav bhaji',165,'Dinner',true),
      item('Bread butter sandwich',95,'Snack',true),
      item('Chutney sandwich',105,'Snack',true),
      item('Veg sandwich',130,'Snack',true),
      item('Orange juice',125,'Drink',true),
      item('Sweet lime juice',125,'Drink',true),
      item('Gulab jamun (2)',200,'Dessert',true)
    ]
  },
  {
    id:'n13706671672',name:'Hotel Sasarwadi Mutton Khanawal',checked,
    address:'Survey 114/1, Baner–Mahalunge Road, Baner',phone:'+919423462488',
    url:orders+'hotel-sasarwadi-baner-rest1141170',cuisine:'Maharashtrian · Biryani · Thali',
    hoursUrl:listings+'hotel-sasarwadi-mutton-khanawal-aundh-pk2exq05ns',
    hours:['17:30-23:30',...Array(6).fill('11:30-23:00')],
    menuUrl:listings+'hotel-sasarwadi-mutton-khanawal-aundh-pk2exq05ns',priceNote:'Listed menu',
    dishes:[
      item('Dal khichdi',220,'Lunch',true),
      item('Pithal bhakari',250,'Lunch',true),
      item('Akkha masur thali',300,'Lunch',true),
      item('Veg thali',300,'Lunch',true),
      item('Maswadi thali',340,'Dinner',true),
      item('Veg biryani',280,'Lunch',true),
      item('Paneer biryani',340,'Dinner',true),
      item('Chicken biryani',220,'Lunch',false),
      item('Anda biryani',280,'Lunch',false),
      item('Gavran chicken biryani',280,'Dinner',false),
      item('Mutton biryani',290,'Dinner',false),
      item('Prawn biryani',280,'Dinner',false)
    ]
  },
  {
    id:'ov-425d2905-57b6-4ea2-90bb-83fd6503d759',name:'Yaa Rawaji',marathi:'या रावजी - रांगडी चव',checked,
    address:'Shop 1, Survey 114/2, opposite Icon Tower, Baner–Mahalunge Road',phone:'+918669694455',
    cuisine:'Maharashtrian · Seafood · Thali',url:'https://www.nearbuy.com/pune/yaa-rawaji-baner-gaon',
    amenities:['Wi-Fi','Parking','Takeaway'],amenitiesUrl:'https://restaurant-guru.in/Yaa-Rawaji-Pune',
    hoursUrl:'https://restaurant-guru.in/Yaa-Rawaji-Pune',
    hours:[
      '11:30-16:00,19:30-23:00','11:00-16:00,19:00-23:00','11:30-23:00',
      '11:00-16:00,19:00-23:00','11:30-23:00','11:00-16:00,19:00-23:00','11:30-23:00'
    ]
  },
  {
    id:'n11299739784',name:'Way Down South',checked,phone:'+912046779131',
    address:'Sai Krupa Apartments, Baner–Mahalunge Road, near D Mart',
    url:district+'way-down-south-1-baner',cuisine:'South Indian · Dosa · Idli',
    hours:daily('07:30-22:30'),menuUrl:orders+'way-down-south-restaurant-baner-rest50641',...delivery,
    dishes:[
      item('Single idli sambar',70,'Breakfast',true),
      item('Single masala dosa',85,'Breakfast',true),
      item('Set dosa',110,'Breakfast',true),
      item('Idli, vada & upma',120,'Breakfast',true),
      item('Masala dosa',130,'Lunch',true),
      item('Mysore masala dosa',140,'Lunch',true),
      item('Rava masala dosa',140,'Dinner',true),
      item('Onion uthappa',140,'Dinner',true),
      item('Rasam',60,'Snack',true)
    ]
  },
  {
    id:'ov-8b62ed70-da3d-4c7e-b139-c3da2e29b38d',name:'The Rustle Nest',checked,
    url:district+'the-rustle-nest-baner',address:'Plot 5, opposite Rajyog Society, Baner',
    cuisine:'Continental · Bakery',phone:'+917030990044',hours:daily('08:00-22:30'),
    amenities:['Laptop friendly','Wi-Fi','Outdoor seating'],
    amenitiesUrl:'https://magicpin.in/Pune/Baner/Restaurant/The-Rustle-Nest-Bakery-and-Bistro/store/618444',
    hoursNote:'Ask about outdoor laptop seating.',
    menuUrl:orders+'the-rustle-nest-baner-rest440114',...delivery,
    dishes:[
      item('Americano',215,'Drink',true),
      item('Cappuccino',230,'Drink',true),
      item('Cold coffee',265,'Drink',true),
      item('Iced Americano',250,'Drink',true),
      item('Florentine omelette',280,'Breakfast',false),
      item('Herb chicken omelette',290,'Breakfast',false),
      item('Ham & cheese omelette',295,'Breakfast',false),
      item('Thai crab omelette',315,'Breakfast',false)
    ]
  },
  {
    id:'n13706671666',name:'Taste of Indore',checked,
    url:district+'a-taste-of-indore-baner-baner',address:'114/1, Baner–Mahalunge Road, opposite Greystone',
    cuisine:'Indori · Poha · Street food',phone:'+918181812121',
    hours:[...Array(6).fill('07:30-20:30'),'07:30-17:00'],hoursUrl:listings+'taste-of-indore-baner-baner-qabawhz9n5',
    menuUrl:orders+'taste-of-indore-fun-food-since-2016-aundh-baner-rest134076',...delivery,
    dishes:[
      item('Indori poha',49,'Breakfast',true),
      item('Jain poha',49,'Breakfast',true),
      item('Usal poha',85,'Breakfast',true),
      item('Samosa (2)',79,'Snack',true),
      item('Khaman dhokla (250 g)',159,'Snack',true),
      item('Rava dhokla (250 g)',159,'Snack',true),
      item('Poha, dhokla & jalebi',199,'Breakfast',true),
      item('Jalebi & rabdi',219,'Dessert',true)
    ]
  },
  {
    id:'n12307314917',name:'Maratha Samrat',checked,phone:'+919860499947',
    url:district+'maratha-samrat-baner',address:'First floor, Modi Square, opposite Emirus, Baner',
    cuisine:'Maharashtrian · Thali',hours:daily('11:00-23:00'),
    menuUrl:orders+'maratha-samrat-baner-rest18127',...delivery,
    dishes:[
      item('Chicken aalni soup',370,'Snack',false),
      item('Mutton aalni soup',390,'Snack',false),
      item('Chicken handi',630,'Lunch',false),
      item('Kaala chicken handi',630,'Dinner',false),
      item('Mutton handi',670,'Dinner',false)
    ]
  },
  {
    id:'n2605733302',name:'KFC',checked,phone:'+917942727295',
    url:kfc,address:'Showroom 1, ground floor, Tiara Building, Baner Road',
    cuisine:'Fried chicken · Burgers · Coffee',amenities:['Parking'],hours:daily('11:00-23:00'),
    menuUrl:kfc,priceNote:'Branch menu',
    dishes:[
      item('Chatpata chana burger',69,'Snack',true),
      item('Classic veg Krisper',89,'Snack',true),
      item('Classic chicken Krisper',99,'Snack',false),
      item('Veg Zinger burger',179.05,'Lunch',true),
      item('Indian paneer Zinger',189,'Lunch',true),
      item('Veg rice bowlz',179,'Dinner',true),
      item('Grilled chicken rice bowlz',199,'Dinner',false),
      item('Double chicken roll',149,'Lunch',false),
      item('Regular fries',69,'Snack',true),
      item('Americano',89,'Drink',true),
      item('Cappuccino',99,'Drink',true),
      item('Iced Americano',129,'Drink',true)
    ]
  },
  {
    id:'n9394475543',name:'Pizza Hut',checked,phone:'+918976073821',
    url:pizzaHut+'Home',cuisine:'Pizza · Pasta',amenitiesUrl:pizzaHut+'Amenities',
    address:'Ground floor, Tiara Building, Baner Road',amenities:['Parking'],hours:daily('11:00-23:00'),
    menuUrl:orders+'pizza-hut-baner-rest73434',galleryUrl:pizzaHut+'Photos-Videos',...delivery,
    dishes:[item('Margherita pizza',149,'Lunch',true)]
  },
  {
    id:'n13461268163',name:'Goan Canteen',checked,phone:'+917972923656',
    url:'https://magicpin.in/Pune/Veerbhadra-Nagar/Restaurant/Goan-Canteen/store/1732292',
    address:'Shop 3, Unity Commercial, Veerbhadra Nagar, Baner',cuisine:'Goan · Seafood · Thali',
    hours:daily('12:00-23:00'),menuUrl:listings+'goan-canteen-baner-wfg0rw77gw/menu',priceNote:'Listed menu',
    dishes:[
      item('Chicken curry & rice mini thali',259,'Lunch',false),
      item('Prawn curry & rice mini thali',259,'Lunch',false),
      item('Chicken xacuti thali',459,'Dinner',false),
      item('Bombil thali',549,'Dinner',false),
      item('Bangda thali',560,'Lunch',false),
      item('Pomfret thali',880,'Dinner',false)
    ]
  },
  {
    id:'w1213781506',name:'Santé Spa Cuisine',checked,phone:'+918956061768',
    url:'https://www.santespacuisine.com/menu.html',cuisine:'Vegetarian · Vegan options',
    address:'Erawati Bangla, Lane 3, Shrinath Nagar, Veerbhadra Nagar',
    hours:daily('11:00-22:30'),hoursUrl:listings+'sante-spa-cuisine-baner-nef1jcn281',
    amenities:['Laptop friendly','Wi-Fi','Outdoor seating','Parking'],amenitiesUrl:district+'sante-spa-cuisine-baner',
    menuUrl:'https://santespacuisine.com/Sante-Pune-New-Menu.pdf',priceNote:'Pune menu',
    dishes:[
      item('Multigrain garlic bread',160,'Snack',true),
      item('Avocado bisque',350,'Snack',true),
      item('Falafel burger',360,'Lunch',true),
      item('Farm vegetable pizza',520,'Lunch',true),
      item('Spicy Korean tofu bowl',520,'Dinner',true),
      item('Kale pesto spaghetti',540,'Dinner',true),
      item('Burmese khaukswe',560,'Dinner',true)
    ]
  },
  {
    id:'n9348284341',name:'Theobroma',checked,
    url:'https://theobroma.in/store-locator/pune/balewadi-pune',phone:'+918182881881',
    address:'Unit 9, ground floor, Survey 21, Balewadi High Street',cuisine:'Bakery · Coffee · Desserts',
    hours:daily('09:00-23:00'),menuUrl:'https://theobroma.in/order/balewadi-pune',priceNote:'Pickup & delivery menu',
    dishes:[
      item('Overload chocolate brownie',135,'Dessert'),
      item('Eggless brownie & drink',180,'Dessert',true),
      item('Veg sandwich or savoury & drink',135,'Snack',true),
      item('Chicken mustard sandwich',160,'Lunch',false),
      item('Peach iced tea (300 ml)',104,'Drink',true),
      item('Lemon iced tea (300 ml)',104,'Drink',true),
      item('Latte (250 ml)',175,'Drink',true),
      item('Cappuccino (250 ml)',175,'Drink',true),
      item('Flat white (250 ml)',195,'Drink',true),
      item('Hot chocolate (250 ml)',195,'Drink',true)
    ]
  },
  {
    id:'n6113753532',name:'Starbucks',checked,
    url:'https://stores.starbucks.in/store-pages/starbucks-pune-6/',phone:'18602660010',
    address:'Ground floor, Balewadi High Street, near R K Laxman Museum',cuisine:'Coffee · Bakery',
    hours:daily('08:00-23:00'),amenities:['Wi-Fi','Power sockets','Laptop friendly'],
    hoursUrl:'https://balewadihighstreet.com/starbucks.html',
    amenitiesUrl:'https://cafeworko.com/blog/baner-and-balewadi-high-street-work-cafes-pune'
  },
  {
    id:'n9348284345',name:'Tim Hortons',checked,url:'https://timhortonsindia.com/locations',
    address:'Unit 20, ground floor, Balewadi High Street',cuisine:'Coffee · Doughnuts',hours:daily('08:00-23:00'),
    menuUrl:orders+'tim-hortons-balewadi-high-street-baner-rest778151',...delivery,
    dishes:[
      item('Americano',245,'Drink',true),
      item('Cappuccino',265,'Drink',true),
      item('Latte',270,'Drink',true),
      item('Iced latte',310,'Drink',true),
      item('Iced Americano',285,'Drink',true),
      item('Café mocha',330,'Drink',true)
    ]
  },
  {
    id:'ov-f787655e-235b-4b41-9b43-c9fba005c633',name:'La Pizzeria',checked,
    url:'https://littleitaly.in/brands/lapizzeria.html',phone:'+917507895000',
    address:'F&B 21, ground floor, Balewadi High Street',cuisine:'Italian · Pizza · Coffee',
    hours:daily('12:00-00:00'),menuUrl:'https://littleitaly.in/menus/La%20pizzeria%20menu.pdf',
    priceNote:'Balewadi menu',
    dishes:[
      item('Garlic bread',155,'Snack',true),
      item('Fresh lime soda',90,'Drink',true),
      item('Green tea',95,'Drink',true),
      item('Hot coffee',110,'Drink',true),
      item('Hot chocolate',110,'Drink',true),
      item('Margherita pizza',385,'Lunch',true),
      item('Arrabbiata pasta',445,'Dinner',true),
      item('Aglio olio pasta',445,'Dinner',true),
      item('Tiramisu',320,'Dessert')
    ]
  },
  {
    id:'n10259378215',name:'Burger King',checked,phone:'+918655802710',
    url:'https://stores.burgerking.in/burger-king-fast-food-restaurant-haveli-pune-282777/Home',
    galleryUrl:'https://stores.burgerking.in/burger-king-fast-food-restaurant-haveli-pune-282777/Photos-Videos',
    address:'8A, Panchshil Business Park 2, Balewadi',cuisine:'Burgers · Fast food',
    amenities:['Parking'],hours:daily('09:00-23:00'),
    menuUrl:listings+'burger-king-balewadi-hxewrrhea6',priceNote:'Listed menu',
    dishes:[
      item('Veg value meal for one',159,'Lunch',true),
      item('Non-veg value meal for one',179,'Lunch',false),
      item('Peri peri veg Whopper',299,'Dinner',true),
      item('Peri peri chicken burger',299,'Dinner',false),
      item('Peri peri fries (king)',173,'Snack',true),
      item('Peri peri chicken nuggets (6)',219,'Snack',false),
      {...item('Veg Family Meal for 4 - Make it Your Way',1174,'Dinner',true),servings:4},
      {...item('Non Veg Family Meal for 4 - Make it Your Way',1270,'Dinner',false),servings:4}
    ]
  },
  {
    id:'n9348378747',name:'Taco Bell',checked,phone:'+918448797292',
    url:'https://www.tacobell.co.in/storelocator/restaurant/details/store/balewadi-highstreet/',
    address:'Unit 3, Cummins India Campus, Balewadi High Street',cuisine:'Mexican · Tacos',
    amenities:['Parking'],hours:daily('11:00-23:00'),
    menuUrl:orders+'taco-bell-baner-rest427518',...delivery,
    dishes:[
      item('Veg chalupa taco meal',379,'Lunch',true),
      item('Veg two-taco meal',407,'Lunch',true),
      item('Seven-layer veg burrito & nachos',419,'Dinner',true),
      item('Seven-layer veg burrito & fries',478,'Dinner',true)
    ]
  },
  {
    id:'n13706720613',name:'Blue Tokai Coffee Roasters',checked,phone:'+919599024910',
    url:'https://stores.bluetokaicoffee.com/blue-tokai-coffee-roasters-baner-cafe-baner-pune-446575/Contact-Us/',
    address:'Unit 4, Building A, Amar Business Park, Baner',cuisine:'Specialty coffee',
    // District also identifies the Amar Business Park branch as work-friendly.
    // https://www.district.in/dining/pune/blue-tokai-coffee-roasters-baner
    hours:daily('07:00-23:59'),amenities:['Wi-Fi','Laptop friendly','Outdoor seating','Parking'],
    amenitiesUrl:'https://thirddesk.co/india/pune/blue-tokai-coffee-roasters-baner',
    menuUrl:orders+'blue-tokai-coffee-roasters-amar-business-park-baner-rest1077315',...delivery,
    dishes:[
      item('Iced Americano (220 ml)',230,'Drink',true),
      item('Cappuccino (240 ml)',250,'Drink',true),
      item('Spanish latte (230 ml)',295,'Drink',true),
      item('Iced cappuccino (285 ml)',275,'Drink',true)
    ]
  },
  {
    id:'n12864105792',name:'Naturals',checked,url:'https://naturalicecreams.in/find-stores.php',
    address:'Shop 6, Amar Sadanand Tech Park, Baner',cuisine:'Ice cream · Desserts',hours:daily('10:00-02:00'),
    phone:'+919822435656',menuUrl:listings+'naturals-baner-v707jkyxae',priceNote:'Listed menu · 80 g',
    dishes:[
      item('Tender coconut ice cream',89,'Dessert',true),
      item('Kesar pista ice cream',89,'Dessert',true),
      item('Roasted almond ice cream',89,'Dessert',true),
      item('Mango ice cream',89,'Dessert',true),
      item('Anjeer ice cream',89,'Dessert',true)
    ]
  },
  {
    id:'ov-7e969373-d63c-4d3e-8e45-0b13c262e41a',name:'24K Kraft Brewzz',checked,
    url:'https://24kkraftbrewzz.com/24k-kraftbrewzz-balewadi-2/',phone:'+919145632424',
    address:'10th floor, V-18 Building, Balewadi High Street',cuisine:'Indian · Biryani · Rooftop',
    hours:daily('12:00-23:30'),hoursUrl:listings+'24k-kraft-brewzz-balewadi-ajng9cr0qh',
    menuUrl:'https://24kkraftbrewzz.com/demo/wp-content/uploads/2024/10/mains-desserts-bhs.pdf',
    priceNote:'Before taxes & 10% service charge',
    dishes:[
      item('Dal tadka',350,'Lunch',true),
      item('Curd rice',399,'Lunch',true),
      item('Vegetable dum biryani',499,'Lunch',true),
      item('Vegetable Angara',550,'Lunch',true),
      item('Tawa Mushroom',550,'Lunch',true),
      item('Paneer Pasanda',570,'Lunch',true),
      item('Methi Matar Malai',570,'Lunch',true),
      item('Lasooni Palak Paneer',570,'Lunch',true),
      item('Chicken dum biryani',550,'Dinner',false),
      item('Paneer tikka masala',570,'Dinner',true),
      item('Recheado Prawns Curry',699,'Dinner',false),
      item('Malipuram Fish Curry',599,'Dinner',false),
      item('Malvani Fish Curry - Surmai / Pomfret',699,'Dinner',false),
      item('Mutton dum biryani',650,'Dinner',false),
      item('Gulab jamun',250,'Dessert'),
      item('Blueberry cheesecake',320,'Dessert'),
      item('Brownie & ice cream',360,'Dessert')
    ]
  },
  {
    id:'n12864105793',name:'Third Wave Coffee · Baner',checked,phone:'+917259343726',
    url:thirdWave+'baner',cuisine:'Specialty coffee · Café',hours:daily('08:00-23:00'),
    address:'Shop 8, ground floor, Amar Sadanand Tech Park, Baner Road',
    amenities:['Laptop friendly','Wi-Fi','Power sockets'],amenitiesUrl:'https://travell.cc/pune/best-cafes-pune-for-working/',
    menuUrl:orders+'third-wave-coffee-baner-baner-pune-rest1447483',...delivery,
    dishes:[
      item('Americano',239,'Drink',true),
      item('Iced Americano',249,'Drink',true),
      item('Cappuccino',259,'Drink',true),
      item('Iced filter coffee',269,'Drink',true),
      item('Caramel frappé',359,'Drink',true)
    ]
  },
  {
    id:'w1389330245',name:'The Kuti Project',checked,phone:'+918668995947',
    url:district+'the-kuti-project-2-baner',address:'RK Villa, Plot 147, Ram Indu Park Colony, Baner',
    amenities:['Wi-Fi','Laptop friendly','Outdoor seating','Parking'],cuisine:'Coffee · Italian · Desserts',
    hoursUrl:listings+'the-kuti-project-baner-e11fw4vmv5',hours:daily('10:30-22:45'),
    menuUrl:listings+'the-kuti-project-baner-e11fw4vmv5/menu',priceNote:'Listed menu',
    dishes:[
      item('Espresso',180,'Drink',true),
      item('Americano',180,'Drink',true),
      item('Cappuccino',220,'Drink',true),
      item('Flat white',220,'Drink',true),
      item('Latte',220,'Drink',true),
      item('Mocha',280,'Drink',true),
      item('Matcha latte',320,'Drink',true),
      item('Iced matcha latte',340,'Drink',true)
    ]
  },
  {
    id:'w652379170',name:'Darshan',checked,phone:'+917447767100',
    url:district+'darshan-baner',address:'Amar Business Park, Baner',cuisine:'Vegetarian · Continental · Coffee',
    hours:daily('08:00-23:30'),hoursUrl:listings+'darshan-restaurant-baner-mfa9kws09z',
    amenities:['Outdoor seating','Parking'],amenitiesUrl:'https://restaurant-guru.in/Darshan-Restaurant-Pune',
    menuUrl:orders+'darshan-baner-rest67944',...delivery,
    dishes:[
      item('Masala chai (tea)',55,'Drink',true),
      item('Filter coffee',100,'Drink',true),
      item('Black coffee',100,'Drink',true),
      item('Hot chocolate',110,'Drink',true),
      item('Aloo paratha',150,'Breakfast',true),
      item('Paneer paratha',180,'Breakfast',true),
      item('Cheese nachos',270,'Snack',true),
      item('Veg enchiladas',370,'Lunch',true),
      item('Classic sizzler',400,'Dinner',true)
    ]
  },
  {
    id:'n10259332330',name:'Bharat Bhavan',checked,phone:'+919503180900',
    url:'https://restaurant-guru.in/Bharat-Bhavan-Pune',address:'Unit 7, Survey 20, beside Balewadi High Street',
    cuisine:'Indian · Kebabs',amenities:['Wi-Fi','Outdoor seating','Parking'],
    hours:daily('11:30-16:00,19:00-23:30'),menuUrl:orders+'bharat-bhavan-laxman-nagar-baner-rest825750',...delivery,
    dishes:[
      item('Malai reshmi tikka',529,'Lunch',false),
      item('Matkewala chooza',549,'Dinner',false),
      item('Coastal maachi kalvan',749,'Dinner',false)
    ]
  },
  {
    id:'ov-67bcd3bb-3a20-4ec2-9c79-ce49551ef1d3',name:'Third Wave Coffee · High Street',checked,
    url:thirdWave+'balewadi-highstreet-pune',phone:'+918904874344',cuisine:'Specialty coffee · Café',
    address:'Unit 9, ground floor, Tech Park, Balewadi High Street',hours:daily('08:00-23:00'),
    amenities:['Laptop friendly','Wi-Fi'],amenitiesUrl:'https://travell.cc/pune/best-cafes-in-baner-pune/',
    menuUrl:orders+'third-wave-coffee-balewadi-rest636061',...delivery,
    dishes:[
      item('Hot Americano',249,'Drink',true),
      item('Flat white',279,'Drink',true),
      item('Hot chocolate',275,'Drink',true),
      item('Filter coffee',255,'Drink',true),
      item('French vanilla latte',359,'Drink',true)
    ]
  },
  {
    id:'n9348389663',name:'Hippie @ Heart',checked,phone:'+919975665753',
    url:'https://hippieatheart.in/contact',menuUrl:listings+'hippie-at-heart-balewadi-7msmb810q2',
    address:'Shops 2–5, Park Grandeur, opposite Balewadi High Street',cuisine:'Café · Bar',
    hoursUrl:'https://hippieatheart.in/',hours:['19:00-00:30',...Array(6).fill('12:30-00:30')],
    priceNote:'Listed menu',
    dishes:[
      item('Hummus & pita',345,'Snack',true),
      item('Broccoli almond soup',395,'Snack',true),
      item('Buddha bowl',445,'Lunch',true),
      item('Tofu katsu tacos',425,'Lunch',true),
      item('Korean fried chicken bao',495,'Dinner',false),
      item('Shrimp tacos',495,'Dinner',false)
    ]
  },
  {
    id:'n12307079665',name:'Agastya Pav Bhaji & Misal Pav',checked,phone:'+919890010913',
    url:agastya,address:'Shop 6, ground floor, Krushnai, Baner Road',cuisine:'Vegetarian · Street food',
    hours:daily('09:00-21:00'),menuUrl:agastya,priceNote:'Listed menu',
    dishes:[
      item('Chai (tea)',10,'Drink',true),
      item('Buttermilk',15,'Drink',true),
      item('Coffee',20,'Drink',true),
      item('Cold coffee',30,'Drink',true),
      item('Poha',20,'Breakfast',true),
      item('Upit',20,'Breakfast',true),
      item('Pineapple sheera',30,'Dessert',true),
      item('Pav bhaji',75,'Snack',true),
      item('Tawa pulao',75,'Lunch',true),
      item('Aloo paratha (2)',75,'Lunch',true),
      item('Paneer paratha (2)',100,'Dinner',true)
    ]
  }
];

// A branch can acquire a fuller menu without losing its original street pin,
// amenities, or share URL. A closure wins over a stale copy in either import.
export const retiredFood=[...retiredCentre,...retiredMiddle,...retiredOuter];
const byBranch=new Map();
for(const place of [...original,...centreFood,...middleFood,...outerFood,...streetFood]){
  byBranch.set(place.id,{...byBranch.get(place.id),...place});
}
for(const {id} of retiredFood)byBranch.delete(id);
export const menuFacts=[...byBranch.values()].map(place=>{
  const current=branchUpdates[place.id];
  if(!current)return place;
  const result={...place,hours:current.hours,hoursChecked:current.checked,hoursUrl:place.url};
  if(current.prices)result.dishes=place.dishes.map(dish=>{
    const price=current.prices[dish.name];
    return price?{...dish,price,priceChecked:current.checked}:dish;
  });
  return result;
});
