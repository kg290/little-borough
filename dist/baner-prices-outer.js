// Public branch menu cards and ordering pages for outlets without a priced feed.
// Prices are INR for the named portion. Dishes with no verified price stay in menuItems.
const checked='2026-12-26';
const delivery={delivery:true,priceNote:'Delivery menu'};
const item=(name,price,meal,veg)=>({name,price,meal,...(veg===undefined?{}:{veg})});

export const updates=[
  { // Jay Bhavani Chinese Center
    id:'ir-20cfpd6yk7',checked,
    menuUrl:'https://magicpin.in/Pune/Baner/Restaurant/Jay-Bhavani-Chinese-Center/store/67bcc5',
    priceNote:'Listed menu',
    dishes:[
      item('Chicken lollipop',90,'Snack',false),item('Chilli paneer',100,'Snack',true),
      item('Dry gobi Manchurian',100,'Snack',true),item('Paneer 65',100,'Snack',true),
      item('Schezwan chicken',100,'Dinner',false)
    ]
  },
  { // Thecha Vadapav
    id:'front-thechavadapav',checked,
    menuUrl:'https://www.thecha.io/baner-spice-meets-the-hip-food-scene',
    menuItems:[
      'Thecha vada pav'
    ]
  },
  { // Bake Shack
    id:'ir-z8b9wgsjee',checked,
    menuUrl:'https://pagenearby.com/pune/baner/bake-shack/',
    menuItems:[
      'Banana walnut cake with chocolate chips','Walnut brownie','Mango cheesecake','Blueberry cheesecake'
    ]
  },
  { // Hungry
    id:'ir-fzz5kryq7m',checked,
    menuUrl:'https://indiarestros.com/r/hungry-veerbhadra-nagar-baner-fzz5kryq7m',
    priceNote:'Photographed menu · undated · Magicpin',
    dishes:[
      item('Bombay sandwich',50,'Snack'),item('Corn Cap Cheese sandwich',65,'Snack'),
      item('Corn masala sandwich',70,'Snack'),item('Cheese chilli sandwich',65,'Snack'),
      item('Chicken mayo sandwich',65,'Snack',false),item('Chicken masala sandwich',70,'Snack',false),
      item('Veg burger',75,'Snack',true),item('Chicken burger',110,'Snack',false),
      item('Crunchy chicken sub',120,'Snack',false),item('Veg kathi roll',60,'Snack',true),
      item('Chicken kathi roll',85,'Snack',false),item('Mutter pattice',50,'Snack'),
      item('Chicken pattice',70,'Snack',false),item('Mutton pattice',80,'Snack',false),
      item('Veg pakora',60,'Snack',true),item('Chicken pakora',70,'Snack',false),
      item('Veg cutlet',50,'Snack',true),item('Chicken cutlet',65,'Snack',false),
      item('Mutton cutlet',75,'Snack',false),item('Paneer bhurji pav',120,'Lunch',true),
      item('Chicken kheema pav',130,'Lunch',false),item('Mutton kheema pav',170,'Lunch',false),
      item('Veg biryani',100,'Lunch',true),item('Chicken biryani',170,'Dinner',false)
    ]
  },
  { // Biryani Hub
    id:'ir-c8w2ew2e1b',checked,
    menuUrl:'https://indiarestros.com/r/biryani-hub-baner-c8w2ew2e1b',
    priceNote:'Photographed menu · undated · Magicpin · Biryani portion sizes unspecified',
    dishes:[
      item('Paneer bhurji',285,'Snack',true),item('Gobi 65',275,'Snack',true),
      item('Chilli gobi',275,'Snack',true),item('Aloo 65',275,'Snack',true),
      item('Paneer pakoda',285,'Snack',true),item('Tandoor tikka gobi',325,'Snack',true),
      item('Tandoor tikka mushroom',335,'Snack',true),item('Tandoor tikka paneer',335,'Snack',true),
      item('Veg special biryani (price 1 of 2)',195,'Lunch',true),item('Veg special biryani (price 2 of 2)',295,'Lunch',true),
      item('Paneer special biryani (price 1 of 2)',245,'Lunch',true),item('Paneer special biryani (price 2 of 2)',345,'Lunch',true),
      item('Mushroom special biryani (price 1 of 2)',245,'Lunch',true),item('Mushroom special biryani (price 2 of 2)',345,'Lunch',true),
      item('Kaju special biryani (price 1 of 2)',245,'Lunch',true),item('Kaju special biryani (price 2 of 2)',345,'Lunch',true),
      item('Joint veg special biryani (price 1 of 2)',295,'Lunch',true),item('Joint veg special biryani (price 2 of 2)',395,'Lunch',true),
      item('Tandoor, full',345,'Dinner'),item('Tandoor, half',215,'Dinner'),
      item('Chicken ghee roast',345,'Dinner',false),item('Chicken roast',245,'Dinner',false),
      item('Chilli chicken',215,'Snack',false),item('Chicken 65',215,'Snack',false),
      item('Chicken lollipop',195,'Snack',false),item('Special tandoor kabab',285,'Snack'),
      item('Chicken pahadi kabab',125,'Snack',false),item('Chicken Afghani kabab',225,'Snack',false),
      item('Chicken lahsuni kabab',225,'Snack',false),item('Chicken seekh kabab',225,'Snack',false),
      item('Chicken shami kabab',225,'Snack',false),item('Pomfret fry',455,'Dinner',false),
      item('Bangada fish fry',355,'Dinner',false),item('Surmai fish fry',485,'Dinner',false),
      item('Egg Kolhapuri',205,'Dinner',false),item('Egg masala',215,'Lunch',false),
      item('Egg curry',165,'Lunch',false),item('Egg bhurji',95,'Breakfast',false),
      item('Omelette',85,'Breakfast',false),item('Egg half fry',75,'Breakfast',false)
    ]
  },
  { // Dockway Kitchen & Bar
    id:'ir-dwnztt0z9v',checked,
    menuUrl:'https://magicpin.in/Pune/Balewadi/Restaurant/Dockway-Kitchen-and-Bar/store/15326c3',
    priceNote:'Listed menu',
    dishes:[
      item('Aloo tikki burger',300,'Snack',true),item('Mini chicken burger',330,'Snack',false),
      item('Hot veg burger',350,'Lunch',true),item('Paneer sandwich, tomato and basil',360,'Lunch',true),
      item('Mozzarella sticks',370,'Snack',true)
    ]
  },
  { // Subway · Amar Business Park
    id:'ir-562nx8xbqk',checked,
    menuUrl:'https://www.swiggy.com/city/pune/subway-baner-amar-business-park-rest1429875',
    ...delivery,
    dishes:[
      item('Potato & cheese sub (15 cm) with coffee',279,'Breakfast',true),item('Omelette & cheese sub (15 cm) with coffee',299,'Breakfast',false),
      item('Chicken & cheese sub (15 cm) with coffee',319,'Breakfast',false),item('Potato & cheese sub (15 cm), coffee and hash brown',329,'Breakfast',true),
      item('Omelette & cheese sub (15 cm), coffee and hash brown',349,'Breakfast',false),item('Chicken & cheese sub (15 cm), coffee and hash brown',369,'Breakfast',false),
      item('Potato & cheese sub, 15 cm',209,'Breakfast',true),item('Omelette & cheese sub, 15 cm',229,'Breakfast',false),
      item('Chicken & cheese sub, 15 cm',249,'Breakfast',false),item('Paneer tikka salad',349,'Lunch',true),
      item('Veggie Delite salad',319,'Lunch',true),item('Chilli bean patty salad',319,'Lunch',true),
      item('Aloo patty salad',319,'Lunch',true),item('Vegetarian shammi salad',319,'Lunch',true),
      item('Chicken 65 rice bowl',329,'Lunch',false),item('Aloo patty rice bowl',289,'Lunch',true),
      item('Chilli bean rice bowl',289,'Lunch',true),item('Vegetarian shammi rice bowl',289,'Lunch',true),
      item('Paneer tikka rice bowl',329,'Lunch',true),item('Tandoori chicken tikka rice bowl',329,'Lunch',false),
      item('Corn & peas sub (15 cm) + Coke (offer)',279,'Lunch',true),item('Potato patty sub (15 cm) + Coke (offer)',279,'Lunch',true),
      item('Chilli bean sub (15 cm) + Coke (offer)',299,'Lunch',true),item('Veggie Delite sub (15 cm) + Coke (offer)',269,'Lunch',true),
      item('Vegetarian shammi sub (15 cm) + Coke (offer)',299,'Lunch',true),item('BMT sub (15 cm) + Coke (offer)',359,'Lunch',false),
      item('Chicken teriyaki sub (15 cm) + Coke (offer)',349,'Lunch',false),item('Peri-peri chicken sub (15 cm) + Coke (offer)',319,'Lunch',false),
      item('Roast chicken strip sub (15 cm) + Coke (offer)',319,'Lunch',false),item('Tandoori chicken sub (15 cm) + Coke (offer)',319,'Lunch',false),
      item('Chilli bean wrap',299,'Lunch',true),item('Corn & pea wrap',299,'Lunch',true),
      item('Veggie Delite wrap',279,'Lunch',true),item('Aloo patty wrap',299,'Lunch',true),
      item('Vegetarian shammi kebab wrap',299,'Lunch',true),item('Chicken tikka sub, tandoori',279,'Lunch',false),
      item('Paneer tikka sub',279,'Lunch',true),item('Peri-peri chicken sub',279,'Lunch',false),
      item('BMT sub',309,'Lunch',false),item('Chilli bean patty sub',249,'Lunch',true),
      item('Hot sub, chilli potato & cheese',299,'Lunch',true),item('Chicken meatball sub, 15 cm',269,'Lunch',false),
      item('Chicken slice sub, 15 cm',269,'Lunch',false),item('Chicken teriyaki sub, 15 cm',299,'Lunch',false),
      item('Spicy chicken keema sub, 15 cm',259,'Lunch',false),item('American BBQ sub with cheese, 15 cm',349,'Lunch',false),
      item('Chicken & egg melt, 15 cm',309,'Lunch',false),item('Chicken keema melt, 15 cm',309,'Lunch',false),
      item('Paneer tikka sub (15 cm) + Coke (offer)',329,'Dinner',true),item('Paneer tikka sub with cheese',379,'Dinner',true),
      item('Chicken tikka sub with cheese',389,'Dinner',false),item('Mexican sub with cheese',339,'Dinner',true),
      item('Hash brown',55,'Snack',true),item('Veggie Craver, 10 cm',169,'Snack',true),
      item('Tandoori paneer Craver, 10 cm',169,'Snack',true),item('Chicken seekh Craver, 10 cm',169,'Snack',false),
      item('Classic chicken Craver, 10 cm',169,'Snack',false),item('Spicy chicken Craver, 10 cm',169,'Snack',false),
      item('Salt & pepper crispers',129,'Snack',true),item('Chicken meatballs (5)',139,'Snack',false),
      item('Vegetarian kebabs (5)',129,'Snack',true),item('Veg & cheese toastie',99,'Snack',true),
      item('Cornitos, jalapeño',28.57,'Snack',true),item('Cornitos, cheese & herbs',28.57,'Snack',true),
      item('Eggless dark chocolate chunk cookie',75,'Dessert',true),item('Eggless double chocolate chunk cookie',75,'Dessert',true),
      item('Eggless oatmeal raisin cookie',75,'Dessert',true),item('Coke can, 330 ml',66.66,'Drink',true),
      item('Thums Up can, 330 ml',66.66,'Drink',true),item('Coke Zero can, 330 ml',66.66,'Drink',true),
      item('Sprite can, 330 ml',66.66,'Drink',true),item('Fanta can, 330 ml',66.66,'Drink',true),
      item('Minute Maid Pulpy Orange, 300 ml',90.48,'Drink',true),item('Maaza, 300 ml',90.48,'Drink',true),
      item('Schweppes water, 500 ml',61.9,'Drink',true),item('Raw coconut water, 198 ml',95.23,'Drink',true),
      item('Raw chocolate mint protein shake, 198 ml',123.8,'Drink',true),item('Mint mojito iced green tea, 248 ml',95.23,'Drink',true)
    ]
  },
  { // Tiffin Journey
    id:'n12863148702',checked,
    menuUrl:'https://www.whatshot.in/pune/home-kitchens-in-aundh-baner-providing-meals-for-covid-19-positive-patients-c-29298',
    menuItems:[
      'Idli','Pongal','Upma','Khichdi','Rice',
      'Rasam','Sambar'
    ]
  },
  { // Bammm Subs n Sandwiches
    id:'ir-3bw8xa7wjz',checked,
    menuUrl:'https://restaurant-guru.in/chicken-sandwiches-Pimpri-Chinchwad-m7105/4',
    menuItems:[
      'Crispy chicken po’ boy sub','Classic Bombay sandwich','Lemon iced tea'
    ]
  },
  { // Ruchira Foods
    id:'ir-n86a04ngbf',checked,
    menuUrl:'https://www.swiggy.com/restaurants/pune/baner/ruchira-foods-1251876/dineout',
  },
  { // The Bombay Street
    id:'ir-2ny6dxjjm9',checked,
    menuUrl:'https://magicpin.in/Pune/Balewadi/Restaurant/The-Bombay-Street/store/154ac86',
    priceNote:'Listed menu',
    dishes:[
      item('Tea',19,'Drink',true),item('Extra pav (2)',20,'Snack',true),
      item('Hot lemon tea',29,'Drink',true),item('Appe (6)',59,'Breakfast',true),
      item('Sabudana khichdi',69,'Breakfast',true)
    ]
  },
  { // Takshira Ice Cream & Gelatos
    id:'ir-mve9rj98j6',checked,
    menuUrl:'https://www.swiggy.com/city/pune/takshira-ice-cream-and-gelato-baner-rest1169726',
    ...delivery,
    dishes:[
      item('Whisky chocolate gelato',150,'Dessert',true),item('Pistachio gelato',150,'Dessert',true),
      item('Banana caramel gelato',150,'Dessert',true),item('Muskmelon gelato',150,'Dessert',true),
      item('Vanilla bean ice cream',90,'Dessert',true),item('Sitaphal ice cream',90,'Dessert',true),
      item('Lotus Biscoff ice cream',90,'Dessert',true),item('Belgian chocolate ice cream',90,'Dessert',true),
      item('Chocolate mousse brownie ice cream',90,'Dessert',true),item('Mango ice cream',90,'Dessert',true),
      item('Cookies & cream ice cream',90,'Dessert',true),item('Indian filter coffee ice cream',90,'Dessert',true),
      item('Midnight cherry ice cream',90,'Dessert',true),item('Blueberry cheesecake ice cream',90,'Dessert',true),
      item('Jackfruit ice cream',90,'Dessert',true),item('Kaffir lime ice cream',90,'Dessert',true),
      item('Passion fruit ice cream',90,'Dessert',true),item('Tender coconut ice cream',90,'Dessert',true)
    ]
  },
  { // The Recipes
    id:'ir-gq0s140sj2',checked,
    menuUrl:'https://magicpin.in/Pune/Baner/Restaurant/The-Recipes-Ingredients-For-Tasty-Dine/store/55b8b7',
    priceNote:'Listed menu',
    dishes:[
      item('Tea',25,'Drink',true),item('Soda',30,'Drink',true),
      item('Coffee',35,'Drink',true),item('Gulab jamun (2)',40,'Dessert',true),
      item('Fresh lime water',50,'Drink',true)
    ]
  },
  { // The Havelii
    id:'ir-yp9smtm6a4',checked,
    menuUrl:'https://lbb.in/pune/treat-yourself-to-north-indian-12d5a0/',
    menuItems:[
      'Punjabi chicken curry','Vegetable Patiala','Paneer lazizi','Mutton rogan josh','Butter chicken',
      'Amritsari kulcha','Tandoori mushrooms','Panna cotta','Blueberry cheesecake','Sizzling brownie',
      'Caramel custard'
    ]
  },
  { // Abhinandan Cafe
    id:'ir-xn02y09t8m',checked,
    menuUrl:'https://www.swiggy.com/city/pune/abhinandan-cafe-baner-rest1475465',
    ...delivery,
    dishes:[
      item('Plain dosa',120,'Breakfast',true),item('Masala dosa',135,'Breakfast',true),
      item('Ghee dosa',130,'Breakfast',true),item('Plain benne dosa',160,'Breakfast',true),
      item('Butter benne dosa',180,'Breakfast',true),item('Mysore dosa',160,'Breakfast',true),
      item('Plain paper dosa',155,'Breakfast',true),item('Masala dosa with loni',170,'Breakfast',true),
      item('Sponge dosa with loni',140,'Breakfast',true),item('Plain dosa with cheese',155,'Breakfast',true),
      item('Rava dosa',155,'Breakfast',true),item('Cut dosa',140,'Breakfast',true),
      item('Plain uttapam',110,'Breakfast',true),item('Onion uttapam',130,'Breakfast',true),
      item('Cheese uttapam',150,'Breakfast',true),item('Tomato uttapam',140,'Breakfast',true),
      item('Butter uttapam',160,'Breakfast',true),item('Misal pav',140,'Breakfast',true),
      item('Puri bhaji',140,'Breakfast',true),item('Poha',60,'Breakfast',true),
      item('Upma',70,'Breakfast',true),item('Suji sheera',70,'Breakfast',true),
      item('Sabudana',110,'Breakfast',true),item('Grilled bun',70,'Breakfast',true),
      item('Idli',85,'Breakfast',true),item('Pav bhaji with butter',170,'Lunch',true),
      item('Pav bhaji with cheese',205,'Lunch',true),item('House pav bhaji',215,'Lunch',true),
      item('Bhaji without pav',99,'Lunch',true),item('Tawa pulao',229,'Lunch',true),
      item('Pulao, half portion',150,'Lunch',true),item('Cheese pulao',240,'Lunch',true),
      item('Paneer pulao',255,'Lunch',true),item('Aamras puri',210,'Lunch',true),
      item('Sambar',30,'Lunch',true),item('Raita',40,'Lunch',true),
      item('Vegetable pizza',215,'Dinner',true),item('Extra-cheese pizza',240,'Dinner',true),
      item('Paneer pizza',240,'Dinner',true),item('Cheese pizza',240,'Dinner',true),
      item('Mexican pizza',240,'Dinner',true),item('Vegetable sandwich',99,'Snack',true),
      item('Bombay sandwich',119,'Snack',true),item('Veg & cheese sandwich',119,'Snack',true),
      item('Vegetable toast',119,'Snack',true),item('Cheese toast',139,'Snack',true),
      item('Grilled vegetable sandwich',119,'Snack',true),item('Grilled paneer sandwich',169,'Snack',true),
      item('Grilled sandwich, vegetables & cheese',139,'Snack',true),item('Sandwich with chips',119,'Snack',true),
      item('Party grilled sandwich',119,'Snack',true),item('Extra pav',30,'Snack',true),
      item('Buttered pav',40,'Snack',true),item('Single pav',15,'Snack',true),
      item('Vada pav',35,'Snack',true),item('Pav without vada',30,'Snack',true),
      item('Masala pav',110,'Snack',true),item('Pav bhaji, single as listed',20,'Snack',true),
      item('Veg burger',99,'Snack',true),item('Veg cheeseburger',129,'Snack',true),
      item('Buttered bread',99,'Snack',true),item('Bun maska',50,'Snack',true),
      item('Vada, single',20,'Snack',true),item('Dahi vada',120,'Snack',true),
      item('Crispy onion pakoda',85,'Snack',true),item('Vada rassa',130,'Snack',true),
      item('Chutney',20,'Snack',true),item('Shrikhand',210,'Dessert',true),
      item('House tea',25,'Drink',true),item('Masala chai',20,'Drink',true),
      item('Ginger tea',20,'Drink',true),item('Lemon tea',30,'Drink',true),
      item('Black tea',25,'Drink',true),item('Green tea',30,'Drink',true),
      item('Iced tea',60,'Drink',true),item('Hot coffee',40,'Drink',true),
      item('Cold coffee',70,'Drink',true),item('Thick cold coffee',99,'Drink',true),
      item('Fresh lime juice',80,'Drink',true),item('Sweet lime juice',120,'Drink',true),
      item('Orange juice',120,'Drink',true),item('Watermelon juice',120,'Drink',true),
      item('Pineapple juice',120,'Drink',true),item('Apple juice',120,'Drink',true),
      item('Pomegranate juice',130,'Drink',true),item('Plain lassi',56,'Drink',true),
      item('Dry fruit lassi',70,'Drink',true),item('Limbu pani',45,'Drink',true)
    ]
  },
  { // Marrakesh
    id:'ir-jzj1q4ma0h',checked,
    menuUrl:'https://magicpin.in/Pune/Veerbhadra-Nagar/Restaurant/Marrakesh/store/84188',
    priceNote:'Last listed menu · temporarily closed',
    menuItems:[
      'Falafel, open wrap','Chicken shawarma','Lamb seekh kebab','Bhuna chicken'
    ],
    dishes:[
      item('Roti, tandoor',29,'Lunch',true),item('Plain naan',39,'Lunch',true),
      item('Paratha',39,'Lunch',true),item('Rumali roti, whole wheat',49,'Dinner',true),
      item('Za’atar naan',59,'Dinner',true)
    ]
  },
  { // Happy High
    id:'ir-9fhj1nzdm1',checked,
    menuUrl:'https://magicpin.in/Pune/Baner/Restaurant/Happy-High-Cafe/store/3b469c',
    priceNote:'Last listed menu · temporarily closed',
    menuItems:[
      'Vegan chocolate cake','Oreo cake','Tiramisu'
    ],
    dishes:[
      item('Double chocolate cupcake',65,'Dessert',true),item('Chocolate brownie with egg',75,'Dessert',false),
      item('Red velvet cupcake',80,'Dessert',true),item('Mini mawa cake, eggless',99,'Dessert',true),
      item('Mini lemon pound cake',99,'Dessert',false)
    ]
  },
  { // Flavours of Andhra
    id:'ir-q6qhkkmk76',checked,
    menuUrl:'https://magicpin.in/Pune/Baner/Restaurant/Flavours-Of-Andhra/store/162b4ca',
    priceNote:'Listed menu',
    dishes:[
      item('Plain lassi',59,'Drink',true),item('Steamed rice',149,'Lunch',true),
      item('Curd rice',169,'Lunch',true),item('Andhra chilli paneer',182,'Snack',true),
      item('Biryani rice, Andhra style',209,'Dinner',true)
    ]
  }
];
