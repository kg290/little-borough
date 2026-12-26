// Prices on the photographed branch cards are in rupees. The check date
// records when we read each card. None of these cards shows a publication date.
const checked='2026-12-26';
const magicpin='Photographed menu · undated · Magicpin';
const zomato='Photographed menu · undated · Zomato';
const items=(section,meal,rows)=>rows.map(([name,price,veg])=>({
  name,price,meal,section,...(veg===undefined?{}:{veg})
}));

// Tanjore's curry card prints prices by ingredient. Only some curries
// support fish, omelette or the vegetarian choices.
const meat=[['chicken',550,false],['boneless mutton',890,false],['mutton',720,false]];
const meatAndPrawn=[...meat,['prawn',690,false]];
const paneerAndMushroom=[['paneer',550,true],['mushroom',440,true]];
const standard=[['vegetables',390,true],...paneerAndMushroom,...meatAndPrawn];
const fish=[['pomfret',720,false],['surmai',695,false]];
const extended=[...standard,['omelette',390,false],...fish];
const curry=(name,choices)=>items('Main courses','Main',
  choices.map(([base,price,veg])=>[name+' with '+base,price,veg]));

export const updates=[
  { // Momos World, 45 Veerbhadra Nagar Road. Both services show these two cards.
    id:'ir-ve7j28jz63',checked,priceNote:'Photographed menu · undated · Swiggy and Magicpin',
    menuUrl:'https://www.swiggy.com/restaurants/pune/baner/momos-world-1245845/dineout/menu',
    dishes:[
      ...['Veg','Paneer','Chicken'].flatMap((type,i)=>{
        const rates=[[70,80,90,100,100,110,115,120],[80,90,100,110,110,120,125,130],
          [80,90,100,110,110,120,125,130]][i];
        const kinds=['steamed','fried','peri peri steamed','peri peri fried','cheesy steamed',
          'cheesy fried','peri peri cheesy steamed','peri peri cheesy fried'];
        return items(type+' momos','Snack',kinds.map((name,k)=>[type+' '+name+' momos',rates[k],i!==2]));
      }),
      ...items('Special momos','Snack',[
        ['Veg wheat momos',100,true],['Paneer wheat momos',110,true],['Chicken wheat momos',120,false],
        ['Chilli veg momos',140,true],['Chilli paneer momos',150,true],['Chilli chicken momos',160,false],
        ['Veg Kurkure momos',100,true],['Paneer Kurkure momos',110,true],['Chicken Kurkure momos',120,false]
      ]),
      ...items('Maggi','Snack',[
        ['Plain masala Maggi',60],['Cheese masala Maggi',80],['Veg Maggi',70,true],['Veg cheese masala Maggi',90,true],
        ['Peri peri Maggi',70],['Peri peri cheese Maggi',90],['Veg peri peri Maggi',100,true],
        ['Veg peri peri cheese Maggi',120,true],['Special cheese burst Maggi',150]
      ]),
      ...items('Fries','Snack',[
        ['Salted fries',60],['Cheesy salted fries',80],['Peri peri fries',70],['Cheesy peri peri fries',90]
      ]),
      ...['Slice waffle','Lolly waffle'].flatMap(style=>items(style,'Dessert',[
        ['Double chocolate',60],['Triple chocolate',80],['Milky Mania',80],['Oreo Thunder',90],
        ['KitKat Crunch',100],['Nutella Magic',110],['Oreo Nutella',130],['KitKat Nutella',130]
      ].map(([name,price])=>[name+' · '+style,price])))
    ]
  },
  { // El Cafe Amigos, Tulip Tower. The second page omits steamed paneer momos.
    id:'ir-sgnkhcvp1s',checked,priceNote:'Photographed menu · undated · Swiggy Dineout',
    menuUrl:'https://www.swiggy.com/restaurants/pune/baner/el-cafe-amigos-854319/dineout/menu',
    dishes:[
      ...items('Maggi','Snack',[['Plain Maggi',40],['Masala Maggi',50],['Cheese Maggi',60],['Chicken Maggi',90,false]]),
      ...items('Pasta','Main',[
        ['Aglio e olio pasta',139],['Alfredo pasta',149],['Cheese sauce pasta',169],
        ['Arrabiata pasta',139],['Pink sauce pasta',189],['Al forno baked pasta',219]
      ]),
      ...items('Garlic bread & fries','Snack',[
        ['Plain garlic bread',49],['Cheese garlic bread',69],['Bruschetta',99],['French fries',79],
        ['Peri peri fries',89],['Masala fries',89]
      ]),
      ...items('Extras','',[['Extra cheese',20]]),
      ...items('Burgers','Main',[
        ['Veg patty burger',69,true],['Paneer patty burger',119,true],['Grilled chicken burger',129,false],
        ['Mexican grilled chicken burger',149,false],['BBQ grilled chicken burger',149,false],
        ['Peri peri grilled chicken burger',139,false]
      ]),
      ...items('Drinks','Drink',[
        ['Lemon ice tea',69],['Cold coffee',89],['Cold chocolate',89],['Hot chocolate',29],
        ['Nutella shake',89],['Oreo shake',89],['Peanut shake',89]
      ]),
      ...items('Sandwiches','Snack',[
        ['Vegetable sandwich',49,true],['Peanut butter sandwich',79],['Chilly cheese corn sandwich',79],
        ['Nutella sandwich',89],['Egg and cheese sandwich',69,false],['Thyme grilled sandwich',119],['Amigos club sandwich',129]
      ]),
      ...['Veg','Chicken','Paneer'].flatMap((type,i)=>items(type+' momos','Snack',
        ['steamed','fried','tandoori','cheese','peri peri','Malaysian','Kurkure'].slice(i===2?1:0).map(style=>{
          const price=style==='steamed'?69:style==='Malaysian'?109:89;
          return [type+' '+style+' momos',price+(i===0||i===2&&style==='Kurkure'?0:10),i!==1];
        }))),
      ...items('Combos','Main',[
        ['Veg sandwich + fries + Coke',149,true],['Veg sandwich + fries + ice tea',199,true],
        ['Non-veg sandwich + fries + Coke',219,false],['Non-veg sandwich + fries + ice tea',249,false],
        ['Egg and cheese sandwich + fries + Coke',149,false],['Egg and cheese sandwich + fries + ice tea',209,false]
      ])
    ]
  },
  { // Engineer Wadewale, Ganraj Chowk
    id:'ir-99fffk9901',checked,priceNote:magicpin,
    menuItems:['BBQ vada pav','Cheese vada pav'],
    extrasUrl:'https://www.whatshot.in/amp/pune/head-to-engineer-wadewale-to-try-out-bbq-cheese-wada-pav-c-37076',
    menuUrl:'https://indiarestros.com/r/engineer-wadewale-baner-99fffk9901',
    dishes:[
      ...items('Vada pav','Snack',[
        ['Jumbo vada pav',25,true],['Mayonnaise vada pav',35],
        ['VIP vada pav',35],['Engineer special vada pav',45]
      ]),
      ...items('Breakfast','Breakfast',[
        ['Poha',30,true],['Tarri poha',35,true],['Upma',30,true],
        ['Idli sambar',70,true],['Medu vada sambar',80,true]
      ]),
      ...items('Misal','Breakfast',[
        ['Special misal',70,true],['Dahi misal',80,true],['Cheese misal',100,true],
        ['Butter misal',100,true],['Engineer special misal',120,true]
      ]),
      ...items('Snacks','Snack',[
        ['Batata bhajji',40,true],['Palak bhajji',35,true],['Sabudana vada',50,true],
        ['Bread pattice',35,true],['Samosa',25,true]
      ]),
      ...items('Meals','Main',[
        ['Puri bhaji',80,true],['Chole bhature',120,true],['Pulao',80]
      ]),
      ...items('Sandwiches','Snack',[
        ['Veg sandwich',60,true],['Veg grilled sandwich',70,true],
        ['Veg cheese grilled sandwich',90,true],['Chutney grilled sandwich',70,true],
        ['Cheese grilled sandwich',80,true],['Chocolate grilled sandwich',90],
        ['Chocolate cheese grilled sandwich',100]
      ])
    ]
  },
  { // Matoshree Bhel, Yuthika Society
    id:'ir-edbetqt1rs',checked,priceNote:magicpin,
    menuUrl:'https://indiarestros.com/r/matoshree-bhel-baner-edbetqt1rs',
    dishes:[
      ...items('Misal','Breakfast',[
        ['Matoshree misal',50,true],['Matoshree special dahi misal',70,true],
        ['Special cheese misal',80,true]
      ]),
      ...items('Bhel','Snack',[
        ['Oli bhel',50,true],['Sukhi bhel',50,true],['Farsan bhel',60,true],
        ['Matoshree special dahi bhel',60,true],['Matki bhel (oli)',60,true],
        ['Matki bhel (sukhi)',50,true],['Jain bhel',60,true]
      ]),
      ...items('Matoshree special bhel','Snack',[
        ['Cool bhel',60,true],['Bombay bhel',60,true],['Samosa bhel',75,true],['Cheese bhel',70,true]
      ]),
      ...items('Chaat','Snack',[
        ['Pani puri',25,true],['Masala puri',40,true],['Shev batata puri',50,true],
        ['Dahi puri',60,true],['Ragda puri',50,true],['Special dahi ragda puri',60,true],
        ['Pani puri family pack',170,true],['Special samosa chaat',60,true],
        ['Special kachori chaat',60,true],['Special ragda pattice',60,true],['Basket chaat',80,true]
      ]),
      ...items('Sandwiches','Snack',[
        ['Veg club sandwich',60,true],['Veg club cheese sandwich',70,true],
        ['Veg club cheese grilled sandwich',80,true],['Bombay cheese grilled sandwich',100,true],
        ['Chocolate sandwich',60],['Chocolate grilled sandwich',70]
      ]),
      ...items('Drinks','Drink',[
        ['Thick cold coffee',40,true],['Thick cold coffee with crush',50],
        ['Buttermilk (taak)',20,true]
      ]),
      ...items('Milkshakes','Drink',[
        ['Oreo milkshake',60],['Rose milkshake',60,true],['Mango milkshake',60,true],
        ['Chocolate milkshake',60],['Strawberry milkshake',60,true]
      ]),
      ...items('Extras','Snack',[
        ['Pav jodi',10,true],['Extra cheese',20,true],['Extra dahi',10,true]
      ])
    ]
  },
  { // Roll Bites, Ganraj Chowk
    id:'ir-z7ytw1gc49',checked,priceNote:magicpin,
    menuUrl:'https://indiarestros.com/r/roll-bites-veerbhadra-nagar-baner-z7ytw1gc49',
    // The two chicken price columns have no legible portion labels.
    menuItems:['Chicken masala roll','Chicken tikka roll','Chicken Schezwan roll','Chicken hariyali roll',
      'Tangy chicken roll','Jumbo chicken roll','Jumbo chicken omelette roll','Jumbo chicken Kolhapuri roll'],
    dishes:[
      ...items('Rolls','Snack',[
        ['Aloo masala roll',60,true],['Garden mix veg roll',60,true],['Veg Kolhapuri roll',70,true],
        ['Egg omelette roll',60,false],['Double egg omelette roll',70,false],
        ['Paneer masala roll',115,true],['Paneer tikka roll',125,true],['Paneer Schezwan roll',125,true],
        ['Aloo masala cheese roll',100,true],['Garden veg cheese roll',115,true],
        ['Veg paneer roll',115,true],['Corn cheese roll',115,true],['Paneer mayonnaise roll',125],
        ['Veg jalfrezi roll',100,true],['Paneer chilli roll',125,true],['Paneer jalfrezi roll',125,true],
        ['Paneer cheese chilli roll',150,true],['Kolhapuri paneer cheese roll',160,true]
      ]),
      ...items('Fries','Snack',[
        ['French fries',60,true],['Peri peri fries',85,true],['Cheese chilli fries',95,true]
      ]),
      ...items('Drinks','Drink',[
        ['Thick cold coffee',60,true],['Coffee with crush',75],['Chocolate coffee',85],
        ['Lemon iced tea',60,true],['Peach iced tea',60,true],['Kala khatta',60,true],
        ['Green apple',80],['Mojito',80]
      ])
    ]
  },
  { // Tea Smoky Bar Cafe, Balewadi High Street
    id:'ir-75egftbt7a',checked,priceNote:zomato,
    menuUrl:'https://indiarestros.com/r/tea-smoky-bar-cafe-balewadi-high-street-balewadi-75egftbt7a',
    dishes:[
      ...items('Buns and bread','Snack',[
        ['Grilled bun maska',60,true],['Cheese bun maska',75,true],['Garlic bun maska',75,true],
        ['Garlic bread',75,true],['Cheese garlic bread',90,true]
      ]),
      ...items('Fries','Snack',[
        ['French fries',105,true],['Peri peri fries',120,true],['Masala fries',120,true],
        ['Cheese fries',165,true],['Loaded fries',150]
      ]),
      ...items('Snacks','Snack',[
        ['Veg fried momos',135,true],['Veg steamed momos',135,true],['Spring roll',135]
      ]),
      ...items('Pasta','Main',[
        ['Paprika sauce pasta',135],['White sauce pasta',135]
      ]),
      ...items('Brownies','Dessert',[
        ['Hot and cool sizzling brownie',165],['Dry fruit brownie',195]
      ]),
      ...items('Sandwiches','Snack',[
        ['Veg sandwich',70,true],['Chocolate sandwich',90],['Cheese chutney sandwich',90,true],
        ['Veg mayo sandwich',105,true],['Corn mayo sandwich',105],['Grilled veg sandwich',105,true],
        ['Grilled cheese sandwich',120,true],['Chilli chatpata sandwich',105],
        ['Tandoori sandwich',120],['Paneer taka tak sandwich',120,true],['Grilled club sandwich',150]
      ]),
      ...items('Maggi','Snack',[
        ['Plain Maggi',60],['Veg masala Maggi',105,true],['Veg masala cheese Maggi',120,true],
        ['Cheese and butter Maggi',105],['Corn Maggi',120],['Vegetable Maggi',105,true],['Cheese Maggi',120]
      ]),
      ...items('Burgers','Snack',[
        ['Veg burger',105,true],['Cheese burger',120],['Tandoori veg burger',105,true],
        ['Tandoori cheese burger',120],['Mexican burger',120],['Paneer cheese burger',135,true],
        ['Maharaja burger',165]
      ]),
      ...items('Pizza','Main',[
        ['Veg cheese pizza',150,true],['TSB special kulad pizza',150],['Only cheese pizza',150,true],
        ['Chilli cheese pizza',180,true],['Paneer pizza',180,true],['American corn with cheese pizza',180,true],
        ['Black olive with cheese pizza',180,true],['TSB special pizza',195]
      ]),
      ...items('Tea','Drink',[
        ['Ginger tea',20,true],['Rose tea',25,true],['Chocolate tea',25],['Butterscotch tea',30],
        ['Kadak plain tea',30,true],['Kesar tea',30,true],['Elaichi tea',30,true],['Mango tea',30,true],
        ['Masala tea',30,true],['Paan tea',30],['Orange tea',30,true],['Vanilla tea',30],
        ['Strawberry tea',30,true],['Mawa tea',30,true],['Peppermint tea',30,true],['Coconut tea',30,true],
        ['Watermelon tea',30,true],['Cadbury tea',30],['Apple tea',30,true],['Lemon tea',35,true]
      ]),
      ...items('Coffee','Drink',[
        ['Hot coffee',30,true],['Black coffee',35,true],['Chocolate coffee',35],['Filter coffee',35,true],
        ['Kesar coffee',35,true],['Mango coffee',35,true],['Lemon coffee',35,true],['Orange coffee',35,true],
        ['Paan coffee',35],['Pineapple coffee',35,true],['Rose coffee',35,true],['Strawberry coffee',35,true],
        ['Vanilla coffee',35],['Butterscotch coffee',50],['Hazelnut coffee',60],['Irish coffee',60],
        ['Caramel coffee',60]
      ]),
      ...items('Iced tea','Drink',[
        ['Peach iced tea',75,true],['Banana iced tea',75,true],['Guava iced tea',75,true],
        ['Lemon iced tea',75,true],['Lychee iced tea',75,true],['Mango iced tea',75,true],
        ['Orange iced tea',75,true],['Pineapple iced tea',75,true],['Strawberry iced tea',75,true],
        ['Vanilla iced tea',75]
      ]),
      ...items('Green tea','Drink',[
        ['Lemon ginger green tea',60,true],['Strong plain green tea',60,true],
        ['Tulsi ginger green tea',60,true],['Tulsi lemon green tea',60,true],['Tulsi orange green tea',60,true]
      ]),
      ...items('Shakes','Drink',[
        ['Sitafal shake',105,true],['Strawberry shake',105,true],['Mango shake',105,true],
        ['Butterscotch shake',105],['Rose shake',105,true],['Apple shake',105,true],
        ['Pista shake',105,true],['Dry fruit shake',105,true],['KitKat shake',105],
        ['Cadbury shake',105],['Oreo shake',105],['Bourbon shake',105],['Bournvita shake',105]
      ]),
      ...items('Mojitos and mocktails','Drink',[
        ['Lemon mint mojito',105],['Bubble gum mojito',120],['Green apple mojito',120],
        ['Blue virgin mojito',120],['The Islander mocktail',195],['3 layer mocktail',195]
      ]),
      ...items('Cold coffee and Kuka','Drink',[
        ['Cold coffee',90,true],['Classic Kuka',130],['Kuka with crush',150],
        ['Classic Kuka with ice cream',180],['Dry fruit chocolate',180]
      ])
    ]
  },
  { // New Poona Bakery, Veerbhadra Nagar. Only the matching NPB cards.
    id:'ir-fjm3d7q1mf',checked,priceNote:magicpin,
    menuUrl:'https://indiarestros.com/r/new-poona-bakery-veerbhadra-nagar-baner-fjm3d7q1mf',
    dishes:[
      ...items('Hot dogs','Snack',[
        ['Classic chicken hot dog',120,false],['Chilli chicken hot dog',130,false]
      ]),
      ...items('Burgers','Snack',[
        ['Veg burger',100,true],['Veg cheese burger',120,true],['NPB special veg burger',130,true],
        ['Chicken burger',150,false],['Chicken cheese burger',160,false],['NPB special chicken burger',170,false]
      ]),
      ...items('Salads','Main',[
        ['Veg spring salad',100,true],['Veg Caesar salad',110,true],['Mint paneer salad',150,true],
        ['Grilled chicken Caesar salad',220,false],['Egg salad',160,false]
      ]),
      ...items('Tea','Drink',[
        ['Lemon iced tea',90,true],['Peach iced tea',90,true],['Raspberry iced tea',100,true],
        ['Ginger lemon iced tea',90,true],['Pomegranate tea',100,true],['Assam tea',60,true],
        ['Masala tea',60,true],['Green tea',70,true],['Peppermint tea',70,true],
        ['Ginger lemon honey tea',60,true],['English breakfast tea',100,true],
        ['Earl Grey tea',70,true],['Pure chamomile tea',70,true]
      ]),
      ...items('Smoothies','Drink',[
        ['Mango smoothie',150,true],['Strawberry smoothie',150,true],['Rose delight smoothie',150],
        ['Black currant smoothie',150,true],['Rich Oreo chocolate smoothie',160],['Figs and honey smoothie',160,true]
      ]),
      ...items('Snacks','Snack',[
        ['Crispy paneer fingers',150,true],['Corn and cheese poppers',60,true],
        ['Plain fries',100,true],['Peri peri fries',130,true],['American french fries',150,true],
        ['Hara bhara kabab',100,true],['Tasty veg fingers',90,true],['Chicken popcorn',180,false],
        ['Crispy chicken fingers',180,false],['Crispy chicken lollipop',180,false]
      ])
    ]
  },
  { // The Tanjore Tiffin Room, units 24–25 on Balewadi High Street
    id:'ir-zzv9g7m636',checked,priceNote:zomato,
    menuUrl:'https://indiarestros.com/r/the-tanjore-tiffin-room-balewadi-high-street-balewadi-zzv9g7m636',
    dishes:[
      ...items('Veg starters','Snack',[
        ['Mini gunpowder idlis',275,true],['Mini bonda (5)',300,true],['Marina Beach sundal',350,true],
        ['Mushroom pepper fry',395,true],['Jackfruit and yam cutlet (5)',440,true],
        ['Paruppu vada (5)',300,true],['Vegetable kothu parotta',350,true],
        ['Chilli cheese paniyaram (6)',350,true],['Paneer pepper fry',440,true],
        ['Sweet potato yellow chilli',330,true],['Chilli garlic potato fry',300,true],['Arbi 65',330,true]
      ]),
      ...items('Non-veg starters','Snack',[
        ['Karaikudi fried prawns',690,false],['Prawn sundal',690,false],['Surmai fry',695,false],
        ['Pomfret rawa fry',720,false],['Nethily fry',450,false],['Trichy fish fry',720,false],
        ['Ceylon black pork',610,false],['Chilli rib',610,false],['Buff pepper fry',610,false],
        ['Buff roast',610,false],['Egg bonda (5)',330,false],['Pepper chicken',440,false],
        ['Chicken Chintamani',440,false],['Madurai style roast chicken wings',440,false],
        ['Egg kothu parotta',390,false],['Chicken kothu parotta',440,false],['Chicken cutlet (5)',440,false],
        ['Chicken 65',440,false],["Padmini's mutton cutlet (5)",660,false],['Thokku masala with egg',390,false],
        ['Thokku masala with chicken',440,false],['Thokku masala with prawn',690,false],
        ["Pankajam's lamb chops",720,false],['Mutton pepper fry',660,false],['Chilli mutton dry',660,false]
      ]),
      ...curry('Chettinad',standard),
      ...curry('Khorma',standard),
      ...curry('Yellow coconut curry',[...extended,['yam and potato',390,true]]),
      ...curry("Uma Athai's curry",standard),
      ...curry('Madras railway curry',extended),
      ...curry('Ghee roast',[...paneerAndMushroom,['jackfruit',440,true],...meatAndPrawn]),
      ...curry('Homestyle kolumbu',meatAndPrawn),
      ...curry('Stew',meat),
      ...curry('Salna',meat),
      ...curry('Tamarind curry',[...fish,['prawn',690,false]]),
      ...items('Veg mains','Main',[
        ['Vegetable stew',390,true],['Moru kolumbu',390,true],["Kasturi's puli kolumbu",390,true],
        ['Sambhar',280,true],['Rasam',250,true],['Porial',220,true],
        ["Meenakshi's vatha kolumbu (small)",220,true],["Meenakshi's vatha kolumbu (full)",390,true],
        ['Ennai kathrrika',390,true],["Sivagami's jackfruit curry",440,true],['Tamil style peas masala',390,true]
      ]),
      ...items("Sinduja's Dindigul biryani",'Main',[
        ['Veg Dindigul biryani',500,true],['Jackfruit Dindigul biryani',500,true],
        ['Egg Dindigul biryani',440,false],['Chicken Dindigul biryani',610,false],
        ['Mutton Dindigul biryani',720,false],['Prawn Dindigul biryani',720,false]
      ]),
      ...items('Rice','Main',[
        ['Lemon rice',300,true],['Tamarind rice',300,true],['Coconut rice',300,true],['Steamed rice',250,true]
      ]),
      ...items('Rice combos','Main',[
        ['Curd rice combo',500,true],['Rasam rice combo',500,true],
        ['Sambhar rice combo',500,true],['Moru kolumbu rice combo',500,true]
      ]),
      ...items('Breads','Snack',[
        ['Appam',100,true],['Egg appam',170,false],['Plain dosa',120,true],['Dosa with sambar',190,true],
        ['Egg dosa',170,false],['Set dosa (2)',120,true],['Malabar parotta',100,true],
        ['Idiappam (3)',125,true],['Kabali papad',150,true],['Papad (3)',150,true]
      ]),
      ...items('Desserts','Dessert',[
        ['Mysore pak',325,true],['Coconut jaggery paniyaram (6)',390,true],['Seviya payasam',350,true],
        ['Ada pradhaman',350,true],['Rice and jaggery payasam',350,true],['Payasam trio',450,true]
      ]),
      ...items('Non-alcoholic beverages','Drink',[
        ['Filter coffee',250,true],['Buttermilk',170,true],['Fresh lime soda',250,true],['Fresh lime water',250,true]
      ]),
      ...items('Mocktails','Drink',[
        ['Elderflower Galata 0%',490],['Sour Patch 0%',390],['Green Latifah 0%',390],
        ['Nanari sharbat',350],['Panakam',350],['Virgin Pondicherry punch',350],
        ['Mango mint cooler',330],['Green apple lemonade',330],['Lemongrass cooler',330],
        ['Lemon iced tea',330,true],['Peach iced tea',330,true]
      ])
    ]
  }
];
