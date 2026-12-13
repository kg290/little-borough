import {iso,line,pix,poly,plane,noise} from './district-props.js';
import {sceneryOpacity} from './occlusion.js';

export const marketHall={id:'exchange',name:'Westbank Market Hall',x:-43,y:.6,w:6.2,d:5.4,door:3.05};
const windpump={x:-28.45,y:16.65};
export const westbankLights=[
  {x:marketHall.x+marketHall.door,y:marketHall.y+marketHall.d,height:24,radius:26},
  {x:marketHall.x+marketHall.door,y:marketHall.y+marketHall.d,height:78,radius:18},
  {x:windpump.x-.14,y:windpump.y+.14,height:20,radius:15}
];

export function dressWestbank({row,prop,seat,inspect,solids}){
  // The northern mews open into a common laundry yard behind the market.
  row('yardhouse',[[-43.6,-17.25,1],[-39.82,-17.25,3],[-31.75,-17.35,3],[-27.5,-17.25,1],
    [-42.6,-5.25,2],[-31.7,-5.55,1],[-27.7,-5.55,3]]);
  row('washing',[[-42.48,-12.93,1],[-27.42,-12.83,0],[-30.85,-1.51,3]]);
  row('basket',[[-38.3,-14.18,0],[-31.62,-14.61,2],[-38.73,-3.13,1],[-24.91,-2.02,0]]);
  row('tree',[[-43.52,-11.4,2],[-37.08,-11.73,1],[-31.7,-11.46,3],[-24.26,-11.9,0],
    [-43.57,-1.66,2],[-37.05,-4.77,0],[-24.23,-1.21,4]]);
  row('planter',[[-42.72,-11.72,0],[-28.87,-11.56,3],[-38.36,-1.64,2],[-43.27,7.12,1]]);
  seat('westbank-yard',-30.55,-12.63,'A line of sheets runs from one balcony to the next. You can smell the lemon soap from here.');
  inspect('westbank-laundry',-41.3,-12.22,'Check the laundry line','A line of striped aprons hangs from little brass hooks. A fish scale shines on the last one.');

  // A clear central aisle leads from the market entrance to the outdoor counters.
  row('market',[[-31.74,.36,1],[-27.58,.36,2],[-31.8,4.79,0],[-27.5,4.79,1]]);
  row('cart',[[-38.29,-5.3,1],[-28.62,2.26,0],[-42.96,18.64,1],[-29.6,30.56,0]]);
  row('board',[[-38.34,7.11,0],[-24.66,7.05,2],[-37.35,23.5,3]]);
  row('festoon',[[-31.01,3.85],[-42.86,16.87]]);
  row('clock',[[-31.56,7.05],[-24.65,30.45]]);
  inspect('westbank-take',-38.20,7.78,'Read the catch board','The crew of the blue cutter left a chalk drawing beside the weight of this morning’s catch.');
  inspect('westbank-tea',-30.4,2.35,'Smell the loose tea','A tiny polished scoop lies on a heap of tea scented with lemon and wild mint.');
  inspect('westbank-cutflowers',-26.10,2.33,'Look at the meadow flowers','Each bunch comes with a pressed leaf and a scrap of paper naming the field it grew in.');

  // Sailmakers’ square faces an old wind-powered pump on a grassy common.
  row('tree',[[-43.48,13.53,1],[-37.08,14.2,4],[-43.34,23.95,3],[-37.43,20.3,0],
    [-31.91,16.58,1],[-25.17,14.13,0],[-24.27,19.36,4],[-31.7,22.94,0],[-25.94,24.1,2]]);
  row('kiosk',[[-42.36,13.93,1],[-39.47,13.95,0]]);
  row('cafeSet',[[-41.14,18.11,0],[-39.01,21.97,1]]);
  prop('fountain',-41.15,21.44);
  prop('drinkingTap',-37.42,17.02);
  seat('westbank-splash',-42.18,23.43,'A lime-green finch skims the fountain and lands on the striped awning.');
  inspect('westbank-tiles',-41.20,22.82,'Inspect the fountain','Blue fish form a circle under the moving water. The smallest one is carved out of green bottle glass.');
  row('gardenBed',[[-31.38,15.02,2],[-27.11,15.17,0],[-31.4,20.47,3],[-27.1,20.5,1]]);
  row('iron',[[-31.56,24.19],[-30.14,24.19],[-27.43,24.19],[-26.02,24.19]]);
  row('arch',[[-30.52,23.50]]);
  seat('westbank-common',-27.32,18.02,'The great wooden wheel clicks once per turn. Raindrops roll down the copper drainpipe.');
  solids.push([windpump.x-.85,windpump.y-.85,windpump.x+.85,windpump.y+.85]);
  inspect('westbank-vane',windpump.x,windpump.y+1.38,'Look at the windpump','The fan turns a brass piston. Water trickles into the little channels between the flower beds.');

  // The service street stops short of the cargo tracks and the public pier.
  prop('yardhouse',-43.37,29.55,0);
  row('cargo',[[-38.12,30.13,2],[-43.45,33.55,0],[-37.79,35.68,4],[-32.21,33.81,1],[-27.02,30.25,4]]);
  row('crane',[[-42.88,36.78],[-37.14,37.63]]);
  row('netRack',[[-40.03,33.3],[-34.6,35.85]]);
  row('rescue',[[-41.88,38.01],[-31.79,38.12]]);
  row('quayPost',[[-43.81,38.69],[-42.20,38.69],[-38.53,38.69],[-35.65,38.69],[-32.46,38.69],[-28.34,38.69],[-25.13,38.69]]);
  prop('workboat',-37.97,40.83);
  prop('boat',-46.65,42.46,1);
  prop('shunter',-29.74,34.05,1);
  prop('switchStand',-30.6,33.49);
  seat('westbank-pier',-40.94,41.22,'The mooring rope squeaks on the bollard. A brass bell rings twice across the channel.');
  inspect('westbank-net',-39.67,34.45,'Study the fishing net','A blue wooden needle holds the last knot open. The mesh here is fine enough to catch a button.');
  inspect('westbank-crane',-41.78,37.14,'Read the crane plate','The enamel says that this tiny crane has lifted over forty thousand baskets of fish.');
  inspect('westbank-pier-post',-39.23,39.87,'Check the tide marks','A pair of copper nails marks the spring tide. There is only a handspan of dry timber above them.');
  row('beacon',[[-36.81,-10.65],[-32.1,8.01],[-36.82,12.98],[-32.14,24.7]]);
  row('lamp',[[-42.6,-10.88],[-37.17,-5.96],[-31.97,-10.77],[-24.35,-5.93],
    [-43.51,7.7],[-36.91,6.24],[-30.39,7.56],[-24.20,13.43],[-37.48,13.61],
    [-43.33,21.61],[-32.08,18.42],[-24.35,24.28],[-37.01,24.31],[-43.4,29.56],
    [-31.9,30.04],[-38.06,38.22],[-41.59,41.16],[-30.48,38.39]]);

  // Leave glimpses of back gardens through the trees beyond the end of the footpath.
  for(const x of [-46.3,-43.37,-41.14,-38.43,-31.27,-28.36,-24.84]){
    prop('tree',x,-19.51,Math.floor(noise(Math.round(x*10),4)*5),false);
    prop('iron',x,-18.32,0,false);
    if(x+2.7 < -36.36 || x> -32.64)prop('iron',x+1.35,-18.32,0,false);
  }
}

