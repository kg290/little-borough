import {rect,line} from './baner-west.js';

export function pickup(g,t=0){
  const r=rect(g),ink='#20232b',blue='#1e4764',edge='#426e89',steel='#95989a',white='#fcf4df';
  r(-21,-8,43,4,ink);r(-11,-5,7,2,'#46474c');r(-3,-6,10,3,'#545358');
  // Stepped windscreen, squared bonnet, wing mirror and inset door.
  r(-22,-12,17,6,blue);r(-21,-13,7,1,edge);r(-13,-19,8,8,blue);
  r(-13,-20,8,1,edge);r(-13,-18,7,6,ink);r(-12,-17,5,4,'#506877');
  for(let i=0;i<4;i++){
    r(-17+i,-14-i,2,2,'#425864');r(-15+i,-14-i,1,2,blue);
    r(-11+i,-17,1,4-i,'#7896a0');
  }
  r(-14,-19,2,1,edge);r(-14,-18,1,1,'#536776');
  r(-16,-15,2,3,ink);r(-16,-15,1,2,steel);
  r(-22,-11,3,2,'#fff3b7');r(-19,-11,1,2,'#f09737');r(-23,-7,4,2,'#474850');
  r(-18,-10,12,1,'#ecc24d');r(-8,-12,2,1,ink);
  r(-6,-18,1,12,edge);r(-11,-6,6,1,steel);
  // The load rises above the roof. Dark seams stay under the lashings.
  r(-4,-34,25,18,'#313f37');r(-3,-35,22,1,'#536054');
  for(const x of [1,8,15]){
    r(x,-34,2,13,'#26332f');r(x+2,-33,1,10,'#465448');
    line(g,[x,-34],[x-4,-16],'#10191b',1);
    line(g,[x,-34],[x+5,-16],'#161c1c',1);
  }
  // A brief gust lifts the loose rear corner while the tied edge stays put.
  const phase=t%4.8,lift=phase<.85?Math.round(2*Math.sin(phase*11)**2):0;
  r(17,-25,4+lift,4-lift,'#425247');r(19+lift,-22-lift,2,1,'#1e2922');
  r(-4,-16,26,10,blue);r(-4,-7,26,1,edge);
  r(21,-9,1,3,'#c43f2c');r(21,-9,1,1,'#ffb642');r(20,-6,3,1,steel);
  // Appliance advert on the drop-side. All graphics work in either direction.
  r(-4,-22,26,12,'#f4b123');r(-4,-16,26,5,'#ed8620');r(-4,-11,26,1,'#123457');
  r(-4,-22,26,3,white);r(6,-22,5,1,'#c42a25');r(5,-21,4,1,'#c42a25');r(8,-20,4,1,'#c42a25');
  r(-2,-18,6,5,'#be3024');r(-1,-19,4,7,'#be3024');r(0,-16,2,2,white);
  r(11,-18,4,7,white);r(11,-16,4,1,steel);r(14,-15,1,4,'#b8bfba');
  r(16,-16,5,5,white);r(17,-15,3,3,steel);r(18,-14,1,1,ink);
  for(const x of [-15,14]){
    r(x-3,-9,6,1,'#777974');r(x-4,-6,8,4,ink);r(x-3,-7,6,6,ink);r(x-2,-8,4,8,ink);
    r(x-2,-6,4,4,steel);r(x-1,-6,2,1,white);r(x-1,-5,2,2,'#47454a');
    r(x-2,-3,4,1,'#6e7379');r(x-2,-5,1,2,'#d4d0bc');
  }
}
