import {worldAxes,viewAxes,viewTurn} from './baner-camera.js';
import {bounds,clamp,exterior,nearby} from './baner-world.js';

function sample({values,cols,rows},x,y){
  if(x<0||y<0||x>=cols-1||y>=rows-1)return;
  const i=Math.floor(x),j=Math.floor(y),p=j*cols+i,u=x-i,v=y-j;
  return (values[p]*(1-u)+values[p+1]*u)*(1-v)+(values[p+cols]*(1-u)+values[p+cols+1]*u)*v;
}

export function altitude(terrain,x,y){
  return sample(terrain,(x-terrain.left)/terrain.step,(y-terrain.top)/terrain.step);
}

// Project the same mapped walls that leave the near scene at 235 m.
// Retain a padded set while driving so we only re-query the map occasionally.
const reach=1850;
let cached;
function skyline(cam,grid,terrain){
  const {center,focal,right,origin}=cam;
  const [eyeX,eyeY]=worldAxes(right,origin);
  const delta=cached?Math.abs(cached.turn-viewTurn):Infinity;
  if(cached&&cached.grid===grid&&cached.terrain===terrain&&Math.min(delta,8-delta)<.28&&
    cached.center===center&&cached.focal===focal&&Math.abs(eyeX-cached.eyeX)<96&&Math.abs(eyeY-cached.eyeY)<96)return cached;
  // Reserve twelve degrees either side of a steering arc. Rotating the
  // projected endpoints in paintTowers is cheaper than searching thousands
  // of map cells and rebuilding the skyline for every steering update.
  const side=center/focal*reach;
  const view=bounds([[eyeX,eyeY],worldAxes(right-side,origin+reach),worldAxes(right+side,origin+reach)],180+Math.hypot(reach,side)*.22);
  const faces=[];
  for(const b of nearby(grid,view,'buildings').buildings){
    if(b.height<6||b.kind==='train_station')continue;
    const [u,v]=viewAxes(b.x,b.y),d=v-origin;
    const margin=Math.hypot(u-right,d)*.22;
    if(d<cam.far-220-margin||d>reach+220+margin||Math.abs(u-right)>(d+margin)*center/focal+300+margin)continue;
    if((d-130-margin)*2.6>b.height*focal)continue;
    const base=altitude(terrain,b.x,b.y);
    if(base===undefined)continue;
    const poly=exterior(b.poly).map(([x,y])=>viewAxes(x,y));
    const glazed=b.kind==='office'||b.kind==='commercial';
    for(let i=0;i<poly.length;i++){
      const [r,z]=poly[i],[x,y]=poly[(i+1)%poly.length];
      const dr=x-r,dz=y-z,len=Math.hypot(dr,dz);
      if(len<1.2||(z-origin)*dr-(r-right)*dz< -96*(Math.abs(dr)+Math.abs(dz)))continue;
      faces.push({r,z,dr,dz,len,base,height:b.height,id:b.id,glazed});
    }
  }
  faces.sort((a,b)=>a.z-b.z);
  cached={grid,terrain,eyeX,eyeY,center,focal,turn:viewTurn,faces};
  return cached;
}

export function paintRidges(cam,terrain,light,mix,pixel,extra=0){
  const {w,center,eye,focal,horizon,right,origin,far,distance}=cam;
  const {fog,haze,land,night,rain}=light;
  const {cols,step}=terrain;
  const [x,y]=worldAxes(right,origin),[fx,fy]=worldAxes(0,1);
  const x0=(x-terrain.left)/step,y0=(y-terrain.top)/step;
  const level=sample(terrain,x0+distance*fx/step,y0+distance*fy/step);
  if(level===undefined)return;
  // Only the high Baner–Pashan ridge overlooks the valley. Let the skyline
  // descend into the distance haze as the trail rises out of the city.
  const a=x+distance*fx,b=y+distance*fy;
  const lookout=extra?clamp(Math.min((level-620)/35,(a-215)/100,(2190-a)/100,(b-890)/100,(2260-b)/100),0,1):0;
  const rows=Math.floor(horizon)+Math.round(extra*lookout),depths=new Float32Array(w*rows);
  const shadow=mix(land,0x294d46,(1-night)*.88);
  const lit=mix(land,0x899865,(1-night)*.77),mist=mix(haze,fog,.73);
  const bottom=new Uint16Array(w).fill(rows);
  const crests=new Uint16Array(w);
  let nearest=Infinity;
  // March cross sections away from the lens. One 30 m cell spans many
  // screen pixels nearby, so interpolate its projected silhouette and slope.
  for(let d=far;d<step*(cols+terrain.rows);d+=Math.max(step,d*.018)){
    const scale=focal/d,stride=Math.max(2,Math.floor(step*scale*.72));
    const dx=-fy/(scale*step),dy=fx/(scale*step);
    const u=x0+fx*d/step+dx*(.5-center),v=y0+fy*d/step+dy*(.5-center);
    const strength=(.10+.85/(1+d/1500))*(1-.54*rain);
    let b=sample(terrain,u,v),visible=b!==undefined;
    for(let first=0;first<w;first+=stride){
      const a=b,end=Math.min(w,first+stride);
      b=sample(terrain,u+dx*end,v+dy*end);
      if(b===undefined)continue;
      visible=true;
      if(a===undefined||Math.max(a,b)<=level+eye-(rows-horizon)/scale)continue;
      const delta=(b-a)/(end-first);
      for(let col=first;col<end;col++){
        const h=a+delta*(col-first);
        const top=Math.max(0,Math.round(horizon+(level+eye-h)*scale));
        if(top>=bottom[col])continue;
        if(h>610&&top<horizon-5)crests[col]=top;
        nearest=Math.min(nearest,d);
        const sx=u+dx*col,sy=v+dy*col;
        const slope=(sample(terrain,sx+.8,sy+.8)??h)-(sample(terrain,sx-.8,sy-.8)??h);
        const seed=Math.imul(Math.floor(sx*7),93487)^Math.imul(Math.floor(sy*7),11987);
        const tone=clamp(.38+slope*.023+((seed>>>6)&15)*.009,0,1);
        const color=mix(mist,mix(shadow,lit,tone),strength);
        const leaves=mix(color,shadow,strength*.12);
        for(let row=top;row<bottom[col];row++){
          depths[row*w+col]=d;
          const n=Math.imul(seed^Math.floor((horizon-row)/scale),0x7feb352d);
          pixel(col,row,(n>>>28)<5?leaves:color);
        }
        bottom[col]=top;
      }
    }
    if(!visible)break;
  }
  return {depths,crests,level,right,origin,eye,terrain,rows,lookout,reuse:clamp(2*nearest/focal,1.5,8)};
}

