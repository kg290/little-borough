import {surface,cache} from './baner-canvas.js';
import {bypassPosition} from './baner-bypass.js';
import {blockProps,boundaries,label,lights,line,rect} from './baner-west.js';

// First and fourth edges in baner-highway.js, with a distance out from the
// glass in metres. Keep the paved court, hedge and entrances on the same axis.
const westside=(u,d)=>[-446.5+27.3*u-.585*d,-246.8+19.7*u+.811*d];
const tech=(u,d)=>[-452.2-51.2*u+.5155*d,-200-30.8*u-.857*d];
const kerbs=[
  [westside(.12,10.4),westside(1,10.4),'parapet'],
  [westside(1,10.4),[-417,-215],'parapet'],
  [[-405,-213.1],[-390,-211.9],'parapet'],
  [tech(.04,4.7),tech(.176,4.7),'planter'],
  [tech(.43,4.5),tech(.82,4.1),'planter'],
  [[-505.2,-266.6],[-494.9,-260.6],'parapet'],
  [[-490.8,-258.3],[-487,-256.1],'parapet']
];
const resort=[
  [[-512.9,-237],[-535.2,-250],'resort'],
  [[-550.8,-260.6],[-564.4,-266.3],'resort']
];
// The Academy boundary and the wall to the left of the Darshan driveway
// stop on either side of the small corrugated roadside shelter.
const academy=[
  [[-594.7,-318.9],[-577.2,-306.3],'academy'],
  [[-577.2,-306.3],[-568.65,-301.3],'academy'],
  [[-560.25,-296.1],[-534.4,-281.6],'academy']
];
const granite=[[-466.2,-245.3],[-457.1,-239.8],'granite'];
const rim=(s,side)=>bypassPosition(s,13.35*side);
const wings=[[-20,30,-1],[65,102.05,-1],[102.05,125,-1],[-20,55,1],[95,125,1]]
  .map(([from,to,side])=>[rim(from,side),rim(to,side),'wing',from,to]);
const bridgeHeight=s=>5.8-7*Math.max(0,-s,s-102.05)/94;
// Both highway decks and the road underneath share a 2D route graph. Do
// not block the elevated lanes at the two painted cross sections.
export const highwayWalls=[...kerbs,...resort,...academy,granite,...wings];
export const highwayVerge=(x,y)=>x>=-698&&x<=-366&&(
  x< -590&&Math.abs(y-.485*x+15)<28||
  x>=-590&&x< -432&&Math.abs(y-.584*x-46)<27||
  x>=-432&&x< -366&&y> -242&&y< -148);

export function highwayGround(view,path,slab){
  if(view.left> -336||view.right< -600||view.top> -151||view.bottom< -320)return;
  if(view.left< -505){
    for(const [a,b] of academy){
      const c=[b[0]-1.4,b[1]+2.2],d=[a[0]-1.4,a[1]+2.2];
      path(a,b,c,d,3,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])),'#b0957f');
    }
    path([-528.2,-277.8],[-512.3,-276.4],[-516.5,-268.3],[-529.9,-276.2],6,15,'#a99b84');
  }
  if(view.left< -448){
    path(tech(0,0),tech(1,0),tech(1,1.19),tech(0,1.19),2,55,'#978d80');
    path(tech(0,3.64),tech(.96,3.64),tech(.96,5.43),tech(0,6.43),3,54,'#ab9d8b');
    for(const [l,r] of [[.028,.183],[.416,.84]])
      slab(tech(l,3.8),tech(r,3.8),tech(r,4.9),tech(l,4.9),'#676a42');
    path([-516.4,-238.7],[-535.3,-249.9],[-533.8,-252.8],[-514.6,-241.6],3,22,'#b09f86');
    path([-506,-265.9],[-487.7,-255.2],[-488.9,-253.1],[-507.1,-263.6],3,22,'#b89b89');
  }
  if(view.right< -474)return;
  path(westside(.08,6.3),westside(1,4.3),westside(1,10.4),westside(.08,10.4),5,28,'#a59b87');
  for(const d of [0,.42,.84,1.26]){
    slab(westside(.04,d),westside(.3,d),westside(.3,d+.23),westside(.04,d+.23),'#6a645e');
  }
  path([-405,-223],[-388,-221.5],[-389,-213.8],[-406,-215],6,18,'#a8a095');
  path([-368,-172.3],[-340,-170],[-340,-164.9],[-368,-168.5],5,24,'#ab9e8f');
  path([-372,-195],[-363,-194.2],[-367.6,-181.4],[-373.6,-182],10,7,'#9d978e');
  path([-373.6,-182],[-367.6,-181.4],[-368.1,-170],[-375.1,-170.6],9,6,'#aea08f');
}

