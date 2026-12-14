// Dimensions in metres. The axis of the complex points down -Z (palace north).
import * as T from 'three';
export const PI=Math.PI, TAU=PI*2, {sin,cos,hypot,sqrt,min,max,abs}=Math;
export const clamp=(a,b,c)=>min(c,max(b,a)), mix=(a,b,t)=>a+(b-a)*t;
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const unit=a=>{const f=1/(hypot(...a)||1);return [a[0]*f,a[1]*f,a[2]*f]};
export const add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t];
export const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
export function rng(seed){
  return (a=0,b=1)=>{ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296 }
}
export const tone=(c,k)=>min(255,c>>16&255?Math.round((c>>16)*k):0)*65536+min(255,Math.round((c>>8&255)*k))*256+min(255,Math.round((c&255)*k));
export const M={
  plain:0, tile:1, brick:2, stone:3, slab:4, plaster:5, wood:6, bronze:7, gold:8, lamp:9,
  painted:10, greenBeam:11, door:12, lightDoor:13, gate:14, carving:15, rail:16, eaves:17, gilding:18, yulu:19,
  plate:20, overhead:36, ground:40, gravel:41, bark:42, spine:43, moss:44, column:45, fort:46, skyline:47, copper:48, vermeil:49, castPattern:69,
  pebble:73, rock:74, craneTile:75, hexFrieze:76, fretwork:77, cloudTile:78, gardenDoor:79, sidePlate:80, westPlate:88, paintedSky:89, ceramic:92, scales:93,stagePlaque:94,stageCouplet:98,stageMask:100,stageFrieze:101,trihex:102,diamond:103,paper:104,bank:105,relief:113,bracket:114,pendant:115,capital:116,tileEnd:117,tie:118,frame:119,dial:120,ashlar:121, crown:122, postScroll:123, ceramicGold:124, iron:125, limestone:126, leafR:90, leafL:91, raisedStone:70, marble:71, roll:72, decree:60, coupletL:61, coupletR:62, pillar:63, screen:64, ceiling:65, filigree:66, enamel:67, window:68
};
export const C={
  tile:0xeda034, aged:0xd08b2c, edge:0xf1ad42, under:0x472827, ridge:0xe9a33e, plaster:0xad3725,
  paint:0xffffff, post:0xc54226, cinnabar:0xa82b19, umber:0x5c231b, jade:0x28867c, indigo:0x194358,
  gold:0xefbb58, dark:0x251d1b, stone:0xdcd3c1, bright:0xf3ebd7, block:0xc3b7a3, rail:0xf3ecdb, 
  lead:0x67696a, court:0xa59c8d, bronze:0x59604a, brass:0xac6e2d, pine:0x3f5840, snow:0xe7edf5
};
// Static geometry is packed in spatially coherent chunks, a single draw per detail band.
const half=T.DataUtils.toHalfFloat;
const partition=2368*3;
// Share the vertex buffers of distant and full meshes, changing only the
// triangle index. Reductions are defined on each procedural surface while
// its topology is known. The outside ends and UV seams remain intact.
function alternate(g,offset,radius){
  if(!offset)return;
  const src=g.index.array,reduced=new src.constructor(src.length);
  let length=0;
  for(let i=0;i<src.length;i+=3){
    const a=src[i]+offset[src[i]],b=src[i+1]+offset[src[i+1]],c=src[i+2]+offset[src[i+2]];
    if(a===b||b===c||a===c)continue;
    reduced[length++]=a;reduced[length++]=b;reduced[length++]=c
  }
  if(!length||length>src.length*.875)return;
  const shell=new T.BufferGeometry();
  for(const name of Object.keys(g.attributes))shell.setAttribute(name,g.attributes[name]);
  shell.setIndex(new T.BufferAttribute(reduced.slice(0,length),1));
  shell.boundingSphere=g.boundingSphere;
  return {close:g,far:shell,range:radius}
}
const snap=(i,n,m)=>n===m?i:Math.round(Math.round(i*m/n)*n/m);

