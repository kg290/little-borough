import {line,pix,poly} from './district-props.js';
import {font} from './trade-art.js';

// The floor diamonds sit either side of an exposed shaft. A narrow screen
// keeps every landing on the same side so the lift can run vertically.
export function arrangeStoreys(images,bounds,floors){
  const width=Math.max(...images.map(image=>image.width));
  const height=Math.max(...images.map(image=>image.height));
  const count=images.length;
  const spread=bounds.width/bounds.height>1.15;
  const gap=spread?52:42;
  const rise=Math.round(height*(spread?.49:.94));
  const totalHeight=height+rise*(count-1);
  const totalWidth=spread?(width+gap)*2:width+gap+37;
  const scale=Math.min(bounds.width/totalWidth,bounds.height/totalHeight);
  const shaft=width+gap;
  const slots=images.map((image,i)=>{
    const side=spread&&i%2?1:-1;
    const x=side<0?shaft-gap-image.width:shaft+gap;
    const y=Math.round((height-image.height)/2)+(count-1-i)*rise;
    const edge=floors[i].frontSize[side<0?0:1];
    return {image,x,y,side,landing:Math.round(y+71+edge*8)};
  });
  return {slots,scale,shaft,width:totalWidth,height:totalHeight};
}

const brass='#c4995d',yellow='#ffdc8b',ink='#192c32',sage='#7a9c8d';

function wheel(g,x,y,angle){
  for(const [r,colour] of [[10,ink],[9,brass],[7,'#394e51']]){
    g.fillStyle=colour;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  }
  for(let i=0;i<6;i++){
    const a=angle+i*Math.PI/3;
    line(g,[x,y],[x+Math.cos(a)*7,y+Math.sin(a)*7],brass);
  }
  pix(g,x-1,y-1,3,3,yellow);
}

function landing(g,y,side,index,lit){
  g.save();g.translate(0,Math.round(y));g.scale(side,1);
  // Project the short bridge onto the plinth at the outside corner of this floor.
  poly(g,[[22,-5],[64,-5],[76,1],[66,6],[22,6]],'#bba880');
  for(let x=29;x<65;x+=5)line(g,[x,-5],[x+7,4],'#8c735a');
  pix(g,24,5,43,7,ink);pix(g,25,5,42,2,brass);
  for(let x=31;x<65;x+=10)pix(g,x,8,2,2,sage);
  for(let x=30;x<=61;x+=15){
    pix(g,x,-15,2,13,ink);pix(g,x,-15,1,11,brass);
  }
  pix(g,27,-16,36,2,ink);pix(g,27,-16,36,1,yellow);
  pix(g,26,-10,37,1,'#344947');
  line(g,[28,36],[57,12],ink);line(g,[28,34],[55,12],brass);
  g.restore();
  // Numbered station plates are separate from the moving car.
  const x=side*39,v=Math.round(y)-28;
  pix(g,x-10,v-10,21,21,ink);
  pix(g,x-9,v-9,19,19,lit?yellow:brass);
  pix(g,x-8,v-8,17,17,lit?'#815437':'#2c4745');
  const digit=font[index||'G'];
  for(let i=0;i<15;i++)if(digit[i]==='1')pix(g,x-3+i%3*2,v-5+Math.floor(i/3)*2,2,2,lit?'#fff4c0':'#e7d3a9');
  pix(g,x-3,v-12,7,2,lit?'#ffb655':'#4a625a');
}

