// Supplemental outlet records, keyed to the original OSM or Overture point.
// Each menu is specific to the named outlet. Prices are INR per serving.
const checked='2026-12-26';
const daily=hours=>Array(7).fill(hours);
const item=(name,price,meal,veg)=>({name,price,meal,...(veg===undefined?{}:{veg})});
const listings='https://indiarestros.com/r/';
const district='https://www.district.in/dining/pune/';
const orders='https://www.swiggy.com/city/pune/';

const manali='https://manaliresto.com/menu/';
const effingut='https://restaurant-guru.in/Effingut-Bistro-Pune';
const foundry=listings+'the-urban-foundry-balewadi-mpspzth2wr';
const commune='https://nagarikcommune.wordpress.com/about/';
const quarter='https://ekquarter.com/';
const apache=listings+'apache-high-street-baner-g2434v2m28';
const cupATea=listings+'cup-a-tea-veerbhadra-nagar-baner-m5emtdg122';
const boho='https://restaurant-guru.in/The-Boho-House-Pune';
const kinki=listings+'kinki-kitchen-baner-g9wgghc51b';
const rastaman=district+'rastaman-pune';
const swig=listings+'swig-bar-and-eatery-baner-qd9bkb847w';
const waffleCo=listings+'the-belgian-waffle-company-balewadi-cb0dympfzp';
const nawab='https://balewadihighstreet.com/nawab-asia/';
const nawabMenu=listings+'nawab-asia-baner-5hd2wc43qg';
const musketeers=district+'the-3-musketeers-pub-baner';
const mansion=district+'the-old-mansion-baner';
const mansionMenu=listings+'the-old-mansion-baner-chx47hz355';
const chulMutton=listings+'hotel-chul-mutton-baner-sagar-takawale-group-of-hotels-baner-wt99c20669';
const circuit=listings+'circuit-house-balewadi-2p34b6kx87';
const jalebi=listings+'jalebi-junction-baner-6cwtnhrb8r';
const liit=listings+'liit-live-iit-today-balewadi-z0v4tvhey6';
const chimbori=listings+'the-chimbori-seafood-kitchen-balewadi-0d88256t4n';
const froyo=listings+'myfroyoland-premium-frozen-yogurt-balewadi-balewadi-dmszb36x68';
const gourmet=district+'gourmet-union-world-cuisine-and-bar-baner';
const starbucks='https://stores.starbucks.in/store-pages/starbucks-pune-6/';
const poetry=listings+'poetry-balewadi-20ny38p8yq';
const pTown=listings+'p-town-bar-balewadi-80h77fn1a3';
const ataraa='https://ataraa.in/';
const drinkOfThrones=listings+'drink-of-thrones-balewadi-vhdrkxzjw3';
const highStreetCafe=listings+'the-high-street-cafe-balewadi-wntn1836pz';
const thehighstreetchaap=listings+'the-high-street-chaap-balewadi-q4xggt24hg';
const atthe=listings+'atthe-balewadi-k4jrrjse4p';
const sadguruFoodCorner=listings+'sadguru-food-corner-balewadi-jss858ngnm';
const agatyaPureVeg='https://agatyaveg.com/contact-us/';
const agatyaPureVegMenu=listings+'agatya-pure-veg-baner-kwjkrpm77c';
const suchalisAmarBusinessPark=listings+'suchali-s-artisan-bakehouse-baner-460hzntfse';
const smoothieHouse=listings+'smoothie-house-balewadi-z15t5y2s2k';
const bobaBhai='https://order.bobabhai.com/store-locator/pune/boba-bhai-baner-pune';
const bobaBhaiMenu=listings+'boba-bhai-bubble-tea-and-korean-street-food-balewadi-28j4ythnag';
const seoulBurgers=listings+'seoul-burgers-and-shakes-balewadi-t8p71spe70';
const cycleCafe=listings+'cycle-cafe-balewadi-pcmbay10wk';
const chineseCorner=listings+'chinese-corner-balewadi-fh1q78r0gb';
const bobBrews=listings+'bob-and-brews-baner-783aytdxpr';
const epicureGloryaish=listings+'epicure-by-gloryaish-baner-am2kg3dsn0';
const trios=listings+'trios-baner-m2s1etq2c2';
const bubasPizzeria=orders+'bubas-pizzeria-baner-rest1484618';
const b3Biryani=listings+'b3-balewadi-fs05v0hbnd';
const tossinPizza=listings+'tossin-pizza-balewadi-wr34msf44e';
const momosDay=listings+'momo-s-day-baner-qaxnvrrfbq';
const kioskKaffee=listings+'kiosk-kaffee-balewadi-d1xsn8nf4n';
const meridianHighStreet=listings+'meridian-ice-cream-balewadi-high-street-balewadi-89w68e6hcc';
const terminal45=listings+'terminal-45-balewadi-h4h5we5smb';
const theosPizzeria=listings+'theo-s-pizzeria-balewadi-0ctje7fwha';
const hotelSanman=listings+'hotel-sanman-baner-np4126arsa';
const chilimiliBalewadi=listings+'chilimili-balewadi-8ansd4k88j';
const uttarDakshin=listings+'uttar-dakshin-balewadi-nnbaxx3hxh';
const dilliSeDabba=listings+'dilli-se-dabba-by-the-lady-bawarchi-vasant-vihar-fatrh5tqfh';

