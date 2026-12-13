import {font} from './trade-art.js';
import {paintPrint} from './furniture-details.js';

const rooms={
  exchange:['#ecbd88','#614232','#306258','#b84e35',4],
  home:['#e4b383','#684a47','#2b7778','#c77a48',1],alder:['#dfc49a','#554747','#286665','#bd754a',5],
  bakery:['#edb079','#755044','#8f4936','#da954a',4],florist:['#e6c19e','#615a56','#326953','#b46988',1],
  post:['#ead09c','#70524c','#8a4149','#c19850',3],postUpper:['#e5c998','#584643','#365e65','#ae7f4c',3],
  clinic:['#d5e2ce','#506968','#3d7977','#7a9b92',1],cafe:['#efd2a3','#68504b','#347878','#b55b47',4],
  cafeUpper:['#eccba1','#725051','#376a69','#b8735a',0],clockmaker:['#dfb47c','#554447','#3d6c69','#c79845',5],
  station:['#d8c798','#4b5855','#2e6868','#ba9450',2],greenhouse:['#b8d4ad','#425f59','#407a5e','#b27e4a',1],
  chandlery:['#dfbc90','#4e5960','#365d73','#b77b49',0],reading:['#debd93','#644d41','#33655c','#a05a4e',5],
  workshop:['#d1b18c','#55535b','#396d6e','#ba7544',5],gazette:['#c6c3ac','#4d565a','#386873','#a88051',5],
  cinema:['#cc946d','#4b3346','#7c344d','#c49653',0]
};
const floors={
  planks:['#755548','#bc8c60','#bd9066','#cea779','#a57654'],
  mosaic:['#78817c','#dfd3ae','#d1c9ae','#c7c0a4','#eee0c0'],
  brick:['#83584b','#c3835c','#b57253','#c89468','#b77b5e'],
  tile:['#84968c','#cfdbcb','#c4d4c2','#d9dbc7','#b4c9bd'],
  carpet:['#684653','#925966','#995c67','#915360','#a1656c'],
  slate:['#596462','#83908b','#8d9992','#7c8987','#969f94'],
  greenhouse:['#866954','#b98d66','#c09b71','#ab825f','#b38c66']
};
const industrial=new Set(['workshop','gazette','station','chandlery']);
export const wallParts=(length,style)=>style==='passage'?1:Math.max(1,Math.ceil(length/3.6));
export function sash(len,seed,material,scene){
  if(material==='greenhouse'||industrial.has(scene))return [.11,len-.11,15,28];
  return len>1.25&&seed%3!==1?[.21,Math.min(len-.19,2.58),18,23]:null;
}
export function paintFoundation(ctx,project,scene,night){
  const [w,d]=scene.frontSize;
  const corners=[[0,0],[w,0],[w,d],[0,d]].map(([x,y])=>project(x,y));
  const outline=[[-1,-1],[1,0],[1,1],[-1,0]];
  const shadows=night?['#151c1e38','#151a1c64','#262c2d']:['#2a302e30','#29333051','#41483e'];
  for(let i=0;i<3;i++){
    const spread=[6,4,2][i],drop=[6,5,3][i];
    ctx.fillStyle=shadows[i];ctx.beginPath();
    corners.forEach(([baseX,baseY],j)=>{
      const x=Math.round(baseX+outline[j][0]*spread),y=Math.round(baseY+outline[j][1]*spread*.48+drop);
      if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y);
    });
    ctx.closePath();ctx.fill();
  }
  const stone=['greenhouse','clinic','station','reading','florist'].includes(scene.buildingId);
  const [lit,shade,joint,cap]=stone?['#aaa693','#858575','#777b6c','#d3cdb7']:industrial.has(scene.buildingId)?['#92948b','#727970','#6c746a','#bbc0a9']:['#af8269','#8e695a','#806353','#d2ab85'];
  const depth=scene.floor?12:8;
  const face=(points,color)=>{
    ctx.fillStyle=color;ctx.beginPath();
    points.forEach(([x,y,z],i)=>{const [u,v]=project(x,y,z);if(i)ctx.lineTo(Math.round(u),Math.round(v));else ctx.moveTo(Math.round(u),Math.round(v));});
    ctx.closePath();ctx.fill();
  };
  for(const front of [true,false]){
    const len=front?w:d;
    const at=(u,z)=>front?[u,d,z]:[w,u,z];
    const band=(a,b,top,bottom,color)=>face([at(a,top),at(b,top),at(b,bottom),at(a,bottom)],color);
    band(0,len,0,-depth,front?lit:shade);band(0,len,0,-2,cap);
    band(0,len,-depth+2,-depth,joint);
    for(let u=.72;u<len;u+=1.35)band(u,Math.min(len,u+.055),-2,-depth+2,joint);
    if(scene.floor)band(0,len,-6,-7.25,front?shade:joint);
  }
  const exit=scene.features.find(f=>f.action==='exit');
  if(exit){
    const left=exit.x-1,right=exit.x+1;
    for(let step=2;step>=0;step--){
      const edge=d+step*.21,z=-step*2.5;
      face([[left,edge,z],[right,edge,z],[right,edge+.24,z],[left,edge+.24,z]],cap);
      face([[left,edge+.24,z],[right,edge+.24,z],[right,edge+.24,z-2.5],[left,edge+.24,z-2.5]],shade);
    }
  }
}
function palette(scene){return rooms[scene]||rooms.home;}
function sign(c,text,x,y,field,brass){
  const chars=text.toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,12);
  if(!chars)return;
  const width=chars.length*4+5;
  c.fillStyle='#373c3d';c.fillRect(x-1,y-1,width+2,10);
  c.fillStyle=brass;c.fillRect(x,y,width,8);c.fillStyle=field;c.fillRect(x+1,y+1,width-2,6);
  c.fillStyle='#fff1cd';
  for(let i=0;i<chars.length;i++){
    const glyph=font[chars[i]];if(!glyph)continue;
    for(let j=0;j<15;j++)if(glyph[j]==='1')c.fillRect(x+3+4*i+j%3,y+2+Math.floor(j/3),1,1);
  }
}

