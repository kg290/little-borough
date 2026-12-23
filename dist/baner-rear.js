// Metres east and south. The two carriageways have different bearings.
// Keep the surveyed service road and the residential street independent.
const drive=(x,d=0)=>[x,-108.8+(x-5.9)*(x<5.9?1.6/9.2:6.1/45.6)+d*1.01];
const lane=(x,d=0)=>[x,-120.4-(x+10.5)*1.8/87.1+d];
const office=x=>[x,-92.8+(x-7.7)*4.6/28.5];
const crossing=y=>21-(y+100)*18/31;
export const crossingActive=({x,y})=>y>=-126&&y<=-116.3&&Math.abs(x-crossing(y))<2.45;
// A waiting pedestrian reserves both lanes up to the lines. The vehicle
// controller keeps 0.6 m clear of an obstruction, so 4.57 + 0.6 = 5.17.
const stopOffset=5.17;
export const crossingZone=[...lane(33.4),2.75,stopOffset-.6];
export const stripes=[];
for(const [at,cross,half] of [[lane,33.4,2.75],[drive,24.65,2]]){
  for(let j=-3;j<=3;j++){
    const d=j*(half-.34)/3,y=at(cross,d)[1],x=crossing(y);
    stripes.push([at(x-1.96,d-.17),at(x+1.96,d-.17),at(x+1.96,d+.17),at(x-1.96,d+.17)]);
  }
}
export function crossingClear(traffic){
  if(!traffic?.clearance)return true;
  const [x,y,w,h]=crossingZone,len=Math.hypot(87.1,1.8);
  const dx=87.1/len,dy=-1.8/len;
  return traffic.clearance(x,y,dx,dy,w,h)>0&&traffic.clearance(x,y,-dx,-dy,w,h)>0;
}
export const rearWalls=[
  [[-3.4,-115.4],[8,-115.4],'rail'],[[8,-115.4],[27,-115.4],'planter'],
  [[32.9,-115.4],[46,-115.4],'planter'],[[46,-115.4],[55,-115.4],'rail'],
  [[55,-115.4],[55,-105],'rail'],
  [[1,-136],[1,-127],'rail'],[[1,-127],[20,-127],'rail'],
  [[20,-127],[33.9,-127],'planter'],[[40.2,-127],[55,-127],'planter'],
  [[55,-127],[70.6,-127],'rail'],[[70.6,-127],[70.6,-136],'rail'],
  // The ramp mouth flares towards the turn instead of pinching the lane.
  [[41.4,-99.2],[43.3,-97.4],'divider'],[[43.3,-97.4],[43.3,-81],'divider'],
  [[49.7,-97.4],[51.6,-99.2],'divider'],[[49.7,-97.4],[49.7,-81],'divider'],
  [[26.6,-96],[36.8,-94.4],'planter'],[[12.8,-97],[16,-96.5],'planter']
];

// The same object footprints drive picking, routing and the painted props.
export const furniture=[
  ['cabin',1.25,-113.5,2.95,2.48],['barrier',-2.05,-112.74,.76,.65],
  ['lockers',10.2,-94.45,3.8,1],['charger',29.64,-97.02,1.2,.67],['charger',34.44,-96.4,1.2,.67],
  ['mail',44,-128.52,4.2,.7],['bench',20.6,-137.4,3.25,.76],
  ['slide',12.1,-141,4.2,2],['bench',9,-131.5,3.25,.76],
  ['gate',33.95,-127,1,1.1],['gate',40.15,-127,1,1.1],
  ['entry',17.4,-98.65,.65,.65],['entry',24.6,-98.65,.65,.65],
  ['beacon',28.2,-117.7,.48,.48],['beacon',38.9,-124.7,.48,.48],
  ['directory',25,-114.7,3.1,.5],['ramp',51,-97.4,1.85,.55],
  ['shutter',46.5,-80.4,7.34,1.2]
];
export const treePits=[[5.9,-129.6],[19.2,-129.6],[28.8,-129.6],[47.8,-129.6],
  [64,-130.6],[14,-113.2],[22,-113.2],[37.8,-113.2],[48.5,-113.2]];
