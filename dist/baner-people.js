import {drawPerson as seatedPose} from './actors.js';
import {cache,surface} from './baner-canvas.js';
import {getAvatar,jacket} from './baner-avatars.js';

// Each ramp runs from the shadow seam through the sunlit edge.
const teal=['#102f36','#1b4d51','#28716d','#45938a','#81beaa'];
const ochre=['#472722','#86431d','#b86b28','#dd9c40','#ffc967'];
const plum=['#37233e','#613459','#885576','#a77696','#d59ab5'];
const indigo=['#182237','#2c3d5b','#3f5a7a','#6184a5','#91b7c7'];
const white=['#3e4454','#757d8b','#b1b5b1','#deddd1','#fff5db'];
const coral=['#4b2329','#812d34','#b84f45','#d87c59','#ffb167'];
const mint=['#213b41','#48746d','#789984','#9dbda5','#e0dfbc'];
const ink='#211f28',defaultHair=['#191922','#29232b','#433331','#66483b','#946954'];
const denim=['#1b1a29','#2b2b3f','#3c4054','#575f73','#7b8392'];
const leather=['#331e20','#633826','#995132','#ca8046','#efb26b'];
const skin=[
  ['#462523','#743e2c','#a35d3c','#c88353','#e8a873'],
  ['#55312c','#8d5032','#bf7750','#de9c6d','#f8c390'],
  ['#352025','#5d3026','#864329','#a85c39','#ce8b59']
];
// Cap colour and jacket follow the original Baner save keys.
const outfits=['red','teal','gold','violet'];
const cast=[
  ['hero',teal,coral,1],['hero',teal,teal,1],['hero',ochre,ochre,1],['hero',plum,plum,1],
  ['guard',indigo,indigo,0],['vendor',white,coral,2],['campus',ochre,indigo,1],
  ['office',white,indigo,0],['sari',plum,ochre,2],['kurta',teal,white,1],
  ['campus',indigo,mint,0],['office',mint,teal,1],['shopper',coral,white,2],
  ['office',indigo,coral,2],['kurta',coral,plum,0],['vendor',teal,leather,0],
  ['sari',mint,coral,1],['shopper',white,ochre,0],['campus',plum,leather,2],
  ['office',plum,white,0],['kurta',ochre,indigo,2],['shopper',indigo,coral,1]
];
const fixed={post:[4],neighbor:[5,15,12,17,5],student:[6,11,18],reader:[7,13],walker:[9,17,8,14],server:[15,5]};
const poses=cache(2800000);

export function drawPerson(ctx,[x,y],o={}){
  const player=!o.kind||o.kind==='player';
  const avatar=player&&typeof o.avatar==='string'?getAvatar(o.avatar):null;
  if(o.seated&&!avatar)return seatedPose(ctx,[x,y],o);
  // A network peer's id is a hash, not a pedestrian animation seed.
  const seed=avatar?0:Math.trunc(Math.abs(o.id??o.variant??0))||0;
  const variants=fixed[o.kind]||fixed.neighbor;
  const look=player?Math.max(0,outfits.indexOf(o.outfit)):
    o.id==null?variants[seed%variants.length]:5+seed%(cast.length-5);
  const u=(o.fx??.6)-(o.fy??.3),v=(o.fx??.6)+(o.fy??.3);
  const food=player&&!o.moving&&!o.riding&&!o.seated&&o.tasting;
  const angle=food?1:Math.round(Math.atan2(Math.abs(u),v)*4/Math.PI);
  const walk=o.moving&&!o.reduced&&!o.seated,run=walk&&o.sprinting;
  const action=o.seated?'sit':food?food.kind:o.riding?'cycle':run?'run':walk?'walk':'rest';
  const rain=o.umbrella&&!o.riding&&!o.seated&&!food?(o.reduced?4:Math.round((o.umbrellaOpen??1)*4)):0;
  const t=o.reduced?0:(o.t||0)+seed%31;
  const frame=food?(o.reduced?2:Math.round(3-3*Math.cos((t-food.start)*Math.PI*4/3))):
    walk?Math.round((o.step||0)*8/Math.PI)%16:
    o.riding||o.reduced?0:Number(Math.sin(t*2)>.48)+2*Number(Math.sin(t*.93)>.82);
  // Steam keeps rising as the fork comes back down.
  const steam=action==='sizzler'?(o.reduced?1:Math.round((t-food.start)*4)%6):0;
  const sprite=poses([avatar?.id,look,angle,action,frame,+rain,steam].join('/'),()=>{
    const costume=avatar?['hero',jacket(avatar,o.outfit),avatar.accent]:cast[look];
    return paint(costume,angle,action,frame,rain,steam,avatar);
  });
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.translate(Math.round(x),Math.round(y));ctx.scale(u<0?-1:1,1);
  ctx.drawImage(sprite,-22,-54);ctx.restore();
}

