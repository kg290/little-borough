// Branch menus and corrections for the 501–700 m ring around Amar Paradigm.
// Prices are INR per named serving. Hours run Monday to Sunday.
const checked='2026-12-26';
const daily=hours=>Array(7).fill(hours);
const item=(name,price,meal,veg)=>({name,price,meal,...(veg===undefined?{}:{veg})});
const delivery={delivery:true,priceNote:'Delivery menu'};
const listed='Listed menu · Oct 2026';
const district='https://www.district.in/dining/pune/';
const orders='https://www.swiggy.com/city/pune/';
const listings='https://indiarestros.com/r/';

export const retiredOuter=[
  {
    id:'n9348389664',name:'Crazy Noodles',
    url:'https://www.lenskart.com/stores/lenskart-com-balewadi-banner-baner-pune-479048/home',
    reason:'Lenskart lists Shop 1 at Park Grandeur. No other location on this block could be confirmed.'
  },
  {
    id:'ov-2bace90e-2ac8-4206-85fc-c2e520ba9fff',name:'The J',
    url:'https://www.swiggy.com/restaurants/pune/balewadi/subway-2243/dineout',
    reason:'Subway occupies Shop 9 at Park Grandeur. No other location on this block could be confirmed.'
  },
  {
    id:'ov-ff93fe5e-5e7d-4c3d-b44a-344aa9e5bcd2',name:'Playboy Beer Garden Pune',
    url:'https://restaurant-guru.in/Playboy-Beer-Garden-Pune-4',
    reason:'The Balewadi High Street outlet closed.'
  },
  {
    id:'n10259329898',name:'2.0 Culture',
    url:'https://restaurant-guru.in/20-culture-Pune',
    reason:'Unit 6 now houses Yakii.'
  },
  {
    id:'n9348358181',name:'Mr.Vandal',
    url:'https://magicpin.in/Pune/Balewadi/Restaurant/Mr.-Vandal/store/205348',
    reason:'The bar closed. Hidden Place occupies unit 11 at Park Grandeur.'
  },
  {
    id:'n9401996399',name:'Chahachi Tallaf',
    url:'https://www.google.com/maps/place/Chahachi+Tallaf-+Baner/@18.5639935,73.7776259,814m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3bc2bf2dce5e9f59:0x12451b27d44fa627!8m2!3d18.5639935!4d73.7776259!16s%2Fg%2F11rgrhmfh4',
    reason:'The shop at Ganraj Chowk is permanently closed.'
  },
  {
    id:'ov-405cb38e-bf27-4ac5-8137-2edd5a5cf6c5',name:'Urbo',
    url:'https://urbo.theexperiences.co.in/',
    reason:'Now at Yashada Business Zone above Max, outside the 700 m circle.'
  }
];

