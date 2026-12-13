import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createSoundscape} from '../dist/audio.js';
import {createBanerSound} from '../dist/baner-sound.js';
import {createTraffic} from '../dist/baner-flow.js';
import {streetTemplate} from '../dist/baner-life.js';
import {indexWorld} from '../dist/baner-world.js';
import {turnStreet} from '../dist/baner-camera.js';

function listen(t){
  const previous=globalThis.window,loops=[];
  t.after(()=>{if(previous)globalThis.window=previous;else delete globalThis.window;});
  const param=value=>({value,setTargetAtTime(target,time,fade){
    assert.ok(Number.isFinite(target)&&time>=0&&fade>0);
    this.value=target;
  }});
  const node=props=>({...props,connect(out){this.out=out;},disconnect(){this.out=null;}});
  const ctx={
    currentTime:0,state:'running',destination:{},
    async resume(){this.state='running';},async suspend(){this.state='suspended';},
    createGain(){return node({gain:param(1)});},
    createStereoPanner(){return node({pan:param(0)});},
    createBuffer(channels,len,rate){
      assert.ok(len/rate<=5);
      return {copyToChannel(samples,side){
        assert.ok(side<channels&&samples.length===len);
        assert.ok(samples.every(x=>Math.abs(x)<=1)&&samples.some(x=>Math.abs(x)>.05));
      }};
    },
    createBufferSource(){
      return node({playbackRate:param(1),start(){assert.ok(this.loop&&this.buffer);loops.push(this);},stop(){this.stopped=true;}});
    }
  };
  globalThis.window={AudioContext:class {constructor(){return ctx;}}};
  const audio=createSoundscape(createBanerSound);
  const update=(s,grid)=>{
    if(s)ctx.currentTime=s.t;
    audio.street(s,grid);
    return loops.filter(l=>!l.stopped&&l.out.gain.value>0)
      .map(l=>({rate:l.playbackRate.value,pan:l.out.out.pan?.value,gain:l.out.gain.value}));
  };
  return {audio,loops,update};
}

const road={id:1,kind:'primary',width:9,poly:[[-50,0],[50,0]]};
const grid=indexWorld({roads:[road],buildings:[],areas:[]});

test('a real pass pans, loses pitch and falls away, following the listener and camera',t=>{
  const {audio,update}=listen(t);
  audio.enable(true);
  let x=-8;
  const traffic={stops:[],draw(r,near,hear){
    if(near(x,3))hear(x,3,1,0,'car',1,{speed:10,opacity:1});
  }};
  const s={t:0,player:{x:0,y:0},traffic,overview:true};
  const [approach]=update(s,grid);
  x=8;s.t=1.6;
  const [leaving]=update(s,grid);
  assert.ok(approach.pan<0&&leaving.pan>0&&approach.rate>leaving.rate);
  s.t+=.1;s.player.x=1;x++;
  const [alongside]=update(s,grid);
  assert.ok(alongside.rate>leaving.rate&&alongside.rate<approach.rate);
  s.overview=false;s.t+=.1;
  const [forward]=update(s,grid);
  turnStreet(4);
  try{
    s.t+=.1;
    const [back]=update(s,grid);
    assert.ok(Math.abs(forward.pan+back.pan)<.0001&&Math.abs(back.pan)>.1);
  }finally{turnStreet(4);}
  x=27;s.t+=2;
  assert.ok(update(s,grid)[0].gain<leaving.gain*.25);
  x=50;s.t+=2;
  assert.deepEqual(update(s,grid),[]);
});

test('Rajyog bus air releases on braking and moving doors, then settles during boarding',t=>{
  const {audio,update}=listen(t);
  audio.enable(true);
  const map=JSON.parse(readFileSync('dist/baner.json'));
  const traffic=createTraffic(map.roads,streetTemplate,map.places),stop=traffic.stops.find(p=>p.id===6128879918);
  const grid=indexWorld(map);
  const s={player:stop,traffic:{stops:traffic.stops,draw(r,near,hear){
    traffic.draw(r,near,(x,y,dx,dy,kind,id,m)=>{
      if(kind==='bus'&&m.stopId===stop.id)hear(x,y,dx,dy,kind,id,m);
    });
  }}};
  const heard=new Set();
  for(let i=0;i<=260;i++){
    s.t=i/20;traffic.begin(s.t,[]);
    const active=update(s,grid);
    if(stop.dwell>.08&&stop.dwell<.23&&active.length===2)heard.add('braking');
    if(stop.doors>.2&&stop.doors<.8&&active.length===2)heard.add(stop.dwell<1?'opening':'closing');
    if(stop.dwell>1.2&&stop.dwell<3.9){assert.equal(active.length,1);heard.add('idle');}
  }
  assert.deepEqual([...heard],['braking','opening','idle','closing']);
});

test('rain respects mute, indoor pauses and cab occupancy with a bounded voice pool',t=>{
  const {audio,loops,update}=listen(t);
  const s={t:0,rain:true,player:{x:0,y:0},traffic:{stops:[],draw(r,near,hear){
    for(let i=0;i<25;i++)hear(i,1,1,0,'auto',i+1+Math.floor(s.t)*25,{speed:6,opacity:1});
  }},reduced:true};
  update(s,grid);assert.equal(loops.length,0);
  audio.enable(true);
  const [outdoors]=update(s,grid);assert.ok(outdoors.gain>0&&outdoors.gain<.04);
  s.t+=.2;s.taxi={phase:'drive'};
  assert.ok(update(s,grid)[0].gain<outdoors.gain*.4);
  s.t+=.2;s.taxi.phase='dropoff';
  assert.equal(update(s,grid)[0].gain,outdoors.gain);
  assert.deepEqual(update(null),[]);
  s.reduced=false;
  const street=update(s,grid);
  assert.equal(street.length,4);
  s.t+=.1;s.taxi.phase='drive';
  const cabin=update(s,grid);
  assert.ok(cabin.every((v,i)=>v.gain<street[i].gain*.4));
  s.taxi=null;
  for(let i=0;i<1000;i++){
    s.t+=.1;
    const voices=update(s,grid);
    assert.ok(voices.length>=2&&voices.length<=4&&voices.reduce((v,a)=>v+a.gain,0)<.1);
  }
  assert.ok(loops.length<=5);
  audio.enable(false);
  assert.deepEqual(update(s,grid),[]);
  audio.enable(true);s.t+=1;s.rain=false;s.reduced=true;
  assert.deepEqual(update(s,grid),[]);
});