// The two underpass paintings have different backgrounds, a shared kerb and
// a procession of racing cyclists. Keep the brushwork in a small cached strip.
const paintings=cache(800000);
function race(g,x,y,jersey,i){
  const tire='#313748',skin='#d8a477';
  const stroke=(u,v,a,b,c,k=1)=>line(g,[x+u,y+v],[x+a,y+b],c,k);
  const disk=(u,v,r,color,ring=false)=>{
    g.beginPath();g.arc(x+u,y+v,r,0,Math.PI*2);
    if(ring){g.strokeStyle=color;g.lineWidth=1.5;g.stroke();}
    else{g.fillStyle=color;g.fill();}
  };
  for(const wheel of [-13,14]){
    disk(wheel,0,9,tire,true);disk(wheel,0,1.4,'#383c40');
    for(let j=0;j<6;j++)stroke(wheel,0,wheel+8*Math.sin(j*1.047),8*Math.cos(j*1.047),'#f5f1d9a8',.63);
  }
  for(const l of [[-13,0,-5,-12],[-13,0,0,0],[-5,-12,0,0],[-5,-12,9,-11],[0,0,9,-11],[9,-11,14,0]])
    stroke(...l,i%2?'#b24139':'#2a628f',1.8);
  stroke(-7,-13,-3,-13,tire,2);
  stroke(10,-10,8,-14,tire);stroke(8,-14,13,-14,tire);
  const ankle=i%2?3:-3;
  stroke(-6,-15,1,-10,'#333850',5);stroke(1,-10,-2,ankle,skin,3);stroke(-2,ankle,2,ankle,tire,2);
  stroke(-7,-17,2,-24,jersey,8);stroke(-6,-15,-1,-19,'#efc254',1.5);
  stroke(3,-22,8,-16,skin,3);stroke(8,-16,13,-14,skin,2);
  disk(6,-25,4,skin);stroke(5,-25,10,-24,tire,1.6);
  stroke(2,-29,10,-27,jersey,4);stroke(1,-29,10,-28,'#ffffd9',1);
}
function mural(speed,night){
  return paintings(speed*10+Math.round(night*3),()=>{
    const im=surface(720,108),g=im.getContext('2d'),r=rect(g);
    const shape=(color,...points)=>{
      g.fillStyle=color;g.beginPath();
      for(const [x,y] of points)g.lineTo(x,y);
      g.closePath();g.fill();
    };
    r(0,0,720,100,speed?'#6cb5d0':'#accadd');
    if(speed){
      for(let x=-400;x<730;x+=164){
        for(const [v,col] of [[0,'#d44539'],[29,'#f5e7c9'],[58,'#234989'],[87,'#e5ae36'],[112,'#f67d31']])
          shape(col,[x+v,0],[x+v+24,0],[x+v+298,97],[x+v+276,97]);
      }
      // Silhouettes along the high stripe, bent at the hips and elbows.
      for(let j=0;j<6;j++){
        const x=76+j*111,y=14+j%2*8;
        g.fillStyle='#192632';g.beginPath();g.arc(x+4,y,3.7,0,7);g.fill();
        for(const [a,b,d,e] of [[3,5,-3,13],[2,6,-6,6],[-6,6,-9,j%2?1:10],[3,6,10,j%2?7:1],
          [-3,12,-11,18],[-11,18,-17,15],[-3,13,5,17],[5,17,3,23]])line(g,[x+a,y+b],[x+d,y+e],'#192632',3.4);
      }
    }else{
      for(let j=0;j<13;j++){
        const x=j*63-32,y=29+Math.round(Math.cos(j*2.22)*7);
        shape('#708e9e',[x-30,61],[x+36,y],[x+91,61]);
        shape('#91abba',[x+36,y],[x+56,61],[x+45,51],[x+31,56]);
        shape('#728b79',[x-16,62],[x+34,53],[x+68,62]);
        const u=x+5,t=9+j%3*5;
        if(j%3){
          r(u,t,32,3,'#efecd7');r(u+7,t-3,14,4,'#f2efdb');r(u+18,t-2,9,2,'#fff9e7');
        }else for(let k=0;k<4;k++){
          const l=u+k*13,m=t+k%3*4;
          shape('#284851',[l-4,m-2],[l,m],[l+5,m-3],[l,m+2]);
        }
      }
      r(0,60,720,40,'#9c9587');r(0,80,720,2,'#f8edd6');
    }
    for(let x=0;x<720;x+=4){
      r(x,96-x%5,5,5,x%3?'#718841':'#5a7448');
      if(!speed)r(x,60-x%3,5,2,x%3?'#576644':'#8b9446');
    }
    for(let i=0;i<8;i++)race(g,112+i*80,80+(i%3)*2,['#ad3b35','#254f85','#e2943a','#924b84'][i%4],i);
    if(speed)r(0,38,84,53,'#e8e6d8');
    label(g,'PUNE',43,51,69,19,'#d96036');label(g,'GRAND',42,66,60,13,'#434779');label(g,'TOUR',42,80,60,14,'#384877');
    for(let x=0;x<720;x+=12)r(x,97,12,11,x%24?'#dab245':'#383d40');
    for(let i=0;i<720;i+=48)r(i,0,1,97,'#51444426');
    const shade=g.createLinearGradient(0,0,0,92);
    shade.addColorStop(0,'#17243c63');shade.addColorStop(.6,'#15223400');shade.addColorStop(1,'#1621382b');
    r(0,0,720,108,shade);if(night>.16)r(0,0,720,108,'rgba(21,28,56,'+Math.round(night*3)*.15+')');
    return im;
  });
}

