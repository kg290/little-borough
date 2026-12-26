import {drawGreen} from './baner-green.js';
import {drawVehicle} from './baner-roads.js';
import {drawPerson} from './baner-people.js';
import {eastMarket} from './baner-market.js';
import {westBlock} from './baner-west.js';
import {eastBlock} from './baner-east.js';
import {plazaBlock} from './baner-plaza.js';
import {diningBlock} from './baner-dining.js';
import {sumatiLane} from './baner-sumati-lane.js';
import {courtLife} from './baner-court.js';
import {blockLife} from './baner-blocks.js';
import {shrineLife} from './baner-shrines.js';
import {rearLife} from './baner-rear-art.js';
import {streetBoards,registerBoard} from './baner-core-boards.js';

// West verge of the lane behind Amar. Anchor positions follow the February
// street views and the bends of way 103404832. Distances are approximate.
function rects(c){
  return (x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
}

function coffee(c,night,t){
  const r=rects(c);
  r(-23,-2,45,6,'#345135');r(-22,-2,44,4,'#638142');
  for(let i=0;i<19;i++)r(i*2-18,i%3-1,1,1,'#a9bb64');
  r(-20,-30,40,30,'#173330');r(-19,-29,38,27,'#236251');
  for(let i=-18;i<19;i+=3)r(i,-9,1,8,'#13443e');
  r(-18,-23,36,13,'#151e22');r(-17,-22,34,11,night>.25?'#855736':'#483735');
  r(-16,-20,11,1,'#875f3c');r(-16,-16,11,1,'#875f3c');
  for(let i=0;i<4;i++)r(-16+3*i,-19,2,3,['#6b9a78','#fbd693','#cd7640','#a6b7b5'][i]);
  r(-15,-14,6,4,'#a7ab9d');r(-14,-13,4,2,'#434f4e');r(-7,-12,2,2,'#fdf7cf');
  r(-1,-19,18,9,'#9dbec2');r(0,-18,16,8,'#27444a');
  for(const y of [-16,-12]){
    for(let x=1;x<=13;x+=4){r(x,y,3,2,'#cf8145');r(x+1,y-1,2,1,'#ffce84');}
    r(-1,y+2,18,1,'#bdd6cd');
  }
  r(1,-18,1,8,'#fff8d95a');r(8,-18,1,8,'#dbe2d3');
  r(-21,-10,42,2,'#191f21');r(-21,-10,42,1,'#bd9361');
  r(-19,-24,38,2,'#172b26');r(-16,-23,32,1,night>.25?'#fff9b8':'#d7cfac');
  r(-21,-31,42,7,'#eef0dc');r(-22,-32,44,1,'#fcc544');
  r(-20,-33,41,1,'#d69d39');r(-17,-34,37,1,'#2e624f');
  r(-19,-29,5,3,'#39724e');r(-14,-29,1,2,'#39724e');r(-18,-30,1,1,'#9b6436');
  r(-20,-26,7,1,'#315d46');
  c.fillStyle='#175738';c.font='bold 6px Arial,sans-serif';c.textAlign='center';
  c.fillText('NATURAL',4,-25,30);
  // A scalloped canvas shade and two steam trails above the service hatch.
  for(let i=0;i<11;i++){
    const x=-22+i*4;
    r(x,-24,4,3,i%2?'#dcb672':'#428166');
    r(x+.5,-21,3,1,i%2?'#976538':'#245143');
    r(x,-24,4,1,i%2?'#ffecaf':'#77ac85');
  }
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
    const phase=(t*4.6+j*2.35+i*2.13)%7;
    r(-12+4*i+Math.round(Math.sin(phase+t)),Math.round(-14-phase),1,2,'#fff4ce91');
  }
}

function fruit(c){
  const r=rects(c);
  for(const x of [-8,8]){
    r(x-1,-9,2,7,'#3e3228');
    for(const [radius,ink] of [[4,'#221f1a'],[3,'#bc9767'],[2.4,'#504133']]){
      c.beginPath();c.arc(x,-4,radius,0,Math.PI*2);c.fillStyle=ink;c.fill();
    }
    for(let i=0;i<8;i++)r(x+Math.round(Math.sin(i*.785)*2),-4+Math.round(Math.cos(i*.785)*2),1,1,'#ceb180');
    r(x-1,-5,2,2,'#e0cba3');
  }
  r(-15,-10,32,2,'#5a3621');r(-14,-10,30,1,'#d29554');
  for(const x of [-14,-4,6]){
    r(x,-15,9,5,'#724029');r(x+1,-13,7,2,'#bc874c');
    for(let i=0;i<5;i++){
      const y=i>2?-17:-15,u=i>2?x+2+(i-3)*3:x+i*3;
      r(u,y,3,2,'#bf9c52');r(u,y-1,2,2,'#f5d78e');
      r(u+1,y-1,1,1,'#fff3c2');
    }
    r(x,-13,9,1,'#deb16c');r(x+4,-13,1,3,'#87532c');
  }
}

