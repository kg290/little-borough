import {sceneryOpacity} from './occlusion.js';
import {frontageLayer} from './frontages.js';
import {assetURL} from './asset-url.js';

export const centralBuildings=[
  {id:'alder',name:'Alder Court Apartments',x:54.2,y:.42,w:7.9,d:5.6,door:4.03,h:178},
  {id:'gazette',name:'The Evening Gazette',x:70.48,y:.32,w:9.2,d:5.6,door:4.71,h:158},
  {id:'cinema',name:'Lyric Cinema',x:54.12,y:-16.88,w:9.1,d:5.45,door:4.53,h:101}
];
const art=new Map();
function sprite(b){
  if(!art.has(b.id)){
    const img=new Image(),surface=document.createElement('canvas');surface.width=0;
    img.onload=()=>{surface.width=img.width;surface.height=img.height;surface.getContext('2d').drawImage(img,0,0);};
    img.src=assetURL('./art/'+b.id+'.png',import.meta.url);art.set(b.id,surface);
  }
  return art.get(b.id);
}
export function centralFacade(project,state,b){
  const frontage=frontageLayer(project,state,b);if(frontage)return frontage;
  const image=sprite(b),p=state.player,near=b.x+b.y+b.d-.02;
  const behind=p&&((p.y<=b.y&&p.x>=b.x&&p.x<=b.x+b.w)||(p.x<=b.x&&p.y>=b.y&&p.y<=b.y+b.d));
  const depth=behind?Math.max(near,p.x+p.y+.05):near;
  return {depth,draw(c){
    if(!image.width)return;
    const [px,py]=project(b.x,b.y),left=Math.round(px-b.d*16),top=Math.round(py-b.h);
    const frame=state.projectionSize||c.canvas;
    if(left>frame.width||left+image.width<0||top>frame.height||top+image.height<0)return;
    c.fillStyle='rgba(42,60,61,.23)';c.beginPath();
    const shadow=[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w+1.9,b.y+1.12],[b.x+b.w+1.72,b.y+b.d+.76],[b.x+.2,b.y+b.d+.32]];
    shadow.forEach(([x,y],i)=>{const q=project(x,y);if(i)c.lineTo(...q);else c.moveTo(...q);});c.closePath();c.fill();
    if(p&&depth>p.x+p.y+.03){const head=project(p.x,p.y,state.riding?38:32);c.globalAlpha*=sceneryOpacity(image,head[0]-left,head[1]-top);}
    c.drawImage(image,left,top);
  }};
}

export function dressAvenue({row,prop,seat,inspect}){
  row('yardhouse',[[53.55,-5.54,1],[58.63,-5.62,3],[70.48,-5.37,1],[76.34,-5.35,1],
    [70.45,-16.85,0],[76.36,-16.62,3],[53.2,18.6,1],[58.1,18.48,3],[74.8,19.7,0],
    [54.05,30.2,0],[59.83,30.5,2],[71.9,30.12,3],[77.02,30.1,1]]);
  row('washing',[[53.78,-1.78,2],[60.08,-1.75,1],[54.56,22.2,1]]);
  row('shelter',[[70.86,13.63,0],[54.31,24.24,0]]);
  row('kiosk',[[79.06,7.52,0],[52.25,-11.9,0],[71.92,17.00,0]]);
  row('board',[[56.39,-10.98,8],[72.44,7.09,9],[55.19,7.23,10],[78.74,16.60,11]]);
  row('clock',[[63.54,13.78],[79.75,-11.44]]);
  row('gardenBed',[[55.56,14.01,0],[59.4,14.33,3],[75.23,13.89,2],[77.95,13.92,3],[54.4,35.21,1],[59.12,35.2,3]]);
  row('tree',[[52.8,7.01,0],[63.52,7.54,4],[70.36,7.55,2],[81.12,7.51,0],[53.10,14.03,2],[63.73,17.20,0],
    [70.51,19.58,4],[80.96,23.5,2],[64.50,-13.7,2],[71.27,-10.94,0],[81.11,-10.92,4],
    [53.05,24.60,0],[62.25,24.1,2],[71.31,24.55,2],[80.81,30.24,0],[64.33,33.5,2],
    [53.1,35.36,4],[72.86,36.71,4],[78.96,36.72,0]]);
  row('planter',[[54.44,6.94,3],[61.63,7.02,1],[70.09,6.90,2],[77.32,6.92,3],[54.18,-10.92,2],[61.02,-10.97,1],
    [52.99,16.32,3],[61.86,16.25,2],[74.39,16.33,3],[78.63,23.45,2],[74.94,35.72,0]]);
  row('lamp',[[54.12,7.42],[64.51,7.65],[70.10,7.68],[80.97,7.68],[64.46,13.46],[70.02,13.56],[80.99,13.56],
    [64.45,-10.87],[70.08,-10.92],[80.84,-10.88],[64.41,24.45],[70.05,24.54],[80.75,24.56],[64.59,35.43],[70.09,35.45]]);
  row('cafeSet',[[54.20,16.14,1],[58.02,16.32,0],[74.16,16.0,1],[77.60,17.78,0]]);
  row('cargo',[[76.18,-12.25,2],[79.98,-13.49,3],[53.92,33.52,0],[71.44,33.48,5],[73.66,33.64,3]]);
  row('cart',[[75.07,7.40,1],[55.17,-12.27,0],[62.82,22.44,0],[78.28,35.71,1]]);
  prop('fountain',58.86,16.13);prop('arch',71.42,21.96);
  seat('central-square',60.12,16.80,'The spray catches the sun. Across the avenue a printer props open the newsroom door with a bundle of papers.');
  seat('ferry-walk',74.76,36.82,'The ferry ropes creak below the stone bank. Its old painted name still shows through the fresh green.');
  inspect('lyric-poster',56.39,-10.35,'Read the cinema programme','A travel short opens the double feature. The projectionist wrote the reel change times in blue pencil.');
  inspect('gazette-board',72.51,7.78,'Read the street edition','A fresh sheet names the first boat home with the morning tide. The ink smells faintly of linseed.');
  inspect('alder-nameplates',55.14,7.91,'Read the apartment directory','Small enamel numbers mark six landings. A pencilled arrow sends all plant deliveries to the courtyard.');
  inspect('bus-shelter',72.36,15.32,'Read the avenue bus timetable','The market bus calls here before the station. The last line is a handwritten change for Sundays.');
  for(let x=53;x<81;x+=3.6)prop('quayPost',x,38.74);
}
