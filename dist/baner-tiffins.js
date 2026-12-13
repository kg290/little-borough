// One continuous shed north of the Greystone forecourt. Its 27.6 m street
// edge runs east to west. The other three sides have no retail signs.
export function tiffinsFacade(g,w,h,m,b){
  if(b.id!==1462856918)return false;
  const X=x=>Math.round(x*w/193),Y=y=>Math.round(y*h/37);
  const ink='#171b23',paper='#fff9e8',lit=m.night>.35;
  function r(x,y,a,d,color){
    g.fillStyle=color;g.fillRect(X(x),Y(y),X(x+a)-X(x),Y(y+d)-Y(y));
  }
  function sign(word,x,y,span,size,col=paper){
    g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';
    g.font='bold '+Math.max(4,Y(size))+'px "Nirmala UI",Arial,sans-serif';
    g.fillText(word,X(x),Y(y),X(span));
  }
  r(0,0,193,37,'#95938a');
  if(m.edge!==2){
    for(let x=0;x<193;x+=2){
      r(x,0,1,35,x%14?'#aeada1':'#7d7f7d');
      if(x%22===0)r(x,3,1,33,'#535e65');
    }
    for(const y of [1,14,28,35])r(0,y,193,1,'#696867');
    r(0,18,193,17,'#4e707fc9');
    r(0,0,193,37,lit?'#101832a0':'#27314229');
    return true;
  }
  r(0,0,193,37,ink);r(0,0,193,1,'#d9d0b8');
  r(0,33,193,4,lit?'#494244':'#888177');
  for(const x of [0,41,74,108,149,191]){
    r(x,13,2,21,'#73726e');r(x,14,1,18,'#b8ab96');
  }
  // Glazed cycle showroom with a wall of staggered hanging rims.
  r(2,15,38,18,lit?'#683e2e':'#33434b');
  for(let i=0;i<6;i++){
    const x=4+6*i,y=i%2?20:23;
    for(const d of [0,7]){
      r(x,y+d,5,4,'#151d24');r(x+1,y+1+d,3,2,'#818687');
    }
    r(x+2,y+2,1,8,['#dd6f38','#80b4c2','#c8d039'][i%3]);
    r(x+2,y+6,3,1,'#bf4c36');
  }
  r(2,13,38,4,'#922d32');sign('HERO SPRINT',21,15,33,4);
  for(const x of [3,13,30,38])r(x,17,1,16,'#939897');
  // Shut brown shutter and the black/yellow detailing bay.
  r(43,15,30,18,lit?'#483337':'#754736');
  for(let y=15;y<33;y+=2)r(43,y,30,1,'#1616235e');
  r(43,32,30,1,'#ad7c59');r(57,30,2,2,'#ceaf73');
  r(76,15,31,18,lit?'#344047':'#4f6669');
  for(const x of [77,87,98]){r(x,16,1,17,'#222b2e');r(x+1,16,2,13,'#a9d7e737');}
  for(let j=0;j<7;j++)r(82+j*2,17,2,2,j%2?'#677074':'#d6c793');
  r(79,27,22,5,'#1e2630');r(82,25,16,3,'#22292f');r(84,25,11,2,'#849195');
  r(80,28,4,1,'#eeead7');r(96,28,4,1,'#eeead7');r(89,30,4,1,'#b4b2a8');
  // Boxed games, larger display pieces and the open centre aisle.
  const colors=['#c85443','#5796c3','#7eac62','#ebad2c','#bd568b','#e0cc92'];
  for(const start of [110,133])for(let i=0;i<4;i++){
    const y=16+4*i;
    r(start,y+3,15,1,'#d5b899');
    for(let j=0;j<4;j++){
      const x=start+4*j;
      r(x,y,3,3,colors[(i*5+j*3+start)%6]);
      r(x+1,y+1,2,1,'#f3e8d0');r(x,y+2,2,1,'#402d325c');
    }
  }
  r(114,28,8,5,'#af2b23');r(115,29,6,2,'#e9bf64');
  r(125,17,8,15,'#513c31');r(126,18,6,1,'#fff5cf');
  // Open tiffin counter. Brass urns, stainless tumblers and a stepped sill.
  r(151,14,40,19,lit?'#69412f':'#353132');
  r(153,16,37,1,lit?'#fff2b3':'#dbd5c7');
  r(153,18,12,7,'#1e3430');r(154,19,10,1,'#dfb14c');
  for(let j=0;j<3;j++)r(155,21+j,7-j,1,j%2?'#28443b':'#c2ab86');
  r(170,18,19,15,'#192e28');r(171,19,16,2,'#6d6450');
  for(const x of [159,165]){
    r(x,22,4,6,'#ae7431');r(x,22,1,6,'#e8c67c');r(x-1,22,6,1,'#f9db86');
    r(x+1,21,2,1,'#ad926c');
  }
  for(let x=171;x<180;x+=3){r(x,25,2,3,'#898682');r(x,25,1,2,'#e2e3d4');}
  r(153,27,28,6,'#777872');r(153,27,28,1,'#f1e2bf');r(155,29,24,3,'#895d40');
  for(let i=0;i<3;i++)r(153-i,33+i*1.5,36+i*2,.9,'#c2ad94');
  if(m.night)r(0,14,193,23,'rgba(12,15,33,'+m.night*.25+')');
  if(lit)for(const [x,a] of [[3,36],[77,29],[111,36],[153,36]]){
    r(x,15,a,16,'#ffa44620');r(x,15,a,1,'#fff2b3');
    for(let u=x+3;u<x+a;u+=7)r(u,16,2,1,'#fbd58d');
  }
  r(1,1,40,12,'#191a21');sign('HERO',11,5,17,6,'#f14b46');sign('LECTRO',30,5,21,6,'#5aafde');
  sign('PARIHAR CYCLES',21,10,39,5);
  r(42,1,32,12,'#efe1bb');sign('सासरवाडी',58,6,30,8,'#952321');
  r(42,10,32,3,'#317998');sign('मटण खानावळ',58,11.5,29,3);
  r(75,1,33,12,'#13151a');
  for(let i=0;i<9;i++)r(81-i*.5,2+i,3,1,'#e7e8de');
  sign('7A',87,6,9,7,'#e7e036');sign('DETAILING',99,7,16,4);
  r(82,10,19,1,'#abb538');
  r(109,1,40,12,'#eee6d6');sign('टॉय हाऊस',129,4,30,5,'#452e32');
  [...'TOY HOUSE'].forEach((v,i)=>sign(v,112+i*4.18,9,5,7,colors[i%4]));
  r(150,1,43,12,'#49302b');r(150,12,43,1,'#cb9938');
  sign('दक्षिण टिफिन्स',171.5,4,36,5);
  sign('DAKSHIN TIFFINS',171.5,9,42,6);
  return true;
}
