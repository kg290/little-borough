// Full public delivery menus displayed in Baner on 26 December 2026.
// Outlet URLs, date and opening hours are kept on the two branch records.
// An item can have another price on a different menu. Keep both sources.
const section=(section,meal,veg,rows)=>rows.map(([name,price])=>({name,price,section,meal,veg}));

export const farmaish=[
  ...section('Veg starters','Snack',true,[
    ['Paneer crispy',299],['Crispy corn',269],['Stir-fried vegetables',299],['Paneer chilli (dry)',279],
    ['Veg spring roll',279],['Veg hot garlic (dry)',299],['Veg Manchurian (dry)',269],
    ['Paneer Manchurian (dry)',299],['Mushroom chilli (dry)',279],['Veg crispy',279],
    ['Paneer Hongkong',299],['Paneer 65 (dry)',299],['American corn salt and pepper',279],
    ['Cheese corn balls',279],['Paneer basil chilli',299]
  ]),
  ...section('Chicken starters','Snack',false,[
    ['Kung pao chicken',339],['Chicken lollypop (dry, 8 pcs)',369],['Barbeque chicken',339],
    ['Chicken chilli (dry)',329],['Chicken hot garlic (dry)',339],['Chicken Manchurian (dry)',329],
    ['Chicken crispy',329],['Chicken 65',329],['Oyster chicken',339],['Chicken Hongkong',339],
    ['Chicken black beans',359],['Chicken black pepper',359]
  ]),
  ...section('Vegetarian soups','Snack',true,[
    ['Veg Manchow soup',189],['Sweet corn soup',189],['Veg clear soup',179],['Veg hot & sour',189],
    ['Lemon coriander soup',199],['Cream of vegetable soup',219],['Cream of mushroom',219],
    ['Cream of spinach',219],['Tomato soup',189]
  ]),
  ...section('Chicken soups','Snack',false,[
    ['Chicken Manchow soup',219],['Chicken sweet corn soup',219],
    ['Chicken hot & sour soup',219],['Chicken lemon coriander soup',229]
  ]),
  ...section('Veg rice','Main',true,[
    ['Veg Manchurian fried rice with gravy',329],['Mushroom fried rice',279],
    ['Mushroom garlic fried rice',299],['Veg brown garlic fried rice',279],['Veg Schezwan fried rice',279],
    ['Mushroom Schezwan fried rice',309],['Veg Hongkong fried rice',339],['Paneer fried rice',329],
    ['Veg Singapore fried rice',339]
  ]),
  ...section('Chicken rice','Main',false,[
    ['Chicken fried rice',309],['Chicken Manchurian fried rice with gravy',339],
    ['Chicken brown garlic rice',329],['Chicken Schezwan fried rice',329],['Chicken Hongkong fried rice',369],
    ['Chicken Singapore fried rice',369]
  ]),
  ...section('Veg noodles','Main',true,[
    ['Veg Hakka noodles',269],['Veg Schezwan noodles',279],['Veg Singapore noodles',299],
    ['Veg chilli garlic noodles',299],['Veg Shricha noodle',279],['Veg Hong Kong noodle',279],
    ['Chinese chopsuey',279],['American chopsuey',279]
  ]),
  ...section('Chicken noodles','Main',false,[
    ['Chicken Hakka noodles',309],['Chicken Schezwan noodles',329],['Chicken Singapore noodles',339],
    ['Chicken chilli garlic noodles',339],['Chicken Shricha noodle',329],['Chicken Hong Kong noodle',329],
    ['Chicken Chinese chopsuey',329],['Chicken American chopsuey',329]
  ]),
  ...section('Veg main course','Main',true,[
    ['Paneer chilli (gravy)',309],['Veg hot garlic (gravy)',329],['Veg Manchurian (gravy)',299],
    ['Paneer oyster sauce',329],['Mushroom chilli (gravy)',309],['Executive vegetable (gravy)',329]
  ]),
  ...section('Chicken main course','Main',false,[
    ['Chicken lollypop (masala, 6 pcs)',369],['Chicken lollypop (apple, 6 pcs)',369],
    ['Chicken chilli (gravy)',359],['Chicken hot garlic (gravy)',369],['Chicken Manchurian (gravy)',359],
    ['Chicken hoisin sauce',359],['Chicken black beans sauce',369]
  ])
];