export function westbankGround(g,x,y){
  if(x< -44||x>=-24)return;
  if(y>=13&&y<25&&x>=-32){
    // Crossing walks with gently staggered flagstones and an inset brick border.
    const dx=Math.abs(x+.5-windpump.x),dy=Math.abs(y-18);
    if(dx<.99||dy<1.2){
      plane(g,x,y,1,1,0,noise(x,y)>.5?'#c9b997':'#d2c29f');
      line(g,iso(x,y+.5),iso(x+1,y+.5),'#ab9a7f');
      line(g,iso(x+.5,y),iso(x+.5,y+.5),'#b19e82');
    }
  }
  if(y>=33&&y<=37&&x<-31&&x%2===0){
    line(g,iso(x+.15,y+.86),iso(x+.85,y+.86),'#cdc6a7');
  }
}

let pump;
function pumpArtwork(){
  if(pump)return pump;
  pump=document.createElement('canvas');pump.width=96;pump.height=138;
  const c=pump.getContext('2d');c.translate(48,123);
  c.fillStyle='#37392c42';c.beginPath();c.ellipse(3,0,26,9,0,0,Math.PI*2);c.fill();
  for(let y=0;y<68;y++){
    const r=17-Math.floor(y/9);
    const band=y>56||y<11;
    pix(c,-r,-y,r*2,1,band?'#845138':'#bfad8e');
    pix(c,-r,-y,r,1,band?'#ba7452':'#f5dfb9');
    pix(c,r*.5,-y,r*.5,1,band?'#6a4432':'#958a70');
    if(y%5===0)pix(c,-r,-y,r*2,1,'#63483342');
    if(y%5===1)pix(c,-r+1,-y,r,1,'#fff4d44f');
    if(y%5===2)for(let x=-r+1+(y%10>5?3:0);x<r;x+=8)pix(c,x,-y-2,1,4,'#65453245');
    for(const x of [-r,r-1])pix(c,x,-y,1,1,'#53392d9c');
    pix(c,-r+noise(4,y)*r,-y,3,1,'#674d3426');
  }
  for(const sign of [-1,1]){
    for(const step of [0,1,2]){
      line(c,[sign*20,-48+step],[sign*13,-36+step],step?'#794f30':'#d99250');
    }
  }
  for(const y of [-24,-46]){
    pix(c,-8,y,7,10,'#78583b');pix(c,-7,y+1,5,7,'#5b8f87');
    pix(c,-7,y+1,2,4,'#cee1bd');pix(c,-9,y+9,9,2,'#784e33');
    pix(c,-5,y+1,1,7,'#835338');pix(c,-7,y+5,5,1,'#70452b');pix(c,-9,y+9,9,1,'#d4925a');
  }
  // Run a narrow copper outlet into the watering trough, with an ivy-covered trellis opposite.
  pix(c,11,-49,4,43,'#593c29');pix(c,11,-48,2,39,'#bb6f44');pix(c,12,-48,1,39,'#f3c57e');
  for(let y=-44;y<-10;y+=11)pix(c,10,y,6,2,'#67503e');
  pix(c,10,-16,12,4,'#6d4833');pix(c,11,-16,10,2,'#d69b66');pix(c,19,-15,3,5,'#996344');
  pix(c,12,-5,17,8,'#684636');pix(c,13,-4,15,5,'#b27c4c');pix(c,13,-5,15,2,'#91c4ac');
  for(let x=14;x<28;x+=4)pix(c,x,0,1,2,'#885231');
  pix(c,-20,-44,3,42,'#715039');
  for(let i=0;i<60;i++){
    const x=-22+noise(i,4)*10,y=-3-noise(i,5)*35;
    pix(c,x,y,3,3,'#46602e');pix(c,x-1,y-1,3,2,i%2?'#768c38':'#87984c');
    if(i%6===0)pix(c,x,y-1,2,2,'#e89668');
  }
  pix(c,-24,-52,48,4,'#594936');pix(c,-23,-52,46,1,'#ce9160');
  for(let x=-21;x<=21;x+=6)pix(c,x,-61,1,9,'#4d695e');
  pix(c,-23,-61,46,1,'#44675f');
  poly(c,[[-18,-67],[0,-94],[18,-67]],'#315b51');
  poly(c,[[-18,-67],[0,-94],[5,-67]],'#659984');
  for(let y=-71;y>=-93;y-=4){
    const r=(-94-y)*-.65;
    pix(c,-r,y,r*2,1,'#283a396b');pix(c,-r+1,y+1,r,1,'#9fc487a0');
  }
  pix(c,-2,-96,4,6,'#b57e3d');pix(c,-17,-68,36,2,'#3b4a3f');
  return pump;
}

