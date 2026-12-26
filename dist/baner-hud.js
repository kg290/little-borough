// The toolbar sprites share an ink outline and a 24 by 20 pixel cell.
// Each sprite is drawn once. The clock changes only with the local sky.
const palette={
  '#':'#2b2032',X:'#453344',A:'#65738b',D:'#34455c',B:'#b7c2c6',W:'#fff6da',
  C:'#f6ce86',O:'#db863f',Y:'#ffc33e',T:'#b85d38',R:'#ff6044',r:'#b33141',
  P:'#f15794',p:'#993562',L:'#95eddf',V:'#43aebe',v:'#207387',G:'#79b66a',g:'#397464'
};
const tools={
  meal:[
    '       X   X  X',
    '      X   X    X',
    '       X   X  X',
    '    ##############',
    '  ##OYYRWWYGYRYCOO##',
    ' #TYWYGGWWWGYOOYWTT#',
    '######################',
    '#WWWWWWWWWWWWWWWWWWCC#',
    ' ####################',
    ' #RWRRRRRRRRRRRRRRrr#',
    '  #RWRRRRRRRRRRRRrr#',
    '  #RRRRRRRRRRRRRrrr#',
    '   #RRRRRRRRRRrrrr#',
    '    ##rrrrrrrrrr##',
    '      ##########',
    '      #WWWWWWCC#',
    '      ##########'
  ],
  walk:[
    '          ######',
    '        ##RRRRrr###',
    '       #rRRR########',
    '       ##XXXCCC#',
    '       #XX#CC#WC#',
    '        #XTCCCCC#',
    '        ##TTTTT#',
    '      ##vv#LLv##',
    '     #CC#vLVVVC#',
    '     #CC#vVVVv#C#',
    '      ##vVVvv#TCC#',
    '       #XXXXX####',
    '       #AADDDX#',
    '      #AD##XDD#',
    '     #AX#  #XD#',
    '    #rR#   #RRr##',
    '    #WW#   #WWWW#',
    '     ##     ####'
  ],
  bike:[
    '              ######',
    '             #LLv##X#',
    '    #####    #V#  ##',
    '   #XXDX#   #LV#',
    '    ##V######VV#',
    '     #VRRRRRRVV#',
    '    ##V#r# #RV#V##',
    '  ##BB#Vr###r##VBB##',
    ' #WX#V##V##r##V#V#XA#',
    ' #X#V#  #Vr##V# #V#X#',
    '#XX#V####WW#XX# #V#XX#',
    '#XX#VVVVVA##XX#  ##XX#',
    ' #XX# ## #  #XX## #X#',
    ' #AX###X#   #AX####X#',
    '  ##XXX#     ##XXX##',
    '    ###        ###'
  ],
  scooter:[
    '              ####',
    '             #RRRW#',
    '          ####rrWW#',
    '         #DX#R#rr#',
    '   #######  #RRC#',
    '  #DAXXXX#   #rR#',
    '  #RRrrr#   #rRR#',
    ' #RWWWVR#   #rRR##',
    '#rRRRRRr#  #rR#RRR##',
    '#r#####r####R##rrRRR#',
    '##XAAAX#DDDD# #XAAAX#',
    ' #XBWBX###### #XBWBX#',
    ' #XAAAX#      #XAAAX#',
    '  #XXX#        #XXX#',
    '   ###          ###'
  ],
  motorcycle:[
    '           ##  ##',
    '           #A##LL#',
    '  ##     ###DX#VL#',
    ' #RR#####VLLL#WWC#',
    ' #rrXXX#LLLVV##WC#',
    '  ##AA##VVvvD#X###',
    '   #XX####XADX#A#',
    '  ##vVv#AA#XDX#VA###',
    ' #XX###XBBXDX#X#BAAX#',
    '#XAAAX#XADX# #XAA#X##',
    '#AXBAXXABBX# #XBBAX#',
    '#XXXXXX####  #XAAAX#',
    ' #XXX#        #XXX#',
    '  ###          ###'
  ],
  car:[
    '      #########',
    '    ##WWRRRRRrr##',
    '   #r#LVL#LLLLVv#',
    '  #R#LVVV#LVVVVv##',
    '  #R#Vvvv#VvvvVVv#',
    ' #R#######DDDDDDD##',
    '#RWWRRRRRRRRRRRWWW#',
    '#rRRRRRr#BBBBBBBBB##',
    '#r####RR######DDDWW#',
    '##XAAX#rW#XDDDDXD##R#',
    ' #XBBX#rr#AXXWXXADDr#',
    ' #XAA#XrX#BB#####XX##',
    '  ### ####AX#   #XX#',
    '          ##     ##'
  ],
  taxi:[
    '        #####',
    '       #YYYYY#',
    '      #########',
    '    ##WWWWWWWWB##',
    '   #B#LVL#LLLLVv#',
    '  #W#LVVV#LVVVVv##',
    '  #W#Vvvv#VvvvVVv#',
    ' #W#######DDDDDDD##',
    '#WC#Y#Y#Y#WWWWWWWW#',
    '#Y#Y#Y#Y#BBBBBBBBB##',
    '#B####WW######DDDWW#',
    '##XAAX#BW#XDDDDXD##B#',
    ' #XBBX#BB#AXXYXXADDB#',
    ' #XAA#XAX#BB#####XX##',
    '  ### ####AX#   #XX#',
    '          ##     ##'
  ],
  bus:[
    '      ###########',
    '    ##WWWBBBWWWWW##',
    '  ##WWB##YYYOOYYXY#',
    ' ##L#L#v###########',
    '#W#V#V#D#LVLLLVLLV#',
    '#W#V#V#D#VLWLVLVVV#',
    '#B#v#v#D#VLVVLVVVv#',
    '#B#####D#vvvvvvvvv#',
    '#RRRrRRR###########',
    '#rrrRRRRRWWWWWWWWR#',
    '#W#X#WB##RRRRRRRrR#',
    '#B#A#B#X#W######WW#',
    ' ##X###A#RR#YY#RRr#',
    '  ##  #X#XXXXXXXXX#',
    '      #X# ##    ##',
    '       #'
  ],
  guide:[
    '   ################',
    '   #WWWWWWWWWWCCCC#',
    '  #RRWWWRRRRWWWRRRR#',
    '  #RRWWWrrrrCCCrrrr#',
    ' #RRWWWWRRRRWWWWRRRR#',
    ' #rrCCCCrrrrCCCCrrrr#',
    '  ##r##O####O##r###r',
    '  #W#LLVVVVV#WWWW##',
    '  #W#LLVVVVV#GCYL##',
    '  #W#LVVvVvV#WWWW##',
    '  #C#########CCOC##',
    '  #CWCCCCCCC#CCOC##',
    '  #OOOOOOOOO#CCOC##',
    ' ###################',
    ' #BBBBBBBBBBBBBBBBA#',
    ' ###################'
  ],
  map:[
    '             ####',
    '            #RWRr#',
    '           #RWWRRr#',
    '     ###   #RR##Rr#',
    '   ##WWC## #Rr##rr#',
    ' ##WWWCCOC##RRRRrr#',
    '#WWGGWCOCCWW#RRrr#W##',
    '#WGGGWCOCCCW#Rrr#WWWC#',
    '#WWGGWWOCYCCW#r#WWGGC#',
    '#WLWWWWOCCYCWW#WGGGWC#',
    '#WVLLWWOCCYCWWWGGWWWC#',
    '#WWWVLWOCCCW##WWWWLWC#',
    '#W#WWWVLYC##WWW#WVVWC#',
    '#WWW#WCO#LLLWWWVVWWWC#',
    '#WWWWWCOCWCVVLVVWWCC#',
    '#WWCCC##OCCCCWWC##',
    '#CC###  ##OCWW##',
    ' ##       ####'
  ],
  auto:[
    '    ###########',
    '   #WCCCCCCCCCO##',
    '  #YYYYYYYYYYYYYO#',
    ' #YOOOOOOOOOOOOTOO#',
    ' #X####X###X###X#O#',
    ' #D#DA##D#D#VLLV##X#',
    ' #D#DA##D#D#VLWLV#X#',
    ' #D#DD##D#D#vLLLV#X###',
    ' #X#XX####X#vvvVV#X#C#',
    ' #####XX#XX#######X##',
    ' #YYY#XX#XX#YYYYYYYO#',
    ' #RXX#XX#XX#XWWYYW#C#',
    ' #XXX#######XCCOOC#C#',
    ' #X###XXXXXX#######X##',
    ' ##XAX#######X#X#XYOO#',
    '  #ABA#       ##XAX#',
    '  #XAX#        #ABA#',
    '   ###         #XAX#',
    '                ###'
  ],
  metro:[
    '      ########',
    '     #AWWWWWBA#',
    '   ##############',
    '  #BWWWWWWWWWWWWB#',
    ' #BPPPPPPPPPPPPPPB#',
    ' #WPP##########PPW#',
    ' #WP#AAVVDDVVAAD#W#',
    ' #WB#LLVVDDVLLVV#B#',
    ' #WB#LVvvDDVLvvv#B#',
    ' #WB#VVvDDDDvvDD#B#',
    ' #WB#############B#',
    ' #WPpppppPPpppppPW#',
    ' #WPWWPPPPPPPPWWPW#',
    ' #BPCYPPPPPPPPYCpB#',
    '  #Bp##########pB#',
    '  #ADAAAXXXXAAADA#',
    '   ##############',
    '   #X#        #X#',
    '  ##A##########A##',
    '  ###          ###'
  ],
  flag:[
    '   ###    ######',
    '  #CYO####WW#XX#',
    '  #YO#WXXXWW#XX######',
    '   ##WWXXXWW#XXWW#XX#',
    '   #C#WXXXWW#XXWW#XX#',
    '   #C#XWWW##CWWXX#XX#',
    '   #C#XWWWXXCWWXX#WW#',
    '   #C#XWWWXXCWWXX#WW#',
    '   #C#WXXXWW#XXWW#WW#',
    '   #C#WXXXWW#XXWW#XX#',
    '   #C#WXXX######W#XX#',
    '   #C#####      #####',
    '   #C#',
    '   #Y#',
    '   #O#',
    '  ##T##',
    ' #WWYYO#',
    ' #OOTTT#',
    '  #####'
  ],
  camera:[
    '        ######',
    '   ### #BBBBBB#',
    '  #RRr##WXXXXW#  ####',
    ' ######WWWWWWWW##CYY#',
    '#WWWWWBBBBBBBBBWWWWWW#',
    '#WBBBBAA######ABB###B#',
    '#WWWWWA#BBBBBB#WW#L#B#',
    '#XX###X#D####D#XX###X#',
    '#XDXXX#A#vLLV#X#XXXXX#',
    '#XDX#X#B#LWWVv#X#XXDX#',
    '#XDX#X#B#LWVVv#X#XXDX#',
    '#XDX#X#A#VvvDD#X#XXDX#',
    '#XDX#X#A#vvDD#X#XXXDX#',
    '#XXXXX#XD####D#XXXXXX#',
    '#BBBBBA#AAAAAA#ABBBBB#',
    '#AAABBBA######ABBBBBX#',
    ' ####################'
  ]
};
export function drawTools(nav){
  for(const el of nav.querySelectorAll('[data-tool]')){
    const previous=el.firstElementChild;
    if(previous?.dataset.art===el.dataset.tool)continue;
    const pixels=tools[el.dataset.tool],canvas=document.createElement('canvas');
    canvas.dataset.art=el.dataset.tool;
    canvas.width=24;canvas.height=20;canvas.setAttribute('aria-hidden','true');
    const c=canvas.getContext('2d'),top=Math.ceil((20-pixels.length)/2);
    pixels.forEach((row,y)=>{
      for(let x=0;x<row.length;x++)if(row[x]!==' '){
        c.fillStyle=palette[row[x]];c.fillRect(x+1,y+top,1,1);
      }
    });
    el.replaceChildren(canvas);
  }
}