// Store small batches in local fixed-point frames. Independent power-of-two
// steps preserve planar seams. Large terrain and city walls keep Float32.
function packLocal(xyz,count,frame){
  let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity;
  for(let i=0;i<3*count;i+=3){
    const u=xyz[i],v=xyz[i+1],w=xyz[i+2];
    if(u<x)x=u;if(u>X)X=u;
    if(v<y)y=v;if(v>Y)Y=v;
    if(w<z)z=w;if(w>Z)Z=w;
  }
  if(max(X-x,Y-y,Z-z)>127.98)return xyz.slice(0,3*count);
  const factor=d=>2**clamp(Math.floor(Math.log2(65531/max(.0001,d))),9,17);
  const a=factor(X-x),b=factor(Y-y),c=factor(Z-z);
  x=Math.floor(x*a);y=Math.floor(y*b);z=Math.floor(z*c);
  frame.makeScale(1/a,1/b,1/c);frame.setPosition(x/a,y/b,z/c);
  const local=new Uint16Array(count*3);
  for(let i=0;i<3*count;i+=3){
    local[i]=Math.round(xyz[i]*a)-x;local[i+1]=Math.round(xyz[i+1]*b)-y;local[i+2]=Math.round(xyz[i+2]*c)-z
  }
  return local
}
class Pack {
  constructor(radius){
    this.radius=radius; this.count=0; this.index=0; this.grow(4096);
  }
  grow(n) {
    this.cap=n;
    if(this.offset){
      const o=new Int16Array(n);o.set(this.offset);this.offset=o
    }
    for(const [key,ctor,count] of [['xyz',Float32Array,3],['uv',Uint16Array,2],['surf',Int8Array,4],['col',Uint8Array,4],['ix',Uint32Array,6]]){
      const a=new ctor(n*count);
      if(this[key])a.set(this[key]);
      this[key]=a;
    }
  }
  v(p,n,color,type,u,v,ao=1){
    const i=this.count++;
    if(i===this.cap)this.grow(this.cap*2);
    const {xyz,uv,surf,col}=this;
    xyz[3*i]=X+p[0]*A+p[2]*B;xyz[3*i+1]=Y+p[1];xyz[3*i+2]=Z-p[0]*B+p[2]*A;
    surf[4*i]=Math.round(127*(n[0]*A+n[2]*B));surf[4*i+1]=Math.round(127*n[1]);surf[4*i+2]=Math.round(127*(-n[0]*B+n[2]*A));surf[4*i+3]=type;
    col[4*i]=color>>16;col[4*i+1]=color>>8&255;col[4*i+2]=color&255;col[4*i+3]=Math.round(255*clamp(ao,0,1));
    uv[2*i]=half(u);uv[2*i+1]=half(v);return i
  }
  tri(a,b,c){const i=this.index;this.index+=3;this.ix[i]=a;this.ix[i+1]=b;this.ix[i+2]=c}
  quad(a,b,c,d){this.tri(a,b,d);this.tri(b,c,d)}
  simplify(w,h,U,V,extra=0,isolated=false){
    if(this.radius<114||w===U&&h===V)return;
    const end=this.index,first=end-6*w*h-extra;
    // Do not redirect indices across the boundary of spatial batches.
    if(!isolated&&Math.floor(first/partition)!==Math.floor((end-1)/partition))return;
    if(!this.offset)this.offset=new Int16Array(this.cap);
    let at=this.count-(w+1)*(h+1);
    for(let j=0;j<=h;j++){
      const delta=(snap(j,h,V)-j)*(w+1);
      for(let i=0;i<=w;i++)this.offset[at++]=delta+snap(i,w,U)-i
    }
  }
  geometry(frame){
    const n=this.count;
    if(!n)return;
    const g=new T.BufferGeometry();
    const xyz=frame?packLocal(this.xyz,n,frame):this.xyz.slice(0,n*3);
    g.setAttribute('position',new T.BufferAttribute(xyz,3));
    g.setAttribute('uv',new T.Float16BufferAttribute(this.uv.subarray(0,n*2),2));
    g.setAttribute('surf',new T.BufferAttribute(this.surf.slice(0,n*4),4));
    g.setAttribute('col',new T.BufferAttribute(this.col.slice(0,n*4),4,true));
    g.setIndex(new T.BufferAttribute(n<65535?new Uint16Array(this.ix.subarray(0,this.index)):this.ix.slice(0,this.index),1));
    g.computeBoundingSphere();
    return g
  }
  // Separate long wings into nearby runs of primitives. Keep a single
  // tightly connected structure intact. This lets almost all index buffers
  // use two bytes while preserving continuous seams across strip boundaries.
  push(){
    if(this.count<18752){this.emit();return}
    const groups=[];
    const stride=partition;
    for(let i=0;i<this.index;i+=stride){
      const end=min(i+stride,this.index);
      let lo=this.count,hi=0;
      for(let j=i;j<end;j++){
        const v=this.ix[j];
        if(v<lo)lo=v;
        if(v>hi)hi=v
      }
      if(hi-lo>stride*1.65){this.emit();return}
      let x=Infinity,z=Infinity,X=-Infinity,Z=-Infinity;
      for(let j=lo*3;j<=hi*3;j+=3){
        const a=this.xyz[j],b=this.xyz[j+2];
        if(a<x)x=a;if(a>X)X=a;
        if(b<z)z=b;if(b>Z)Z=b
      }
      const g=groups.at(-1);
      const near=g&&max(max(X,g.X)-min(x,g.x),max(Z,g.Z)-min(z,g.z))<127.98;
      if(g&&max(g.hi,hi)-min(g.lo,lo)<65530&&(near||g.hi-g.lo<9852)){
        g.x=min(x,g.x);g.X=max(X,g.X);g.z=min(z,g.z);g.Z=max(Z,g.Z);
        g.lo=min(g.lo,lo);g.hi=max(g.hi,hi);g.end=end
      }else groups.push({lo,hi,x,X,z,Z,i,end})
    }
    if(groups.length<2||groups.reduce((n,g)=>n+g.hi-g.lo+1,0)>1.103*this.count){this.emit();return}
    for(const {lo,hi,i,end} of groups){
      const p=Object.create(Pack.prototype);
      p.radius=this.radius;p.count=hi-lo+1;p.index=end-i;
      for(const [key,n] of [['xyz',3],['uv',2],['surf',4],['col',4]])p[key]=this[key].subarray(lo*n,(hi+1)*n);
      p.offset=this.offset?.subarray(lo,hi+1);
      p.ix=new Uint16Array(p.index);
      for(let j=i;j<end;j++)p.ix[j-i]=this.ix[j]-lo;
      p.emit()
    }
  }
  emit(){
    const frame=new T.Matrix4();
    const g=this.geometry(frame);
    if(!g)return;
    const m=new T.Mesh(g,world.material);
    m.matrixAutoUpdate=false;m.matrix.copy(frame);
    m.userData.range=this.radius;
    m.userData.lod=alternate(g,this.offset,128);
    m.userData.cast=cast;
    world.scene.add(m);
    world.chunks.push(m);
    world.tris+=this.index/3;
  }
}
let X=0,Y=0,Z=0,A=1,B=0, world, bins, radius=Infinity,cast=true;
export let pack;
export function begin(data){world=data;world.tris=0;world.masters=new Map();world.knockers=[];world.chunks=[];world.blocks=[];world.lights=[];world.windows=[];world.roofs=[];world.rails=[];world.floors=[];world.pads=[];world.plan=[];world.procession=[];world.outlets=[];world.solids=[];world.occlusion=[];world.footprints=[]}
// Source meshes are modelled once, in local space. Copies are grouped
// spatially so a close-range sculpture never draws the entire terrace.
export function instance(key,scale,range,draw,cell=36,near=null){
  let master=world.masters.get(key);
  if(!master){
    const stack=[X,Y,Z,A,B,pack];
    X=Y=Z=B=0;A=1;pack=new Pack(range);
    const coarse=draw();
    master={g:pack.geometry(),groups:new Map(),range,cast};
    if(!near)master.near=alternate(master.g,pack.offset,64);
    if(near){
      pack=new Pack(range);
      const fine=near.draw();
      master.near={far:master.g,close:pack.geometry(),range:near.distance};
      near.register?.(master.near,coarse,fine);
      master.relief=near.relief
    }
    world.masters.set(key,master);
    [X,Y,Z,A,B,pack]=stack;
  }
  const bucket=Math.round(X/cell)+1024*Math.round(Z/cell);
  if(!master.groups.has(bucket))master.groups.set(bucket,[]);
  const copy=new T.Matrix4().set(
    A*scale,0,B*scale,X, 0,scale,0,Y, -B*scale,0,A*scale,Z, 0,0,0,1);
  master.groups.get(bucket).push(copy);
  return copy
}
export function hingeInstance(radius,draw){
  const rest=instance('suspended-ring',radius,36,draw,32);
  rest.movable={radius,rest};
  world.knockers.push(rest.movable)
}
export function flushInstances(){
  for(const {g,groups,range,cast,near,relief} of world.masters.values()){
    for(const matrices of groups.values()){
      const mesh=new T.InstancedMesh(g,world.material,matrices.length);
      matrices.forEach((v,i)=>{
        mesh.setMatrixAt(i,v);
        if(v.movable){
          v.movable.mesh=mesh;v.movable.index=i;mesh.userData.swing=true;
          delete v.movable
        }
      });
      mesh.computeBoundingSphere();
      mesh.matrixAutoUpdate=false;
      mesh.userData.range=range;mesh.userData.cast=cast;
      if(near)mesh.userData.lod=near;
      if(relief)mesh.userData.relief=true;
      world.scene.add(mesh);world.chunks.push(mesh);
      world.tris+=matrices.length*g.index.count/3
    }
  }
  world.masters.clear()
}
export function batch(fn,doCast=true,range=Infinity){
  const old=[bins,pack,cast,radius];
  bins=new Map();cast=doCast;radius=range;
  pack=new Pack(radius);bins.set(radius,pack);
  fn(); for(const b of bins.values()) b.push();
  [bins,pack,cast,radius]=old;
}
// Give these batches a different atlas in the same shader sampler slot.
export function carved(fn){
  const first=world.chunks.length;
  batch(fn);
  for(let i=first;i<world.chunks.length;i++)world.chunks[i].userData.relief=true
}
export function detail(r,fn){
  const old=pack;
  const k=min(pack.radius,r);
  if(!bins.has(k))bins.set(k,new Pack(k));
  pack=bins.get(k);fn();pack=old
}
export function place(x,y,z,angle,fn){
  const a=X,b=Y,c=Z,d=A,e=B;
  X+=x*d+z*e;Z+=z*d-x*e;Y+=y;
  const f=cos(angle),g=sin(angle); A=d*f-e*g;B=e*f+d*g;
  fn();X=a;Y=b;Z=c;A=d;B=e;
}
export function point(x,y,z){return [X+x*A+z*B,Y+y,Z-x*B+z*A]}
function rectangle(x,y,z,w,h,d){
  return {x:X+x*A+z*B,y:Y+y,z:Z-x*B+z*A,a:A,b:B,w:w*.5,d:d*.5,h}
}
export function registerBeast(id,x,y,z){world.procession.push({id,p:point(x,y,z)})}
export function outlet(x,y,z,drop,open){
  world.outlets.push([...point(x,y,z),drop,B,A,open])
}
export function bayLight(x,y,z,span,h,porch,gain){
  const [u,v,w]=point(x,y,z);
  world.windows.push({x:u,y:v,z:w,a:A,b:B,span,h,porch,gain})
}
export function glow(x,y,z){world.lights.push(point(x,y,z))}
export function overhead(x,y,z,w,h,d){world.roofs.push(rectangle(x,y,z,w,h,d))}
export function obstacle(x,y,z,w,d){world.rails.push(rectangle(x,y,z,w,1.3,d))}
export function block(x,y,z,w,h,d){world.blocks.push(rectangle(x,y,z,w,h,d))}
export function pad(x,y,z,w,d,slope=0){world.floors.push(rectangle(x,y,z,w,slope,d))}
export function plan(x,z,w,d,type=0){const t=rectangle(x,0,z,w,0,d);t.type=type;world.plan.push(t)}
export function shadowFoot(x,z,w,d,s=1,round=false){
  const t=rectangle(x,0,z,w,s,d);t.round=round;world.footprints.push(t)
}
export function ao(x,z,w,d,s=1){const t=rectangle(x,0,z,w,s,d);world.occlusion.push(t)}
export function polygonPad(outline,h){world.pads.push({outline,h})}
export function quad(a,b,c,d,col,kind=0,u=1,v=1,shade=1,shade2=shade,offset=0,v0=0){
  const normal=unit(cross(sub(b,a),sub(d,a)));
  const i=pack.v(a,normal,col,kind,offset,v0,shade);
  pack.v(b,normal,col,kind,u+offset,v0,shade);
  pack.v(c,normal,col,kind,u+offset,v+v0,shade2);
  pack.v(d,normal,col,kind,offset,v+v0,shade2);
  pack.quad(i,i+1,i+2,i+3)
}
export function triangle(a,b,c,col,kind=0,shade=1){
  const n=unit(cross(sub(b,a),sub(c,a)));
  const j=pack.v(a,n,col,kind,0,0,shade);pack.v(b,n,col,kind,1,0,shade);pack.v(c,n,col,kind,.5,1,shade);
  pack.tri(j,j+1,j+2)
}
export function front(x,y,z,w,h,c,k=0,u=1,v=1,amb=1,top=amb){
  quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],c,k,u,v,amb,top)
}
export function flat(x,y,z,w,d,c,k=0,u=w,v=d,amb=1){
  quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,k,u,v,amb)
}
export function box(x,y,z,w,h,d,c,k=0,amb=1,bottom=true){
  if(radius===Infinity&&pack.radius===Infinity&&h>1.14&&max(w,d)>3.13&&
    min(w,d)>.176&&min(abs(A),abs(B))<.000001&&[M.plaster,M.wood,M.fort,M.stone,M.ashlar,M.brick].includes(k)){
    const [u,v,t]=point(x,y,z);
    world.solids.push([u,v,t,(abs(A)>.99?w:d)/2,h,(abs(A)>.99?d:w)/2])
  }
  const x1=x-w/2,x2=x+w/2,z1=z-d/2,z2=z+d/2,y2=y+h;
  const a=[x1,y,z2],b=[x2,y,z2],f=[x2,y,z1],g=[x1,y,z1];
  const a1=[x1,y2,z2],b1=[x2,y2,z2],f1=[x2,y2,z1],g1=[x1,y2,z1];
  quad(a,b,b1,a1,c,k,w,h,amb);quad(b,f,f1,b1,c,k,d,h,amb);
  quad(f,g,g1,f1,c,k,w,h,amb);quad(g,a,a1,g1,c,k,d,h,amb);
  quad(a1,b1,f1,g1,c,k,w,d,amb);
  if(bottom)quad(g,f,b,a,c,k,w,d,amb*.76)
}
// Smooth vertical revolved profiles. Each row is [height, radius, optional shade].
export function lathe(x,y,z,rows,c,k=0,num=12,cap=true,scaleZ=1,coarse=rows.length-1){
  const step=TAU/num;
  for(let j=0;j<rows.length;j++){
    const [v,r,shade=1]=rows[j],lo=rows[max(0,j-1)],hi=rows[min(rows.length-1,j+1)];
    const slope=(lo[1]-hi[1])/max(.001,hi[0]-lo[0]),h=1/sqrt(1+slope*slope);
    for(let i=0;i<=num;i++){
      const s=sin(i*step),t=cos(i*step);
      const n=pack.v([x+r*s,y+v,z+r*t*scaleZ],(scaleZ===1?[s*h,h*slope,t*h]:unit([s,slope,t/scaleZ])),c,k,i/num,v,shade);
      if(j&&i)pack.quad(n-num-2,n-num-1,n,n-1)
    }
  }
  if(cap) {
    const a=pack.count-num-1;
    for(let i=1;i<num-1;i++)pack.tri(a,a+i,a+i+1)
  }
  const facets=num<6?min(4,num):min(10,Math.ceil(num*.516));
  pack.simplify(num,rows.length-1,facets,coarse,cap?(num-2)*3:0)
}
export function cyl(x,y,z,r,h,c,k=0,n=12,r2=r,s=1,e=s){lathe(x,y,z,[[0,r,s],[h,r2,e]],c,k,n)}
export function ball(x,y,z,rx,ry,rz,c,k=0,n=8){
  const rows=[];const l=max(4,Math.round(n*.6));
  for(let j=0;j<=l;j++){const v=PI*(j/l-.5);rows.push([sin(v)*ry,rx*max(.001,cos(v)),.82+.18*j/l])}
  lathe(x,y,z,rows,c,k,n,false,rz/rx,max(3,Math.round(l*.49)))
}
export function rod(a,b,r,c,k=0,n=6,r2=r){
  const axis=unit(sub(b,a)),side=unit(cross(axis,abs(axis[1])<.9?[0,1,0]:[1,0,0])),side2=cross(axis,side);
  for(let j=0;j<=n;j++){
    const t=j*TAU/n;
    const normal=side.map((s,i)=>s*cos(t)+side2[i]*sin(t));
    const i=pack.v(add(a,normal,r),normal,c,k,j/n,0);
    pack.v(add(b,normal,r2),normal,c,k,j/n,1);
    if(j)pack.quad(i-2,i,i+1,i-1)
  }
  const facets=min(n,max(3,Math.ceil(8*Math.sqrt(max(r,r2)))));
  pack.simplify(1,n,1,facets)
}
// A ribbon with a rectangular section along a sloped path, also used for railings.
export function beam(a,b,w,h,c,k=0,shade=1,repeats=1){
  const perp=unit([b[2]-a[2],0,a[0]-b[0]]);
  const p=add(a,perp,w/2),q=add(b,perp,w/2),r=add(b,perp,-w/2),s=add(a,perp,-w/2);
  const u=[0,h,0],P=add(p,u),Q=add(q,u),R=add(r,u),S=add(s,u);
  quad(s,r,R,S,c,k,repeats,1,shade);quad(q,p,P,Q,c,k,repeats,1,shade);
  quad(S,R,Q,P,c,k,repeats,w,shade);quad(p,q,r,s,c,k,repeats,w,shade*.75);
  quad(p,s,S,P,c,k,1,1,shade);quad(r,q,Q,R,c,k,1,1,shade)
}

