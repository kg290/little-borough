// Additional branch-level sources in the 301–500 metre area. Unpriced dishes
// remain searchable, with no cost inferred from a nearby outlet or average bill.
const checked='2026-12-26';
const dish=(name,price,meal,veg)=>({name,price,meal,...(veg===undefined?{}:{veg})});
// For undated cards, checked is the review date. Prices are per printed option.
const section=(section,meal,veg,items)=>items.map(([name,price])=>({...dish(name,price,meal,veg),section}));
const dineout='Swiggy Dineout · photographed menu · undated';
// The Unity Commercial menu has two prices per roll, including a soya
// roll with the same price in both columns.
const rolls=(group,rows)=>rows.flatMap(([name,plain,egg])=>[
  ...section(group,'Snack',/chicken|mutton/i.test(name)?false:undefined,[[name+' roll',plain]]),
  ...section(group,'Snack',false,[[name+' roll with egg',egg]])
]);
const plates=(heading,meal,veg,rows)=>section(heading,meal,veg,rows.flatMap(([name,a,b,portions])=>[
  [name+(portions?' (2 pcs)':' (half)'),a],[name+(portions?' (4 pcs)':' (full)'),b]
]));

export const updates=[
  {
    id:'ir-2g4awrby9k',checked, // Patlacha Wada
    menuUrl:'https://www.swiggy.com/city/pune/patlacha-wada-baner-rest37308',
    priceNote:'Swiggy delivery menu',
    delivery:true,
    dishes:[
      dish('Jowar bhakri',50,'Lunch',true),
      dish('Chapati',45,'Lunch',true),
      dish('Puran poli',80,'Dessert',true),
      dish('Rice bhakri',45,'Lunch',true),
      dish('Egg curry',160,'Dinner',false),
      dish('Chicken sukha',280,'Dinner',false),
      dish('Mutton sukha',360,'Dinner',false),
      dish('Black masala mutton',380,'Dinner',false),
      dish('Black masala chicken',290,'Dinner',false),
      dish('Bharli vangi',190,'Lunch',true),
      dish('Dry bhindi',160,'Lunch',true),
      dish('Dal tadka',170,'Lunch',true),
      dish('Dal fry',170,'Lunch',true),
      dish('Whole masoor',180,'Lunch',true),
      dish('Thalipeeth',160,'Breakfast',true),
      dish('Masala bhat',160,'Lunch',true),
      dish('Dal khichdi',180,'Dinner',true),
      dish('Jeera rice',160,'Lunch',true),
      dish('Plain rice',110,'Lunch',true),
      dish('Zunka bhakri',180,'Lunch',true),
      dish('Pithla bhakri',190,'Lunch',true),
      dish('Vegetarian thali',280,'Lunch',true),
      dish('Kolhapuri egg thali',220,'Lunch',false),
      dish('Kolhapuri chicken thali',420,'Lunch',false)
    ]
  },
  {
    id:'ov-1b2f6d60-951f-4171-a647-f9c7e0fd8282',checked, // Naan Factory
    menuUrl:'https://lbb.in/places/Naan-Factory-baner-8e0f97/',
    menuItems:['Chur chur naan','Butter chicken bowl']
  },
  {
    id:'ir-6y2gn2w86v',checked, // Shegaon Kachori
    menuUrl:'https://www.zomato.com/pune/shegaon-kachori-baner'
  },
  {
    id:'ir-3a8vryd0s4',checked, // Excella Cafe
    menuUrl:'https://www.swiggy.com/restaurants/pune/balewadi/excella-cafe-1245644/dineout/menu',
    menuItems:['Steamed veg momos','Steamed paneer momos','Chicken momos','Wheat momos','Chicken thukpa',
      'French fries','Grilled cheese sandwich','Cold coffee','Hot chocolate']
  },
  {
    id:'ir-x3bvnhf52s',checked, // KNS Burgers & Subs
    menuUrl:'https://www.zomato.com/pune/kns-burgers-subs-baner'
  },
  {
    id:'ir-pv8czg6m78',checked, // Zingaat biryani
    menuUrl:'https://magicpin.in/Pune/Baner/Restaurant/Zhingat-Biryani/store/16665b6/menu',
    priceNote:'Magicpin listing',
    dishes:[
      dish('Egg thali',170,'Lunch',false),
      dish('Tandoori chicken biryani',190,'Lunch',false),
      dish('Chicken lollipop',200,'Snack',false),
      dish('Small chicken thali',200,'Lunch',false),
      dish('Lucknowi chicken biryani',200,'Dinner',false)
    ]
  },
  {
    id:'ir-3wq7xb8ffd',checked, // Momo Heaven
    menuUrl:'https://indiarestros.com/r/momo-heaven-veerbhadra-nagar-baner-3wq7xb8ffd',
    priceNote:'Photographed menu · undated · Magicpin',
    dishes:[
      ...section('Chicken momos','Snack',false,[
        ['Steamed chicken momos',90],['Fried chicken momos',100],['Peri peri chicken momos',120],
        ['Kurkure chicken momos',140],['Schezwan chicken momos',140],['Afghani chicken momos',140],
        ['Tandoori chicken momos',140],['Malai chicken momos',140],['Pahadi chicken momos',140],
        ['Chicken momo platter',220]
      ]),
      ...section('Paneer momos','Snack',true,[
        ['Steamed paneer momos',90],['Fried paneer momos',100],['Peri peri paneer momos',120],
        ['Kurkure paneer momos',150],['Schezwan paneer momos',150],['Afghani paneer momos',150],
        ['Tandoori paneer momos',150],['Malai paneer momos',150],['Pahadi paneer momos',150],
        ['Paneer momo platter',230]
      ]),
      ...section('Veg momos','Snack',true,[
        ['Steamed veg momos',80],['Fried veg momos',90],['Peri peri veg momos',100],
        ['Kurkure veg momos',120],['Schezwan veg momos',120],['Afghani veg momos',120],
        ['Tandoori veg momos',120],['Malai veg momos',120],['Pahadi veg momos',120],
        ['Veg momo platter',200]
      ])
    ]
  },
  {
    id:'ir-4twmb7w9fs',checked, // Gajraj Vadapav Centre
    menuUrl:'https://indiarestros.com/r/gajraj-vadapav-centre-baner-4twmb7w9fs',
    priceNote:'Photographed menu · undated · Zomato',
    dishes:[
      ...section('Snacks','Snack',true,[
        ['Vada pav',15],['Pattice',17],['Samosa',15],['Palak bhaji',25],['Batata bhaji',25],
        ['Kanda bhaji',30],['Dal vada',10]
      ]),
      ...section('Breakfast','Breakfast',true,[
        ['Sabudana khichdi',40],['Misal pav',50],['Puri bhaji',50],['Vada sample',50],['Pohe',20],
        ['Upit (upma)',20],['Idli sambar',30]
      ]),
      ...section('Lunch','Lunch',undefined,[
        ['Dalcha',20],['Nilanga rice',20]
      ]),
      ...section('Drinks','Drink',true,[
        ['Tak (buttermilk)',10],['Tea',10]
      ])
    ]
  },
  {
    id:'ir-yesxwqe75r',checked, // Abhinav Bhojan
    menuUrl:'https://tiffinshala.in/en/kitchens/abhinav-bhojan-baner',
    menuItems:['Vegetarian tiffin']
  },
  {
    id:'ir-j8rnbrvrdn',checked, // Rolls Mania
    menuUrl:'https://www.swiggy.com/restaurants/pune/baner/rolls-mania-647890/dineout/menu',
    priceNote:dineout,
    dishes:[
      ...rolls('Classic rolls',[['Aloo fry',60,70],['Aloo chilli',70,80],['Mixed veg',80,90]]),
      ...section('Classic rolls','Snack',false,[['Egg omelette roll',40],['Double egg omelette roll',60]]),
      ...rolls('Special rolls',[
        ['Aloo cheese',80,90],['Veg cheese',100,110],['Veg paneer',100,110],['Cheesy corn',120,130],
        ['Paneer mayonnaise',130,140],['Paneer Mughlai',140,150],['Soya chaap Mughlai',140,140],
        ['Paneer makhani',160,170],['Cheesy BBQ paneer',160,170],['Chicken mayonnaise',130,140],
        ['Chicken Mughlai',140,150],['Chicken cheese',140,150],['Butter chicken',160,170],
        ['Cheesy BBQ chicken',160,170],['Soya chaap makhani',160,170],['Cheesy BBQ soya chaap',160,170]
      ]),
      ...rolls('Spicy rolls',[
        ['Mushroom chilli',120,130],['Cheese chilli Manchurian',120,130],['Paneer chilli',120,130],
        ['Paneer bhuna',140,150],['Soya chaap bhuna',140,150],['Chicken chilli',120,130],['Chicken bhuna',140,150]
      ]),
      ...rolls('Masala and garlic rolls',[
        ['Paneer masala',110,120],['Soya chaap masala',110,120],['Mushroom masala',110,120],
        ['Cheese masala',110,120],['Paneer hot garlic',130,140],['Paneer hariyali',130,140],
        ['Chicken fry',110,120],['Chicken kheema',120,130],['Chicken hot garlic',130,140],['Chicken hariyali',130,140]
      ]),
      ...rolls('More rolls',[
        ['Amritsari chole',110,120],['Rajma masala',110,120],['Tandoori chicken tikka',150,160],
        ['Chicken tikka masala',150,160],['Mutton kheema',200,210],['Mutton shammi',210,220]
      ]),
      ...section('King size','Snack',undefined,[['Paneer cheese masala roll',140]]),
      ...section('King size','Snack',false,[
        ['Double omelette chicken roll',130],['Double chicken roll',150],
        ['Double chicken omelette roll',170],['Double omelette double chicken roll',180]
      ]),
      ...section('Combos','Main',undefined,[
        ['Stag combo (roll and frappe)',189],['Couple combo (2 rolls, fries and 2 iced teas)',329],
        ['Family combo (4 rolls, 2 fries and 4 cold coffees)',699]
      ]),
      ...section('Meal boxes','Main',true,[
        ['Amritsari chole meal box',130],['Rajma masala meal box',130],['Paneer Mughlai meal box',160],
        ['Paneer bhuna meal box',160],['Paneer makhani meal box',170]
      ]),
      ...section('Meal boxes','Main',false,[
        ['Chicken kheema meal box',160],['Chicken Mughlai meal box',160],['Chicken bhuna meal box',160],
        ['Butter chicken meal box',170],['Mutton shammi meal box',270]
      ]),
      ...section('Rice boxes','Main',true,[
        ['Amritsari chole rice box',170],['Rajma masala rice box',170],['Dal makhani rice box',170],
        ['Paneer bhuna rice box',180],['Paneer makhani rice box',200]
      ]),
      ...section('Rice boxes','Main',false,[['Chicken bhuna rice box',180],['Butter chicken rice box',200],['Mutton shammi rice box',270]]),
      ...section('Sides','Snack',undefined,[['Chilli garlic poppers',80],['Cheese poppers',100],['Nachos',100],['Salsa nachos',140],['Punjabi nachos',170]]),
      ...section('Sides','Snack',false,[['Chicken popcorn',100],['Chicken cheese nuggets',130],['Butter chicken nachos',170]]),
      ...section('Fries','Snack',undefined,[['French fries',60],['Peri peri fries',80],['Cheesy BBQ fries',120],['Chilli garlic jalapeño fries',120],['Punjabi fries',170]]),
      ...section('Fries','Snack',false,[['Butter chicken fries',170]]),
      ...section('Beverages','Drink',undefined,[
        ['Iced tea (peach or lemon)',50],['Cold coffee',60],['Blue lagoon',60],['Mint mojito',60],['Pink tango',60],
        ['Strawberry frappe',80],['Butterscotch frappe',80],['Chocolate frappe',120]
      ]),
      ...section('Add-ons','',undefined,[
        ['Tang sauce',20],['Hot garlic dip',20],['Salsa dip',20],['Cheese dip',20],['Mayonnaise',20],
        ['Peri peri',20],['Cheese',30],['Egg',10],['Paratha for meal box',20],['Fries topping (paneer, chicken or cheese)',40],
        ['Iced tea and fries upgrade',90],['Cold coffee and fries upgrade',100]
      ])
    ]
  },
  {
    id:'n6113753517',checked, // Mavala Darbar
    menuUrl:'https://thesavagelens.wordpress.com/2018/01/13/mavala-durbar-asal-gharghuti-maharashtrian-jewan/',
    menuItems:['Sol kadhi','Chicken makrana','Chicken thali','Mutton thali','Mutton biryani','Indrayani rice','Pandhara rassa']
  },
  {
    id:'ir-zfresr39kp',checked, // The Pizza Project by Oven Story
    menuUrl:'https://www.swiggy.com/city/pune/the-pizza-project-by-oven-story-baner-balewadi-rest837777',
    priceNote:'Swiggy delivery menu',
    delivery:true,
    dishes:[
      dish('Margherita for one',149,'Lunch',true),
      dish('Double cheese margherita for one',259,'Lunch',true),
      dish('Corn and cheese pizza for one',229,'Lunch',true),
      dish('Garden veggie pizza for one',149,'Lunch',true),
      dish('Tandoori paneer pizza for one',202,'Lunch',true),
      dish('Loaded veggie pizza for one',279,'Dinner',true),
      dish('Chicken sausage pizza for one',249,'Dinner',false),
      dish('Chicken tikka pizza for one',202,'Dinner',false),
      dish('BBQ chicken pizza for one',289,'Dinner',false)
    ]
  },
  {
    id:'ir-4cg7s6jd73',checked, // The Sandwich Factory
    menuUrl:'https://www.swiggy.com/city/pune/the-sandwich-factory-baner-balewadi-rest1403964',
    priceNote:'Swiggy delivery menu',
    delivery:true,
    dishes:[
      dish('Pepperoni sandwich',299,'Lunch',false),
      dish('Paneer tikka sandwich',299,'Lunch',true),
      dish('Bhuna chicken sandwich',299,'Lunch',false),
      dish('Garlic vegetable sandwich',249,'Snack',true),
      dish('Korean potato sandwich',279,'Snack',true),
      dish('Pizza puffs (2)',89,'Snack')
    ]
  },
  {
    id:'n5308182756',checked, // Apache Highstreet
    menuUrl:'https://www.explorepune.in/breweries/apache-high-street-balewadi/menu',
    priceNote:'Explore Pune listing',
    dishes:[
      dish('Mumbai vada pav',95,'Snack'),
      dish('Paneer tikka',175,'Snack'),
      dish('Chicken tikka',195,'Snack',false),
      dish('Fish fingers',195,'Snack',false),
      dish('Peri peri chicken',195,'Snack',false),
      dish('Honey chilli potatoes',145,'Snack'),
      dish('Chilli chicken',195,'Snack',false),
      dish('Buffalo wings',195,'Snack',false),
      dish('Vegetable club sandwich',145,'Lunch',true),
      dish('Chicken club sandwich',165,'Lunch',false),
      dish('Mutton kheema pav',175,'Lunch',false),
      dish('Chicken burger',165,'Lunch',false),
      dish('Veg burger',145,'Lunch',true),
      dish('Egg fried rice',145,'Lunch',false),
      dish('Hazelnut brownie',135,'Dessert'),
      dish('Caramel custard',135,'Dessert')
    ]
  },
  {
    id:'ir-nv5hrg1kx4',checked, // YummyQ Sizzlers Multicuisine Restobar
    menuUrl:'https://magicpin.in/Pune/Balewadi/Restaurant/Yummyq-Sizzlers-Multicuisine-Restobar/store/618506',
    priceNote:'Magicpin listing',
    menuItems:['Vegetable sizzler with baked beans'],
    dishes:[
      dish('Chilli paneer',310,'Snack',true),
      dish('Shanghai paneer',340,'Snack',true),
      dish('Paneer tikka',350,'Snack',true),
      dish('Banjara paneer tikka',380,'Snack',true),
      dish('Garlic and herb mushrooms',380,'Snack',true)
    ]
  },
  {
    id:'ir-d4bf4vtz5n',checked, // Dulce Divino
    menuUrl:'https://magicpin.in/Pune/Balewadi/Restaurant/Dulce-Divino/store/1759aba/delivery',
    priceNote:'Magicpin delivery · before offers',
    delivery:true,
    dishes:[
      dish('Pineapple pastry',199,'Dessert'),
      dish('Fudge brownie slice',199,'Dessert'),
      dish('Black Forest pastry',249,'Dessert'),
      dish('Blue velvet pastry',249,'Dessert'),
      dish('Butterscotch pastry',249,'Dessert'),
      dish('Mango pastry',249,'Dessert'),
      dish('Coconut nut brownie',299,'Dessert'),
      dish('Red Affair pastry',349,'Dessert'),
      dish('Chocolate truffle pastry',349,'Dessert'),
      dish('Tiramisu tub for two',749,'Dessert'),
      dish('Blue velvet cheesecake tub',749,'Dessert')
    ]
  },
  {
    id:'ir-ygnj2sm75s',checked, // Aab-O-Daana
    menuUrl:'https://www.swiggy.com/restaurants/pune/balewadi/aab-o-daana-815176/dineout/menu',
    priceNote:dineout,
    dishes:[
      ...section('Veg starters','Snack',true,[
        ['Tandoori paneer tikka',130],['Tandoori paneer haryali',140],['Afghani chaap',170],
        ['Achari chaap',170],['Veg shami kebab (4 pcs)',180]
      ]),
      ...plates('Non-veg starters','Snack',false,[
        ['Tandoori chicken',250,500],['Chicken malai',350,700],['Chicken kebab',100,200,true],
        ['Afghani chicken',350,700],['Tandoori tangdi',180,360,true],['Fried chicken',200,400],
        ['Fried chicken kebab',120,240],['Shami kebab',350,700,true]
      ]),
      ...section('Soup','Snack',true,[['Cream of tomato',90],['Veg hot and sour',90]]),
      ...section('Soup','Snack',false,[['Chicken hot and sour',120],['Chicken sweet corn',120]]),
      ...section('Veg Chinese','Snack',true,[
        ['Chilli paneer (dry or gravy)',160],['Chilli gobhi',120],['Honey chilli potato',120],
        ['French fries',100],['Steamed veg momos (8 pcs)',120],['Fried veg momos (8 pcs)',120],['Veg Manchurian (dry or gravy)',160]
      ]),
      ...section('Veg Chinese','Main',true,[['Veg chowmein',130],['Veg Hakka noodles',150],['Veg fried rice',150]]),
      ...section('Non-veg Chinese','Snack',false,[['Chilli chicken (dry or gravy)',220],['Steamed chicken momos (8 pcs)',130],['Fried chicken momos (8 pcs)',130]]),
      ...section('Non-veg Chinese','Main',false,[['Chicken Hakka noodles',160],['Chicken chowmein',140],['Chicken fried rice',160]]),
      ...plates('Veg mains','Main',true,[
        ['Paneer butter masala',150,300],['Shahi paneer',150,300],['Kadhai paneer',150,300],
        ['Veg jalfrezi',150,300],['Masala chaap',150,300],['Dal tadka',150,300],['Dal makhani',150,300]
      ]),
      ...plates('Non-veg mains','Main',false,[
        ['Chicken Changezi',350,700],['Chicken korma',350,700],['Chicken kadhai',350,700],['Chicken rara',350,700],
        ['Chicken kebab masala',300,600],['Egg curry',100,200,true]
      ]),
      ...section('Breads','',true,[['Tandoori roti',10],['Butter tandoori roti',12],['Butter naan',30],['Plain naan',25]]),
      ...plates('Rice','Main',true,[['Veg biryani',220,440]]),
      ...plates('Rice','Main',false,[['Chicken biryani',250,500]])
    ]
  },
  {
    id:'ov-20fd90a8-aa21-458b-b6eb-6047a7204118',checked, // Cup A Tea
    menuUrl:'https://indiarestros.com/r/cup-a-tea-veerbhadra-nagar-baner-m5emtdg122',
    priceNote:'Photographed menu · undated · Magicpin',
    dishes:[
      ...section('Tea','Drink',true,[
        ['Tea',15],['Black tea',20],['Malai tea',20],['KT special',30],['Ginger tea',20],
        ['Lemon tea',25],['Green tea',40],['Green lemon tea',40],['Green mint tea',40],
        ['Lemon honey ginger',40]
      ]),
      ...section('Coffee & milk','Drink',true,[
        ['Bournvita',50],['Nescafé coffee',30],['Cold coffee',70],['Cold coffee with ice cream',90],
        ['Hot milk',40],['Cold milk',35]
      ]),
      ...section('Coolers','Drink',true,[
        ['Buttermilk',30],['Fresh lime water',30],['Fresh lime soda',50],['Iced tea',50]
      ]),
      ...section('Bakery','Snack',undefined,[
        ['Mawa cake',20],['Nankhatai',20]
      ]),
      ...section('Fries','Snack',true,[
        ['Plain fries',60],['Masala fries',70],['Peri peri fries',90]
      ]),
      ...section('Buns & toast','Snack',true,[
        ['Bun',25],['Bun maska',35],['Cheese bun maska',60],['Bun jam',40],['Bread butter',30],
        ['Bread butter jam',50],['Toast butter',35],['Toast butter jam',60],['Toast honey',50],
        ['Cheese toast',70],['Cheese butter toast',80],['Garlic butter toast',80],
        ['Cheese garlic toast',80]
      ]),
      ...section('Maggi','Snack',true,[
        ['Plain Maggi',45],['Masala Maggi',60],['Masala cheese Maggi',70]
      ]),
      ...section('Maggi','Snack',false,[
        ['Egg masala Maggi',90],['Cheese egg masala Maggi',100]
      ]),
      ...section('Eggs','Breakfast',false,[
        ['Boiled eggs (2 pcs)',40],['Masala omelette',50],['Cheese omelette',70],
        ['Cheese masala omelette',80]
      ]),
      ...section('Burgers','Snack',true,[
        ['Veg burger',70],['Veg cheese burger',80]
      ]),
      ...section('Burgers','Snack',false,[
        ['Chicken burger',90],['Chicken cheese burger',100],['Egg burger',70],
        ['Egg cheese burger',80]
      ])
    ]
  },
  {
    id:'ir-xnwnnh9y48',checked, // Potato Twisters
    menuUrl:'https://restaurant-guru.in/Potato-Twisters-Pune',
    menuItems:['Spiral potato']
  },
  {
    id:'ir-12qghn9wg3',checked, // Faasos Signature Wraps & Rolls
    menuUrl:'https://www.swiggy.com/city/pune/faasos-signature-wraps-and-rolls-baner-balewadi-rest566178',
    priceNote:'Swiggy delivery menu',
    delivery:true,
    dishes:[
      dish('Pepperoni pizza wrap',259,'Snack',false),
      dish('Spicy chicken shawarma',229,'Snack',false),
      dish('Falafel shawarma',189,'Snack',true),
      dish('Chicken meatball wrap meal',409,'Lunch',false),
      dish('Falafel wrap meal',399,'Lunch',true),
      dish('Chicken extravaganza wrap',279,'Snack',false),
      dish('Butter chicken wrap',259,'Snack',false),
      dish('Veg cheese pizza wrap',219,'Snack',true),
      dish('Chicken meatball wrap',249,'Snack',false),
      dish('Paneer shawarma meal',379,'Lunch',true),
      dish('Pindi chana roll',125,'Snack',true),
      dish('Double egg and cheese roll',199,'Snack',false)
    ]
  },
  {
    id:'ir-wzk4k65dzj',checked, // Khichdi Affairs
    menuUrl:'https://www.swiggy.com/city/pune/khichdi-affairs-baner-balewadi-rest1343303',
    priceNote:'Swiggy delivery menu',
    delivery:true,
    dishes:[
      dish('Dal khichdi with curd',299,'Lunch',true),
      dish('Mixed vegetable dal khichdi',359,'Lunch',true),
      dish('Sabudana khichdi',199,'Breakfast',true),
      dish('Butter chicken khichdi',499,'Dinner',false),
      dish('Chicken kheema khichdi',399,'Lunch',false),
      dish('Chicken lababdar khichdi',499,'Dinner',false),
      dish('Bhuna chicken khichdi',499,'Dinner',false),
      dish('Chicken shawarma khichdi',499,'Dinner',false),
      dish('Paneer tikka khichdi',399,'Lunch',true),
      dish('Rajma masala khichdi',359,'Lunch',true),
      dish('Pindi chole khichdi',359,'Lunch',true),
      dish('Pindi chole',210,'Lunch',true),
      dish('Paneer tikka masala',299,'Lunch',true),
      dish('Masala lemonade (200 ml)',69,'Drink',true),
      dish('Jeera cola (250 ml)',69,'Drink',true)
    ]
  },
  {
    id:'ir-kwekrny765',checked, // Lunchbox
    menuUrl:'https://www.swiggy.com/city/pune/lunchbox-meals-and-thalis-baner-balewadi-rest62929',
    priceNote:'Swiggy delivery menu',
    delivery:true,
    dishes:[
      dish('Sabudana khichdi and paneer thali',389,'Lunch',true),
      dish('Butter chicken with paratha',239,'Lunch',false),
      dish('Mutton bhuna and paratha',439,'Lunch',false),
      dish('Celebration thali, non-veg',349,'Lunch',false),
      dish('Paratha, curd and butter',200,'Breakfast',true),
      dish('Dal makhani, rice and two gulab jamun',250,'Lunch',true),
      dish('Chole, dal makhani and rice thali',230,'Lunch',true),
      dish('Palak paneer rice box',260,'Lunch',true)
    ]
  },
  {
    id:'ir-gn1nbskedd',checked, // Oven Story Pizza
    menuUrl:'https://www.swiggy.com/city/pune/oven-story-pizza-baner-balewadi-rest20225',
    priceNote:'Swiggy delivery menu',
    delivery:true,
    dishes:[
      dish('Teriyaki mushroom and corn thin crust',549,'Lunch',true),
      dish('Dragonfire loaded veg thin crust, medium',619,'Lunch',true),
      dish('Loaded vegetable thin crust',549,'Dinner',true),
      dish('Teriyaki BBQ chicken thin crust',569,'Dinner',false),
      dish('Double cheese corn and veg, medium',489,'Lunch',true),
      dish('Double cheese Chicken Maximus, medium',689,'Dinner',false),
      dish('Spicy loaded veg pizza',349,'Lunch',true),
      dish('Maharaja paneer pizza',379,'Lunch',true),
      dish('Korean farmhouse pizza',299,'Dinner',true),
      dish('Extra cheese pizza',299,'Lunch',true),
      dish('Loaded vegetable pizza',279,'Lunch',true),
      dish('Dragonfire vegetable farmhouse',289,'Lunch',true),
      dish('Medium roast chicken pizza',499,'Dinner',false),
      dish('BBQ chicken pizza for two',519,'Dinner',false)
    ]
  },
  {
    id:'ir-ckpbvzdkan',checked, // Thinsane Pizza by Oven Story
    menuUrl:'https://www.zomato.com/pune/thinsane-pizza-by-oven-story-balewadi/order',
    priceNote:'Zomato delivery · thin crust',
    delivery:true,
    dishes:[
      dish('Corn and cheese pizza',399,'Lunch',true),
      dish('Corn and vegetable pizza',419,'Lunch',true),
      dish('Double cheese margherita',439,'Lunch',true),
      dish('BBQ chicken and kheema pizza',539,'Dinner',false),
      dish('BBQ chicken and jalapeño pizza',519,'Dinner',false),
      dish('Grilled BBQ chicken pizza',519,'Dinner',false),
      dish('Korean vegetable farmhouse',479,'Lunch',true),
      dish('Korean paneer pizza',569,'Lunch',true),
      dish('Loaded vegetable pizza',549,'Dinner',true),
      dish('Butter chicken pizza',619,'Dinner',false),
      dish('Chicken Maximus pizza',619,'Dinner',false),
      dish('Double chicken pizza',549,'Dinner',false),
      dish('Margherita wrap',169,'Snack',true),
      dish('Paneer tikka wrap',279,'Snack',true),
      dish('Chicken meatball wrap',259,'Snack',false),
      dish('Chicken tikka wrap',289,'Snack',false),
      dish('Cheese garlic bread and lemon soda',199,'Snack',true),
      dish('Masala lemonade (200 ml)',69,'Drink',true),
      dish('Chicken nuggets (3)',149,'Snack',false),
      dish('Medium potato wedges',129,'Snack',true),
      dish('Chocolate lava cake',109,'Dessert',true),
      dish('Truffle pastry',139,'Dessert',true)
    ]
  },
  {
    id:'local-truth-bowl',checked, // Truth Bowl
    menuUrl:'https://www.swiggy.com/city/pune/truth-bowl-balewadi-rest1053723',
    priceNote:'Swiggy delivery menu',
    delivery:true,
    dishes:[
      dish('Butter chicken rice and tikki bowl',379,'Lunch',false),
      dish('Chicken biryani with tikki',379,'Lunch',false),
      dish('Egg biryani with chicken tikki',379,'Lunch',false),
      dish('Chicken lababdar bowl',329,'Lunch',false),
      dish('Chicken tikka masala bowl',339,'Dinner',false),
      dish('Paneer tikka rice and dahi kebab',349,'Lunch',true),
      dish('Butter chicken bowl',269,'Lunch',false),
      dish('Lucknowi chicken biryani bowl',379,'Dinner',false),
      dish('Hyderabadi chicken biryani bowl',379,'Dinner',false),
      dish('Hyderabadi veg biryani bowl',379,'Lunch',true),
      dish('Veg biryani with dahi kebab',379,'Lunch',true),
      dish('Rajma chawal bowl',199,'Lunch',true),
      dish('Dal makhani bowl',209,'Lunch',true),
      dish('Sweetcorn masala bowl',209,'Lunch',true),
      dish('Vegetable bowl',229,'Lunch',true),
      dish('Tandoori chicken bowl',299,'Dinner',false),
      dish('Chicken kheema bowl',269,'Dinner',false),
      dish('Paneer tikka masala bowl',329,'Dinner',true),
      dish('Soya chaap rice bowl',329,'Lunch',true)
    ]
  },
  {
    id:'local-uttar-dakshin',checked, // Uttar Dakshin
    menuUrl:'https://www.zomato.com/pune/uttar-dakshin-balewadi'
  },
  {
    id:'ir-n2fsswavhz',checked, // PizzaToons
    menuUrl:'https://www.zomato.com/pune/pizzatoons-1-baner'
  },
  {
    id:'ir-dpyqey9dga',checked, // Shawarma And Grills
    menuUrl:'https://indiarestros.com/r/shawarma-and-grills-veerbhadra-nagar-baner-dpyqey9dga',
    priceNote:'Photographed menu · undated · Magicpin',
    dishes:[
      ...section('Paneer shawarma rolls','Snack',true,[
        ['Paneer shawarma roll',120],['Spicy paneer shawarma roll',130],
        ['Peri peri paneer shawarma roll',140],['Cheesy paneer shawarma roll',150],
        ['Mexican paneer shawarma roll',170],['Ultimate paneer shawarma roll',180]
      ]),
      ...section('Veg kathi rolls','Snack',true,[
        ['Paneer tikka kathi roll',130],['Paneer angara kathi roll',150],
        ['Paneer Afghani kathi roll',150],['Paneer butter masala kathi roll',160],
        ['Paneer cheese kathi roll',160],['Mix veg masala kathi roll',140],
        ['Veg kebab kathi roll',140]
      ]),
      ...section('Paneer Brota','Snack',true,[
        ['Classic paneer Brota',140],['Spicy paneer Brota',150],['Cheesy paneer Brota',180],
        ['Mexican paneer Brota',190]
      ]),
      ...section('Falafel & hummus','Snack',true,[
        ['Veg falafel shawarma roll',120],['Falafel garlic hummus shawarma roll',140],
        ['Garlic hummus with two pita breads',140]
      ]),
      ...section('Chicken shawarma rolls','Snack',false,[
        ['Classic chicken shawarma roll',120],['Spicy chicken shawarma roll',130],
        ['Garlic chicken shawarma roll',140],['Peri peri chicken shawarma roll',140],
        ['Chicken shawarma roll (only chicken)',150],['Cheesy chicken shawarma roll',150],
        ['Mexican chicken shawarma roll',170],['Cheesy peri peri chicken shawarma roll',170],
        ['Ultimate chicken shawarma roll',180],['Double filling chicken shawarma roll',190]
      ]),
      ...section('Shawarma plates','Main',false,[
        ['Classic chicken shawarma plate',270],['Peri peri chicken shawarma plate',290],
        ['Mexican chicken shawarma plate',310]
      ]),
      ...section('Egg & chicken kathi rolls','Snack',false,[
        ['Double egg kathi roll',100],['Chicken tikka kathi roll',130],
        ['Hot & spicy chicken tikka kathi roll',140],['Chicken bhuna kathi roll',150],
        ['Chicken angara kathi roll',150],['Butter chicken kathi roll',160]
      ]),
      ...section('Chicken Brota','Snack',false,[
        ['Classic chicken Brota',160],['Spicy chicken Brota',170],['Cheesy chicken Brota',180],
        ['Mexican chicken Brota',190]
      ])
    ]
  },
  {
    id:'ir-z0aqmzjbgm',checked, // Bubbles And Butterflies
    menuUrl:'https://magicpin.in/Pune/Baner/Restaurant/Bubbles-And-Butterflies/store/5b1961',
    priceNote:'Magicpin listing',
    dishes:[
      dish('Piña colada milk bubble tea',130,'Drink',true),
      dish('Blueberry milk bubble tea',130,'Drink',true),
      dish('Vanilla milk bubble tea',130,'Drink',true),
      dish('Mulberry milk bubble tea',130,'Drink',true),
      dish('Oreo milk bubble tea',130,'Drink',true)
    ]
  },
  {
    id:'ir-6kfrhavs9c',checked, // Anand Wadewale
    menuUrl:'https://indiarestros.com/r/anand-wadewale-balewadi-6kfrhavs9c',
    priceNote:'Photographed menu · undated · Magicpin',
    dishes:[
      ...section('Vada pav & bhaji','Snack',true,[
        ['Vada pav',30],['Samosa',30],['Bread patties',35],['Single batata vada',20],
        ['Kanda bhaji',65],['Gol bhaji',50],['Batata bhaji',50],['Moong bhaji',65],['Mix bhaji',65],
        ['Cheese vada pav',65],['Schezwan vada pav',65],['Single pav',8],
        ['Special masala vada pav',50]
      ]),
      ...section('Misal & breakfast','Breakfast',true,[
        ['Misal pav',85],['Special Puneri misal',120],['Special dahi misal',110],
        ['Sabudana khichdi or vada',65],['Puri bhaji',75]
      ]),
      ...section('Pav bhaji','Main',true,[
        ['Amul pav bhaji',85],['Special cheese pav bhaji',110]
      ]),
      ...section('Chaat','Snack',true,[
        ['Suki bhel',50],['Oli bhel',65],['Matki bhel',65],['Dahi vada',65]
      ]),
      ...section('Meals','Main',true,[
        ['Chapati bhaji',65],['Punjabi thali',120],['Chole bhature',100],['Dal khichdi',90],
        ['Veg pulao',75],['Cheese veg pulao',100]
      ]),
      ...section('Pohe & upma','Breakfast',true,[
        ['Sambar pohe',35],['Upma',35],['Pohe and upma mix',40]
      ]),
      ...section('Idli & vada','Breakfast',true,[
        ['Idli sambar chutney',55],['Podi idli',55],['Udid vada sambar',65],
        ['Batata vada sambar',65],['Vada usal',65],['Mix vada sambar',75]
      ]),
      ...section('Dosa & uttapa','Breakfast',true,[
        ['Sadha butter dosa',75],['Masala dosa',85],['Cheese masala dosa',110],['Cut dosa',100],
        ['Cheese cut dosa',120],['Schezwan dosa',100],['Special Schezwan dosa',120],
        ['Onion or tomato uttapa',90],['Cheese onion or tomato uttapa',110]
      ]),
      ...section('Cold drinks','Drink',true,[
        ['Special mango lassi',50],['Sol kadhi',40],['Masala tak',25],['Kokam or limbu sharbat',25],
        ['Flavoured milk',50]
      ]),
      ...section('Tea & coffee','Drink',true,[
        ['Tea',15],['Special tea',30],['Coffee',30]
      ]),
      ...section('Bakery','Snack',true,[
        ['Bun maska',35]
      ])
    ]
  },
  {
    id:'ir-ttr7ehspb8',checked, // Kwality Wall's Ice Cream
    menuUrl:'https://indiarestros.com/r/kwality-wall-s-frozen-dessert-and-ice-cream-shop-baner-ttr7ehspb8',
    priceNote:'Photographed menu · undated · Magicpin',
    dishes:[
      ...section('Magnum · 80 ml','Dessert',undefined,[
        ['Magnum almond (80 ml)',90],['Magnum brownie (80 ml)',90],['Magnum hazelnut (80 ml)',90],
        ['Magnum chocolate truffle (80 ml)',80]
      ]),
      ...section('Classic family packs · 700 ml','Dessert',undefined,[
        ['Shameless vanilla family pack (700 ml)',109],['Strawberry family pack (700 ml)',109],
        ['Tutti frutti family pack (700 ml)',135],['Chocolate family pack (700 ml)',135],
        ['Kesar pista family pack (700 ml)',165],['Blackcurrant & raisins family pack (700 ml)',165],
        ['Choco almond family pack (700 ml)',165],['Kaju draksh family pack (700 ml)',165]
      ]),
      ...section('Cups · 100 ml','Dessert',undefined,[
        ['Oreo & cream cup (100 ml)',50],['Tender coconut cup (100 ml)',50]
      ]),
      ...section('Tubs','Dessert',undefined,[
        ['Tender coconut tub (500 ml)',199],['Choco brownie fudge tub (700 ml)',249]
      ]),
      ...section('Cornetto','Dessert',undefined,[
        ['Cornetto choco brownie (110 ml)',60]
      ]),
      ...section('Premium tubs · 700 ml','Dessert',undefined,[
        ['Oreo & cream tub (700 ml)',259],['Crunchilicious butterscotch tub (700 ml)',159],
        ['So Alphonso mango tub (700 ml)',159],
        ['Darkly Divine Chocolate Sensation tub (700 ml)',229],
        ['Shameless vanilla tub (700 ml)',135],['Twice As Nice Fruit & Nut tub (700 ml)',229],
        ['Sun Kissed Crème Caramel tub (700 ml)',229]
      ])
    ]
  },
  {
    id:'ir-q1qn1yrbgn',checked, // Burgertron
    menuUrl:'https://magicpin.in/Pune/Veerbhadra-Nagar/Restaurant/Burgertron/store/84c68',
    hoursNote:'This food truck can change locations. Confirm where it is today before heading out.',
    priceNote:'Magicpin · My World',
    dishes:[
      dish('Vegetable loaded fries',146,'Snack',true),
      dish('Mexican burger',183,'Snack'),
      dish('Manchurian burger',183,'Snack'),
      dish('Aloo tikki burger',183,'Snack'),
      dish('Classic chicken burger',183,'Snack',false)
    ]
  },
  {
    id:'ir-1wv4w0ns46',checked, // Ting Tongue Juice
    menuUrl:'https://www.swiggy.com/city/pune/ting-tongue-ganraj-chowk-baner-rest276872',
    priceNote:'Swiggy delivery menu',
    delivery:true,
    dishes:[
      dish('Apple milkshake',100,'Drink',true),
      dish('Jambhul milkshake',140,'Drink',true),
      dish('Anjir milkshake',130,'Drink',true),
      dish('Papaya milkshake',90,'Drink',true),
      dish('Strawberry milkshake',140,'Drink',true),
      dish('Oreo milkshake',100,'Drink',true),
      dish('Watermelon bowl',90,'Snack',true),
      dish('Pineapple bowl',90,'Snack',true),
      dish('Fresh lime water',50,'Drink',true),
      dish('Kokam sharbat',50,'Drink',true)
    ]
  },
  {
    id:'local-rubabdaar',checked, // Rubabdaar
    menuUrl:'https://lbb.in/pune/rubabdaar-open-monday-sunday-time-12-0215b9/',
    menuItems:['Abe Hayat soup','Crispy water chestnuts','Fish with Chinese parsley']
  },
  {
    id:'ir-tzjh22d15v',checked, // Haka
    menuUrl:'https://www.swiggy.com/city/pune/haka-link-road-balewadi-rest298675',
    priceNote:'Swiggy delivery menu',
    delivery:true,
    dishes:[
      dish('Chilli paneer',245.01,'Snack',true),
      dish('Salt and pepper vegetables',245.01,'Snack',true),
      dish('Butter garlic chicken rice',245.01,'Lunch',false),
      dish('Veg hakka noodles',215.01,'Lunch',true),
      dish('Chicken hakka noodles',245.01,'Lunch',false),
      dish('Chicken fried rice',245.01,'Dinner',false),
      dish('Butter garlic prawn noodles',265.01,'Dinner',false),
      dish('Chilli garlic prawn noodles',265.01,'Dinner',false),
      dish('Prawn fried rice',265.01,'Dinner',false),
      dish('Sichuan vegetable fried rice',215.01,'Lunch',true),
      dish('Soy chilli chicken rice',245.01,'Dinner',false),
      dish('Soy chilli prawn rice',265.01,'Dinner',false),
      dish('Soy chilli vegetable rice',215.01,'Lunch',true),
      dish('Honey noodles',205,'Dessert')
    ]
  },
  {
    id:'ir-7eamgc08v6',checked, // Keki Tales
    menuUrl:'https://kekitales.localo.site/reviews',
    menuItems:['Hazelnut cheesecake','Belgian chocolate cheesecake','Classic cheesecake','Carrot and date cake']
  },
  {
    id:'ir-tcscbd6ywq',checked, // La Kheer Deli
    menuUrl:'https://magicpin.in/Pune/Balewadi/Restaurant/Lkd-La-Kheer-Deli/store/3787b0',
    priceNote:'Magicpin listing · coupe',
    dishes:[
      dish('Nutella and Oreo kheer',99,'Dessert',true),
      dish('Mocha kheer',99,'Dessert',true),
      dish('Gulkand kheer',99,'Dessert',true),
      dish('Dry fruit kheer',99,'Dessert',true),
      dish('Brownie kheer',99,'Dessert',true)
    ]
  },
  {
    id:'local-aromica-cummins',checked, // Caffee Aromica · Cummins
    menuUrl:'https://www.swiggy.com/city/pune/caffee-aromica-baner-rest1241039',
    priceNote:'Swiggy delivery menu',
    delivery:true,
    dishes:[
      dish('Latte',139,'Drink'),
      dish('Cappuccino',139,'Drink'),
      dish('Double espresso',111,'Drink'),
      dish('Nutella frappé',307,'Drink'),
      dish('Double chocolate frappé',209,'Drink'),
      dish('Belgian chocolate shake',195,'Drink'),
      dish('Americano',111,'Drink'),
      dish('Mocha',167,'Drink'),
      dish('Espresso',97,'Drink')
    ]
  }
];
