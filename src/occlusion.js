// A continuous visibility test. Each opaque wall defines a pyramid with
// its tip at the eye. A mesh can be dropped only when its entire world
// box lies beyond the wall, inside all four side planes. No depth
// readback, pixel sampling, history from earlier frames or mask textures.
import {dryLevel,extent,openings} from './waterways.js';
import {Box3,Vector3} from 'three';
const {min,max,abs}=Math;
export function blockers(solids){
  const faces=[],pool=[];
  const margin=.018;
  // Splitting the frontal planes from their source boxes also prevents a
  // roof, a gate opening or the underside of an open shell acting as a wall.
  for(const [x,y,z,w,h,d] of solids){
    const bounds=new Box3(new Vector3(x-w,y,z-d),new Vector3(x+w,y+h,z+d));
    if(w>1.41)faces.push({bounds,across:false,u:x,r:w,p:z,s:d,b:y,t:y+h});
    if(d>1.41)faces.push({bounds,across:true,u:z,r:d,p:x,s:w,b:y,t:y+h});
  }
  // From below the water plane an object can only reach the reflected
  // eye through a real hole in the horizontal ground mesh. The interval
  // bounds deliberately include every bend and the unfinished pool.
  let n=0,under=false,x,z,height;
  function behindGround(a,b){
    if(a.y<dryLevel+margin)return false;
    const hi=height/(a.y-dryLevel+height),lo=height/(b.y-dryLevel+height);
    const l=x+(a.x-x)*(a.x<x?hi:lo)-margin;
    const r=x+(b.x-x)*(b.x>x?hi:lo)+margin;
    const north=z+(a.z-z)*(a.z<z?hi:lo)-margin;
    const south=z+(b.z-z)*(b.z>z?hi:lo)+margin;
    if(l<extent[0]||r>extent[2]||north<extent[1]||south>extent[3])return false;
    for(const box of openings)if(r>=box[0]&&l<=box[2]&&south>=box[1]&&north<=box[3])return false;
    return true
  }
  function update(camera,frustum,floor){
    n=0;
    const c=camera.position;
    if(abs(c.y)>103)return false;
    const m=camera.projectionMatrix.elements;
    const near=camera.near*Math.sqrt(1+1/(m[0]*m[0])+1/(m[5]*m[5]))+.21;
    x=c.x;z=c.z;height=dryLevel-c.y;
    under=floor<dryLevel-margin&&height>near&&floor!==-Infinity;
    for(const f of faces){
      const o=f.across?c.x:c.z,X=f.across?c.z:c.x;
      const sign=f.p>o?1:-1,depth=abs(f.p-o)-f.s;
      const low=max(f.b,floor);
      if(depth<near||f.t<low+.23||depth>374||f.r<depth*.034||f.t-low<depth*.025)continue;
      if(!frustum.intersectsBox(f.bounds))continue;
      // Clip mirrored occluders against the same plane as the fragment
      // shader. Inset the walls to allow for quantized geometry and MSAA.
      const q=pool[n]||(pool[n]={});
      n++;
      q.across=f.across;q.sign=sign;
      q.eye=o;q.depth=depth+.076;
      q.l=(f.u-f.r-X+margin)/depth;q.r=(f.u+f.r-X-margin)/depth;
      q.b=(low-c.y+margin)/depth;q.t=(f.t-c.y-margin)/depth;
      q.x=X;q.y=c.y;
    }
    return under||n>0
  }
  function hidden(bounds){
    const a=bounds.min,b=bounds.max;
    if(under&&behindGround(a,b))return true;
    for(let i=0;i<n;i++){
      const q=pool[i];
      const p1=q.across?a.x:a.z,p2=q.across?b.x:b.z;
      const start=q.sign===1?p1-q.eye:q.eye-p2;
      if(start<=q.depth)continue;
      const end=q.sign===1?p2-q.eye:q.eye-p1;
      if(a.y-q.y<q.b*(q.b>0?end:start)||b.y-q.y>q.t*(q.t>0?start:end))continue;
      if((q.across?a.z:a.x)-q.x<q.l*(q.l>0?end:start))continue;
      if((q.across?b.z:b.x)-q.x>q.r*(q.r>0?start:end))continue;
      return true
    }
    return false
  }
  return {update,hidden,enabled:true}
}