export function paintTowers(cam,grid,ridges,light,mix,pixel,depths){
  const {w,center,eye,focal,horizon,right,origin,far}=cam;
  const {fog,land,rim,night,rain}=light;
  const {level,terrain,rows,lookout}=ridges;
  depths.set(ridges.depths);
  const {faces,turn}=skyline(cam,grid,terrain);
  const delta=(viewTurn-turn)*Math.PI/4,cos=Math.cos(delta),sin=Math.sin(delta);
  for(const edge of faces){
    const {r,z,len,base,height,id,glazed}=edge;
    const a=r*cos-z*sin-right,b=z*cos+r*sin-origin;
    const dr=edge.dr*cos-edge.dz*sin,dz=edge.dz*cos+edge.dr*sin;
    if(b*dr<=a*dz||Math.max(b,b+dz)<=far||Math.min(b,b+dz)>=reach)continue;
    const start=b<far?(far-b)/dz:0,end=b+dz<far?(far-b)/dz:1;
    const l=1/(b+start*dz),m=1/(b+end*dz);
    const left=center+(a+start*dr)*focal*l,rightEdge=center+(a+end*dr)*focal*m;
    const first=Math.max(0,Math.round(left)),last=Math.min(w,Math.round(rightEdge));
    if(first>=last)continue;
    const air=(1-.65*rain)*(.39-.27*b/reach)*(1+1.25*lookout);
    const side=clamp(.68+.31*dz/len,.3,1);
    const paint=glazed?0x365569:id%3===0?0xaf9380:id%3===1?0x716e68:0x777b89;
    const face=mix(fog,mix(land,paint,.9*(1-night)),air*side);
    const ledge=mix(face,rim,air*.45),glass=mix(face,land,air*.82);
    const shade=mix(face,land,air*.39);
    const lamp=mix(face,0xffd78a,night*air*1.21);
    const spacing=2.75+(id%4)*.4;
    for(let col=first;col<last;col++){
      const t=(col+.5-left)/(rightEdge-left),inv=l+(m-l)*t,d=1/inv;
      if(d>reach)continue;
      // The pavement is planar nearby. Ease in the distant plot elevation.
      const rise=(base-level)*clamp((d-far)/300+lookout,0,1);
      const u=(start*l+(end*m-start*l)*t)*d;
      const bay=Math.floor(u*len/spacing);
      const core=height>13&&len>15&&Math.abs(u-(.25+.12*(id%5)))<.12;
      const roof=Math.round(horizon+(eye-rise-height)*focal*inv);
      const top=Math.max(0,roof-(core?Math.round(1.8*focal*inv):0));
      const storey=Math.max(2,Math.round(focal*inv*3.4));
      const pier=(bay+id)%(glazed?6:3+id%3)===0;
      const wall=bay%4===0?shade:face;
      // All lower pixels are nearer. The first hill or wall in front masks the
      // rest, including the base of a tower on the far slope.
      const bottom=lookout?Math.min(rows,Math.round(horizon+(eye-rise)*focal*inv)+2):rows;
      for(let row=top;row<bottom;row++){
        const index=row*w+col;
        if(depths[index]&&depths[index]<d)break;
        depths[index]=d;
        const n=Math.floor((row-roof)/storey),seed=Math.imul(id+bay,7829)^Math.imul(n,1247);
        const band=(row-roof)%storey;
        const window=band>0&&!pier&&(glazed||band<=storey*.6);
        const plaster=row===top||!band&&storey>=3&&!pier?ledge:wall;
        pixel(col,row,window?(night&&(seed&7)<2?lamp:glass):plaster);
      }
    }
  }
}
