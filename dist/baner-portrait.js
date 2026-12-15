import {surface} from './baner-canvas.js';
import {getAvatar,jacket} from './baner-avatars.js';

// The picker and the phone camera use the same close-up. Add two half-tones
// to the street palette for shading at this scale.
function between(a,b){
  const v=parseInt(a.slice(1),16),w=parseInt(b.slice(1),16);
  return '#'+(((v&0xfefefe)+(w&0xfefefe))>>1).toString(16).padStart(6,'0');
}
const fabric=c=>[c[0],c[1],between(c[1],c[2]),c[2],c[3],c[4]];
const portraits=new Map();
export function portrait(outfit='red',id='scout'){
  const avatar=getAvatar(id)||getAvatar('scout'),style=avatar.id,key=style+'/'+outfit;
  if(portraits.has(key))return portraits.get(key);
  const sprite=surface(82,93),g=sprite.getContext('2d');
  const coat=fabric(jacket(avatar,outfit)),cap=fabric(avatar.accent),{hair,skin:s}=avatar;
  const skin=[s[0],s[1],s[2],between(s[2],s[3]),s[3],between(s[3],s[4]),s[4]];
  const ink=hair[0];
  const r=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  // Fill horizontal runs instead of blurring the edge with antialiasing.
  function poly(color,...v){
    for(let y=0;y<93;y++){
      const edge=[];
      for(let i=0;i<v.length;i+=2){
        const j=(i+2)%v.length;
        if((v[i+1]>y)===(v[j+1]>y))continue;
        edge.push(Math.round(v[i]+(v[j]-v[i])*(y-v[i+1])/(v[j+1]-v[i+1])));
      }
      edge.sort((a,b)=>a-b);
      for(let i=0;i<edge.length;i+=2)r(edge[i],y,edge[i+1]-edge[i],1,color);
    }
  }
  function oval(x,y,rx,ry,color){
    for(let dy=-ry;dy<=ry;dy++){
      const w=Math.round(rx*Math.sqrt(1-(dy/(ry+.4))**2));
      r(x-w,y+dy,w*2+1,1,color);
    }
  }
  if(style==='mint'){
    poly(ink,11,52,13,21,24,8,48,5,63,12,69,26,71,53,66,60,51,64,27,63,15,58);
    poly(hair[2],13,54,15,29,22,22,21,47,25,58,36,60,20,59);
    poly(hair[1],61,16,67,25,69,53,64,58,55,60);
    r(64,28,2,24,hair[2]);r(66,29,1,17,hair[3]);
  }
  if(style==='dusk'){
    poly(ink,46,19,52,6,61,4,70,6,77,14,79,30,75,49,76,58,81,62,72,65,65,62,60,53,59,23);
    poly(hair[2],53,14,60,6,68,7,76,17,77,29,72,44,72,24,67,17);
    poly(hair[3],60,8,66,8,74,16,75,22,68,13);
    poly(hair[1],63,19,70,24,69,46,72,60,66,54,63,46);
    oval(57,12,7,9,cap[2]);oval(54,11,6,7,cap[4]);
  }
  // Back of the collar and the near shoulder.
  poly(ink,0,92,3,76,8,69,25,62,25,57,32,54,54,55,58,60,58,63,73,69,79,76,82,91,82,93,0,93);
  poly(coat[2],1,93,5,75,10,70,29,62,53,62,73,71,78,78,81,93);
  poly(coat[4],1,93,5,77,9,71,24,65,15,75,11,87);
  poly(coat[3],18,93,22,70,30,65,47,67,55,93);
  poly(coat[3],57,70,60,66,72,71,77,77,79,89,71,85);
  poly(coat[1],68,75,73,80,80,93,55,93,55,76);
  poly(coat[5],5,76,9,71,21,67,14,71);
  poly(coat[0],11,93,14,79,18,75,16,85,19,93);
  poly(coat[0],68,93,67,81,70,75,69,84,74,93);
  poly(ink,28,61,55,60,51,75,40,93,33,80);
  poly('#eee2c7',31,62,51,61,49,70,40,88,34,74);
  poly('#b59e8b',31,62,51,61,51,66,42,73,34,70);
  poly(skin[1],31,50,50,51,49,64,44,68,37,68,31,64);
  poly(skin[3],31,52,45,58,42,65,37,65,32,62);
  poly(coat[1],27,56,38,83,39,91,19,67);
  poly(coat[4],27,57,36,82,22,68);
  poly(coat[5],27,57,33,71,24,63);
  poly(coat[1],53,55,62,68,45,84,41,88);
  poly(coat[3],54,58,60,68,45,81);
  poly(coat[4],54,58,57,66,48,76);
  if(style==='dusk'){
    poly(coat[3],23,66,39,75,56,64,66,72,58,93,23,93);
    for(const x of [29,50]){r(x-1,70,4,3,coat[1]);r(x,71,2,13,'#fce7c9');r(x,83,2,3,cap[4]);}
  }else if(style==='bloom'||style==='mint'){
    poly(coat[3],25,65,40,72,54,64,63,93,16,93);
    poly(cap[4],25,65,40,72,54,64,52,68,40,75,27,69);
    r(39,74,2,19,coat[2]);
    for(const y of [77,83,89])r(39,y,2,2,cap[5]);
    for(const x of [24,52])for(const y of [78,87]){
      r(x,y,5,1,coat[4]);r(x+2,y-2,1,5,cap[4]);r(x+2,y,1,1,cap[5]);
    }
  }else if(style==='ember'){
    poly(cap[4],2,93,6,75,10,71,19,68,12,78,11,93);
    poly(cap[3],65,68,74,72,78,78,80,93,72,93,68,77);
    r(52,75,9,9,cap[5]);r(54,77,5,5,coat[2]);r(55,78,3,2,cap[5]);
  }else{
    // A leather strap and brass buckle.
    poly('#271c27',19,93,57,63,62,65,65,69,35,93);
    poly('#965135',22,93,58,64,63,68,31,93);
    poly('#cf7943',24,93,58,64,60,65,27,93);
    poly('#59302b',32,93,63,68,63,71,36,93);
    poly('#3d282b',37,78,44,73,52,80,45,86);
    poly('#ffc86b',38,78,44,74,50,80,45,84);
    poly('#79422e',40,78,44,76,48,80,45,82);
    r(42,78,3,2,'#ffdf91');r(20,88,4,1,coat[5]);r(56,85,8,2,coat[4]);
  }
  // Hair, ears and warm reflected light.
  poly(ink,18,17,29,10,52,9,64,18,64,37,60,50,53,56,32,58,21,49,17,34);
  poly(hair[2],21,29,58,20,63,26,61,39,54,48,24,44);
  for(const x of [16,56]){
    r(x,34,9,11,ink);r(x+1,45,8,3,ink);r(x+2,35,6,10,skin[3]);r(x+3,38,4,5,skin[1]);
  }
  poly(ink,21,26,58,24,58,45,54,54,46,61,35,61,26,55,21,45);
  poly(skin[2],22,27,57,28,56,47,51,54,45,59,35,59,26,52,22,43);
  poly(skin[4],22,27,53,27,53,45,49,53,44,56,34,56,26,49,22,43);
  poly(skin[5],23,30,39,30,35,42,29,43,27,47,23,41);
  poly(skin[3],50,35,54,33,55,45,48,53,44,53,50,46);
  poly(skin[2],22,26,54,26,56,32,41,30,27,32,23,35);
  poly(hair[1],22,20,34,23,29,29,25,29,23,36,21,32);
  poly(hair[1],46,21,59,19,58,41,55,43,54,35,50,26);
  r(56,26,2,8,hair[3]);r(58,23,3,4,hair[3]);r(21,25,2,4,hair[3]);
  // Brows, irises and cheek highlights.
  for(const x of [26,42]){
    r(x,33,9,2,hair[1]);r(x+1,32,6,1,hair[1]);
    r(x+1,37,7,4,skin[2]);r(x+1,36,7,2,ink);r(x,37,1,1,hair[2]);
    r(x+1,38,7,3,'#ffe9bf');r(x+2,37,4,5,ink);r(x+2,41,3,1,hair[3]);r(x+2,37,2,2,'#fff2cf');
    r(x,43,5,1,skin[3]);r(x+1,44,3,1,'#e18a5c');
  }
  r(33,33,2,2,skin[1]);r(41,34,2,1,skin[1]);r(37,39,2,6,skin[5]);
  r(36,44,3,2,skin[6]);r(37,46,5,1,skin[2]);r(41,44,1,2,skin[3]);
  r(33,49,12,2,skin[1]);r(32,48,2,2,skin[2]);r(44,48,2,2,skin[2]);r(35,50,8,2,skin[0]);
  r(34,49,10,1,'#ffebc3');r(36,52,6,1,skin[3]);r(35,54,7,1,skin[5]);
  if(style==='scout'){
    // The original cap badge and turned brim.
    poly(ink,16,22,17,13,22,7,32,3,48,3,57,6,63,13,65,23,58,28,34,26,19,29,8,26,9,23);
    poly(cap[2],18,22,19,13,24,8,33,5,47,4,57,8,62,14,63,22,58,25,38,22);
    poly(cap[3],19,22,19,14,24,8,32,5,44,5,50,13,54,21,39,19);
    poly(cap[4],20,16,22,10,31,6,39,6,26,11);
    poly(cap[1],55,8,60,12,63,21,59,23,59,15);
    r(36,2,7,2,cap[1]);r(37,2,4,1,cap[5]);
    r(30,10,9,7,cap[1]);r(31,9,7,8,'#ffda87');r(32,11,5,3,coat[2]);r(32,13,2,3,coat[2]);r(34,12,2,1,'#ffdf96');
    poly(cap[1],10,24,25,18,44,18,56,22,51,24,34,23,18,27,10,26);
    poly(cap[4],11,24,25,19,43,19,54,22,30,21,17,25);
    poly(cap[5],11,24,22,20,33,19,29,20,14,25);
    r(54,19,2,1,cap[4]);r(58,20,3,1,cap[4]);
  }
  if(style==='bloom'||style==='dusk'){
    if(style==='bloom'){
      oval(51,12,13,12,ink);oval(52,11,10,9,hair[2]);oval(55,12,7,7,hair[1]);
      oval(49,5,4,2,hair[3]);
    }
    poly(ink,16,34,15,23,20,13,30,8,48,7,59,12,65,22,65,34,60,36,55,32,45,23,32,27,21,34);
    poly(hair[2],17,28,19,17,26,13,36,10,46,9,40,18,28,21);
    poly(hair[1],20,32,25,21,37,16,44,9,42,20,31,26,25,27);
    poly(hair[3],18,25,23,16,36,12,30,15,25,18);
    poly(hair[2],46,10,56,13,62,22,63,29,55,21);
    poly(hair[1],44,14,50,20,61,27,59,32,50,26);
    if(style==='bloom'){
      for(const [x,y] of [[41,8],[46,6],[51,6],[56,8],[60,11],[63,16]]){
        oval(x,y,3,3,cap[2]);oval(x,y-1,3,2,cap[5]);r(x,y-1,2,2,'#eeb348');
      }
      r(37,32,3,3,'#a62444');r(38,31,1,1,'#cf4844');
      for(const x of [19,60]){
        r(x,45,2,5,'#fbc566');r(x-2,49,6,3,'#ea9145');r(x-1,49,3,2,'#ffed96');r(x,52,2,2,cap[5]);
      }
    }else{
      poly(hair[1],32,18,25,31,22,43,20,33,21,26);
      poly(hair[2],53,22,58,29,58,46,54,38);
      r(60,45,3,3,cap[4]);r(19,45,3,3,cap[4]);
    }
  }
  if(style==='mint'){
    poly(ink,14,36,14,20,20,11,37,4,53,6,63,13,68,25,65,38,57,33,54,27,39,29,41,24,37,30,23,31,22,45,18,48,18,30);
    poly(hair[1],15,25,18,17,26,10,39,6,51,8,60,13,66,24,60,30,54,19,52,26,44,26,46,15,36,27,24,28,27,18,20,29,19,41,16,34);
    poly(hair[2],16,28,20,16,31,10,42,7,32,14,23,19);
    poly(hair[2],27,25,30,17,39,12,48,13,41,18,35,22,39,16);
    poly(hair[2],46,9,57,13,63,21,59,23,56,17,51,16);
    r(19,21,4,2,hair[3]);r(28,17,8,2,hair[3]);r(37,16,4,1,hair[3]);
    r(59,25,5,2,'#ffc96c');r(59,28,6,1,'#ffe290');
    for(const x of [30,47]){
      for(const [dx,dy,w,h] of [[-4,-6,8,1],[-4,6,8,1],[-7,-3,2,7],[5,-3,2,7]]){
        r(x+dx,39+dy,w,h,ink);
      }
      for(const a of [-1,1])for(const b of [-1,1]){
        r(x+a*5-1,39+b*4,2,1,ink);r(x+a*4-1,39+b*5,2,1,ink);
      }
      r(x-4,35,3,1,'#fff4d5');r(x-5,36,2,1,'#fff4d5');
    }
    r(36,37,5,2,ink);r(19,36,5,2,ink);r(53,36,7,2,ink);r(59,46,3,3,cap[5]);
  }
  if(style==='monsoon'){
    // Tight curls and gold ear pads.
    oval(40,21,26,14,ink);
    for(const [x,y,size] of [[20,23,8],[25,15,8],[33,11,9],[44,11,10],[51,12,8],[59,18,8],[63,26,7],
      [28,23,7],[37,20,9],[47,21,8],[55,25,7]]){
      oval(x,y,size,size,ink);oval(x,y-1,size-2,size-2,hair[1]);
      oval(x-2,y-3,size-4,2,hair[2]);r(x-3,y-5,3,1,hair[3]);
    }
    poly(cap[2],15,33,12,24,15,16,23,9,18,19,17,31);
    poly(cap[4],46,2,56,6,64,13,69,25,68,36,63,34,63,22,59,13,54,8);
    poly(cap[5],49,3,55,5,63,12,66,18,58,10);
    for(const x of [15,63]){
      oval(x,39,7,10,ink);oval(x,39,6,8,cap[3]);oval(x-1,38,5,7,cap[4]);
      oval(x-1,38,3,5,cap[2]);r(x-3,33,4,2,cap[5]);r(x-1,36,2,4,cap[4]);
    }
    poly(ink,66,48,62,59,53,67,51,67,61,56,64,48);
    r(47,32,2,2,skin[4]);
  }
  if(style==='ember'||style==='sunny'){
    const beard=style==='sunny'?66:61;
    poly(ink,22,39,27,48,32,50,35,54,43,54,49,49,56,41,57,36,58,46,53,57,45,beard,35,beard,27,56,23,50);
    poly(hair[2],26,50,33,56,44,57,51,52,45,beard-2,36,beard-2,30,55);
    poly(hair[1],31,50,34,47,43,47,48,51,43,49,35,49);
    r(26,32,8,2,ink);r(43,32,9,2,ink);
  }
  if(style==='sunny'){
    poly(ink,15,34,12,21,16,13,26,5,41,1,54,3,64,11,68,23,63,35,58,36,49,29,38,25,25,30,21,37);
    poly(cap[2],16,32,14,21,18,14,29,6,42,3,53,5,63,13,66,23,62,33,55,30,39,22,21,33);
    poly(cap[3],16,24,22,20,38,14,54,6,59,10,50,17,33,22,17,31);
    poly(cap[4],16,21,18,15,30,7,43,4,52,6,41,10);
    poly(cap[5],19,16,27,9,39,6,29,11);
    poly(cap[4],17,27,29,20,44,15,30,22);
    poly(cap[3],42,22,52,18,61,12,63,16,55,22,61,20,65,18,63,27,60,31);
    poly(cap[4],45,22,56,17,49,22,58,25);
    poly(cap[1],18,32,32,22,38,22,25,28);
  }
  if(style==='ember'){
    poly(ink,17,32,18,22,11,16,24,15,18,8,32,10,30,3,39,6,54,1,51,6,65,7,61,12,70,14,63,21,63,34,56,41,53,20,47,24,28,29,22,34,22,39);
    poly(hair[1],20,21,16,18,30,17,24,11,39,12,37,7,46,8,51,5,50,9,61,9,51,15,48,21,31,25,22,31);
    poly(hair[2],18,18,32,19,45,15,53,10,47,18,32,23,23,24);
    poly(hair[3],28,12,38,13,47,10,40,15,33,16);
    poly(hair[2],55,18,65,14,61,20,60,30,56,33);
    r(23,22,6,1,hair[3]);r(59,26,3,2,hair[3]);r(60,45,2,3,cap[5]);
  }
  if(style==='cherry'){
    poly(ink,16,41,11,29,14,17,23,8,34,5,45,5,57,9,66,19,68,30,63,41,55,36,52,29,38,18,32,25,24,30,22,40);
    poly(hair[2],15,34,14,23,20,13,30,8,37,8,34,20,23,28,17,34);
    poly(hair[3],16,25,20,15,33,10,24,17,21,22);
    poly(hair[4],18,21,21,15,29,12,23,17);
    poly(hair[2],40,7,53,10,60,16,65,27,62,34,51,26,40,16);
    poly(hair[3],43,10,53,14,59,19,61,26,52,19);
    for(const x of [18,61]){
      for(let i=0;i<6;i++){
        const start=x+(i%2?1:-1);
        oval(start,45+i*5,5,5,ink);oval(start-1,44+i*5,3,3,hair[2]);
        r(start-3,42+i*5,4,2,hair[3]);
      }
      r(x-4,69,8,4,cap[2]);r(x-3,69,6,2,cap[5]);
      poly(hair[1],x-2,73,x+3,73,x+5,82,x-2,80,x-4,82);
      r(x-2,74,2,4,hair[3]);
    }
    for(const [x,y] of [[26,44],[29,45],[33,43],[44,44],[49,45],[51,43]])r(x,y,1,1,skin[1]);
    r(57,25,7,2,cap[5]);r(58,28,7,2,cap[4]);
  }
  portraits.set(key,sprite);return sprite;
}
export function drawSelfie(c,s,w,h){
  const sprite=portrait(s.outfit,s.avatar);
  const scale=Math.max(1,Math.round(Math.min(w/110,h/147)));
  const left=Math.round(w*(w<h?.54:.66)-sprite.width*scale/2);
  c.save();c.imageSmoothingEnabled=false;
  c.drawImage(sprite,left,h-sprite.height*scale,sprite.width*scale,sprite.height*scale);
  c.restore();
}