function bridge(c,p,s,add,visible,depth){
  if(!visible(-648,-335,570))return;
  const night=s.night||0;
  function strip(a,b,n,draw){
    const dx=(b[0]-a[0])/n,dy=(b[1]-a[1])/n;
    for(let j=0;j<n;j++){
      const x=a[0]+j*dx,y=a[1]+j*dy,u=x+dx*.5,v=y+dy*.5;
      if(!visible(u,v,58))continue;
      const d=p(u,v)[2];
      if(depth&&(d<depth*.45||d>148))continue;
      const at=(t,h)=>p(x+t*dx,y+t*dy,h);
      add(u,v,()=>{
        if(depth&&d<depth-1)c.globalAlpha*=Math.min(1,.15+Math.abs(p(u,v)[0]-s.screen[0])/140);
        draw(at,j);
      },true);
    }
  }
  for(const [a,b,,l,r] of wings){
    const n=Math.ceil((r-l)/3);
    strip(a,b,n,(at,j)=>{
      const h=t=>bridgeHeight(l+(j+t)*(r-l)/n);
      const fill=(low,high,col)=>{
        c.fillStyle=col;c.beginPath();
        for(const [t,f] of [[0,low],[1,low],[1,high],[0,high]])c.lineTo(...at(t,h(t)*f).slice(0,2));
        c.closePath();c.fill();c.lineWidth=.8;c.strokeStyle=col;c.stroke();
      };
      fill(0,1,night>.4?'#354155':j%2?'#7d9195':'#899da3');
      fill(.81,1,'#22324249');fill(0,.074,'#514942');
      line(c,at(0,.1),at(0,h(0)),'#41445061');
      line(c,at(0,h(0)*.46),at(1,h(1)*.46),'#e4ddc743');
    });
  }
  // Slice the mural in depth so a bus passing under the bridge can hide
  // part of a rider. Project the top edge and bottom edge independently.
  for(const [a,b,speed] of [[rim(30,-1),rim(55,1),false],[rim(95,1),rim(65,-1),true]]){
    strip(a,b,40,(at,j)=>{
      const [x,y]=at(0,5.8),[u,v]=at(1,5.8),scale=(at(.5,0)[1]-at(.5,5.8)[1])/108;
      if(u-x<.1)return;
      c.save();c.transform((u-x)/18,(v-y)/18,0,scale,x,y);
      c.drawImage(mural(speed,night),j*18,0,18,108,-.24,0,18.5,108);c.restore();
    });
  }
}