export const upsouth=[
  ...section('Masala dosa','Breakfast',true,[
    ['Ghee masala dosa',209],['Ghee Mysore masala dosa',219],['Ghee podi masala dosa',207.90],
    ['Podi cheese masala dosa',249],['Ghee roast masala dosa',185.90],['Raw mango chutney masala dosa',229],
    ['Ghee garlic spicy masala dosa',196.90],['Bangalore butter masala dosa',219],
    ['Amul butter open podi masala dosa',196.90],['Masala dosa meal',249]
  ]),
  ...section('Plain dosa','Breakfast',true,[
    ['Ghee plain dosa',189],['Ghee podi plain dosa',196.90],['Podi cheese cut dosa',229],
    ['Ghee set dosa',189],['Ghee Mysore plain dosa',209],['Podi cheese plain dosa',229],
    ['Ghee garlic spicy plain dosa',185.90],['Raw mango chutney plain dosa',219],
    ['Bangalore butter plain dosa',209],['Ghee roast plain dosa',174.90]
  ]),
  ...section('Rava dosa','Breakfast',true,[
    ['Onion rava masala dosa',229],['Rava masala dosa',209],['Onion rava plain dosa',219],['Rava plain dosa',189]
  ]),
  ...section('Idli & vada','Breakfast',true,[
    ['Medhu vada',159],['Sambar vada',152.90],['Sambar vada (1 pc)',129],['Ghee podi mini idli',189],
    ['Ghee mini idly',179],['Thatte ghee podi idly',179],['Idli vada',169],['Classic idli',119],
    ['Thatte ghee idli',169],['Ghee idli (3 pcs)',119.90]
  ]),
  ...section('All day snacks','Snack',true,[
    ['Amul butter pav bhaji',189],['Malabari parota sandwich',199],['Malabari parota hot & spicy sandwich',199],
    ['Spicy veg roll',163.90],['French fries podi spice',169],['Classic veg roll',152.90],['Chowchow bath',149],
    ['French fries',149],['Upma',129],['Cheese pav bhaji',199],['Bun maska (Amul butter)',86.90]
  ]),
  ...section('Uttapam','Breakfast',true,[
    ['Ghee onion uthappam',209],['Ghee tomato uthappam',209],['Ghee podi uttapam',209],
    ['Ghee mixed veg uttappam',219],['Ghee plain uttapam',189]
  ]),
  ...section('Cold beverages','Drink',true,[
    ['Cold badam milk',169],['Desi lassi',169],['Lemon iced tea',149],['Butter milk',119],
    ['Water bottle',29],['Cold coffee',189],['Aam panaa',119]
  ]),
  ...section('Add ons','',true,[
    ['Podi powder pack',193.60],['Extra sambhar (200 ml)',82.50],['Single vada',60.50],['Extra pav',53.90],
    ['Podi powder',55],['Extra coconut chutney',44],['Chutney platter',64.90],['Single idli',38.50]
  ]),
  ...section('Desserts','Dessert',true,[
    ['Kesari bath (sheera bath)',119],['Vanilla ice cream with choco sauce',119.90],['Filter coffee sundae',209]
  ]),
  ...section('Hot beverages','Drink',true,[
    ['Filter coffee',159],['Hot badam milk',119],['Sulaimani chai',119],['Rasam shot',86.90]
  ]),
  ...section('Lunch & dinner specials','Main',true,[
    ['Special meal',299],['Mini meal',199],['Maharaja thali',196.90],['Ghee veg pulao',199],['Curd rice',159],
    ['Kerala parota with paneer curry',163.90],['Dal rice combo',152.90],['Poori with chole masala',152.90]
  ])
];
