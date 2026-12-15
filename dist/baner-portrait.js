import {surface} from './baner-canvas.js';

// The walking sprite has a seven-pixel face. Use a separate close-up on an
// integer grid so a selfie can keep the cap, jacket and bag at phone scale.
const teal=['#101f2c','#193b43','#1e5459','#287571','#3d9788','#7ab8a1'];
const coral=['#351c29','#68252e','#9f3a36','#c7513e','#e7754d','#ffac65'];
const gold=['#402431','#763a28','#a5562b','#d68130','#efa243','#ffd773'];
const violet=['#231d31','#49243f','#703c60','#955883','#b4779b','#eda4ba'];
const wardrobe={red:[teal,coral],teal:[teal,teal],gold:[gold,gold],violet:[violet,violet]};
const portraits=new Map();
function portrait(outfit){
  if(portraits.has(outfit))return portraits.get(outfit);
  const sprite=surface(82,93),g=sprite.getContext('2d');
  const [coat,cap]=wardrobe[outfit]||wardrobe.red;
  const hair=['#161622','#251d28','#38252a','#57352e','#87523d'];
  const skin=['#512a2c','#81402e','#af5c3e','#d37a4f','#e49964','#f6b679','#ffd291'];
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
  // A leather strap and brass buckle.
  poly('#271c27',19,93,57,63,62,65,65,69,35,93);
  poly('#965135',22,93,58,64,63,68,31,93);
  poly('#cf7943',24,93,58,64,60,65,27,93);
  poly('#59302b',32,93,63,68,63,71,36,93);
  poly('#3d282b',37,78,44,73,52,80,45,86);
  poly('#ffc86b',38,78,44,74,50,80,45,84);
  poly('#79422e',40,78,44,76,48,80,45,82);
  r(42,78,3,2,'#ffdf91');r(20,88,4,1,coat[5]);r(56,85,8,2,coat[4]);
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
  portraits.set(outfit,sprite);return sprite;
}
export function drawSelfie(c,s,w,h){
  const sprite=portrait(s.outfit);
  const scale=Math.max(1,Math.round(Math.min(w/110,h/147)));
  const left=Math.round(w*(w<h?.54:.66)-sprite.width*scale/2);
  c.save();c.imageSmoothingEnabled=false;
  c.drawImage(sprite,left,h-sprite.height*scale,sprite.width*scale,sprite.height*scale);
  c.restore();
}