function monument(g){
  const r=rect(g);
  r(-53,-31,106,31,'#4b4849');r(-53,-2,106,2,'#2c2c32');
  for(let i=-51;i<51;i+=13)r(i,-31,1,29,'#96a4ab46');
  for(const x of [-6,-3,0,3,6])r(x,-29,1,19,'#ac9166');
  for(const y of [-29,-19,-10])r(-5,y,y===-10?7:11,1,'#d3b988');
  label(g,'AMAR BUSINESS PARK',0,-6,76,6,'#e5c69c');
}
function shelter(g,ad){
  const r=rect(g);
  r(-29,-23,58,15,'#acaca38a');r(-29,-22,58,2,'#5f574a');
  for(let j=0;j<36;j++)r(-29+j*11%54,-20+j*17%11,3,2,j%2?'#696c7078':'#d9d3bfcc');
  for(const u of [-30,-12,12,29]){
    r(u,-26,2,26,'#544947');r(u,-19,1,19,'#c9bfaa');
  }
  r(-26,-6,53,2,'#615c4e');r(-25,-7,52,1,'#ded7c4');
  r(-33,-35,66,12,'#413935');r(-32,-35,64,10,ad?'#e8e4d9':'#b13331');
  if(ad){
    r(9,-35,23,10,'#c8422d');label(g,'Reliance',20,-32,20,5,'#fff9e0');label(g,'digital',20,-27,20,5,'#b7e6ff');
    label(g,'60%',-16,-29,25,9,'#33333c');
  }else{
    r(-32,-35,21,10,'#26252d');label(g,'SADANAND',-21,-30,18,5,'#e9ddce');
    for(const x of [-6,18,23]){r(x,-34,5,8,'#a6bccc');r(x+1,-33,2,2,'#17202a');}
  }
}

function screenWall(g){
  const r=rect(g);
  r(-11,-16,22,12,'#6a352c');r(-11,-7,22,7,'#d6d1c5');r(-11,-2,22,2,'#4b4442');
  for(let x=-10;x<11;x+=2)r(x,-16,1,9,'#803d33');
  r(8,-18,3,17,'#dedad2');r(7,-19,5,2,'#a39989');
}