// The red frame and tied cover beside the Golden Empire landing are
// visible from Baner Road. There is no legible shop name on this cart.
function coveredCart(c){
  const r=rects(c);
  for(const x of [-9,8]){
    r(x-2,-6,4,6,'#242428');r(x-1,-5,2,4,'#88857b');
    r(x,-25,1,19,'#8e3427');r(x+1,-24,1,17,'#d56947');
  }
  r(-13,-26,26,3,'#8c3123');r(-12,-26,24,1,'#f37548');
  r(-11,-23,22,1,'#642e26');r(-10,-22,20,5,'#352621b5');
  r(-12,-16,24,12,'#822e28');r(-11,-15,22,9,'#c44a37');
  r(-11,-17,22,10,'#b3afa1');r(-10,-17,20,8,'#e1dac8');
  for(let x=-9;x<11;x+=4)r(x,-16,1,6+(x&2),'#faf4df');
  r(-12,-14,24,1,'#9b7652');r(-12,-6,24,1,'#e3663e');
}

function pickup(c,street){
  const r=rects(c);
  if(!street)c.scale(-1,1);
  r(-23,-5,47,4,'#373639');
  for(const x of [-15,14]){
    for(const [rad,ink] of [[4,'#252529'],[2.4,'#aaa9a0'],[1,'#55545a']]){
      c.fillStyle=ink;c.beginPath();c.arc(x,-4,rad,0,7);c.fill();
    }
  }
  r(-24,-15,16,10,'#d6d6ca');r(-22,-20,14,8,'#ede8d8');
  r(-19,-22,12,3,'#fffbed');r(-23,-15,16,1,'#fffbed');
  r(-21,-18,11,6,'#30434b');r(-20,-18,8,4,'#7e9ca1');r(-18,-18,3,6,'#a7b9b5');
  r(-22,-16,2,5,'#2a4148');r(-10,-12,2,1,'#2b2b2c');
  r(-25,-8,3,2,'#f3ba41');r(-25,-5,6,1,'#686967');r(-24,-10,16,1,'#df9b38');
  r(-7,-19,2,14,'#a1a3a1');r(-6,-15,30,8,'#684c4b');
  // Knots and crossing mesh highlights break up the stacked onion sacks.
  for(let i=0;i<7;i++){
    const x=i<3?-3+8*i:-6+7*(i-3),y=i<3?-21+i%2:-16;
    r(x+2,y-2,2,2,'#eb7948');r(x,y+1,7,6,'#782e41');r(x+1,y,5,6,'#b94045');
    for(let j=1;j<6;j++){r(x+j,y+j-1,1,1,'#f68557');r(x+j,y+6-j,1,1,'#da6351');}
  }
  r(-6,-11,30,6,'#c9c9c0');r(-6,-11,30,1,'#fff4d9');r(-6,-7,30,1,'#858987');
  for(let x=-6;x<24;x+=7){r(x,-12,1,7,'#8d8d89');r(x+1,-12,1,7,'#eee9db');}
  r(22,-6,2,2,'#bd432c');
}

