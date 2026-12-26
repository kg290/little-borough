// Prices on the Baner Road and High Street storefronts, in INR. Keep the
// source menu a click away. Photos of unpriced names never imply ₹0 items.
const checked='2026-12-26';
const daily=hours=>Array(7).fill(hours);
const item=(name,price,meal,veg)=>({name,price,meal,...(veg===undefined?{}:{veg})});
const listing='https://indiarestros.com/r/';
const order='https://www.swiggy.com/city/pune/';
const district='https://www.district.in/dining/pune/';
const delivery={delivery:true,priceNote:'Delivery menu'};
const listed={priceNote:'Listed menu'};
const chaiSet=(name,price,tea='Chai')=>({...item('Ginger '+tea+' (2 cups) & '+name,price,'Breakfast',true),servings:2});

export const streetFood=[
  {
    id:'local-brew-culture',name:'Brew Culture',kind:'cafe',phone:'+917264811818',checked,lat:18.56966,lon:73.77136,
    address:'Laxman Nagar, Balewadi High Street',cuisine:'Coffee · Shakes',
    url:'https://www.swiggy.com/restaurants/pune/balewadi/brew-culture-761374/dineout',
    hours:daily('00:00-01:30,09:00-23:45'),hoursUrl:listing+'brew-culture-balewadi-balewadi-m4m5h31re7',
    hoursNote:'IndiaRestros shows a short break before midnight. Swiggy lists a 1 am close.',
    menuUrl:listing+'brew-culture-balewadi-balewadi-m4m5h31re7/menu',priceNote:'Listed menu · Oct 2026',
    dishes:[
      item('Espresso',69,'Drink'),item('Americano',69,'Drink'),item('Cappuccino',79,'Drink'),
      item('Iced americano',79,'Drink'),item('Café latte',79,'Drink'),
      item('Brew vanilla',89,'Drink'),item('Brew Irish',89,'Drink'),item('Brew hazelnut',89,'Drink'),
      item('Brew tiramisu',89,'Drink'),item('Café mocha',99,'Drink'),
      item('Coffee frappe',109,'Drink'),item('Caramel frappe',129,'Drink'),
      item('Cocoa frappe',129,'Drink'),item('Java chip frappe',149,'Drink'),
      item('Cookie crumble frappe',149,'Drink'),item('Double chocolate frappe',149,'Drink')
    ]
  },
  {
    id:'local-we-idliwale-barroom',name:'We Idliwale Barroom',aliases:['We Idliwale Bar Room'],kind:'restaurant',checked,
    lat:18.56697,lon:73.77595,address:'Unit 102, first floor, One West, Balewadi High Street',
    cuisine:'South Indian · Biryani',url:'https://www.weidliwale.com/',
    hours:daily('12:00-01:30'),hoursUrl:listing+'we-idliwale-barroom-balewadi-28680bkpya',
    menuUrl:listing+'we-idliwale-barroom-balewadi-28680bkpya/menu',priceNote:'Listed menu · Oct 2026',
    dishes:[
      item('Idli (3)',60,'Snack',true),item('Dosse (2)',60,'Snack',true),
      item('Neer dosa (2)',60,'Snack',true),item('Parotta (1)',60,'Snack'),
      item('Appam (1)',60,'Snack'),item('Idiyappam (2)',60,'Snack',true),
      item('Potato gassi',445,'Lunch',true),item('Fish gassi',990,'Lunch',false),
      item('Prawn gassi',755,'Lunch',false),item('Pineapple curry',460,'Lunch',true),
      item('Veg kurma',470,'Lunch',true),item('Chettinad chicken',610,'Dinner',false),
      item('Chicken ishtew',545,'Dinner',false),item('Coastal veg biryani',520,'Lunch',true),
      item('Ambur chicken biryani',575,'Dinner',false),item('Dindigul mutton biryani',690,'Dinner',false),
      item('Coastal prawn biryani',690,'Dinner',false),item('Filter coffee opera',400,'Dessert')
    ]
  },
  {
    id:'n12307079671',name:'Huber & Holly',kind:'ice_cream',checked,
    address:'Survey 23, Circuit House, Balewadi High Street',phone:'+919175994200',
    cuisine:'Ice cream · Desserts',url:'https://www.huberandholly.com/stores',
    hours:daily('11:00-01:45'),hoursUrl:listing+'huber-and-holly-baner-pune-balewadi-xe7htsjw3b',
    menuUrl:listing+'huber-and-holly-baner-pune-balewadi-xe7htsjw3b/menu',...listed,
    dishes:[
      item('Oh So Chocolate (125 g)',269,'Dessert',true),item('Blondie (125 g)',269,'Dessert',true),
      item('Belgian brownie (125 g)',269,'Dessert',true),item('Lemon pie',419,'Dessert',true),
      item('Mint chocolate fudge',419,'Dessert',true),item('Raspberry sorbet',419,'Dessert',true),
      item('Sicilian pistachio',419,'Dessert',true),item('Strawberry matcha',419,'Dessert',true),
      item('Tiramisu',419,'Dessert',true),item('Jamun sorbet',419,'Dessert',true),
      item('Malai kulfi',419,'Dessert',true),item('Blueberry cheesecake',419,'Dessert',true)
    ]
  },
  {
    id:'local-si-nonnas',name:'Si Nonna’s',aliases:['Si Nonnas','Si Nonna’s The Original Sourdough Pizza'],
    kind:'restaurant',checked,lat:18.56637,lon:73.77681,survey:true,
    address:'Shop 4, ground floor, Solitaire Business Hub, Balewadi High Street',cuisine:'Italian · Sourdough pizza',
    url:listing+'si-nonna-s-the-original-sourdough-pizza-balewadi-pune-balewa-ff3gxbrw32',
    hours:daily('11:00-24:00'),menuUrl:listing+'si-nonna-s-the-original-sourdough-pizza-balewadi-pune-balewa-ff3gxbrw32/menu',
    ...delivery,dishes:[
      item('Marinara pizza (12″)',549,'Lunch',true),item('Margherita pizza (12″)',679,'Lunch',true),
      item('Four cheese pizza (12″)',905,'Dinner',true),item('Truffle mushroom pizza (12″)',979,'Dinner',true),
      item('Chicken pesto pizza (12″)',879,'Dinner',false),item('Ortolano pizza (12″)',1049,'Dinner',true),
      item('Cherry tomato and olive panuozzo',419,'Snack',true),item('Mushroom and pepper panuozzo',419,'Snack',true),
      item('Roast chicken and pesto panuozzo',459,'Snack',false),item('Eggplant parmigiana',475,'Dinner',true),
      item('Garlic sourdough',279,'Snack',true),item('Rosemary focaccia',279,'Snack',true),
      item('Tiramisu',525,'Dessert')
    ]
  },
  {
    id:'front-toscano',name:'Toscano',kind:'restaurant',checked,
    lat:18.5708498,lon:73.7738466,survey:true,
    address:'Unit 1, ground floor, Panchshil Business Park, Phase II, Balewadi High Street',
    cuisine:'Italian · Pizza',url:'https://www.toscano.co.in/restaurants/pune/balewadi',
    hours:daily('12:00-15:45,18:30-23:45'),hoursNote:'Lunch and dinner service as published by Toscano.',
    menuUrl:listing+'toscano-balewadi-balewadi-ny1r3rb5wc/menu',priceNote:'Listed menu · Oct 2026',
    dishes:[
      item('Margherita pizza',605,'Lunch',true),item('Pesto and nuts pizza',605,'Lunch',true),
      item('Potato and burrata pizza',605,'Lunch',true),item('Farmhouse vegetable pizza',605,'Dinner',true),
      item('BBQ chicken pizza',668,'Dinner',false),item('Harissa chicken pizza',668,'Dinner',false),
      item('Pesto chicken and egg pizza',668,'Dinner',false),item('Smoked salmon and onion pizza',719,'Dinner',false),
      item('Parma ham pizza',719,'Dinner',false),item('All meat pizza',719,'Dinner',false),
      item('Half-and-half veg pizza',749,'Lunch',true),item('Half-and-half non-veg pizza',819,'Dinner',false),
      item('Olive and jalapeño garlic bread',279,'Snack',true),item('Pesto and tomato garlic bread',279,'Snack',true),
      item('Mushroom and olive garlic bread',279,'Snack',true),item('Harissa chicken garlic bread',339,'Snack',false),
      item('Pesto chicken garlic bread',299,'Snack',false)
    ]
  },
  {
    id:'front-teapost',name:'Tea Post',kind:'cafe',checked,
    lat:18.5708553,lon:73.7741308,survey:true,
    address:'Unit 4, ground floor, Panchshil Business Park, Balewadi High Street',
    cuisine:'Chai · Vegetarian snacks',url:district+'tea-post-balewadi',hours:daily('00:00-24:00'),
    hoursNote:'District and Magicpin list 24-hour service. Swiggy shows a shorter window.',
    menuUrl:listing+'tea-post-balewadi-jahrfw5z3m/menu',priceNote:'Listed menu · Oct 2026',
    dishes:[
      chaiSet('poha',240),chaiSet('maska bun',244),chaiSet('upma',255),chaiSet('khichu',275),
      chaiSet('handvo',355),chaiSet('Kota Kachori (4 Pcs)',244),chaiSet('Samosa (4 Pcs)',244,'Tea'),
      chaiSet('Thepla (3 Pcs)',244),chaiSet('aloo paratha',315),chaiSet('bread pakoda',270),
      item('Samosa tub',349,'Snack',true),item('Kachori tub',349,'Snack',true)
    ]
  },
  {
    id:'front-merwanscakestop',name:'Merwans Cake Stop',aliases:['Merwans Cake Shop'],kind:'bakery',checked,
    lat:18.5681621,lon:73.7673774,survey:true,
    address:'Shop 4, Amar Sadanand Tech Park, Baner Road',phone:'+918329892417',
    cuisine:'Bakery · Rolls · Cakes',url:listing+'merwans-cake-shop-balewadi-a92dypfys0',
    hours:daily('10:00-23:30'),menuUrl:listing+'merwans-cake-shop-balewadi-a92dypfys0/menu',...listed,
    dishes:[
      item('London cake (500 g)',670,'Dessert',true),item('London cake (1 kg)',1340,'Dessert'),
      item('London pastry',121,'Dessert'),item('Chicken pizza',85,'Snack',false),
      item('Pepper veg mayo roll',46,'Snack',true),item('Paneer patties',53,'Snack',true),item('Veg calzone',46,'Snack',true)
    ]
  },
  {
    id:'front-skumarwadewale',name:'S. Kumar Wadewale',kind:'fast_food',checked,
    lat:18.5685108,lon:73.7754116,survey:true,
    address:'Shop 1, Survey 16/1, near Cummins, Balewadi',phone:'+918411968679',
    cuisine:'Maharashtrian · Breakfast',url:district+'s-kumar-wadewale-2-baner',hours:daily('04:00-03:00'),
    menuUrl:listing+'s-kumar-wadewale-baner-y49wqsw3y6/menu',priceNote:'Listed menu · Oct 2026',
    dishes:[
      item('Aloo paratha',100,'Breakfast',true),item('Gobi paratha',100,'Breakfast',true),
      item('Methi paratha',100,'Breakfast',true),item('Kanda paratha',100,'Breakfast',true),
      item('Matar paratha',100,'Breakfast',true),item('Paneer paratha',110,'Breakfast',true),
      item('Paneer cheese paratha',120,'Lunch',true),item('Aloo cheese paratha',120,'Lunch',true),
      item('Veg pulao',90,'Lunch',true),item('Dal khichdi',100,'Dinner',true),item('Cheese veg pulao',110,'Dinner',true)
    ]
  },
  {
    id:'front-shandarmomo',name:'Shandar Momo',kind:'fast_food',checked,phone:'+918421723050',
    lat:18.5685406,lon:73.7753955,survey:true,
    aliases:['Shandar Momo & Spring Roll','Shandar Momos'],address:'Balewadi High Street, near Cummins',
    cuisine:'Nepali · Momos',url:listing+'shandar-momo-and-spring-roll-the-origins-of-nepal-balewadi-x1d3vgw9cw',
    hours:daily('12:30-23:00'),menuUrl:listing+'shandar-momo-and-spring-roll-the-origins-of-nepal-balewadi-x1d3vgw9cw/menu',...listed,
    dishes:[
      item('Paneer steamed momos (8)',110,'Snack',true),item('Paneer kurkure momos (8)',120,'Snack',true),
      item('Chicken steamed momos (8)',125,'Snack',false),item('Special chicken steamed momos (8)',130,'Snack',false),
      item('Crispy chicken momo',130,'Snack',false)
    ]
  },
  {
    id:'front-kingshawarma',name:'King Shawarma',aliases:['The King Shawarma'],kind:'fast_food',checked,
    lat:18.5642763,lon:73.7758227,survey:true,
    address:'Shop 3, Survey 113/7, Ganraj Chowk, Baner Road',phone:'+919136699199',
    cuisine:'Shawarma',url:listing+'the-king-shawarma-baner-baner-5qf85b1q66',
    hours:daily('11:00-23:30'),menuUrl:listing+'the-king-shawarma-baner-baner-5qf85b1q66/menu',...listed,
    dishes:[
      item('Egg shawarma',160,'Snack',false),item('Spicy egg shawarma',170,'Snack',false),
      item('Schezwan egg shawarma',170,'Snack',false),item('Double egg shawarma',190,'Snack',false),
      item('Egg cheese shawarma',190,'Snack',false),item('Regular chicken shawarma',175,'Snack',false),
      item('Achari chicken shawarma',210,'Snack',false),item('Spicy chicken shawarma',200,'Snack',false),
      item('Schezwan chicken shawarma',200,'Snack',false),item('Double chicken shawarma',210,'Dinner',false),
      item('Cheese chicken shawarma',215,'Dinner',false),item('Open chicken shawarma plate',350,'Dinner',false)
    ]
  },
  {
    id:'front-themomowala',name:'The Momo Wala',kind:'fast_food',checked,phone:'+919130008989',
    lat:18.5642727,lon:73.7758644,survey:true,
    address:'Shop 2, Survey 113/7, near Ganraj Chowk, Baner',cuisine:'Momos',
    url:'https://www.swiggy.com/restaurants/pune/baner/the-momo-wala-559217/dineout',
    hours:daily('12:00-23:00'),hoursUrl:'https://restaurant-guru.in/The-Momo-Wala-Pune-2',
    hoursNote:'Restaurant Guru lists noon. Swiggy shows a 1 pm start.',
    menuUrl:order+'the-momo-wala-baner-rest559217',...delivery,
    dishes:[
      item('Paneer steamed momos',119,'Snack',true),item('Paneer fried momos',129,'Snack',true),
      item('Tandoori paneer momos',179,'Snack',true),item('Chicken steamed momos',119,'Snack',false),
      item('Chicken kurkure momos',169,'Snack',false),item('Chicken tandoori momos',179,'Snack',false),
      item('Chicken fried momos',129,'Snack',false),item('Butter fried chicken momos',149,'Snack',false),
      item('Chicken malai tandoori momos',189,'Snack',false)
    ]
  },
  {
    id:'front-cakecircle',name:'Cake Circle',kind:'bakery',checked,cuisine:'Cakes · Pastries',
    lat:18.5642673,lon:73.7759307,survey:true,
    address:'Shop 1A, Survey 113/7, Ganraj Chowk, Baner',
    menuUrl:order+'cake-circle-ganraj-chowk-baner-rest814531',...delivery,
    dishes:[
      item('Fresh fruit cake (500 g)',720,'Dessert',true),item('Choco hazelnut cake (500 g)',715,'Dessert',true),
      item('Black forest cake',560,'Dessert',true),item('Choco black forest cake',650,'Dessert',true),
      item('Choco crunch cake',670,'Dessert',true),item('Blackcurrant cake',650,'Dessert',true),
      item('Dutch truffle cake',720,'Dessert',true),item('Swiss chocolate cake',720,'Dessert',true),
      item('All in one cake (1 kg)',1350,'Dessert',true),item('Blueberry cake (1 kg)',1390,'Dessert',true),
      item('Chocolate drop cake (1 kg)',1380,'Dessert',true),item('Mixed fruit cake (1 kg)',1390,'Dessert',true)
    ]
  },
  {
    id:'front-subhedarbiryani',name:'Subhedar Biryani',aliases:['Subedar Biryani Baner'],kind:'restaurant',checked,
    lat:18.56425,lon:73.77577,address:'Survey 113/7, Ganraj Chowk, Baner',phone:'+918484875139',
    cuisine:'Maharashtrian · Biryani · Thalis',url:listing+'subedar-biryani-baner-baner-w5k7xc28qk',
    hours:daily('12:00-23:00'),menuUrl:listing+'subedar-biryani-baner-baner-w5k7xc28qk/menu',...listed,
    dishes:[
      item('Egg thali',196,'Lunch',false),item('Chicken fry thali',350,'Lunch',false),
      item('Chicken rassa thali',280,'Lunch',false),item('Mutton fry thali',420,'Lunch',false),
      item('Mutton rassa thali',364,'Lunch',false),item('Kolhapuri chicken masala thali',420,'Dinner',false),
      item('Kolhapuri mutton masala thali',490,'Dinner',false),item('Chicken lollipop',140,'Snack',false),
      item('Akkha masoor',168,'Lunch',true),item('Baingan masala',168,'Lunch',true),item('Dal tadka',168,'Lunch',true),
      item('Green peas masala',196,'Dinner',true),item('Shev bhaji',168,'Dinner',true),
      item('Chicken handi',420,'Dinner',false),item('Chicken Kolhapuri',392,'Dinner',false),item('Chicken masala',350,'Dinner',false)
    ]
  },
  {
    id:'front-paramhanspureveg',name:'Paramhans Pure Veg',kind:'restaurant',checked,
    lat:18.56398,lon:73.7776212,survey:true,
    cuisine:'Vegetarian · North Indian',address:'Shop 1, Survey 85A, Ganraj Chowk, Baner–Mahalunge Road',
    url:'https://magicpin.in/Pune/Baner/Restaurant/Paramhans-Pure-Veg/store/524337',
    menuUrl:order+'paramhans-pure-veg-dange-chouk-road-baner-rest641852',...delivery,
    dishes:[
      item('Dal fry',260,'Lunch',true),item('Dal tadka',320,'Lunch',true),item('Veg Kolhapuri',340,'Lunch',true),
      item('Veg lababdar',340,'Dinner',true),item('Methi paneer',360,'Dinner',true),item('Paneer butter masala',400,'Dinner',true)
    ]
  },
  {
    id:'front-belge',name:'Belgè',aliases:['Belge Cakes and More'],kind:'bakery',checked,
    lat:18.5642628,lon:73.7756465,survey:true,
    cuisine:'Cakes',address:'Survey 118/4, Baner–Mahalunge Road',
    url:'https://magicpin.in/Pune/Baner/Restaurant/Belge-Cakes-and-More/store/561696',
    menuUrl:order+'belge-cakes-and-more-aundh-baner-rest702030',...delivery,
    dishes:[
      item('Choco Italia cake (500 g)',659,'Dessert'),item('German black forest cake (500 g)',589,'Dessert'),
      item('Pineapple cake (500 g)',599,'Dessert'),item('Wild blueberry cake (500 g)',699,'Dessert'),
      item('Death by chocolate cake (500 g)',799,'Dessert'),item('Caramel butterscotch cake (500 g)',599,'Dessert'),
      item('Chocolate mousse cake (500 g)',599,'Dessert'),item('Oreo cookies and cream cake (500 g)',699,'Dessert'),
      item('Fresh fruit cake (500 g)',875,'Dessert')
    ]
  },
  {
    id:'front-jhakaas',name:'Jhakaas',aliases:['Jhakaas Restro'],kind:'restaurant',checked,
    address:'Shop 2, opposite the police chowki, Balewadi',lat:18.56873,lon:73.77540,
    cuisine:'Chinese · Rolls',url:listing+'jhakaas-restro-balewadi-c35gy4qc1y',
    menuUrl:'https://www.swiggy.com/restaurants/pune/balewadi/jhakaas-restro-640515/dineout/menu'
  },
  {
    id:'front-chaistreet',name:'Chai Street',kind:'cafe',checked,cuisine:'Tea · Coffee',
    lat:18.5690854,lon:73.7751501,survey:true,
    address:'Shivneri Park Road, opposite Siemens, Balewadi High Street',phone:'+918855822078',
    url:listing+'chai-street-vasant-vihar-01rqp7kmzq'
  },
  {
    id:'front-bombaychaapcorner',name:'Bombay Chaap Corner',kind:'fast_food',checked,cuisine:'Chaap · Rolls',
    lat:18.5689887,lon:73.7751776,survey:true,
    address:'Shivneri Park Road, opposite Siemens, Balewadi High Street',
    url:'https://magicpin.in/Pune/Baner/Restaurant/Bombay-Chaap-Corner/store/1588abb',
    menuUrl:order+'bombay-chaap-corner-laxmi-nagar-baner-rest710058',...delivery,
    dishes:[item('Schezwan paneer roll',199,'Snack',true),item('Achari paneer roll',199,'Snack',true)]
  },
  {
    id:'front-creamstone',name:'Cream Stone',kind:'ice_cream',checked,
    lat:18.5685912,lon:73.7672107,survey:true,
    address:'Ground floor, Amar Business Park, opposite Sadanand Resorts, Baner Road',
    cuisine:'Ice cream · Desserts',url:district+'cream-stone-ice-cream-baner',
    hours:daily('10:30-24:00'),hoursUrl:listing+'cream-stone-baner-3zkdewv1e9',
    menuUrl:'https://www.swiggy.com/restaurants/pune/baner/cream-stone-ice-cream-5494/dineout/menu'
  },
  {
    id:'front-statsrooftopsportslounge',name:'Stats Rooftop Sports Lounge',kind:'pub',checked,
    lat:18.5645311,lon:73.7748413,survey:true,
    address:'Fourth floor, Unity Commercial, Ganraj Chowk',temporarilyClosed:true,
    hoursNote:'District lists dining as temporarily closed.',url:district+'stats-rooftop-sports-lounge-baner',
    menuUrl:listing+'stats-rooftop-cafe-baner-9aq2e0t12z/menu',...listed,
    dishes:[
      item('Veg Manchow soup',120,'Snack',true),item('Veg sweet corn soup',120,'Snack',true),
      item('Chicken Manchow soup',140,'Snack',false),item('Chicken sweet corn soup',140,'Snack',false),
      item('Veg seekh kebab',150,'Snack',true),item('Paneer tikka',180,'Snack',true),
      item('Chicken 65',220,'Snack',false),item('Butter chicken',230,'Dinner',false)
    ]
  }
];
