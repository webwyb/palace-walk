import {trails} from '../assets/trails.js';
const {width,rows,ox,oz}=trails;
const size=width*rows;
const at=(x,z)=>(z+oz)*width+x+ox;
const point=k=>({x:k%width-ox,z:Math.floor(k/width)-oz});
const dx=[-1,1,0,0,-1,1,-1,1],dz=[0,0,-1,1,-1,-1,1,1];
const offset=dx.map((x,i)=>x+dz[i]*width);
// N/E/S/W are reciprocal links. Diagonal motion is allowed only if both
// ways around the same cell are clear, and is verified against the actual
// railings and height changes before inserting it in the final polyline.
const viaX=[0,1,0,1],viaZ=[2,2,3,3];
const {hypot,min,max,floor,abs,round}=Math;
export const length=(a,b)=>hypot(a.x-b.x,a.z-b.z);
let graph;
function initialize(){
  const link=new Uint8Array(size);
  const runs=atob(trails.runs);
  for(let i=0,k=0;i<runs.length;){
    const c=runs.charCodeAt(i++),n=(c&15)||(16+runs.charCodeAt(i++)+256*runs.charCodeAt(i++));
    link.fill(c>>4,k,k+n);k+=n
  }
  // Prefer the middle of a passage to an equally short way close to a wall.
  const room=new Uint8Array(size);
  for(let i=width;i<size;i++)if(link[i]){
    room[i]=link[i]===15?min(7,1+min(room[i-1],room[i-width])):1
  }
  for(let i=size-width-1;i>=0;i--)if(room[i]>1)room[i]=min(room[i],1+min(room[i+1],room[i+width]));
  return {link,room,best:new Uint32Array(size),prev:new Uint8Array(size),cells:[],rank:[],count:0}
}
function push(k,value){
  let j=graph.count++;
  const {cells,rank}=graph;
  while(j){
    const p=(j-1)>>1;
    if(rank[p]<=value)break;
    cells[j]=cells[p];rank[j]=rank[p];j=p
  }
  cells[j]=k;rank[j]=value
}
function pop(){
  const {cells,rank}=graph,n=--graph.count,result=cells[0],value=rank[n],last=cells[n];
  let j=0;
  while(j*2+1<n){
    let c=j*2+1;
    if(c+1<n&&rank[c+1]<rank[c])c++;
    if(rank[c]>=value)break;
    cells[j]=cells[c];rank[j]=rank[c];j=c
  }
  cells[j]=last;rank[j]=value;return result
}
// Sample much more finely than a walking frame. The optional lateral probes
// keep the camera off a door jamb, even in a very oblique approach.
export function traversable(land,a,b,space=0){
  const n=length(a,b),steps=Math.max(1,Math.ceil(n/.083));
  const sx=(b.x-a.x)/steps,sz=(b.z-a.z)/steps;
  const scale=n>0?space*steps/n:0;
  const u=-sz*scale,v=sx*scale;
  let y;
  for(let i=0;i<=steps;i++){
    const x=a.x+i*sx,z=a.z+i*sz;
    // A diagonal can graze a railing for less than a single sample.
    // Inflate its footprint by the sampling radius between endpoints.
    y=land.access(x,z,y,min(.052,min(i,steps-i)*.023));
    if(y==null)return false;
    if(space&&i*.083>space&&(steps-i)*.083>space&&(land.access(x+u,z+v,y)==null||land.access(x-u,z-v,y)==null))return false
  }
  return true
}
function join(land,p){
  const tx=round(p.x),tz=round(p.z),options=[];
  for(let r=1;r<=12;r+=3){
    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
      if(r>1&&abs(i)<=r-3&&abs(j)<=r-3)continue;
      const k=at(tx+i,tz+j);
      if(!graph.link[k])continue;
      const b=point(k);
      options.push([length(p,b)+Math.max(0,3-graph.room[k])*.213,k,b])
    }
    options.sort((a,b)=>a[0]-b[0]);
    for(const [,k,b] of options)if(traversable(land,p,b))return k;
    options.length=0
  }
  return -1
}
function search(start,end){
  const {link,room,best,prev}=graph;
  graph.count=0;best.fill(0);prev.fill(0);
  const tx=end%width,tz=floor(end/width);
  push(start,0);best[start]=1;
  while(graph.count){
    const k=pop();
    if(k===end)break;
    if(prev[k]&128)continue;
    prev[k]|=128;
    const c=link[k];
    for(let i=0;i<8;i++){
      if(i<4){
        if(!(c&(1<<i)))continue
      }else{
        const a=viaX[i-4],b=viaZ[i-4];
        if(!(c&(1<<a))||!(c&(1<<b))||!(link[k+offset[a]]&(1<<b))||!(link[k+offset[b]]&(1<<a)))continue
      }
      const m=k+offset[i];
      if(prev[m]&128)continue;
      const v=room[m];
      const cost=best[k]+(i<4?100:141)+(v===1?138:v===2?54:v===3?17:v===4?6:0);
      if(best[m]&&cost>=best[m])continue;
      best[m]=cost;prev[m]=i;
      const X=abs(m%width-tx),Z=abs(floor(m/width)-tz);
      push(m,cost+1.123*(max(X,Z)*100+min(X,Z)*41))
    }
  }
  if(!best[end])return [];
  const path=[];
  for(let i=end;i!==start;i-=offset[prev[i]&7])path.push(i);
  path.push(start);return path.reverse()
}
function pull(land,raw){
  const path=[raw[0]];
  for(let i=0;i<raw.length-1;){
    const start=raw[i];
    let best=i;
    for(const space of [.493,.194,0]){
      let reach=1;
      // Try progressively longer clear segments, then bisect once blocked.
      while(i+reach<raw.length&&traversable(land,start,raw[i+reach],space)){
        best=i+reach;reach*=2
      }
      let high=min(i+reach,raw.length);
      while(high-best>1){
        const j=(best+high)>>1;
        if(traversable(land,start,raw[j],space))best=j;else high=j
      }
      if(best>=min(i+3,raw.length-1)||space===0)break
    }
    if(best===i)return [];
    path.push(raw[best]);i=best
  }
  return path
}
export function planWalk(land,a,b){
  const start={x:a.x,z:a.z},end={x:b.x,z:b.z};
  if(traversable(land,start,end,.35))return [start,end];
  if(!graph)graph=initialize();
  const first=join(land,start),last=join(land,end);
  if(first<0||last<0)return [];
  const path=search(first,last);
  if(!path.length)return [];
  const raw=[start];
  let prev=first;
  for(const k of path){
    const p=point(k);
    if(abs(prev-k)>1&&abs(prev-k)!==width&&!traversable(land,raw.at(-1),p)){
      const q=point(prev);
      raw.push({x:p.x,z:q.z})
    }
    if(length(raw.at(-1),p)>.0001)raw.push(p);
    prev=k
  }
  if(length(raw.at(-1),end)>.0001)raw.push(end);
  return pull(land,raw)
}