export function indoorFinishes(p){
  const {iso,noise,pixel,line,poly,patch,face,box,stroke,oval}=p;
  function border(c,x,y,w,d,inset,thickness,color){
    if(w<=inset*2||d<=inset*2)return;
    for(const a of [x+inset,x+w-inset-thickness])patch(c,a,y+inset,thickness,d-2*inset,0,color);
    for(const b of [y+inset,y+d-inset-thickness])patch(c,x+inset,b,w-2*inset,thickness,0,color);
  }
  function grain(c,x,y,w,d,seed){
    if(w<.35||d<.14)return;
    const k=noise(x+seed,y),a=x+w*.12,b=y+d*(.23+k*.38);
    stroke(c,a,b,0,a+w*(.20+k*.38),b+.025,0,'#6f453845');
    if(k>.63){stroke(c,a,b+.08,0,a+w*.25,b+.1,0,'#ecd0a16a');oval(c,a+w*.32,b+.06,.1,1,1,'#76574475');}
  }
  function wovenRug(c,x,y,w,d,library){
    const edge=library?'#7f5450':'#ae7961',field=library?'#8c6861':'#587d78',yarn='#dbc396';
    patch(c,x-.04,y+.045,w+.12,d+.055,.06,'#544d47');
    patch(c,x,y,w,d,.09,edge);patch(c,x+.12,y+.12,w-.24,d-.24,.10,field);
    border(c,x,y,w,d,.17,.045,yarn);border(c,x,y,w,d,.26,.035,edge);
    for(let n=.13;n<w-.09;n+=.16)for(const off of [-.08,d-.02]){
      stroke(c,x+n,y+off,.08,x+n+.018,y+off+.09,.08,yarn);
    }
    const cy=y+d*.5;
    for(const center of [.26,.5,.74]){
      const cx=x+w*center;
      const diamond=(a,b,col)=>poly(c,[iso(cx-a,cy,.13),iso(cx,cy-b,.13),iso(cx+a,cy,.13),iso(cx,cy+b,.13)],col);
      diamond(.26,.30,edge);diamond(.18,.20,yarn);diamond(.09,.10,field);
    }
    for(let i=0;i<10;i++)for(const fy of [.29,.70])pixel(c,...iso(x+.38+i*(w-.74)/9,y+d*fy,.15),1,1,'#d4bea07a');
  }
  function floor(c,w,d,material,accent,seed,scene='',area=''){
    const [base,trim,field,metal]=palette(scene);
    const service=/press|printing|repair|maintenance|boiler|engineering|machine|loading|rigging/i.test(area);
    const type=service&&material!=='planks'?'slate':material;
    const pal=floors[type]||floors.planks,wood=type==='planks',carpet=type==='carpet',brick=type==='brick'||type==='greenhouse';
    patch(c,0,0,w,d,0,pal[0]);
    if(wood&&['reading','home','alder','cafeUpper','clockmaker'].includes(scene)){
      const unit=.65;
      for(let j=0;j<d;j+=2*unit)for(let i=0;i<w;i+=2*unit){
        const vertical=(Math.round(i/(2*unit))+Math.round(j/(2*unit)))%2;
        for(let k=0;k<4;k++){
          const x=i+(vertical?k*unit/2:0),y=j+(vertical?0:k*unit/2);
          const ww=Math.min(w-x,vertical?unit/2:unit*2),dd=Math.min(d-y,vertical?unit*2:unit/2);
          if(ww<.03||dd<.03)continue;
          const n=noise(7*i+k,9*j+seed);
          patch(c,x+.013,y+.012,ww-.023,dd-.022,0,pal[1+Math.floor(n*4)]);
          if(n>.66)stroke(c,x+ww*.16,y+dd*.22,0,x+ww*(vertical?.17:.68),y+dd*(vertical?.72:.27),0,'#77544366');
        }
      }
    }else{
      const tw=wood?2.58:brick?1.28:carpet?1.36:type==='slate'?1.3:.84,td=wood?.43:brick?.58:carpet?1.36:type==='slate'?.92:.84;
      for(let y=0,row=0;y<d;y+=td,row++)for(let i=0,x=wood||brick?-(row%2)*tw*.5:0;x<w;x+=tw,i++){
        const a=Math.max(0,x),ww=Math.min(x+tw,w)-a,dd=Math.min(td,d-y);
        if(ww<.045||dd<.045)continue;
        const n=noise(seed+i*3,row+1);
        let fill=pal[1+Math.floor(n*4)];
        if(type==='tile'&&(i+row)%2&&/cafe|bakery/.test(scene))fill='#a3bbb0';
        if(carpet&&scene==='cinema')fill=['#6f3949','#70394a','#763c4b','#733b4c'][Math.floor(n*4)];
        const seam=carpet?.002:wood?.013:.024;
        patch(c,a+seam,y+seam,ww-seam*1.5,dd-seam*1.5,0,fill);
        if(wood)grain(c,a,y,ww,dd,seed);
        if(type==='slate'||type==='mosaic'||type==='tile'){
          for(let k=0;k<(type==='mosaic'?4:2);k++){
            const u=a+noise(i+2*k,seed+row+8)*ww,v=y+noise(3+row,k+seed+2*i)*dd;
            pixel(c,...iso(u,v),k%3?1:2,1,k%2?'#e8e4d150':'#485d5c44');
          }
          if(n>.78&&ww>.54)stroke(c,a+.08,y+.06,0,a+ww*.46,y+.06,0,'#f2e6cc7b');
        }
        if(brick&&n>.63)stroke(c,a+.06,y+.08,0,a+ww*.50,y+.06,0,'#eac99a74');
        if(carpet&&(row+i)%2===0)for(let k=0;k<3;k++)pixel(c,...iso(a+.34*ww+k*.12,y+.46*dd+k*.04),1,1,'#dba27d55');
      }
    }
    border(c,0,0,w,d,.22,.10,trim);border(c,0,0,w,d,.39,.045,metal);
    if(['mosaic','tile','carpet'].includes(type)&&w>3&&d>3){
      for(let x=.73;x<w-.56;x+=.88)for(const y of [.54,d-.54]){
        const a=.085;poly(c,[iso(x-a,y),iso(x,y-a),iso(x+a,y),iso(x,y+a)],type==='carpet'?metal:field);
      }
    }
    if(type==='greenhouse'||service){
      const x=w-.88;
      for(let y=.63;y<d-.63;y+=.74){patch(c,x,y,.31,.69,.1,'#405c58');for(let i=0;i<4;i++)patch(c,x+.035,y+.06+i*.15,.25,.045,.15,'#a0ada0');}
    }
    if(w>5&&d>4&&type==='carpet'){
      const cX=w*.5,cY=d*.49;
      for(let j=0;j<3;j++)border(c,cX-1.11+j*.18,cY-.84+j*.12,2.22-j*.36,1.68-j*.24,0,.04,[metal,base,field][j]);
      oval(c,cX,cY,.1,3,2,metal);
    }
    if(w>6&&d>5&&type==='planks'&&/sewing|map room|catalogue|reading|mending/i.test(area)){
      const rw=Math.min(3.9,w*.38),rd=Math.min(2.22,d*.22);
      wovenRug(c,(w-rw)*.47,(d-rd)*.55,rw,rd,scene==='reading');
    }
    if(scene==='bakery'&&/lamination|flour|dough/i.test(area)){
      // Flour dust stays by the work surfaces, with only a few tracks on the clear aisle.
      for(let j=0;j<3;j++)for(let i=0;i<10;i++){
        const x=w*(.18+.28*j)+noise(i,j+21)*.65,y=d*.32+noise(j+8,i)*.43;
        pixel(c,...iso(x,y,.1),i%3===0?2:1,1,'#f4dfb98c');
      }
    }
  }
  function roomFinish(c,room){
    const [w,d]=room.frontSize,[,trim,field,metal]=palette(room.buildingId);
    const entry=room.originalShell;
    // Scuffs, seams, a darkened skirting return and tightly nested contact shadows.
    const wood=room.areas[0].material==='planks'||['reading','home'].includes(room.id);
    for(let i=0;i<w*d*2;i++){
      const x=.15+noise(i,12)*(w-.48),y=.12+noise(i,14)*(d-.32);
      const col=i%3?'#361c3024':'#ffefa943';
      if(wood&&i%2)stroke(c,x,y,.1,x+.08+noise(i,5)*.23,y,.1,col);
      else pixel(c,...iso(x,y),i%5?1:2,1,col);
    }
    for(const size of [.13,.30,.74,1.22]){
      patch(c,0,0,size,d,.1,'#291a3424');patch(c,0,0,w,size,.1,'#2719331d');
    }
    for(const [,x,y,fw,fd] of room.wingGoods){
      const spread=Math.min(.57,Math.min(fw,fd)*.44);
      for(const amount of [.12,.44,.86]){
        const sx=Math.min(w-x-fw,spread*amount),sy=Math.min(d-y-fd,spread*.53*amount);
        patch(c,x+sx,y+sy,fw,fd,.1,amount===.12?'#20172955':'#2417352e');
      }
    }
    const lift=room.lift;
    patch(c,lift.x+.27,.16,lift.w+.19,lift.d+.18,.12,'#241d374e');
    if(room.private&&room.surround==='court'){
      const seat=room.wingGoods.find(g=>g[5]==='nook');
      if(seat)wovenRug(c,Math.max(.36,seat[1]-.28),seat[2]+.66,3.28,room.floor?1.46:2.62,seat[1]>4);
    }
    if(entry){
      const matX=room.areas[0].doorOffset,matY=d-.83;
      patch(c,matX-1.14,matY-.35,2.26,.7,.08,trim);
      for(let j=0;j<7;j++)patch(c,matX-1.08,matY-.30+j*.083,2.14,.033,.1,j%2?field:metal);
      for(let k=0;k<5;k++)pixel(c,...iso(matX-.85+k*.39,matY+.29),2,1,'#ecd49a');
    }
  }
  function wall(c,dx,dy,style,accent,night,seed,material,scene='',area='',destination=''){
    const axis=dx>.01?'y':'x',len=dx||dy;
    const at=(a,z,v=.03)=>axis==='y'?iso(a,v,z):iso(v,a,z);
    const panel=(a,b,lo,hi,col,v=.03)=>face(c,axis,v,a,b,lo,hi,col);
    const [plaster,trim,paint,metal,art]=palette(scene);
    const field=rooms[scene]?paint:accent;
    const outer=style==='outside',glass=material==='greenhouse',factory=industrial.has(scene);
    const index=[...area].reduce((hash,ch)=>(hash*31+ch.charCodeAt(0))>>>0,0);
    const detail=(index+seed+(axis==='x'?2:0)+Math.round(len))%5;
    if(style==='passage'){
      if(dx>.01){patch(c,0,-.14,len,.30,.1,trim);patch(c,.04,-.085,len-.08,.08,.13,metal);}
      else{patch(c,-.14,0,.30,len,.1,trim);patch(c,-.085,.04,.08,len-.08,.13,metal);}
      for(const n of [.04,len-.07]){
        panel(n,n+.09,0,25,trim,.04);panel(n,n+.027,2,25,metal,.07);
        const [a,b]=at(n,3);pixel(c,a-1,b,3,2,'#cfa154');
      }
      if(destination){const [x,y]=at(.04,26);sign(c,destination,x-5,y-8,field,metal);}
      return;
    }
    if(style==='sill'){
      const colors=glass?['#99b6a8','#577b70','#44615d']:[metal,trim,'#4a4445'];
      if(dx>.01)box(c,0,-.10,len,.20,0,4,colors);else box(c,-.10,0,.20,len,0,4,colors);
      for(let n=.2;n<len;n+=1.45)pixel(c,...at(n,4),2,1,'#ffe5a3');
      return;
    }
    const height=outer?48:glass?23:31;
    panel(0,len,0,height,plaster);panel(0,len,0,height,axis==='x'?'#293e4c3d':'#ffefb717');
    if(glass||factory&&outer){
      for(let n=0;n<len;n+=.84){
        const end=Math.min(n+.84,len);
        panel(n+.03,end-.02,15,height-5,night?'#426077':'#8ac0c3');
        if(end-n>.32){
          panel(n+.07,end-.06,17,21,night?'#334d5b':'#739596',.06);
          line(c,at(n+.08,height-12,.1),at(end-.09,height-7,.1),night?'#899fa0':'#def3dc');
        }
        panel(n,n+.065,13,height-3,trim,.12);
      }
      panel(0,len,23,24,metal,.13);
    }else if(scene==='cinema'){
      for(let n=.06;n+.04<len;n+=.26)panel(n,n+.055,13,height-3,seed%2?'#8d5856':'#b86a5a',.04);
    }else if(scene==='clinic'||scene==='bakery'||material==='tile'){
      for(let z=14,row=0;z<height;z+=5,row++){
        panel(0,len,z,z+.5,'#857d6d70',.04);
        for(let n=(row%2)*.26;n<len;n+=.57)panel(n,n+.027,z,z+5,'#7a827969',.045);
      }
    }else{
      for(let n=.19,j=0;n<len-.06;n+=.41,j++){
        for(let z=18+j%2*4;z<height-3;z+=8){
          const [a,b]=at(n,z,.04);
          pixel(c,a-1,b,3,1,'#773d412d');pixel(c,a,b-1,1,3,'#8b49502c');
          pixel(c,a,b-1,1,1,'#ffe8ae7c');
        }
      }
    }
    panel(0,len,0,13,field,.07);panel(0,len,0,3,trim,.08);
    for(let n=0,j=0;n<len;n+=.95,j++){
      const end=Math.min(len-.05,n+.87);
      if(end-n<.22)continue;
      panel(n+.06,end,4,11,'#263c454a',.085);panel(n+.105,end-.035,5,10.5,field,.09);
      panel(n+.12,end-.08,9.5,10.5,'#e1ddba55',.095);
    }
    panel(0,len,12,15,trim,.10);panel(0,len,14,15.4,metal,.12);
    panel(0,len,height-2,height+1,trim,.08);panel(0,len,height-1,height,metal,.12);
    const opening=outer&&sash(len,seed,material,scene);
    if(opening&&!glass&&!factory){
      p.drawWindow(c,axis,...opening,night,len>2.4&&(scene==='home'||scene==='alder'||!rooms[scene]));
    }else if(!glass&&len>1.58&&(!factory||!outer)&&(detail===0||outer)){
      const lo=.24,hi=Math.min(len-.24,2.22),top=height-5,ph=outer?16:12;
      panel(lo-.06,hi+.06,top-ph-1,top+1,trim,.15);
      panel(lo,hi,top-ph,top,metal,.16);
      paintPrint(c,rooms[scene]?art:index%6,at(lo+.045,top-.8,.18),at(hi-.045,top-.8,.18),ph-2);
      if(outer&&len>2.45){
        const [u,v]=at(len-.55,43,.36);
        line(c,[u,v-4],[u,v+8],trim);
        for(const off of [-1,1])line(c,[u,v+3],[u+off*5,v+10],trim);
        pixel(c,u-5,v+10,10,3,'#713d34');pixel(c,u-4,v+13,8,2,'#a35637');
        pixel(c,u-5,v+11,10,1,'#f1a65e');
        for(let n=-6;n<=6;n+=2){
          const length=2+noise(n,seed+4)*6;
          for(let j=0;j<length;j++){
            const x=u+n+Math.round(Math.sin(j+n)*2),y=v+5+j*2+Math.round(noise(n,j)*2);
            pixel(c,x,y,3,2,j%2?'#254839':'#426342');
            pixel(c,x-1,y,2,1,n%3?'#95a454':'#dbbf51');
          }
        }
      }
    }else if(!outer&&!glass&&len>1.63&&scene==='cinema'){
      // Brass fans in the acoustic panels echo the curves of the cinema seats.
      const mid=len*.5,base=at(mid,17,.17);
      panel(mid-.60,mid+.60,16,height-3,'#763c4d',.16);
      for(let j=-2;j<=2;j++)line(c,base,at(mid+j*.235,height-5+Math.abs(j)*.63,.17),metal);
      panel(mid-.14,mid+.14,16,18,metal,.19);
    }else if(!outer&&!glass&&len>1.70&&detail===1){
      // A real workroom's notices: framed cork, overlapping paper and coloured drawing pins.
      const a=.34,b=Math.min(len-.22,1.62),top=height-5;
      panel(a-.05,b+.05,16,top+1,trim,.16);panel(a,b,17,top,'#ad865e',.17);
      for(let j=0;j<3;j++){
        const x=a+.06+j*(b-a)*.28,z=top-1-(j%2);
        panel(x,x+.25,z-5,z,j===1?'#d7ac82':'#e6dab6',.18);
        panel(x+.045,x+.17,z-3.5,z-3,'#867b66',.20);pixel(c,...at(x+.12,z,.21),1,1,field);
      }
    }else if(!outer&&!glass&&len>1.78&&detail===2&&factory){
      const a=.25,b=Math.min(len-.14,1.88);
      panel(a,b,22,23,'#787c76',.15);panel(a+.18,a+.27,14,24,trim,.16);
      panel(b-.55,b-.09,17,27,trim,.16);panel(b-.51,b-.12,18,26,'#9ca69b',.17);
      const [u,v]=at(b-.30,23,.19);pixel(c,u-2,v-1,4,3,'#d8d6ae');pixel(c,u-1,v,1,1,'#424c4f');
    }else if(!outer&&!glass&&len>1.78&&detail===2){
      const a=.24,b=Math.min(len-.24,1.87);
      panel(a,b,18,20,trim,.17);panel(a,b,20,21,metal,.18);
      for(let j=0;j<3;j++)panel(a+.15+j*.11,a+.24+j*.11,21,25+j%2,[field,metal,'#9c6859'][j],.16);
      const [u,v]=at(b-.22,22,.17);
      pixel(c,u-2,v-1,4,3,'#b57654');pixel(c,u-3,v-4,3,3,'#677e5c');pixel(c,u,v-5,2,3,'#8b985f');
    }
    if(len>2.8&&!glass&&(detail===3||scene==='cinema'&&detail===1)){
      const [u,v]=at(len-.43,height-5,.22);
      pixel(c,u-2,v-1,4,3,trim);line(c,[u,v],[u+2,v+3],metal);
      poly(c,[[u-1,v+2],[u+4,v+2],[u+6,v+6],[u-3,v+6]],scene==='cinema'?'#c29351':field);
      pixel(c,u-2,v+6,8,2,night?'#ffe095':'#f2c67d');
    }
    if(!outer)for(const n of [0,Math.max(0,len-.09)])panel(n,n+.095,0,height+.7,trim,.22);
  }
  return {floor,wall,roomFinish};
}
