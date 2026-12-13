import {iso,line,pix,poly} from './district-props.js';

export const effectLifetime=24;
const clamp=n=>Math.max(0,Math.min(1,n));
const ink='#382f31',light='#fff4c5';

// The player sprites face left or right. Draw the animated sleeve over the near arm.
function strike(c,angle,knife,t){
  const side=Math.cos(angle)<0?-1:1;
  c.scale(side,1);
  const aim=Math.atan2(Math.sin(angle)*.68,Math.max(.28,Math.abs(Math.cos(angle))));
  const reach=clamp(t/.085)*clamp((.31-t)/.16);
  const sweep=knife?clamp(t/.19)*1.85-1.05:0;
  const point=(r,a)=>[Math.round(4+r*Math.cos(a)),Math.round(-20+r*Math.sin(a))];
  const hand=point(3+reach*(knife?8:11),aim+sweep*.45+.95*(1-reach));
  const [x,y]=hand,elbow=[Math.round((x+4)*.5),Math.round((y-20)*.5+5-reach*4)];
  if(knife){
    // Leave a tapered, stepped streak across the last few frames of the swing.
    const tip=a=>point(19+reach*3,aim+a);
    for(let i=0;i<11;i++){
      const a=sweep-i*.096;
      line(c,tip(a),tip(a-.096),i<4?'#effcf7':i<8?'#b5ebe8ad':'#b5ebe855');
      if(i<6)line(c,tip(a),point(17+reach*3,aim+a),'#95cbcfb8');
    }
    const a=aim+sweep;
    const blade=(r,s)=>[x+r*Math.cos(a)-s*Math.sin(a),y+r*Math.sin(a)+s*Math.cos(a)];
    poly(c,[blade(2,-2),blade(14,0),blade(7,2),blade(2,2)],ink);
    line(c,blade(2,0),blade(13,0),'#ecfbff');
    line(c,blade(3,1),blade(8,1),'#87b9c7');
    line(c,blade(3,-2),blade(3,2),'#d59950');
  }else if(reach>.5){
    for(const offset of [-4,4])line(c,[x-8,y+offset],[x-2,y+offset],light);
  }
  for(const [dx,dy,width,color] of [[-2,-2,5,ink],[-1,-1,3,'#155461'],[-1,-1,1,'#5e9b91']]){
    for(const [a,b] of [[[5,-20],elbow],[elbow,hand]]){
      const n=Math.max(1,Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));
      for(let i=0;i<=n;i++)pix(c,a[0]+dx+(b[0]-a[0])*i/n,a[1]+dy+(b[1]-a[1])*i/n,width,width,color);
    }
  }
  pix(c,x-3,y-3,6,6,ink);pix(c,x-2,y-2,4,4,'#c67b4e');
  pix(c,x-1,y-2,3,2,'#f1ac69');pix(c,x-2,y,2,2,'#e19157');
}

function reaction(c,project,p,angle,t,dead,reduced){
  const [x,y]=project(p.x,p.y),fall=dead?clamp((t-.1)/.34):0;
  const kick=reduced?0:Math.sin(Math.PI*clamp(t/.25))*4;
  c.save();
  c.translate(Math.round(x+Math.cos(angle)*kick),Math.round(y+Math.sin(angle)*kick*.5));
  if(dead){
    c.globalAlpha*=clamp((.9-t)/.46);
    if(!reduced){
      const step=Math.round(fall*fall*6)/6;
      c.scale(1,1-step*.48);
      c.rotate((Math.cos(angle)<0?-1:1)*step*Math.PI/2);
    }
  }
  const origin=()=>[0,0];
  p.draw(c,origin);
  if(!reduced&&t<.1){
    c.globalCompositeOperation='lighter';c.globalAlpha*=.58;
    p.draw(c,origin);
  }
  c.restore();
}

function impact(c,angle,t,blood,reduced){
  if(t<.16){
    const r=reduced?4:3+Math.round(t*50);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4+.28,dx=Math.cos(a),dy=Math.sin(a);
      line(c,[dx*r*.5,dy*r*.5-20],[dx*r,dy*r-20],i%2?light:'#ffb451');
    }
    pix(c,-1,-21,3,3,light);
  }
  if(!blood||reduced)return;
  for(let i=0;i<10;i++){
    const f=clamp(t/(.29+i*.019)),a=angle+Math.sin(i*8)*1.68;
    if(f===1)continue;
    const distance=f*(8+i%4*4);
    const x=Math.cos(a)*distance,y=Math.sin(a)*distance*.54-20*(1-f*f)-Math.sin(Math.PI*f)*(2+i%5);
    pix(c,x,y,i%3?2:1,2,i%2?'#b62837':'#862037');
    if(i%3===1)pix(c,x,y,1,1,'#ed6546');
  }
}

function stain(c,t,dead,reduced){
  const size=dead?1:.52;
  c.globalAlpha*=.84*clamp((effectLifetime-t)/6);
  const r=size*(reduced?1:clamp((t-.16)/.32));
  if(!r)return;
  for(const [x,y,w,h] of [[-6,-1,11,4],[-3,-2,6,6],[-9,0,3,2],[4,-2,4,3],[9,2,2,1],[-5,-4,2,1],[-12,2,2,1]]){
    pix(c,x*r,y*r,w*r,h*r,'#702033');
    if(w>=4)pix(c,x*r,y*r,(w-1)*r,(h-1)*r,'#9d2936');
  }
}

// Wrap live poses without changing the cached people shared by the simulation and City view.
export function combatLayers(state,people,events){
  if(state.camera||!events?.length)return people;
  const layers=people.slice(),{reduced,player}=state,blood=state.blood!==false;
  for(const hit of events){
    const age=state.t-hit.at;
    if(hit.scene!==state.scene||age<0||age>=effectLifetime)continue;
    const [dx,dy]=iso(hit.fx,hit.fy),angle=Math.atan2(dy,dx);
    if(age<.31&&!state.riding&&!state.seat){
      layers.push({depth:player.x+player.y+.04,draw(c,project){
        c.translate(...project(player.x,player.y));
        strike(c,angle,hit.kind==='knife',reduced?.1:age);
      }});
    }
    const p=hit.target;
    if(!p)continue;
    if(blood)layers.push({depth:-1000,draw(c,project){
      c.translate(...project(p.x,p.y));stain(c,age,hit.dead,reduced);
    }});
    if(age>=(hit.dead?.9:.48))continue;
    const i=people.findIndex(person=>person.id===p.id);
    const pose=hit.dead?p:people[i];
    if(pose&&(hit.dead||age<.25)){
      const layer={depth:pose.depth,draw:(c,project)=>reaction(c,project,pose,angle,age,hit.dead,reduced)};
      if(i<0)layers.push(layer);else layers[i]=layer;
    }
    if(age<.48)layers.push({depth:Math.max(p.depth,player.x+player.y)+.05,draw(c,project){
      c.translate(...project(p.x,p.y));impact(c,angle,age,blood,reduced);
    }});
  }
  return layers;
}