export function windpumpLayer(project,state){
  const {x,y}=windpump,[u,v]=project(x,y);
  const depth=x+y,image=pumpArtwork();
  return {depth,draw(g){
    const left=Math.round(u)-48,top=Math.round(v)-123,p=state.player;
    g.save();
    if(p&&depth>p.x+p.y+.03){
      const [a,b]=project(p.x,p.y,32);
      g.globalAlpha*=sceneryOpacity(image,a-left,b-top);
    }
    g.drawImage(image,left,top);
    if(state.time>=18.5||state.time<6){
      for(const offset of [-46,-24]){
        for(const x of [-7,-4])pix(g,u+x,v+offset+1,2,4,'#ffdf91');
      }
    }
    const phase=state.reduced?0:(state.t||0)*4%1;
    pix(g,u+20,v-10+phase*4,1,3,'#bbdfc3');
    pix(g,u+18-phase*3,v-5,2+phase*5,1,'#e2f4de');
    const hub=[Math.round(u)-4,Math.round(v)-72];
    for(let i=0;i<6;i++){
      const a=(state.reduced ? .17 : (state.t||0)*.43)+i*Math.PI/3;
      const tip=(distance,cross)=>[hub[0]+Math.cos(a)*distance-Math.sin(a)*cross,
        hub[1]+Math.sin(a)*distance+Math.cos(a)*cross];
      poly(g,[tip(11,-1),tip(39,-6),tip(39,6),tip(11,1)],'#634732');
      poly(g,[tip(13,0),tip(37,-4),tip(37,4)],i%2?'#fae9bb':'#e7c584');
      line(g,tip(0,0),tip(39,-5),'#714e32');
      line(g,tip(0,0),tip(38,-4),'#ba7142');
      for(let k=17;k<38;k+=5)line(g,tip(k,-k*.13),tip(k,k*.13),'#8f5137');
    }
    pix(g,hub[0]-4,hub[1]-4,9,9,'#724a2f');pix(g,hub[0]-3,hub[1]-3,6,6,'#d4a157');
    g.restore();
  }};
}
