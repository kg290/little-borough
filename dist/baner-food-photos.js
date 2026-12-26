// Illustrations of the dish, independent of any venue. Credits in BANER-PHOTOS.md.
const licenses={
  'CC0 1.0':'https://creativecommons.org/publicdomain/zero/1.0/',
  'CC BY 2.0':'https://creativecommons.org/licenses/by/2.0/',
  'CC BY 4.0':'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-SA 4.0':'https://creativecommons.org/licenses/by-sa/4.0/'
};
function photo(key,filename,author,license){
  const source='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(filename.replaceAll(' ','_'));
  return {file:'./art/baner-food-'+key+'.webp',title:filename.replace(/\.jpg$/i,''),author,
    license,licenseUrl:licenses[license]||source+'#Licensing',source};
}

const illustrations=[
  [/^(single )?idli\b.*(sambar|chutney)/i,photo('idli','Idli with Sambar - Tamil Nadu Restaurant, Bangkok (2025).jpg','Chainwit.','CC BY 4.0')],
  [/^(single |mysore |rava )?masala dosa$/i,photo('dosa','Masala Dosa in Banana Leaf with Chutney.jpg','ideowl','CC BY 2.0')],
  [/^(jam |cheese )?bun maska$/i,photo('bun','Bun maska.jpg','Ankitaojha222','CC BY-SA 4.0')],
  [/^(masala |irani )?(chai|tea)$/i,photo('chai','Masala Chai.JPG','Miansari66','Public domain')],
  [/^(hot |filter |south indian filter )?coffee$/i,photo('coffee','Madras Cafe.jpg','Preethi 10','CC0 1.0')],
  [/^cappuccino$/i,photo('cappuccino','A cup of cappuccino.jpg','Vee Satayamas','CC BY 4.0')],
  [/^(pizza margherita|margherita( pizza)?)$/i,photo('pizza','Pizza Margherita (14703152728).jpg','jeffreyw','CC BY 2.0')],
  [/^chicken (dum )?biryani$/i,photo('biryani','Chicken Biryani 3.jpg','Apurv013','CC0 1.0')],
  [/^(overload )?(chocolate )?brownie$/i,photo('brownie','Chocolate Brownie Decorated.jpg','Miansari66','CC0 1.0')],
  [/^blueberry cheesecake$/i,photo('cheesecake','Blueberry cheesecake.jpg','Sze Ning from Malaysia','CC BY 2.0')]
];

export function dishPhoto(name){
  const dish=String(name).replace(/\s*\(\d+[^)]*\)\s*$/,'').trim();
  return illustrations.find(([pattern])=>pattern.test(dish))?.[1];
}