// White hoarding on a single column above the shelter. Draw a high-rise
// against an oversized compass, as seen approaching the underpass.
function hoarding(g){
  const r=rect(g);
  r(-6,-53,12,53,'#939291');r(-5,-46,6,46,'#b4aba2');r(3,-46,3,46,'#6b696a');
  r(-51,-144,102,102,'#716967');r(-50,-144,100,100,'#ede6d9');
  r(-45,-138,90,88,'#d9d0c1');
  const disk=(radius,ink)=>{
    g.fillStyle=ink;g.beginPath();g.arc(-14,-97,radius,0,Math.PI*2);g.fill();
  };
  disk(22,'#926349');disk(20,'#d8b18b');disk(18,'#655a51');
  for(let i=0;i<24;i++){
    const c=Math.cos(i*Math.PI/12),s=Math.sin(i*Math.PI/12),d=i%3?14:9;
    line(g,[-14+c*17,-97+s*17],[-14+c*d,-97+s*d],'#e8c896');
  }
  line(g,[-10,-113],[-18,-81],'#f7eddc',2);
  for(let i=0;i<9;i++){
    const x=-16+6*i,y=-87-i*4,h=-50-y;
    r(x,y,7,h,'#714839');r(x,y+3,4,h-3,'#87796f');
    for(let j=y+4;j< -52;j+=4)r(x,j,3,3,'#b6c1ca');
  }
  r(32,-119,7,69,'#ede3cc');r(38,-116,2,66,'#6d4738');
  for(let i=0;i<29;i++)r(-45+3*i,-55-(i*5%7),3,5+i*5%7,i%2?'#484738':'#63543a');
  for(const x of [-34,0,34]){r(x,-150,1,6,'#555552');r(x-3,-150,7,2,'#272835');}
}

const trees=[
  [-563,-264,13,1.96],[-558,-262.5,22,1.42],[-552,-260,25,1.6],
  [-533,-247.8,7,1.88,'blossom'],[-530,-246.1,8,1.38,'blossom'],[-521,-240,17,1.99],
  [-512,-235.9,24,1.52],[-510,-266.5,11,1.98],[-503,-265.8,21,1.51],[-496,-260.3,9,1.74],
  [-483,-253.7,23,1.7],[-480,-251.2,4,1.47],[-461,-243.5,31,1.81,'sparse'],
  [-448,-236.9,17,1.42,'palm'],[-441,-231.5,19,1.93],[-427,-221,12,1.06,'palm'],
  [-397,-214.2,14,1.62],[-385,-195,4,1.8],[-370.5,-191.5,11,1.33],
  [-364,-169.4,31,1.18,'palm'],[-373,-152.8,19,1.63],[-366,-146.8,8,1.2],
  [-454,-207.1,20,1.8],[-477,-220.4,18,1.86,'sparse'],[-490,-227.5,28,1.55],
  [-498.8,-232.6,11,1.61],[-593,-319.7,26,2.2],[-589,-318.4,15,1.95,'sparse'],
  [-586,-315,32,2.5,'blossom'],[-579,-311.4,17,2.34],[-571,-305.6,9,1.75],[-568,-310,18,2.48],
  [-557.3,-300.2,5,1.87,'blossom'],[-552.8,-293.2,21,2.2],[-548.3,-291,11,2.47],
  [-542,-290.6,41,2.91,'sparse'],[-538.1,-287.5,33,1.52],[-533.2,-288.4,6,2.38,'sparse'],
  [-546,-300,13,2.66,'sparse'],[-539,-295.3,5,2.54],[-530.1,-297,17,2.5,'sparse'],
  [-531.8,-284.7,32,2.04],[-525,-273,3,1.43],[-515.9,-270.9,15,1.88],
  [-523.1,-275.9,19,1.58,'bush'],[-521.2,-275.5,14,1.64,'bush'],[-519.2,-275.6,21,1.52,'bush']
];
const lamps=[[-565,-268.7],[-550,-262.1],[-530,-250.4],[-513.6,-240.1],[-496,-230],[-480,-221.7],
  [-450,-204.7],[-575.3,-302],[-554.9,-291.7],[-544,-284.4],[-520,-270],[-510,-265.4],[-490,-254.4],[-469,-242.1],[-453,-232.2],[-431,-219.3],[-394,-186.1],[-370,-152.4]];

