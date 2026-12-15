// The same light-to-shadow relationship is used on the street and in portraits.
// Five colours per ramp, from the outline to the sunlit edge.
const lagoon=['#102f36','#1b4d51','#28716d','#45938a','#81beaa'];
const coral=['#4b2329','#812d34','#b84f45','#d87c59','#ffb167'];
const saffron=['#542834','#a55020','#dc8026','#f5ad31','#ffe180'];
const blue=['#1a243e','#213c6b','#345caa','#548edd','#97d2ff'];
const rose=['#521e41','#8a3050','#c94a68','#ed7685','#ffb193'];
const mint=['#11383e','#176259','#249677','#5fc39a','#b1ebbc'];
const lilac=['#322143','#533367','#8153af','#aa84dc','#e5befb'];
const cherry=['#431a30','#89242f','#c73932','#f0563e','#ffa361'];
const orange=['#61242b','#a23a23','#dd5a22','#f7893c','#ffca69'];
const ivory=['#463c41','#96776a','#c9a995','#efdab1','#fff4d1'];
const espresso=['#171724','#27202b','#442b2d','#684137','#9e644b'];
const ink=['#131525','#202136','#343652','#504f6b','#8288aa'];
const auburn=['#271728','#431c27','#6a2b32','#9d4535','#e0804c'];
const honey=['#56282b','#8c4731','#b76540','#e59a63','#ffc68c'];
const walnut=['#351e2a','#603027','#8a4230','#b66541','#e59863'];
const umber=['#321c24','#4e2825','#75382b','#995136','#cf8058'];
const sand=['#723630','#a75e43','#d4865a','#f2ae77','#ffda9a'];

export const avatars=[
  {id:'scout',label:'Scout',detail:'Coral cap and teal jacket',skin:honey,coat:lagoon,accent:coral,hair:espresso},
  {id:'bloom',label:'Bloom',detail:'Jasmine bun and rose kurta',skin:walnut,coat:rose,accent:ivory,hair:espresso},
  {id:'monsoon',label:'Monsoon',detail:'Dark curls and yellow headphones',skin:umber,coat:blue,accent:saffron,hair:ink},
  {id:'mint',label:'Mint',detail:'Short bob and round glasses',skin:sand,coat:mint,accent:ivory,hair:ink},
  {id:'sunny',label:'Sunny',detail:'Blue turban and saffron jacket',skin:honey,coat:saffron,accent:blue,hair:espresso},
  {id:'dusk',label:'Dusk',detail:'High ponytail and lilac hoodie',skin:umber,coat:lilac,accent:mint,hair:espresso},
  {id:'ember',label:'Ember',detail:'Swept hair and varsity jacket',skin:walnut,coat:orange,accent:ivory,hair:ink},
  {id:'cherry',label:'Cherry',detail:'Long braids and gold clips',skin:sand,coat:cherry,accent:saffron,hair:auburn}
];
const byId=new Map(avatars.map(avatar=>[avatar.id,avatar]));
export const getAvatar=id=>byId.get(id);
export const jacket=(avatar,outfit)=>outfit==='teal'?lagoon:outfit==='gold'?saffron:outfit==='violet'?lilac:avatar.coat;