// A tapered, continuously shaded tube. Parallel-transport the section frame
// along the path so tight curls do not change orientation halfway through.
export function sweep(points,r,c,k=M.plain,n=6,smooth=1,closed=false){
  const at=i=>closed?points[(i+points.length)%points.length]:points[clamp(i,0,points.length-1)];
  const sections=[];
  const total=closed?points.length:points.length-1;
  for(let i=0;i<total;i++){
    const a=at(i-1),b=at(i),d=at(i+1),e=at(i+2);
    for(let j=0;j<smooth;j++){
      const t=j/smooth;
      const p=[0,0,0,0];
      for(let v=0;v<=3;v++){
        const A=a[v]??r,B=b[v]??r,D=d[v]??r,E=e[v]??r;
        p[v]=B+.5*t*((D-A)+t*((2*A-5*B+4*D-E)+t*(-A+3*B-3*D+E)));
      }
      sections.push(p)
    }
  }
  sections.push(at(total));
  let prev=null;
  for(let i=0;i<sections.length;i++){
    const p=sections[i],size=max(.0004,p[3]??r);
    const a=sections[i===0?(closed?sections.length-2:0):i-1];
    const b=sections[i===sections.length-1?(closed?1:i):i+1];
    const direction=unit(sub(b,a));
    const radiusSlope=((a[3]??r)-(b[3]??r))/max(.001,hypot(...sub(b,a)));
    const ref=prev||(abs(direction[1])<.84?[0,1,0]:[1,0,0]);
    const v=unit(cross(direction,ref)),u=unit(cross(v,direction));
    prev=u;
    for(let j=0;j<=n;j++){
      const t=j*TAU/n;
      const normal=u.map((x,idx)=>x*cos(t)+v[idx]*sin(t));
      const q=pack.v(add(p,normal,size),unit(add(normal,direction,radiusSlope)),c,k,j/n,i/(sections.length-1),.946);
      if(i&&j)pack.quad(q-n-2,q-n-1,q,q-1)
    }
  }
  const low=min(n,max(3,Math.ceil(n*.42)));
  const count=closed?max(5,Math.round(total*.58)):total;
  pack.simplify(n,sections.length-1,low,min(count,sections.length-1))
}
export function ring(center,u,v,r,c,k,n=14,edges=6){
  const pts=[];
  for(let j=0;j<n;j++){
    const a=TAU*j/n;
    pts.push(add(add(center,u,cos(a)),v,sin(a)))
  }
  sweep(pts,r,c,k,edges,1,true)
}
