const masks=new WeakMap();

// Share the sprite's alpha mask between pointer picking and actor occlusion.
export function paintedAt(image,x,y){
  x=Math.round(x);y=Math.round(y);
  if(x<0||y<0||x>=image.width||y>=image.height)return false;
  let mask=masks.get(image);
  if(!mask){
    mask=image.getContext('2d').getImageData(0,0,image.width,image.height).data;
    masks.set(image,mask);
  }
  return mask[(y*image.width+x)*4+3]>175;
}
export const sceneryOpacity=(image,x,y)=>paintedAt(image,x,y) ? .44 : 1;
