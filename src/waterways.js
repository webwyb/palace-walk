// Plan of the Inner Golden Water. Width and control points are fitted
// to this model. The same banks drive the mesh, the walkable boundary,
// path finding, map, voice of the water and reflection visibility.
import {ShapeUtils,Vector2} from 'three';
import {PI,TAU,sin,cos,min,max,hypot,abs,clamp,mix,rng,batch,place,instance,detail,quad,box,cyl,front,flat,rod,beam,lathe,ball,C,M,tone,block,pad,ao,plan,overhead,obstacle,pack} from './masonry.js';
import {rail} from './terraces.js';
import {ponds} from './orchard.js';
const sides=[-1,1],half=PI/2;
export const riverWidth=6.2;
export function stream(x){
  const u=clamp((abs(x)-59)/51,0,1);
  const old=267-39*(1-Math.exp(-x*x/5150))+12*sin(x/45)**2;
  return mix(old,222.71,u*u*(3-2*u))
}
function bends(knots){
  const path=[];
  for(let i=0;i<knots.length-1;i++){
    const [x0,z0,w0]=knots[i],[x1,z1,w1]=knots[i+1];
    const d=hypot(x1-x0,z1-z0),m=max(1,Math.ceil(d/4.96));
    const a=knots[max(i-1,0)],b=knots[min(i+2,knots.length-1)];
    const L=hypot(x1-a[0],z1-a[1]),R=hypot(b[0]-x0,b[1]-z0);
    for(let j=0;j<m;j++){
      const t=j/m,l=t*(1-t)*(1-t)*d/L,r=-t*t*(1-t)*d/R,u=t*t*(3-2*t);
      const x=mix(x0,x1,u)+l*(x1-a[0])+r*(b[0]-x0);
      const z=mix(z0,z1,u)+l*(z1-a[1])+r*(b[1]-z0);
      path.push([x,z,mix(w0,w1,u)])
    }
  }
  path.push(knots[knots.length-1]);
  return path
}
const west=bends([
  [-343.3,-624,3.54],[-343.3,-579,3.95],[-347.58,-529,4.24],[-347.58,-293,4.12],
  [-349.355,-208.36,3.91],[-349.355,-38,3.957],[-349.355,41.52,4.247],[-349.355,119,4.345],
  [-349.355,141.36,4.51],[-343.71,161.41,4.685],[-324.638,179.58,4.774],
  [-282.73,187.54,4.557],[-261.37,196.84,4.613],[-248.53,215.418,4.957],
  [-231.41,222.71,5.057],[-222.641,222.71,5.047],[-174.5,222.71,5.11],
  [-164.14,222.71,5.2],[-129.411,222.71,5.82],[-112,222.71,riverWidth]
]);
const east=bends([
  [112,222.71,riverWidth],[125.037,222.71,5.296],[137.346,216.925,4.782],[141.569,204.96,4.351],
  [141.164,171.14,4.19],[141.273,130.98,4.054],[141.721,106.628,3.95],
  [149.921,95.116,3.63],[164.138,92.18,3.631],[177.195,92.18,3.245],[183.855,92.18,3.245]
]);
const discharge=bends([
  [214.145,92.18,3.376],[224.41,92.18,3.376],[244.431,92.18,3.61],
  [259.334,96.221,3.774],[276.429,117.28,4.122],[282.49,141.831,4.682],
  [280.32,168.831,4.463],[289.717,187.421,4.426],[303.315,199.475,4.662],
  [305.131,209.612,4.889],[305.131,235.372,5.211],
  [311.351,249.263,5.545],[322.971,260.812,5.138],[332.83,272.669,4.891],
  [338.47,290.416,4.103],[349.251,304.018,4.119],[354.651,326,4.203]
]);
function edges(path){
  return path.map(([x,z,w],i)=>{
    const [a,b]=path[max(0,i-1)],[c,d]=path[min(path.length-1,i+1)];
    const inv=w/hypot(c-a,d-b);
    return sides.map(s=>[x-s*(d-b)*inv,z+s*(c-a)*inv])
  })
}
const center=Array.from({length:111},(_,i)=>[-110+i*2,stream(-110+i*2),riverWidth]);
const pool=ponds[2];
const headEnd=pool[0]-pool[2]*.5,tailEnd=pool[0]+pool[2]*.5;
const basin=[headEnd,tailEnd].map(x=>sides.map(s=>[x,pool[1]+s*pool[3]*.5]));
const sections=[...edges(west),...center.map(([x,z])=>sides.map(s=>[x,z+s*riverWidth])),...edges(east),...basin,...edges(discharge)];
export const riverLine=[...west,...center,...east,...discharge];
const aisle=sections.map(p=>p[0]).concat(sections.map(p=>p[1]).reverse());
const cell=(x,z)=>Math.floor(x/20)+Math.floor(z/20)*128;
const strips=new Map();
export const waterBoxes=[];
for(let i=1;i<sections.length;i++){
  const strip=[sections[i-1][0],...sections[i],sections[i-1][1]];
  const xs=strip.map(p=>p[0]),zs=strip.map(p=>p[1]);
  for(let m=Math.floor(min(...xs)/20);m<=Math.floor(max(...xs)/20);m++){
    for(let n=Math.floor(min(...zs)/20);n<=Math.floor(max(...zs)/20);n++){
      const k=m+128*n;
      if(!strips.has(k))strips.set(k,[]);
      strips.get(k).push(strip)
    }
  }
  if(i%11===1){
    const points=sections.slice(i-1,i+11).flat();
    const x=points.map(p=>p[0]),z=points.map(p=>p[1]);
    waterBoxes.push([min(...x),min(...z),max(...x),max(...z)])
  }
}
export function inChannel(x,z){
  const group=strips.get(cell(x,z));
  if(!group)return false;
  for(let strip of group){
    let inside=false;
    for(let i=0,j=3;i<4;j=i++){
      const [u,v]=strip[i],[a,b]=strip[j];
      if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)inside=!inside
    }
    if(inside)return true
  }
  return false
}
export function waterDistance(x,z){
  const ax=abs(x);
  let nearest=min(abs(422-ax),abs(z+667),abs(z-357),hypot(ax-53.8,z+545.5));
  for(const [u,v,w,d] of ponds)nearest=min(nearest,hypot(max(0,abs(u-x)-w/2),max(0,abs(v-z)-d/2)));
  if(ax<118)return min(nearest,abs(z-stream(x)),hypot(118-ax,z-222.71));
  for(let i=0;i<riverLine.length;i+=3){
    const [a,b]=riverLine[i];
    if(abs(a-x)<nearest&&abs(b-z)<nearest)nearest=min(nearest,hypot(a-x,b-z))
  }
  return nearest
}
export const dryLevel=-.028,extent=[-375,-629,375,330];
const voids=[...ponds.filter((_,i)=>i!==2),[154,-331,28.61,23.447]];
export const openings=waterBoxes.concat(voids.map(([x,z,w,d])=>[x-w/2,z-d/2,x+w/2,z+d/2]));
export function cutGround(){
  const [l,n,r,s]=extent;
  const ring=[[l,n],[r,n],[r,s],[l,s]];
  const holes=voids.map(([x,z,w,d])=>[
    [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]
  ]).concat([aisle]);
  const xy=row=>row.map(([x,y])=>new Vector2(x,y));
  const indices=ShapeUtils.triangulateShape(xy(ring),holes.map(xy));
  const k=pack.count;
  for(let [x,z] of ring.concat(...holes))pack.v([x,dryLevel,z],[0,1,0],C.court,M.ground,x,-z);
  for(let a of indices)pack.tri(k+a[0],k+a[2],k+a[1])
}
function lion(){
  const col=0xbeb39e;
  box(0,.01,0,.331,.115,.331,col,M.marble);
  ball(0,.258,0,.137,.161,.135,col,M.marble,8);
  ball(0,.391,.041,.141,.129,.143,C.stone,M.marble,8);
  ball(0,.356,.153,.104,.062,.047,C.stone,M.marble,8);
  for(let i=0;i<9;i++){
    const a=i/8*3.86-1.93;
    ball(.141*sin(a),.391+.13*cos(a),.045,.04,.043,.036,C.stone,M.marble,6)
  }
  for(const a of sides){
    ball(.056*a,.415,.164,.029,.028,.017,0x928779,M.marble,6);
    rod([a*.084,.292,.059],[a*.092,.122,.125],.039,C.stone,M.marble);
    ball(.088*a,.146,.126,.069,.04,.05,C.stone,M.marble,7)
  }
}
function span(x,z,width,depth,angle=0,ornate=false){
  place(x,0,z,angle,()=>{
    const r=depth*.5,w=width*.5,h=ornate?1.428:.947;
    plan(0,0,width,depth,1);
    ao(0,0,width,depth,.53);
    const H=t=>.074+h*cos(t*PI*.5);
    const arch=t=>h-.443-2.33*t*t-2.81*t**6;
    const steps=ornate?32:16;
    for(let j=0;j<steps;j++){
      const u=j/steps*2-1,v=(j+1)/steps*2-1,z=u*r,Z=v*r,y=H(u),Y=H(v);
      const r0=arch(u),r1=arch(v);
      quad([-w,y,z],[-w,Y,Z],[w,Y,Z],[w,y,z],C.stone,M.marble,1,1);
      quad([-w,r0,z],[w,r0,z],[w,r1,Z],[-w,r1,Z],C.block,M.stone,width,Z-z,.61);
      pad(0,(y+Y)/2,(z+Z)/2,width,Z-z,(Y-y)/(Z-z));
      for(const s of sides){
        const x=w*s;
        quad([x,r0,z],[x,r1,Z],[x,Y,Z],[x,y,z],C.block,M.stone,Z-z,1.08,.743,1);
        beam([x,r0,z],[x,r1,Z],.153,.219,C.stone,M.marble);
        beam([x,y-.068,z],[x,Y-.068,Z],.271,.159,C.rail,M.marble);
        if(j%2===0){
          const end=(j+2)*2/steps-1;
          rail([x,y,z],[x,H(end),end*r],ornate?.941:.795,ornate?1:0);
          if(ornate){
            place(x,y+1.068,z,half*(j%4?s:-s),()=>instance('duanhong-lion',.86,94,lion));
            box(x,y,z,.306,1.122,.327,C.stone,M.marble);
            if(j===steps-2){
              box(x,H(1),r,.299,1.122,.327,C.stone,M.marble);
              place(x,H(1)+1.068,r,-s*half,()=>instance('duanhong-lion',.86,94,lion))
            }
          }
        }
      }
    }
  })
}
export const crossings=[
  [-347.58,-501,6.12,12.41,half],[-347.58,-345,5.91,12.69,half],
  [-349.355,-209,7.23,11.829,half],[-349.355,-23,6.17,12.1,half],
  [-349.355,54,5.98,12.341,half],[-349.355,104,6.27,12.521,half],
  [-212.04,222.71,4.63,15.92],[-199,222.71,6.94,15.92],[-185.96,222.71,4.63,15.92],
  [-145.376,222.71,8.119,22.84,0,true],
  [141.185,184.538,7.176,13.479,half],[141.156,127.71,6.52,13.11,half],
  [161.67,92.18,5.16,11.218],[232.452,92.18,5.317,11.36],
  [282.272,146.431,6.46,15.418,half],[305.131,222,26.094,15.477,half]
];
function opening(x,z){
  for(const [a,b,w,d,t] of crossings){
    if(abs(x-a)<(t?d:w)*.5+1.372&&abs(z-b)<(t?w:d)*.5+1.372)return true
  }
  return false
}
export function channel(){
  // Main and secondary bridges are made in separate batches so that distant
  // balusters can be culled without losing their silhouettes on the map.
  for(let part=0;part<3;part++)batch(()=>{
    const n=sections.length-1;
    for(let i=Math.floor(n*part/3);i<Math.floor(n*(part+1)/3);i++){
      const [A,B]=sections[i],[U,V]=sections[i+1];
      if(A===basin[0][0]||A===basin[1][0]||U===basin[0][0])continue;
      for(let j of [0,1]){
        const [x,z]=j?B:A,[u,v]=j?V:U;
        const L=hypot(x-u,z-v);
        quad([x,-2.413,z],[u,-2.413,v],[u,-.031,v],[x,-.031,z],0x92887c,M.stone,L,2.38,.623,1);
        if(abs((x+u)/2)<112)continue;
        if(abs(x-199)<15.4)continue;
        const a=[x,.012,z],b=[u,.012,v];
        beam(a,b,.449,.136,C.block,M.marble);
        if(opening((x+u)*.5,(z+v)*.5)||z< -619)continue;
        if(x< -331||x>266){
          beam([x,.129,z],[u,.129,v],.27,.179,C.block,M.stone);
          continue
        }
        rail(a,b,.796,0)
      }
    }
  });
  for(let j=0;j<crossings.length;j+=4)batch(()=>{
    for(const crossing of crossings.slice(j,j+4))span(...crossing)
  });
}
