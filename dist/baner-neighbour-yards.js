import {blockProps} from './baner-west.js';
import {glow} from './baner-canvas.js';
import {clamp,distance} from './baner-world.js';

// Each panel is sorted separately, so the resident can walk behind the gate
// post or past the other side of the compound without disappearing.
function compound(c,p,s,add,visible,wall,eye){
  const {start,end,finish,plaque,seed}=wall;
  const length=distance(start,end),panels=Math.ceil(length/2.85);
  const dx=(end[0]-start[0])/panels,dy=(end[1]-start[1])/panels;
  const warm=finish==='terracotta',grille=finish==='lattice'||finish==='steel';
  const night=s.night>.37,street=!!add.vehicle;
  const base=night?'#60606a':warm?'#c8866d':grille?'#b2a592':'#b9b2a6';
  const cap=night?'#898187':warm?'#efbc91':'#f6e4c0';
  const inset=night?'#424551':warm?'#ebc8a3':grille?'#877966':'#90857b';
  const iron=night?'#202d36':finish==='steel'?'#344b54':'#614941';
  if(night)add.light?.(...start,2.4,'#ffc56e',.38);
  for(let i=0;i<panels;i++){
    const x=start[0]+dx*i,y=start[1]+dy*i,X=x+dx/2,Y=y+dy/2;
    if(!visible(X,Y,48))continue;
    const a=p(x,y),b=p(x+dx,y+dy),depth=street?(a[2]+b[2])/2:0;
    if(street&&(depth>108||Math.min(a[2],b[2])<eye*.46||add.hidden?.(X,Y,2.3,3.1,.5)))continue;
    const detail=!street||depth<52;
    const h=grille?1.58:1.28;
    const at=(t,z)=>p(x+t*dx,y+t*dy,z);
    function paint(c){
      if(street&&depth<eye)c.globalAlpha*=clamp(Math.abs((a[0]+b[0])/2-s.screen[0])/88,.22,1);
      const strip=(left,right,z,top,ink)=>{
        const points=[at(left,z),at(right,z),at(right,top),at(left,top)];
        c.beginPath();for(const [u,v] of points)c.lineTo(u,v);
        c.fillStyle=ink;c.fill();
      };
      strip(0,1,0,.33,inset);strip(0,1,.04,.14,iron);
      if(grille){
        strip(0,1,.33,h,'#27323332');
        strip(0,1,h-.11,h,iron);strip(0,1,.42,.54,iron);
        if(detail)for(let j=1;j<10;j++)strip(j/10,j/10+.028,.5,h,iron);
      }else{
        strip(0,1,.33,h,base);strip(.13,.95,.44,h-.12,inset);
        strip(.15,.93,.45,h-.19,warm?'#dfbd9a':base);
        if(detail&&seed%3===0){
          strip(.16,.92,.52,.81,inset);
          for(let j=0;j<5;j++)strip(.21+.14*j,.29+.14*j,.56,.77,iron);
        }
      }
      strip(0,1,h,h+.075,cap);
      strip(0,.105,0,h+.19,base);strip(.1,.145,0,h+.2,inset);
      strip(-.018,.161,h+.16,h+.27,cap);
      if(!i&&detail){
        if(plaque&&Math.abs(b[0]-a[0])>13){
          const [l,r]=a[0]<b[0]?[a,b]:[b,a];
          const z=(a[1]-at(0,1)[1]+b[1]-at(1,1)[1])/2;
          c.save();c.transform((r[0]-l[0])/36,(r[1]-l[1])/36,0,z/10,l[0],l[1]);
          c.fillStyle='#273d3b';c.fillRect(6,-13,24,6);
          c.fillStyle=night?'#ffce8c':'#fff2cf';c.font='bold 4px "Segoe UI",sans-serif';
          c.textAlign='center';c.textBaseline='middle';c.fillText(plaque,18,-10,22);c.restore();
        }else if(seed%2){
          strip(.18,.36,.72,1.18,iron);
          strip(.2,.34,.95,1.12,cap);strip(.2,.34,.79,.84,inset);
        }
        const [u,v]=at(.063,h+.48),r=Math.max(1,Math.abs(v-at(.063,h+.26)[1]));
        strip(.04,.095,h+.18,h+.48,iron);
        c.fillStyle=night?'#ffd677':'#f8edcd';
        if(finish==='globe'){c.beginPath();c.arc(u,v,r,0,Math.PI*2);c.fill();}
        else{c.fillRect(u-r*.64,v-r,r*1.28,r*1.7);c.fillStyle=iron;c.fillRect(u-r,v-r,r*2,r*.4);}
        if(night){c.globalCompositeOperation='screen';glow(c,u,v,r*4,'#ffc16f85');}
      }
    }
    if(add.panel)add.panel(X,Y,'yard/'+finish+'/'+night,paint);
    else add(X,Y,()=>paint(c),true);
  }
}

export function paintYards(c,p,s,add,visible,buildings){
  const street=!!add.vehicle;
  const sprite=(x,y,draw)=>{
    const [u,v]=p(x,y);
    add(x,y,()=>{c.translate(Math.round(u),Math.round(v));draw();});
  };
  const {depth,plant,park}=blockProps(c,p,s,add,visible,sprite);
  for(const b of buildings){
    if(!b.yard)continue;
    const {plants,parked,walls,pads}=b.yard;
    if(street&&Math.abs(b.x-s.player.x)+Math.abs(b.y-s.player.y)>220)continue;
    if(s.night>.27){
      for(const {x,y,dx,dy,gate,entrance} of pads){
        if(!entrance)continue;
        const a=x+dx*gate-dy*1.5,v=y+dy*gate+dx*1.5;
        if(!visible(a,v,46))continue;
        const home=b.frontages[0].home,color=home?'#ffb458':'#ffde92';
        if(street)add.light?.(a,v,home?3.85:5.5,color,.59);
        else{
          const [u,w]=p(a,v);
          c.save();c.translate(u,w);c.scale(1,s.rain?.68:.48);
          c.globalCompositeOperation='screen';c.globalAlpha=s.night*(s.rain?.53:.4);
          glow(c,0,0,home?24:35,color);
          c.restore();
        }
      }
    }
    for(const [x,y,id,size,kind] of plants){
      if(street){
        const d=p(x,y)[2],small=kind==='pot'||kind==='bush';
        if(d<depth*.7||d>(small?57:133))continue;
      }
      plant(x,y,id,size,kind);
    }
    for(const car of parked)park(...car);
    for(const wall of walls)compound(c,p,s,add,visible,wall,depth);
  }
}
