// Small hard-edged drawings stay on the same grid at 2x and 3x.
const ink='#183344',paper='#fff6db',gold='#ffcc69',coral='#ff765f',aqua='#64e0c7';
const icons={
  Discover:['#81dbc5',[ink,'M5 4h14v2h2v6h-2v8H5v-8H3V6h2z'],[paper,'M5 6h14v5H5zm2 7h5v4H7zm7 0h3v6h-3z'],[coral,'M5 6h3v5H5zm6 0h2v5h-2zm5 0h3v5h-3z']],
  Food:['#ffcb73',[ink,'M4 4h2v5h1V4h2v5h1V4h2v7h-2v2H9v7H7v-7H6v-2H4zm13 0h2v16h-2v-6h-3V8h1V6h2z'],[paper,'M5 9h6v1H5zm11-1h1v5h-1z']],
  Plan:['#efa38c',[ink,'M5 4h2V2h2v2h6V2h2v2h2v1h2v14h-2v2H5v-2H3V5h2z'],[paper,'M5 8h14v11H5z'],[aqua,'M5 6h14v2H5z'],['#187468','M7 13h2v2h2v-2h2v-2h2V9h2v4h-2v2h-2v2H9v-2H7z']],
  Maps:['#76dac1',[paper,'M3 5h5V3h8v2h5v14h-5v2H8v-2H3z'],['#4398bb','M3 8h4v4h4v4h5v3h-3v-2H8v-3H3z'],[gold,'M5 17h3v-2h4v-4h3V5h2v8h-3v4h-4v2H5z'],[ink,'M11 5h2V4h5v1h2v6h-2v2h-2v2h-2v-2h-1v-2h-2z'],[coral,'M12 6h2V5h3v1h2v4h-2v2h-1v1h-1v-1h-1v-2h-2z'],[paper,'M14 7h3v3h-3z']],
  Cab:['#ffc760',[ink,'M3 11h2V8h2V6h3V4h4v2h3v2h2v3h2v7h-2v2h-3v-2H8v2H5v-2H3z'],['#92d2df','M7 9h1V8h8v1h1v3H7z'],[gold,'M4 13h16v4H4z'],[paper,'M5 14h3v2H5zm11 0h3v2h-3zM9 8h2v3H9z'],[ink,'M10 15h4v2h-4z']],
  Camera:['#ff9072',[ink,'M3 7h5V5h8v2h5v12H3z'],[paper,'M4 8h5V6h6v2h5v3H4zM5 16h14v2H5z'],[ink,'M8 10h2V9h4v1h2v6h-2v1h-4v-1H8z'],[aqua,'M10 11h4v4h-4z'],[paper,'M10 11h2v2h-2z'],[coral,'M17 9h2v1h-2z']],
  Gallery:['#aab5fc',[ink,'M4 5h16v15H4z'],[paper,'M5 6h14v13H5z'],['#5794b7','M6 7h12v10H6z'],[gold,'M8 8h3v3H8z'],['#245e57','M6 14h2v-2h2v2h2v-2h1v-2h2v2h1v2h2v3H6z'],[aqua,'M6 16h4v-1h4v-1h2v3H6z']],
  Music:['#ea8ab6',[ink,'M9 6h4V5h5V4h1v13h-1v1h-4v-1h-1v-3h1v-1h3V9h-4v1h-2v9h-1v1H5v-1H4v-3h1v-1h4z'],[paper,'M10 6h4V5h4v2h-4v1h-4zM5 16h4v2H5zm9-2h3v2h-3z']],
  Weather:['#77c7ee',[gold,'M6 5h2V4h5v2h2v5h-2v2H7v-2H5V6h1zM3 4h2v2H3zm12-1h2v2h-2z'],[ink,'M4 13h3v-2h3V9h6v2h2v2h3v6H4z'],[paper,'M5 14h3v-2h3v-2h4v2h2v2h3v3H5z'],['#aecadf','M5 17h15v1H5z']],
  Messages:['#71d694',[ink,'M3 5h18v13H10v2H8v1H6v-3H3z'],[paper,'M4 6h16v10H9v2H7v-2H4z'],['#2b6962','M7 10h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2z']],
  Friends:['#f8aa69',[ink,'M3 14h2v-2h3v-2H6V6h2V4h5v2h1v5h-2v1h2v2h2v6H3z'],[paper,'M7 7h6v3H7zm2-2h3v2H9zM5 15h2v-2h5v2h2v3H5z'],[ink,'M16 7h4v5h-4zm0 7h4v2h2v4h-5v-5h-1z'],['#8ee4cf','M17 8h2v3h-2zm1 8h2v2h-2z']],
  Film:['#8d9be0',[ink,'M3 7h13v3h2V8h3v11h-3v-2h-2v2H3z'],[paper,'M4 8h11v10H4zm13 4h2v-2h1v7h-1v-2h-2z'],['#525997','M5 9h9v8H5z'],[coral,'M7 10h4v4H7z']]
};
export function appIcon(name){
  const [base,...parts]=icons[name];
  const outline='M4 0h16v1h2v1h1v2h1v16h-1v2h-1v1h-2v1H4v-1H2v-1H1v-2H0V4h1V2h1V1h2z';
  return '<svg viewBox="0 0 24 24" aria-hidden="true" shape-rendering="crispEdges"><path fill="'+base+'" d="'+outline+'"/><path fill="#fff" opacity=".39" d="M4 1h16v1H4zM2 4h1v2H2z"/><path fill="#162540" opacity=".2" d="M3 21h18v1H3zM5 22h14v1H5z"/>'+
    parts.map(([fill,d])=>'<path fill="'+fill+'" d="'+d+'"/>').join('')+'</svg>';
}

