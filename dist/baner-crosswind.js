const site=-190,apartments=359770229,hotel=359567665,society=359770248;
const boards=[[4,1,23],[32,3,28]];

// Keep the skyline and the selectable columns on the same silhouette.
export function crosswindRoofCut(id,i){
  if(id===site)return u=>{
    const x=(u*175)%25;
    return (x<1||x>=24?0:x>=2&&x<3||x>=22&&x<23?2:7)/133;
  };
  if(id===hotel)return i===0?u=>{
    const x=u*64;
    for(const [left,y,w] of boards)if(x>=left&&x<left+w)return y/102;
    return 10/102;
  }:()=>10/102;
}

export function crosswindFacade(g,w,h,m,b,front){
  const id=b.id;
  if(id!==site&&id!==apartments&&id!==hotel&&id!==society)return false;
  const edge=m.edge,night=m.night||0,lit=night>.35;
  const main=id===society?edge===2||edge===undefined&&front:
    edge===undefined?id===hotel?front:id===site&&!front:edge===(id===apartments?3:0);
  const W=id===society?main?420:[155,91,420,91,168,124,94,126][edge]||96:
    id===hotel?front?64:126:id===site?175:front?93:308;
  const H=id===society?245:id===hotel?102:id===site?133:154;
  const X=x=>Math.round(x*w/W),Y=y=>Math.round(y*h/H);
  const ink='#212430',deep='#171b22',cream='#eaddc5',white='#fff3d7',peach='#cb8769';
  function r(x,y,a,d,color){
    const u=Math.max(0,X(x)),v=Math.max(0,Y(y)),l=Math.min(w,X(x+a)),t=Math.min(h,Y(y+d));
    if(u>=l||v>=t)return;
    g.fillStyle=color;g.fillRect(u,v,l-u,t-v);
  }
  function brace(x,y,a,d,c){
    const n=Math.max(Math.abs(a),Math.abs(d));
    for(let i=0;i<=n;i++)r(Math.round(x+a*i/n),Math.round(y+d*i/n),1,1,c);
  }
  function shade(){
    if(!main)r(0,0,W,H,'#19213825');
    if(night)r(0,0,W,H,'rgba(10,20,45,'+night*(id===site?.54:.41)+')');
  }

  if(id===society){
    // The south wing has six residential storeys over a recessed lobby.
    // Its centreline at x=39 m lines up with the garden walk and Flat 5B.
    const rail='#234943',light='#91b5a0',terracotta='#ad5c42',shadow='#614235';
    const cols=main?8:Math.max(2,Math.round(W/42)),span=(W-6)/cols;
    r(0,0,W,H,cream);
    r(0,0,W,3,white);r(0,3,W,4,'#b29a7a');r(0,7,W,2,shadow);
    function pot(x,y,seed){
      r(x-3,y-6,6,6,terracotta);r(x-4,y-6,8,1,'#f1985e');
      r(x-2,y-5,1,4,'#e68b55');r(x,y-13,1,7,'#5d4930');
      for(let q=0;q<8;q++){
        const u=x+(seed+q*3)%9-5,v=y+(seed+q*5)%8-15;
        r(u,v,3,3,q<3?'#325142':q<6?'#53713c':'#91af47');
        if(seed%3===1&&q>4)r(u,v,2,2,'#ef7180');
      }
    }
    for(let row=0;row<6;row++){
      const y=9+row*32;
      for(let i=0;i<cols;i++){
        const x=3+i*span,t=(i*11+row*23+(edge||0)*3)%37;
        const open=main?i!==1&&i!==5:(i+1)%3!==0;
        const warm=lit&&(t%4===1||t%7===0);
        r(x,y,span,32,open?'#ac795e':'#e1c29d');
        r(x,y,span,4,'#57353259');
        if(open){
          r(x+3,y+3,span-5,24,'#815848');
          r(x+4,y+5,span-5,22,'#d3a271');
          for(let n=0;n<5;n++)r(x+3,y+4+n*3,16-n*3,3,'#54383f38');
          r(x+4,y+25,span-7,2,'#7d583b');
        }
        const width=span*.59,u=x+(span-width)/2,v=y+(open?6:8),a=width/2;
        r(u-1,v-1,width+2,open?21:16,shadow);
        for(let j=0;j<2;j++){
          const l=u+j*a;
          r(l,v,a-1,open?19:14,warm?'#edb468':t%2?'#57717c':'#789397');
          r(l,v,a-1,2,warm?'#ffdf91':'#294550');
          r(l,v+10,a-1,open?9:4,warm?'#be7353':'#375360');
          r(l+1,v+3,1,8,warm?'#f9dc98':'#acc6ba');
          if(t%3===j)for(let k=0;k<3+t%4;k++)r(l,v+1+k*1.65,a-1,.92,'#d2bf9f');
          if(j===1&&t%3!==1)m.window?.(X(l+2),Y(v+3),X(a-5),Y(7),t%2===0);
        }
        r(x,y,2,30,white);r(x+2,y,1,28,'#8c725f');
        r(x,y+27,span,4,white);r(x,y+31,span,1,'#a48162');
        if(!open){
          r(u-2,v+14,width+3,2,'#b69475');
          r(x+span-12,y+19,10,6,'#846c56');r(x+span-12,y+18,10,6,'#e3cfad');
          for(let k=0;k<3;k++)r(x+span-11,y+19+k*1.4,6,.8,'#867d70');
          continue;
        }
        if(t%5===0||t%7===1){
          r(x+5,y+8,span-10,.68,ink);
          for(let k=0;k<3;k++){
            const l=x+7+k*(span-15)/3,color=['#e1a34e','#426480','#ebe2d1','#d36961'][(t+k)%4];
            r(l,y+8,8,k===1?11:7,color);r(l+1,y+7,1,2,'#eacb92');
            r(l+1,y+9,1,5,'#ffffff39');r(l+6,y+9,1,5,'#2c313335');
          }
        }
        if(t%4!==0)pot(x+span-8,y+27,t);
        if(t%3!==0)pot(x+8,y+27,t+1);
        if(t%6===2){
          r(x+12,y+22,11,2,shadow);
          for(const l of [13,21])r(x+l,y+23,1,4,shadow);
          r(x+16,y+20,3,2,'#fff2d6');
        }
        for(let k=4;k<span;k+=3.3)r(x+k,y+18,1.08,9,rail);
        r(x,y+17,span,1,light);r(x,y+18,span,1.4,rail);r(x,y+26,span,1,rail);
        if(t%5===1){
          r(x+8,y+18,9,10,'#af5054');r(x+9,y+19,1,9,'#f28b70');
          r(x+8,y+25,9,1,'#ffd086');
        }
      }
    }
    for(const x of [0,W-4]){
      r(x,6,4,197,terracotta);r(x+1,6,1,197,'#eb9164');
    }
    r(0,201,W,44,shadow);r(0,209,W,36,deep);r(0,236,W,9,'#796a61');
    for(let x=0;x<W;x+=32){
      r(x+5,215,25,21,'#395057');r(x+6,217,23,10,'#647878');
      r(x+7,218,2,14,'#aab3a2');r(x+17,214,1,23,ink);
      r(x+4,227,26,1,ink);r(x+5,238,25,1,'#3b302b');
      r(x,202,5,43,cream);r(x+4,205,1,40,'#957253');
      r(x+12,210,10,1,lit?'#ffdf88':white);
    }
    if(main){
      r(83,202,95,43,'#54362e');r(88,208,85,34,'#945838');
      for(let k=0;k<25;k++)r(88+k*3.4,208,1.3,34,'#6b4331');
      for(const l of [110,130]){
        r(l,211,20,30,rail);r(l+1,212,18,27,lit?'#dc914f':'#557f83');
        r(l+1,213,18,3,lit?'#ffe291':'#92b2a9');
        r(l+1,232,18,7,lit?'#a96340':'#375256');
        r(l+2,216,1,15,'#f6ead65c');r(l+1,224,18,1,white);
      }
      for(const x of [126,133])r(x,224,1.3,6,white);
      for(const x of [94,166]){
        r(x-2,214,4,8,rail);r(x-1,215,2,6,'#ffe395');pot(x,241,x);
      }
      r(81,199,99,11,rail);r(81,199,99,1.34,'#ebb867');
      r(85,210,91,1,lit?'#ffe9ad':cream);
      for(let i=0;i<3;i++)r(86,241+1.5*i,88,1,'#e4c3a0');
    }
    shade();
    if(main){
      g.textAlign='center';g.textBaseline='middle';g.fillStyle=lit?'#ffe4a5':white;
      g.font='bold '+Math.max(4,Y(8.55))+'px "Nirmala UI",Arial,sans-serif';
      g.fillText('CROSSWINDS',X(130),Y(204.5),X(85));
      g.fillText('प्रवेश',X(102),Y(225),X(14));
    }
    return true;
  }

  // The five open slab levels sit behind the freestanding hoarding.
  if(id===site){
    r(0,0,W,H,'#8d8881');
    for(let i=0;i<=7;i++){
      const x=25*i;
      for(const u of [-3,-1,0,2])r(x+u,Math.abs(u)>1?2:0,1,11,'#6a4231');
      r(x-3,7,6,3,'#706152');
      if(i===7)continue;
      for(let j=0;j<5;j++){
        const y=9+j*25,t=(i*11+j*7+i*j)%23;
        r(x,y,25,25,'#4c4847');
        r(x,y+3,25,20,deep);
        r(x+4,y+6,18,15,t%4===0?'#393639':'#272629');
        // Distant columns, recesses and a strip of reflected light.
        const far=x+4+Math.round(6*i/7);
        r(far,y+8,12,12,t%3?'#414040':'#585452');
        if(j<3&&t%5!==0){
          r(far,y+9,12,8-j*2,lit?'#363c49':'#7e8180');
          r(far+4,y+9,2,10,'#352f2d');
        }
        r(far+8,y+7,3,14,'#302f31');
        r(x+5,y+20,16,2,'#665f56');
        if(t%4===1){
          r(x+4,y+17,9,5,'#764a39');r(x+5,y+15,6,2,'#98644b');
          r(x+4,y+19,9,.7,'#ce9b74');
        }
        if(t%3===0||!j)brace(x+3,y+22,17,-18,'#7a6657');
        if(t%5===1)brace(x+19,y+22,-8,-17,'#968474');
        r(x,y+3,4,22,'#a19b8e');r(x+3,y+3,2,22,'#655b52');
        r(x,y+3,1,22,'#c7bba7');r(x,y+3,5,4,'#312e335c');
        r(x,y,25,3,'#b7ac99');r(x,y,25,1,'#d8cbb3');
        r(x,y+3,25,1,'#73685d');r(x+4,y+4,21,2,'#0f141ac9');
        for(let k=0;k<5;k++)r(x+2+k*5,y+1,1,1,'#61534b');
        r(x+t%11,y+1,3+t%7,2,'#745e4c30');
      }
    }
    r(W-3,9,3,H-9,'#92887b');
    // Wood formwork and cross-braced pipe scaffold on the active level.
    for(let x=0;x<W;x+=5){
      r(x,7,1,27,'#b89a74');r(x+1,9,1,25,'#43352b');
      if(x%15===0){
        brace(x,10,14,20,'#b29876');brace(x,30,14,-20,'#a89e8b');
      }
    }
    for(let y=7;y<35;y+=6){
      r(0,y,W,1,'#b0a38e');r(0,y+1,W,1,'#5a5046');
      for(let x=0;x<W;x+=10)r(x,y,2,1,'#dcbd8c');
    }
    if(main){
      // Secured at the slab edges. The fabric sags between the tie points.
      for(let x=110;x<W;x++){
        const y=11+Math.round(Math.abs(Math.sin((x-110)*Math.PI/16))*3);
        const bottom=38+Math.round((x-110)*.44)+Math.round(Math.sin(x*.3)*2);
        r(x,y,1,bottom-y,x%3?'#165347bd':'#227364ad');
        r(x,y,1,1,'#76a58a');r(x,bottom,1,1,'#143e36');
      }
      for(let x=110;x<W;x+=16){
        const d=29+(x-110)*.44+Math.round(Math.sin(x*.3)*2);
        r(x,9,1,d,'#0f3c33ba');
      }
    }
    shade();return true;
  }

  function aircon(x,y){
    r(x-1,y+1,10,6,'#392c2d7d');r(x,y,8,5,'#b9b7ad');
    r(x,y,8,1,'#f8edda');r(x+1,y+1,4,3,'#505256');
    r(x+2,y+.5,2,4,'#65666a');r(x+2,y+2,2,1,'#a1a4a3');
    r(x+6,y+1,1,1,'#975a48');r(x,y+5,8,1,'#776e65');
    r(x+1,y+6,1,1,ink);r(x+6,y+6,1,1,ink);
  }
  // Deep shadow reveals and unevenly closed curtains.
  function windowBay(x,y,a,d,t){
    const warm=lit&&t%7<3;
    r(x-1,y-1,a+2,d+3,'#967a65');r(x,y,a,d,deep);
    r(x+1,y+1,a-2,d-2,warm?'#f9ba70':['#37444f','#49515a','#35383e'][t%3]);
    const left=1+t%5,right=1+(t*3)%4;
    r(x+1,y+1,left,d-2,warm?'#ffdda1':'#bfae9b');
    r(x+a-1-right,y+1,right,d-2,warm?'#efab60':'#cbbb9f');
    r(x+1,y+1,a-2,2,warm?'#ffe8b4':'#171a2680');
    r(x+a/2-.5,y+1,1,d-2,'#362e2c');
    r(x+1,y+d-4,a-2,3,'#101b3052');
    r(x,y+d,a,1,white);
  }
  if(id===hotel){
    r(0,0,W,H,'#e2d4b9');
    for(let y=10;y<H;y+=5){
      r(0,y,W,.6,'#ccbba3');
      for(let x=y%2?0:7;x<W;x+=15)r(x,y,.6,5,'#ccbba3');
    }
    r(0,10,W,1,white);r(0,11,W,2,'#806e5f73');
    r(0,13,2,H-13,'#fbebcd');r(W-3,10,3,H-10,'#b8a48c');
    r(W-6,13,1,H-13,'#aa957e');r(W-5,13,1,H-13,white);
    const count=front?2:4,span=(W-9)/count;
    for(let j=0;j<4;j++){
      const y=16+22*j;
      for(let i=0;i<count;i++){
        const x=3+(i+.5)*span-8;
        windowBay(x,y,16,16,i*5+j*11);
        r(x,y+4,16,1,'#29252a');r(x-1,y-1,18,1,'#5a4337');
        r(x-1,y+17,18,1,'#967d67');
      }
      r(W-10,y+12,6,1,'#937f6d');aircon(W-11,y+6);
    }
    if(main)for(const [x,y,a] of boards){
      r(x,y,a,9-y,'#a3afb0');
      r(x,y,a,1,ink);r(x,8,a,1,ink);
      for(let i=0;i<3;i++){
        const u=x+i*(a-1)/3;
        r(u,y,1,10-y,ink);brace(u,y,(a-1)/3,8-y,'#655447');
      }
      r(x+a-1,y,1,10-y,ink);
    }
    shade();return true;
  }

  // Crosswinds. A common six-storey gallery faces the road, with shorter
  // runs of windows around the sides and a recessed stair behind the grille.
  r(0,0,W,H,cream);
  const count=front?3:8,span=(W-12-(front?0:14))/count;
  r(0,0,W,2,white);r(0,3,W,2,'#b8a387');
  r(0,5,W,2,'#836854');r(0,7,W,1,'#f3d8b4');
  for(let j=0;j<6;j++){
    const y=8+j*24;
    for(let i=0;i<count;i++){
      const x=3+i*span+(i>=4?14:0),t=(i*11+j*17+3)%29;
      const open=main||!front&&i%3===0||front&&i===1;
      r(x,y,span,22,open?'#b2977d':'#dfceae');
      r(x,y,span,4,'#60484255');
      r(x+2,y+4,span-3,1,'#735c5060');
      windowBay(x+4,y+5,front?10:13,14,t);
      if(!front)windowBay(x+21,y+5,10,13,t+5);
      if(open){
        for(let k=0;k<4;k++)r(x+2,y+4+k*2,9-k*2,2,'#4b363540');
        r(x+14,y+2,4,1,lit&&t%4===1?'#ffe8aa':'#d9bf98');
      }
      r(x,y,2,23,white);r(x+2,y,1,21,'#a18a70');
      if(!open){
        aircon(x+span-10,y+6);continue;
      }
      if(t%3===1)aircon(x+span-10,y+3);
      if(t%4!==0){
        const u=x+5+t%(front?11:20);
        r(u,y+16,5,4,'#a95c3a');r(u-.5,y+16,6,1,'#d38d62');
        r(u+2,y+12,1,4,'#625139');
        r(u-1,y+13,6,3,'#455b36');r(u+2,y+11,5,4,'#546d40');
        r(u+1,y+10,3,3,'#839957');r(u+5,y+12,2,2,'#a8a855');
      }
      r(x,y+19,span,2,'#785f54');
      for(let k=2;k<span;k+=3)r(x+k,y+14,.8,6,'#423e3f');
      r(x,y+13,span,.8,'#e3ceab');r(x,y+14,span,1,'#423e3f');
      r(x,y+20,span,3,'#f9ebcf');r(x,y+23,span,1,'#8e796b');
    }
    if(!front){
      const x=W/2-10;
      r(x,y,14,24,'#b29b7c');r(x+1,y+1,12,21,'#423c3a');
      for(let k=2;k<21;k+=3)r(x+1,y+k,12,1,'#ccbaa2');
      r(x+6,y+1,1,21,'#968574');
    }
  }
  r(W-10,0,10,H,peach);r(W-10,0,2,H,'#edb495');r(W-2,0,2,H,'#a46655');
  r(0,H-2,W,2,'#826955');
  shade();return true;
}