export const outerFood=[
  {
    id:'ov-2fe0516e-84f7-4f0b-8a77-64b9f68465d0',name:'Miya Kebabs',checked,
    cuisine:'North Indian · Kebabs',url:'https://www.miyakebabs.in/',
    hoursUrl:'https://www.google.com/maps/place/Miya+Kebabs/@18.5663495,73.7767783,814m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3bc2bfa3f07638b9:0xf2ae3a47c8db0ebb!8m2!3d18.5663495!4d73.7767783!16s%2Fg%2F11mzhjh7rj',
    hours:['12:00-23:30',...Array(6).fill('12:00-00:30')],
    hoursNote:'Dine-in hours. The kitchen also takes late delivery orders.',
    menuUrl:listings+'miya-kebabs-baner-aby60q3kcn/menu',delivery:true,priceNote:'Delivery menu · Oct 2026',
    dishes:[
      item('Chicken shawarma, Afghani',320,'Snack',false),item('Chicken shawarma, Angara',320,'Snack',false),
      item('Chicken shawarma, Banjara',320,'Snack',false),item('Chicken shawarma, Pahadi',320,'Snack',false),
      item('Kashmiri potato roll',355,'Lunch',true),item('Potato makhani roll',355,'Lunch',true),
      item('Butter chicken roll',355,'Dinner',false),item('Kashmiri chicken roll',340,'Lunch',false),
      item('Chicken seekh roll',360,'Dinner',false),
      item('Afghani chicken tikka',480,'Dinner',false)
    ]
  },
  {
    id:'n10264300539',name:"L'Apicio",checked,
    address:'Unit 1, Panchshil Business Park, Survey 20, Balewadi High Street',
    phone:'+918766559498',cuisine:'Continental · Middle Eastern',amenities:['Takeaway','Delivery'],
    hoursUrl:listings+'l-apicio-balewadi-zvytp317f2',galleryUrl:district+'lapicio-balewadi',hours:daily('12:00-23:30'),
    menuUrl:listings+'l-apicio-balewadi-zvytp317f2',priceNote:listed,
    dishes:[
      item('Chicken with oregano and yellow chilli',445,'Snack',false),item('Korean-style wings',445,'Snack',false),
      item('Pierogi with chicken and buckwheat',445,'Snack',false),item('Corn and black bean empanada',395,'Snack',true),
      item('Cajun chicken sandwich',425,'Lunch',false),item('Fried chicken sandwich',425,'Lunch',false),
      item('Grilled veg pesto sandwich',395,'Lunch',true),item('Onion and cheese sandwich',395,'Lunch',true),
      item('Spinach and mushroom sandwich',395,'Lunch',true),item('Bacon and cheese sandwich',445,'Lunch',false),
      item('Tofu and corn sandwich',395,'Lunch',true),item('Roast chicken sandwich',425,'Lunch',false),
      item('Diavola chicken and pepperoni pizza',745,'Dinner',false),item('Fungi pizza',665,'Dinner',true),
      item('Margherita with fresh mozzarella',565,'Dinner',true),item('Chorizo and potato pizza',750,'Dinner',false)
    ]
  },
  {
    id:'n11093271421',name:'PizzaExpress',checked,
    address:'Unit 5, Balewadi High Street',phone:'+918655769470',cuisine:'Italian · Pizza',
    url:'https://pizzaexpress.in/restaurant/pe-balewadi/',hours:daily('11:00-23:30'),
    menuUrl:listings+'pizzaexpress-balewadi-h6vpkaefby',priceNote:listed,
    dishes:[
      item('Baked fish with pesto',415,'Snack',false),item('Herb grilled fish',625,'Dinner',false),
      item('Soho fish rice bowl',750,'Lunch',false),item('Doppio veggie pizza',595,'Lunch',true),
      item('BBQ chicken pizza',525,'Lunch',false),item('Margherita',525,'Lunch',true),
      item('Buffalo mozzarella Margherita',575,'Lunch',true),item('Formaggi',695,'Dinner',true),
      item('Fiery onion pizza',595,'Lunch',true),item('Coriander pesto paneer pizza',675,'Lunch',true),
      item('Padana',675,'Dinner',true),item('Tomato and basil pesto pizza',695,'Dinner',true),
      item('American Hottest pepperoni pizza',845,'Dinner',false),item('American pepperoni pizza',795,'Lunch',false),
      item('Loaded chicken pizza',725,'Dinner',false),item('Tandoori chicken pizza',675,'Dinner',false)
    ]
  },
  {
    id:'ov-6570694a-d0d0-4e53-be6f-61eb33fdafb9',name:'Mekong Folks',checked,
    cuisine:'Asian · Sushi',hoursUrl:listings+'mekong-folks-balewadi-ddnj66cemm',galleryUrl:district+'mekong-folks-balewadi',
    hours:['18:30-23:45',...Array(6).fill('11:30-23:45')],
    menuUrl:listings+'mekong-folks-balewadi-ddnj66cemm',priceNote:listed,
    dishes:[
      item('Edamame, steamed',465,'Snack',true),item('Duck salad',895,'Lunch',false),
      item('Prawn and papaya salad',565,'Lunch',false),item('Tempura asparagus maki (4)',550,'Lunch',true),
      item('Avocado parmesan maki (4)',550,'Lunch',true),item('Cream cheese maki (4)',550,'Lunch',true),
      item('Tempura corn sushi (4)',550,'Lunch',true),item('Veg California roll',550,'Lunch',true),
      item('Mekong veg sushi',575,'Dinner',true),item('California roll with crab stick',625,'Dinner',false),
      item('Mekong prawn roll',625,'Dinner',false),item('Rainbow sushi roll',625,'Dinner',false),
      item('Truffle salmon roll',625,'Dinner',false),item('Spicy salmon maki',625,'Dinner',false)
    ]
  },
  {
    id:'ov-38e0b7ef-d6e1-4372-b025-f98f5acdfb42',name:'Yakii',checked,
    aliases:['2.0 Culture'],cuisine:'Asian · Sushi · Dim sum',
    url:district+'yakii-balewadi',hoursUrl:'https://restaurant-guru.in/20-culture-Pune',hours:daily('12:30-00:30'),
    menuUrl:listings+'yakii-asian-restaurant-sushi-dimsums-cocktails-brunch-balewa-cnvevbztn3/menu',priceNote:listed,
    dishes:[
      item('Cold soba',561,'Lunch'),item('Shiitake salad',561,'Lunch'),
      item('Som tam',538,'Lunch'),item('Thai chicken with basil',561,'Dinner',false),
      item('Bang Bang cauliflower',595,'Snack',true),item('Sweet potato and broccoli croquettes',572,'Snack',true),
      item('Garlic paneer',595,'Snack',true),item('Crispy lotus stem',572,'Snack',true),
      item('Vegetable harumaki',561,'Snack',true),item('Fries with miso ketchup',531,'Snack'),
      item('Sichuan paneer',607,'Dinner',true),item('Chicken BBQ bao',658,'Lunch',false),
      item('Gyoza with peppers and cream cheese',635,'Snack',true),item('Teriyaki chicken gyoza',716,'Dinner',false),
      item('Chicken dim sum, Hong Kong style',711,'Dinner',false),item('Spicy paneer dim sum',699,'Dinner',true),
      item('Spinach and corn dim sum',665,'Dinner',true),item('Truffle edamame dim sum',751,'Dinner',true),
      item('Chicken and basil dim sum',711,'Dinner',false)
    ]
  },
  {
    id:'ov-5129dd9e-6a76-45bf-b4d3-0ccb8aef9bd1',name:'Pancha-Sattva',checked,
    aliases:['Pancha Sattva','Panchasattva'],cuisine:'South Indian · Vegetarian',
    address:'Unit 8B, Panchshil Business Park, Survey 20, Balewadi High Street 2',
    url:'https://panchasattva.com/menu.html',hours:daily('08:00-22:30'),
    menuUrl:listings+'pancha-sattva-at-balewadi-high-street-balewadi-8ctp0pdwdv',priceNote:listed,
    dishes:[
      item('Vegetable upma (until 11 am)',119,'Breakfast',true),item('Pongal (until 11 am)',129,'Breakfast',true),
      item('Steamed idli',89,'Breakfast',true),item('Idli with ghee',119,'Breakfast',true),
      item('Idli with chutney',129,'Breakfast',true),item('Idli in sambar',129,'Breakfast',true),
      item('Kanchipuram idli',149,'Breakfast',true),item('Podi idli',149,'Breakfast',true),
      item('Thatte idli',149,'Breakfast',true),item('Idli and vada',99,'Breakfast',true),
      item('Medu vada',119,'Breakfast',true),item('Vada in sambar',139,'Breakfast',true),
      item('Masala vada',139,'Snack',true),item('Dahi vada',149,'Snack',true),
      item('Vada with rasam',149,'Snack',true),item('Plain uttapam',179,'Lunch',true),
      item('Onion uttapam',189,'Lunch',true),
      item('Tea',49,'Drink',true),item('Madras filter coffee',89,'Drink',true),
      item('Plain dosa',149,'Breakfast',true),item('Masala dosa',179,'Breakfast',true),
      item('Mysore-style masala dosa',219,'Breakfast',true),item('Masala dosa with cheese',209,'Breakfast',true),
      item('Mysore cheese masala dosa',249,'Breakfast',true),item('Podi dosa',179,'Breakfast',true),
      item('Podi dosa with masala',209,'Breakfast',true),item('Kaaram dosa with masala',209,'Breakfast',true),
      item('Rava dosa',179,'Breakfast',true),item('Rava dosa with masala',219,'Breakfast',true),
      item('Ragi dosa',179,'Breakfast',true),item('Ragi dosa with masala',209,'Breakfast',true),
      item('Steamed dosa',189,'Breakfast',true),item('Dosa set',189,'Breakfast',true),
      item('Neer dosa (one piece)',99,'Snack',true),item('Neer dosa',219,'Lunch',true),
      item('Adai with aviyal',249,'Lunch',true),item('Dibba rotti',219,'Lunch',true),
      item('Pesarattu',189,'Breakfast',true),item('Onion pesarattu',199,'Breakfast',true),
      item('Pesarattu with upma',219,'Breakfast',true),item('Executive thali',349,'Lunch',true),
      item('Pancha-Sattva thali',449,'Lunch',true)
    ]
  },
  {
    id:'n9348358178',name:'Independence Brewing Co.',checked,
    aliases:['Independence Brewing Company'],phone:'+918484820401',cuisine:'Continental · Pub food',
    address:'Shops 14–15, Survey 19, Park Grandeur, Balewadi High Street',
    hoursUrl:listings+'independence-brewing-company-balewadi-eccdcp62tp',galleryUrl:district+'independence-brewing-company-1-balewadi',hours:daily('10:00-23:00'),
    menuUrl:listings+'independence-brewing-company-balewadi-eccdcp62tp',priceNote:listed,
    dishes:[
      item('Three-cheese khachapuri',275,'Snack'),item('Hash brown with kimchi',275,'Snack'),
      item('Käse Kartoffel',325,'Snack'),item('Pretzel-crusted fried chicken',325,'Snack',false),
      item('Berlin-style chicken chilli dog',375,'Lunch',false)
    ]
  },
  {
    id:'n11832252017',name:'The Fish Thali',checked,
    cuisine:'Seafood · Maharashtrian',phone:'+917755971102',
    address:'Lane 4, near Berry’s Villa, Ganraj Chowk, Baner',url:district+'the-fish-thali-baner',
    hoursUrl:listings+'the-fish-thali-baner-baner-3xsqrkz3c1',hours:['',...Array(6).fill('12:00-15:30,19:00-23:00')],
    menuUrl:listings+'the-fish-thali-baner-baner-3xsqrkz3c1',priceNote:listed,
    dishes:[
      item('Surmai thali',815,'Lunch',false),item('Prawn thali',715,'Lunch',false),
      item('Bangda thali',715,'Lunch',false),item('Pomfret thali',915,'Lunch',false),
      item('Surmai thali, mini',695,'Lunch',false),item('Prawn thali, mini',595,'Lunch',false),
      item('Bangda thali, mini',595,'Lunch',false),item('Pomfret thali, mini',835,'Lunch',false),
      item('Fried surmai (2–3 pieces)',805,'Dinner',false),item('Fried bangda (1–2 pieces)',575,'Dinner',false),
      item('Whole fried pomfret',895,'Dinner',false),{...item('Surmai Curry',805,'Dinner',false),servings:2},
      {...item('Bangda Curry',575,'Dinner',false),servings:2},{...item('Pomfret Curry',895,'Dinner',false),servings:2}
    ]
  },
  {
    id:'n871497176',name:'Sadanand Resorts',checked,
    cuisine:'North Indian · Tandoor',hoursUrl:listings+'sadanand-resorts-baner-fe1gapagm5',galleryUrl:district+'sadanand-resorts-baner',
    hours:daily('12:00-15:30,19:00-23:30'),
    menuUrl:listings+'sadanand-resorts-baner-fe1gapagm5',priceNote:listed,
    dishes:[
      item('Baked vegetables',491,'Lunch',true),item('Paneer tikka',393,'Snack',true),
      item('Pepper paneer',393,'Snack',true),item('Cheese chaska kebab',393,'Snack',true),
      item('Corn and mushroom bake',491,'Lunch',true),item('Vegetarian shami kebab',307,'Snack',true),
      item('Banjara mushrooms',307,'Snack',true),item('Tandoori chicken',467,'Dinner',false),
      item('Paneer tikka masala',430,'Dinner',true),item('Malai kofta',356,'Dinner',true),
      item('Pahadi paneer',393,'Lunch',true),item('Sadanand special vegetables',442,'Lunch',true),
      item('Paneer with corn and mushrooms',430,'Dinner',true),item('Butter paneer masala',430,'Dinner',true),
      item('Paneer bhurji',430,'Lunch',true),item('Garlic paneer tikka masala',405,'Dinner',true)
    ]
  },
  {
    id:'ov-e0492564-336e-4731-a6fa-1353340b37dc',name:'Image Family Restaurant and Bar',checked,
    address:'101/1/4, Mumbai–Pashan Highway service road, by Mercedes-Benz, Mahalunge',
    cuisine:'North Indian · Seafood',url:'https://www.swiggy.com/restaurants/pune/mahalunge/image-family-restaurant-and-bar-1196903/dineout/menu',
    hoursUrl:'https://www.google.com/maps/place/Image+Family+Restaurant+and+Bar/@18.5632716,73.7673074,814m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3bc2bf2fb96f46a1:0x730eaf2d901e810b!8m2!3d18.5632716!4d73.7673074!16s%2Fg%2F11pd_nfrsy',
    hours:['',...Array(6).fill('12:00-23:30')],
    menuUrl:orders+'image-family-restaurant-mahalunge-rest591653',...delivery,
    dishes:[
      item('Garlic chana fry',199,'Snack',true),item('Potato and corn tikki',249,'Snack',true),
      item('Achari paneer tikka',279,'Snack',true),item('Chilli chicken',329,'Snack',false),
      item('Fish tikka with ajwain',349,'Lunch',false),item('Chilli fish',299,'Lunch',false),
      item('Tandoori prawns',449,'Dinner',false),item('Tandoori pomfret',599,'Dinner',false),
      item('Hariyali chicken kebab',369,'Dinner',false),item('Chicken tangdi',499,'Dinner',false),
      item('Tiranga chicken kebab',399,'Dinner',false),
      item('Paneer hariyali tikka',299,'Snack',true),item('Malai tikka, paneer',299,'Snack',true),
      item('Veg seekh kebab',249,'Snack',true),item('Gobi Manchurian',249,'Snack',true),
      item('Chilli paneer',299,'Snack',true),item('Pahadi paneer kebab',299,'Snack',true),
      item('Peshawari paneer tikka',299,'Snack',true),item('Malai chicken kebab',369,'Snack',false),
      item('Chicken tikka',369,'Snack',false),item('Tandoori wings',369,'Snack',false),
      item('Potato and chickpea chaat',229,'Snack',true),item('Chilli cheese toast',269,'Snack',true),
      item('Garlic bread with cheese',249,'Snack',true),item('Dal fry',199,'Lunch',true),
      item('Dal with tadka',219,'Lunch',true),item('Dal with spinach',249,'Lunch',true),
      item('Masala mushrooms',349,'Lunch',true),item('Matar paneer',349,'Lunch',true),
      item('Vegetable jalfrezi',349,'Lunch',true),item('Kolhapuri veg curry',349,'Lunch',true),
      item('Butter chicken',349,'Dinner',false),item('Handi chicken',349,'Dinner',false),
      item('Bhuna mutton',449,'Dinner',false),item('Mutton sukka',449,'Dinner',false),
      item('Mutton rogan josh',449,'Dinner',false),item('Cumin rice',229,'Lunch',true),
      item('Veg biryani',329,'Lunch',true),item('Dum biryani, chicken',369,'Dinner',false),
      item('Mutton dum pukht biryani',449,'Dinner',false),item('Prawn biryani',449,'Dinner',false),
      item('Chicken fried rice',329,'Dinner',false),item('Chicken Hakka noodles',329,'Dinner',false),
      item('Veg noodles with burnt garlic',299,'Dinner',true),item('Veg rice with burnt garlic',299,'Dinner',true),
      item('Fried rice with vegetables',299,'Dinner',true),item('Veg Hakka noodles',299,'Dinner',true),
      item('Tandoori roti',29,'Snack',true),item('Butter naan',59,'Snack',true),
      item('Tandoori roti with butter',39,'Snack',true),item('Butter kulcha',69,'Snack',true),
      item('Plain kulcha',59,'Snack',true),item('Lachha paratha',69,'Snack',true),
      item('Alfredo penne with chicken',399,'Dinner',false),item('Arrabbiata penne with chicken',399,'Dinner',false),
      item('Penne with Alfredo sauce',349,'Dinner',true),item('Penne with arrabbiata sauce',349,'Dinner',true),
      item('Tomato cream soup',179,'Snack',true),item('Gulab jamun and ice cream',179,'Dessert',true)
    ]
  },
  {
    id:'n13920500459',name:'Grove Pizzeria',checked,
    cuisine:'Italian · Pizza',address:'Ground floor, Vyankatesh Apartment, next to H2O Salon, Baner',
    phone:'+919607601217',url:listings+'grove-pizzeria-baner-vx1v33sfmp',hours:daily('12:00-22:30'),
    menuUrl:orders+'grove-pizzeria-baner-rest1244177',...delivery,
    dishes:[
      item('Chicken ham and cheese pizza',799,'Lunch',false),item('Pepperoni pizza',789,'Dinner',false),
      item('Pomodoro and pesto pizza',699,'Lunch',true),item('Grilled chicken pizza',719,'Lunch',false),
      item('Margherita pizza',549,'Lunch',true),item('Chicken and truffle oil pizza',799,'Dinner',false),
      item('White mushroom pizza',739,'Lunch',true),item('Mushroom truffle pizza',769,'Dinner',true),
      item('Carbonara pizza',869,'Dinner',false),item('Chicken and roast pepper pizza',719,'Lunch',false)
    ]
  },
  {
    id:'n6113753533',name:'Subway',checked,
    address:'Shop 9, ground floor, D Wing, Park Grandeur, Balewadi High Street',
    cuisine:'Sandwiches · Salads',url:'https://subway.in/stores/Maharashtra/Pune',galleryUrl:'https://www.swiggy.com/restaurants/pune/balewadi/subway-2243/dineout',
    hoursUrl:'https://magicpin.in/Pune/Balewadi/Restaurant/Subway/store/1607ca2',hours:daily('07:00-23:00'),phone:'+917303714512',
    menuUrl:orders+'subway-balewadi-rest2243',...delivery,
    dishes:[
      item('Chilli bean patty with rice',289,'Lunch',true),item('Paneer tikka rice bowl',329,'Lunch',true),
      item('Rice bowl with chicken tikka',329,'Lunch',false),item('Pepper chicken with rice',329,'Lunch',false),
      item('Chicken 65 rice bowl',329,'Lunch',false),item('Cheesy paneer tikka sub (15 cm)',379,'Lunch',true),
      item('Chicken tikka cheese sub (15 cm)',389,'Lunch',false),item('Aloo patty sub',229,'Lunch',true),
      item('Paneer tikka sub',279,'Lunch',true),item('Peri-peri chicken sub',279,'Lunch',false),
      item('Roast chicken strip sub',279,'Lunch',false),item('Tandoori chicken tikka sub',279,'Lunch',false),
      item('Paneer tikka salad',349,'Dinner',true),item('Chicken tikka salad',359,'Dinner',false),
      item('Paneer tikka wrap',329,'Dinner',true),item('Tandoori chicken wrap',339,'Dinner',false),
      item('Chicken pieces (2)',179,'Snack',false),item('Chicken pieces (3)',229,'Snack',false),
      item('Cheesy potato sub (15 cm)',209,'Snack',true),item('Chicken and cheese sub (15 cm)',249,'Snack',false)
    ]
  },
  {
    id:'ov-25840538-0351-43d7-a2fa-cf978e7cd39f',name:'Hidden Place',checked,
    aliases:['Hidden Place The Hang-Out','Mr.Vandal'],cuisine:'Continental · Pub food',
    address:'Shop 11, ground floor, D Wing, Park Grandeur, opposite Cummins, Balewadi High Street',
    url:'https://www.hiddenplace.in/contact.html',hours:daily('12:00-00:30'),galleryUrl:district+'hidden-place-the-hang-out-balewadi',
    menuUrl:'https://www.swiggy.com/restaurants/pune/balewadi/hidden-place-the-hang-out-720846/dineout/menu',priceNote:'Balewadi food card',
    dishes:[
      item('Garlic bread',250,'Snack',true),item('Toasted pav with chilli cheese',350,'Snack',true),
      item('French fries',250,'Snack',true),item('Steak-cut fries',275,'Snack',true),
      item('Cheese and butter poutine',350,'Snack',true),item('Paneer and olive poutine',365,'Snack',true),
      item('Peri-peri onion rings',325,'Snack',true),item('Jalapeño poppers',375,'Snack',true),
      item('Cheese and corn triangles',395,'Snack',true),item('Chilli paneer',375,'Snack',true),
      item('Crispy baby corn with chilli',395,'Snack',true),item('Mozzarella sticks',395,'Snack',true),
      item('Fried mushrooms with cheese',425,'Snack',true),item('Veg cutlets and fries',425,'Snack',true),
      item('Tortilla chips with dips',425,'Snack',true),item('Vegetable quesadilla',475,'Lunch',true),
      item('Three-cheese quesadilla',495,'Lunch',true),item('Red chilli paneer tikka',340,'Snack',true),
      item('BBQ sausages',395,'Snack',false),item('Pepper sausages',395,'Snack',false),
      item('Crunchy chicken nuggets',395,'Snack',false),item('Popcorn chicken',415,'Snack',false),
      item('Chilli chicken',415,'Snack',false),item('Buffalo chicken wings',425,'Snack',false),
      item('Peri-peri chicken tenders',435,'Snack',false),item('Jerk chicken',425,'Snack',false),
      item('Chicken with honey mustard',425,'Snack',false),item('Chicken quesadilla',475,'Lunch',false),
      item('Fried chicken, half',435,'Lunch',false),item('Fried chicken, full',755,'Dinner',false),
      item('Chicken cutlets and fries',450,'Lunch',false),item('Chicken tikka',425,'Snack',false),
      item('Veg Caesar salad',395,'Lunch',true),item('Chicken Caesar salad',495,'Lunch',false),
      item('Prawn Caesar salad',550,'Lunch',false),item('Mutton seekh kebab',485,'Snack',false),
      item('Crab lollipop',440,'Snack',false),item('Chilli rawas',475,'Snack',false),
      item('Fish fingers',475,'Snack',false),item('Lemon pepper prawns',475,'Snack',false),
      item('Margherita pizza (8″)',425,'Lunch',true),item('Margherita pizza (12″)',595,'Dinner',true),
      item('Three-cheese pizza (8″)',475,'Lunch',true),item('Three-cheese pizza (12″)',675,'Dinner',true),
      item('Roast vegetable pizza (8″)',425,'Lunch',true),item('Roast vegetable pizza (12″)',625,'Dinner',true),
      item('Mushroom pizza (8″)',425,'Lunch',true),item('Mushroom pizza (12″)',650,'Dinner',true),
      item('Jerk chicken pizza (8″)',475,'Lunch',false),item('Jerk chicken pizza (12″)',650,'Dinner',false),
      item('BBQ chicken pizza (8″)',475,'Lunch',false),item('BBQ chicken pizza (12″)',650,'Dinner',false),
      item('Pork pepperoni pizza (8″)',495,'Lunch',false),item('Pork pepperoni pizza (12″)',650,'Dinner',false),
      item('Cheddar melt sandwich',395,'Lunch',true),item('Veg burger',399,'Lunch',true),
      item('BBQ mushroom panini',395,'Lunch',true),item('Pesto and vegetable panini',395,'Lunch',true),
      item('Grilled chicken burger',425,'Lunch',false),item('Nashville-style chicken burger',450,'Lunch',false),
      item('Chicken and mayo sandwich',385,'Lunch',false),item('Pepperoni cheddar melt',450,'Lunch',false),
      item('Chilli potato and corn wrap',250,'Snack',true),item('Paneer tikka roll',265,'Snack',true),
      item('Butter chicken roll',255,'Snack',false),item('Chicken tikka and cheese wrap',265,'Snack',false),
      item('Spaghetti with mushrooms and onions',460,'Dinner',true),item('Desi mac and cheese',465,'Dinner',true),
      item('Penne with chicken and mushroom',485,'Dinner',false),item('Grilled rawas',525,'Dinner',false),
      item('Ginger aloo gobi',395,'Dinner',true),item('Soya tikka masala',385,'Dinner',true),
      item('Kadhai paneer',425,'Dinner',true),item('Paneer makhani',425,'Dinner',true),
      item('Veg biryani with raita',450,'Dinner',true),item('Paneer tikka biryani',475,'Dinner',true),
      item('Dal tadka',325,'Dinner',true),item('Dal makhani',350,'Dinner',true),
      item('Chicken kheema pav',475,'Dinner',false),item('Chicken tikka masala',485,'Dinner',false),
      item('Chicken biryani with raita',499,'Dinner',false),item('Mutton kheema pav',525,'Dinner',false),
      item('Rawas curry with rice',550,'Dinner',false),item('Prawn curry with rice',550,'Dinner',false)
    ]
  },
  {
    id:'n13920500458',name:'Rihla',checked,
    aliases:['Rihla Bake House','Rihla Bakehouse'],cuisine:'Pastries · Gelato',phone:'+918421633469',
    address:'Vyankatesh Apartment, Survey 85, near Ganraj Chowk, Baner',
    hoursUrl:'https://www.google.com/maps/place/Rihla+-+Bake+House/@18.563196,73.7769183,814m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3bc2bf9109b7e15f:0x3859333b11ac118a!8m2!3d18.563196!4d73.7769183!16s%2Fg%2F11vl8hqgf9',
    hours:['12:00-23:30',...Array(6).fill('12:00-23:45')],
    menuUrl:orders+'rihla-bakehouse-baner-rest1493668',...delivery,
    dishes:[
      item('Tiramisu',359,'Dessert',false),item('Basque cheesecake',389,'Dessert',true),
      item('Bitter brownie',229,'Dessert',true),item('Raspberry cheesecake gelato',229,'Dessert',true),
      item('Belgian chocolate (75% dark)',229,'Dessert',true),item('Tres leches, strawberry',359,'Dessert',false),
      item('Affogato',329,'Drink',true),item('Biscoff gelato',229,'Dessert',true),
      item('Hazelnut praline gelato',229,'Dessert',true),item('Vanilla gelato',229,'Dessert',true),
      item('Apple crumble gelato',229,'Dessert',true),item('Lemon gelato',229,'Dessert',true),
      item('Chocolate éclair',109,'Dessert',false),item('Yogurt gelato with cherry',229,'Dessert',true),
      item('Paris-Brest',329,'Dessert',false),item('Black Forest gelato',229,'Dessert',true),
      item('Pineapple tres leches gelato',229,'Dessert',true)
    ]
  },
  {
    id:'n13920500460',name:'Layers',checked,
    cuisine:'Sandwiches · Burgers',phone:'+919172324807',
    address:'Ground floor, Vyankatesh Building, Survey 85, Sutarwadi–Baner Gaon Road, near Ganraj Mangal Karyalay',
    url:'https://layers-pune.web.app/',hours:daily('12:00-23:00'),
    hoursUrl:'https://www.google.com/maps/place/Layers/@18.5630606,73.7768934,814m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3bc2bf00600aabf9:0x1ebe4a3a0c02360!8m2!3d18.5630606!4d73.7768934!16s%2Fg%2F11wh9n31x6',
    hoursNote:'Google Maps lists noon to 11 pm. The café’s own site shows 8 am to 10 pm.',
    menuUrl:orders+'layers-baner-rest1236526',...delivery,
    dishes:[
      item('Korean fried chicken sandwich',439,'Lunch',false),item('Chicken pesto sandwich',449,'Lunch',false),
      item('Southern fried chicken burger',459,'Dinner',false),item('Pork ham and cheese sandwich',499,'Lunch',false),
      item('Chicken ham and cheese sandwich',429,'Lunch',false),item('Mediterranean melt',389,'Lunch',true),
      item('Avocado and egg sandwich',419,'Breakfast',false),item('Bánh mì with miso chicken',469,'Dinner',false),
      item('Roast vegetable sandwich',459,'Lunch',true),item('Italian stack',439,'Lunch',true),
      item('BLT',499,'Lunch',false),item('Pulled pork BBQ burger',499,'Dinner',false),
      item('Paneer pesto sandwich',399,'Lunch',true),item('Bánh mì with wild mushrooms',439,'Dinner',true),
      item('Summer sandwich',439,'Lunch',true),item('Cheese melt',399,'Lunch',true),
      item('Tiramisu',359,'Dessert',false),item('Mediterranean chicken bowl',499,'Dinner',false),
      item('Peach and burrata',499,'Lunch',true),item('Panko chicken Caesar salad',429,'Lunch',false),
      item('Beetroot and apple salad',429,'Lunch',false),item('Hugo 0.0',219,'Drink',true),
      item('Ginger and sweet lime',219,'Drink',true),item('Basil and strawberry',219,'Drink',true),
      item('Thyme and hibiscus',219,'Drink',true),item('Berry spritz',219,'Drink',true),
      item('Blackcurrant and lime tea',219,'Drink',true),
      item('House-style fried chicken',469,'Dinner',false),item('Prawn tempura',509,'Snack',false),
      item('Fries with chicken',389,'Snack',false),item('Fries with bacon',399,'Snack',false),
      item('Wedges with parmesan and garlic butter',359,'Snack',true),item('Broccoli tempura',329,'Snack',true),
      item('Smoky BBQ fries',299,'Snack',true),item('Fries with parsley and parmesan',279,'Snack',true)
    ]
  },
  {
    id:'n6113753541',name:'Tales and Spirits',checked,
    aliases:['Tales & Spirits'],cuisine:'Italian · Continental · North Indian',phone:'+918975069999',
    url:'https://www.talesnspirits.com/order/balewadi',hoursUrl:listings+'tales-and-spirits-balewadi-kn22qzv6cm',
    hours:daily('12:00-00:00'),menuUrl:listings+'tales-and-spirits-balewadi-kn22qzv6cm/menu',priceNote:listed,
    dishes:[
      item('Dal khichdi combo',399,'Lunch',true),item('Paneer makhani combo',399,'Lunch',true),
      item('Vegetable biryani combo',399,'Lunch',true),item('Oriental veg combo',399,'Lunch',true),
      item('Italian veg combo',399,'Lunch',true),item('Butter chicken combo',399,'Lunch',false),
      item('Chicken tikka masala combo',449,'Lunch',false),item('Chicken biryani combo',449,'Lunch',false),
      item('Oriental chicken combo',449,'Lunch',false),item('Italian chicken combo',449,'Lunch',false),
      item('Walnut and chicken shorba',330,'Snack',false),item('Minestrone',265,'Snack'),
      item('Almond and broccoli soup',305,'Snack',true),item('Tom kha chicken soup',330,'Snack',false),
      item('Veg Caesar salad',380,'Lunch',true),item('Cashews with citrus and chilli',330,'Snack',true),
      item('Chilli and sea salt edamame',320,'Snack',true),item('Mozzarella and jalapeño cigar',399,'Snack',true),
      item('Mexican nachos',430,'Snack'),item('Mini falafel with pita',399,'Snack',true),
      item('Avocado chaat on pakwan',390,'Snack',true),item('Cremini mushrooms, stuffed',349,'Snack'),
      item('Lotus stem with honey and chilli',320,'Snack',true),item('Vegetable taco',349,'Snack',true),
      item('Peri-peri fries',250,'Snack',true),item('Truffle and Grana Padano fries',330,'Snack'),
      item('Prawns with garlic butter',640,'Dinner',false),item('Shish taouk chicken',520,'Dinner',false),
      item('Paneer tikka with charmoula',350,'Dinner',true),item('Chicken with chimichurri',450,'Dinner',false),
      item('Andhra-style chilli chicken',530,'Dinner',false),item('Fish and chips',549,'Dinner',false),
      item('Crumbed prawns',599,'Dinner',false),item('Mutton sukka',649,'Dinner',false),
      item('British tikka masala combo with paneer',399,'Lunch',true)
    ]
  },
  {
    id:'n13920500453',name:'Qala',checked,
    aliases:['Qala Cafe & Co-works','Qala Coworks'],cuisine:'Café · Sandwiches · Burgers',
    address:'Geras Emerald City Road, Lalit Estate, Baner',phone:'+918485839771',url:'https://www.qalacowork.com/',
    amenities:['Laptop friendly','Wi-Fi','Outdoor seating','Takeaway'],amenitiesUrl:'https://magicpin.in/Pune/Baner/Restaurant/Qala-Cafe-and-Co-Works/store/17016aa',
    hoursUrl:listings+'qala-baner-hm0qahavd5',
    hours:['08:30-23:30','08:30-23:30','08:30-23:30','12:00-23:30','08:30-23:30','08:30-23:30','08:30-23:30'],
    // The branch photo menu includes drinks. The linked hours listing also carries itemised food prices.
    menuUrl:district+'qala-cafe-co-works-baner',priceNote:'Food and beverage cards',
    dishes:[
      item('French fries',195,'Snack',true),item('Peri-peri fries',225,'Snack',true),
      item('Fries with cheese',275,'Snack',true),item('Cheese and mushroom bites',295,'Snack',true),
      item('Garlic bread',195,'Snack',true),item('Garlic bread with cheese',255,'Snack',true),
      item('Cheese nachos',275,'Snack',true),item('Loaded veg nachos',355,'Snack',true),
      item('Loaded chicken nachos',395,'Snack',false),item('Vegetable tacos',325,'Snack',true),
      item('Chicken tacos',375,'Snack',false),item('Tomato bruschetta',325,'Snack',true),
      item('Paneer with burnt garlic',345,'Snack',true),item('Lemon pepper chicken',355,'Snack',false),
      item('Peri-peri wings',375,'Snack',false),item('Peri-peri chicken bites',375,'Snack',false),
      item('Cajun chicken tenders',375,'Snack',false),item('Pita with hummus',375,'Snack',true),
      item('Mezze bowl',375,'Lunch'),item('Korean bun with cream cheese',295,'Snack'),
      item('Ham, avocado and egg breakfast sandwich',325,'Breakfast',false),item('Paneer tikka',275,'Lunch',true),
      item('Italiana with pesto',275,'Lunch',true),item('Mushroom and spinach',275,'Lunch',true),
      item('Grilled cheese',275,'Lunch',true),item('Paneer pesto and peppers',345,'Lunch',true),
      item('Chicken and slaw',325,'Lunch',false),item('Chicken kheema',355,'Lunch',false),
      item('Peri-peri paneer bagel',345,'Lunch',true),item('Feta and mushroom bagel',345,'Lunch',true),
      item('BBQ chicken bagel',375,'Lunch',false),item('Large veg burger',295,'Lunch',true),
      item('Plant-based soya kheema',325,'Lunch',true),item('Cajun chicken',355,'Lunch',false),
      item('BBQ chicken with caramelised onion',355,'Lunch',false),item('Grilled vegetables with jalapeño',345,'Lunch',true),
      item('Mango, mint and banana bowl',425,'Breakfast',true),item('Berry and nut bowl',425,'Breakfast',true),
      item('Peanut butter and chocolate bowl',450,'Breakfast',true),
      item('Matcha smoothie bowl',475,'Breakfast',true),item('Pomegranate and chia pudding',325,'Breakfast',true),
      item('Matcha chia and berry pot',425,'Breakfast',true),item('Granola pot with peanut butter',350,'Breakfast',true),
      item('Eggs with toast (2)',175,'Breakfast',false),item('Spinach cheese omelette',250,'Breakfast',false),
      item('Feta and mushroom omelette',275,'Breakfast',false),item('Ham cheese omelette',275,'Breakfast',false),
      item('Shakshuka',325,'Breakfast',false),item('Bangers and mash',275,'Breakfast',false),
      item('Ros omelette',275,'Breakfast',false),item('Chicken pesto omelette',295,'Breakfast',false),
      item('Hot matcha latte',275,'Drink',true),item('Pistachio matcha latte',325,'Drink',true),
      item('Iced matcha',325,'Drink',true),item('Vanilla matcha on ice',355,'Drink',true),
      item('Mango matcha on ice',375,'Drink',true),item('Strawberry and mango iced latte',375,'Drink',true),
      item('Café latte',195,'Drink',true),item('Flat white',195,'Drink',true),
      item('Mocha',205,'Drink',true),item('Americano',175,'Drink',true),
      item('Cortado',175,'Drink',true),item('Lungo',175,'Drink',true),
      item('Single espresso',125,'Drink',true),item('Double espresso',175,'Drink',true),
      item('Macchiato',205,'Drink',true),item('Affogato',245,'Dessert',true),
      item('Pistachio affogato',325,'Dessert',true),item('Cold coffee',225,'Drink',true),
      item('Cold coffee with vanilla ice cream',250,'Drink',true),item('Coffee frappé',225,'Drink',true),
      item('Iced americano',175,'Drink',true),item('Iced latte',195,'Drink',true),
      item('Iced mocha',205,'Drink',true),item('Iced macchiato',205,'Drink',true),
      item('Cold brew',195,'Drink',true),item('Vietnamese coffee on ice',225,'Drink',true),
      item('Green lemonade tea',215,'Drink',true),item('Moroccan mint tea',215,'Drink',true),
      item('Hibiscus tea',215,'Drink',true),item('Mint and lemongrass tea',205,'Drink',true),
      item('Ginger, honey and lemon tea',185,'Drink',true),item('Ginger tea',155,'Drink',true),
      item('Masala chai',155,'Drink',true),item('Regular tea',145,'Drink',true)
    ]
  },
  {
    id:'n13920500454',name:'Maskawala & Co',checked,
    aliases:['Maskawala and Co'],cuisine:'Bun maska · Street food',phone:'+919175151606',
    address:'Shop 1, Akonni Center, 85/1/2, Lalit Estate, Baner',
    hoursUrl:listings+'maskawala-and-co-baner-y4vm1cw8j8',galleryUrl:district+'maskawala-co-baner',hours:daily('08:00-23:45'),
    menuUrl:listings+'maskawala-and-co-baner-y4vm1cw8j8',priceNote:listed,
    dishes:[
      item('Plain bun',60,'Breakfast',true),item('Bun maska',80,'Breakfast',true),
      item('Bun maska with jam',90,'Breakfast',true),item('Cheese bun maska',100,'Breakfast',true),
      item('Buttered bread',60,'Breakfast',true),item('Bread with butter and jam',70,'Breakfast',true),
      item('Bread with butter and cheese',90,'Breakfast',true),item('Bread with butter and honey',90,'Breakfast',true),
      item('Boiled eggs (2)',60,'Breakfast',false),item('Egg half fry',70,'Breakfast',false),
      item('Plain omelette',95,'Breakfast',false),item('Cheese omelette',120,'Breakfast',false),
      item('Masala omelette',110,'Breakfast',false),item('Cheese masala omelette',130,'Breakfast',false),
      item('Chilli and cheese omelette',210,'Breakfast',false),item('Omelette with chicken filling',250,'Breakfast',false),
      item('Vegetable lagan nu stew',280,'Lunch',true),item('Paneer curry',280,'Lunch',true),
      item('Egg curry',260,'Lunch',false),item('Chicken curry',300,'Lunch',false),
      item('Mutton curry',360,'Dinner',false),item('Maskawala mixed veg',290,'Dinner',true),
      item('Maskawala paneer',320,'Dinner',true),item('Maskawala chicken',340,'Dinner',false),
      item('Paratha',45,'Snack',true),item('Paratha with butter',60,'Snack',true),
      item('Irani chai',45,'Drink',true),item('Toast with butter and jam',80,'Breakfast',true),
      item('Bun with butter and omelette',140,'Breakfast',false),item('Butter bun with omelette and cheese',160,'Breakfast',false),
      item('Pav (pair)',30,'Snack',true)
    ]
  },
  {
    id:'n13706671694',name:'Amrita Pure Veg',checked,
    aliases:['Amrita Pure Veg Restaurant'],cuisine:'South Indian · Maharashtrian · Vegetarian',
    address:'Survey 123/3, Baner Road, Baner',url:'https://wanderlog.com/place/details/3254940/amrita-pure-veg-restaurant',
    hoursUrl:listings+'amrita-pure-veg-restaurant-baner-zpe9znyhkp',hours:daily('08:00-23:00'),
    menuUrl:listings+'amrita-pure-veg-restaurant-baner-zpe9znyhkp',delivery:true,priceNote:'Delivery menu · Oct 2026',
    dishes:[
      item('Kanda poha',101,'Breakfast',true),item('Puri bhaji, masala',171,'Breakfast',true),
      item('Paneer pakoras',256,'Snack',true),item('Gulab jamun',124,'Dessert',true),
      item('Rasmalai',186,'Dessert',true),item('Idli and vada',124,'Breakfast',true),
      item('Idli with butter',140,'Breakfast',true),item('Steamed idli',101,'Breakfast',true),
      item('Medu vada',132,'Breakfast',true),item('Jalebi and papdi chaat',140,'Snack',true),
      item('Masala chaas',93,'Drink',true)
    ]
  },
  {
    id:'local-oopsa-daisy',name:'Oopsa Daisy!',checked,
    kind:'bakery',aliases:['Oopsa Daisy'],lat:18.57069,lon:73.77412,
    address:'Shop 24, Panchshil Business Park, Balewadi–Baner Link Road',
    phone:'+917378870111',cuisine:'Bakery · Cakes · Cookies',amenities:['Takeaway','Delivery'],
    url:district+'oopsa-daisy-balewadi',hoursUrl:listings+'oopsa-daisy-balewadi-f9e0hfj4f1',hours:daily('13:00-23:30'),
    menuUrl:listings+'oopsa-daisy-balewadi-f9e0hfj4f1',priceNote:listed,
    dishes:[
      item('Mango and blueberry cake',508,'Dessert',true),item('Nutella truffle cake',508,'Dessert',true),
      item('Chocolate ganache cake',449,'Dessert',true),item('Fresh fruit cake',508,'Dessert',true),
      item('Chocolate ganache cake (1 kg)',898,'Dessert',true),item('Milk cake',127,'Dessert'),
      item('Butter cake',127,'Dessert'),item('Date and walnut cake',153,'Dessert'),
      item('Mawa cake',153,'Dessert'),item('Vanilla butter cookies',169,'Snack'),
      item('Chocolate and oat cookies (200 g)',169,'Snack'),item('Chocolate chip cookies (200 g)',169,'Snack'),
      item('Pistachio biscuits (350 g)',339,'Snack'),item('Mini Shrewsbury biscuits (200 g)',136,'Snack'),
      item('Almond and berry cookies (200 g)',136,'Snack'),item('Oatmeal raisin cookies (200 g)',148,'Snack'),
      item('Ajwain biscuits (175 g)',85,'Snack')
    ]
  },
  {
    id:'local-emart24',name:'Emart24',checked,
    kind:'fast_food',aliases:['E Mart 24','Emart 24'],lat:18.56674,lon:73.77685,
    address:'Unit 103, first floor, Solitaire Business Hub, Balewadi High Street, Baner',
    phone:'+918767701043',cuisine:'Korean · Ramen · Gimbap',amenities:['Takeaway','Delivery'],
    url:listings+'emart24-baner-3v45qj78j3',hours:daily('07:00-23:45'),
    galleryUrl:'https://www.swiggy.com/restaurants/pune/baner/emart24-1221603/dineout',
    menuUrl:listings+'emart24-baner-3v45qj78j3/menu',priceNote:listed,
    dishes:[
      item('Kimchi fried rice, vegetable',325,'Lunch',true),item('Chicken and kimchi fried rice',390,'Lunch',false),
      item('Buldak carbonara ramen, veg',505,'Dinner',true),item('Chicken Buldak carbonara ramen',505,'Dinner',false),
      item('Buldak chicken ramen',505,'Dinner',false),item('Kimchi fried chicken burger',325,'Lunch',false),
      item('Vegetable gimbap',260,'Snack',true),item('Veg gimbap with spicy mayo',325,'Snack',true),
      item('Cheese gimbap',325,'Snack',true),item('Bulgogi chicken gimbap',390,'Lunch',false),
      item('Spicy bulgogi chicken gimbap',390,'Lunch',false),item('Chicken mayo gimbap',325,'Lunch',false),
      item('Chicken gimbap',325,'Lunch',false)
    ]
  },
  {
    id:'n12863148708',name:'Morning Delight',checked,
    kind:'restaurant',cuisine:'Maharashtrian · Breakfast',deliveryOnly:true,amenities:['Delivery'],
    address:'17/8/19, Manodnya Building, Shivneri Park, Balewadi',phone:'+919545512175',
    url:listings+'morning-delight-balewadi-37rt8jdfc1',hours:[...Array(6).fill('08:00-14:30,19:00-21:30'),'08:00-14:30'],
    menuUrl:orders+'morning-delight-shivneri-park-balewadi-rest352269',...delivery,
    dishes:[
      item('Sabudana khichdi',95,'Breakfast',true),item('Upma',75,'Breakfast',true),
      item('Pineapple sheera',100,'Breakfast',true),item('Sabudana vada (2)',100,'Breakfast',true),
      item('Idli (3)',130,'Breakfast',true),item('Appe (10)',140,'Breakfast',true),
      item('Batata vada with sambar',110,'Breakfast',true),item('Vada pav (2)',75,'Snack',true),
      item('Bun maska',70,'Breakfast',true),item('Puran poli with amti',150,'Lunch',true),
      item('Chilli bhaji',100,'Snack',true),item('Onion bhaji',100,'Snack',true),
      item('Potato bhaji',100,'Snack',true),item('Khekada onion fritters',120,'Snack',true),
      item('Poha with sambar',80,'Breakfast',true),item('Idli with urad vada',150,'Breakfast',true),
      item('Tarri poha',80,'Breakfast',true)
    ]
  },
  {
    id:'local-guptes-kitchen',name:"Gupte's Kitchen",checked,
    kind:'restaurant',aliases:['Guptes Kitchen'],lat:18.56901,lon:73.77696,
    address:'17/8/19, Manodnya Building, Shivneri Park, Balewadi',phone:'+919307407892',
    cuisine:'Gujarati · North Indian · Vegetarian',deliveryOnly:true,amenities:['Delivery'],
    url:listings+'gupte-s-kitchen-balewadi-vr10psx6p6',hours:[...Array(6).fill('08:00-14:30,19:00-21:30'),'08:00-14:30'],
    menuUrl:orders+'guptes-kitchen-shivneri-park-baner-rest811012',...delivery,
    dishes:[
      item('Pineapple sheera',100,'Breakfast',true),item('Butter and jam toast',70,'Breakfast',true),
      item('Methi thepla (2)',140,'Breakfast',true),item('Puran poli with amti',150,'Lunch',true),
      item('Chutney poli roll',90,'Breakfast',true),item('Veg thali with dessert',260,'Lunch',true),
      item('Thali with bhakri',240,'Lunch',true),item('Special thali',280,'Lunch',true),
      item('Full thali',240,'Lunch',true),item('Curd rice',200,'Lunch',true),
      item('Poli bhaji',140,'Lunch',true),item('Paneer sandwich with thecha',200,'Snack',true),
      item('Paneer and thecha paratha',260,'Dinner',true),item('Paneer paratha',250,'Dinner',true),
      item('Cheese and potato paratha',220,'Dinner',true),item('Methi and potato paratha',200,'Dinner',true),
      item('Kokum sherbet',70,'Drink',true),item('Buttermilk',75,'Drink',true)
    ]
  },
  {
    id:'local-masala-mehfil',name:'Masala Mehfil',checked,
    kind:'restaurant',lat:18.56620,lon:73.77673,phone:'+918956740495',
    address:'Unit 8, Solitaire Business Hub 1, Balewadi High Street, Baner',
    cuisine:'Maharashtrian · North Indian',url:'https://masalamehfil.com/',hours:daily('11:00-23:00'),
    galleryUrl:district+'masala-mehfil-baner',menuUrl:orders+'masala-mehfil-aundh-baner-rest1030585',...delivery,
    dishes:[
      item('Cream of chicken soup',420,'Snack',false),item('Mutton alni broth',400,'Snack',false),
      item('Tomato cream soup',320,'Snack',true),item('Mixed vegetable soup',320,'Snack',true),
      item('Tawa-fried mutton',620,'Dinner',false),item('Kaala chicken fry (6 pieces)',580,'Lunch',false),
      item('Kaala mutton fry (6 pieces)',620,'Dinner',false),item('Tawa-fried chicken',580,'Lunch',false),
      item('Mutton tossed in ghee',620,'Dinner',false),item('Chicken tossed in ghee',580,'Lunch',false)
    ]
  },
  {
    id:'local-green-spoon',name:'The Green Spoon',checked,
    kind:'restaurant',aliases:['The Green Spoon Restaurant'],lat:18.56680,lon:73.77672,
    address:'Retail 3, Solitaire Business Hub, Baner',phone:'+917550995099',
    cuisine:'Vegetarian · North Indian · Chinese',amenities:['Delivery','Takeaway'],
    url:listings+'the-green-spoon-restaurant-baner-baner-v34abn9p92',galleryUrl:district+'the-green-spoon-baner',hours:daily('11:00-23:30'),
    menuUrl:listings+'the-green-spoon-restaurant-baner-baner-v34abn9p92/menu',priceNote:listed,
    dishes:[
      item('Curd rice',250,'Lunch',true),item('Dal fry',200,'Lunch',true),
      item('Dal khichdi',270,'Lunch',true),item('Dal makhani',350,'Dinner',true),
      item('Dal tadka',220,'Lunch',true),item('Cumin rice',270,'Lunch',true),
      item('Steamed rice',250,'Lunch',true),item('Vegetable dum biryani',390,'Dinner',true),
      item('Hyderabadi veg biryani',380,'Dinner',true),item('Vegetable pulao',320,'Lunch',true),
      item('Garlic cheese naan with butter',170,'Snack',true),item('Cheese naan with butter',150,'Snack',true),
      item('Garlic naan with butter',120,'Snack',true),item('Butter naan',80,'Snack',true),
      item('Roti with butter',60,'Snack',true),item('Garlic naan',90,'Snack',true),
      item('Kulcha',60,'Snack',true),item('Lachha paratha',80,'Snack',true),
      item('Malabar paratha',80,'Snack',true),item('Missi roti',70,'Snack',true),
      item('Plain naan',70,'Snack',true),item('Stuffed paratha',150,'Snack',true),
      item('Plain roti',50,'Snack',true),item('Corn and potato burger',350,'Lunch',true),
      item('Harissa paneer',350,'Lunch',true),item('Falafel burger',380,'Lunch',true),
      item('Cheddar mushrooms',350,'Lunch',true),item('TGS bean burger',350,'Lunch',true),
      item('Paneer and tomato toastie',380,'Lunch',true),item('Vegetable club sandwich',350,'Lunch',true)
    ]
  },
  {
    id:'local-coast-craft-24k',name:'Coast & Craft by 24K',checked,
    kind:'restaurant',aliases:['Coast and Craft'],lat:18.57030,lon:73.77525,
    address:'Unit R1, ground floor, Vasudha V18, Survey 18/2A, Balewadi High Street',
    phone:'+919561382424',cuisine:'Coastal · Seafood · North Indian',
    url:listings+'coast-and-craft-by-24k-coastal-cuisine-restaurant-balewadi-h-6f6ec3y9ew',galleryUrl:district+'coast-craft-by-24k-balewadi',
    hoursUrl:district+'coast-craft-by-24k-balewadi',hours:daily('12:00-23:00'),
    menuUrl:'https://www.swiggy.com/restaurants/pune/baner/coast-craft-by-24k-1492898/dineout/menu',priceNote:'V18 food card',
    dishes:[
      item('Tawa-fried pomfret',799,'Dinner',false),item('Pomfret, rava fry',799,'Lunch',false),
      item('Steamed pomfret',799,'Lunch',false),item('Tawa-fried surmai',749,'Dinner',false),
      item('Surmai, rava fry',749,'Lunch',false),item('Steamed kingfish',749,'Dinner',false),
      item('Bombil, tawa fry',449,'Dinner',false),item('Bombil, rava fry',449,'Lunch',false),
      item('Prawns on the tawa',699,'Dinner',false),item('Prawns, rava fry',699,'Lunch',false),
      item('Tomato cream soup',249,'Snack',true),item('Mint and pea soup',249,'Snack',true),
      item('Mushroom and thyme soup',249,'Snack',true),item('Lemon coriander veg soup',249,'Snack',true),
      item('Lemon coriander chicken soup',299,'Snack',false),item('Lemon coriander prawn soup',349,'Snack',false),
      item('Lemon coriander crab soup',349,'Snack',false),item('Thai coconut veg broth',249,'Snack',true),
      item('Thai chicken coconut broth',299,'Snack',false),item('Thai coconut prawn broth',349,'Snack',false),
      item('Thai coconut crab broth',349,'Snack',false),item('Cream of chicken',299,'Snack',false),
      item('Xec xec crab soup',349,'Snack',false),item('Kerala prawn soup',349,'Snack',false),
      item('Dal fry',299,'Lunch',true),item('Garlic dal tadka',329,'Lunch',true),
      item('Dal makhani',349,'Dinner',true),item('Steamed rice',279,'Lunch',true),
      item('Cumin rice',299,'Lunch',true),item('Indrayani rice with ghee',349,'Dinner',true),
      item('Dal khichdi',399,'Lunch',true),item('Vegetable pulao',399,'Lunch',true),
      item('Paneer and veg biryani',429,'Dinner',true),item('Neer dosa (2)',149,'Snack',true),
      item('Appam',99,'Snack',true),item('Amboli',99,'Snack',true),
      item('Malabar parotta',99,'Snack',true),item('Plain roti',69,'Snack',true),
      item('Butter roti',79,'Snack',true),item('Naan',79,'Snack',true),
      item('Butter naan',89,'Snack',true),item('Garlic butter naan',129,'Snack',true),
      item('Naan with butter, garlic and cheese',149,'Snack',true),item('Lachha paratha',99,'Snack',true)
    ]
  },
  {
    id:'local-shinjuku-gung',name:'Shinjuku Yakitori & Gung The Palace',checked,
    kind:'restaurant',aliases:['Gung The Palace','Shinjuku Yakitori'],lat:18.5663404,lon:73.7767879,
    address:'Unit 104, first floor, next to Emart24, Solitaire Business Hub, Balewadi High Street',
    phone:'+918483087200',cuisine:'Korean · Japanese',url:'https://shinjukuyakitori.com/gung-the-palace/',
    hoursUrl:'https://www.google.com/maps/place/Shinjuku+Yakitori+%26+Gung+The+Palace/@18.5663404,73.7767879,814m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3bc2bf7c1952e5ed:0x3b788440eaf160f1!8m2!3d18.5663404!4d73.7767879!16s%2Fg%2F11zfhn10bf',
    hours:['11:00-23:30','11:00-23:30','11:00-23:30','11:00-23:00','11:00-23:30','11:00-23:30','11:00-23:30'],
    hoursNote:'Google Maps shows a later close than the 11 pm on the restaurant’s website most days.',
    galleryUrl:district+'shinjuku-yakitori-gung-the-palace-mahalunge',
    menuUrl:'https://www.swiggy.com/restaurants/pune/baner/shinjuku-yakitori-and-gung-the-palace-1476694/dineout/menu',
    priceNote:'Solitaire food card',
    dishes:[
      item('Bibimbap with egg',800,'Lunch',false),item('Bulgogi rice bowl',900,'Lunch',false),
      item('Spicy pork rice bowl',1000,'Lunch',false),item('Squid rice bowl',1000,'Lunch',false),
      item('Spicy octopus rice bowl',900,'Lunch',false),item('Kimchi fried rice with chicken',800,'Lunch',false),
      item('Chicken bulgogi rice bowl',900,'Lunch',false),item('Jajangmyeon noodles',800,'Dinner',false),
      item('Jjamppong seafood soup',900,'Dinner',false),item('Tuna rice bowl (70 g)',1200,'Dinner',false),
      item('Tuna rice bowl (140 g)',1800,'Dinner',false),item('Grilled eel over rice',1700,'Dinner',false),
      item('Mul naengmyeon',1000,'Dinner',false),item('Bibim naengmyeon',1000,'Dinner',false),
      item('Classic ramen',600,'Dinner',false),item('Seafood ramen',700,'Dinner',false),
      item('Cheese ramen',700,'Dinner',false),item('Bibim guksu',900,'Lunch',false),
      item('Sweet lime soda',200,'Drink',true),item('Lemon or peach iced tea',200,'Drink',true),
      item('Hot americano',150,'Drink',true),item('Iced americano',200,'Drink',true),
      item('Maxim coffee, hot',150,'Drink'),item('Maxim coffee, iced',200,'Drink'),
      item('Vanilla gelato',180,'Dessert'),item('Strawberry gelato',180,'Dessert'),
      item('Bingsu',200,'Dessert'),item('Honey noodles',200,'Dessert')
    ]
  },
  {
    id:'local-snack-shack-v18',name:'Snack Shack',checked,
    kind:'fast_food',lat:18.57026,lon:73.77533,
    address:'Galaxy Food Zone, near V18, Laxman Nagar, Balewadi High Street',
    cuisine:'Sandwiches · Chaat · Breakfast',hours:daily('11:00-20:00'),
    hoursUrl:listings+'snack-shack-balewadi-ace3hhhrhq',
    menuUrl:listings+'snack-shack-balewadi-ace3hhhrhq',priceNote:'Galaxy Food Zone menu photo',
    dishes:[
      item('Idli',50,'Breakfast',true),item('Plain dosa',60,'Breakfast',true),
      item('Masala dosa',75,'Breakfast',true),item('Paper dosa',85,'Breakfast',true),
      item('Uttapam',60,'Breakfast',true),item('Onion uttapam',75,'Breakfast',true),
      item('Tomato uttapam',75,'Breakfast',true),item('Iced tea',55,'Drink',true),
      item('Mint lemonade',65,'Drink',true),item('Orange lemonade',65,'Drink',true),
      item('Kiwi lemonade',65,'Drink',true),item('Cold coffee',65,'Drink',true),
      item('Coffee',25,'Drink',true),item('Tea',20,'Drink',true),
      item('Ragda khasta chaat',75,'Snack',true),item('Aloo tikki with ragda',75,'Snack',true),
      item('Agra bhalla',75,'Snack',true),item('Dahi aloo tikki',70,'Snack',true),
      item('Tikki with chole',85,'Snack',true),item('Samosa chole',75,'Snack',true),
      item('Kachori chole',75,'Snack',true),item('Samosa with curd',60,'Snack',true),
      item('Dahi kachori',60,'Snack',true),item('Samosa ragda',60,'Snack',true),
      item('Kachori with ragda',60,'Snack',true),item('Dahi vada',80,'Snack',true),
      item('Dahi papdi',80,'Snack',true),item('Dahi bhalla',90,'Snack',true),
      item('Pani puri',35,'Snack',true),item('Sev puri',50,'Snack',true),
      item('SPDP',60,'Snack',true),item('Indori poha',30,'Breakfast',true),
      item('Sabudana khichdi',40,'Breakfast',true),item('Vada pav',25,'Breakfast',true),
      item('Dabeli',35,'Snack',true),item('Masala pav',55,'Snack',true),
      item('Aloo frankie',60,'Snack',true),item('Paneer frankie',75,'Lunch',true),
      item('Tandoori sandwich',65,'Lunch'),item('Loaded veg sandwich',65,'Lunch',true),
      item('Cheese chutney sandwich',65,'Lunch',true),item('Paneer sandwich',70,'Lunch',true),
      item('Pav bhaji',120,'Lunch',true),item('Tawa pulao',120,'Lunch',true),
      item('Strawberry milkshake',80,'Drink',true),item('Butterscotch milkshake',80,'Drink',true),
      item('Chocolate milkshake',80,'Drink',true),item('Kesar pista milkshake',85,'Drink',true)
    ]
  },
  {
    id:'ov-fc4f41cb-55ee-43a4-92f8-befad3eac559',name:'Bailamos',checked,
    kind:'bar',lat:18.572341,lon:73.770747,
    aliases:['Bailamos Pune','Bailamos Alfresco & Dance','Terrace by Bailamos'],
    address:'Unit 702, seventh floor, Altus, Laxman Nagar, Balewadi High Street',phone:'+919172976255',
    url:district+'terrace-by-bailamos-balewadi',hoursUrl:'https://www.google.com/maps?cid=6236521575130498957',
    hoursNote:'Dinner and late-night terrace hours differ. Check the venue for the closing time.'
  }
];
