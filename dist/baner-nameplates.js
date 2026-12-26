// Work in canvas pixels. At most five names share a viewport. Reserve the
// characters themselves before laying out the labels, including the local arrow.
export function placeNames(peers,[x,y],width,height){
  const actors=[...peers,{x,y,marker:true}],boxes=[];
  for(const peer of peers){
    const {span}=peer;
    const preferred=Math.round(peer.y)-49;
    const place=(dx,top)=>{
      if(top<1||top+13>height)return false;
      const left=Math.max(span+1,Math.min(width-span-1,Math.round(peer.x)+dx));
      if(boxes.some(b=>Math.abs(b.left-left)<b.span+span+2&&Math.abs(b.top-top)<14))return false;
      if(actors.some(p=>Math.abs(p.x-left)<span+10&&top<=p.y+1&&top+12>p.y-(p.marker?40:36)))return false;
      boxes.push({...peer,left,top});return true;
    };
    // Try the space above the head first. Crowded rows and the top edge
    // can send a label to either side of the player or below their feet.
    const side=peer.x<x?-1:1;
    const offset=side*(span+13);
    let placed=false;
    for(let row=0;row<=peers.length;row++){
      const top=preferred-row*14;
      if(place(0,top)||place(offset,top)||place(-offset,top)){placed=true;break;}
    }
    if(!placed)for(let row=0;row<=peers.length;row++){
      if(place(0,Math.round(peer.y)+3+row*14))break;
    }
  }
  return boxes;
}

export function drawNames(g,names,self,width,height){
  if(!names.length)return;
  g.save();g.font='bold 7px sans-serif';g.textAlign='center';g.textBaseline='alphabetic';
  const peers=names.filter(p=>p.x>=0&&p.x<width&&p.y>=0&&p.y<height+32)
    .map(p=>({...p,span:Math.ceil(g.measureText(p.text).width*.5)+4}));
  const boxes=placeNames(peers,self,width,height);
  g.strokeStyle='#ffdc9099';g.lineWidth=1;
  for(const {x,y,left,top} of boxes){
    if(Math.abs(left-x)<2&&Math.abs(top-y+49)<2)continue;
    const below=top>y;
    g.beginPath();g.moveTo(left,top+(below?1:11));g.lineTo(Math.round(x),Math.round(y)-(below?0:34));g.stroke();
  }
  for(const {left,top,span,text} of boxes){
    g.fillStyle='#2c2035ee';g.fillRect(left-span,top,span*2,12);
    g.fillStyle='#ffdc90';g.fillText(text,left,top+9);
  }
  g.restore();
}
