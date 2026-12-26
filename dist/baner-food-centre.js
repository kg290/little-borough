// Branch-specific additions to the food guide within 300 m of Amar Paradigm.
// Prices are rupees per named serving. Delivery listings are marked separately.
const checked='2026-12-26';
const item=(name,price,meal,veg)=>({name,price,meal,...(veg===undefined?{}:{veg})});
const delivery={delivery:true,priceNote:'Delivery menu'};
const orders='https://www.swiggy.com/city/pune/';
const district='https://www.district.in/dining/pune/';
const misalHours='https://www.swiggy.com/restaurants/pune/baner/thorat-s-baarbeque-misal-890708/dineout/menu';
const misalMenu='https://www.google.com/maps/place/Thorat%27s+Barbeque+Misal-+Baner/@18.5669729,73.7714345,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2bfe4ed8c473f:0x2cfd0f77c40dfa21!8m2!3d18.5669729!4d73.7714345!16s%2Fg%2F11j8m9y1w3';
const annies=district+'annies-bar-and-kitchen-1-baner';
const natural='https://www.google.com/maps/search/?api=1&query=Cafe%20Natural%20Baner%20Pune&query_place_id=ChIJreTFYei_wjsRtWNmQOhhsUo';
const banaMenu='https://www.google.com/maps/place/Marathi+Bana+-+Authentic+Kolhapuri+Thalis/@18.5667857,73.771366,19z/data=!4m7!3m6!1s0x3bc2bf14962209c7:0x4e73e085e087ea9d!8m2!3d18.5667857!4d73.771366!10e9!16s%2Fg%2F11z_l56zp8';
const soyMenu='https://www.swiggy.com/restaurants/pune/baner/soy-affair-chinese-bistro-37008/dineout/menu';
const mh99Menu='https://www.google.com/maps/place/MH99+BURGERS+-+BANER/@18.5650408,73.7735118,17z/data=!4m7!3m6!1s0x3bc2bfdd103e9aa3:0x73d41f1e913181fa!8m2!3d18.5650408!4d73.7735118!10e9!16s%2Fg%2F11nvy_78p3';
const krishnaPizza=district+'dominos-pizza-1-baner';
const dalchaSign='https://www.google.com/maps/@?api=1&map_action=pano&pano=7HqINjmD87XwTBY8bbC3-g&viewpoint=18.5656729,73.7724216&heading=94.61&pitch=-5.66&fov=37';
const buffetMenu=district+'de-dana-dan-balewadi';
const rawajiMenu='https://www.swiggy.com/restaurants/pune/baner/yaa-rawaji-860286/dineout/menu';
const nisargMenu='https://www.google.com/maps/place/Nisarg+misal+baner+(+निसर्ग+मिसळ+बाणेर+)/@18.5650474,73.7734294,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2bf0022d231ed:0xb687da04e2f2083d!8m2!3d18.5650474!4d73.7734294!16s%2Fg%2F11njmfgv77';

export const retiredCentre=[
  {
    id:'front-motherskitchen',name:"Mother's Kitchen",
    reason:'The first-floor restaurant in Baner Biz Bay is permanently closed. Marathi Bana now lists B101.',
    url:'https://www.google.com/maps/place/Mother%27s+Kitchen/@18.5667525,73.771411,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2b935dc2d118f:0x99ec4d2d386e32c2!8m2!3d18.5667525!4d73.771411!16s%2Fg%2F1hm5ycmxr'
  },
  {
    id:'n6116153820',name:'Orion',
    reason:"Annie's now lists the first floor at Aspirations. Orion could not be confirmed there.",
    url:orders+'annies-bar-and-kitchen-baner-rest1374107'
  },
  {
    id:'ov-05542be1-cfc9-4b33-a90b-c3fd25e03a94',name:'Pandharpuri Chai',
    reason:'The published number belongs to the Pride Prakalap office near Orchid Hotel. No café confirmed at S/112-5.',
    url:'https://pandharpurichai.com/contact-me.php'
  },
  {
    id:'ov-443a7912-e0c2-4aef-a27d-7badadcd0342',name:'Absolute Barbecues',
    reason:'The Aspirations outlet is marked permanently closed.',
    url:'https://www.google.com/maps/place/AB%27s+-+Absolute+Barbecues+%7C+Baner,+Pune/@18.5657008,73.7728071,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2bffb66e3be17:0x88c71082c03a128b!8m2!3d18.5657008!4d73.7728071!16s%2Fg%2F11s5m4fxb7'
  },
  {
    id:'front-dakshintiffins',name:'Dakshin Tiffins',
    reason:'The Survey 114/1 shop is marked permanently closed.',
    url:'https://www.google.com/maps/place/DAKSHIN+TIFFINS/@18.5650098,73.7734654,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2bf4cdf56f79d:0xdd56a62467d0af3c!8m2!3d18.5650098!4d73.7734654!16s%2Fg%2F11wbg5x1mw'
  }
];

