import {line,rect} from './baner-west.js';

// These are additions to the props in baner-verge and baner-dining. Keep
// their original depth anchors so a vehicle still sorts in front of the wall
// it is parked against. No new ground footprints or parking slots.
export function paintVerges(c,p,s,add,visible){
  const west=visible(-147,-1,320),lane=visible(0,-155,310);
  if(!west&&!lane)return;
  const night=s.night>.42,street=!!add.vehicle;
  const depth=street&&s.player?p(s.player.x,s.player.y)[2]:0;
  function front(x,y,clear=1.4){
    return !depth||p(x,y)[2]>=Math.max(5,depth-clear);
  }
  // Match the kerb-aligned transform of the underlying vendors.panel.
  function detail(x,y,dx,dy,draw,clear=1.4){
    if(!visible(x,y,86)||!front(x,y,clear))return;
    add(x,y,()=>{
      const a=p(x,y),end=p(x+dx,y+dy);
      const k=(a[1]-p(x,y,1)[1])/10;
      if(k<.22||a[2]<5)return;
      const sign=end[0]<a[0]?-1:1;
      c.save();
      c.translate(Math.round(a[0]),Math.round(a[1]));
      c.transform(sign*(end[0]-a[0])/10,sign*(end[1]-a[1])/10,0,k,0,0);
      draw(rect(c),sign,k);
      c.restore();
    },true);
  }
  if(west){
    for(const x of [-168.1,-139.25]){
      detail(x,.38*x+54.5-.2,.935,.355,r=>{
        // Meter inspection ports above the existing notices and louvres.
        for(const i of [-8,2]){
          r(i,-19,6,4,'#28393b');
          r(i+.55,-18.5,4.9,2.75,night?'#556775':'#c4d4cb');
          r(i+1.45,-18,3,.86,'#243039');
          r(i+1.1,-16.5,1,.53,'#ac5444');r(i+4,-16.5,1,.53,'#3f826c');
        }
        r(-9,-4,18,.72,'#364753');
        r(-11.3,-21.65,22.6,.74,night?'#687586':'#e0dbbf');
      },1.2);
    }
    detail(-166.35,.38*-166.35+54.5-.2,.935,.355,r=>{
      r(1.2,-9.2,3.3,4.1,night?'#aa9b87':'#fbecd4');
      r(1.4,-8.8,2.7,1,'#963729');r(1.7,-7.2,1.9,.6,'#60444b');
      r(-4.7,-7.6,2.9,2.4,'#e4bd7a');r(-4.1,-7.4,1.9,.6,'#7d3c30');
    },1.2);
    const x=-137,y=.38*x+54.5-.85;
    const u=-139.25,v=.38*u+54.5-.2;
    if(visible(x,y,98)&&front(x,y,1.2)&&front(u,v,1.2)){
      add(x,y,()=>transformer(c,p,x,y,u,v,night),true);
    }
  }
  if(lane){
    const salmon=night?'#885854':'#bd7d68',cream=night?'#baa38b':'#f6dfbd';
    for(const y of [-152,-162,-172]){
      detail(.45,y,0,-1,(r,sign)=>{
        for(let x=-52;x<52;x+=26){
          // The two southern panels at the corner sit behind the canopy.
          if(y===-152&&sign*(x+13)<0)continue;
          r(x+4,-14,22,13,salmon);
          r(x+5.6,-12.55,18.7,9.4,'#784f4a');
          r(x+5,-13.15,18.7,9.4,cream);
          r(x+6.13,-12,16.5,7.2,night?'#a7796b':'#d4997e');
          r(x+6.13,-12,16.5,.76,'#9b6654');
          r(x+1,-18,1.3,16,cream);r(x-.46,-19.4,4.9,1,cream);
        }
        r(-52,-2.3,104,2.3,night?'#6b5d65':'#80756d');
      });
    }
    if(visible(.5,-147,86)&&front(.5,-147)&&front(.5,-152.5,5)&&front(.5,-141.5,5)){
      add(.5,-147,()=>canopy(c,p,night),true);
    }
    // End the short service tap on the eave. The three suspended lines
    // along the lane, parking sign and row of scooters already exist.
    if(visible(-1.4,-150,110)&&front(-1.4,-150)&&front(.5,-149.9)){
      add(-1.4,-150,()=>{
        const at=(x,z)=>p(x,-150,z);
        const k=Math.max(.62,Math.min(2.1,(at(-1.4,0)[1]-at(-1.4,1)[1])*.056));
        line(c,at(-1.65,6.86),at(-.73,6.86),'#414452',k*1.9);
        for(const x of [-1.52,-1.13,-.83])line(c,at(x,6.9),at(x,7.09),'#e4dbc5',k*1.4);
        const cable=[[-.83,6.98],[-1.02,6.15],[-.87,5.06],[-.37,4.1],[.5,3.59]];
        for(let j=1;j<cable.length;j++)line(c,at(...cable[j-1]),at(...cable[j]),'#252633c7',k*.72);
      },true);
    }
  }
}

