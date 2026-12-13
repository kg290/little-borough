// The upper storeys in an older shopping lane share plaster and sun shades.
// A bay can instead be an open verandah, a mesh grille or a closed balcony.
export function verandah(a,{base=.72,columns,rows,paint='#c7b59a',trim='#9a7964',style='grille',recess=1}={}){
  const {w,h,r,line,ink,white,night,random,wash}=a;
  const height=h*base;
  const nx=columns||Math.max(1,Math.round(w/45)),ny=rows||Math.max(1,Math.round(height/43));
  const bay=w/nx,step=height/ny;
  r(0,0,w,h,paint);
  for(let j=0;j<ny;j++){
    const y=step*j,rail=style==='rail'||style==='open'&&j%2===0;
    for(let i=0;i<nx;i++){
      const x=i*bay,open=bay>24&&((i+recess)%3===1||rail);
      if(open){
        r(x+2,y+4,bay-4,step-5,'#4c433c');
        r(x+bay*.13,y+step*.25,bay*.74,step*.65,trim);
        r(x+bay*.19,y+step*.3,bay*.33,step*.52,ink);
        r(x+bay*.55,y+step*.35,bay*.26,step*.22,night&&random()>.6?'#f4c887':'#343338');
        wash(x+2,y+4,bay-4,step*.49,'#171826bd','#16121a00');
        if(random()>.31){
          const u=x+bay*.71,v=y+step*.81;
          r(u-3,v-6,6,6,'#9b462d');
          for(let i=0;i<7;i++)r(u+random()*10-6,v-7-random()*7,3,5,i%2?'#48532b':'#778143');
        }
        if(random()>.69)for(let k=0;k<3;k++){
          r(x+bay*.21+6*k,y+step*.66,5,8,['#976667','#52616a','#e9e3c8'][k]);
        }
        r(x+1,y+step*.84,bay-2,step*.16,rail?paint:trim);
        for(let k=3;k<bay-2;k+=4)r(x+k,y+step*.63,1,step*.23,'#39363ac4');
        r(x+1,y+step*.63,bay-2,1,'#393233');r(x+1,y+step*.63+1,bay-2,.65,'#d1cabc');
      }else{
        const pane=bay*.65,u=x+bay*.16,v=y+step*.25,b=step*.425;
        r(u-1,v-1,pane+2,b+2,trim);r(u,v,pane,b,ink);
        r(u+1,v+1,pane-2,b-2,night&&random()>.72?'#e0aa6a':random()>.56?'#50555a':'#353438');
        r(u+pane*.47,v,1,b,paint);
        if(style!=='plain'&&pane>13){
          for(let k=2;k<pane;k+=3)r(u+k,v,1,b,'#a99c8b77');
          for(let k=3;k<b;k+=5)r(u,v+k,pane,1,'#151c264f');
        }
        r(u-2,v-2,pane+4,2,white);r(u-1,v,pane+2,2,'#17172854');
        r(u-2,v+b,pane+3,2,trim);
        if(random()>.58&&step>29&&bay>22)cooler(a,u+pane-9,v+b+1);
      }
      const stain=x+bay*random();
      for(let k=0;k<7;k++)r(stain+random()*4,y,1,step*.56*random(),'#4034391a');
    }
    r(0,y,w,2,trim);r(0,y+2,w,1,white);
    wash(0,y+3,w,6,'#302b3755','#17132700');
  }
  if(w>45){
    const x=w*(random()>.44?.03:.94);
    r(x-1,0,4,height,'#30241d3a');r(x,0,2,height,trim);
    for(let i=0;i<height;i+=18)line(x-1,i,x+2,i,'#55524f');
  }
  r(0,height-2,w,3,'#716156');
}
export function cooler({r,line},x,y){
  r(x,y+1,12,8,'#211f23a1');r(x,y,11,7,'#b7afa0');r(x+1,y+1,5,5,'#595856');
  r(x+2,y+2,3,3,'#86837a');r(x+8,y+2,3,1,'#79736a');
  line(x+11,y+2,x+13,y+5,'#393736');line(x+13,y+5,x+10,y+8,'#393736');
}

// Bay endpoints are fractions across one outward-facing wall. Keep the
// display and its sign in one segment so they meet on angled shop rows.
export function retailers(a,top,bays,panel=.28){
  const {w,h,r,ink,white,display,sign,wash,random}=a;
  let l=0;
  const y=h*top,b=h-y;
  r(0,y,w,b,ink);
  for(const [end,name,bg,style='glass',fg,sub] of bays){
    const x=l*w,t=(end-l)*w,k=b*panel;
    display(x+2,y+k,t-4,b-k,style);
    r(x,y+k,2,b-k,'#928676');r(x+t-2,y+k,2,b-k,'#4c4843');
    sign(x+1,y,t-2,k,bg,name,fg,sub?.47:.64);
    if(sub)a.text(sub,x+t*.5,y+k*.8,t*.92,k*.245,fg||white,false);
    wash(x,y+k,t,Math.min(8,b*.19),'#1b1e2ac7','#171b2400');
    if(style==='goods'&&t>18){
      for(let i=0;i<4;i++)r(x+2+i*3,h-4-random()*3,3,5,i%2?'#cb9972':'#765342');
    }
    if(style==='food'){
      for(let k=0;k<t-3;k+=6)r(x+k+1,y+b*panel,Math.min(t-k,6),4,k%12?bg:white);
    }
    l=end;
  }
}
export function shopBays(a,edge,front,base,rows,options={}){
  verandah(a,{base:edge===front?base:1,...options});
  if(edge===front)retailers(a,base,rows,options.panel);
}
