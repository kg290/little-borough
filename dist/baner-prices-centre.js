// IndiaRestros dates refer to directory updates. The menu cards lack dates.
const checked='2026-12-26';
const card='https://indiarestros.com/r/';
const outlet='https://www.google.com/maps?cid=';
const order='https://www.swiggy.com/city/pune/';
const photo='Photographed menu · undated';
const dish=(name,price,meal,veg)=>({name,price,meal,...(veg===undefined?{}:{veg})});

export const updates=[
  {
    // Roll Point, Survey 110/11/23. The two veg noodle roll rates conflict.
    id:'ir-kxxba582ag',checked,menuUrl:card+'roll-point-baner-kxxba582ag',
    phone:'+919021236071',priceNote:photo,
    dishes:[
      dish('Egg roll',60,'Snack',false),
      dish('Double egg roll',70,'Snack',false),
      dish('Vegetable masala roll',70,'Snack',true),
      dish('Vegetable tikka roll',70,'Snack',true),
      dish('Egg noodle roll',80,'Snack',false),
      dish('Paneer tikka roll',90,'Snack',true),
      dish('Double egg and cheese roll',90,'Snack',false),
      dish('Paneer tikka cheese roll',120,'Snack',true),
      dish('Chicken roll',120,'Snack',false),
      dish('Chicken tikka roll',120,'Snack',false),
      dish('Peri peri chicken roll',120,'Snack',false),
      dish('Chicken and egg roll',130,'Snack',false),
      dish('Chicken tikka and egg roll',130,'Snack',false),
      dish('Chicken cheese roll',140,'Snack',false),
      dish('Chicken tikka cheese roll',150,'Snack',false)
    ]
  },
  {
    // Anna Dosa, Bungalow 3, Survey 110/11.
    id:'ir-t317mqynk9',checked,menuUrl:card+'anna-dosa-baner-t317mqynk9',priceNote:photo,
    dishes:[
      dish('Sada dosa',80,'Breakfast',true),
      dish('Plain uttapam',80,'Breakfast',true),
      dish('Loni sponge dosa',80,'Breakfast',true),
      dish('Masala dosa',100,'Breakfast',true),
      dish('Ghee pudi sada dosa',100,'Breakfast',true),
      dish('Onion uttapam',100,'Breakfast',true),
      dish('Tomato onion uttapam',120,'Breakfast',true),
      dish('Masala uttapam',120,'Breakfast',true),
      dish('Set dosa',120,'Breakfast',true),
      dish('Mysore masala dosa',130,'Breakfast',true),
      dish('Ghee pudi masala dosa',140,'Breakfast',true),
      dish('Cut dosa',140,'Breakfast',true),
      dish('Anna special dosa',150,'Breakfast')
    ]
  },
  {
    // Hotel Annapurna, near Mitra Nagar Colony. Keep half portions distinct.
    id:'ir-wn2t9p6jwb',checked,menuUrl:card+'hotel-annapurna-baner-wn2t9p6jwb',
    phone:'+917887353216',priceNote:photo,
    dishes:[
      dish('Jeera rice (half)',45,'Lunch',true),
      dish('Jeera rice (full)',80,'Lunch',true),
      dish('Chicken dum biryani (half)',80,'Lunch',false),
      dish('Dal tadka',90,'Lunch',true),
      dish('Shev bhaji',90,'Lunch',true),
      dish('Baingan Varhadi',90,'Lunch',true),
      dish('Soybean Varhadi',90,'Lunch',true),
      dish('Egg curry',100,'Lunch',false),
      dish('Paneer Varhadi',110,'Lunch',true),
      dish('Mushroom masala',120,'Lunch',true),
      dish('Dal khichdi',130,'Lunch',true),
      dish('Paneer masala',130,'Lunch',true),
      dish('Kaju curry',130,'Lunch',true),
      dish('Chicken dum biryani (full)',130,'Lunch',false),
      dish('Chicken 65',130,'Snack',false),
      dish('Chicken fry',170,'Lunch',false),
      dish('Chicken Varhadi',170,'Lunch',false),
      dish('Mutton fry',210,'Lunch',false),
      dish('Mutton Varhadi',210,'Lunch',false),
      dish('Chicken handi (half)',365,'Lunch',false),
      dish('Mutton handi (half)',410,'Lunch',false),
      dish('Chicken handi (full)',650,'Lunch',false),
      dish('Mutton handi (full)',770,'Lunch',false)
    ]
  },
  {
    // Chinese Station and Biryani, Shop 1 opposite Modi Square.
    id:'ir-0q1gjzgxyv',checked,menuUrl:card+'chinese-station-and-biryani-balewadi-0q1gjzgxyv',
    phone:'+917719933799',priceNote:photo,
    dishes:[
      dish('Vegetable Manchow soup',80,'Snack',true),
      dish('Tomato soup',80,'Snack',true),
      dish('Vegetable hot and sour soup',80,'Snack',true),
      dish('Vegetable fried rice (half)',90,'Lunch',true),
      dish('Vegetable Hakka noodles (half)',90,'Lunch',true),
      dish('Aloo cheese roll',100,'Snack',true),
      dish('Sweet corn soup',100,'Snack',true),
      dish('Egg fried rice (half)',100,'Lunch',false),
      dish('Chicken fried rice (half)',100,'Lunch',false),
      dish('Chicken Hakka noodles (half)',100,'Lunch',false),
      dish('Paneer cheese roll',120,'Snack',true),
      dish('Chicken tikka roll',120,'Snack',false),
      dish('Vegetable Manchurian (dry)',120,'Snack',true),
      dish('Vegetable Manchurian (gravy)',130,'Dinner',true),
      dish('Vegetable fried rice (full)',140,'Dinner',true),
      dish('Vegetable Hakka noodles (full)',140,'Dinner',true),
      dish('Mushroom chilli (dry)',140,'Snack',true),
      dish('Paneer fried rice (full)',150,'Dinner',true),
      dish('Vegetable Schezwan noodles (full)',150,'Dinner',true),
      dish('Chicken fried rice (full)',150,'Dinner',false),
      dish('Chicken Hakka noodles (full)',150,'Dinner',false),
      dish('Egg fried rice (full)',150,'Dinner',false),
      dish('Paneer chilli (dry)',160,'Snack',true),
      dish('Chicken Schezwan fried rice (full)',160,'Dinner',false),
      dish('Chicken Manchurian (dry)',170,'Snack',false),
      dish('Chicken Manchurian (gravy)',180,'Dinner',false)
    ]
  },
  {
    // Vanakkam, Shed 1, Survey 87/36/1.
    id:'ir-n95z773kwh',checked,menuUrl:card+'vanakkam-baner-n95z773kwh',
    phone:'+918421899468',priceNote:photo,
    dishes:[
      dish('Idli (2)',59,'Breakfast',true),
      dish('Vada (2)',79,'Breakfast',true),
      dish('Tawa idli (2)',79,'Breakfast',true),
      dish('Idli (2) with vada (1)',89,'Breakfast',true),
      dish('Butter idli (2)',89,'Breakfast',true),
      dish('Cheese idli (2)',89,'Breakfast',true),
      dish('Bonda (4)',99,'Snack',true),
      dish('Plain dosa',119,'Breakfast',true),
      dish('Masala dosa',149,'Breakfast',true),
      dish('Onion dosa',149,'Breakfast',true),
      dish('Onion butter dosa',159,'Breakfast',true),
      dish('Butter masala dosa',169,'Breakfast',true),
      dish('Corn dosa',169,'Breakfast',true),
      dish('Onion butter paneer dosa',189,'Breakfast',true),
      dish('Paneer butter masala dosa',199,'Breakfast',true),
      dish('Schezwan dosa',199,'Breakfast',true),
      dish('Kaju dosa',229,'Breakfast',true),
      dish('Cheese corn dosa',229,'Breakfast',true),
      dish('Pizza dosa',289,'Breakfast',true)
    ]
  },
  {
    // AM Juice Centre, Bindra 1. The counter board also shows the business phone.
    id:'ir-ze8pcabzg5',checked,menuUrl:outlet+'2426343631228535576',
    phone:'+916295432791',priceNote:'Counter board · September 2026 photo',
    dishes:[
      dish('Watermelon juice',40,'Drink',true),
      dish('Muskmelon juice',40,'Drink',true),
      dish('Papaya juice',40,'Drink',true),
      dish('Mosambi juice',50,'Drink',true),
      dish('Orange juice',50,'Drink',true),
      dish('Grape juice',50,'Drink',true),
      dish('Ganga Jamuna juice',50,'Drink',true),
      dish('Mosambi and pineapple juice',50,'Drink',true),
      dish('Fruit plate',50,'Snack',true),
      dish('Pineapple juice',60,'Drink',true),
      dish('Dragon fruit juice',60,'Drink',true),
      dish('Kiwi juice',60,'Drink',true),
      dish('Pomegranate juice',60,'Drink',true),
      dish('ABC juice',60,'Drink',true),
      dish('Mango shake',40,'Drink',true),
      dish('Chikoo shake',40,'Drink',true),
      dish('Rose shake',40,'Drink',true),
      dish('Banana shake',40,'Drink',true),
      dish('Chocolate shake',40,'Drink',true),
      dish('Apple shake',50,'Drink',true),
      dish('Badam shake',50,'Drink',true),
      dish('Pista shake',50,'Drink',true),
      dish('Gulkand shake',50,'Drink',true),
      dish('Sitafal shake',50,'Drink',true),
      dish('Strawberry shake',50,'Drink',true),
      dish('Mango mastani',80,'Dessert'),
      dish('Strawberry mastani',80,'Dessert'),
      dish('Cold coffee',40,'Drink',true),
      dish('Lemon iced tea',50,'Drink',true),
      dish('Apple and kiwi iced tea',50,'Drink',true)
    ]
  },
  {
    // Sam's Kitchen, Shop 9 at Food Manzil. FSSAI 21524036003164.
    id:'ir-h61zxzwrgh',checked,menuUrl:order+'sams-kitchen-baner-rest1054679',
    delivery:true,priceNote:'Delivery menu',
    dishes:[
      dish('Bread and butter sandwich',80,'Snack',true),
      dish('Bread, butter and jam sandwich',90,'Snack',true),
      dish('Bread, butter and chutney sandwich',90,'Snack',true),
      dish('Spring rolls (4)',140,'Snack',true),
      dish('Pav bhaji (2 pav)',140,'Lunch',true),
      dish('Paneer tikka shawarma roll',190,'Snack',true),
      dish('Paneer chilli shawarma roll',190,'Snack',true),
      dish('Chicken tandoori mayo sandwich',190,'Snack',false),
      dish('Peri peri chicken mayo sandwich',200,'Snack',false),
      dish('Chicken kheema shawarma roll',200,'Snack',false),
      dish('Chicken tandoori mayo shawarma roll',200,'Snack',false),
      dish('Peri peri chicken mayo shawarma roll',200,'Snack',false),
      dish('Chicken cheese jalapeño shawarma roll',200,'Snack',false),
      dish('Chicken garlic ranch shawarma roll',200,'Snack',false),
      dish('Chicken garlic ranch cheese wrap',220,'Snack',false)
    ]
  },
  {
    // Gharkul, DSK Meera. FSSAI 21524036003258. Indexed menu, September 2026.
    id:'ir-hmhnzjpb0s',checked,menuUrl:order+'gharkul-cloud-kitchen-baner-rest1031560',
    delivery:true,phone:'+918999625783',priceNote:'Earlier Swiggy menu · confirm availability',
    dishes:[dish('Veg mini thali',80,'Lunch',true)]
  },
  {
    // The South Kitchen at Food Manzil. The two photos date to November 2023.
    id:'ir-f9446zg0rc',checked,
    menuUrl:'https://www.google.com/maps/place/THE+SOUTH+KITCHEN/@18.5677296,73.7700452,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2bf6a79a86251:0xce8986effd45d1dd!8m2!3d18.5677296!4d73.7700452!16s%2Fg%2F11l6dl3src',
    menuItems:['Idli','Medu vada','Rasam idli','Podi mini idli','Sabudana khichdi','Sabudana vada',
      'Poha','Upma','Sheera','Sada dosa','Masala dosa','Mysore masala dosa','Rava dosa',
      'Davangere benne dosa','Onion uttapam','Tomato uttapam','Puri bhaji','Chole rice',
      'Curd rice','Rasam rice','South Indian thali','Filter coffee']
  },
  {
    id:'ir-batc0rp0vs',checked,phone:'+919561960400',url:'https://www.facebook.com/BakesbyRJ/',
    menuItems:['Custom cakes','Cupcakes']
  },
  {
    id:'ir-z2b4aax1wj',checked,phone:'+919028952131',url:outlet+'9990861362849126215',
    menuItems:['Home-style tiffin']
  },
  {
    id:'ir-ebvae2wkme',checked,phone:'+919274130714',url:outlet+'12501943773122355119',
    menuItems:['Oreo shake','Mixed fruit plate']
  },
  {
    id:'ir-nn1c67t52b',checked,phone:'+919975170560',url:outlet+'14645020478125431384'
  }
];