export const centreFood=[
  {
    // Toast Office takes separate bookings and has a different daytime menu at this address.
    id:'local-soy-affair',name:'Soy Affair Chinese Bistro',kind:'restaurant',checked,
    mapsId:'ChIJN_lcP8--wjsRGaeND5DTC7M',lat:18.5655521,lon:73.7735333,
    address:'Ground floor, FabHotel Imperio, Survey 114/1/1/8, Baner Road',
    cuisine:'Chinese · Thai · Dim sum',phone:'+919766619265',
    url:district+'soy-affair-baner',menuUrl:soyMenu,amenitiesUrl:soyMenu,amenities:['Parking','Takeaway'],
    hours:Array(7).fill('12:00-23:00'),hoursUrl:'https://www.google.com/maps?cid=12901638173222610713',
    priceNote:'Dineout card · set lunches per person',
    dishes:[
      item('Vegetable Hakka soup',200,'Snack',true),
      item('Chicken sweet corn soup',220,'Snack',false),
      item('Vegetable hot and sour soup',220,'Snack',true),
      item('Crab meat soup',270,'Snack',false),
      item('Raw papaya salad (veg)',300,'Snack',true),
      item('Poached chicken salad',320,'Snack',false),
      item('Corn and spinach dumplings (6)',370,'Snack',true),
      item('Vegetable crystal dumplings (6)',380,'Snack',true),
      item('Chicken siu mai (6)',390,'Snack',false),
      item('Chicken and burnt garlic dumplings (6)',410,'Snack',false),
      item('Veg dim sum platter (8)',490,'Dinner',true),
      item('Chicken dim sum platter (8)',520,'Dinner',false),
      item('Vegetarian set lunch',630,'Lunch',true),
      item('Non-vegetarian set lunch',690,'Lunch',false)
    ]
  },
  {
    id:'local-mh99-baner',name:'MH99 Burgers',kind:'fast_food',checked,
    lat:18.5650408,lon:73.7735118,address:'Veerbhadra Nagar Road, Baner',
    cuisine:'Burgers · Momos · Pizza',url:mh99Menu,menuUrl:mh99Menu,hoursUrl:mh99Menu,
    hours:['10:00-23:00','10:00-23:00','10:00-23:00','10:00-23:30','10:00-23:30','10:00-23:00','10:00-23:00'],
    priceNote:'Photographed counter menu · Oct 2026',
    dishes:[
      item('Chicken Mumbai burger',59,'Snack',false),
      item('Salted fries',69,'Snack',true),
      item('Peri peri fries',79,'Snack',true),
      item('Cheese-loaded fries',109,'Snack',true),
      item('Steamed chicken momos (6)',89,'Snack',false),
      item('Fried chicken momos (6)',99,'Snack',false),
      item('Chicken chilli cheese pizza',145,'Lunch',false),
      item('Onion chicken pizza',180,'Lunch',false),
      item('Chicken farmhouse pizza',185,'Dinner',false),
      item('Tandoori chicken pizza',220,'Dinner',false),
      item('Classic mint',49,'Drink',true),
      item('Chilli guava',49,'Drink',true),
      item('Cold coffee',89,'Drink',true),
      item('Strawberry shake',89,'Drink',true)
    ]
  },
  {
    id:'n11299739784',name:'Way Down South',checked,hours:Array(7).fill('07:00-22:30'),
    hoursUrl:'https://www.google.com/maps/place/Way+Down+South/@18.566381,73.771652,19z/data=!4m6!3m5!1s0x3bc2beb56f51af4d:0xbbc45b227a699433!8m2!3d18.566396!4d73.7707461!16s%2Fg%2F1hhw70yfn'
  },
  {
    id:'local-marathi-bana',name:'Marathi Bana',kind:'restaurant',checked,
    aliases:['Marathi Bana – Authentic Kolhapuri Thalis'],lat:18.5667857,lon:73.771366,
    address:'B101, Baner Biz Bay, Laxman Nagar, Baner',phone:'+917522908887',
    cuisine:'Maharashtrian · Kolhapuri thalis',url:banaMenu,menuUrl:banaMenu,
    hours:Array(7).fill('12:00-16:00,19:00-23:00'),hoursUrl:banaMenu,
    priceNote:'Owner menu · Dec 2026',
    dishes:[
      item('Masala papad',60,'Snack',true),
      item('Kheema papad',150,'Snack',false),
      item('Solkadhi (glass)',60,'Drink',true),
      item('Rassa thali',230,'Lunch',false),
      item('Akkha masoor thali',320,'Lunch',true),
      item('Pithala bhakri thali',320,'Lunch',true),
      item('Maharashtrian veg thali',330,'Dinner',true),
      item('Egg curry thali',350,'Lunch',false),
      item('Mutton kheema thali',450,'Lunch',false),
      item('Chicken fry thali',490,'Lunch',false),
      item('Chicken masala thali',490,'Dinner',false),
      item('Mutton fry thali',550,'Lunch',false),
      item('Mutton masala thali',550,'Dinner',false),
      item('Mutton chops thali',590,'Dinner',false),
      item('Mutton lonache thali',590,'Dinner',false),
      item('Bana special thali',690,'Dinner',false)
    ]
  },
  {
    id:'local-cafe-natural',name:'Café Natural',kind:'cafe',checked,
    mapsId:'ChIJreTFYei_wjsRtWNmQOhhsUo',lat:18.5671059,lon:73.7715871,
    address:'Laxman Nagar, north of Baner Biz Bay, Baner',cuisine:'Coffee · Tea · Shakes',
    url:natural,menuUrl:natural,hoursUrl:natural,hours:Array(7).fill('10:00-22:00'),
    amenities:['Parking','Takeaway','Delivery'],amenitiesUrl:natural,
    priceNote:'Owner menu · Sep 2025',
    dishes:[
      item('Green tea',59,'Drink',true),
      item('Black tea',59,'Drink',true),
      item('Chamomile tea',69,'Drink',true),
      item('Honey ginger lemon tea',79,'Drink',true),
      item('Espresso coffee',79,'Drink',true),
      item('Cappuccino',89,'Drink',true),
      item('Iced Americano',89,'Drink',true),
      item('Peach iced tea',89,'Drink',true),
      item('Flat white',99,'Drink',true),
      item('Hazelnut latte',99,'Drink',true),
      item('Iced mocha',99,'Drink',true),
      item('Iced vanilla coffee',109,'Drink',true),
      item('Café frappe',119,'Drink',true),
      item('Classic hot chocolate',129,'Drink',true),
      item('Mango shake',129,'Drink',true),
      item('Blueberry shake',139,'Drink',true),
      item('Matcha frappe',149,'Drink',true),
      item('Chocolate sundae',149,'Dessert')
    ]
  },
  {
    // The street board spells out both names. The dalcha cart has a separate sign.
    id:'front-antarasnacks',name:'Antara Snacks',kind:'fast_food',checked,
    aliases:['Antara Bhojanalay','Antara Snacks & Bhojanalay'],marathi:'अंतरा स्नॅक्स अँड भोजनालय',
    mapsId:'ChIJB40e05i_wjsRqMl8CjXywYk',lat:18.5658737,lon:73.772273,
    address:'Shop 1, Veerbhadra Nagar Road, near Fabindia, Baner',
    phone:'+919404899795',temporarilyClosed:true,
    url:'https://www.google.com/maps/search/?api=1&query=Antara%20Bhojanalay%20Baner&query_place_id=ChIJB40e05i_wjsRqMl8CjXywYk'
  },
  {
    // Use the signed pavement entrance in baner-world, not a fixed address for the cart.
    id:'local-dalcha-rice',name:'Dalcha rice stall',kind:'fast_food',checked,survey:true,
    lat:18.5656333,lon:73.7725488,marathi:'महाराष्ट्र दालचा राईस',
    aliases:['Maharashtra Dalcha Rice'],address:'Baner Road, east of Fabindia, by the Antara sign',
    cuisine:'Street food · Rice',url:dalchaSign,menuUrl:dalchaSign,
    priceNote:'Street sign · Feb 2026',dishes:[item('Dalcha rice',30,'Lunch')]
  },
  {
    id:'local-annies-baner',name:"Annie's Bar and Kitchen",kind:'pub',checked,
    aliases:['Annies Bar and Kitchen'],lat:18.5660526,lon:73.772878,
    address:'Showroom 2, first floor, Aspirations, opposite Comfort Inn, Baner Road',
    cuisine:'Momos · Bar snacks',phone:'+919860516791',url:annies,menuUrl:annies,
    hoursUrl:'https://www.google.com/maps/place/Annies+Bar+and+Kitchen/@18.5660526,73.772878,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2bf1f3a8d7bdf:0x1970254a3e290c!8m2!3d18.5660526!4d73.772878!16s%2Fg%2F11z2vsjqw7',
    hours:['',...Array(6).fill('17:00-01:30')],hoursNote:'Table bookings on District start at 6 pm.',
    priceNote:'Dine-in menu · Dec 2026',
    dishes:[
      item('French fries',249,'Snack',true),
      item('Peri peri fries',249,'Snack',true),
      item('Jalapeño poppers',299,'Snack',true),
      item('Vegetable spring rolls',329,'Snack',true),
      item('Steamed vegetable momos',329,'Dinner',true),
      item('Crunchy paneer momos',329,'Dinner',true),
      item('Corn and cheese momos',329,'Dinner',true),
      item('Chicken popcorn',349,'Snack',false),
      item('Chicken nuggets',349,'Snack',false),
      item('Steamed chicken momos',399,'Dinner',false),
      item('Crispy chicken momos',399,'Dinner',false),
      item('Orange juice',249,'Drink',true),
      item('Ginger ale',249,'Drink',true),
      item('Fresh lime soda',299,'Drink',true),
      item('Virgin mojito',299,'Drink',true),
      item('Virgin piña colada',299,'Drink',true)
    ]
  },
  {
    // Street View shows the entrance at Manipal. This is the Krishna Avenue
    // listing, separate from the stores at ABS Fortune and Sapphire Chambers.
    id:'n12770261254',name:"Domino's",aliases:["Domino's Pizza, Krishna Avenue"],checked,
    address:'Shop 1, ground floor, Krishna Avenue, 111/10/1, opposite DMart, Baner',
    cuisine:'Pizza · Fast food',url:krishnaPizza,menuUrl:krishnaPizza,
    hoursUrl:'https://www.swiggy.com/restaurants/pune/baner/domino-s-pizza-24420/dineout',
    hours:Array(7).fill('11:00-23:00'),
    hoursNote:'Dineout lists this address. Confirm before visiting as the brand locator shows other branches.',
    priceNote:'Dine-in menu · Krishna Avenue',
    dishes:[
      item('Tomato Pizza Mania',59,'Snack',true),
      item('Onion Pizza Mania',59,'Snack',true),
      item('Capsicum Pizza Mania',75,'Snack',true),
      item('Golden corn Pizza Mania',79,'Snack',true),
      item('Chicken sausage Pizza Mania',95,'Snack',false),
      item('Garlic breadsticks',99,'Snack',true),
      item('Margherita pizza (regular)',99,'Lunch',true),
      item('Cheese and corn pizza (regular)',165,'Lunch',true),
      item('Chicken sausage pizza (regular)',165,'Lunch',false),
      item('Double cheese Margherita (regular)',185,'Dinner',true),
      item('Pepper barbecue chicken pizza (regular)',185,'Dinner',false),
      item('Farmhouse pizza (regular)',215,'Dinner',true),
      item('Deluxe veggie pizza (regular)',235,'Dinner',true),
      item('Chicken golden delight pizza (regular)',235,'Dinner',false)
    ]
  },
  {
    // The counter's May 2026 menu lists dishes and hours but no rupee amounts.
    id:'n13706671675',name:'Nisarg Misal',marathi:'निसर्ग मिसळ',checked,
    address:'Near Rajyog Cooperative Housing Society, Veerbhadra Nagar, Baner',
    url:'https://indiarestros.com/r/nisarg-misal-vasant-vihar-xgcbh2ga6e',
    phone:'+919850989790',cuisine:'Maharashtrian · Misal pav',
    hours:Array(7).fill('07:00-18:00'),hoursUrl:nisargMenu,menuUrl:nisargMenu,
    menuItems:['Misal pav','Vada pav','Batata bhaji','Vada sample','Cold drinks',
      'Ice cream','Masala taak','Coffee','Special chai']
  },
  {
    // Swiggy lists C-3, Survey 110/11/23, Baner Biz Bay, not the Avenue Imperia shop.
    id:'front-lacherie',name:'La Chérie',checked,url:'https://la-cherie.in/baner',
    menuUrl:orders+'la-cherie-cheesecake-gaon-baner-rest352650',...delivery,
    dishes:[
      item('Red velvet cheesecake pastry',209,'Dessert',true),
      item('New York cheesecake slice',275,'Dessert',true),
      item('Burnt Basque cheesecake slice',275,'Dessert',false),
      item('Blueberry cheesecake slice',299,'Dessert',true),
      item('Raspberry cheesecake slice',299,'Dessert',true),
      item('Triple ripple cheesecake slice',319,'Dessert',true),
      item('Biscoff cheesecake slice',319,'Dessert',true),
      item('Belgian chocolate cheesecake slice',329,'Dessert',true),
      item('Mini Japanese cheesecake',349,'Dessert',false)
    ]
  },
  {
    id:'ov-46353365-2b13-4d0e-9ac6-a13c820d7948',name:"Thorat's Barbeque Misal",checked,
    url:district+'thorats-baarbeque-misal-baner',menuUrl:misalMenu,
    galleryUrl:'https://www.instagram.com/thoratsbaarbequemisalbaner/',
    hoursUrl:misalHours,hours:Array(7).fill('09:00-22:30'),
    priceNote:'Dine-in card · Feb 2026',
    dishes:[
      item('Unlimited misal pav',140,'Breakfast',true),
      item('Buttermilk',30,'Drink',true),
      item('Lassi',50,'Drink',true),
      item('Solkadhi',50,'Drink',true)
    ]
  },
  {
    // All seven menu cards list the same two sittings and adult price.
    id:'ov-d05ddda0-d6b2-4261-bc4d-adc9393ff323',name:'De Dana Dan Restaurant Baner',checked,
    url:'https://restaurant-guru.in/De-Dana-Dan-Restaurant-Baner-Pune',
    menuUrl:buffetMenu,hoursUrl:buffetMenu,hours:Array(7).fill('11:00-14:30,18:30-22:30'),
    priceNote:'Per adult · ages 4–10 ₹280',
    dishes:[
      item('Vegetarian lunch buffet',399,'Lunch',true),
      item('Vegetarian dinner buffet',399,'Dinner',true)
    ]
  },
  {
    // Dineout and District show different cards. Use only the one linked here.
    id:'ov-425d2905-57b6-4ea2-90bb-83fd6503d759',name:'Yaa Rawaji',checked,
    url:'https://www.nearbuy.com/pune/yaa-rawaji-baner-gaon',
    menuUrl:rawajiMenu,hoursUrl:rawajiMenu,
    hours:['11:30-16:00,19:30-23:00',...Array(6).fill('11:00-16:00,19:00-23:00')],
    priceNote:'Dineout card · prices vary by source',
    dishes:[
      item('Bhendi fry',140,'Lunch',true),
      item('Matki usal',160,'Lunch',true),
      item('Egg masala thali',205,'Lunch',false),
      item('Pithale thali',235,'Lunch',true),
      item('Chicken shetkari thali',345,'Lunch',false),
      item('Vangi masala',160,'Dinner',true),
      item('Methi pithale',160,'Dinner',true),
      item('Dal tadka',180,'Dinner',true),
      item('Egg curry thali',205,'Dinner',false),
      item('Chicken kharda thali',345,'Dinner',false),
      item('Chicken kala rassa thali',345,'Dinner',false),
      item('Chicken sukha thali',345,'Dinner',false)
    ]
  }
];
