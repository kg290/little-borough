import test from 'node:test';
import assert from 'node:assert/strict';
import {menuLines,compareMenu} from '../scripts/baner-menu.mjs';
import {guideSnapshot} from '../scripts/baner-guide-snapshot.mjs';

test('menu scans keep the named serving, price and explicit section together',()=>{
  const rows=menuLines('VEGET ARI AN o\nMasala dosa ........ ₹ 125\nTea (2 cups)   Rs. 90/-\nBun maska  60.00\nNON VEGETARIAN\nChicken roll  ₹1,150\nGovt taxes 10%\n');
  assert.deepEqual(rows,[
    {name:'Masala dosa',price:125,veg:true},{name:'Tea (2 cups)',price:90,veg:true},
    {name:'Bun maska',price:60,veg:true},{name:'Chicken roll',price:1150,veg:false}
  ]);
});
test('OCR separates multiple prices and arbitrary quantities from single-price dishes',()=>{
  assert.deepEqual(menuLines('Veg / Paneer 550/570\nPizza 6/9 inch 110 240\n₹ 340\nAddress 411045\nHot Coffee 110\n'),[{name:'Hot Coffee',price:110}]);
});
test('a branch comparison flags changed prices without inventing new menus',()=>{
  const result=compareMenu({dishes:[{name:'Café latte',price:170},{name:'Tea',price:90}]},menuLines('Cafe Latte 180\nTonic 160\nTea 90'));
  assert.deepEqual(result,[{name:'Cafe Latte',price:180,previous:170},{name:'Tonic',price:160}]);
});
test('card prices with paise and numbered dishes stay exact without merging multiple prices',()=>{
  assert.deepEqual(menuLines('Chicken 65  ₹180\nDosa   207.90\nFried rice 110 160\nDinner 1,123.45/-'),[
    {name:'Chicken 65',price:180},{name:'Dosa',price:207.9},{name:'Dinner',price:1123.45}
  ]);
});
test('an existing price in either edition is a match when checking a scan',()=>{
  const p=guideSnapshot().guide.byId.get('local-upsouth');
  for(const amount of [120,189])assert.deepEqual(compareMenu(p,menuLines('Ghee plain dosa '+amount)),[]);
  assert.deepEqual(compareMenu(p,menuLines('Ghee plain dosa 140')),[{
    name:'Ghee plain dosa',price:140,previous:[189,120]
  }]);
});
