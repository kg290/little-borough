const laCommercia=1429718506,H=336;

// The taller terracotta parapet wraps the east end of the building.
// The north and south faces run in opposite directions around the footprint.
function crown(edge,u){
  return edge===1||edge===2&&u<.30||edge===0&&u>=.70;
}
export function commerciaRoofCut(id,i){
  if(id===laCommercia)return u=>(crown(i,u)?0:11)/H;
}

export function commerciaFacade(g,w,h,m,b,front){
  if(b.id!==laCommercia)return false;
  const edge=m.edge??(front?0:1),main=edge===2;
  const W=edge%2?316:380,night=m.night||0,lit=night>.35;
  const X=x=>Math.round(x*w/W),Y=y=>Math.round(y*h/H);
  const ink='#17202c',deep='#161c23',cream='#e5dfce',ivory='#fff5df',steel='#465763';
  const bronze='#996454',rose='#b97d68',copper='#da9e7e',umber='#603c36',seam='#744d40';
  function r(x,y,a,d,color){
    const u=X(x),v=Y(y),width=X(x+a)-u,height=Y(y+d)-v;
    if(width<=0||height<=0)return;
    g.fillStyle=color;g.fillRect(u,v,width,height);
  }
  function sign(text,x,y,width,size,color){
    g.font='bold '+Y(size)+'px "Nirmala UI","Segoe UI",sans-serif';
    g.textBaseline='middle';g.textAlign='center';g.fillStyle=color;
    g.fillText(text,X(x),Y(y),X(width));
  }
  // Narrow edge highlights on the rolled corners of the bronze slab covers.
  function slab(y,d){
    r(0,y,W,d,bronze);r(0,y,W,1,copper);r(0,y+d-1,W,1,umber);
    r(0,y+1,2,d-2,seam);r(2,y+1,3,d-2,rose);r(5,y+1,1,d-2,copper);
    r(6,y+1,3,d-2,'#ffc49943');
    r(W-7,y+1,3,d-2,'#622f2342');r(W-4,y+1,2,d-2,seam);r(W-2,y+1,2,d-2,umber);
    for(let u=13;u<W-9;u+=15){
      r(u,y+1,.6,d-2,'#583a36af');r(u+.6,y+1,.6,d-2,'#ffcc9c61');
    }
  }
  function fin(x,y,d,wide){
    const a=wide?3.5:2;
    r(x,y,a+2,d,'#10162096');r(x,y,a,d,umber);
    r(x,y,a-1,d,wide?rose:bronze);r(x,y,.6,d,copper);
    for(let v=y+21;v<y+d;v+=21)r(x,v,a,.6,seam);
  }
  // Reflect the same skyline across neighbouring panes, behind the fins.
  function reflection(y,d){
    for(let i=0;i<W-16;i+=16){
      const k=(37*i+11)%59,depth=d*(.13+k/170);
      r(i,y+d-depth,16,depth,'#1123385b');
      r(i+3,y+d-depth-3,7,3,'#1a27375c');
      for(let j=4;j<depth;j+=6)r(i+2,y+d-j,12,1,'#d8ece91d');
    }
    for(let j=0;j<d;j++){
      const u=Math.round(W*.22+(d-j)*.45);
      r(u,y+j,16,1,'#ccf3ff1a');r(u+19,y+j,4,1,'#d5faff20');
      r(u+W*.34,y+j,37,1,'#d5faff10');
    }
  }
  const glass=['#678493','#617e90','#607c8d','#587484','#597382','#577281','#546c7a','#506879','#4e6471'];
  const lamps=[];
  function office(y,floors,bays,tower){
    const dx=(W-8)/bays,d=21*floors;
    r(0,y,W,d,ink);
    for(let j=0;j<floors;j++){
      const v=y+21*j;
      for(let i=0;i<bays;i++){
        const x=4+i*dx,t=(i*29+j*17+edge*11+i*j)%67;
        const room=Math.floor((i+j%2)/2);
        const glow=lit&&((room*17+j*13+room*j*3+edge)%29<6||(j===floors-2&&i>=4&&i<10));
        if(glow)lamps.push([x+3.5,v+3,dx-4,t%2]);
        r(x,v,dx,21,glow?'#b68460':tower?glass[j]:'#526978');
        r(x+1,v+1,dx-2,11,glow?'#ebb678':t%3?'#c5e4f421':'#34495e2b');
        r(x+1,v+2,dx-2,3,'#17253133');
        r(x+2,v+5,1,12,'#d9f2ff37');
        r(x,v+13,dx,7,glow?'#7a624e':'#38495685');
        if(t%7<2){
          const drop=5+t%9;
          r(x+2,v+1,dx/2-2,drop,glow?'#c9955d':'#999e9a');
          for(let k=1;k<drop;k+=2)r(x+2,v+1+k,dx/2-2,.6,'#4b463a5c');
        }
        if(glow||t%5===2){
          r(x+3,v+4,dx*.3,.9,glow?'#fff1b5':'#d9dfd657');
          r(x+dx*.64,v+4,dx*.22,.9,glow?'#fff3bf':'#e9e3d380');
        }
        if(t%4===2){
          r(x+dx*.65,v+10,4,3,'#151f2d7e');r(x+2,v+12,dx-3,1,'#141b2c8b');
        }
      }
    }
    reflection(y,d);
    // Slim centre mullions and bottom-hinged vents. A few are tilted open.
    for(let j=0;j<floors;j++){
      const v=y+21*j;
      for(let i=0;i<bays;i++){
        const x=4+i*dx,t=(i*37+j*23+i*j+edge)%41;
        r(x+dx/2,v,1,20,'#2c3b45');r(x+dx/2+1,v,.5,20,'#a4b6b780');
        if(t%7===1){
          const a=dx/2-2,u=x+(t%2?2:dx/2+1);
          r(u,v+13,a,6,deep);r(u+1,v+16,a-2,2,'#283842');
          r(u,v+18,a,.8,'#8c969b');
        }
      }
      r(2,v+12,W-4,1,'#30434e');r(2,v+13,W-4,.5,'#a9c1c853');
      r(0,v+19,W,2,'#232c39');r(0,v+19,W,.7,'#b58a72');
      r(0,v,W,2,'#11182861');
      if(tower&&j%3===2)r(0,v+19,W,1.5,bronze);
    }
    for(let i=0;i<bays;i++)fin(4+i*dx,y,d,tower?i%3===0:i%2===0);
    r(0,y,4,d,bronze);r(0,y,1,d,copper);r(W-4,y,4,d,seam);r(W-3,y,1,d,rose);
    r(1,y,W-2,4,'#10172977');r(1,y+4,W-2,3,'#1017293a');
  }
  function roof(){
    for(let x=0;x<W;x++){
      if(!crown(edge,x/W))continue;
      r(x,0,1,11,x%14===0?seam:x%14===1?copper:rose);
      r(x,0,1,1,'#e6ad87');r(x,9,1,2,bronze);
    }
    slab(11,6);
    if(edge===2)r(112,0,2,11,umber);
    if(edge===0)r(266,0,2,11,umber);
  }
  function podium(){
    // Cream soffit at the setback above two office floors.
    slab(206,7);r(0,213,W,15,ink);r(0,213,W,5,'#b5a997');r(0,213,W,2,cream);
    r(0,217,W,1,'#655852');
    for(let i=0;i<W-15;i+=15){
      r(i+4,214,2,1,lit?'#fff3b4':'#918272');
      r(i+10,218,2,10,'#575658');r(i+11,220,1,8,'#95897d');
    }
    office(228,2,edge%2?16:20,false);
    // Mezzanine glass is clear enough to see through to the back columns.
    r(0,270,W,20,steel);
    for(let i=0;i<W-18;i+=19){
      r(i+1,272,18,15,lit&&i%5<2?'#bc9571':'#75898d');
      r(i+2,274,9,1,lit?'#ffebaa':'#dfdcd3');
      r(i+6,274,2,13,'#2a383e92');r(i+8,274,1,13,'#c8b5997c');
      r(i+1,280,18,7,'#1b283757');r(i+1,280,18,1,'#b0bdb9b3');
      r(i+10,273,1,15,'#2d414c');
      if(i%3===1)r(i+12,282,6,5,'#2229316b');
    }
    reflection(270,18);r(0,270,W,3,'#0c182987');
    for(let i=0;i<W-5;i+=19)fin(i,270,18,i%2===0);
    slab(287,3);
  }

  function mannequin(x,y,dress){
    r(x-2,y+13,5,1,'#665f58');r(x-1,y,2,2.5,ivory);r(x-.5,y+2,1,1,cream);
    r(x-2.5,y+3,5,2,dress);r(x-1.5,y+5,3,3,dress);r(x-1,y+4,1,3,'#fff5e33d');
    r(x-2.5,y+5,1,3,cream);r(x+1.5,y+5,1,3,cream);
    r(x-1.5,y+8,1,5,ink);r(x+.5,y+8,1,5,ink);
  }
  function maxShop(){
    r(0,290,95,46,'#bdbcb4');
    for(let x=0;x<95;x+=19){
      r(x,290,18.5,14,'#cccac1');r(x,296,19,.5,'#b1aea4');
      r(x+1,290,1,14,'#d2d0c8');
    }
    r(0,303,95,2,'#887d70');r(2,305,91,29,ink);
    r(4,306,87,27,lit?'#e9b47d':'#aa9786');r(4,306,87,5,'#f0ebdd');
    // Hanging garments at the rear and bare display plinths at the glass.
    for(let i=0;i<28;i++){
      const x=5+i*3;
      r(x,312,3,12,'#686665');r(x+1,314,2,7+(i*7)%4,['#493d3e','#c9956b','#606771','#cdbca6','#665846'][i%5]);
      r(x,312,3,.7,'#c9b793');
      if(i%3===0)r(x,308,2,1,'#fffcd4');
    }
    for(const x of [5,60]){
      r(x,325,30,6,'#b6a591');r(x,329,30,4,'#f1e8d5');r(x,332,30,1,'#746658');
      for(let i=0;i<3;i++)mannequin(x+5+i*10,315,['#9e4933','#e6c98b','#314556','#e2dace'][(i+x)%4]);
    }
    // Recessed double doors between the displays.
    r(36,308,23,25,'#3f3b38');r(37,309,21,21,'#69615a');r(40,311,15,19,'#29282b');
    r(41,315,13,15,'#766659');r(38,330,19,3,'#decaa5');
    r(4,306,87,26,'#4f87972d');
    for(let j=0;j<25;j++)for(const x of [6,21,62,74]){
      const u=x+Math.floor((25-j)*.4);
      r(u,307+j,4,1,'#d7f1f428');r(u+5,307+j,1,1,'#e5fbff38');
    }
    for(const x of [4,15,25,35,47,58,69,79,90]){
      r(x,305,1.5,28,'#222b30');r(x,305,.5,28,'#acb5b5');
    }
    r(4,310,87,1,steel);r(45,319,1,7,ivory);r(49,319,1,7,ivory);
    r(0,334,95,2,'#b2a999');r(1,334,93,1,cream);
  }
  function shellBay(x,a,open){
    r(x,290,a,46,umber);r(x+2,292,a-4,43,'#4c322c');
    if(open){
      r(x+4,302,a-8,31,'#15191e');r(x+6,305,a-12,25,'#242326');
      r(x+8,306,3,20,'#514741');r(x+10,306,1,20,'#67564d');
      r(x+4,329,a-8,5,'#63594d');
      for(let i=0;i<4;i++){
        r(x+5+i,332-i*2,a-10-i*2,1.5,'#8f7b66');r(x+5+i,332-i*2,a-10-i*2,.5,'#b8a48a');
      }
      r(x+5,301,a-10,4,'#211919');
    }else{
      r(x+3,302,a-6,31,'#815937');
      for(let j=0;j<14;j++){
        r(x+4,304+j*2,a-8,1.5,'#b88752');r(x+4,304+j*2,a-8,.5,'#d5a974');
      }
      r(x+4,304,2,28,'#3d261f56');r(x+a-6,304,2,28,'#efd5a631');
      r(x+a/2-2,329,4,2,'#674125');r(x+a/2-1,331,2,2,'#c2aa7a');
      r(x+3,333,a-6,2,'#aa9682');
    }
    // Faceted frames converge towards the shutter and cast a deep top shadow.
    for(let j=0;j<11;j++){
      const inset=j*.46;
      r(x+inset,290+j,a-inset*2,1,j<3?'#93604a':'#784e3f');
      r(x+inset,290+j,1.3,1,rose);r(x+a-inset-1.2,290+j,1.2,1,umber);
    }
    r(x,290,1,44,'#b88363');r(x+1,301,1,32,bronze);
    r(x+a-2,301,1.3,32,'#352623');r(x+3,301,a-6,4,'#19152088');
    r(x+3,305,a-6,3,'#1c192343');r(x,335,a,1,'#756252');
  }
  function silvostyle(){
    // The low pink entrance arch is directly beneath the smaller shop sign.
    r(180,291,43,11,'#4a252d');r(181,291,41,10,'#c11f63');
    r(181,291,41,1,'#f2779a');r(181,300,41,1,'#ecad47');
    r(190,317,3,17,'#ba265b');r(210,317,3,17,'#ba265b');
    for(let i=0;i<23;i++){
      const y=311+Math.round(6*((i-11)/11)**2);
      r(190+i,y,1,3,'#d5326a');r(190+i,y,1,1,'#ff7499');
      r(190+i,y+2,1,.7,'#e8b64f');
    }
    r(190,319,1,15,'#f982a8');r(212,319,1,15,'#f06997');
    r(193,320,1,14,'#ffd056');r(209,320,1,14,'#ffd056');
  }

  r(0,0,W,H,ink);roof();office(17,9,edge%2?20:24,true);podium();
  if(main){
    maxShop();
    for(let i=0;i<3;i++)shellBay(95+i*29,29,false);
    shellBay(182,39,true);
    for(let i=0;i<5;i++)shellBay(221+i*31.8,31.8,i===2);
  }else{
    // Unsigned returns and rear service bays.
    const n=edge%2?10:12;
    for(let i=0;i<n;i++)shellBay(i*W/n,W/n,i===2||i===n-3);
    r(0,0,W,H,'#17213130');
  }
  if(night){
    r(0,0,W,290,'rgba(7,15,38,'+night*.5+')');
    r(0,290,W,46,'rgba(7,15,38,'+night*.57+')');
    if(lit){
      for(const [x,y,a,warm] of lamps){
        r(x,y,a,8,warm?'#ffb25032':'#efddb628');
        r(x,y+1,a*.3,1,warm?'#ffd68fb0':'#fff9d4bc');
        r(x+a*.6,y+1,a*.28,1,'#fff7c479');
      }
      for(let x=5;x<W-3;x+=15){
        r(x-2,213,5,4,'#ffc76547');r(x,214,2,1,'#ffeda9');
        r(x-3,217,7,7,'#febf6225');
      }
      if(main){
        r(4,306,87,26,'#ffc5723c');r(4,306,87,4,'#ffe2ac51');
        for(let x=6;x<91;x+=9)r(x,308,3,1,'#fff4c7');
        r(189,310,25,24,'#ff664f1a');
      }
    }
  }
  if(main){
    silvostyle();
    sign('max',40,296,35,14,'#675d56');sign('max',40,295.5,35,14,'#fffdf1');
    sign('मॅक्स',72,297,18,8,'#665e58');sign('मॅक्स',72,296.5,18,8,'#fffdf1');
    sign('silvostyle',201.5,295.5,36,8,'#ffdc67');
  }
  return true;
}
