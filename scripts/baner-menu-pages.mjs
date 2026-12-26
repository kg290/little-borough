// Reviewed against the original menu photographs. Source order changes,
// so identify duplicates, unrelated pages and chapters by page hash.
const pages=[
  // La Chérie
  ["1dc2985a738f","Japanese cheesecake · 200 g & 600 g, Godiva chocolate","Dancing fluffy Japanese cheesecake|Godiva chocolate cheesecake"],
  ["04ace0b8e91e","Japanese cheesecake · slice & whole, Godiva chocolate","Dancing fluffy Japanese cheesecake|Godiva chocolate cheesecake"],
  ["c7a462caccdc","New York cheesecake, no-bake chocolate","New York style cheesecake|Godiva no bake cheesecake"],
  ["09bc1f985f9b","Strawberry & tiramisu cheesecake","Strawberry cheesecake|Fusion cheesecake tiramisu"],
  // Roll Point
  ["f7b65d1b2c3d",false],
  ["43d74fe671eb","Veg & non-veg rolls","Veg masala roll|Veg tikka roll|Veg noodles roll|Paneer tikka roll|Paneer tikka cheese roll|Double egg roll|Chicken cheese roll|Chicken egg roll|Chicken noodles roll|Chicken tikka egg roll|Egg chicken tikka cheese roll|Chicken peri peri roll|Extra mayonnaise"],
  // Thorat's Barbeque Misal
  ["b55fb8070695","Misal, buttermilk, lassi & solkadi","Barbeque misal|Puneri misal|Jain misal|Kolhapuri misal|Nashik misal|Solkadhi|Mineral water"],
  // Spice Factory
  ["8b83373eb000",false],
  ["d94994adb8d0",false],
  ["69dac7f6607c","Spice Factory"],
  ["de4d979959b7","Cocktails","Mojito|Long Island iced tea|Pina colada|Tequila sunrise|Margarita|Whisky sour|Mint julep|Cosmopolitan|Classic martini"],
  ["9d4bda10c90e","Beer","Beer tower|Beer pitcher"],
  ["93c6f74d5d17","Mocktails, liqueurs & shooters","Virgin mojito|Apple lady|Guava Mary|Virgin pina colada|Cranberry cooler|Fruit punch|Jagerbomb|Kamikaze"],
  ["83c07c268f29","Whiskey, vodka & rum","Jameson|Black dog|Black and white|Glenlivet|Jack Daniels|Smirnoff|Grey Goose|Bacardi|Old Monk"],
  ["f214534e929e","Gin, cognac, tequila & aperitifs","Brandy|Breezers"],
  ["8e081d2ac857","Wine & soft drinks","Red wine|White wine|Sparkling wine|Soft beverages|Mineral water"],
  ["57ce18d417b6","Salads, soups & shorba","Caesar salad|Tangy Mexico salad|Hawaiian salad|Papaya salad|Shorba|Hot and sour soup|Tom yum|Lemon coriander soup|Tomato cream|Mushroom"],
  // Food Farmaish
  ["088bd2bd95f1","Raita, salads, drinks, thalis & sweets","Boondi raita|Pineapple raita|Veg raita|Curd|Green salad|Gulab jamun|Cutting chai|Adrak elaichi chai|Nes coffee|Green tea with honey|Bournvita|Masala milk|Soft drinks|Bottled water|Chaas|Masala chaas|Cold coffee|Punjabi thali|Maharashtrian thali"],
  // Anna Dosa
  ["dbaf3b36bf73","Dosa & uttapam","Sada dosa|Masala dosa|Mysore masala dosa|Ghee pudi sada dosa|Ghee pudi masala dosa|Pepper masala dosa|Cut dosa|Plain uttapam|Onion uttapam|Tomato onion uttapam|Masala uttapam|Loni sponge dosa|Set dosa|Anna special dosa"],
  // Indorilaal
  ["c0242de77e05","Chaat, sweets & drinks","Aaloo kachori chaat|Aaloo pyaaz kachori chaat|Khasta papdi chaat|Aaloo tikki chaat|Chole tikiya|Chole samosa|Dahi wada|Desi ghee jalebi|Rabdi jalebi|Gulab jamun|Kaala jamun|Maawa baati|Moong dal halwa|Lassi|Masala chaas"],
  ["e6ea18345547","Pohe, idli, kachori, samosa & bhel","Indori pohe|Tarri pohe|Dahi pohe|Sambar pohe|Sabudana khichdi|Samosa|Aaloo kachori|Moong dal kachori chaat|Pyaaz aaloo kachori|Khasta papdi|Fafda|Samosa chaat"],
  // Hotel Annapurna
  ["38f9a2146e90",false],
  ["d2b901cd4f63",false],
  ["aba8e8ec798e","Veg & non-veg meals","Egg curry|Chicken 65|Chicken dum biryani|Chicken handi|Mutton fry|Chicken varhadi|Jeera rice|Paneer masala|Kaju curry|Bhakri|Mushroom masala|Dal tadka|Shev bhaji|Dal khichdi|Chapati"],
  ["aea3c086b011",false],
  // Atithi Pure Veg
  ["c1bc73217ae3","Pasta & Delhi chaat","Fusilli pasta|Spaghetti|Pani puri|Dahi puri|Sev puri|Papdi chaat|Ragda pattice|Dahi tikki|Paneer tikki|Raj kachori|Basket chaat|Aloo chaat|Corn chaat|Chana chaat|Bhel special|Sukha bhel"],
  ["694b6b522d1f","Pav bhaji, pizza & pasta","Cheese pav bhaji|Masala pav bhaji|Jain pav bhaji|Paneer pav bhaji|Extra pav|Margherita pizza|Paneer tikka pizza|Supreme veg pizza|Veg deluxe pizza|Green day pizza|Aglio e olio pasta|Penne pesto"],
  ["46eff0581c14","Sandwiches","Cheese chilly toast|Garlic bread|Toast butter|Bread butter|Veg sandwich|Chutney sandwich|Jam sandwich|Tomato omelette sandwich|Cheese grilled sandwich|Veg cheese grilled sandwich|Veg toast sandwich|Cheese toast sandwich|Club sandwich"],
  ["22e9faadb401","Paneer & Indian starters","Paneer cheese tikka|Paneer malai tikka|Paneer mushroom tikka|Paneer banjara kebab|Mushroom tikka|Soya chaap tandoori tikka|Dahi kebab|Hara bhara kebab"],
  ["73b7b01e8e5f","Soups & tandoori starters","Sweet corn soup|Broccoli soup|Manchow soup|Hot and sour soup|Lemon coriander soup|Tomato soup|Cream of mushroom|Dal shorba|Paneer platter|Veg platter|Paneer tikka|Dahi sholay kebab"],
  // Chinese Station and Biryani
  ["078349987bc8","Noodles, soup & starters","Chicken hakka noodles|Chicken schezwan noodles|Chicken manchurian|Chicken 65|Chicken lollipop|Vegetable manchow soup|Hot and sour soup|Tomato soup|Sweetcorn soup|Gobi manchurian|Paneer chilli|Paneer 65|Chop suey"],
  ["48572ef60ff6","Rolls, rice & noodles","Aloo cheese roll|Veg cheese roll|Paneer cheese roll|Paneer mayonnaise roll|Paneer spring roll|Chicken peri peri roll|Chicken tikka roll|Chicken fried rice|Egg fried rice|Vegetable fried rice|Veg hakka noodles|Veg schezwan noodles|Veg triple noodles"],
  // Yaa Rawaji
  ["7a72eb916702","Fish & prawns","Surmai thali|Pomfret thali|Bangda thali|Prawns thali|Bombil thali|Khekada thali|Surmai fry|Pomfret fry|Bangda fry|Prawns fry|Bombil fry|Khekada fry"],
  ["75b0f240224c","Veg thali, dal & bhakri","Veg thali|Pithala thali|Vangi masala|Vangi bharit|Bhendi masala|Bhendi fry|Matki usal|Zunaka|Dal fry|Dal tadka|Chapati|Masala bhat"],
  ["b6f4693537d9","Chicken thalis","Chicken masala thali|Chicken shetkari thali|Chicken fry thali|Chicken kala masala thali|Chicken kala fry thali|Chicken kharda thali|Tambada rassa|Pandhara rassa|Bhakari|Rice"],
  ["5a137616130e","Egg thalis","Egg masala thali|Egg curry thali|Egg fry thali|Egg kala rassa thali|Egg kala masala thali|Egg kala fry thali"],
  ["d48b651999e6",false],
  // Vanakkam
  ["99b31f8816d8","Idli, vada & dosa","Tawa idli|Butter idli|Cheese idli|Onion idli|Plain dosa|Masala dosa|Butter dosa|Paneer butter masala dosa|Onion dosa|Onion butter dosa|Schezwan dosa|Corn dosa|Cheese dosa|Pizza dosa|Kaju dosa"],
  // Patlacha Wada
  ["3d79062eed10","Thalis, mains & rice"],
  ["60b27da44bef","Non-veg mains, breads & dal"],
  ["0b026bd0a2ad","Rice & noodles"],
  ["4b8687c7f2c0","Thali meals"],
  ["1212edbb5c51","Veg & non-veg starters"],
  ["f3ca07f12fc7","Starters & veg mains"],
  ["14569ab9a7d9","Soups & starters"],
  ["5b985c08d06c","Curd, desserts & beverages"],
  ["e67b41f19bb6","Thalis & non-veg meals"],
  ["f5787eb71148","Vegetarian dishes & rice"],
  // Momos World
  ["94035b1de649","Waffles, Maggi & fries"],
  ["5d9e06fcf92d",false],
  ["c75ac61c101b","Steamed & fried momos"],
  // Amul Pavbhaji & Chaat
  ["740e258603b3","Pulav & pav bhaji"],
  ["ffcfde6c2146","Masala pav & parathas"],
  // Shawarma Wala
  ["8e829d44b459","Drinks & specials"],
  ["5e0830e7782f","Kathi rolls"],
  ["80f053c997ab","Shawarma"],
  // Tandoori Palace
  ["69297981b289","Tikka & kebabs"],
  ["7683d76946ff","Tandoor, BBQ, paratha & roti"],
  // Zingaat biryani
  ["7c6f8cbfeace","Thali & dalcha rice"],
  ["dfcbc0e44ac0","Biryani"],
  // Momo Heaven
  ["acc91be1af58","Chicken momo"],
  ["726cf7a405bb","Paneer & veg momo"],
  // Gajraj Vadapav Centre
  ["f5e3a7499a2b","Vada pav, pohe, tea & snacks"],
  // Maharashtra Special Machhi Khanaval
  ["8bb9eafeab47","Seafood & thali"],
  // Jagaat Bhaari Kolhapuri
  ["cfd511a7007f","Lunch & dinner"],
  ["ad4066c83872","Breakfast & misal"],
  // Shree Swami Samarth Snacks Center
  ["793446d3556a","Snacks, tea & breakfast"],
  // Brew Culture
  ["afc3731269c5","Coffee, brews & frappe"],
  ["1754287a29ec","Shakes & refreshments"],
  ["8f29a79ee18b","Drinks list"],
  // Anna’s Coffee House
  ["35d5fe5d645a","Dosa, idli & breakfast"],
  ["092217bc4b78","Pizza, burgers & meals"],
  ["b7128dafa706","Mini meals, pav bhaji & hot drinks"],
  ["a90be24a23a6","Shakes & fruit juices"],
  // Manali Resto Bar
  ["dc7dd93c0f86",false],
  // Hotel Sanman
  ["63a43f99e2f3","Fish curry, rice, sweets & extras"],
  ["c471b0247abc","Rice plates & fish fry"],
  // Apache Highstreet
  ["26798f139846","Drinks wheel"],
  ["78c17729129b","Food wheel"],
  // Reeth
  ["9c32f5e1c43e","Reeth"],
  ["6ccfad8a6f9c","Bar menu"],
  ["2a9890581156","Vodka & gin"],
  ["f4a0f4b51ffc","Rum & tequila"],
  ["b650f6d67e1c","Whisky"],
  ["7f2f6a6c2a9c","Liqueurs & soft drinks"],
  ["ae7e35979a05",false],
  ["0bab0b4cf3f4","Chakna"],
  ["9512a2f59035","Chaat & bar snacks"],
  // Chilimili
  ["6a22ebe9879c","Chicken & fish mains"],
  ["534d7ee0ef87","Appetizers & eggs"],
  ["2d7533dc82b8","Rolls, rice & curries"],
  // Cup A Tea
  ["e0f4ff8a8798","Coffee, tea & café bites"],
  // Rastaman Soul Food
  ["a437c6ff45fe","Burgers"],
  ["6cdd46b7e5f4","Chicken burgers & sandwiches"],
  ["e5cc77758028","Pasta, sides & drinks"],
  // Being Bong
  ["5f541b112cba","Rolls & non-veg mains"],
  ["dd7d96f04fc2","Vegetarian, rice, breads & sweets"],
  // The Belgian Waffle Company
  ["91872300ad71","Classic & chocolate waffles"],
  ["d431a67b7f75","Waffle combos"],
  ["3f008a440297","Ice cream & sundaes"],
  // Ek Quarter by Kukoo
  ["422e9d0df0f2","Starters & snacks"],
  ["b03294c34947","Rice, breads & mains"],
  ["3c758a6e3541","Cocktails"],
  ["1530db28e853","Drinks list"],
  ["53cff15604d4",false],
  // Shawarma And Grills
  ["5aca2adf4362",false],
  ["8c9255cc6a59","Shawarma & kathi rolls"],
  // DilliFY
  ["9953b1e7a5d2","Combos & starters"],
  ["9230ad71e14e","Soup, fried rice & noodles"],
  // B3
  ["5c6d8770a1c4","Chicken dum biryani"],
  // Bubbles And Butterflies
  ["276b50f2e04b","Milk & fruit bubble tea"],
  ["4b838e990230","Ice cream & fruit"],
  ["c9defc5f7a33",false],
  ["5606ecdd5f86",false],
  ["b16d65ca8bae","Fruit tea & flavours"],
  ["c51c596691a5","Milk tea & ice cream"],
  // Anand Wadewale
  ["cf0e41662710","Lassi, tea & cold drinks"],
  ["4951695c4930","Vada pav, misal & dosa"],
  // Kwality Wall's Ice Cream
  ["db1e2546cd87","Magnum"],
  ["cc73437bc04a","Ice cream packs"],
  ["323ba00d9538","Ice cream specials"],
  ["c0046741d8bd","Premium flavours"],
  // Tea Smoky Bar Cafe
  ["e492cec4cfd1","Bites, sandwiches & pizza"],
  ["27d0230d3fae","Tea, coffee & mocktails"],
  // The South House
  ["7ab335f0c17d","Dosa, uttappa & idli"],
  // Tossin Pizza
  ["73ac877ab22a","Appetizers & breads"],
  ["53d8c27f2b80","Pizza base & dips"],
  ["414dcb329276","Vegetarian pizzas"],
  ["1317a74a71c4","Chicken pizzas"],
  ["6ec4eebf1824","Chicken pizza specials"],
  ["075d71ca86bd","Meat pizzas"],
  ["7f537a6bea2a","Sicilian veg pizza"],
  ["9be540fd9f0b","Sicilian non-veg pizza"],
  ["11d006e2b5e6","Large plates"],
  ["f34451ab6eec","Vegetarian pasta"],
  // Burgertron
  ["d2b4d02a9f93",false],
  ["aeea8ed9a1e2","Burgers, sides & salads"],
  // Hotel Chul Mutton
  ["a6ec803e16d3","Chicken mains"],
  ["000cd05fe71e","Mutton starters & platters"],
  ["0dd5717e9e91","Chul Mutton"],
  ["f205733db251","Mutton thalis & handi"],
  ["baeb7eccb98b","Chicken starters"],
  ["e0fb0bb55bfd","Vegetarian starters"],
  ["881fd0b16e37","Mutton mains"],
  ["c8be50b878f1","Cold drinks, chapati & sweets"],
  ["2e2d2ec062dc","Rice, papad & salad"],
  ["d3161d75d5af","Extras"],
  // Cycle Cafe
  ["d5c43506b604","Sandwiches, Maggi, shakes & hot drinks"],
  // The Tanjore Tiffin Room
  ["bb98b8933fde","Veg starters"],
  ["166b95e56c56","Prawn, fish & pork starters"],
  ["a9121cc7e217","Egg, chicken & mutton starters"],
  ["df07d948c338","Veg curry & sambar"],
  ["5c6093262fc8","Stew, khorma & curry"],
  ["28b265d6fd03","Non-veg mains"],
  ["43affa812331","Biryani, rice, breads & desserts"],
  ["d742d3e50301","Cocktails"],
  ["c27a83921d41","Spirits, wines & beverages"],
  // Belgè
  ["7586899cad33","Pastries"],
  ["7c0a309519f2","Cakes & pastries"],
  // Huber & Holly
  ["dac3eeb0b25f","Shakes & ice cream"],
  // Terminal 45
  ["d429865735cb","Salads, soups & bites"],
  ["f51065ea32d4","Starters & snacks"],
  ["aaac3a0c26b5","Eastbound plates"],
  ["7df9b194de6c","Sushi"],
  ["1dc788138127","Sushi & dim sum"],
  ["0e0e745e9f8e","Pizza & curries"],
  ["5fc7232f651b","Noodles & fried rice"],
  ["59fe21676c5d","Curries & bread"],
  ["4afa7d24244b","Biryani, pasta & mains"],
  ["848ec4db2468","Desserts"],
  // Chinese Corner
  ["fec387e315c3","Non-veg Chinese"],
  ["0aa74304806e","Vegetarian Chinese"],
  // Engineer Wadewale
  ["391a74f333e3",false],
  ["0de50fca6b80","Vada pav, misal, snacks & sandwiches"],
  // The Momo Wala
  ["cbc6605f85a7","Momos, specials & beverages"],
  ["1cea18b54121",false],
  // Midori Coffee and Eatery
  ["ab9cda625353","Breakfast, soup & sides"],
  ["1526dbc70cdc","Burgers, pasta & pizza"],
  ["9f5d071298be","Coffee"],
  // Matoshree Bhel
  ["bec80bc9c1ea","Misal & beverages"],
  ["4ffc78f07609","Bhel & sandwiches"],
  ["48f0e7a812e3","Chaat"],
  // McDonald's
  ["575d080b1cd5",false],
  ["313cea6d53df",false],
  ["6d57a264c215",false],
  ["464414e06619",false],
  ["0a6fca8e4c07",false],
  // La Pizzeria
  ["5011f733c756","Appetizers"],
  ["cbbffa39be14",false],
  ["a3de58bedaaf","Appetizers & salads"],
  ["7f776510ed2e",false],
  ["690cdfc59df6","Salads & soups"],
  ["2427757bb1db",false],
  ["8aa0cefca190",false],
  ["2afd14ed8b79","Paninis & piadina"],
  ["323d28e8da43","Pizzas"],
  ["8aad1cf5ab23",false],
  // Roll Bites
  ["582c0c224528",false],
  ["23c07ce520fe","Rolls, fries & drinks"],
  // Sadguru Food Corner
  ["1e6dfe615afb","Thalis, mains & rice"],
  ["847a66863b09","Thali options"],
  // So Healthie
  ["445c2ac88727","Smoothies, juices & snacks"],
  // Jay Bhavani Chinese Center
  ["6f0b0da639e8","Chinese starters, noodles & rice"],
  // Burger King
  ["40b215ba565c","Burger meals & sides"],
  ["9c2bd043c908","Classic burgers"],
  ["b59df5754bd6","Whoppers"],
  ["3e8ba5c82704","Chicken & fries"],
  ["5fb411f73cac","Desserts & beverages"],
  // Hungry
  ["5d74a685c2e7","Sandwiches, rolls & biryani"],
  // Merwans Cake Stop
  ["0163bea046aa","Premium cakes"],
  ["c34a2f357522","Pastries"],
  ["2f280ee71e2a","Cakes & flavours"],
  ["aefab9b4a7ac","Desserts, patties & rolls"],
  ["1e39235f3b61","Rolls & cookies"],
  ["2b36c01eb023","Bread, buns & cupcakes"],
  ["69aeebcec968","Tea cakes, muffins & puffs"],
  // Snack Shack
  ["e9ce7062c928","Breakfast, chaat & drinks"],
  // Biryani Hub
  ["2cf4b0456b2a","Veg starters & biryanis"],
  ["c8414a97bdd8","Extras"],
  ["992afe99da4c","Tandoor & chicken starters"],
  ["eb8af172f5aa","Kebabs, seafood & eggs"],
  // Dockway Kitchen & Bar
  ["186866feb447",false],
  ["eac584b14129","Cocktails, mocktails & pitchers"],
  ["b50d9913f79a","Beer, whisky & wine"],
  ["4faebd9c5dc2","Spirits & shots"],
  ["1c7a833108ec","Tequila, cognac & mixers"],
  ["0d2506b8017e","Starters"],
  ["d289028e7e24","Mains, rice, breads & desserts"],
  ["c914029fbe31",false],
  ["e5b1458e5621","Signature cocktails"],
  // 24K Kraft Brewzz
  ["d38bbcda502d","Small bites, soups & salads"],
  ["313e3cc6ccd5","Royal fusion starters"],
  ["2635d052d3a5","Royal fusion starters, continued"],
  ["7da55db8381c","Veg starters"],
  ["37929f16493c","Non-veg starters"],
  ["46fbec9da946","Seafood, pasta & risotto"],
  ["5ef77122f13c","Wood-fired pizzas"],
  ["85425e7d3d32","Royal specialities"],
  ["e82e9b6f65b3","Veg mains"],
  ["2f84ab7d53e9","Non-veg mains"],
  // Darshan
  ["135075404573","Hot drinks & soups"],
  ["0c532b5bd7e9","Small bites"],
  ["04f2c98c0591","Snacks"],
  ["217a24ec68cc","Chinese & Mexican"],
  ["a2c0563cf4c7","Continental, sizzlers & pasta"],
  ["5b0cf027dfcf","Sandwiches"],
  ["f169b01c1dcf","Grilled sandwiches, burgers & pizzas"],
  ["469ba852c4b4","Mains"],
  ["ecf129fdaca6","Desserts & fruit"],
  ["f491d7ce129b","Waffles"],
  // Cakeman
  ["7184ffba95c6","Cakes, pastries & desserts"],
  // The Cake & Cream Factory
  ["70a26aa788b2","Regular & premium cakes"],
  ["de21759d7149","Fruit & specialty cakes"],
  ["d5cfaffd3ff2","Cakes & sandwiches"],
  // The Bombay Street
  ["c6229275e743","Parathas, dosa, rolls & South Indian"],
  ["10c861bfc712","Sandwiches, pizza, rice & shakes"],
  // Pancha-Sattva
  ["4466bad1b13a","All-day South Indian"],
  ["7d2218ccd764","Lunch, evening snacks & starters"],
  ["3bbc54a726e6","Dinner mains, rice & breads"],
  ["9736858589aa","Cold drinks & mithai"],
  // Independence Brewing Co.
  ["809b0a7e63ad","Bartender’s specials"],
  ["327db9024680","Shooters"],
  ["9d9c3a8ec653","Wine, tea, coffee & soft drinks"],
  ["8cacdbc7f563","Gin & tequila"],
  ["8ebb3bd781fa","Flatbreads"],
  ["47d8d72a725e","Blended Scotch, Irish & bourbon"],
  ["43ae857afa90","Single malts & shooters"],
  // Subway
  ["5628335edffc","Salads & wraps"],
  ["7e0bd7fdc7b1","Sides & toasties"],
  ["4a49077b3b81","Snacks, drinks & extras"],
  ["c0239a209508","Non-veg subs"],
  ["789dcf9508f5","Veg subs"],
  // Hidden Place
  ["c19f3d55b032","Happy hour specials"],
  ["2b53807ae740","Spirits, beers & wines"],
  ["c80c1a67a538","Veg combos"],
  ["fe3b52832060","Non-veg combos"],
  ["c67315f59748","2+1 spirits"],
  ["9eb48d0d3991",false],
  ["4675000aab12",false],
  ["522babccfa46","1+1 spirits"],
  ["44d76f9a458b","Bar menu"],
  ["00de62046386","Cocktails & mocktails"],
  // Hotel Ganraj
  ["af7ad0b85ff0","Mains, thalis & tandoor"],
  ["80711cde8629","Chinese, eggs, rice & breads"],
  // Marrakesh
  ["d5f4d923f59f",false],
  ["1de1675d9945","Mezze, rolls & salads"],
  ["2272f2ae17de","Starters & shawarma"],
  ["7e1ee8d0712a","Mains, rice & biryani"],
  ["f24e5e0c9e94","Breads & dips"],
  ["aea7faaec6db","Desserts"],
  // Reddy's Alpha Biryani Point
  ["776468172823","Dum biryani, rice & starters"],
  // Flavours of Andhra
  ["a4a14d5234d4","Soups"],
  ["04a118983d0d","Veg starters"],
  ["0002ed8d6595","Non-veg starters"],
  ["5fce3de9b1af","Seafood, tandoor & kebabs"],
  ["c5361fe6dfa8","Veg & non-veg mains"],
  ["4130804d066f","Meat & seafood mains"],
  ["75cb266ee00c","Biryanis & pulao"],
  ["16e3947d499f","Non-veg biryanis"],
  ["4cd598386980","Rice specials & breads"],
  ["678febffeb3b","Desserts & drinks"],
  // Qala
  ["663d541dc18c",false],
  ["ae216fdec86c","Smoothie bowls & breakfast"],
  ["bf8524a9ec46","Eggs, breakfast bowls & pancakes"],
  ["34d7adc9a4f7","Toasts, soups & salads"],
  ["19661e3988c6","Salads & small plates"],
  ["8ac7b48d383c","Sandwiches, wraps & bagels"],
  ["c7c20b1ddfa7","Burgers, flatbreads & pasta"],
  ["0be3db825d22","Pasta & meal bowls"],
  ["bd8db77408e5","Steaks & desserts"],
  ["23877410fe1d","Matcha & coffee"]
];
const reviewed=new Map(pages.map(([hash,title,terms])=>[hash,{title,terms}]));

export function reviewedPages(pages,label){
  const approved=[];
  for(const [hash,src] of pages){
    const {title,terms}=reviewed.get(hash)||{};
    if(title===false)continue;
    const page=[hash,label[src]||'IndiaRestros'];
    if(title)page.push(title);
    if(terms)page.push(terms);
    approved.push(page);
  }
  return approved;
}