// A cutout of Baner Hill and the apartments. Paint in whole pixels so
// the changing weather stays legible on the small mobile display.
export function paintClock(canvas,s){
  const dark=s.night>.5,low=s.time<7.8||s.time>17.4;
  const sky=s.rain?(dark?'storm':'rain'):dark?'moon':low?'dusk':'sun';
  if(canvas.dataset.sky===sky)return;
  canvas.dataset.sky=sky;
  const c=canvas.getContext('2d');
  const block=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  const [top,mid,edge,hill,back]={
    sun:['#58b8dd','#7ed4e4','#ffe7a3','#72a071','#699ea1'],
    dusk:['#9e79a9','#ed8778','#ffd277','#855c74','#bd7271'],
    moon:['#1f2754','#394379','#7a67a2','#353654','#4e4a79'],
    rain:['#496780','#7294a6','#a6c2bd','#4a7772','#52707f'],
    storm:['#262b47','#424d74','#676891','#333852','#434b73']
  }[sky];
  block(0,0,48,28,top);block(0,6,48,7,mid);block(0,12,48,16,edge);
  for(let i=0;i<48;i+=4){block(i,5,2,1,mid);block(i+1,11,2,1,edge);}
  if(!s.rain){
    const y=dark?3:low?7:3;
    for(const [i,w] of [4,6,8,8,8,8,6,4].entries())
      block(14-w/2,y+i,w,1,dark?'#fffadb':i<5?'#fff3a6':'#ffd163');
    if(dark){
      block(13,y,5,4,top);block(15,y+3,4,2,mid);
      for(const [x,v] of [[5,5],[20,10],[26,3],[31,6],[40,2]])block(x,v,1,1,'#fff2cc');
    }
  }
  for(const [x,y,w] of [[-3,9,12],[19,6,11],[23,9,16],[37,4,12]]){
    const col=s.rain?back:dark?'#676293':'#fff3d3';
    block(x,y,w,1,col);block(x+3,y-1,4,1,col);block(x+1,y+1,w-3,1,mid);
  }
  for(let i=0;i<24;i++){
    const h=[13,12,12,13,14,14,15,16,16,15,14,12,11,11,12,11,12,13,14,14,14,15,16,16][i];
    block(i*2,h,2,28-h,hill);block(i*2,h+3,2,7,back);
  }
  for(const [x,y,w] of [[-1,15,5],[6,17,4],[13,19,6],[18,16,4],[22,13,6],[30,11,4],[44,13,5]]){
    block(x,y,w,27-y,back);block(x,y,w,1,edge);
    for(let j=y+2;j<25;j+=3)block(x+1,j,w-2,1,hill);
  }
  const shade=dark?'#161e35':'#303648',sun=dark?'#545776':low?'#ffbb7e':'#fff1bd';
  block(33,10,10,17,shade);block(34,8,6,3,shade);
  block(37,4,1,6,shade);block(37,4,1,1,'#ff6747');
  block(33,11,7,14,sun);block(29,16,5,11,shade);
  for(let i=0;i<5;i++){
    block(34,12+3*i,6,2,dark?'#262337':'#50768b');
    block(34+i%3,12+3*i,dark?2:3,1,dark?'#ffbb50':'#8ad1d9');
    block(41,12+i*3,1,1,dark&&i%2?'#ffd785':'#747889');
  }
  block(5,22,20,5,shade);
  for(let j=0;j<4;j++)for(let i=0;i<=j;i++)block(12-2*j+i*4,18+j,4,1,dark?'#965059':'#c3583a');
  for(let k=0;k<4;k++)block(9+4*k,23,2,2,dark?'#ffd86a':sun);
  for(const [x,y] of [[0,17],[4,20],[21,22],[26,19],[45,18]]){
    block(x-3,y,7,7,shade);block(x-2,y-2,5,6,shade);
    block(x-2,y-2,4,2,dark?'#416673':'#82ad57');
    block(x-3,y,5,2,dark?'#274152':'#4f885c');
    block(x-1,y+2,2,5,shade);
  }
  block(0,26,48,2,shade);
  if(s.rain)for(let i=0;i<26;i++){
    const x=i*17%49,y=i*7%24;
    block(x,y,1,2,'#cfedffb8');block(x-1,y+2,1,1,'#cfedff81');
  }
}
