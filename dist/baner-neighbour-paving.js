import {bounds} from './baner-world.js';

// Paint the plot below the carriageways and hand-drawn pavements. Working
// in metres here keeps the interlocks continuous over street tile boundaries.
const plots=[
  // Western compounds behind the blue road hoarding
  ['field',[[-378,-162],[-326,-156],[-339,-104],[-359,-118],[-372,-137]]],
  ['field',[[-202,-53],[-207,-142],[-149,-134],[-154,-34]]],
  ['dust',[[-198,-14],[-105,23],[-134,123],[-210,116]]],
  ['dust',[[-326,118],[-198,126],[-201,172],[-326,163]]],
  ['garden',[[-206,161],[-146,161],[-176,200],[-220,197]]],
  ['garden',[[-299,169],[-211,174],[-212,203],[-299,196]]],
  ['garden',[[-296,205],[-216,214],[-227,232],[-293,225]]],
  ['field',[[-256,224],[-219,227],[-226,261],[-256,256]]],
  ['garden',[[-209,-258],[-145,-253],[-152,-214],[-204,-215]]],
  ['courtyard',[[113,-302],[137,-302],[138,-236],[117,-239]]],
  ['garden',[[137,-302],[144,-302],[145,-240],[138,-236]]],
  ['garden',[[232,53],[270,54],[268,76],[237,73]]],
  ['courtyard',[[247,80],[267,82],[264,112],[249,112]]],
  ['garden',[[141,159],[186,165],[187,215],[150,219]]],
  ['courtyard',[[199,150],[227,161],[221,211],[197,214]]],
  ['field',[[-55,175],[-14,173],[-28,235],[-57,226]]],
  ['garden',[[-38,226],[-1,227],[-9,248],[-41,253]]],
  ['garden',[[-257,-176],[-206,-172],[-207,-154],[-254,-158]]],
  ['field',[[-208,-188],[-155,-190],[-155,-153],[-207,-153]]],
  ['earth',[[-201,-147],[-156,-144],[-155,-106],[-201,-112]]],
  ['garden',[[-273,-151],[-198,-146],[-207,-122],[-262,-121]]],
  ['garden',[[-150,-115],[-158,-184],[-36,-174],[-38,-122]]],
  // Crosswinds, the internal drive and the open land east of Lane Number 4
  ['courtyard',[[2,-208],[81,-206],[84,-122],[2,-122]]],
  ['garden',[[4,-204],[28,-203],[28,-147],[3,-146]]],
  ['garden',[[54,-202],[77,-204],[77,-149],[54,-152]]],
  ['field',[[84,-235],[108,-235],[112,-165],[86,-163]]],
  ['garden',[[86,-162],[112,-162],[114,-127],[87,-127]]],
  ['grass',[[38,-113],[86,-107],[76,-58],[42,-62]]],
  ['field',[[147,-237],[267,-236],[224,-121],[154,-119]]],
  ['garden',[[150,-151],[207,-157],[224,-126],[156,-119]]],
  ['courtyard',[[201,-56],[227,-57],[221,96],[197,87]]],
  // Southern internal lanes
  ['dust',[[-101,307],[-70,299],[-70,363],[-92,366]]],
  ['courtyard',[[-70,325],[-55,322],[-54,363],[-70,365]]],
  ['field',[[-52,323],[-6,309],[-7,351],[-52,354]]],
  ['dust',[[-53,361],[-5,356],[-11,392],[-55,390]]],
  ['earth',[[21,71],[110,103],[105,123],[16,101]]],
  ['garden',[[15,101],[52,109],[33,181],[-4,174]]],
  ['garden',[[61,110],[84,118],[80,138],[57,133]]],
  ['field',[[82,117],[106,122],[94,181],[74,177]]],
  ['grass',[[52,151],[97,157],[94,186],[44,183]]],
  ['field',[[33,191],[66,195],[67,216],[26,216]]],
  ['field',[[89,195],[147,176],[186,180],[122,241]]],
  ['garden',[[-66,99],[-84,98],[-107,228],[-76,231]]]
].map(([key,poly])=>({key,poly,box:bounds(poly,1)}));
const finishes=['stone','pavers','courtyard','stone','footpath','concrete'];