export const middleFood=[
  {
    id:'ov-7f25981e-adde-4fe2-a781-77529d6224cf',name:'Hotel Rassa Kitchen & Bar',checked,
    cuisine:'Maharashtrian · North Indian',
    url:'https://www.swiggy.com/restaurants/pune/balewadi/hotel-rassa-kitchen-and-bar-973440/dineout',
    temporarilyClosed:true,
    hoursNote:'District marks dining temporarily closed.',
    hoursUrl:district+'hotel-rassa-kitchen-and-bar-balewadi',
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:listings+'hotel-rassa-kitchen-balewadi-4d3fygb58f',
    menuUrl:listings+'hotel-rassa-kitchen-balewadi-4d3fygb58f/menu',
    priceNote:'Listed menu',
    dishes:[
      item('Masvadi thali',399,'Lunch',true),
      item('Rassa special veg thali',399,'Lunch',true),
      item('Chicken thali',499,'Lunch',false),
      item('Mutton thali',599,'Lunch',false),
      item('Special chicken thali',599,'Dinner',false),
      item('Special mutton thali',699,'Dinner',false),
      item('Chicken alani broth',249,'Dinner',false),
      item('Mutton paya soup',299,'Dinner',false),
      item('Veg Manchow soup',225,'Dinner',true),
      item('Tomato cream soup',225,'Dinner',true)
    ]
  },
  {
    id:'ov-1b2f6d60-951f-4171-a647-f9c7e0fd8282',name:'Naan Factory',checked,
    cuisine:'North Indian · Naan',
    url:listings+'naan-factory-vasant-vihar-cbm2rf9kkx'
  },
  {
    id:'ov-81f28d8b-ad36-4d06-84a9-244b53eb59ca',name:'Manali Resto Bar',checked,
    cuisine:'Indian · Chinese · Seafood',
    url:manali,
    hours:daily('11:00-23:30'),
    hoursUrl:manali,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:listings+'manali-resto-bar-baner-5hsdc8x951',
    menuUrl:listings+'manali-resto-bar-baner-5hsdc8x951/menu',
    priceNote:'Listed menu',
    dishes:[
      item('Chicken satay',380,'Snack',false),
      item('Chilli chicken',350,'Snack',false),
      item('Plum sauce chicken',360,'Snack',false),
      item('Bulgogi chicken',385,'Dinner',false),
      item('Garlic butter prawns',530,'Dinner',false),
      item('Thai steamed fish',530,'Dinner',false),
      item('Lamb chilli roast',450,'Dinner',false),
      item('Kasturi paneer tikka',325,'Snack',true),
      item('Lapeta paneer kebab',345,'Snack',true),
      item('Kastori chicken kebab',395,'Dinner',false)
    ]
  },
  {
    id:'n6113753517',name:'Mavala Darbar',checked,
    aliases:['Mavala Durbar'],
    cuisine:'Maharashtrian',
    url:'https://thesavagelens.wordpress.com/2018/01/13/mavala-durbar-asal-gharghuti-maharashtrian-jewan/',
    hoursNote:'Hours come from a 2018 listing. Current opening times are unconfirmed.'
  },
  // Effingut’s Balewadi prices are indexed under https://indiarestros.com/dish/{slug}/pimpri-chinchwad.
  // The slugs in dish order are banana-crispy-chips, cheese-chilli-toast, cutlets, desi-chicken-fry,
  // hunter-s-chicken, chicken-potato, fish-and-chips, prawns-pasta, desi-ghee.
  {
    id:'n12861335418',name:'Effingut',checked,
    aliases:['Effingut Bistro'],
    address:'Shrikant Shitole Capital, 109/4, opposite My World, Balewadi',
    cuisine:'Asian · Continental',
    url:district+'effingut-bistro-balewadi',
    hours:['12:00-01:30','12:00-01:00','12:00-01:30','12:00-01:30','12:00-01:30','12:00-01:30','12:00-01:30'],
    hoursUrl:effingut,
    amenities:['Outdoor seating','Parking','Takeaway'],
    amenitiesUrl:effingut,
    menuUrl:'https://www.swiggy.com/restaurants/pune/balewadi/effingut-bistro-633619/dineout/menu',
    priceNote:'IndiaRestros · Balewadi outlet',
    dishes:[
      item('Peri-peri banana crisps',209,'Snack'),
      item('Chilli cheese toast',355,'Snack'),
      item('Chicken katsu',430,'Dinner',false),
      item('Green garlic chicken',430,'Dinner',false),
      item('Hunter’s chicken',430,'Dinner',false),
      item('Barbecue chicken plate',430,'Lunch',false),
      item('Fish and chips',550,'Lunch',false),
      item('Prawn pasta',595,'Dinner',false),
      item('Malabar chicken taco',430,'Snack',false)
    ]
  },
  {
    id:'n6346663441',name:'The Urban Foundry',checked,
    address:'Unit 1, Balewadi High Street, next to Cummins India',
    cuisine:'Indian · Fusion',
    url:'https://www.swiggy.com/restaurants/pune/baner/the-urban-foundry-23536/dineout',
    hours:daily('11:30-23:00'),
    hoursUrl:foundry,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:foundry,
    menuUrl:orders+'the-urban-foundry-baner-rest23536',
    delivery:true,
    priceNote:'Delivery menu',
    dishes:[
      item('Cafreal soya chaap',449,'Snack',true),
      item('Spinach and cheese pops',479,'Snack',true),
      item('Peri-peri paneer tikka',479,'Snack',true),
      item('Teriyaki paneer bao',479,'Snack',true),
      item('Edamame sundal',479,'Snack',true),
      item('Watermelon podi salad',449,'Lunch',true),
      item('Tandoori avocado salad',549,'Lunch',true),
      item('Pepper cheese kulchettes',429,'Snack',true)
    ]
  },
  {
    id:'ov-2bc07270-4167-4d1b-99a2-0a478a8b9554',name:'Nagarik Commune',checked,
    url:commune,
    amenities:['Coworking'],
    amenitiesUrl:commune
  },
  // The venue’s directions link (maps.app.goo.gl/54h6WgAXf2TciaKJA) points to this entrance.
  {
    id:'local-ek-quarter',name:'Ek Quarter by Kukoo',checked,
    aliases:['Ek Quarter','Ek Quarter Balewadi'],
    kind:'restaurant',
    address:'Ground floor, near Dorabjees, Balewadi High Street, Laxman Nagar',
    lat:18.5694769,
    lon:73.7745965,
    phone:'+919284432225',
    cuisine:'Maharashtrian · North Indian · Chinese',
    url:quarter,
    hours:daily('12:00-01:30'),
    hoursUrl:quarter,
    menuUrl:'https://menu.ekquarter.com/',
    priceNote:'Restaurant menu',
    dishes:[
      item('Masala papad',100,'Snack',true),
      item('Garlic chana fry',150,'Snack',true),
      item('Chinese bhel',200,'Snack',true),
      item('Karari roti',225,'Snack',true),
      item('Crispy corn',275,'Snack',true),
      item('Tandoori mushrooms',325,'Lunch',true),
      item('Thecha paneer',350,'Lunch',true),
      item('Paneer tikka',350,'Lunch',true),
      item('Chimichurri fish',500,'Lunch',false),
      item('Thecha chicken',425,'Dinner',false),
      item('Tandoori chicken (half)',425,'Dinner',false),
      item('Tandoori chicken (full)',825,'Dinner',false),
      item('Masala lamb seekh with bread',700,'Dinner',false),
      item('Tandoori prawns',500,'Dinner',false)
    ]
  },
  {
    id:'ov-8886bb94-ede8-4a3a-8280-5fa2163dfaa2',name:'Hoomans All Day Bar',checked,
    cuisine:'Indian · Asian · Italian',
    url:'https://magicpin.in/Pune/Balewadi/Restaurant/Hoomans-All-Day-Bar/store/12b9260',
    hours:daily('12:00-01:00'),
    hoursUrl:'https://restaurant-guru.in/Hoomans-All-Day-Bar-Pune',
    menuUrl:orders+'hoomans-all-day-bar-crystal-empire-building-baner-rest683198',
    delivery:true,
    priceNote:'Delivery menu',
    dishes:[
      item('Thecha broccoli',275,'Snack',true),
      item('Paneer bites with sambal',300,'Snack',true),
      item('Paneer tikka roll',280,'Snack',true),
      item('Soya chilli chaap',250,'Snack',true),
      item('Veg rice bowl',375,'Lunch',true),
      item('Dal khichdi',250,'Lunch',true),
      item('Masala soya chaap',350,'Dinner',true),
      item('Wild mushroom spaghetti',370,'Dinner',true),
      item('Penne with pesto',350,'Dinner',true),
      item('Garlic naan',90,'Dinner',true)
    ]
  },
  // The other indexed price list names a different Apache lounge. Keep the branch menu photos only.
  {
    id:'n5308182756',name:'Apache Highstreet',checked,
    aliases:['Apache High Street'],
    address:'Unit 3, Panchshil Business Park, Balewadi High Street',
    cuisine:'Continental · Bar food',
    url:'https://balewadihighstreet.com/apache/',
    hours:daily('11:00-23:00'),
    hoursUrl:apache,
    amenities:['Takeaway'],
    amenitiesUrl:apache,
    menuUrl:'https://www.swiggy.com/restaurants/pune/baner/apache-high-street-759551/dineout/menu'
  },
  {
    id:'ov-20fd90a8-aa21-458b-b6eb-6047a7204118',name:'Cup A Tea',checked,
    cuisine:'Tea · Street food',
    url:cupATea,
    hours:daily('08:00-03:00'),
    hoursUrl:cupATea,
    menuUrl:cupATea
  },
  {
    id:'ov-7bf50d4d-d027-49e2-ba01-46ea69474851',name:'The Boho House-Cocktail Bar',checked,
    address:'Survey 23/5/1/20, opposite Tatva Preschool, Laxman Nagar, Balewadi',
    lat:18.57087,
    lon:73.77013,
    cuisine:'American · Continental · Asian',
    url:listings+'the-boho-house-cocktail-bar-balewadi-0djce0nf2q',
    hours:['12:00-24:00','12:00-24:00','12:00-24:00','12:00-24:00','12:00-01:00','12:00-01:00','12:00-01:00'],
    hoursUrl:boho,
    amenities:['Outdoor seating','Wi-Fi','Parking','Takeaway'],
    amenitiesUrl:boho,
    menuUrl:listings+'the-boho-house-cocktail-bar-balewadi-0djce0nf2q/menu',
    priceNote:'Listed menu',
    dishes:[
      item('Chilli cheese toast',375,'Snack'),
      item('Popcorn chicken',385,'Snack',false),
      item('Kerala chicken bites',415,'Snack',false),
      item('Loaded veg nachos',425,'Snack',true),
      item('Peri-peri fries',365,'Snack'),
      item('Salted fries',345,'Snack'),
      item('Garlic butter prawns',595,'Dinner',false),
      item('Hummus bowl',425,'Lunch'),
      item('Prawn tempura',595,'Snack',false),
      item('Avocado salsa veg tacos',395,'Snack',true)
    ]
  },
  {
    id:'ov-0056cbd7-d357-4edc-a491-5c43c1634f49',name:'Kinki Kitchen',checked,
    cuisine:'Asian · Japanese',
    url:district+'kinki-1-baner',
    hours:daily('12:00-00:30'),
    hoursUrl:kinki,
    amenities:['Delivery'],
    amenitiesUrl:kinki,
    menuUrl:kinki,
    priceNote:'Listed menu',
    dishes:[
      item('Cranberry five-spice chicken',535,'Dinner',false),
      item('Bang Bang shrimp',625,'Dinner',false),
      item('Cashew chicken',535,'Lunch',false),
      item('Tsukune chicken skewers',535,'Snack',false),
      item('Garlic chilli prawns',625,'Dinner',false),
      item('Drunken mushrooms',405,'Snack'),
      item('Cream cheese asparagus sushi',415,'Lunch'),
      item('Asparagus tempura sushi',415,'Lunch'),
      item('Avocado chicken sushi',435,'Lunch',false),
      item('Tempura chicken sushi',435,'Dinner',false)
    ]
  },
  {
    id:'ov-cc9945f0-9f6a-465c-a9d7-2ccd6310ba5c',name:'Rastaman Soul Food',checked,
    aliases:['Rastamansoulfood'],
    address:'Survey 16/2B, near Cummins, Balewadi High Street',
    cuisine:'Burgers · Sandwiches · Wraps',
    url:rastaman,
    temporarilyClosed:true,
    hoursNote:'District marks this outlet temporarily closed.',
    hoursUrl:rastaman,
    menuUrl:listings+'rastamansoulfood-baner-4d65v8h0vw',
    priceNote:'Listed menu',
    dishes:[
      item('Mr Green burger',180,'Lunch',true),
      item('Veggie Delight burger',200,'Lunch',true),
      item('Soul burger',200,'Lunch',true),
      item('Peri-peri veg burger',200,'Lunch',true),
      item('Red Naga veg burger',200,'Lunch',true),
      item('Grilled cheese sandwich',160,'Snack'),
      item('Mushroom egg sandwich',170,'Snack',false),
      item('Grilled chicken patty sandwich',180,'Lunch',false)
    ]
  },
  {
    id:'n9348284340',name:'SWIG Bar & Eatery',checked,
    address:'Unit 5, Balewadi High Street, Baner',
    cuisine:'Asian · Japanese · Pizza',
    url:'https://iceberghospitality.com/swig_bl',
    hours:daily('12:00-24:00'),
    hoursUrl:swig,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:swig,
    menuUrl:listings+'swig-bar-and-eatery-baner-qd9bkb847w/menu',
    priceNote:'Listed menu',
    dishes:[
      item('Chana chaat',305,'Snack'),
      item('French fries',325,'Snack'),
      item('Jalapeño ballers',415,'Snack'),
      item('Lotus guacamole crunch',365,'Snack'),
      item('Onion rings',345,'Snack'),
      item('Chimichurri chicken',465,'Dinner',false),
      item('Bangkok chilli chicken',515,'Dinner',false),
      item('Bhut jolokia chicken wings',515,'Snack',false),
      item('Cafreal chicken tikka',575,'Snack',false),
      item('Kerala fried chicken',515,'Dinner',false)
    ]
  },
  // Waffle prices cross-checked against the Balewadi rows of IndiaRestros dish listings
  // dark-waffle, belgian-milk and brownie-waffles in Pimpri-Chinchwad.
  {
    id:'n12863141189',name:'The Belgian Waffle Company',checked,
    address:'Shop 1, Survey 16, opposite Siemens, Balewadi',
    phone:'+917887370178',
    cuisine:'Waffles · Desserts · Shakes',
    url:district+'the-belgian-waffle-co-balewadi',
    hours:daily('10:00-02:00'),
    hoursUrl:waffleCo,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:waffleCo,
    menuUrl:waffleCo,
    priceNote:'Listed menu',
    dishes:[
      item('Belgian dark waffle',165,'Dessert',true),
      item('Belgian milk waffle',165,'Dessert',true),
      item('Triple Chocomelt waffle',195,'Dessert',true),
      item('Chocolate kunafa waffle',215,'Dessert',true),
      item('Brownie almond waffle',205,'Dessert',true),
      item('Nutella shake',185,'Drink',true),
      item('Oreo shake',175,'Drink',true),
      item('KitKat shake',185,'Drink',true),
      item('Signature cold coffee',155,'Drink',true),
      item('Iced lemon tea',115,'Drink',true),
      item('Iced peach tea',115,'Drink',true),
      item('Guava chilli',115,'Drink',true)
    ]
  },
  {
    id:'n6113753529',name:'Nawab Asia',checked,
    address:'Ground floor, units 5–8, Cummins India complex, Balewadi High Street',
    cuisine:'North Indian · Mughlai · Chinese',
    url:nawab,
    hours:daily('11:30-22:00'),
    hoursUrl:nawab,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:nawabMenu,
    menuUrl:nawabMenu,
    priceNote:'Listed menu',
    dishes:[
      item('Chilli paneer',495,'Snack',true),
      item('Kasoori paneer tikka',495,'Snack',true),
      item('Tandoori mushroom kebab',450,'Snack',true),
      item('Vegetable gilawat kebab',485,'Snack',true),
      item('Delhi chilli paneer kebab',495,'Snack',true),
      item('Chicken pasanda kebab',515,'Dinner',false),
      item('Bhatti chicken',695,'Dinner',false),
      item('Zafrani chicken tikka',525,'Snack',false),
      item('Chicken tangdi kebab',515,'Snack',false)
    ]
  },
  {
    id:'n13625278631',name:'Tender\'s',checked,
    address:'Shivneri Park Road, opposite Siemens, Balewadi High Street',
    phone:'+917875117070',
    url:listings+'tender-s-vasant-vihar-y53xag0rav'
  },
  {
    id:'ov-bfa0838f-c9dc-420c-b126-c0729acfc891',name:'Domino\'s Pizza',checked,
    address:'Unit 1, upper ground floor, ABS Fortune, near Cummins India Campus, Balewadi High Street',
    cuisine:'Pizza · Italian',
    url:listings+'domino-s-pizza-abs-fortune-balewadi-pune-pimpri-chinchwad-896fpfsr8c',
    menuUrl:'https://drivethruindex.com/restaurants/in/mh/pune/dominos-66510',
    priceNote:'Pickup menu',
    dishes:[
      item('Pepper barbecue chicken, regular hand-tossed',129,'Lunch',false),
      item('Paneer makhani, regular hand-tossed',139,'Lunch'),
      item('Paneer and capsicum, regular pan',149,'Lunch'),
      item('Veg loaded, regular pan',199,'Lunch',true),
      item('Mushroom rice bowl',189,'Lunch'),
      item('Spiced double chicken, regular pan',364,'Dinner',false),
      item('Spiced double chicken, medium hand-tossed',589,'Dinner',false),
      item('Tandoori chicken burst, regular wheat thin crust',384,'Dinner',false),
      item('Tandoori chicken burst, medium hand-tossed',649,'Dinner',false),
      item('Five chicken feast, regular cheese burst',509,'Dinner',false),
      item('Five chicken feast, medium wheat thin crust',819,'Dinner',false)
    ]
  },
  {
    id:'n7207627095',name:'The 3 Musketeers Pub',checked,
    address:'Shop 4, My World, Baner, near Balewadi High Street',
    phone:'+919529221589',
    cuisine:'Chinese · Pizza · Bar food',
    url:musketeers,
    temporarilyClosed:true,
    hoursNote:'District marks dining temporarily closed.',
    hoursUrl:musketeers,
    menuUrl:listings+'the-3-musketeers-pub-baner-z5wv4hrx71',
    priceNote:'Listed menu',
    dishes:[
      item('Paneer shashlik sizzler',350,'Dinner'),
      item('Ranch chicken sizzler',385,'Dinner',false),
      item('Seafood sizzler',425,'Dinner',false),
      item('Loaded nachos',295,'Snack'),
      item('Cajun potatoes',295,'Snack'),
      item('Falafel',325,'Snack'),
      item('Garlic cheese baguette',325,'Snack'),
      item('Steamed veg momos',240,'Snack',true),
      item('Yakitori chicken skewers',365,'Snack',false)
    ]
  },
  {
    id:'w709192752',name:'Pablo’s Pizza',checked,
    aliases:['Pablo\'s Pizza'],
    cuisine:'Italian · French',
    url:'https://www.worldrestro.com/en/place/pablo-s-pizza'
  },
  {
    id:'n9348595002',name:'The Old Mansion',checked,
    address:'Survey 120/1/4, Balewadi High Street, Baner',
    cuisine:'Asian · Continental · Pizza',
    url:mansion,
    temporarilyClosed:true,
    hoursNote:'District marks dining temporarily closed.',
    hoursUrl:mansion,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:mansionMenu,
    menuUrl:mansionMenu,
    priceNote:'Listed menu',
    dishes:[
      item('Veg hot and sour soup',190,'Lunch',true),
      item('Chicken hot and sour soup',260,'Lunch',false),
      item('Chicken Caesar salad',380,'Lunch',false),
      item('Farm salad',270,'Lunch'),
      item('Feta watermelon salad',280,'Lunch'),
      item('Chilli basil mushrooms',280,'Snack'),
      item('Chilli paneer',320,'Snack'),
      item('Honey chilli lotus stem',260,'Snack'),
      item('Mexican nachos',240,'Snack'),
      item('Thai paneer satay',300,'Snack')
    ]
  },
  {
    id:'w1389359452',name:'Hotel Chul Mutton',checked,
    aliases:['Hotel Chul Mutton Baner','Sagar Takawale Group of Hotels'],
    address:'Survey 119/5/11 and 120/6, near My World Society, Balewadi High Street',
    cuisine:'Maharashtrian · North Indian · Biryani',
    url:chulMutton,
    hours:daily('12:00-16:30,19:00-23:00'),
    hoursUrl:chulMutton,
    menuUrl:'https://www.justdial.com/Pune/Hotel-Chul-Mutton-Near-My-World-Society-Balewadi-High-Street-Baner/020PXX20-XX20-211120061747-L2X8_BZDET/menu',
    priceNote:'Listed menu',
    dishes:[
      item('Jowar bhakri',40,'Lunch'),
      item('Egg thali',350,'Lunch',false),
      item('Chicken thali',420,'Lunch',false),
      item('Mutton thali',490,'Lunch',false),
      item('Special chul chicken thali',500,'Dinner',false),
      item('Special chul mutton thali',600,'Dinner',false),
      item('Indrayani rice',110,'Lunch'),
      item('Chicken alani khichdi',230,'Lunch',false),
      item('Mutton alani',320,'Dinner',false),
      item('Chul vanga masala',230,'Dinner'),
      item('Veg Kolhapuri',350,'Dinner',true),
      item('Matki usal',230,'Lunch'),
      item('Masala papad',60,'Snack'),
      item('Gulab jamun',50,'Dessert'),
      item('Matka kulfi',90,'Dessert')
    ]
  },
  {
    id:'n12307079670',name:'Circuit House',checked,
    cuisine:'North Indian · Italian · Continental',
    url:district+'circuit-house-balewadi',
    hours:daily('00:00-01:00,12:00-23:45'),
    hoursUrl:circuit,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:circuit,
    menuUrl:listings+'circuit-house-balewadi-2p34b6kx87/menu',
    priceNote:'Listed menu',
    dishes:[
      item('Tomato basil soup',299,'Lunch'),
      item('Chicken Manchow soup',329,'Lunch',false),
      item('Hara bhara kebab',439,'Snack'),
      item('Corn and jalapeño poppers',459,'Snack'),
      item('Angare soya chaap',429,'Snack'),
      item('Chilli chicken',569,'Snack',false),
      item('Veg aglio e olio',519,'Lunch',true),
      item('Chicken Alfredo pasta',569,'Dinner',false),
      item('Veg Kolhapuri',499,'Lunch',true),
      item('Kadhai paneer',549,'Dinner'),
      item('Butter chicken',549,'Dinner',false),
      item('Veg green Thai curry',599,'Dinner',true)
    ]
  },
  {
    id:'ov-c3f734fc-76d2-4ffd-9364-2d3e058556cb',name:'Jalebi Junction',checked,
    cuisine:'Vegetarian · Street food · Sweets',
    url:jalebi,
    hours:daily('10:00-22:00'),
    hoursUrl:jalebi,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:jalebi,
    menuUrl:jalebi,
    priceNote:'Listed menu',
    dishes:[
      item('Jalebi (250 g)',200,'Dessert',true),
      item('Jalebi and rabdi (50 g each)',125,'Dessert',true),
      item('Regular thali',150,'Lunch',true),
      item('Special thali',190,'Lunch',true),
      item('Paneer 65',250,'Snack',true),
      item('Mushroom chilli',240,'Snack',true),
      item('Veg Manchurian',230,'Snack',true),
      item('Aloo methi',210,'Lunch',true),
      item('Jeera aloo',210,'Lunch',true),
      item('Baingan masala',210,'Dinner',true),
      item('Paneer tikka masala',260,'Dinner',true),
      item('Paneer butter masala',260,'Dinner',true)
    ]
  },
  {
    id:'ov-419d0ed8-f18b-4bbc-ac78-b70589ef24db',name:'LIIT Pune',checked,
    aliases:['LIIT','LIIT Live IIT Today'],
    cuisine:'North Indian · Chinese · Continental',
    url:district+'liit-live-iit-today-balewadi',
    hours:['','','19:00-01:30','19:00-01:30','19:00-01:30','19:00-01:30','19:00-01:30'],
    hoursUrl:liit,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:liit,
    menuUrl:liit,
    priceNote:'Listed menu',
    dishes:[
      item('Burrata salad',325,'Dinner'),
      item('Classic Caesar salad',299,'Dinner'),
      item('Naga chilli cheese croquettes',299,'Snack',true),
      item('Thai spring roll',299,'Snack',true),
      item('Stuffed paneer tikka trio',359,'Snack',true),
      item('Chicken puff',379,'Snack',false),
      item('Tangra chilli chicken',399,'Snack',false),
      item('Irani fish tikka',519,'Snack',false),
      item('Coriander prawns',529,'Snack',false),
      item('Paneer makhanwala with naan',379,'Dinner'),
      item('Dal makhani and jeera rice',449,'Dinner'),
      item('Green Thai chicken curry with rice',499,'Dinner',false)
    ]
  },
  {
    id:'ov-65f27fe2-2454-4b99-a1af-f85346368f41',name:'The Chimbori Seafood Kitchen',checked,
    address:'G-1, Avenue Daffodils, Survey 23/2A/1/7, Laxman Nagar, Balewadi',
    cuisine:'Seafood · North Indian · Biryani',
    url:district+'the-chimbori-seafood-kitchen-balewadi',
    hours:daily('12:00-15:30,19:00-23:30'),
    hoursUrl:chimbori,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:chimbori,
    menuUrl:chimbori,
    priceNote:'Listed menu',
    dishes:[
      item('Crab soup',313,'Lunch',false),
      item('Chicken lemon coriander soup',277,'Lunch',false),
      item('Crab shorba',362,'Lunch',false),
      item('Roasted papad',83,'Snack'),
      item('Masala khakra',120,'Snack'),
      item('Tandoori prawns',761,'Snack',false),
      item('Konkani tawa crab',785,'Lunch',false),
      item('Crab in black masala',785,'Lunch',false),
      item('Butter garlic crab',846,'Dinner',false),
      item('Malvani tawa crab',785,'Dinner',false),
      item('Butter chicken',567,'Dinner',false),
      item('Paneer butter masala',471,'Dinner')
    ]
  },
  {
    id:'ov-792116a6-91b6-4f0b-be0c-df45759cd867',name:'My Froyoland',checked,
    aliases:['MyFroyoLand'],
    address:'Shop 12, Park Grandeur, near ICICI Bank, Balewadi High Street',
    lat:18.57118,
    lon:73.77508,
    phone:'+917666283588',
    cuisine:'Frozen yogurt · Desserts',
    url:'https://myfroyoland.com/balewadi-high-street/',
    hours:daily('10:00-02:00'),
    hoursUrl:froyo,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:froyo,
    menuUrl:froyo,
    priceNote:'Listed menu',
    dishes:[
      item('Frozen custard',99,'Dessert'),
      item('Chocolate froyo (100 g)',150,'Dessert'),
      item('Vanilla froyo (100 g)',150,'Dessert'),
      item('KitKat crunch froyo combo',225,'Dessert'),
      item('Dark and white chocolate froyo combo',225,'Dessert'),
      item('Chocolate overload froyo combo',225,'Dessert'),
      item('Magic shell froyo combo',225,'Dessert'),
      item('Oreo cookies and cream froyo',225,'Dessert'),
      item('Marshmallow hot chocolate froyo',225,'Dessert'),
      item('Mango matcha float (300 ml)',250,'Drink'),
      item('Strawberry matcha float (300 ml)',250,'Drink')
    ]
  },
  // The older Piccadilly listing matches the Gourmet Union phone, survey number and Lokal’z menu.
  {
    id:'ov-6b59f1fd-7f03-4e9d-96f7-d06be4b3ba67',name:'Gourmet Union',checked,
    aliases:['Piccadilly Cafe Baner Lokalz','Gourmet Union World Cuisine and Bar','Lokalz'],
    kind:'restaurant',
    address:'First floor, Survey 22/3, Hissa 22, 25 and 26, near Cummins India, Balewadi High Street',
    lat:18.57058,
    lon:73.77188,
    cuisine:'Asian · Italian · Indian',
    url:gourmet,
    temporarilyClosed:true,
    hoursNote:'District marks dining temporarily closed.',
    hoursUrl:gourmet,
    menuUrl:listings+'gourmet-union-baner-fm87fasjt3',
    priceNote:'Listed menu',
    dishes:[
      item('Smoked tomato basil soup',199,'Lunch'),
      item('Mushroom cappuccino soup',249,'Lunch'),
      item('Chicken corn soup',249,'Lunch',false),
      item('Raw papaya salad',245,'Lunch'),
      item('Lokal’z salad',269,'Lunch'),
      item('Quinoa tabbouleh and feta toast',299,'Lunch'),
      item('Stuffed tandoori bhindi',289,'Snack'),
      item('Shahi mushroom kebab',315,'Snack'),
      item('Kandhari paneer tikka',325,'Snack'),
      item('Lokal’z oriental curry',349,'Dinner'),
      item('Veg red Thai curry',369,'Dinner',true),
      item('Chicken green Thai curry',399,'Dinner',false)
    ]
  },
  {
    id:'n6113753535',name:'Gong',checked,
    aliases:['Gong Modern Asian'],
    address:'Units 22 and 23, Balewadi High Street',
    cuisine:'Japanese · Chinese · Thai',
    url:district+'gong-baner',
    hours:daily('12:00-15:30,19:00-23:30'),
    hoursUrl:'https://restaurant-guru.in/Gong-Pune',
    menuUrl:orders+'gong-modern-asian-baner-rest27766',
    delivery:true,
    priceNote:'Delivery menu',
    dishes:[
      item('Steamed jasmine rice',445,'Lunch',true),
      item('Corn and cheese gyoza (4)',535,'Snack',true),
      item('Vegetable crystal dumplings (4)',545,'Snack',true),
      item('Basil curry veg dumplings (4)',545,'Snack',true),
      item('Edamame cream cheese dumplings (4)',575,'Snack',true),
      item('Crispy asparagus cheung fun',695,'Lunch',true),
      item('Truffle mushroom cheung fun',725,'Dinner',true)
    ]
  },
  {
    id:'n6113753532',name:'Starbucks',checked,
    aliases:['Starbucks Coffee'],
    cuisine:'Coffee · Cold drinks',
    url:starbucks,
    hours:daily('08:00-23:00'),
    hoursUrl:starbucks,
    menuUrl:orders+'starbucks-coffee-laxman-nagar-baner-rest284810',
    delivery:true,
    priceNote:'Delivery menu',
    dishes:[
      item('Tall Americano',315,'Drink',true),
      item('Tall latte',330,'Drink',true),
      item('Short orange cold brew',365,'Drink',true),
      item('Tall cold coffee with vanilla protein foam',380,'Drink',true),
      item('Tall iced caramel latte, unsweetened',390,'Drink',true),
      item('Short double blonde vanilla cappuccino, unsweetened',420,'Drink',true),
      item('Cold brew malt',525,'Drink',true)
    ]
  },
  {
    id:'n6113753534',name:'Poetry',checked,
    cuisine:'Bakery · Breakfast · Sandwiches',
    url:'https://balewadihighstreet.com/poetry/',
    hours:daily('11:30-23:30'),
    hoursUrl:poetry,
    menuUrl:poetry,
    priceNote:'Listed menu',
    dishes:[
      item('Fresh fruit plate',320,'Breakfast'),
      item('Yogurt parfait',495,'Breakfast'),
      item('Banana blueberry smoothie bowl',450,'Breakfast'),
      item('Classic French toast',550,'Breakfast'),
      item('Blueberry pancake',450,'Breakfast'),
      item('Belgian chocolate waffle',520,'Dessert'),
      item('Paneer scramble croissant',550,'Snack'),
      item('Smashed avocado sourdough',650,'Lunch'),
      item('Chicken pesto sourdough melt',495,'Lunch',false),
      item('Chicken club sandwich',594,'Lunch',false),
      item('Veg club sandwich',624,'Lunch',true),
      item('Tiramisu bento cake',715,'Dessert')
    ]
  },
  {
    id:'n11909448981',name:'P-Town Bar',checked,
    aliases:['P Town'],
    address:'23/7/1, next to Madari, opposite Iris Society, Balewadi High Street',
    cuisine:'Italian · Chinese · North Indian',
    url:district+'p-town-bar-balewadi',
    hours:daily('16:00-01:00'),
    hoursUrl:pTown,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:pTown,
    menuUrl:pTown,
    priceNote:'Listed menu',
    dishes:[
      item('Veg Manchow soup',169,'Snack',true),
      item('Chicken mushroom soup',189,'Snack',false),
      item('Chicken 65',329,'Snack',false),
      item('Black bean paneer with rice',329,'Dinner'),
      item('Veg noodle bowl',329,'Dinner',true),
      item('Prawn noodle bowl',429,'Dinner',false),
      item('Chicken pad Thai combo',419,'Dinner',false),
      item('Veg khow suey combo',329,'Dinner',true),
      item('Chicken khow suey combo',399,'Dinner',false),
      item('Mutton boti and roti',459,'Dinner',false),
      item('Dal makhani',279,'Dinner'),
      item('Gulab jamun (2)',199,'Dessert')
    ]
  },
  {
    id:'n5308182754',name:'McDonald\'s',checked,
    address:'Unit 19, Cummins India Campus, Balewadi High Street',
    cuisine:'Burgers · Fast food',
    url:'https://mcdelivery.co.in/restaurants/pune/235/order-food-online-in-McDonalds-balewadi-balewadi',
    hours:daily('08:00-02:00'),
    hoursUrl:district+'mcdonalds-baner',
    menuUrl:'https://drivethruindex.com/restaurants/in/mh/pune/mcdonalds-235',
    delivery:true,
    priceNote:'Pickup and delivery menu',
    dishes:[
      item('McEgg burger',75,'Snack',false),
      item('McAloo Tikki',79,'Snack',true),
      item('McAloo Tikki with cheese',105,'Snack',true),
      item('McChicken',159,'Lunch',false),
      item('McVeggie',159,'Lunch',true),
      item('McSpicy paneer',225,'Lunch',true),
      item('McSpicy chicken',235,'Lunch',false),
      item('McSpicy Premium veg',259,'Dinner',true),
      item('McSpicy Premium chicken',269,'Dinner',false),
      item('McCheese veg',269,'Dinner',true),
      item('McCheese chicken',295,'Dinner',false)
    ]
  },
  {
    id:'n14350914364',name:'Ataraa All Day Kitchen & Bar',checked,
    address:'Next to Nandan Prospera, Balewadi High Street',
    phone:'+919970261655',
    cuisine:'Indian · Asian · Continental',
    url:ataraa,
    hours:daily('11:00-14:30,17:00-22:00'),
    hoursUrl:ataraa,
    amenities:['Rooftop'],
    amenitiesUrl:ataraa,
    menuUrl:ataraa,
    priceNote:'Restaurant menu',
    dishes:[
      item('Watermelon and feta salad',410,'Lunch'),
      item('Paneer and avocado toast',420,'Lunch'),
      item('Bok choy veg dumplings',490,'Snack',true),
      item('Beetroot pops with thecha',425,'Snack'),
      item('Kharda chicken tikka',510,'Snack',false),
      item('Chicken tikka pizza',450,'Lunch',false),
      item('Pumpkin risotto',480,'Lunch'),
      item('Tandoori chicken (half)',510,'Dinner',false),
      item('Butter chicken lasagna',550,'Dinner',false),
      item('Paneer pasanda',470,'Dinner'),
      item('Green Thai veg curry and jasmine rice',495,'Dinner',true),
      item('Goan surmai curry',675,'Dinner',false),
      item('Chicken red curry and jasmine rice',595,'Dinner',false),
      item('Cajun butter salmon',830,'Dinner',false)
    ]
  },
  // Shop 4 has an active listing. The closure at Shop 6 refers to a different listing.
  {
    id:'local-drink-of-thrones',name:'Drink of Thrones',checked,
    kind:'pub',
    address:'Shop 4, My World, near the KTM showroom, Balewadi High Street',
    lat:18.56754,
    lon:73.77626,
    phone:'+918956883608',
    cuisine:'Indian · Chinese · Bar food',
    url:'https://www.swiggy.com/restaurants/pune/baner/drink-of-thrones-1332219/dineout',
    hours:['00:00-01:30,12:30-23:45','00:00-01:30,12:30-23:45','00:00-01:00,12:30-23:45','00:00-01:30,12:30-23:45','00:00-01:30,12:30-23:45','00:00-01:30,12:30-23:45','00:00-01:30,12:30-23:45'],
    hoursUrl:drinkOfThrones,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:drinkOfThrones,
    menuUrl:drinkOfThrones,
    priceNote:'Listed menu',
    dishes:[
      item('Veg clear soup',229,'Lunch',true),
      item('Chicken Manchow soup',259,'Lunch',false),
      item('Achari paneer tikka',349,'Snack'),
      item('Garlic butter mushrooms',459,'Snack'),
      item('Hot chicken wings',559,'Snack',false),
      item('Veg Caesar salad',459,'Lunch',true),
      item('Chicken garden salad',369,'Lunch',false),
      item('Chilli garlic chicken fried rice',519,'Dinner',false),
      item('Chicken Hakka noodles',519,'Dinner',false),
      item('Green Thai prawn curry with rice',779,'Dinner',false),
      item('Dal makhani',459,'Dinner'),
      item('Butter chicken',589,'Dinner',false)
    ]
  },
  {
    id:'local-high-street-cafe',name:'The High Street Cafe',checked,
    kind:'cafe',
    address:'My World Society, Balewadi High Street',
    lat:18.5672,
    lon:73.77585,
    phone:'+917350000065',
    cuisine:'Coffee · Sandwiches · North Indian',
    url:district+'the-high-street-cafe-balewadi',
    hours:daily('09:30-23:15'),
    hoursUrl:highStreetCafe,
    amenities:['Delivery'],
    amenitiesUrl:highStreetCafe,
    menuUrl:listings+'the-high-street-cafe-balewadi-wntn1836pz/menu',
    priceNote:'Listed menu',
    dishes:[
      item('Masala chai',20,'Drink'),
      item('Black coffee',25,'Drink'),
      item('Coffee',30,'Drink'),
      item('Bun maska',40,'Breakfast'),
      item('Bun maska with jam',55,'Breakfast'),
      item('Masala omelette',80,'Breakfast',false),
      item('Aloo paratha',90,'Breakfast'),
      item('Paneer paratha',90,'Lunch'),
      item('Classic veg burger',69,'Lunch',true),
      item('Crispy chicken burger',129,'Lunch',false),
      item('Paneer sandwich',110,'Snack'),
      item('Grilled veg sandwich',90,'Snack',true),
      item('Grilled chicken sandwich',100,'Snack',false),
      item('Paneer mushroom roll',100,'Dinner'),
      item('Chocolate sandwich',90,'Dessert')
    ]
  },
  {
    id:'front-thehighstreetchaap',name:'The High Street Chaap',checked,
    kind:'fast_food',
    address:'Shop 1, Survey 16/2B, opposite Cummins, Balewadi High Street',
    lat:18.56856,
    lon:73.77541,
    phone:'+919922443355',
    cuisine:'Vegetarian · Soya chaap · Tikka',
    url:'https://magicpin.in/Pune/Balewadi/Restaurant/The-High-Street-Chaap/store/155ba26',
    hours:['16:00-22:30','16:00-22:30','16:00-22:30','16:00-22:30','17:00-22:30','16:00-22:30','16:00-22:30'],
    hoursUrl:thehighstreetchaap,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:thehighstreetchaap,
    menuUrl:thehighstreetchaap,
    priceNote:'Listed menu',
    dishes:[
      item('Achari soya chaap',275,'Snack',true),
      item('Afghani soya chaap',275,'Dinner',true),
      item('Banjara soya chaap',275,'Dinner',true),
      item('Chilli soya chaap',275,'Snack',true),
      item('Lemon soya chaap',275,'Snack',true),
      item('Malai soya chaap',275,'Dinner',true),
      item('Schezwan paneer tikka',275,'Dinner',true),
      item('Pudina paneer',275,'Dinner',true),
      item('Mushroom tikka',275,'Snack',true),
      item('Malai paneer and mushrooms',280,'Dinner',true)
    ]
  },
  {
    id:'local-atthe',name:'ATTHÉ',checked,
    aliases:['Atthe','Atthe Rooftop'],
    kind:'restaurant',
    address:'Unit 401, fourth floor, SK Business Bay, opposite Siemens, Balewadi High Street',
    lat:18.56888,
    lon:73.77529,
    phone:'+919175077717',
    cuisine:'Biryani · Chinese · North Indian',
    url:'https://magicpin.in/Pune/Balewadi/Restaurant/Atthe-Restaurant/store/4435308',
    hours:daily('12:00-23:30'),
    hoursUrl:atthe,
    amenities:['Delivery'],
    amenitiesUrl:atthe,
    menuUrl:atthe,
    priceNote:'Listed menu',
    dishes:[
      item('Butter chicken with two butter naans',399,'Lunch',false),
      item('Chicken biryani with raita and soft drink',469,'Lunch',false),
      item('Veg biryani with raita and soft drink',399,'Lunch',true),
      item('Masala peanuts',299,'Snack'),
      item('Spicy fries',349,'Snack'),
      item('Veg spring rolls (8)',399,'Snack',true),
      item('Crunchy corn',449,'Snack'),
      item('Kadhai chicken with jeera rice',439,'Dinner',false),
      item('Signature mutton with steamed rice',549,'Dinner',false),
      item('Burrani raita',199,'Dinner')
    ]
  },
  {
    id:'local-sadguru-food-corner',name:'Sadguru Food Corner',checked,
    kind:'restaurant',
    address:'Ground floor, opposite Dorabjees, Balewadi High Street',
    lat:18.57001,
    lon:73.77505,
    phone:'+918888709797',
    cuisine:'Vegetarian · Maharashtrian · Street food',
    url:'https://magicpin.in/Pune/Balewadi/Restaurant/Sadguru-Food-Corner/store/1779234',
    hours:daily('09:15-22:45'),
    hoursUrl:sadguruFoodCorner,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:sadguruFoodCorner,
    menuUrl:sadguruFoodCorner,
    priceNote:'Listed menu',
    dishes:[
      item('Tea',20,'Drink',true),
      item('Lemon tea',20,'Drink',true),
      item('Kachori',20,'Snack',true),
      item('Sabudana khichdi',70,'Breakfast',true),
      item('Regular thali',70,'Lunch',true),
      item('Special thali',120,'Dinner',true),
      item('Dal fry',150,'Lunch',true),
      item('Sev bhaji',120,'Lunch',true),
      item('Paneer bhurji curry',150,'Dinner',true),
      item('Paneer butter masala',160,'Dinner',true),
      item('Palak paneer',160,'Dinner',true),
      item('Dal khichdi',150,'Dinner',true)
    ]
  },
  {
    id:'local-agatya-pure-veg',name:'Agatya Pure Veg',checked,
    kind:'restaurant',
    address:'Survey 22/3, next to Manali Resto Bar, Cummins India Office Road, Baner',
    lat:18.56994,
    lon:73.77133,
    phone:'+919130096644',
    cuisine:'Vegetarian · South Indian · North Indian',
    url:agatyaPureVeg,
    hours:daily('08:00-23:00'),
    hoursUrl:agatyaPureVeg,
    amenities:['Delivery'],
    amenitiesUrl:agatyaPureVegMenu,
    menuUrl:agatyaPureVegMenu,
    priceNote:'Listed menu',
    dishes:[
      item('Upma',106,'Breakfast',true),
      item('Ragi dosa (3)',198,'Breakfast',true),
      item('Bengaluru masala dosa',191,'Breakfast',true),
      item('Palak plain dosa',158,'Breakfast',true),
      item('Sabudana khichdi',158,'Breakfast',true),
      item('Dahi wada',191,'Snack',true),
      item('Onion pakoda',172,'Snack',true),
      item('Chole bhature',224,'Lunch',true),
      item('Grilled paneer tikka sandwich',277,'Lunch',true),
      item('Mushroom cheese sandwich',264,'Lunch',true),
      item('Paneer butter masala',462,'Dinner',true),
      item('Dal makhani',330,'Dinner',true)
    ]
  },
  {
    id:'local-suchalis-amar-business-park',name:'Suchali’s Artisan Bakehouse',checked,
    kind:'bakery',
    address:'Unit 4, upper ground floor, A Building, Amar Business Park, Baner',
    lat:18.56866,
    lon:73.76781,
    phone:'+919667440872',
    cuisine:'Bakery · Coffee · Sandwiches',
    url:district+'suchalis-artisan-bakehouse-baner',
    hours:daily('07:00-23:00'),
    hoursUrl:suchalisAmarBusinessPark,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:suchalisAmarBusinessPark,
    menuUrl:orders+'suchalis-artisan-bakehouse-amar-business-park-baner-rest1076826',
    delivery:true,
    priceNote:'Delivery menu',
    dishes:[
      item('Butter croissant',225,'Breakfast',true),
      item('Almond croissant',300,'Breakfast',true),
      item('Pistachio raspberry croissant',280,'Breakfast',true),
      item('Everything bagel',180,'Breakfast',true),
      item('Toasted sesame bagel',180,'Breakfast',true),
      item('Morning bun',255,'Snack',true),
      item('Pain au chocolat',280,'Dessert',true),
      item('Spicy chicken roll',280,'Lunch',false),
      item('Spinach and mushroom roll',275,'Lunch',true),
      item('Cappuccino and paprika chicken sandwich',665,'Lunch',false),
      item('Cappuccino and peri-peri paneer sandwich',660,'Lunch',true),
      item('Cold coffee and peri-peri paneer sandwich',705,'Lunch',true)
    ]
  },
  {
    id:'local-smoothie-house',name:'Smoothie House',checked,
    kind:'cafe',
    address:'Showroom 2, ground floor, SK Business Bay, Balewadi High Street',
    lat:18.56881,
    lon:73.77531,
    phone:'+919601101197',
    cuisine:'Vegetarian · Smoothies · Coffee',
    url:district+'smoothie-house-2-balewadi',
    hours:daily('10:00-21:15'),
    hoursUrl:smoothieHouse,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:smoothieHouse,
    menuUrl:smoothieHouse,
    priceNote:'Listed menu',
    dishes:[
      item('Pink Flame smoothie',190,'Drink',true),
      item('Blueberry Breeze smoothie',273,'Drink',true),
      item('Ruby Rush smoothie',254,'Drink',true),
      item('Date and nut smoothie',275,'Drink',true),
      item('Berry Fusion smoothie',283,'Drink',true),
      item('Hazel Factory smoothie',255,'Drink',true),
      item('Muscle Maker smoothie',255,'Drink',true),
      item('Coffee and bagel',390,'Breakfast',true),
      item('Juice and bagel',390,'Snack',true),
      item('Smoothie (200 ml) and bagel',520,'Snack',true),
      item('Smoothie bowl and bagel',650,'Lunch',true)
    ]
  },
  {
    id:'local-boba-bhai',name:'Boba Bhai',checked,
    kind:'cafe',
    address:'Shop 2, upper ground floor, SK Business Bay, Survey 17/8, Balewadi',
    lat:18.56891,
    lon:73.77521,
    phone:'+918497818827',
    cuisine:'Bubble tea · Korean street food',
    url:bobaBhai,
    hours:daily('11:00-23:00'),
    hoursUrl:bobaBhai,
    amenities:['Delivery'],
    amenitiesUrl:bobaBhaiMenu,
    menuUrl:bobaBhaiMenu,
    priceNote:'Listed menu',
    dishes:[
      item('Tender coconut bubble tea',229,'Drink'),
      item('Mango coconut bubble tea',269,'Drink'),
      item('Royal Thai bubble tea',249,'Drink'),
      item('Taro lava bubble tea',249,'Drink'),
      item('Jamun kala khatta with popping boba',199,'Drink'),
      item('Peach iced tea with bubbles',199,'Drink'),
      item('Watermelon iced tea with bubbles',199,'Drink'),
      item('Kokum iced tea',249,'Drink'),
      item('Mango matcha bubble tea',249,'Drink'),
      item('Strawberry matcha bubble tea',279,'Drink')
    ]
  },
  {
    id:'local-seoul-burgers',name:'Seoul Burgers & Shakes',checked,
    kind:'fast_food',
    address:'Shop 2, SK Business Bay, Balewadi High Street',
    lat:18.56891,
    lon:73.77521,
    phone:'+917975673970',
    cuisine:'Korean burgers · Fries',
    url:seoulBurgers,
    deliveryOnly:true,
    hours:daily('11:00-23:00'),
    hoursUrl:seoulBurgers,
    amenities:['Delivery'],
    amenitiesUrl:seoulBurgers,
    menuUrl:seoulBurgers,
    delivery:true,
    priceNote:'Delivery menu',
    dishes:[
      item('Aloo tikki burger',129,'Snack',true),
      item('OG veggie burger',199,'Lunch',true),
      item('Barbecue paneer burger',279,'Lunch',true),
      item('Honey sriracha chicken burger',299,'Dinner',false),
      item('Buffalo chicken burger',299,'Dinner',false),
      item('Cluck and Crunch burger',329,'Dinner',false),
      item('Cheese potato balls (6)',198,'Snack'),
      item('Paneer popcorn (12)',199,'Snack'),
      item('Seasoned fries',179,'Snack'),
      item('Peri-peri fries',189,'Snack')
    ]
  },
  {
    id:'local-cycle-cafe',name:'Cycle Cafe',checked,
    kind:'cafe',
    address:'Survey 17/1, opposite Cummins, Balewadi High Street',
    lat:18.56996,
    lon:73.77456,
    phone:'+918446633287',
    cuisine:'Sandwiches · Eggs · Snacks',
    url:'https://www.swiggy.com/restaurants/pune/balewadi/cycle-cafe-1245636/dineout',
    hours:daily('11:00-02:00'),
    hoursUrl:cycleCafe,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:cycleCafe,
    menuUrl:cycleCafe,
    priceNote:'Listed menu',
    dishes:[
      item('Boiled egg',30,'Breakfast',false),
      item('Masala omelette',80,'Breakfast',false),
      item('Egg bhurji',80,'Breakfast',false),
      item('Cheese omelette',99,'Breakfast',false),
      item('Chicken kheema',110,'Lunch',false),
      item('Plain Maggi',40,'Snack'),
      item('Egg Maggi',80,'Snack',false),
      item('Chicken momos (6)',75,'Snack',false),
      item('Corn cheese sandwich',70,'Lunch'),
      item('Veg cheese sandwich',90,'Lunch',true),
      item('Chicken sandwich',120,'Lunch',false),
      item('Chocolate sandwich',90,'Dessert')
    ]
  },
  {
    id:'local-chinese-corner',name:'Chinese Corner',checked,
    kind:'restaurant',
    address:'Shop 3, D-Square Chaupati, opposite Cummins, Balewadi',
    lat:18.57074,
    lon:73.77293,
    phone:'+917428560426',
    cuisine:'Chinese',
    url:district+'chinese-corner-balewadi',
    hours:daily('11:00-22:00'),
    hoursUrl:chineseCorner,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:chineseCorner,
    menuUrl:'https://magicpin.in/Pune/Balewadi/Restaurant/Chinese-Corner/store/562477',
    priceNote:'Magicpin list prices',
    dishes:[
      item('Veg fried rice',140,'Lunch',true),
      item('Egg fried rice',140,'Lunch',false),
      item('Veg Schezwan rice',150,'Dinner',true),
      item('Chicken fried rice',150,'Dinner',false),
      item('Veg Schezwan noodles',150,'Dinner',true)
    ]
  },
  {
    id:'local-bob-brews',name:'BOB & Brews',checked,
    kind:'pub',
    address:'23/7/1, opposite Iris Society, Balewadi High Street, Baner',
    lat:18.57081,
    lon:73.77237,
    phone:'+919309466400',
    cuisine:'North Indian · Chinese · Seafood',
    url:'https://restaurant-guru.in/BOB-And-Brews-Pune',
    hours:daily('12:00-01:00'),
    hoursUrl:bobBrews,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:bobBrews,
    menuUrl:bobBrews,
    priceNote:'Listed menu',
    dishes:[
      item('Veg noodle soup',189,'Lunch',true),
      item('Mushroom cappuccino soup',205,'Lunch'),
      item('Chicken tom kha soup',225,'Dinner',false),
      item('Veg Shanghai noodles',329,'Lunch',true),
      item('Wok chicken rice bowl',359,'Lunch',false),
      item('Wok prawn noodle bowl',449,'Lunch',false),
      item('Pindi chole combo',399,'Dinner'),
      item('Paneer lababdar combo',425,'Dinner'),
      item('Dal makhani combo',425,'Dinner'),
      item('Murgh makhani combo',499,'Dinner',false),
      item('Peshawari chicken combo',499,'Dinner',false)
    ]
  },
  {
    id:'local-epicure-gloryaish',name:'Epicure by Gloryaish',checked,
    kind:'cafe',
    address:'Opposite Balewadi High Street Police Station, Baner',
    lat:18.56881,
    lon:73.77538,
    phone:'+918010789117',
    cuisine:'Sandwiches · Pasta · Burgers',
    url:district+'epicure-by-gloryaish-baner',
    hours:['11:00-24:00','11:00-24:00','12:45-24:00','11:00-24:00','11:00-24:00','11:00-24:00','11:00-24:00'],
    hoursUrl:epicureGloryaish,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:epicureGloryaish,
    menuUrl:epicureGloryaish,
    priceNote:'Listed menu',
    dishes:[
      item('White sauce pasta',99,'Lunch'),
      item('Red sauce pasta',109,'Lunch'),
      item('Veg cheeseburger',119,'Lunch',true),
      item('Chicken cheeseburger',129,'Lunch',false),
      item('Veg grilled club sandwich',149,'Lunch',true),
      item('Grilled chipotle corn sandwich',129,'Snack'),
      item('Grilled chocolate sandwich',149,'Dessert'),
      item('Salted fries',79,'Snack'),
      item('Peri-peri fries',89,'Snack'),
      item('Chipotle fries',99,'Snack')
    ]
  },
  {
    id:'local-trios',name:'Trios',checked,
    kind:'cafe',
    address:'Survey 17/7, Plot 30, Shivneri Park, near Cummins, Balewadi High Street',
    lat:18.56913,
    lon:73.7752,
    phone:'+917875117070',
    cuisine:'Indo-Chinese · Street food',
    url:district+'trios-1-baner',
    hours:daily('12:00-24:00'),
    hoursUrl:trios,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:trios,
    menuUrl:trios,
    priceNote:'Listed menu',
    dishes:[
      item('Veg Manchow soup',140,'Lunch',true),
      item('Veg sweet corn soup',180,'Lunch',true),
      item('Chicken clear soup',200,'Lunch',false),
      item('Veg Manchurian',260,'Snack',true),
      item('Mushroom Manchurian',270,'Snack'),
      item('Chilli paneer',280,'Snack'),
      item('Gobi 65',260,'Snack'),
      item('Paneer 65',270,'Snack'),
      item('Chicken Manchurian',310,'Dinner',false),
      item('Chicken 65',320,'Dinner',false),
      item('Pepper chicken',340,'Dinner',false),
      item('Honey chilli chicken',350,'Dinner',false)
    ]
  },
  {
    id:'local-bubas-pizzeria',name:'Buba’s Pizzeria',checked,
    kind:'fast_food',
    address:'Trios, Survey 17/7, Plot 30, Shivneri Park, Baner',
    lat:18.56913,
    lon:73.7752,
    cuisine:'Pizza · Pasta',
    url:bubasPizzeria,
    deliveryOnly:true,
    hoursNote:'The delivery listing uses the address of Trios.',
    menuUrl:bubasPizzeria,
    delivery:true,
    priceNote:'Delivery menu',
    dishes:[
      item('Classic veg pizza slice',135,'Snack',true),
      item('Classic non-veg pizza slice',150,'Snack',false),
      item('Margherita pizza',300,'Lunch',true),
      item('Veg Naples pizza',300,'Lunch',true),
      item('Indiana pizza',300,'Lunch',true),
      item('Romane pizza',375,'Dinner',false),
      item('Acadian pizza',375,'Dinner',false),
      item('Veg penne in white sauce',345,'Dinner',true),
      item('Non-veg penne in red sauce',420,'Dinner',false),
      item('Peri-peri fries',180,'Snack',true),
      item('Cold coffee',135,'Drink',true),
      item('Hot chocolate',195,'Drink',true)
    ]
  },
  {
    id:'local-b3-biryani',name:'B3',checked,
    kind:'restaurant',
    address:'Survey 16/1, opposite Balewadi Baner Police Station, Balewadi High Street',
    lat:18.56841,
    lon:73.77555,
    phone:'+917248920910',
    cuisine:'Hyderabadi dum biryani',
    url:'https://www.swiggy.com/restaurants/pune/balewadi/b3-1156523/dineout',
    hours:daily('12:00-16:30,18:00-23:00'),
    hoursUrl:b3Biryani,
    amenities:['Takeaway'],
    amenitiesUrl:b3Biryani,
    menuUrl:b3Biryani,
    priceNote:'Listed menu',
    dishes:[
      item('Chicken dum biryani (half)',100,'Lunch',false),
      item('Chicken dum biryani (full)',180,'Lunch',false),
      item('Chicken dum biryani (family)',700,'Dinner',false),
      item('Boneless chicken biryani (half)',150,'Lunch',false),
      item('Boneless chicken biryani (full)',250,'Lunch',false),
      item('Boneless chicken biryani (family)',900,'Dinner',false)
    ]
  },
  {
    id:'local-tossin-pizza',name:'Tossin Pizza',checked,
    kind:'fast_food',
    address:'101, Metropolis, Balewadi High Street, Baner',
    lat:18.57057,
    lon:73.77186,
    phone:'+918600786509',
    cuisine:'Pizza · Italian',
    url:'https://tossinpizza.com/order/baner-pune',
    hours:daily('11:00-05:00'),
    hoursUrl:'https://tossinpizza.com/store-locator/pune/baner-pune',
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:tossinPizza,
    menuUrl:tossinPizza,
    priceNote:'Listed menu · base prices',
    dishes:[
      item('Classic margherita pizza',239,'Lunch'),
      item('Double cheese margherita',299,'Lunch'),
      item('Farmer Style pizza',239,'Lunch'),
      item('Bianco mushroom pizza',324,'Dinner'),
      item('Texas barbecue veg pizza',324,'Dinner',true),
      item('Desi veg pizza',239,'Dinner',true),
      item('Hot buffalo veg pizza',324,'Dinner',true),
      item('Pull-apart garlic bread',419,'Snack'),
      item('Pepperoni garlic bread',619,'Snack',false),
      item('Chicken wings',279,'Snack',false)
    ]
  },
  {
    id:'local-momos-day',name:'Momo’s Day',checked,
    kind:'fast_food',
    address:'Opposite My World, Balewadi High Street, Baner',
    lat:18.56673,
    lon:73.77611,
    phone:'+917774059270',
    cuisine:'Tibetan · Momos',
    url:district+'momos-day-baner',
    hours:daily('13:00-24:00'),
    hoursUrl:momosDay,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:momosDay,
    menuUrl:momosDay,
    priceNote:'Listed menu',
    dishes:[
      item('Steamed veg momos',109,'Snack',true),
      item('Fried veg momos',129,'Snack',true),
      item('Veg kurkure momos',149,'Snack',true),
      item('Schezwan veg momos',159,'Snack',true),
      item('Steamed paneer momos',119,'Lunch'),
      item('Paneer peri-peri momos',149,'Lunch'),
      item('Paneer chilli momos',179,'Dinner'),
      item('Steamed chicken momos',119,'Snack',false),
      item('Fried chicken momos',139,'Snack',false),
      item('Tandoori chicken momos',179,'Dinner',false),
      item('Chicken chilli momos',179,'Dinner',false)
    ]
  },
  {
    id:'local-kiosk-kaffee',name:'Kiosk Kaffee',checked,
    kind:'cafe',
    address:'Survey 17/1/1/1, Balewadi High Street',
    lat:18.57006,
    lon:73.77504,
    phone:'+919021150281',
    cuisine:'Vegetarian · Coffee · Sandwiches',
    url:district+'kiosk-kaffee-1-balewadi',
    hours:daily('09:30-00:30'),
    hoursUrl:kioskKaffee,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:kioskKaffee,
    menuUrl:kioskKaffee,
    priceNote:'Listed menu',
    dishes:[
      item('Espresso',125,'Drink',true),
      item('Double espresso (60 ml)',139,'Drink',true),
      item('Americano (240 ml)',153,'Drink',true),
      item('Filter coffee (220 ml)',167,'Drink',true),
      item('Cappuccino',167,'Drink',true),
      item('Latte',167,'Drink',true),
      item('Mocha',181,'Drink',true),
      item('Butterscotch latte',209,'Drink',true),
      item('Hot chocolate',209,'Drink',true),
      item('Nutella hot chocolate',279,'Drink',true),
      item('Brownie hot chocolate',293,'Drink',true)
    ]
  },
  {
    id:'local-meridian-high-street',name:'Meridian Ice Cream',checked,
    kind:'ice_cream',
    address:'Ground floor, 7/1, Survey 23, Balewadi High Street, Laxman Nagar',
    lat:18.57075,
    lon:73.77286,
    phone:'+918888298496',
    cuisine:'Ice cream · Milkshakes',
    url:district+'meridian-ice-cream-balewadi',
    hours:daily('11:30-23:30'),
    hoursUrl:meridianHighStreet,
    amenities:['Takeaway'],
    amenitiesUrl:meridianHighStreet,
    menuUrl:orders+'meridian-ice-cream-baner-rest1091995',
    delivery:true,
    priceNote:'Delivery menu',
    dishes:[
      item('Vanilla ice cream (2 scoops)',81,'Dessert',true),
      item('Strawberry ice cream (2 scoops)',81,'Dessert',true),
      item('Raspberry ripple (2 scoops)',81,'Dessert',true),
      item('Gulkand ice cream (2 scoops)',92,'Dessert',true),
      item('Chocolate fudge ice cream (2 scoops)',92,'Dessert',true),
      item('Honey nut crunch (2 scoops)',92,'Dessert',true),
      item('Tender coconut ice cream (2 scoops)',92,'Dessert',true),
      item('Saffron almond pistachio (2 scoops)',92,'Dessert',true),
      item('Strawberries with cream',250,'Dessert',true),
      item('Strawberry mastani',180,'Drink',true),
      item('Strawberry shake',240,'Drink',true)
    ]
  },
  {
    id:'local-terminal-45',name:'Terminal 45',checked,
    kind:'pub',
    address:'Survey 23/7/1, opposite Iris Society, Balewadi High Street',
    lat:18.57074,
    lon:73.77288,
    phone:'+919117994545',
    cuisine:'Italian · Continental · Bar food',
    url:'https://www.swiggy.com/restaurants/pune/baner/terminal-45-1467245/dineout',
    hours:daily('11:30-16:00,19:00-24:00'),
    hoursUrl:terminal45,
    amenities:['Takeaway'],
    amenitiesUrl:terminal45,
    menuUrl:terminal45,
    priceNote:'Listed menu',
    dishes:[
      item('Caesar salad',595,'Lunch'),
      item('Citrus avocado salad',695,'Lunch'),
      item('Watermelon with burrata',795,'Lunch'),
      item('Roast tomato soup',495,'Lunch'),
      item('Corn and truffle soup',595,'Lunch'),
      item('Pumpkin coconut soup',495,'Lunch'),
      item('Lemon coriander chicken soup',595,'Dinner',false),
      item('Truffle edamame',595,'Snack'),
      item('Peri-peri fries',395,'Snack'),
      item('Avocado nachos',595,'Snack'),
      item('Pumpkin hummus and pita',525,'Snack'),
      item('Sticky chicken',695,'Dinner',false)
    ]
  },
  // Keep the branch menu photos. The independent price list appears to belong to a Chinese kitchen.
  {
    id:'local-theos-pizzeria',name:'Theo’s Pizzeria',checked,
    kind:'fast_food',
    address:'D-Square Food Court, near Baumer, Laxman Nagar, Balewadi High Street',
    lat:18.57104,
    lon:73.77148,
    phone:'+919130950444',
    cuisine:'Pizza · Italian',
    url:district+'theos-pizzeria-balewadi',
    hours:daily('18:00-02:00'),
    hoursUrl:theosPizzeria,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:theosPizzeria,
    menuUrl:'https://www.swiggy.com/restaurants/pune/balewadi/theo-s-pizzeria-1240253/dineout/menu',
    priceNote:'Swiggy Dineout · photographed menu · undated',
    dishes:[
      item('Classic Margherita pizza',369,'Main',true),item('Farm fresh pizza',399,'Main',true),
      item('BBQ paneer pizza',409,'Main',true),item('Peri-peri paneer pizza',409,'Main',true),
      item('Peri-peri chicken pizza',419,'Main',false),item('BBQ chicken pizza',419,'Main',false),
      item('Chicken pepperoni pizza',429,'Main',false),item('Theo’s OG chicken pizza',439,'Main',false)
    ]
  },
  {
    id:'local-hotel-sanman',name:'Hotel Sanman',checked,
    kind:'restaurant',
    address:'Survey 109/4, opposite My World, Baner',
    lat:18.5675,
    lon:73.77565,
    phone:'+918999353802',
    cuisine:'Seafood · Mughlai · North Indian',
    url:hotelSanman,
    hours:daily('11:30-15:30,19:30-22:30'),
    hoursUrl:hotelSanman,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:hotelSanman,
    menuUrl:hotelSanman,
    priceNote:'Listed menu',
    dishes:[
      item('Prawn curry',300,'Lunch',false),
      item('Surmai curry',400,'Lunch',false),
      item('Pomfret curry',450,'Lunch',false),
      item('Chicken masala',300,'Lunch',false),
      item('Mutton masala',350,'Dinner',false),
      item('Chicken wade',400,'Dinner',false),
      item('Mutton wade',450,'Dinner',false),
      item('Plain rice',80,'Lunch'),
      item('Jeera rice',120,'Dinner'),
      item('Prawn pulao',450,'Dinner',false)
    ]
  },
  {
    id:'local-chilimili-balewadi',name:'Chilimili',checked,
    kind:'restaurant',
    address:'Survey 16/1, near Cummins, Balewadi',
    lat:18.56848,
    lon:73.77536,
    phone:'+917888095885',
    cuisine:'Bengali · Rolls · Seafood',
    url:chilimiliBalewadi,
    hours:daily('12:00-22:30'),
    hoursUrl:chilimiliBalewadi,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:chilimiliBalewadi,
    menuUrl:chilimiliBalewadi,
    priceNote:'Listed menu',
    dishes:[
      item('Chicken kosha',310,'Lunch',false),
      item('Chicken with potato',310,'Lunch',false),
      item('Dahi chicken masala',325,'Dinner',false),
      item('Dhakai chicken',310,'Dinner',false),
      item('Masala prawns',320,'Snack',false),
      item('Bhapa ilish (1 piece)',500,'Lunch',false),
      item('Ilish paturi',530,'Dinner',false),
      item('Shorshe ilish',500,'Dinner',false),
      item('Rui katli',270,'Lunch',false),
      item('Rui in mustard gravy',270,'Lunch',false)
    ]
  },
  {
    id:'local-uttar-dakshin',name:'Uttar Dakshin',checked,
    kind:'restaurant',
    address:'Shop 1, Survey 16/1, Balewadi High Street',
    lat:18.56841,
    lon:73.77547,
    phone:'+917028374441',
    cuisine:'North Indian · South Indian',
    url:uttarDakshin,
    hours:daily('08:00-21:00'),
    hoursUrl:uttarDakshin,
    amenities:['Takeaway','Delivery'],
    amenitiesUrl:uttarDakshin
  },
  {
    id:'local-dilli-se-dabba',name:'Dilli Se Dabba by The Lady Bawarchi',checked,
    kind:'restaurant',
    address:'Shop 3, Spot 16, opposite Siemens, Balewadi High Street',
    lat:18.56854,
    lon:73.77587,
    phone:'+919818760516',
    url:dilliSeDabba,
    deliveryOnly:true,
    amenities:['Delivery'],
    amenitiesUrl:dilliSeDabba
  },
  {
    // The same kitchen also operates The Good Bowl, with a separate ordering page.
    id:'local-truth-bowl',name:'Truth Bowl',checked,
    kind:'restaurant',
    address:'Unit 101, first floor, One West, Balewadi High Street',
    lat:18.566908,
    lon:73.775947,
    url:orders+'truth-bowl-balewadi-rest1053723',
    menuUrl:orders+'truth-bowl-balewadi-rest1053723',
    deliveryOnly:true,
    delivery:true,
    amenities:['Delivery'],
    amenitiesUrl:orders+'truth-bowl-balewadi-rest1053723'
  },
  {
    id:'local-kps-food-corner',name:'KPS Food Corner',checked,
    kind:'restaurant',
    address:'Opposite Gate 1, Balewadi High Street, Baner',
    lat:18.56889,
    lon:73.77541,
    phone:'+919689682715',
    url:listings+'kps-food-corner-vasant-vihar-ba71bm6wk6'
  },
  {
    id:'local-aromica-iris',name:'Caffee Aromica · Outlet 2',checked,
    aliases:['Caffee Aromica outlet 2'],
    kind:'cafe',
    address:'23/7/1, opposite Iris Society, Laxman Nagar, Baner',
    lat:18.57072,
    lon:73.77236,
    cuisine:'Coffee',
    url:listings+'caffee-aromica-outlet-2-pimpri-chinchwad-yyg3qatrh3'
  },
  {
    id:'local-rubabdaar',name:'Rubabdaar',checked,
    kind:'restaurant',
    address:'23/7/1, opposite Iris Society, Balewadi High Street',
    lat:18.57075,
    lon:73.7727,
    phone:'+918686309999',
    url:listings+'rubabdaar-pimpri-chinchwad-w633mj3nh5'
  }
];

