// Work from an immutable frame so zoom, filters and the date stamp never stack.
export function photoBooth(parent,world,place,clock,sound){
  const still=document.createElement('canvas');
  still.width=world.width;still.height=world.height;
  still.getContext('2d').drawImage(world,0,0);
  parent.innerHTML='<canvas id="print" aria-label="Photo preview"></canvas>'+
    '<div class="photo-tools"><label>Lens <select aria-label="Lens"><option>Original</option><option>Warm</option><option>Ocean</option><option>Mono</option></select></label>'+
    '<label>Zoom <input type="range" aria-label="Photo zoom" min="1" max="2" step=".1" value="1"></label>'+
    '<label><input type="checkbox" checked> Stamp</label><button class="arcade primary">Save PNG</button></div>';
  const canvas=parent.querySelector('canvas'),c=canvas.getContext('2d');
  const lens=parent.querySelector('select'),[zoom,stamp]=parent.querySelectorAll('input');
  const scale=Math.max(1,Math.ceil(1500/Math.max(still.width,still.height)));
  canvas.width=still.width*scale;
  canvas.height=Math.round(canvas.width*world.clientHeight/world.clientWidth);
  const w=canvas.width,h=canvas.height;
  function paint(){
    const factor=Number(zoom.value),dw=w*factor,dh=h*factor;
    c.imageSmoothingEnabled=false;
    c.filter=['none','sepia(.26) saturate(1.42) contrast(1.07)','hue-rotate(24deg) saturate(1.15) contrast(1.12)','grayscale(1) contrast(1.2)'][lens.selectedIndex];
    c.drawImage(still,(w-dw)/2,(h-dh)/2,dw,dh);
    c.filter='none';
    if(!stamp.checked)return;
    const size=Math.round(Math.min(w,h)*.042);
    c.font=size+'px Pixel, monospace';
    c.textAlign='right';c.fillStyle='#211d39';
    const text=place+'  ·  '+clock;
    c.fillText(text,w-size,h-size+3,w-2*size);c.fillStyle='#fff2ba';
    c.fillText(text,w-size,h-size,w-2*size);
  }
  for(const input of [lens,zoom,stamp])input.oninput=paint;
  parent.querySelector('button').onclick=()=>{
    sound.play('shutter');
    const link=document.createElement('a');
    link.download='Little Borough - '+place+'.png';
    link.href=canvas.toDataURL('image/png');link.click();
  };
  paint();
}