export function paintSetbacks(c,view,buildings,S,material){
  if(!buildings)return;
  if(view.left<280&&view.right> -378&&view.top<394&&view.bottom> -303){
    for(const {key,poly,box} of plots){
      if(box.left>view.right||box.right<view.left||box.top>view.bottom||box.bottom<view.top)continue;
      c.beginPath();
      for(const [x,y] of poly)c.lineTo(x*S,y*S);
      c.closePath();c.fillStyle=material(c,key);c.fill();
      c.strokeStyle='#5f503524';c.lineWidth=1.4*S;c.stroke();
    }
  }
  for(const b of buildings){
    if(!b.yard)continue;
    const {seed,home}=b.frontages[0];
    // A continuous skirt, including corners between the frontage and return.
    c.beginPath();
    for(const [x,y] of b.poly)c.lineTo(x*S,y*S);
    c.closePath();c.lineWidth=(home?5.8:6.6)*S;
    c.strokeStyle=material(c,home&&seed%3?'grass':finishes[seed%6]);c.stroke();
    c.lineWidth=2.4*S;c.strokeStyle=material(c,'stone');c.stroke();
    c.lineWidth=S*.56;c.strokeStyle='#3d33296b';c.stroke();
    for(const {x,y,dx,dy,span,d,gate,k,entrance} of b.yard.pads){
      const w=span*S,H=d*S;
      c.save();c.transform(dx,dy,-dy,dx,x*S,y*S);
      c.lineCap='butt';
      c.fillStyle=material(c,entrance?finishes[k%6]:home&&k%3?'garden':'courtyard');
      c.fillRect(0,0,w,H);
      c.fillStyle='#46362e28';c.fillRect(0,0,w,Math.min(8,H));
      c.fillStyle='#88745fde';c.fillRect(0,H-2,w,2);
      c.fillStyle='#fff6d77a';c.fillRect(0,H-3,w,1.3);
      if(entrance){
        const u=Math.max(0,(gate-2.28)*S),a=Math.min(w-u,4.56*S);
        c.fillStyle=material(c,k%2?'pavers':'concrete');c.fillRect(u,0,a,H);
        c.fillStyle='#fff8d780';
        for(const t of [u,u+a-1.4])c.fillRect(t,0,1.4,H);
        c.fillStyle='#56453d4a';
        for(let t=6;t<H;t+=6)c.fillRect(u,t,a,.84);
        // Steps, a floor drain, and a slightly worn strip behind the gate.
        for(let i=0;i<3;i++){
          c.fillStyle='#cfc0a9';c.fillRect(u+3,i*2.7,a-6,2.1);
          c.fillStyle='#675344';c.fillRect(u+3,i*2.7+1.7,a-6,1.1);
        }
        const right=gate>span/2?2:w-10;
        c.fillStyle='#534f46';c.fillRect(right,H-10,8,5);
        c.fillStyle='#b8ad96';for(let i=1;i<8;i+=2)c.fillRect(right+i,H-10,1,5);
        if(span>=12){
          c.fillStyle='#fff3c38a';
          for(let j=2.3;j<span-1;j+=2.65)if(Math.abs(j-gate)>2.5)c.fillRect(j*S,10,1.25,H-15);
        }
      }else if(k%3!==0){
        c.fillStyle=material(c,'stone');c.fillRect(0,1.5,w,S);
        for(let i=2;i<w;i+=S*1.25){c.fillStyle='#5641365c';c.fillRect(i,1.5,.75,S);}
      }
      c.restore();
    }
    for(const [x,y,,k,kind] of b.yard.plants){
      const small=kind==='pot'||kind==='bush';
      c.fillStyle=small?'#48392065':'#3f48278f';
      c.beginPath();c.ellipse(x*S,y*S,S*k*(small?.5:1.58),S*k*(small?.4:1.28),0,0,Math.PI*2);c.fill();
      if(!small){
        c.fillStyle='#765137';c.beginPath();c.arc(x*S,y*S,4.9,0,Math.PI*2);c.fill();
      }
    }
  }
}