export function highwayStreet(c,p,s,add,visible,panel,sprite){
  if(!visible(-526,-256,1400))return;
  const {plant,park,person,depth}=blockProps(c,p,s,add,visible,sprite);
  bridge(c,p,s,add,visible,depth);
  if(!visible(-471,-220,720))return;
  boundaries(c,p,s,add,visible,kerbs);
  for(const tree of trees)plant(...tree);
  for(const [a,b,kind] of kerbs){
    if(kind!=='parapet')continue;
    const n=Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/1.84);
    for(let j=0;j<n;j++){
      const u=(j+.5)/n;
      plant(a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])-.92,j+13,1.99+.15*(j%3),'bush');
    }
  }
  const front=(x,y)=>!depth||p(x,y)[2]>=depth-1.6;
  for(const [a,b] of academy){
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3),dx=(b[0]-a[0])/n,dy=(b[1]-a[1])/n;
    for(let i=0;i<n;i++){
      const x=a[0]+dx*i,y=a[1]+dy*i,u=x+dx/2,v=y+dy/2;
      if(!visible(u,v,40)||depth&&p(u,v)[2]<depth*.55)continue;
      add(u,v,()=>{
        const at=(t,z)=>p(x+t*dx,y+t*dy,z);
        c.fillStyle=s.night>.4?'#494a52':i%2?'#8e918d':'#97968e';
        c.beginPath();
        for(const [t,z] of [[0,0],[1,0],[1,2.1],[0,2.1]])c.lineTo(...at(t,z).slice(0,2));
        c.closePath();c.fill();
        for(const z of [.13,1.06,2.06])line(c,at(0,z),at(1,z),z===.13?'#5c5953':'#d7cdb887');
        line(c,at(0,0),at(0,2.1),'#695e5b89');
      },true);
    }
  }
  if(front(-558.2,-295.8))panel(-558.2,-295.8,102,hoarding,.95,.31);
  if(front(-538.1,-283.2))panel(-538.1,-283.2,71,g=>{
    label(g,'दर्शन',-13,-10,43,17,'#524d47');label(g,'दर्शन',-14,-11,43,17,'#f7eed8');
    label(g,'१९७६',20,-9,18,8,'#fff3d9');
  },.87,.49);
  if(front(-461.65,-242.55))panel(-461.65,-242.55,106,monument,.856,.515);
  if(front(-449,-235.8))panel(-449,-235.8,27,g=>{
    const r=rect(g);r(-13,-18,26,18,'#494640');r(-13,-18,26,11,'#e5decd');
    label(g,'Sadanand',0,-13,23,5,'#444344');r(-6,-10,12,1,'#388b8b');
  },.85,.53);
  for(const [a,b] of resort){
    const n=Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/2.2);
    for(let j=0;j<n;j++){
      const x=a[0]+(j+.5)*(b[0]-a[0])/n,y=a[1]+(j+.5)*(b[1]-a[1])/n;
      if(front(x,y))panel(x,y,22,screenWall,.87,.5);
    }
  }
  // The bus pole and boarding animation already follow the actual two
  // platform nodes. Put each steel shelter just behind that point.
  for(const [x,y,ad] of [[-511.8,-237.3,false],[-501,-262.9,true]]){
    if(front(x,y))panel(x,y,66,g=>shelter(g,ad),.86,.51);
    add.light?.(x,y,3.8,'#ffbe8b',.32);
  }
  lights(c,p,s,add,visible,depth,x=>.585*x+46,[-554,-524,-489,-458],lamps);
  for(const [x,y] of [[-529.7,-248.7],[-521.1,-243.8]])park(x,y,-.86,-.5,5,'auto');
  for(const [x,y] of [[-456.3,-239.1],[-518.5,-271.4],[-520.5,-272.5],[-522,-273.5]])park(x,y,.95,.28,2);
  for(const [x,y,id] of [[-370.9,-180.5,10],[-369.7,-184.2,0],[-369.8,-188.5,7],[-367,-192.4,1]])park(x,y,.99,.07,id,'car');
  person(-456.6,-236.6,'neighbor',1);
  person(-524.4,-245.4,'neighbor',3,-1);
  for(const [x,y] of [[-445,-241],[-426,-229],[-413,-222],[-546,-254],[-467,-211],[-484,-222]])
    add.light?.(x,y,4.4,'#ffca88',.43);
}
