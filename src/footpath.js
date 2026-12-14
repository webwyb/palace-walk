// Short walks stay local. The continuous collision test used here and by
// the keyboard controller also covers slopes, steps, bridges, doors and rails.
import {traversable as visible} from './trails.js';
const {hypot,min,max}=Math;
const stride=.52;
const neighbors=[];
for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(i||j)neighbors.push([i,j,stride*hypot(i,j)]);

function push(q,node){
  let j=q.length;
  q.push(node);
  while(j){
    const i=(j-1)>>1;
    if(q[i].rank<=node.rank)break;
    q[j]=q[i];j=i
  }
  q[j]=node
}
function pop(q){
  const first=q[0],last=q.pop();
  if(!q.length)return first;
  let i=0;
  while(i*2+1<q.length){
    let j=i*2+1;
    if(j+1<q.length&&q[j+1].rank<q[j].rank)j++;
    if(last.rank<=q[j].rank)break;
    q[i]=q[j];i=j
  }
  q[i]=last;
  return first
}
// Weighted A* with an upper bound on the search area. If the tap is on
// solid masonry, stop at the nearest reachable point on this side of it.
export function footpath(land,origin,end){
  let direct=hypot(origin.x-end.x,origin.z-end.z);
  if(direct<.13)return [];
  // A tap on a solid post or wall targets its near face. Use the closest
  // patch of clear floor first so the search has an attainable endpoint.
  if(land.access(end.x,end.z)==null){
    const dx=(origin.x-end.x)/direct,dz=(origin.z-end.z)/direct;
    for(let d=.12;d<min(2.64,direct);d+=.12){
      const x=end.x+dx*d,z=end.z+dz*d;
      if(land.access(x,z)!=null){end={x,z};direct-=d;break}
    }
    if(direct<.13)return []
  }
  if(visible(land,origin,end))return [end];
  const start={x:origin.x,z:origin.z,i:0,j:0,walk:0,left:direct,rank:0};
  const known=new Map([[0,start]]),q=[start];
  const limit=direct+max(8,min(24,direct*.48));
  let best=start;
  for(let iteration=0;iteration<3400&&q.length;iteration++){
    const node=pop(q);
    if(node.closed)continue;
    node.closed=true;
    if(node.left<best.left-.018)best=node;
    if(node.left<.368)break;
    if(node.left<2.6&&visible(land,node,end)){
      best={x:end.x,z:end.z,prev:node};break
    }
    for(const [di,dj,len] of neighbors){
      const i=node.i+di,j=node.j+dj,id=i*4096+j;
      const prev=known.get(id),walk=node.walk+len;
      if(prev&&(prev.closed||prev.walk<=walk+.001))continue;
      const x=origin.x+i*stride,z=origin.z+j*stride;
      const left=hypot(end.x-x,end.z-z);
      // A bend can graze a railing between its vertex and the first
      // sample on the next leg. Leave room at internal grid vertices.
      if(walk+left>limit||land.access(x,z,undefined,.064)==null)continue;
      const next={x,z,i,j,walk,left,rank:walk+left*1.25,prev:node};
      if(!visible(land,node,next))continue;
      if(prev)prev.closed=true;
      known.set(id,next);push(q,next)
    }
  }
  const route=[];
  while(best!==start){
    route.push({x:best.x,z:best.z});
    let next=best.prev;
    // The string is pulled tight only along a tested line of sight.
    while(next.prev&&visible(land,best,next.prev))next=next.prev;
    best=next
  }
  return route.reverse()
}