function paint([role,cloth,accent,skinId],angle,action,frame,rain,steam,avatar){
  const image=surface(44,60),g=image.getContext('2d');
  g.translate(22,54);
  const style=avatar?.id,hair=avatar?.hair??defaultHair,skinTone=avatar?.skin??skin[skinId];
  const rear=angle>2,profile=angle===2;
  const side=[0,Math.SQRT1_2,1,Math.SQRT1_2,0][angle],depth=[1,Math.SQRT1_2,0,-Math.SQRT1_2,-1][angle];
  const hero=role==='hero',guard=role==='guard',sari=role==='sari',kurta=role==='kurta'||style==='bloom'||style==='mint';
  const bag=role==='campus',office=role==='office',long=!avatar&&(sari||kurta||role==='shopper');
  const cycling=action==='cycle',seated=action==='sit',run=action==='run';
  const spoon=['poha','thali','misal','idli','sizzler','biryani'].includes(action);
  const bothHands=action==='burger'||action==='bao';
  const handheld=bothHands||['pizza','chicken','bun','bati','roll','corn'].includes(action);
  const eating=hero&&(spoon||handheld||['cup','fruit','snack','rice','dosa'].includes(action));
  const idle=action==='rest'||eating||seated;
  const phase=frame*Math.PI/8,reach=idle?0:Math.cos(phase),swing=idle?0:Math.sin(phase);
  const glance=idle&&!eating&&frame>=2,breathe=idle&&!eating?frame%2:0;
  const bounce=idle?0:Math.abs(swing)*(run?2:1);
  const hip=cycling?-5*side:0,pelvis=cycling?-10-2.5*depth:seated?-10:-16-bounce;
  const chest=hip+(cycling?6:run?2.4:idle?.2:1)*side,shoulder=pelvis-(cycling?9:11)-breathe;
  const grip=eating&&(spoon?[chest+4-frame*.64,shoulder+3-frame*.46]:
    handheld?[chest+6-frame*(action==='chicken'?.36:.46),shoulder+6-frame]:
    [chest+6-frame*.36,shoulder+5-frame*1.25]);
  const across=Math.abs(depth),near=rear?1:-1;
  const r=(x,y,w,h,color)=>{
    g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  };
  function band(x,y,u,v,width,color){
    const n=Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y)))||1;
    for(let i=0;i<=n;i++)r(x+(u-x)*i/n-(width-1)/2,y+(v-y)*i/n-(width-1)/2,width,width,color);
  }
  function limb(a,b,width,ramp,far){
    band(...a,...b,width,ramp[0]);
    band(...a,...b,width-1,ramp[far?1:2]);
    band(a[0]-.6,a[1],b[0]-.6,b[1],1,ramp[far?2:3]);
  }
  // Opposite heel contacts coincide with the game's step sounds. During
  // recovery the knee rises first and the heel tucks under the hips.
  function leg(s){
    const far=s!==near,lift=Math.max(0,-s*swing);
    const forward=reach*s*(run?8.5:sari?3.6:6),lane=s*(across*2+(idle?.75:0));
    const heel=seated?[lane+side*5,1+depth]:cycling?[s*2.3+side*reach*s*2.1,1+s*swing*2.3]:
      [lane+side*forward,-1+depth*forward*.27-lift*(run?6:3)-(run?bounce*.56:0)];
    const top=[hip+lane,pelvis],knee=seated?[lane+side*5,pelvis+1+depth*2]:cycling?
      [lane+side*(3.5+reach*s*1.5),pelvis+3+s*swing*2]:
      [(top[0]+heel[0])/2+side*lift*(run?5:3),pelvis+7-lift*(run?2:1)];
    const fabric=bag?indigo:denim;
    limb(top,knee,4,fabric,far);limb(knee,[heel[0],heel[1]-1],3,fabric,far);
    r(knee[0]-1,knee[1],2,1,fabric[far?2:3]);
    r(knee[0],knee[1]+1,1,1,fabric[0]);
    const [x,y]=heel,shoe=hero?leather:hair,span=3+side*2;
    r(x-1,y-1,span,2,shoe[0]);r(x-1,y-1,span-1,1,shoe[far?1:3]);
    r(x-1,y-2,3,1,shoe[1]);r(x,y-2,1,1,shoe[far?2:4]);
    r(x-1,y,span,1,bag?white[2]:ink);
  }
  function arm(s){
    const far=s!==near,hold=rain&&!far,carry=!far&&role==='shopper';
    const screen=s*across,anchor=chest+screen*4;
    const top=[anchor,shoulder+1+(far?-1:1)*side];
    const sweep=-s*reach*(run?7:4)*side,acrossBody=reach*depth;
    let elbow=[anchor+screen+sweep*.6-side,top[1]+5+s*acrossBody];
    let hand=[anchor+screen*(1.25+.75*s*acrossBody)+sweep+side,top[1]+10-Math.abs(sweep)*.41+s*acrossBody*2];
    if(eating){
      const steady=far&&(spoon||handheld&&!bothHands);
      elbow=[anchor+side*2,shoulder+6-(steady?0:frame*.6)];
      hand=far?[chest+7,shoulder+5]:grip;
      if(far&&bothHands)hand=[grip[0]+5,grip[1]];
      if(far&&['pizza','bun','bati'].includes(action))hand=[chest+8,shoulder+7];
      if(far&&action==='chicken')hand=[chest+9,shoulder+9];
    }else if(seated){
      elbow=[anchor,top[1]+6];hand=[chest+screen*2.8+side*4,pelvis-1+depth];
    }else if(cycling){
      elbow=[anchor+4*side,top[1]+5];hand=[11*side+4*screen,-12+8*depth];
    }else if(hold){
      elbow=[chest-4,shoulder+7];hand=[chest-5,shoulder+4];
    }else if(run){
      elbow=[elbow[0]-2*side,top[1]+5+s*acrossBody];hand=[elbow[0]+side*5-screen*2,top[1]+4+s*reach*3];
    }else if(office&&!far&&idle){
      elbow=[anchor+screen,shoulder+6];hand=[chest-2+4*side,shoulder+3-Number(glance)];
      r(hand[0],hand[1]-4,3,5,ink);r(hand[0],hand[1]-3,2,3,'#7195aa');
    }
    const sleeve=style==='ember'?accent:cloth;
    limb(top,elbow,4,sleeve,far);
    limb(elbow,hand,3,hero||guard||bag?sleeve:skinTone,far);
    r(elbow[0]-1,elbow[1],2,1,sleeve[1]);
    r(top[0]-1,top[1],2,1,sleeve[far?2:4]);
    if(style==='monsoon'||style==='ember')r(top[0]-1,top[1]+2,3,1,style==='ember'?cloth[2]:accent[3]);
    if(carry){
      const [x,y]=hand;
      r(x-2,y,5,4,leather[0]);r(x-1,y,3,3,leather[3]);
      r(x-3,y+3,7,7,leather[0]);r(x-3,y+3,6,6,ochre[2]);r(x-2,y+4,1,5,ochre[4]);
      r(x+1,y+4,2,4,ochre[1]);
    }
    r(hand[0]-1,hand[1],3,3,skinTone[0]);
    r(hand[0]-1,hand[1],2,2,skinTone[far?2:3]);
    if(!far&&!carry&&!hold&&(office||hero))r(hand[0]-1,hand[1]-1,2,1,white[3]);
  }
  function shirt(){
    const width=3+across;
    for(let j=0;j<=12;j++){
      const x=chest+(hip-chest)*j/12,y=shoulder+j;
      const w=Math.round(width+(j<3?.6:j>=9?-.65:0));
      r(x-w,y,2*w+1,1,cloth[0]);r(x-w+1,y,2*w-1,1,cloth[j<2?3:2]);
      r(x-w+1,y,1,1,cloth[3]);r(x+w-2,y,2,1,cloth[1]);
      if(j%4===0)r(x-w+2,y,2,1,cloth[1]);
      if(j===1||j===9)r(x-w+1,y,w,1,cloth[3]);
    }
    if(!rear){
      const placket=chest+side*2;
      band(placket,shoulder+1,hip+side*2,pelvis,1,cloth[1]);
      r(placket-2,shoulder,4,2,cloth[4]);r(placket-1,shoulder,2,3,skinTone[1]);
      for(let i=4;i<=9;i+=3)r(placket,shoulder+i,1,1,cloth[4]);
      if(office||guard){
        for(const sign of [-1,1])band(chest+sign*2,shoulder,placket,shoulder+6,1,indigo[2]);
        r(placket-1,shoulder+6,3,4,indigo[0]);r(placket-1,shoulder+6,2,3,white[4]);
        r(placket-1,shoulder+8,2,1,accent[2]);
      }
    }
    if(sari||kurta){
      const hem=avatar&&(seated||cycling)?4:kurta?7:13;
      for(let i=0;i<hem;i++){
        const x=hip+reach*side*i*.15,y=pelvis+i,w=4+Math.floor(i*.18);
        r(x-w,y,w*2,1,cloth[1]);r(x-w+1,y,w*2-3,1,cloth[2]);
        r(x-w+2,y,1,1,cloth[3]);r(x+1,y,1,1,cloth[1]);
        if(i===hem-2)r(x-w,y,w*2,1,accent[3]);
      }
      band(chest-3,shoulder,hip+3,pelvis-1,3,accent[1]);
      band(chest-3,shoulder,hip+3,pelvis-1,1,accent[3]);
      band(chest-3,shoulder,chest-4-Math.abs(reach)*side*2,pelvis+3,2,accent[2]);
    }else if(style==='dusk'){
      r(chest-4,shoulder,8,3,cloth[1]);r(chest-4,shoulder,7,2,cloth[3]);
      if(rear){
        r(chest-3,shoulder+2,6,3,cloth[3]);r(chest-2,shoulder+5,4,1,cloth[1]);
      }else{
        for(const s of [-1,1])r(chest+side*2+s,shoulder+2,1,4,accent[4]);
        r(hip-2,pelvis-3,5,3,cloth[1]);r(hip-1,pelvis-3,3,2,cloth[3]);
      }
    }else if(style==='monsoon'||style==='ember'){
      r(hip-3,pelvis-1,7,1,accent[3]);r(hip-3,pelvis,7,1,cloth[1]);
      if(!rear){
        band(chest+side*2,shoulder+1,hip+side*2,pelvis-2,1,accent[3]);
        r(chest+side+1,shoulder+3,2,2,accent[4]);
      }
    }else if(hero){
      band(chest+3,shoulder,hip-3,pelvis,2,leather[0]);
      band(chest+3,shoulder,hip-3,pelvis,1,leather[3]);
      r(chest+1,shoulder+2,2,1,leather[4]);
      const x=hip-6+reach,y=pelvis-2+bounce*.5;
      r(x,y,6,6,leather[0]);r(x,y+1,5,4,leather[2]);r(x,y,5,2,leather[3]);
      r(x+2,y+2,1,2,ochre[4]);r(x+1,y,3,1,leather[4]);r(x+1,y+2,1,1,leather[1]);
      r(chest-2,shoulder-1,5,1,cloth[3]);
    }else if(bag){
      for(const j of [-1,1])r(chest+3*j,shoulder,2,8,accent[0]);
      if(rear||profile){
        const x=chest-4-side*2;
        r(x,shoulder+1,8,11,accent[0]);r(x+1,shoulder+1,6,10,accent[2]);
        r(x+1,shoulder+2,5,1,accent[4]);r(x+1,shoulder+6,6,4,accent[1]);
        r(x+1,shoulder+6,6,1,accent[3]);
      }
    }
  }
  // These details share the same head anchor as the gait, idle glance and
  // seated pose. Draw the near side last so a profile keeps its face clear.
  function hairstyle(x,y){
    const back=x-Math.round(2*side),front=x+Math.round(2*side);
    if(style==='monsoon'){
      for(const [dx,dy] of [[-4,0],[-3,-1],[-1,-2],[1,-1],[2,0]]){
        r(x+dx,y+dy,3,3,hair[0]);r(x+dx,y+dy,2,1,hair[2]);
      }
      r(back-2,y-2,5,1,accent[3]);
      for(const s of [-1,1]){
        if(side&&s===1)continue;
        const a=side?x-3:x+4*s;
        band(back+2*s,y-2,a,y+2,1,accent[2]);
        r(a-1,y+2,3,4,accent[0]);r(a-1,y+2,2,3,accent[3]);r(a-1,y+2,1,2,accent[4]);
      }
    }else if(style==='bloom'){
      r(back-2,y-4,5,4,hair[0]);r(back-3,y-3,7,2,hair[1]);
      r(back-2,y-3,3,1,hair[3]);r(back-2,y-2,1,1,hair[2]);
      for(const s of [-2,0,2]){
        const a=y-1+Number(!s);
        r(back+s-1,a,2,2,accent[3]);r(back+s-1,a,1,1,accent[4]);r(back+s,a+1,1,1,ochre[3]);
      }
      r(x-3,y+6,1,2,ochre[4]);if(!side)r(x+3,y+6,1,2,ochre[4]);
    }else if(style==='mint'){
      r(x-3,y,7,3,hair[1]);r(x-2,y-1,5,1,hair[2]);
      r(x-4,y+1,2,7,hair[0]);r(x-4,y+2,1,4,hair[3]);
      if(!side||rear)r(x+3,y+1,2,7,hair[0]);
      if(rear){r(x-3,y+3,7,5,hair[1]);r(x-2,y+6,4,1,hair[2]);}
      else{
        const left=x-2+Math.round(side);
        r(x-3,y+4,5,1,hair[0]);
        for(const a of profile?[x+2]:[left,x+2]){
          r(a,y+3,1,3,hair[1]);r(a-1,y+4,3,1,hair[0]);
          r(a,y+4,1,1,avatar.coat[4]);r(a-1,y+3,1,1,skinTone[4]);
        }
      }
    }else if(style==='dusk'){
      const root=back-1,tip=root-5-side+reach*2;
      band(root,y-1,root-2,y-2,4,hair[0]);
      band(root-2,y-2,tip,y+6-bounce,3,hair[1]);
      band(root-3,y-2,tip-1,y+4-bounce,1,hair[3]);
      r(tip-1,y+7-bounce,1,2,hair[0]);
      r(root-1,y-2,3,2,accent[2]);r(root-1,y-2,2,1,accent[4]);
    }else if(style==='cherry'){
      for(const s of [-1,1]){
        if(side&&s===1&&!rear)continue;
        const a=x+3*s-side;
        for(let i=0;i<5;i++){
          const b=a+(i%2)*s-.4*i*side+reach*i*.35;
          r(b-1,y+3+2*i,3,3,hair[0]);r(b-1,y+3+2*i,2,1,i===1||i===4?accent[4]:hair[3]);
        }
      }
      band(x-3,y+2,x,y,1,hair[3]);band(x,y,x+3,y+2,1,hair[2]);
    }else if(style==='ember'||style==='sunny'){
      if(style==='sunny'){
        r(x-4,y-1,9,4,accent[0]);r(x-3,y-2,7,5,accent[2]);r(x-2,y-3,5,1,accent[1]);
        for(const s of [-1,1]){
          band(x+3*s,y-1,rear?x:front,y+2,2,accent[1]);
          band(x+3*s,y-1,rear?x:front,y+1,1,accent[3]);
        }
        r(x-3,y-2,4,1,accent[4]);
      }else{
        for(const [dx,dy] of [[-3,0],[-1,-1],[1,-2],[3,-1]]){
          band(x+dx,y+dy,x+dx-1,y+2,2,hair[0]);r(x+dx,y+dy,1,1,hair[3]);
        }
      }
      if(!rear){
        const left=profile?x:x-2+Math.round(side);
        r(left,y+6,x+4-left,1,hair[1]);r(left+1,y+7,x+2-left,style==='sunny'?2:1,hair[0]);
        r(left,y+5,1,1,hair[0]);r(front,y+6,1,1,skinTone[2]);
      }
    }
  }
  function head(){
    const x=Math.round(chest+(run||cycling?side:0)+Number(glance)),y=Math.round(shoulder-8);
    r(x-1,y+5,3,4,skinTone[1]);
    r(x-3,y+1,7,5,hair[0]);r(x-2,y,5,7,hair[1]);
    r(x-2,y+1,4,1,hair[3]);r(x-3,y+2,2,2,hair[2]);r(x+1,y+4,2,2,hair[0]);
    r(x-2,y+4,2,1,hair[2]);r(x-1,y+6,3,1,hair[0]);
    if(!rear){
      const left=profile?x+1:x-2+Math.round(side);
      r(left,y+3,x+4-left,3,skinTone[1]);
      r(left,y+3,x+3-left,3,skinTone[3]);r(left,y+6,x+3-left,1,skinTone[2]);
      r(left,y+3,1,2,skinTone[4]);r(x+2,y+4,1,1,ink);
      if(!profile)r(left,y+4,1,1,ink);
      r(x+side*3,y+5,1,1,skinTone[4]);
      r(x+side,y+6,2,1,skinTone[1]);
      if(role==='vendor'||guard)r(x+side*2-1,y+6,3,1,hair[1]);
      if(office)r(left,y+4,x+3-left,1,hair[1]);
    }
    if(angle!==4&&angle!==0)r(x-2*side,y+5,1,2,skinTone[2]);
    if(long){
      const back=x-2-side*2;
      r(back-1,y+1,2,6,hair[0]);r(back-1,y+2,1,3,hair[3]);
      if(sari){r(back-2,y+3,4,4,hair[0]);r(back-1,y+3,2,1,hair[3]);}
      else{
        band(back,y+4,back+reach*2-1,y+12,3,hair[0]);
        r(back-1,y+6,3,1,accent[3]);r(back-1,y+3,1,2,hair[3]);
      }
      if(!rear)r(back+1,y+6,1,2,ochre[4]);
    }
    if(avatar&&style!=='scout')hairstyle(x,y);
    else if(hero||guard){
      r(x-4,y+1,8,2,accent[0]);r(x-3,y,7,2,accent[1]);r(x-2,y-1,5,1,accent[1]);
      r(x-3,y,6,2,accent[2]);r(x-2,y-1,4,1,accent[3]);r(x-3,y,2,1,accent[4]);
      r(x+1,y,1,2,accent[1]);r(x-3,y+2,7,1,accent[1]);
      if(rear){r(x-2,y+2,3,1,hair[1]);r(x-1,y+1,2,1,accent[0]);r(x-3,y+2,1,1,accent[3]);}
      else{r(x-2+side*2,y+2,6,1,accent[0]);r(x-2+side*2,y+1,5,1,accent[3]);}
    }
  }
  leg(-near);leg(near);
  if(rain){
    const shaft=chest-5,top=shoulder-22+(4-rain);
    r(shaft,top,1,27,hair[0]);
    for(const [i,radius] of [2,5,8,10,12,13,14,15,15,16].entries()){
      const w=Math.max(2,Math.round(radius*rain/4));
      const x=shaft-w,y=top+i+2;
      r(x,y,w*2,1,accent[0]);r(x+1,y,2*w-2,1,accent[1]);
      r(x+2,y,w,1,accent[2]);r(x+3,y,w*.42,1,accent[3]);
    }
    for(let i=1-rain*4;i<rain*4-2;i+=6)r(shaft+i,top+12,Math.min(5,rain*4-i),1,accent[0]);
  }
  if(side)arm(-near);
  shirt();
  if(!side)arm(-near);
  arm(near);head();
  if(eating){
    const [x,y]=grip;
    if(action==='cup'){
      r(x-1,y-4,5,5,leather[0]);r(x,y-3,3,4,coral[3]);
      r(x-1,y-4,5,1,white[4]);r(x,y-3,1,3,ochre[4]);
    }else if(action==='poha'){
      // Keep the steel katori level. The spoon arcs up past the near rim.
      const u=chest+8,v=shoulder+2,tip=u-frame*.94,lift=v-frame*.7;
      r(u-5,v,10,3,ink);r(u-3,v+2,6,2,ink);r(u-4,v,8,2,'#92a6ac');
      r(u-3,v+2,6,1,white[1]);r(u-5,v,10,1,white[4]);r(u-3,v+1,2,1,white[4]);
      r(u-4,v-1,8,1,'#c88925');r(u-3,v-2,6,2,'#ffdb51');
      r(u-2,v-1,1,1,leather[1]);r(u+1,v-2,2,1,'#588537');r(u+3,v-1,1,1,white[4]);
      band(x,y,tip,lift,1,white[2]);r(tip-1,lift,3,1,white[4]);r(tip,lift-1,2,1,'#ffdb51');
    }else if(action==='biryani'){
      r(5,-25,11,4,leather[0]);r(6,-24,9,4,ochre[1]);r(7,-24,5,3,ochre[2]);
      r(8,-23,2,2,ochre[4]);r(4,-25,13,1,ochre[4]);r(7,-21,7,1,ochre[3]);
      r(5,-26,11,1,ochre[3]);r(6,-27,9,2,'#f8c158');r(8,-28,5,2,white[4]);
      r(7,-26,2,1,white[4]);r(9,-27,1,1,ochre[2]);r(12,-27,2,1,'#6b992d');
      const tip=9-frame*1.1,lift=-26-frame*.5;
      band(x,y,tip,lift,1,white[2]);r(tip-1,lift,3,1,white[4]);
      r(tip-1,lift-1,3,1,'#f8bd52');r(tip,lift-2,1,1,white[4]);
    }else if(action==='sizzler'){
      // Cast iron pan on a wooden trivet. Hold the board below the hot rim.
      r(3,-23,14,2,leather[1]);r(4,-23,12,1,ochre[3]);
      r(4,-26,12,3,ink);r(3,-25,14,1,ink);r(5,-24,8,1,white[0]);
      r(5,-27,10,2,'#6e8435');r(6,-28,3,2,white[4]);r(7,-27,2,1,'#f7cd61');
      r(9,-27,5,2,'#ae4126');r(10,-28,2,2,'#ed8b30');r(12,-26,1,1,leather[0]);
      r(13,-28,1,2,'#efbd59');r(15,-28,1,2,'#b9c953');
      for(const i of [0,1,2]){
        const rise=(steam+2*i)%6;
        const sx=7+4*i+Math.round(Math.sin(rise+i)),sy=-29-rise;
        r(sx,sy,1,2,rise<3?white[3]:white[2]);
        if(rise<4)r(sx+1,sy-1,1,1,white[4]);
      }
      const tip=8-frame*.96,lift=-25-frame*.67;
      band(x,y,tip,lift,1,white[2]);r(tip-1,lift,3,1,white[4]);
      r(tip,lift-1,2,1,'#e5842c');r(tip+1,lift-2,1,1,'#8aab38');
    }else if(spoon){
      const u=chest+9,v=shoulder+4;
      // The tray stays level in the far hand as the near hand scoops.
      r(u-6,v-1,13,2,ink);r(u-4,v+1,9,1,white[1]);
      r(u-6,v-1,13,1,white[4]);r(u-5,v,11,1,white[2]);r(u-4,v,3,1,white[4]);
      if(action==='misal'){
        r(u-6,v-3,9,3,white[1]);r(u-5,v-4,7,3,'#982c1e');
        for(const i of [-5,-3,-2,0,1])r(u+i,v-4+i%2,1,2,'#ffc34c');
        r(u-3,v-3,2,1,'#f1cfdb');r(u,v-4,1,1,'#74a442');
        for(const i of [3,5]){
          r(u+i,v-4,2,3,'#f2ce8b');r(u+i,v-5,2,2,'#bd6230');r(u+i,v-5,1,1,'#f4a44a');
        }
      }else{
        r(u+3,v-4,4,3,white[1]);r(u+3,v-4,4,1,'#f2bd68');r(u+4,v-4,2,2,'#bd4619');
        if(action==='idli'){
          for(const i of [-6,-1]){
            r(u+i,v-3,4,2,'#d1bb99');r(u+i+1,v-4,2,2,'#fffdec');r(u+i,v-3,3,1,white[4]);
          }
        }else{
          r(u-6,v-4,4,3,white[1]);r(u-6,v-4,4,1,'#f7bf25');r(u-4,v-4,1,1,'#8d4927');
          r(u-2,v-3,5,2,'#ffe9bc');r(u-1,v-4,3,2,'#fffdec');
          r(u+1,v-3,1,1,'#708b32');r(u+3,v-2,2,1,'#85ae36');
        }
      }
      const tip=u-1-frame*.96,lift=v-2-frame*.68;
      band(x,y,tip,lift,1,white[2]);r(tip-1,lift,3,1,white[4]);
      r(tip,lift-1,2,1,action==='misal'?'#e0641f':action==='thali'?'#f7bd45':'#fffdec');
    }else if(action==='pizza'){
      r(5,-22,11,3,leather[0]);r(5,-22,11,1,'#fff2c4');r(6,-21,9,1,'#d44931');
      r(7,-20,3,1,skinTone[3]);r(7,-19,2,1,skinTone[2]);
      r(8,-23,7,1,'#e9a038');r(12,-23,2,1,'#b33124');
      if(frame>0&&frame<6)band(x+2,y-1,10,-23,1,'#ffe69c');
      for(let j=0;j<6;j++){
        const h=1+Math.floor(j/2);
        r(x+j-1,y-2-h*.5,1,h+1,'#b85926');
        r(x+j-1,y-2-h*.5,1,h,'#ffd463');
      }
      r(x+4,y-4,2,4,'#cf7128');r(x+4,y-4,1,3,'#ffac49');
      r(x+1,y-3,1,1,'#ba3324');r(x+3,y-2,1,1,'#b82c24');r(x+3,y-4,1,1,'#75a03f');
    }else if(action==='chicken'){
      r(8,-22,7,4,'#af2931');r(7,-23,9,2,'#d33432');
      for(const i of [9,12])r(i,-22,2,4,white[3]);
      for(const i of [8,12]){r(i,-25,3,2,ochre[2]);r(i+1,-26,2,2,ochre[4]);}
      r(7,-23,9,1,white[4]);r(9,-18,5,1,white[0]);
      r(8,-18,3,1,skinTone[3]);r(8,-17,2,1,skinTone[2]);
      band(x+1,y-2,x+4,y+1,2,white[3]);r(x+4,y+1,2,1,white[4]);
      r(x-1,y-4,4,3,ochre[1]);r(x,y-5,2,5,ochre[2]);
      r(x-1,y-4,3,2,'#e09129');r(x,y-5,2,1,'#ffcf63');r(x+2,y-3,1,1,'#ffb84c');
    }else if(action==='bati'){
      // Keep the dal and churma level while lifting a torn piece of bati.
      r(4,-21,14,2,ink);r(4,-21,14,1,white[4]);r(5,-20,12,1,white[2]);
      r(8,-19,3,1,skinTone[3]);r(4,-23,5,2,white[1]);r(4,-24,5,1,'#ffc820');
      r(7,-24,1,1,'#578337');r(13,-23,5,2,white[1]);r(13,-24,5,1,ochre[2]);
      r(14,-25,3,2,ochre[3]);r(15,-25,1,1,white[4]);
      r(9,-24,4,3,ochre[1]);r(10,-25,2,4,ochre[2]);r(9,-24,3,1,ochre[4]);
      r(x-2,y-4,5,4,ochre[1]);r(x-1,y-5,3,5,ochre[2]);
      r(x-2,y-4,4,2,ochre[3]);r(x-1,y-5,2,1,ochre[4]);r(x,y-4,1,2,ochre[1]);
      r(x-2,y-2,3,1,'#ffc820');r(x-2,y-3,1,1,white[4]);
    }else if(action==='bun'){
      // The other half rests cut-side up on the saucer.
      r(6,-21,10,1,white[4]);r(7,-20,8,1,white[2]);r(8,-19,3,1,skinTone[3]);
      r(9,-23,6,2,ochre[1]);r(10,-24,4,2,'#ffdc82');r(11,-24,2,1,'#fff1a9');
      r(x-1,y-3,7,3,ochre[1]);r(x,y-5,5,5,ochre[2]);
      r(x+1,y-5,3,1,ochre[4]);r(x,y-4,2,1,'#e5893b');
      r(x-1,y-3,6,1,'#fff3b0');r(x,y-2,6,1,'#ffd15e');r(x+3,y-1,1,1,'#fff5ba');
    }else if(action==='roll'||action==='corn'){
      const roll=action==='roll';
      r(x-1,y-7,6,8,leather[0]);r(x,y-7,5,7,roll?'#d78c46':'#eebc30');
      r(x+1,y-8,3,7,roll?'#f2c784':'#ffe073');
      if(roll){
        r(x+1,y-8,1,2,'#609542');r(x+2,y-7,1,1,'#a94328');r(x+3,y-8,2,1,white[3]);
        r(x-1,y-3,6,4,white[2]);r(x,y-2,3,3,white[4]);r(x-1,y-3,5,1,'#ef654b');
      }else{
        for(let i=0;i<3;i++){r(x+1,y-6+i*2,1,1,'#a44a28');r(x+3,y-7+i*2,1,1,'#9e5129');}
        r(x-1,y-2,3,3,'#66933a');r(x+2,y-1,2,3,'#85ad52');
      }
    }else if(action==='bao'){
      r(x+1,y-5,6,5,'#dbcaae');r(x+2,y-6,4,4,'#fff9e7');
      r(x,y-4,6,3,'#8d341f');r(x+1,y-5,3,2,'#d74d23');r(x+4,y-4,1,1,'#ff8a3e');
      for(const i of [0,2,5])r(x+i,y-4-i%2,1,1,'#71aa3f');
      r(x-1,y-2,8,2,'#e7d7bc');r(x,y-2,5,2,'#fffdf3');r(x+4,y-3,2,2,'#fffdf3');
      r(x,y,7,1,'#c0a17c');r(x+1,y+1,5,1,'#eacda6');r(x+6,y,2,2,skinTone[3]);
    }else if(action==='burger'){
      r(x-1,y-3,9,4,leather[0]);r(x,y-5,7,3,ochre[2]);r(x+1,y-6,5,2,'#e69a3f');
      for(const i of [1,3,5])r(x+i,y-5,1,1,'#ffe7a4');
      r(x-1,y-3,9,1,'#7cac40');r(x+1,y-2,6,1,'#c53524');r(x+4,y-2,2,2,'#ffca4a');
      r(x,y,7,1,ochre[3]);r(x,y+1,7,2,white[2]);r(x+1,y,2,2,white[4]);
      r(x+3,y+1,3,1,white[4]);r(x+6,y,2,2,skinTone[3]);
    }else{
      const color={rice:'#e8a543',dosa:'#f3c364',snack:'#c7742a',fruit:'#d94d38'}[action];
      r(chest+2,shoulder+3,12,2,white[0]);r(chest+2,shoulder+3,12,1,white[4]);
      r(chest+4,shoulder+4,8,1,white[2]);
      r(chest+4,shoulder+1,8,2,ochre[1]);r(chest+4,shoulder+1,7,1,color);
      if(action==='dosa')r(chest+3,shoulder,10,1,ochre[4]);
      else for(const i of [4,7,10])r(chest+i,shoulder,2,2,i===10?mint[2]:color);
      r(x,y-1,3,2,color);r(x,y-1,2,1,ochre[4]);
    }
    r(x-1,y,2,2,skinTone[3]);
  }
  return image;
}
