import {indoorFinishes} from './indoor-finishes.js';
const timber=['#bf986e','#966d50','#765740'];
const dark=['#9c7957','#75563f','#5b493a'],steel=['#a7b6aa','#788d84','#5d766d'];
const cloth=['#dfceb0','#c6b59b','#a8a08b'],sage=['#a1ae96','#788e7e','#5d786c'];
const brass=['#d9b67c','#af8b5c','#846b48'];
export function indoorArt(p){
  const {iso,noise,pixel,line,patch,face,box,stroke,oval,book,mug,tabletop}=p;
  function fixture(c,it,active,frame){
    const [kind,x,y,w,d]=it,cx=x+w/2,cy=y+d/2;
    const pt=(a,b,h)=>iso(x+a,y+b,h);
    switch(kind){
      case 'linenCabinet': case 'flatFile':case 'crateBins':{
        const crate=kind==='crateBins',flat=kind==='flatFile',height=crate?9:flat?15:25;
        box(c,x,y,w,d,0,height,crate||flat?timber:sage);
        if(crate){for(let i=0;i<4;i++){const a=x+.15+i*(w-.25)/4;patch(c,a,y+.12,(w-.42)/4,d-.28,9.2,'#665e49');for(let j=0;j<5;j++)oval(c,a+.10+noise(i,j)*(w*.14),y+.22+noise(j+3,i)*d*.58,10,2,1,['#bc9971','#c9a878','#a78c62'][j%3]);}}
        else if(flat)for(let i=0;i<5;i++){face(c,'y',y+d+.04,x+.1,x+w-.1,1.1+i*2.7,1.8+i*2.7,'#72553f');for(const a of [cx-.63,cx+.62])face(c,'y',y+d+.06,a,a+.2,2+i*2.7,3+i*2.7,'#c6a771');}
        else{for(let i=0;i<2;i++){const a=x+.12+i*w*.47;face(c,'y',y+d+.02,a,a+w*.42,3,23,'#667b6c');face(c,'y',y+d+.05,a+.05,a+w*.42-.05,4,22,'#a6b39c');for(let j=0;j<3;j++)face(c,'y',y+d+.08,a+.12,a+w*.42-.12,6+j*5,8+j*5,j%2?'#d8d6be':'#bfc6b1');}}
        if(!crate){book(c,x+.28,y+.24,height,.69,.43,flat?'#a7a487':'#c19c80');mug(c,x+w-.46,cy,height,'#a5b2a0');}break;
      }
      case 'enamelBath':{
        for(const a of [x+.23,x+w-.42])for(const b of [y+.15,y+d-.28])box(c,a,b,.15,.13,0,4,brass);
        box(c,x+.1,y+.1,w-.20,d-.2,4,10,['#dde0cc','#b3c6ba','#91a99a']);
        box(c,x,y,w,d,10,12,['#ede6c9','#cbd8c4','#a7b7a6']);patch(c,x+.20,y+.18,w-.40,d-.36,12.2,'#99b8aa');
        patch(c,x+.27,y+.24,w-.54,d-.48,12.3,'#bbcab6');stroke(c,x+.28,y+.23,12,x+.28,y+.23,18,'#8d9177');
        stroke(c,x+.28,y+.23,18,x+.45,y+.23,18,'#aaa58c');patch(c,x+w-.66,y,.39,d*.55,12.4,'#c08c73');break;
      }
      case 'laundryDrum':case 'autoclave':{
        const laundry=kind==='laundryDrum';box(c,x,y,w,d,0,17,laundry?cloth:steel);
        const [a,b]=pt(w*.53,d+.035,9);pixel(c,a-7,b-7,14,14,'#657971');pixel(c,a-5,b-6,10,12,'#9fae9f');
        pixel(c,a-5,b-4,10,8,active?'#a8bd9e':'#718c83');pixel(c,a-3,b-2,6,3,active&&frame?'#e0d3ac':'#a5bcac');
        for(const off of [.65,.77,.87]){const [u,v]=pt(w*off,d+.04,15);pixel(c,u,v,2,2,(active&&off===.87)?'#ead382':'#859282');}
        if(!laundry){stroke(c,x+.33,y+.18,17,x+.33,y+.18,23,'#7d8b81');oval(c,x+.33,y+.18,23,3,3,'#c4c7af');}
        break;
      }
      case 'sewingDesk':case 'bookPress':case 'testBench':case 'bakeryMixer':{
        tabletop(c,x,y,w,d,13,kind==='bakeryMixer'?steel:timber);
        if(kind==='sewingDesk'){
          box(c,x+.35,y+.35,1.25,.65,13,15,steel);box(c,x+.40,y+.35,.32,.45,15,23,dark);
          box(c,x+.42,y+.38,1.0,.3,22,25,['#76877c','#5d6e65','#485951']);stroke(c,x+1.28,y+.54,22,x+1.28,y+.54,16,'#aaa992');
          face(c,'y',y+.8,x+.98,x+1.62,13,14,'#ceba91');mug(c,x+w-.45,cy,13,active?'#edcc7e':'#b3a884');
        }else if(kind==='bookPress'){
          box(c,x+.3,y+.23,w*.53,d*.65,13,15,steel);
          for(const a of [x+.38,x+w*.54])box(c,a,y+.27,.12,.12,15,28,brass);
          box(c,x+.31,y+.2,w*.52,d*.43,26,28,dark);stroke(c,cx-.18,cy-.1,19,cx-.18,cy-.1,31,'#8e927f');
          box(c,x+.40,y+.29,w*.43,d*.48,active?16:19,active?19:22,brass);stroke(c,cx-.48,cy-.12,31,cx+.12,cy-.12,31,'#6e7565');
          book(c,x+w-.85,y+.62,13,.69,.47,'#936c5d');
        }else if(kind==='testBench'){
          box(c,x+.25,y+.18,1.52,.74,13,23,steel);face(c,'y',y+.94,x+.39,x+1.26,15,22,'#465b52');
          const a=pt(.50,.95,18);line(c,a,[a[0]+4,a[1]+2],active?'#b9d285':'#75897a');line(c,[a[0]+4,a[1]+2],[a[0]+8,a[1]-2],active?'#b9d285':'#75897a');
          box(c,x+2.13,y+.31,.86,.58,13,20,sage);oval(c,x+2.55,y+.88,17,4,2,'#dac89a');mug(c,x+w-.47,cy,13,'#af9173');
        }else{
          box(c,x+.29,y+.18,.55,.70,13,25,steel);box(c,x+.34,y+.22,1.48,.54,23,28,sage);
          oval(c,cx+.20,cy+.05,15,8,4,'#85968a');oval(c,cx+.20,cy+.05,19,8,3,'#c2c7b0');oval(c,cx+.20,cy+.05,20,6,2,'#c4ae85');
          stroke(c,cx+.20,cy+.04,23,cx+(active&&frame?.36:.12),cy+.05,18,'#6d8074');
        }
        if(active){const [a,b]=pt(w*.38,d*.55,24);pixel(c,a,b,2,2,'#f3d487');}
        break;
      }
      default:return false;
    }
    return true;
  }
  return {...indoorFinishes(p),fixture};
}