function footprint([,x,y,w,h]){
  return {poly:[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]]};
}
export const rearFixtures=furniture.map(footprint).concat(treePits.map(([x,y])=>footprint(['',x,y,.65,.65])));
export const scooterBays=[50.8,52.1,53.4,56,57.3,58.6,59.9];
export const rearLamps=[[4.1,-114.85],[19,-115],[39.9,-115],[51.7,-114.6],[15,-126.3],
  [30.2,-126.3],[44.3,-126.3],[61.9,-126.3],[15.4,-97.6],[27.05,-97.1],[40.9,-98.8]];

export function rearPaving({line,path,slab,kerb,drain}){
  const box=(x,y,w,h,ink)=>slab([x,y],[x+w,y],[x+w,y+h],[x,y+h],ink);
  const sand='#c4b097',chalk='#f8e8c7',tile='#da9f53',moss='#75834e';
  // Shade gardens are inside the society perimeter. Leave the access
  // behind the apartments open and preserve the corner at the east end.
  slab([1,-153],[26,-153],[26,-127],[1,-127],moss);
  for(let j=0;j<10;j++)box(2+j*2.32,-151,1.1,22,'#c0c7681c');
  path([26,-137.5],[70.6,-136.4],[70.6,-127],[26,-127],9,44,'#b6a28c');
  path([6,-135.2],[34,-135.2],[34,-133.1],[6,-133.1],3,32,'#cfae8c');
  path([18,-146.6],[20,-146.6],[20,-135.2],[18,-135.2],12,3,'#c3a68b');
  box(6.5,-146.8,11.5,9.5,'#704d40');
  path([6.8,-146.5],[17.7,-146.5],[17.7,-137.6],[6.8,-137.6],8,10,'#b96f4e');
  for(let j=0;j<5;j++)box(15.6,-145.6+j*1.4,1.1,.91,j%2?'#f4cd75':'#6fa99b');
  for(let j=0;j<9;j++)line([50.1+j*1.3,-134.7],[50.1+j*1.3,-130.9],chalk,.72);
  box(50.1,-130.9,10.4,.11,chalk);
  box(50.1,-134.7,10.4,.13,chalk);
  path([35,-137.35],[43,-137.15],[42,-131],[35.3,-131],7,10,'#dac6aa');
  for(let i=0;i<3;i++)line([35.6,-136+i*.31],[42.6,-135.82+i*.31],'#f7e3bd',1.32);

  // Service forecourt and courier bay abut the office, with the
  // turning apron left clear to the east and a marked EV bay beside it.
  slab([8.6,-104.55],drive(39.2,2.12),office(39.2),office(7.7),'#a69c91');
  path([9,-102.8],[37.8,-99.2],office(37.8),office(7.7),11,27,'#aa9887');
  path([17,-101],[25,-101],office(25),office(17),11,9,'#d8bd96');
  slab([17.5,-98.9],[25.6,-98.9],office(25.6),office(17.5),'#3d353853');
  slab([34.4,-128.8],[41,-128.8],[41,-125.6],[34.4,-125.6],'#30283460');
  path([8.65,-97.25],[12.72,-96.6],office(12.72),office(8.65),5,5,'#bd8c63');
  for(let j=0;j<4;j++)line([17.45,-92.65-j*.35],[24.55,-91.5-j*.35],chalk,1.08);
  const ev=[drive(28.75,2.47),drive(35.75,2.47),[35.45,-96.69],[28.45,-97.6]];
  slab(...ev,'#638579');
  for(let i=0;i<4;i++)line(ev[i],ev[(i+1)%4],chalk,1.06);
  for(const x of [30.93,33.38])line(drive(x,2.62),drive(x-.23,8.24),chalk,.8);
  for(const [a,b] of [[[33.5,-101],[31,-99.9]],[[31,-99.9],[32.5,-99.73]],[[32.5,-99.73],[30.5,-98.5]]])line(a,b,chalk,1.5);
  // Reserved ramp. Reflective studs and grooves show its direction even
  // from the overhead camera. Basement driving is a separate scene link.
  slab(drive(38.7,1.99),drive(51.5,1.99),[49.7,-96.5],[43.3,-96.5],'#86837c');
  box(43.3,-97.4,6.4,16.6,'#73716d');
  for(let j=0;j<17;j++){
    const y=-96.9+j*.86;
    box(43.6,y,5.8,.13,j%3?'#565452':'#ada394');
    if(j>3)box(43.3,y,6.4,.88,'rgba(28,29,37,'+(j-3)*.037+')');
    if(!(j%2))for(const x of [43.73,48.82])box(x,y,.34,.49,'#e4ac45');
  }
  line([46.5,-96],[46.5,-92.6],chalk,1.7);
  for(const x of [45.42,47.58])line([x,-93.66],[46.5,-92.45],chalk,1.65);
  box(43.3,-82.34,6.4,1.54,'#252935');
  for(let i=0;i<9;i++)box(43.65+i*.67,-82.34,.31,.46,'#e0aa51');
  path([50.2,-94.8],[54,-94.8],[54,-81.2],[50.2,-81.2],12,4,'#b4a68f');
  path([37.6,-94.4],[42.86,-94.4],[42.86,-81.2],[37.6,-81.2],12,5,'#aba18f');
  slab(drive(-3.4,-2),drive(55,-2),[55,-115.4],[-3.4,-115.4],'#928779');
  slab(drive(10.6,-3.2),drive(53,-3.2),[53,-115.4],[10.6,-115.4],moss);
  for(const x of [4.05,10.09])line(drive(x,-2.35),drive(x,-5.4),chalk,1.02);
  line(drive(4.05,-5.4),drive(10.09,-5.4),chalk,1.02);
  for(let j=0;j<=8;j++)line(drive(-3+j*.79,-2.35),drive(-2+j*.79,-3.14),'#ecc064',1.12);

  // Two dropped crossings face the same pedestrian route. Keep the
  // service drive clear of both the landscaped strip and the slab paving.
  for(const [at,start,end,half,north,south,cross] of [
    [lane,-2.8,70.6,2.75,()=>-127,()=>-115.4,33.4],
    [drive,-3.4,51.5,2, x=>drive(x,-3.2)[1],x=>drive(x,3.4)[1],24.65]
  ]){
    const street=at===lane;
    for(const side of [-1,1]){
      const d=side*half,back=x=>[x,side<0?north(x):south(x)];
      const a=!street&&side>0?9.15:start,b=!street&&side>0?38.6:end;
      const cut=[a,cross-4.25,cross+4.25,b];
      for(let i=1;i<cut.length;i++){
        const l=cut[i-1],r=cut[i];
        path(at(l,d),at(r,d),back(r),back(l),street?3:2,Math.round(r-l),sand);
        kerb(at(l,d),at(r,d),i===2);
        if(street)line(at(l,d+side*.87),at(r,d+side*.87),'#e7b461',1.34);
      }
      for(let x=a+2;x<b-1;x+=10)if(Math.abs(x-cross)>4.6)
        drain(at,x,side>0?d+.11:d-.62);
      const y=at(cross,d+side*.42)[1],x=crossing(y);
      for(let j=-4;j<=4;j++)box(x+j*.46-.2,y-.25,.4,.55,tile);
      const stop=cross+side*stopOffset;
      line(at(stop,.04*side),at(stop,side*(half-.2)),chalk,1.46);
    }
  }
  for(const stripe of stripes)slab(...stripe,chalk);
  for(const [a,b] of [[-104.32,-99.6],[-118.45,-108.48],[-131.05,-124.15]]){
    const u=crossing(a),v=crossing(b);
    path([u-2.14,a],[u+2.14,a],[v+2.14,b],[v-2.14,b],Math.ceil(b-a),6,'#caa486');
    line([u-1.64,a],[v-1.64,b],chalk,.88);
    line([u+1.64,a],[v+1.64,b],tile,1.4);
  }
  for(const [x,y] of treePits){
    box(x-1.12,y-1.12,2.24,2.24,'#e0c49c');
    box(x-.97,y-.97,1.94,1.94,'#685941');
    box(x-.82,y-.82,1.64,1.64,'#829051');
  }
  for(const [,x,y,w,h] of furniture)box(x-w*.5+.17,y-h*.5+.19,w+.17,h+.23,'#30293958');
}