export const retiredMiddle=[
  {
    id:'n9348284339',name:'Terttulia Bistro',
    url:'https://restaurant-guru.in/Tertulia-Pune',
    reason:'Terttulia closed here. Ek Quarter by Kukoo now trades on this stretch of High Street.'
  },
  {
    id:'n6113753515',name:'Oh So Stoned',
    url:'https://magicpin.in/Pune/Balewadi/Restaurant/Oh-So-Stoned%21/store/84660',
    reason:'The listing for Shop 2 at My World reports the outlet has shut down.'
  },
  {
    id:'ov-a802b8ab-a267-4556-8a36-cb9f91c3205e',name:'Wada Culture',
    url:'https://magicpin.in/Pune/Baner/Restaurant/Wada-Culture/store/27a34a',
    reason:'The Baner outlet at 119–120 Balewadi Road is listed as shut down.'
  },
  {
    id:'n6258893451',name:'Iron Bar & Grill',
    url:'https://wanderlog.com/place/details/4893388/iron-bar--grill',
    reason:'The Unit 27 listing is marked permanently closed.'
  },
  {
    id:'n6113753531',name:'Incognito',
    url:'https://restaurant-guru.in/Incognito-Pune-2',
    reason:'The Balewadi High Street outlet is marked permanently closed.'
  },
  {
    id:'ov-8d713dae-ecfe-4f73-972f-362f69296ac0',name:'Spicecourt BANER',
    url:'https://indiarestros.com/r/spicecourt-restaurant-and-bar-baner-bjbwsz6w7t',
    reason:'The branch opposite Nexa is outside 700 m, at 18.55989, 73.76986.'
  },
  {
    id:'n12770264132',name:'Baker\'s Basket',
    url:'https://www.bakersbasket.in/locateus.html',
    reason:'The branch directory places this outlet at Shop 4, Beverly Hills, Pan Card Club Road, outside the guide area.'
  },
  {
    id:'ov-0b87086a-cd33-4bd4-8e35-323d8ea9c4af',name:'Mitho MOMOS',
    url:'https://heypune.in/listing/mitho-momos-baner/',
    reason:'Moved from Balewadi High Street to Shop 11, Westros, Park Marina Road, outside the guide area.'
  }
];