export function vendors(c,point,s,add,visible){
  // Fit the local pixel panels to the kerb line in both camera projections.
  function panel(x,y,width,paint,dx=-.31,dy=1,height=0,guideId,cover){
    if(!visible(x,y,86))return;
    add(x,y,()=>{
      const a=point(x,y),top=point(x,y,1),k=(a[1]-top[1])/10;
      if(k<.12||a[2]<5)return;
      const end=point(x+dx,y+dy);
      // Keep the sign legible when looking back from the opposite pavement.
      const dir=end[0]<a[0]?-1:1;
      c.save();
      // Look along the panel at the player's column. The kiosk and fence
      // should fade from behind without dimming the open service side.
      if(height&&s.screen&&!s.selfie){
        const [px,py]=s.screen,span=end[0]-a[0],u=px-a[0];
        if(Math.abs(u)<Math.abs(span)*width/20+5*k){
          const base=a[1]+(Math.abs(span)>.01?u/span*(end[1]-a[1]):0);
          if(base>py&&base-height*k<py+3*k)c.globalAlpha*=.14;
        }
      }
      cover?.(a,end,k);
      c.translate(Math.round(a[0]),Math.round(a[1]));
      c.transform(dir*(end[0]-a[0])/10,dir*(end[1]-a[1])/10,0,k,0,0);
      c.fillStyle='#1f242b4d';c.beginPath();c.ellipse(0,0,width*.54,2.5,0,0,7);c.fill();
      paint(c,dir>0);
      if(guideId&&add.sign&&c.globalAlpha>.5)registerBoard(add,guideId,a,end,width,height,k);
      c.restore();
    },true);
  }
  function sprite(x,y,draw,pad=55){
    if(!visible(x,y,pad))return;
    const [u,v]=point(x,y);
    add(x,y,()=>{c.save();c.translate(Math.round(u),Math.round(v));c.scale(.69,.69);draw();c.restore();});
  }
  eastMarket(c,point,s,add,visible,panel,sprite);
  westBlock(c,point,s,add,visible,panel,sprite);
  eastBlock(c,point,s,add,visible,panel,sprite);
  plazaBlock(c,point,s,add,visible,panel,sprite);
  diningBlock(c,point,s,add,visible,panel,sprite);
  sumatiLane(c,point,s,add,visible,panel,sprite);
  courtLife(c,point,s,add,visible,panel,sprite);
  blockLife(c,point,s,add,visible,panel,sprite);
  shrineLife(c,point,s,add,visible,sprite);
  rearLife(c,point,s,add,visible,panel,sprite);
  streetBoards(c,point,s,add,visible,panel);
  panel(-26.5,47.5,26,coveredCart,.9,.44);
  if(!visible(-29,-80,410))return;
  for(let i=0;i<5;i++){
    panel(-26.6+i*.78,-102-i*2.5,26,g=>{
      const r=rects(g);
      r(-13,-24,26,24,'#266852');
      for(let x=-13;x<13;x+=3){r(x,-24,1,24,'#448761');r(x+1,-24,1,24,'#195043');}
      r(-13,-23,26,1,'#6b9575');r(-13,-4,26,2,'#25513d');
    },-.31,1,24);
  }
  panel(-25.1,-99,44,g=>coffee(g,s.night,s.reduced?0:s.t||0),-.31,1,34,'local-cafe-natural');
  panel(-24.3,-96.55,14,g=>{
    const r=rects(g);
    r(-6,-13,1.5,13,'#684225');r(4.5,-13,1.5,13,'#684225');
    r(-7,-14,14,12,'#cf9558');r(-6,-13,12,10,'#1d4337');
    g.textAlign='center';g.font='bold 5px "Nirmala UI",Arial,sans-serif';
    g.fillStyle='#fff0c2';g.fillText('कॉफी',0,-8,11);g.fillText('COFFEE',0,-4,11);
  },-.31,1,14,'local-cafe-natural');
  add.light?.(-24,-99,4,'#ffc97a',.56);
  add.light?.(-36.74,-74.4,2.7,'#ffc375',.61);
  panel(-23.2,-105,31,fruit);
  for(const [x,y] of [[-24.75,-101.6],[-26.2,-96.5]])sprite(x,y,()=>drawGreen(c,8,'pot',s.night));
  for(let i=0;i<5;i++){
    const x=-30-i*.52,y=-87+i*2;
    panel(x,y,21,g=>{
      const r=rects(g);
      r(-11,-11,22,11,'#c5c3b7');r(-11,-11,22,1,'#f5efde');r(-11,-2,22,2,'#777d78');
    });
    sprite(x,y,()=>{c.translate(0,-16);drawGreen(c,i+2,'pot',s.night);});
  }
  panel(-28.4,-84,48,pickup);
  // Keep the crossing and both ends of the Biz Bay arcade clear.
  for(const [x,y,dx,kind,id] of [[-36.65,-69.1,.153,'auto',2],[-37.8,-62.25,.153,'car',0],[-37.6,-48,.16,'auto',4]]){
    if(add.vehicle)add.vehicle(x,y,dx,-1,kind,id);
    else if(visible(x,y,60))add(x,y,()=>drawVehicle(c,point,x,y,dx,-1,kind,id));
  }
  for(const [x,y,variant] of [[-24.8,-103,1],[-27,-96,4],[-36.8,-59,3]]){
    sprite(x,y,()=>drawPerson(c,[0,0],{kind:'neighbor',variant,fx:1,fy:.3,t:s.t,reduced:s.reduced,umbrella:s.rain}));
  }
}