export function wallpaper(canvas,s){
  canvas.width=174;canvas.height=120;
  const g=canvas.getContext('2d'),night=s.night>.5||s.rain;
  const colors=night?['#192743','#2b4464','#605779','#b47b83']:['#365574','#7674a3','#de8371','#ffbf75'];
  const grad=g.createLinearGradient(0,0,0,90);
  colors.forEach((col,i)=>grad.addColorStop(i/3,col));g.fillStyle=grad;g.fillRect(0,0,174,120);
  function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(Math.floor(x),Math.floor(y),w,h);}
  for(let i=1;i<34;i++)rect(i*91%174,i*i*31%57,1,1,'#ffefc37a');
  for(let i=-10;i<=10;i++){const r=Math.round(Math.sqrt(104-i*i));rect(133-r,50+i,2*r+1,1,night?'#eeefd5':'#fff3af');}
  for(let i=0;i<7;i++)rect((i*79+67)%180-10,45+i*5,8+i*5,1+i%2,'#fed9b65c');
  for(let j=0;j<3;j++)for(let x=0;x<174;x++){
    const y=63+9*j+Math.sin(x/19+j*1.2)*6+Math.cos(x/9+j*2.3)*2+(x%8<3?.5:0);
    rect(x,y,1,65,['#6c5b78','#3e5069','#233950'][j]);
  }
  for(let i=0,x=0;x<174;i++){
    const w=5+i*7%11,y=72+((i*11)%21),col=i%2?'#183247':'#223c4e';
    rect(x,y,w,45,col);rect(x+1,y-2,w-3,2,col);
    for(let v=y+2;v<97;v+=4)for(let u=x+2;u<x+w-1;u+=3){
      rect(u,v,1,2,(u*3+v*i)%9<4?'#f4ad68':'#496176');
    }
    x+=w+1;
  }
  for(let i=0;i<5;i++)rect(5+i*36,92,3,20,'#132b39');
  rect(0,90,174,4,'#112734');rect(0,89,174,1,'#789296');
  rect(63,84,64,5,'#ede2cb');rect(65,86,61,1,'#c14e74');
  for(let i=0;i<12;i++)rect(66+i*5,85,3,2,'#35405c');
  const fade=g.createLinearGradient(0,84,0,115);
  fade.addColorStop(0,'#12273200');fade.addColorStop(1,'#122732');
  g.fillStyle=fade;g.fillRect(0,84,174,36);
}
