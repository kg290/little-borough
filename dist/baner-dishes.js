// 64 x 44 menu illustrations. The same warm light falls across the upper
// left of the food, the steel rims, and the glazed ceramic saucers.
export function drawDish(g,kind){
  const ink='#271d27',brown='#55232a',toast='#923622',crust='#c8561f',gold='#ed8c30',
    honey='#ffbf52',butter='#ffe18a',cream='#fff1c8',white='#fffdf0',tan='#cd9561',
    red='#d7281b',chili='#fa5030',leaf='#276037',green='#62982d',lime='#afcf37',
    steel='#526077',glaze='#96b0b1',china='#e2e6d8';
  function r(x,y,w,h,c){
    g.fillStyle=c;g.fillRect(x,y,w,h);
  }
  function oval(x,y,w,h,c){
    for(let i=-h;i<=h;i++){
      const u=Math.floor((w+.5)*Math.sqrt(1-(i/(h+.5))**2));
      r(x-u,y+i,u*2+1,1,c);
    }
  }
  function line(x,y,u,v,c,size=1){
    const n=Math.max(Math.abs(u-x),Math.abs(v-y),1);
    for(let i=0;i<=n;i++)r(x+Math.round((u-x)*i/n),y+Math.round((v-y)*i/n),size,size,c);
  }
  // Scatter small clusters on an ellipse, leaving the silhouette intact.
  function flecks(x,y,w,h,n,colors){
    for(let i=0;i<n;i++){
      const a=2.4*i,d=Math.sqrt((i+.5)/n);
      r(x+Math.round(w*d*Math.cos(a)),y+Math.round(h*d*Math.sin(a)),i%4?1:2,1,colors[i%colors.length]);
    }
  }
  function herb(x,y){
    r(x-2,y,5,1,leaf);r(x,y-2,1,4,green);r(x-2,y-1,2,1,lime);r(x+1,y-1,2,1,green);
  }
  function steam(x,y){
    for(const i of [-1,0,1]){
      const u=x+7*i,v=y+2*Math.abs(i);
      line(u,v,u+2,v-3,'#ffefcdcd');line(u+1,v-4,u-1,v-6,'#fff7da91');
      r(u-1,v-8,1,2,'#fffae357');
    }
  }
  function plate(y=24,w=28,h=13,rim='#3e8585'){
    oval(33,y+5,w,h,'#16122470');oval(31,y+3,w,h,ink);
    oval(31,y+2,w,h,steel);oval(31,y+1,w,h,glaze);oval(31,y,w,h,white);
    oval(31,y,w-2,h-1,rim);oval(31,y,w-3,h-2,china);
    oval(31,y,w-5,h-3,glaze);oval(31,y+1,w-6,h-4,'#cbd6c9');
    r(22,y+h+1,9,1,china);r(34,y+h+1,3,1,white);r(6+28-w,y+4,3,1,white);
  }
  function board(y,h){
    oval(33,y+5,29,h,'#16122470');oval(31,y+3,29,h,ink);
    oval(31,y+2,29,h,toast);oval(30,y+1,28,h,crust);oval(31,y,29,h,honey);
    oval(31,y,27,h-1,'#bf622c');
    for(let i=-6;i<=6;i+=3)r(10+Math.abs(i),y+i,40-Math.abs(i),1,'#df823b');
    r(18,y+h+1,10,1,gold);r(35,y+h+1,4,1,tan);
  }
  function bananaLeaf(){
    oval(31,24,24,10,'#1f4931');oval(30,23,23,9,'#438340');
    for(let i=-15;i<=12;i+=4){
      line(31+i,23,39+i,17,green);line(31+i,24,38+i,30,leaf);
    }
    line(9,24,52,23,'#aebb4e');
  }
  function bowl(x,y,w,h,base,top){
    oval(x,y+4,w,h,ink);oval(x,y+3,w,h,steel);oval(x-1,y+2,w-1,h,glaze);
    r(x-3,y+h+1,2,2,china);r(x+2,y+h+1,3,2,steel);
    oval(x,y,w,h,white);oval(x,y,w-1,h-1,base);oval(x-1,y,w-3,h-2,top);
  }
  function sambar(x,y){
    bowl(x,y,10,5,toast,'#ed681e');
    flecks(x,y,7,3,15,[honey,red,brown,gold]);r(x-4,y-1,3,2,butter);herb(x+2,y);
  }
  function chutney(x,y){
    bowl(x,y,8,4,'#a89155',cream);
    flecks(x,y,5,2,8,[ink,green,tan]);line(x-3,y,x+1,y+1,red);herb(x+3,y);
  }
  function rice(x,y){
    oval(x,y+2,10,6,brown);oval(x,y+1,10,6,tan);oval(x,y,10,6,'#eed292');
    oval(x-1,y-1,9,5,cream);oval(x-2,y-2,7,4,white);
    flecks(x,y,9,5,38,[butter,white,'#f5d596',cream]);herb(x-1,y-3);
  }
  function onion(x,y){
    oval(x,y,5,3,'#87375d');oval(x,y-1,5,3,'#f9ced8');
    oval(x,y-1,4,2,'#d773a2');oval(x,y-1,3,1,white);r(x-1,y-1,3,1,'#d773a2');
  }
  function lemon(x,y){
    oval(x,y,5,3,green);oval(x,y-1,5,3,butter);oval(x,y-1,4,2,'#eac835');
    line(x-3,y-2,x+3,y,cream);line(x+2,y-3,x-2,y+1,cream);
  }
  if(kind==='idli'||kind==='dosa'){
    plate();bananaLeaf();sambar(20,12);chutney(43,11);
    if(kind==='idli'){
      for(const [x,y] of [[37,22],[23,26]]){
        oval(x+1,y+2,12,7,'#25372d');oval(x,y+1,12,7,'#b88354');
        oval(x,y,12,7,'#eed398');oval(x,y-1,12,7,cream);oval(x-1,y-2,10,6,white);
        flecks(x,y-1,10,5,18,['#f6e5bd','#f8ebd1',cream]);
        r(x+7,y+2,2,1,'#ddb880');r(x-5,y+4,2,1,'#eac288');
        herb(x-1,y-3);r(x-4,y-1,1,1,toast);r(x+2,y-2,1,1,brown);
      }
    }else{
      // Toasted masala dosa, the open end tilted towards the viewer.
      oval(48,16,7,8,brown);oval(48,15,7,8,crust);
      oval(48,14,6,7,gold);oval(48,12,5,5,honey);
      for(let i=0;i<=37;i++){
        const x=12+i,y=28-Math.round(i*.34);
        r(x,y-7,1,16,brown);r(x,y-6,1,13,crust);r(x,y-6,1,9,gold);
        r(x,y-5,1,5,honey);r(x,y-4,1,2,butter);
        r(x,y-6+i*7%11,1,1,i%3?crust:cream);r(x,y+3+i%3,1,1,toast);
      }
      r(49,11,3,1,butter);r(51,13,2,1,gold);r(49,9,1,1,crust);r(52,15,1,1,crust);
      line(14,30,53,17,'#ffbb52');line(16,31,53,18,toast);
      oval(13,28,7,8,brown);oval(13,27,7,8,honey);oval(13,28,6,7,toast);
      oval(14,28,5,6,brown);oval(13,30,5,4,gold);
      flecks(13,30,4,3,16,[butter,green,red,honey]);herb(12,30);
    }
  }else if(kind==='misal'){
    plate(24,28,13,steel);
    // Joined pav with a milk-white torn side and glazed crust.
    for(const [x,y] of [[43,10],[46,17]]){
      oval(x,y+6,10,5,toast);r(x-10,y,21,7,tan);r(x-9,y,15,8,cream);
      r(x-7,y+7,10,2,butter);oval(x,y,10,5,toast);oval(x-1,y-1,9,5,crust);
      oval(x-1,y-2,7,4,gold);r(x-6,y-4,6,1,butter);r(x-7,y-3,3,1,honey);
      r(x+5,y-1,3,1,crust);r(x+3,y+1,2,1,honey);
    }
    bowl(22,20,16,9,'#7a1d13',red);
    flecks(22,20,13,7,45,[gold,toast,chili,brown]);oval(21,19,11,5,crust);
    for(let i=0;i<24;i++){
      const x=12+i*7%18,y=15+i*5%9;
      line(x,y,x+2,y+(i%3)-1,i%2?butter:honey);
    }
    flecks(22,18,9,4,18,['#facce2',white,leaf]);herb(19,16);herb(26,20);
    onion(43,27);onion(39,31);lemon(49,29);
  }else if(kind==='burger'){
    plate(29,25,8,'#c45132');
    oval(32,30,19,6,brown);oval(31,29,18,6,crust);oval(30,28,17,6,gold);
    oval(30,26,18,6,honey);r(19,31,8,1,honey);
    oval(31,25,19,6,brown);oval(31,24,19,6,'#794029');
    flecks(31,25,17,4,28,[brown,toast,crust,tan]);
    // Cheddar corners fold over the patty.
    for(let i=-18;i<=18;i++){
      const y=21-Math.round(i*i/70),fold=Math.max(0,6-Math.abs(i+8),5-Math.abs(i-10));
      r(31+i,y,1,4+fold,crust);r(31+i,y,1,3+fold,'#ffb520');r(31+i,y,1,2,butter);
    }
    oval(31,20,19,5,brown);oval(30,19,18,5,red);oval(29,18,16,5,chili);
    for(let x=12;x<=47;x+=4){
      const y=17+(x/4)%3;
      oval(x,y,4,3,leaf);oval(x,y-1,4,3,green);r(x-2,y,3,1,lime);
    }
    oval(31,14,20,6,toast);oval(31,12,19,7,crust);oval(31,10,17,7,gold);
    oval(28,9,13,5,honey);oval(25,8,8,3,'#ffd06d');
    for(const [x,y] of [[16,11],[21,8],[22,14],[27,6],[29,11],[33,8],[35,13],[40,10],[45,13]]){
      r(x,y+1,2,1,crust);r(x,y,2,1,cream);
    }
  }else if(kind==='chicken'){
    plate(28,28,9,red);
    function crispy(x,y,w,h){
      oval(x+1,y+1,w,h,brown);oval(x,y,w,h,toast);
      oval(x-1,y-1,w-1,h-1,crust);oval(x-2,y-2,w-3,h-2,gold);
      for(let i=0;i<18;i++){
        const a=i*2.4,u=x+Math.round((w-1)*Math.cos(a)),v=y+Math.round((h-1)*Math.sin(a));
        r(u-1,v,3,2,v<y?gold:toast);r(u,v-1,2,2,v<y?honey:crust);
      }
      flecks(x,y,w-2,h-2,34,[honey,toast,crust,gold,butter]);
    }
    crispy(21,13,8,8);crispy(36,11,8,8);crispy(29,16,8,8);crispy(44,16,7,6);
    for(let i=-18;i<=18;i++){
      const cut=Math.abs(i),top=20-Math.round(i*i/80);
      r(31+i,top,1,10-Math.max(0,cut-15)*2,brown);
      r(31+i,top,1,9-Math.max(0,cut-15)*2,Math.floor((i+18)/5)%2?china:red);
      r(31+i,top,1,2,white);
    }
    bowl(47,25,8,4,brown,red);r(43,24,4,1,chili);
    line(22,26,34,31,brown,5);line(23,27,35,32,cream,3);
    oval(37,31,4,3,brown);oval(35,34,4,3,brown);
    oval(37,31,3,2,tan);oval(35,34,3,2,tan);oval(37,30,3,2,white);oval(35,33,3,2,cream);
    crispy(24,27,5,4);crispy(16,26,9,8);
  }else if(kind==='bun'){
    plate(26,28,11);
    oval(38,18,16,10,brown);oval(38,17,16,10,toast);oval(38,15,16,9,crust);
    oval(37,13,14,9,gold);oval(35,12,11,7,'#f6a640');oval(33,10,8,4,honey);
    flecks(36,13,13,7,18,[gold,crust,honey]);r(28,8,6,1,butter);r(26,9,4,1,butter);
    oval(25,25,17,10,toast);oval(25,24,17,10,crust);oval(25,22,17,10,gold);
    oval(25,22,16,9,cream);oval(25,22,15,8,'#f3bf62');
    flecks(25,22,14,7,55,[tan,cream,butter,honey]);
    oval(25,22,10,5,'#ffc42b');oval(24,21,9,4,'#ffdf5b');
    for(let i=0;i<11;i++){
      const y=19-Math.floor(i/4);
      r(19+i,y,1,7,'#e89425');r(19+i,y,1,6,butter);r(19+i,y,1,4,'#fff9b8');
    }
    r(29,22,2,4,'#ffe868');r(29,25,1,1,cream);
  }else if(kind==='bao'){
    // Bamboo steamer with split cane binding and a pleated paper liner.
    oval(33,31,26,10,'#16122470');oval(31,29,26,11,ink);
    oval(31,28,26,11,toast);r(5,21,53,8,toast);
    for(let i=-25;i<=25;i++){
      const y=32-Math.round(i*i/64);
      r(31+i,y-1,1,7,i%7?gold:crust);r(31+i,y-1,1,1,honey);r(31+i,y+3,1,1,tan);
      if(i%11===0)r(31+i,y-1,2,7,butter);
    }
    oval(31,21,26,11,honey);oval(31,21,24,10,brown);oval(31,22,22,9,cream);
    for(const [x,y] of [[40,16],[23,20]]){
      oval(x,y+2,12,9,tan);oval(x,y-2,12,10,china);oval(x-1,y-3,11,10,cream);
      oval(x-2,y-5,9,8,white);
      oval(x,y,12,6,leaf);oval(x,y,11,5,green);oval(x,y,10,4,brown);
      for(let j=-8;j<=6;j+=4){
        oval(x+j,y+j%3-1,3,3,toast);r(x+j-1,y+j%3-3,4,2,chili);
        r(x+j,y+j%3-3,2,1,gold);
      }
      herb(x-5,y-4);herb(x+4,y-3);
      oval(x,y+7,12,4,'#d19c70');oval(x,y+6,12,4,cream);oval(x-1,y+5,10,3,white);
      r(x-10,y,3,4,white);r(x+9,y,3,4,cream);r(x+7,y+2,2,4,white);
      flecks(x,y+4,7,2,9,[tan,cream,toast]);
    }
  }else if(kind==='pizza'){
    board(23,14);
    oval(30,21,25,14,brown);oval(30,20,25,14,toast);oval(30,18,25,14,crust);
    oval(30,17,24,13,gold);flecks(30,17,24,13,90,[crust,honey,toast]);
    oval(30,17,22,11,'#9c251c');oval(30,18,21,10,red);
    for(const [x,y] of [[18,13],[25,10],[36,10],[45,15],[32,17],[16,19],[23,24],[37,24],[44,21]]){
      oval(x,y,6,3,honey);oval(x-1,y,5,3,butter);oval(x,y-1,4,2,cream);
    }
    flecks(30,17,20,9,48,[crust,chili,gold,butter]);
    for(const [x,y] of [[17,15],[27,11],[39,14],[23,23],[44,20]])herb(x,y);
    for(const [x,y] of [[7,16],[16,7],[35,6],[51,14],[14,26]])line(30,17,x,y,toast);
    for(let j=0;j<=17;j++){
      const w=Math.min(2*j+1,Math.round(25*Math.sqrt(1-(j/18)**2)));
      r(30,17+j,w,1,brown);
      if(j>4)r(30,17+j,w-1,1,j%3?toast:crust);
    }
    line(30,17,50,24,honey);line(29,18,29,28,butter);
    line(33,19,36,25,cream);line(42,22,46,27,butter);line(29,26,37,33,cream);
    // A pulled slice trails strands of mozzarella back to the wheel.
    for(const [dy,c] of [[3,brown],[2,toast],[1,crust],[0,gold]]){
      for(let j=0;j<=14;j++){
        const w=Math.min(2*j+1,Math.round(25*Math.sqrt(1-(j/15)**2)));
        r(35,22+j+dy,w,1,c);
        if(!dy&&j<13)r(35,22+j,Math.min(w,Math.round(22*Math.sqrt(1-(j/13)**2))),1,red);
      }
    }
    oval(44,30,6,3,butter);oval(43,30,4,2,cream);herb(46,29);
    line(35,22,35,34,butter);r(38,25,3,2,cream);r(40,35,5,1,honey);
  }else if(kind==='biryani'){
    plate(29,28,8,steel);
    // Hammered copper handi with brass handles and a rolled rim.
    for(const x of [10,48]){
      oval(x,21,7,6,brown);oval(x,20,7,6,gold);oval(x,19,6,5,honey);
      oval(x,20,5,4,toast);oval(x,20,4,3,ink);r(x-3,15,4,1,cream);
    }
    oval(29,32,13,4,brown);oval(29,31,13,4,gold);
    oval(29,24,20,11,brown);oval(29,23,20,11,toast);oval(26,23,17,10,crust);
    oval(22,23,11,9,gold);oval(19,23,5,8,honey);
    flecks(28,24,17,9,72,[toast,gold,crust,tan,honey]);
    oval(29,18,21,10,brown);oval(29,17,21,10,gold);oval(29,16,21,10,butter);
    oval(29,16,19,9,toast);oval(29,16,18,8,gold);
    oval(29,14,17,8,honey);oval(28,12,13,7,butter);oval(26,12,9,6,cream);
    for(const [x,y] of [[19,16],[25,10],[36,12],[31,18],[39,17]]){
      flecks(x,y,6,4,24,[white,gold,crust,butter,cream]);
    }
    for(const [x,y] of [[15,15],[23,9],[32,14],[37,16],[23,19]]){
      line(x,y,x+2,y+2,toast);r(x+3,y+2,2,1,brown);r(x+5,y+1,1,1,crust);
    }
    herb(18,13);herb(31,9);herb(29,17);herb(41,14);
    bowl(49,28,9,5,glaze,white);flecks(49,28,6,3,11,[green,'#d773a2',tan]);
    onion(13,31);lemon(17,33);
  }else if(kind==='bati'){
    plate(23,29,14,steel);
    // Two steel katoris of dal tadka and almond-studded churma.
    bowl(20,14,13,7,'#d46b12','#ffc820');
    flecks(20,14,10,4,28,[butter,crust,honey,toast]);
    line(14,13,18,15,red,2);r(13,12,2,1,leaf);herb(24,13);
    bowl(44,14,11,6,toast,tan);
    oval(43,12,8,6,'#d37f38');oval(43,11,6,5,tan);
    flecks(43,12,8,5,46,[honey,toast,gold,cream,crust]);
    for(const x of [38,43,47])line(x,9+x%3,x+1,11+x%3,cream);
    // Ghee glistens in the cracks of the roasted wheat crust.
    for(const [x,y] of [[33,22],[19,25],[31,29]]){
      oval(x+1,y+1,8,6,brown);oval(x,y,8,6,toast);
      oval(x,y-1,7,6,crust);oval(x-1,y-2,6,5,gold);oval(x-2,y-3,5,3,honey);
      flecks(x,y-1,6,4,14,[toast,gold,butter]);
      line(x+2,y-6,x,y-2,toast);line(x,y-2,x+2,y,toast);
      line(x+2,y,x-1,y+3,brown);line(x-4,y-1,x,y-2,butter);r(x-1,y-2,2,1,cream);
    }
    onion(47,24);lemon(44,29);herb(51,27);
  }else if(kind==='thali'){
    plate(23,29,14,steel);
    sambar(16,14);bowl(32,10,8,4,'#bd3c1c','#fa9024');herb(31,10);
    bowl(47,14,8,4,'#ad475c','#ffa8ae');r(43,13,4,1,'#ffd6bb');
    rice(42,23);lemon(49,28);onion(41,31);
    // A whole shallow-fried fish with a fanned tail and diagonal scores.
    for(let i=0;i<10;i++){
      const y=21+Math.round(i*.35),h=5-Math.floor(i/2);
      r(8+i,y-h,1,h*2+2,brown);r(8+i,y-h,1,h*2,toast);
      r(8+i,y,1,1,gold);
    }
    for(let i=0;i<=22;i++){
      const y=23+Math.round(i*.24),h=Math.round(6*Math.sin((i+1)*Math.PI/24));
      r(15+i,y-h,1,h*2+3,ink);r(15+i,y-h,1,h*2+2,toast);
      r(15+i,y-h+1,1,h+2,crust);r(15+i,y-h+1,1,h,gold);
    }
    flecks(26,26,9,4,23,[crust,toast,honey]);
    for(const x of [22,26,30]){
      const y=23+Math.floor((x-22)/4);
      line(x,y,x-3,y+5,brown);line(x+1,y,x-2,y+5,honey);
    }
    r(33,26,3,3,butter);r(34,26,2,2,ink);r(34,26,1,1,white);herb(22,20);
  }else if(kind==='sizzler'){
    board(26,11);oval(31,24,27,11,ink);r(2,21,59,4,ink);
    oval(31,22,27,11,steel);oval(31,22,26,10,ink);
    for(let i=0;i<14;i++){
      const x=12+3*i,y=23+Math.round(3*Math.sin(i*.45));
      oval(x,y,4,4,leaf);oval(x,y-1,3,4,green);r(x-2,y-2,4,1,lime);
    }
    rice(21,17);
    for(let i=0;i<6;i++){
      line(39+i,14+i*2,52-i%3,11+i*2,toast,3);
      line(39+i,14+i*2,52-i%3,11+i*2,honey,2);
      line(40+i,14+i*2,51-i%3,11+i*2,butter);
    }
    oval(32,24,16,6,brown);oval(32,23,15,5,toast);
    for(const [x,y] of [[31,15],[39,18],[20,21],[30,23],[38,23]]){
      r(x-1,y,9,7,brown);r(x,y,7,7,red);r(x,y-1,7,6,crust);
      r(x,y-1,7,4,gold);r(x,y-1,6,2,butter);
      r(x,y+1,2,3,chili);r(x+4,y+1,2,2,toast);r(x+5,y,2,1,crust);
    }
    herb(29,18);herb(42,23);steam(31,10);
  }else if(kind==='cup'){
    plate(30,22,7);
    oval(32,30,14,4,steel);
    for(const [dy,c] of [[1,steel],[0,glaze],[-1,white]]){
      line(42,16+dy,49,16+dy,c,3);line(49,16+dy,52,19+dy,c,3);
      line(52,19+dy,51,23+dy,c,3);line(51,23+dy,47,26+dy,c,3);
      line(47,26+dy,39,26+dy,c,3);
    }
    oval(29,29,10,4,steel);oval(29,28,10,4,white);
    for(let i=-15;i<=15;i++){
      const h=15-Math.round(i*i/19);
      r(29+i,16,1,h,steel);r(29+i,16,1,h-1,glaze);
      r(29+i,16,1,h-2,i<-11||i>8?'#60a8a2':i<-4?white:china);
      if(h>=7)r(29+i,16+h-6,1,2,'#357678');
      if(h>=9)r(29+i,16+h-8,1,1,'#d3a355');
    }
    oval(29,16,15,6,white);oval(29,16,14,5,glaze);oval(29,17,13,4,toast);
    oval(28,17,12,3,'#c76c31');oval(27,17,10,3,'#e3954a');
    r(18,16,5,1,butter);r(22,15,4,1,cream);r(19,18,2,1,butter);r(34,19,3,1,tan);
    steam(29,12);
  }
}