function cage(g,y,motion){
  g.save();g.translate(0,Math.round(y));
  pix(g,-24,-61,49,63,ink);pix(g,-21,-58,43,53,'#77483b');
  pix(g,-18,-56,37,47,'#b87649');pix(g,-16,-53,33,31,'#e9b977');
  pix(g,-15,-52,31,25,'#9d7655');pix(g,-13,-50,27,24,'#f2c781');
  for(let i=-18;i<=18;i+=6)pix(g,i,-23,1,18,'#613d38');
  pix(g,-19,-24,39,2,yellow);
  pix(g,-20,-5,41,4,'#b69262');
  pix(g,-16,-58,33,2,'#ffeaa7');
  const riders=motion.riders||[motion.rider].filter(Boolean);
  for(let i=0;i<riders.length;i++){
    const x=riders.length>1?-9+18*i/(riders.length-1):0;
    riders[i].draw(g,()=>[x,-4-i%2*2]);
  }
  // Shallow glazed screens retract to either side. Passengers remain visible
  // through the glass even while the two leaves meet between levels.
  const doors=Math.round(18*(1-motion.openness));
  for(const side of [-1,1]){
    g.save();g.scale(side,1);
    if(doors){
      const a=19-doors;
      pix(g,a,-52,doors,47,'#96c8c628');pix(g,a,-14,doors,12,'#406463');
      pix(g,a,-51,1,48,brass);pix(g,a,-14,doors,2,yellow);
      if(doors>6){
        pix(g,a+2,-10,doors-4,5,'#243e41');pix(g,a+3,-9,doors-6,3,sage);
        line(g,[a+2,-44],[a+7,-49],'#faedbb88');
      }
    }
    pix(g,19,-57,5,56,'#375454');pix(g,19,-56,1,55,yellow);
    pix(g,22,-54,1,51,sage);
    g.restore();
  }
  for(const edge of [-61,0]){
    pix(g,-25,edge,51,4,ink);pix(g,-24,edge,49,2,brass);
    pix(g,-23,edge,47,1,yellow);
  }
  pix(g,-16,-65,33,5,'#334c4d');pix(g,-11,-65,23,2,'#f9d680');
  pix(g,-8,-56,17,3,'#fff4b5');pix(g,-5,-53,11,1,'#ffce77');
  g.restore();
}

// Draw all machinery in the same native coordinate system as the interior art.
export function paintShaft(g,slots,shaft,motion){
  const low=slots[0].landing,high=slots.at(-1).landing;
  const begin=Math.round(high)-86,end=Math.round(low)+22;
  const lower=Math.max(0,Math.min(slots.length-2,Math.floor(motion.floor)));
  const carY=slots[lower].landing+(motion.floor-lower)*(slots[lower+1].landing-slots[lower].landing);
  g.save();g.translate(shaft,0);
  pix(g,-28,begin,57,end-begin,'#1a3237ee');
  pix(g,-23,begin,47,end-begin,'#223b40');
  for(let y=begin;y<end-30;y+=29){
    line(g,[-23,y],[23,y+28],'#3c5652');line(g,[-23,y+28],[23,y],'#3c5652');
    pix(g,-24,y,48,2,'#14272d');pix(g,-22,y,45,1,'#516c63');
  }
  for(const x of [-16,-11,10,15])pix(g,x,begin,1,end-begin,'#ad9068');
  const counter=low+high-carY-50;
  pix(g,12,counter,10,41,ink);
  for(let n=0;n<7;n++)pix(g,13,counter+2+n*5,8,4,'#76817b');
  for(const [i,slot] of slots.entries())landing(g,slot.landing,slot.side,i,Math.abs(motion.floor-i)<.08);
  for(const x of [-29,24]){
    pix(g,x,begin,6,end-begin,ink);pix(g,x+1,begin,4,end-begin,'#40605c');
    pix(g,x+1,begin,1,end-begin,sage);
    for(let y=begin+12;y<end;y+=18)pix(g,x+2,y,2,2,brass);
  }
  for(const y of [begin-3,end-3]){
    pix(g,-34,y,69,9,ink);pix(g,-33,y+1,67,2,brass);
    pix(g,-32,y+3,65,1,'#859777');pix(g,-29,y+6,59,2,'#4c6b60');
  }
  for(const x of [-12,12])wheel(g,x,begin-3,carY/10);
  pix(g,-27,begin-14,55,2,ink);pix(g,-26,begin-14,53,1,yellow);
  cage(g,carY,motion);g.restore();
}