function quad(c,col,...points){
  c.beginPath();
  for(const [u,v] of points)c.lineTo(u,v);
  c.closePath();c.fillStyle=col;c.fill();
}

function transformer(c,p,x,y,u,v,night){
  // The second support rises from the existing metal cabinet plinth.
  const at=(t,z)=>p(u+t*(x-u),v+t*(y-v),z);
  const k=Math.max(.7,Math.min(3.5,(at(0,0)[1]-at(0,1)[1])*.089));
  const bar=(a,h,b,d,col,width)=>line(c,at(a,h),at(b,d),col,k*width);
  const box=(a,b,z,h,col)=>quad(c,col,at(a,z),at(b,z),at(b,h),at(a,h));
  const edge=night?'#747982':'#d2cbb7',iron='#323841';
  bar(0,2.09,0,7.57,'#514e49',2.25);bar(.013,2.09,.013,7.54,edge,.95);
  bar(0,3.1,.39,4.01,iron,1.06);bar(1,3.1,.61,4.01,iron,1.06);
  bar(-.1,4.01,1.09,4.01,iron,2.14);bar(-.1,4.09,1.09,4.09,edge,.8);
  bar(-.07,7.09,1.04,7.09,iron,1.35);bar(.98,8.3,.67,7.13,iron,.6);
  box(.17,.82,4.16,5.78,iron);box(.21,.81,4.3,5.69,night?'#455864':'#7e918b');
  for(let i=0;i<7;i++){
    const t=.24+i*.077;
    box(t,t+.045,4.35,5.56,'#41585c');bar(t,4.35,t,5.56,edge,.69);
  }
  bar(.11,5.77,.9,5.77,iron,1.83);bar(.11,5.85,.9,5.85,edge,.66);
  for(const t of [.23,.48,.73]){
    bar(t,5.87,t,6.24,iron,1.36);
    for(const z of [5.95,6.12,6.23])bar(t-.032,z,t+.032,z,edge,.87);
    bar(t,6.25,t-.047,6.68,iron,.53);bar(t-.047,6.68,t,7.15,iron,.53);
    bar(t,7.1,t,7.37,edge,1.31);
  }
  bar(0,7.52,.25,7.33,iron,.52);bar(.25,7.33,.68,7.32,iron,.52);bar(.68,7.32,1,7.54,iron,.52);
  box(.39,.63,4.73,5.04,night?'#ce9959':'#f4c942');
  bar(.52,4.99,.47,4.87,iron,.59);bar(.47,4.87,.54,4.9,iron,.59);bar(.54,4.9,.49,4.77,iron,.59);
}

function canopy(c,p,night){
  const at=(y,back)=>p(back?2.35:.28,y,back?3.97:3.59);
  for(let i=0;i<16;i++){
    const y=-152.55+i*.695;
    const color=night?i%2?'#49505b':'#3d434f':i%2?'#92938b':'#848685';
    quad(c,color,at(y,true),at(y+.7,true),at(y+.7,false),at(y,false));
    line(c,at(y,true),at(y,false),'#31323bca',.84);
    line(c,at(y+.06,true),at(y+.06,false),'#efdfc573',.72);
  }
  line(c,at(-152.55,false),at(-141.43,false),night?'#8f8477':'#e4d8bb',1.2);
  for(const y of [-152.5,-149.9,-147.1,-144.3,-141.6]){
    line(c,p(.5,y,3.11),at(y,false),'#474740',.89);
  }
}
