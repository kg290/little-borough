import test from 'node:test';
import assert from 'node:assert/strict';
import {empireFacade} from '../dist/baner-empire.js';
import {bizBayFacade} from '../dist/baner-bizbay.js';

const empire=1379102888,ellora=652379168;
function draw(id,edge,w,h,night=0,front=false){
  const signs=new Map(),panels=[];
  const g={
    fillRect(x,y,a,d){panels.push([x,y,a,d,this.fillStyle]);},
    fillText(text,x,y){signs.set(text,[x,y]);}
  };
  const paint=id===ellora?bizBayFacade:empireFacade;
  const drawn=paint(g,w,h,{edge,night},{id},front);
  return {signs,panels,drawn};
}

test('Golden Empire keeps the narrower electronics bay on the east of the raised landing',()=>{
  for(const [w,h] of [[121,157],[242,314]])for(const night of [0,.5,1]){
    const {signs,panels}=draw(empire,2,w,h,night);
    const [left,y]=signs.get('SAMSUNG'),[right]=signs.get('BOSCH');
    assert.ok(Math.abs(left/w-.205)<.01&&Math.abs(right/w-.705)<.01);
    assert.ok(signs.get('fina')[1]<y&&y<signs.get('DYNAMIC DISTRIBUTORS')[1]);
    assert.equal(signs.get('DYNAMIC DISTRIBUTORS')[0],left);
    assert.equal(signs.get('WOODEN STREET')[0],right);
    assert.ok(panels.every(([x,y,a,d])=>x>=0&&y>=0&&a>0&&d>0&&x+a<=w&&y+d<=h));
  }
});

test('only Wooden Street wraps onto the west side above the undercroft',()=>{
  for(const night of [0,.5,1]){
    const {signs}=draw(empire,3,278,314,night);
    assert.deepEqual([...signs.keys()],['Wooden Street','वुडनस्ट्रीट']);
    assert.ok(signs.get('Wooden Street')[1]<signs.get('वुडनस्ट्रीट')[1]);
    for(const edge of [0,1])assert.equal(draw(empire,edge,238,314,night).signs.size,0);
  }
  assert.ok(draw(empire,undefined,77,100).signs.has('SAMSUNG'));
  assert.equal(draw(empire,undefined,49,100,0,true).signs.size,0);
  assert.equal(draw(359567759,2,242,314).drawn,false);
});

test('Ellora’s curved corner follows the five floor bands around the narrow footprint edges',()=>{
  for(const [i,w] of [10,8,8,6,5,8,6,19].entries()){
    const {signs,panels}=draw(ellora,i+2,w,144);
    assert.equal(signs.size,0);
    for(let y=22;y<=110;y+=22){
      assert.ok(panels.some(([x,top,a,d])=>x===0&&top===y&&a===w&&d===1),String(i+2));
    }
  }
});
