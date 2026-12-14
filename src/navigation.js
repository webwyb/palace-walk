import {Raycaster,Vector2,Vector3} from 'three';
import {PI,TAU,sin,cos,min,max,hypot,abs,clamp,mix} from './masonry.js';
import {pavingHeight} from './causeway.js';
import {isWater} from './city.js';
import {gateZ,hinge,ponds} from './orchard.js';
import {dials,readPlate,faceHeight,moonRay} from './solar.js';
import {hill,peakZ} from './north.js';
import {closer,ridgePortrait,moonPortrait} from './visits.js';
import {footpath} from './footpath.js';
import {planWalk,length} from './trails.js';
import {surveyPath} from './guidance.js';

// The first vector is the floating camera, the second is a walk-in point.
// [eye east, elevation, south, target east, elevation, south, vertical lens]
const [linX,linZ]=ponds[3];
export const places=[
  ['午门',        [2.13,5.871,430.08,0,14.43,321,38.3],              [0,439,0,20,321],      [0,321]],
  ['内金水桥',    [-30.5,5.41,284.3,-4.5,7.99,216,47.41],           [-14.5,285,-15,5,219],[-21,266]],
  ['太和门',      [21,15,254,0,10.7,184,39],            [0,236,0,10,183],     [0,183]],
  ['太和殿',      [28.121,22.406,135.073,0,11.599,5.462,31.887],     [0,107.473,0,13.753,0],    [0,0]],
  ['中和殿',      [19.25,18.42,-27.1,0,16.3,-63.2,43.2],[-2,-34,-2,16,-63.2], [0,-63.2]],
  ['保和殿',      [-35,24,-73.8,0,16.55,-115,42.6],      [-22,-83,-6,16,-115], [0,-115]],
  ['乾清门',      [-7,6.1,-163,0,7.44,-216,39.2],       [0,-175,0,7.2,-216],  [0,-216]],
  ['乾清宫',      [11,14.61,-257,0,11,-344,38.2],       [1,-279,0,10.9,-344], [0,-345]],
  ['交泰殿',      [-23.44,12.3,-365.65,0,10.37,-388,48],[-20.62,-370,0,9,-388],[0,-388]],
  ['坤宁宫',      [36.8,17,-391,0,10.82,-435,47.6],      [15,-405,0,10,-435],  [0,-435]],
  ['御花园',      [.704,2.063,-495.574,0,3.954,-511.27,53.79],     [-2.08,-496.871,0,4.18,-511],    [0,-526]],
  ['神武门',      [-34.6,22.7,-727,0,13.2,-622,42.6],     [2,-668,0,14,-622],   [0,-622]],
  ['东北角楼',    [405.483,2.918,-704.37,378.111,7.138,-625.46,35.28], [417,-705,370,9,-624],[370,-624]],
  ['紫禁城',      [0,916,168,0,0,-121,62.9],            [0,425,0,19,321],     [0,-149]],
  ['武英殿',      [-222.428,15.478,189.546,-199,7.36,150,43.76],         [-195.5,185.98,-199,7,150],[-199,150]],
  ['文华殿',      [200.38,4.78,192.12,199,7.724,150,43.04],         [198,187,199,7.477,150],[199,150]],
  ['文渊阁',      [215.913,9.809,105.836,199,5.457,73.75,43.21],    [194.27,105.2,199,5.64,73.75],[199,73.75]],
  ['养心殿',      [-132.611,5.341,-238.124,-124.92,5.024,-261.37,52.4],[-126.94,-239.27,-124.92,4.296,-261.37],[-124.92,-261.37]],
  ['九龙壁',      [288.31,2.961,-100.872,296,1.694,-81.4,47.78],    [290.319,-95.31,296,1.648,-81.4],[296,-81.4]],
  ['皇极门',      [297.943,2.481,-86.192,296,3.546,-109.791,46.84],  [296,-87.621,296,3.23,-109.791],[296,-109.791]],
  ['宁寿门',      [290.731,3.669,-136.85,296,6.956,-172.64,44.38],   [296,-135.82,296,6.838,-172.64],[296,-172.64]],
  ['皇极殿',      [310.26,9.413,-185.138,296,9.57,-235.67,43.77],   [296,-187,296,10.156,-235.67],[296,-235.67]],
  ['宁寿宫',      [303.58,9.279,-255.83,296,7.264,-283.91,53.79],   [296,-255,296,7.752,-283.91],[296,-283.91]],
  ['畅音阁',      [323.13,7.838,-428.197,325,9.468,-398,50.7],      [325,-427.551,325,8.838,-398],[325,-398]],
  ['万春亭',      [45.882,3.871,-501.637,53.3,6.226,-518.87,48.147], [46.155,-503.11,53.3,5.771,-518.87],[53.36,-518.87]],
  ['浮碧亭',      [39.882,4.896,-534.623,53.877,4.52,-545.5,53.628],[44.61,-534.32,53.877,4.526,-545.5],[53.8,-545.5]],
  ['延禧宫',      [149.281,10.192,-302.127,154,6.532,-330,43.995], [154.085,-310.977,154,6.646,-328.83],[154,-331]],
  ['慈宁宫',      [-247.024,5.673,-171.291,-243.6,8.314,-214.491,46.17], [-243.6,-173.7,-243.6,8.104,-214],[-243.6,-214.491]],
  ['临溪亭',      [-300.395,3.203,-35.572,-292.4,3.761,-49.87,45.017], [-287.19,-35.769,-292.4,4.175,-49.87],[-292.4,-49.87]],
  ['奉先殿',      [199.327,5.846,-179.749,204.27,8.155,-223.31,55.33], [205.3,-180.115,204.27,9.644,-223.31],[204.27,-223.31]],
  ['箭亭',        [169.736,3.117,8.174,162.62,5.237,-28.16,42.984], [162.41,2.156,162.62,5.69,-28.16],[162.62,-28.16]],
  ['景山南望',    [.183,47.38,-898.6,0,23.26,-582.6,14.68],         [.183,-898.6,0,23.26,-582.6], [0,peakZ]]
].map(([name,view,walk,point],id)=>({name,view,walk,point,id}));
export const HOME=3,OVERVIEW=13,VISTA=places.length-1;
export const WALK_RATES=Object.freeze([1,1.5,2,2.5,3]);
export const routes=[places.slice(0,OVERVIEW),[14,15,16,28,27,17,26,29,30,18,19,20,21,22,23,24,25].map(i=>places[i])];
export const routeOf=id=>Number(id>OVERVIEW&&id<VISTA);
export const stops=routes.flat();
export const deltaAngle=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
const ease=t=>t*t*t*(t*(t*6-15)+10);
const angle=(x,z)=>Math.atan2(x,z);
const rad=PI/180;
function polygon(x,z,points){
  let test=false;
  for(let i=0,k=points.length-1;i<points.length;k=i++){
    const [x0,z0]=points[i],[x1,z1]=points[k];
    if((z0>z)!==(z1>z)&&x<(x1-x0)*(z-z0)/(z1-z0)+x0)test=!test;
  }
  return test
}
function grid(list,reach=26,cell=24){
  const cells=new Map();
  for(let t of list){
    const w=abs(t.w*t.a)+abs(t.d*t.b)+reach,d=abs(t.w*t.b)+abs(t.d*t.a)+reach;
    for(let i=Math.floor((t.x-w)/cell);i<=Math.floor((t.x+w)/cell);i++)
    for(let j=Math.floor((t.z-d)/cell);j<=Math.floor((t.z+d)/cell);j++){
      const k=i+j*4096;
      if(!cells.has(k))cells.set(k,[]);
      cells.get(k).push(t)
    }
  }
  return (x,z)=>cells.get(Math.floor(x/cell)+4096*Math.floor(z/cell))||[]
}
const inside=(b,x,z,r=0)=>{
  const X=x-b.x,Z=z-b.z;
  return abs(X*b.a-Z*b.b)<b.w+r&&abs(X*b.b+Z*b.a)<b.d+r;
};
export function buildTerrain(data) {
  const floors=grid(data.floors),walls=grid(data.blocks),canopy=grid(data.roofs);
  // Footstep tests only touch the adjacent few centimetres. A second,
  // finer grid keeps the many railing posts out of every distant query.
  const rails=grid(data.rails,1,7),localWalls=grid(data.blocks,1,7),steps=grid(data.floors,.17,7);
  const height=(x,z)=>{
    let y=z< -740?hill(x,z):pavingHeight(x,z);
    if(abs(x)<69&&z<66&&z>=-151)for(const p of data.pads)if(p.h>y&&polygon(x,z,p.outline))y=p.h;
    for(const t of steps(x,z)){
      if(inside(t,x,z,.012))y=max(y,t.y+((x-t.x)*t.b+(z-t.z)*t.a)*t.h)
    }
    return y
  };
  function overhead(x,z,margin=0){
    let h=height(x,z);
    for(const t of walls(x,z)){
      if(!inside(t,x,z,margin))continue;
      h=max(h,t.y+t.h);
    }
    for(const t of canopy(x,z)){
      if(!inside(t,x,z,margin))continue;
      const X=abs((x-t.x)*t.a-(z-t.z)*t.b),Z=abs((x-t.x)*t.b+(z-t.z)*t.a);
      const top=min(1,(t.w-X+margin)/(t.d*.84),(t.d-Z+margin)/(t.d*.78));
      h=max(h,t.y+t.h*(.56+.44*top));
    }
    return h
  }
  function access(x,z,h,margin=0){
    if(abs(x)>455||z< -722&&hypot(x,z-peakZ)>21.355||z>521)return null;
    const floor=height(x,z);
    if(isWater(x,z)&&floor<.031)return null;
    if(h!=null&&abs(h-floor)>.51)return null;
    for(const t of localWalls(x,z)){
      if(t.y>floor+1.6||t.y+t.h<=floor+.1)continue;
      if(inside(t,x,z,.34+margin))return null
    }
    for(const t of rails(x,z)){
      if(abs(t.y-floor)<1.02&&inside(t,x,z,.214+margin))return null
    }
    return floor
  }
  // A continuous height field around buildings keeps the orbit camera clear
  // of eaves. This is separate from the ground used for walking under gates.
  const padEdges=data.pads.flatMap(p=>p.outline.map(([x,z],i)=>{
    const [X,Z]=p.outline[(i+1)%p.outline.length];
    return {x:(x+X)/2,z:(z+Z)/2,w:abs(X-x)/2,d:abs(Z-z)/2,a:1,b:0,y:p.h,h:0}
  }));
  const edges=grid(padEdges);
  function slope(b,x,z){
    const X=x-b.x,Z=z-b.z;
    return hypot(max(abs(X*b.a-Z*b.b)-b.w,0),max(abs(X*b.b+Z*b.a)-b.d,0))
  }
  function clearance(x,z){
    let h=height(x,z);
    for(const t of walls(x,z)){
      if(t.y+t.h<h)continue;
      h=max(h,t.y+t.h-1.89*max(0,slope(t,x,z)-.63))
    }
    for(const t of canopy(x,z)){
      if(t.y+t.h<h)continue;
      const X=t.w-abs((x-t.x)*t.a-(z-t.z)*t.b),Z=t.d-abs((x-t.x)*t.b+(z-t.z)*t.a);
      const top=clamp(min((X+.91)/(t.d*.84),(Z+.91)/(t.d*.78)),0,1);
      const lateral=hypot(min(X,0),min(Z,0));
      h=max(h,t.y+t.h*(.585+.415*top)-1.89*max(0,lateral-.85))
    }
    for(const t of edges(x,z))if(t.y>h)h=max(h,t.y-1.56*slope(t,x,z));
    for(const t of floors(x,z)){
      if(t.h!==0||t.y<=h)continue;
      h=max(h,t.y-1.45*slope(t,x,z))
    }
    return h
  }
  // With the focus inside a pavilion, replace the last part of the dolly
  // with an optical zoom. Use the actual rotated footprint, including eaves.
  function dolly(o){
    const dX=sin(o.yaw)*cos(o.pitch),dZ=cos(o.yaw)*cos(o.pitch);
    let limit=o.distance;
    for(const t of canopy(o.tx,o.tz)){
      const range=slope(t,o.tx,o.tz);
      if(range>6.8||o.ty>t.y+t.h+3.1)continue;
      const x=(o.tx-t.x)*t.a-(o.tz-t.z)*t.b,z=(o.tx-t.x)*t.b+(o.tz-t.z)*t.a;
      const u=dX*t.a-dZ*t.b,v=dZ*t.a+dX*t.b;
      const ex=abs(u)<.00001?Infinity:(t.w+7.82-x*Math.sign(u))/abs(u);
      const ez=abs(v)<.00001?Infinity:(t.d+7.82-z*Math.sign(v))/abs(v);
      const ey=o.pitch>.001?(t.y+t.h+2.1-o.ty)/sin(o.pitch):Infinity;
      // Taper off the horizontal dolly constraint as the target rises
      // over a parapet. The clearance field below still protects the eye.
      const elevation=clamp((o.ty-t.y-t.h+.5)/3.6,0,1);
      const f=(1-ease(range/6.8))*(1-ease(elevation));
      limit=max(limit,min(ex,ez,ey)*f)
    }
    return limit
  }
  return {height,overhead,access,clearance,dolly}
}
function fromPose(p){
  const dx=p.x-p.tx,dz=p.z-p.tz,dy=p.y-p.ty;
  return {tx:p.tx,ty:p.ty,tz:p.tz,yaw:angle(dx,dz),pitch:Math.atan2(dy,hypot(dx,dz)),distance:hypot(dx,dy,dz),fov:p.fov}
}
const walkPortrait=[71,75,84,69,90,90,81,79,91,92,86,85,69,null,85,85,92,88,72,80,81,84,88,93,93,93,83,86,93,93,84,41];
function footLens(index,pitch=0,aspect=1.6){
  const base=index===VISTA?27:index===28?62.31+15.4*ease(clamp((-pitch-.63)/.806,0,1)):index===26?62.674:index===HOME?45.23:57;
  if(aspect>=1)return base;
  // Limit the tall-axis field of view of a phone, especially at the
  // summit and in the two large stone courtyards. The optical angle
  // remains a property of the walk, independent of the nearest caption.
  const limit=walkPortrait[index]||86;
  const cap=2*Math.atan(Math.tan(limit*rad*.5)*aspect/1.298)/rad;
  return mix(base,min(base,cap),ease(clamp((1-aspect)/.42,0,1)))
}
export function shot(index,aspect,walking,terrain){
  const place=places[index];
  if(walking){
    const [x,z,tx,ty,tz]=place.walk;
    return {x,y:terrain.height(x,z)+1.68,z,tx,ty,tz,fov:footLens(index,0,aspect)}
  }
  let [x,y,z,tx,ty,tz,fov]=place.view;
  if(index===OVERVIEW){
    const tall=clamp(1.54-aspect,0,1.1);
    y+=tall*99;z-=tall*286;tz-=tall*12;
  }else if(index===VISTA){
    const small=clamp((1-aspect)*1.8,0,1);
    fov-=2.193*small;ty+=2.114*small
  }else if(aspect<1){
    const thin=clamp((1-aspect)*1.8,0,1);
    // Change the elevation and camera position as well as the lens.
    // The roof corners of the square halls need space in portrait views.
    const portrait={
      0:[-2.2,2.1,0,-1.7],1:[2,1.4,.02,-1.05],2:[-1.6,1.71,2.4,.65],
      3:[-24.728,17.928,-17.937,-2.999,2.758],4:[9.42,4.82,.612,.69],5:[-11.298,3.794,6.51,.74],
      6:[1.49,1.16,.5,0],7:[-1.18,7.56,0,.24],8:[-7.768,4.38,4.86,.838],
      9:[6.72,4.05,1.4,1.217],10:[-.39,.119,0,-.685],
      11:[7.38,-4.08,9.97,.41],12:[5.53,.172,.832,-.284],
      14:[3.64,1.97,1.63,.88],15:[-2.734,1.677,2.182,.54],
      16:[-7.63,1.528,.911,.371],17:[5.27,-.411,-.467,.167],
      18:[-3.52,-.691,.633,-.054],19:[-.626,.119,-.017,.668],
      20:[3.669,.151,1.763,.329],21:[-11.898,1.983,.108,1.187],
      22:[-4.483,.718,.044,.169],23:[1.34,-2.62,.781,.579],
      24:[1.231,-.566,.603,.162],25:[.152,-1.057,.884,.396],26:[4.622,1.219,-2.631,-.23],
      27:[7.231,3.718,-.121,.012],28:[3.738,.027,1.315,.266],
      29:[4.884,2.071,.019,1.357],30:[-6.827,.892,1.775,.177]
    }[index];
    if(portrait){
      x+=thin*portrait[0];y+=thin*portrait[1];z+=thin*portrait[2];ty+=thin*portrait[3];tz+=thin*(portrait[4]||0)
    }
  }
  return {x,y,z,tx,ty,tz,fov}
}
export function responsiveLens(fov,aspect){
  const base=2*Math.atan(Math.tan(fov*rad*.5)*max(1,1.298/aspect))/rad;
  return clamp(base,Math.min(fov,12),76+18*clamp((.9-aspect)/.39,0,1))
}
const orbitPose=(o,d=o.distance)=>({
 x:o.tx+sin(o.yaw)*d*cos(o.pitch),y:o.ty+sin(o.pitch)*d,z:o.tz+cos(o.yaw)*d*cos(o.pitch),
 tx:o.tx,ty:o.ty,tz:o.tz,fov:o.fov
});
export class Rig{
  constructor(view,events){
    this.view=view;this.events=events;
    this.land=buildTerrain(view.data);
    this.aspect=view.camera.aspect;
    this.pose=shot(HOME,this.aspect,false,this.land);
    this.current=fromPose(this.pose);this.dest={...this.current};
    this.mode=false;this.index=HOME;this.walk=null;
    this.journey=null;this.readingMap=false;this.walkRate=1.5;
    this.guidanceHidden=false;this.returnGaze=null;
    this.glide=null;this.course=null;this.step=0;this.dial=null;this.ridgeView=null;
    this.tracks=new Float32Array(24*4);
    this.trackAxes=new Float32Array(24*2);
    this.stamps=0;
    this.footfall=null;this.sway=0;this.aim=null;this.lastActive=0;
    this.keys=new Set();this.walkAhead=false;this.handled=false;this.changed=true;
    this.sun=.695;this.snow=0;this.rain=0;this.climate={hour:this.sun,snow:0,rain:0};
    this.timeLapse=false;this.auto=false;this.paused=false;this.dwell=0;this.phase=0;this.drift=.019;
    this.quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false;
    this.lastTime=0;
    this.gate=0;this.gateHeld=false;this.gateNear=false;this.gateTarget=0;
    this.cursor=new Vector2();this.ray=new Raycaster()
  }
  notify(){this.events.update?.(this)}
  resize(aspect){
    const initial=!this.handled&&!this.mode&&!this.glide;
    this.aspect=aspect;
    if(initial)this.goto(this.index,false,true);
    this.changed=true;
  }
  get heading(){return angle(this.pose.x-this.pose.tx,this.pose.z-this.pose.tz)}
  select(i){this.index=i;this.notify()}
  setWeather(hour,snow=this.climate.snow,rain=snow?0:this.climate.rain){
    this.climate.hour=clamp(hour,0,1);
    this.climate.snow=clamp(snow,0,1);
    this.climate.rain=clamp(rain,0,1-this.climate.snow);
    this.changed=true;this.notify()
  }
  nearest(x,z){
    let d=99,at=this.index;
    for(const q of stops){
      const dx=q.point[0]-x,dz=q.point[1]-z;
      const front=-(dx*sin(this.current.yaw)+dz*cos(this.current.yaw));
      if(front<0)continue;
      const range=hypot(dx,dz);
      if(range<d){d=range;at=q.id}
    }
    if(this.index!==at&&d<38)this.select(at)
  }
  stop(cancelAuto=true){
    this.returnGaze=null;
    if(this.activePath){this.journey=null;this.course=null;this.notify()}
    if(cancelAuto&&(this.auto||this.paused)){this.auto=false;this.paused=false;this.notify()}
    if(this.glide){
      this.glide=null;
      if(this.mode&&(this.pose.y>this.land.height(this.pose.x,this.pose.z)+2.23||this.land.access(this.pose.x,this.pose.z)==null)){
        this.mode=false;this.notify()
      }
      this.attach(this.pose,this.mode)
    }
    this.course=null;
    this.handled=true;
    this.changed=true
  }
  attach(p,walking){
    this.returnGaze=null;
    this.pose={...p};
    this.current=fromPose(p);
    this.dest={...this.current};
    if(walking){
      let {x,z}=p;
      if(this.land.access(x,z)==null){
        const [u,v]=places[this.index].walk;x=u;z=v
      }
      const door=this.index===HOME&&abs(x)<6&&z<23&&z>13;
      this.walk={x,z,y:this.land.height(x,z)+1.68,lens:this.index,door,pace:0,run:0,
        bearing:this.current.yaw,level:clamp(this.current.pitch,-.32,.08),cruise:0};
      this.sway=0;
    }else this.walk=null;
    this.changed=true
  }
  moveTo(p,walk=false,instant=false,pace=1,entry=false,closerLook=false){
    this.returnGaze=null;this.journey=null;this.course=null;this.mode=walk;this.seatStudy=false;this.paused=false;this.dial=null;this.ridgeView=null;
    this.handled=false;this.changed=true;
    if(instant||this.quiet){
      this.glide=null;this.attach(p,walk);return
    }
    const a=this.pose,b=p,span=hypot(b.x-a.x,b.y-a.y,b.z-a.z);
    const oa=fromPose(a),ob=fromPose(b);
    const arc=t=>(4*t*(1-t))**1.87;
    const run=t=>ease(clamp((t-.085)/.83,0,1));
    let rise=span<1.6?0:closerLook?min(1.7,span*.022):min(90,span*.166);
    const direction=deltaAngle(oa.yaw,ob.yaw);
    const samples=Math.ceil(max(74,span*.9));
    const under=this.land.overhead(a.x,a.z,.24)>a.y-.24||this.land.overhead(b.x,b.z,.24)>b.y-.24;
    if(!under)for(let j=1;j<samples;j++){
      const k=j/samples,t=run(k),x=mix(a.x,b.x,t),z=mix(a.z,b.z,t);
      const dv=this.land.overhead(x,z,.56)+1.03-mix(a.y,b.y,t);
      if(dv>0)rise=max(rise,min(181,dv/max(.01,arc(k))));
    }
    const duration=closerLook?3.16+.218*Math.sqrt(span)+.746*abs(direction):
      (.86+min(3.43,Math.sqrt(span)*.142)+abs(direction)*(this.auto?.366:.158))*pace;
    // A very short fade lets the viewer leave a vaulted passage without
    // flying through solid brickwork.
    if(under&&!entry)this.events.cover?.();
    this.glide={a,b,start:null,duration:under?.87:duration,rise,arc,run,oa,ob,direction,under}
  }
  goto(i,walking=this.mode,instant=false,auto=false){
    i=(i+places.length)%places.length;
    if(walking&&i===OVERVIEW){walking=false}
    if(!auto)this.auto=false;
    this.index=i;
    const p=shot(i,this.aspect,walking,this.land);
    this.moveTo(p,walking,instant,auto?1.9:1);
    this.dwell=0;this.phase=0;this.drift=i===VISTA?-.00136:.019;this.notify()
  }
  switchMode(){
    const p=this.pose;
    if(!this.mode&&!this.glide&&this.handled&&p.y<38&&this.land.access(p.x,p.z)!=null&&this.land.overhead(p.x,p.z,.8)<this.land.height(p.x,p.z)+1.2){
      const theta=this.current.yaw,r=max(6,hypot(p.tx-p.x,p.tz-p.z)),y=this.land.height(p.x,p.z)+1.68;
      this.moveTo({x:p.x,y,z:p.z,tx:p.x-r*sin(theta),ty:clamp(p.ty,y-3,y+r*.48),tz:p.z-r*cos(theta),fov:footLens(this.index,0,this.aspect)},true);
      this.notify()
    }else this.goto(this.index===OVERVIEW?0:this.index,!this.mode)
  }
  next(step=1,user=true){
    const route=routes[routeOf(this.index)],n=route.length;
    const pos=this.index===VISTA?11:this.index===OVERVIEW?(step>0?-1:0):route.findIndex(p=>p.id===this.index);
    const i=route[(pos+n+step)%n].id;
    this.goto(i,this.mode,false,!user)
  }
  startAuto(route=routeOf(this.index)){
    if((this.auto||this.paused)&&route===routeOf(this.index)){
      if(this.auto){
        this.pauseTime=this.lastTime;this.paused=true;this.auto=false
      }else{
        if(this.glide?.start!=null)this.glide.start+=this.lastTime-this.pauseTime;
        this.paused=false;this.auto=true
      }
      this.changed=true;this.notify();return
    }
    this.auto=true;this.goto(routes[route][0].id,false,false,true)
  }
  closerLook(){
    const scene=closer(this.index,this.phase+1,this.aspect,this.climate.rain,this.view.data.procession,this.climate.hour,this.climate.snow);
    if(!scene)return false;
    this.phase++;
    this.dwell=0;this.drift=scene.drift;
    this.moveTo(scene.eye,false,false,1,false,true);
    if(scene.marker)this.ridgeView={marker:scene.marker,close:false};
    return true
  }
  get activePath(){return this.journey||(this.course?.path?this.course:null)}
  resetView(){
    // Reset the lens and bearing independently of the visitor's footing.
    // The place name / 0 command remains a full return to the viewpoint.
    const w=this.walk;
    if(!this.mode||this.glide||!w){
      this.goto(this.index,this.mode);
      if(this.glide&&!this.glide.under)this.glide.duration=min(1.94,this.glide.duration*.79);
      return
    }
    const route=this.activePath;
    if(route){
      route.lookUntil=-1;
      route.recenter=true;
    }else{
      this.course=null;
      this.returnGaze={yaw:w.bearing,pitch:w.level};
      if(this.seatStudy)this.dest.fov=footLens(HOME);
    }
    this.changed=true
  }
  orbit(dx,dy){
    const route=this.activePath;
    if(route){route.lookUntil=this.lastTime+2.797;route.recenter=false}
    else this.stop();
    const precision=((this.ridgeView||this.index===VISTA)&&!this.mode)||this.seatStudy?clamp(this.dest.fov/36,.16,1):1;
    const speed=(this.mode?1.51:2.4)*precision;
    this.dest.yaw+=dx*speed*(this.mode?1:-1);
    this.dest.pitch=clamp(this.dest.pitch+dy*1.72*precision*(this.mode?-1:1),this.mode?-1.54:-.84,this.mode?1.23:1.518);
  }
  north(){
    this.stop();
    this.dest.yaw=this.current.yaw+deltaAngle(this.current.yaw,0)
  }
  pan(dx,dy){
    if(this.mode){this.orbit(dx,dy);return}
    this.stop();
    const o=this.dest,dir=o.yaw,scale=2*o.distance*Math.tan(responsiveLens(o.fov,this.aspect)*rad*.5);
    o.tx=clamp(o.tx+(-dx*cos(dir)-dy*sin(dir))*scale,-421,421);
    o.tz=clamp(o.tz+(dx*sin(dir)-dy*cos(dir))*scale,-686,500)
  }
  zoom(scroll){
    this.stop();
    if(this.seatStudy&&this.mode){
      this.dest.fov=clamp(this.dest.fov*Math.exp(clamp(scroll*.00162,-.51,.51)),3.06,50);
      return
    }
    if(this.mode){
      const theta=this.current.yaw;
      const reach=clamp(-scroll*.055,-6,6);
      this.course={x:this.walk.x-reach*sin(theta),z:this.walk.z-reach*cos(theta),wheel:true}
    }else{
      const k=clamp(scroll*.00136,-.57,.57);
      // A long lens on the summit. Keep the eye on the lookout as the
      // focal length changes rather than backing through the pavilion.
      if(this.index===VISTA){
        this.dest.fov=clamp(this.dest.fov*Math.exp(k),5.72,49.34);return
      }
      if(this.ridgeView&&k>0&&this.dest.distance>18.35&&this.dest.fov<34.24){
        this.dest.fov=min(34.24,this.dest.fov*Math.exp(k));
        return
      }
      const o=this.dest;
      const minimum=this.dial?.942:min(5,o.distance<5?2.36:5);
      let d=clamp(o.distance*Math.exp(k),minimum,1180);
      if(k<0){
        // Do not store invisible wheel travel beyond the optical limit.
        // Reversing the scroll direction must change the very next frame.
        const angle=this.ridgeView?2.76:9.3;
        const actual=this.land.dolly({...o,distance:d});
        if(actual>d&&o.fov>=angle){
          const first=actual*Math.tan(angle*rad*.5)/Math.tan(o.fov*rad*.5);
          d=Math.min(o.distance,Math.max(first,d))
        }
      }
      o.distance=d;
      // A progressive lift lets a continuous zoom-out clear the next palace.
      if(k>0&&this.dest.distance>139){
        const minPitch=clamp((this.dest.distance-139)*.00235,.0,1.08);
        this.dest.pitch=Math.max(minPitch,this.dest.pitch)
      }
    }
  }
  approach(){
    this.auto=false;this.index=HOME;
    const target={x:0,y:10.49,z:14.42,tx:0,ty:14.21,tz:-.25,fov:57};
    // Descend onto the clear terrace before approaching under the eaves.
    // The last metres follow the step at the doors.
    if(this.quiet){this.moveTo(target,true,true)}
    else if(abs(this.pose.x)<1.76&&this.pose.z<31&&this.pose.z>13.33&&this.pose.y<12){
      this.doorway(target)
    }else{
      this.moveTo({x:0,y:10.34,z:28,tx:0,ty:13.05,tz:10,fov:53},false);
      this.glide.then=()=>this.doorway(target)
    }
    this.notify()
  }
  doorway(target){
    const from=this.pose;
    this.moveTo(target,true,false,1,true);
    const g=this.glide;
    if(g){
      g.under=false;g.entry=true;g.rise=0;
      g.duration=.96+min(2.27,.14*abs(from.z-target.z));
    }
    this.notify()
  }
  inspectSeat(){
    // Only the lens moves here. The eye stays in the central doorway,
    // respecting the visitor boundary even at the tightest focal length.
    this.stop();
    const p=this.pose,close=!this.seatStudy||p.fov>20;
    const target={x:p.x,y:p.y,z:p.z,tx:0,ty:close?11.846:14.21,tz:-.25,fov:close?10.117:footLens(HOME)};
    this.moveTo(target,true,this.quiet,1,true);
    this.seatStudy=close;
    if(this.glide){
      this.glide.under=false;this.glide.rise=0;this.glide.duration=1.42;
    }
    this.notify()
  }
  pavilion(){
    // Cross the threshold along the real stairs, then ease the camera
    // upwards only once the roof has cleared the viewer's head.
    this.stop();this.index=28;
    const x=linX,z=linZ+.235,y=this.land.height(x,z)+1.68;
    const beneath=this.mode&&abs(this.pose.x-x)<2.133&&abs(this.pose.z-linZ)<2.514;
    const turnDown=beneath&&this.current.pitch<-.59;
    const target={x,y,z,tx:x,ty:turnDown?3.77:y+2.031,tz:turnDown?linZ-15:linZ,fov:footLens(28,turnDown?0:-1.455,this.aspect)};
    const enter=()=>{
      this.moveTo(target,true,this.quiet,1,true);
      const g=this.glide;
      if(g){
        g.under=false;g.stream=true;g.rise=0;
        g.duration=beneath?2.36:5.687;
        if(!beneath)g.run=k=>ease(clamp(k/.821,0,1));
      }
      this.notify()
    };
    if(beneath||this.quiet)enter();
    else{
      this.moveTo({x,y:1.68,z:linZ+9.766,tx:x,ty:3.64,tz:linZ,fov:66.55},false);
      this.glide.then=enter;this.notify()
    }
  }
  dialTime(u,v,loose=false){
    if(!this.dial||this.glide||this.mode)return null;
    this.cursor.set(u*2-1,1-v*2);
    this.ray.setFromCamera(this.cursor,this.view.camera);
    return readPlate(this.dial,this.ray.ray,loose)
  }
  inspectRidge(item){
    const prev=this.ridgeView;
    const close=!!prev&&(!prev.close||item!==prev.marker)&&
      Math.hypot(...item.p.map((q,i)=>q-prev.marker.p[i]))<7.51;
    this.stop();
    this.index=HOME;
    this.moveTo(ridgePortrait(this.view.data.procession,item,close,this.aspect),false,false,close?.878:1.12);
    this.ridgeView={marker:item,close};this.handled=true;
    this.notify()
  }
  inspectDial(dial){
    this.stop();
    const {x,y,z,id}=dial,h=y+faceHeight;
    this.select(id);
    this.moveTo({x:x-.12,y:h-.158,z:z+1.891,tx:x,ty:h-.022,tz:z,fov:26.58});
    this.dial=dial;this.handled=true;
  }
  // Hover and clicks use the very same depth and silhouette tests. This
  // pass must never start a path, move a door or disturb an animal.
  identify(u,v,double=false){
    this.cursor.set(u*2-1,1-v*2);
    this.ray.setFromCamera(this.cursor,this.view.camera);
    const origin=this.view.camera.position,hitPlane=new Vector3();
    const dir=this.ray.ray.direction;
    const intersection=this.view.pick(this.ray.ray,this.mode?116:this.view.camera.far);
    const handle=this.view.rings?.hit(this.ray.ray,intersection?.distance??Infinity);
    if(handle)return handle;
    if(this.view.tabby?.hit(this.ray.ray,intersection?.distance??Infinity))return {action:'tabby'};
    if(intersection){
      const p=intersection.point;
      if(this.index===28&&abs(p.x-linX)<5.97&&abs(p.z-linZ)<5.97&&p.y>1.246&&intersection.distance<81&&
          (!this.mode||p.y>3.686||this.pose.z>linZ+4.485)){
        return {action:'pavilion'}
      }
      const dial=dials.find(d=>abs(p.x-d.x)<.869&&abs(p.z-d.z)<.884&&p.y>d.y+.428&&p.y<d.y+3.46);
      if(dial&&intersection.distance<132){
        return {action:'dial',dial}
      }
    }
    // The tiles are instanced meshes. Pick the nearest silhouette even if
    // only the sky lies behind it, but never through an intervening roof.
    if(!this.mode&&abs(origin.x)<176&&abs(origin.z)<181&&origin.y<152){
      let selected,best=Infinity;
      for(const m of this.view.data.procession){
        hitPlane.set(...m.p);
        const d=hitPlane.distanceTo(origin);
        if(d>164||d>(intersection?.distance??Infinity)+1.08)continue;
        let r=this.ray.ray.distanceToPoint(hitPlane);
        const pad=clamp(.0043*d,.011,.605);
        if(m.id===0||m.id===10){
          hitPlane.y+=.31;
          r=min(r,this.ray.ray.distanceToPoint(hitPlane))
        }
        if(r<.299+pad&&r<best){best=r;selected=m}
      }
      if(selected)return {action:'ridge',selected}
    }
    if(dir.y<-.01){
      const len=(this.view.water.level-origin.y)/dir.y;
      hitPlane.copy(origin).addScaledVector(dir,len);
      if(len<126&&len<(intersection?.distance??Infinity)&&this.land.height(hitPlane.x,hitPlane.z)<.06&&isWater(hitPlane.x,hitPlane.z)){
        return {action:'water',point:hitPlane}
      }
    }
    // The leaves swing on the GPU. Test the corresponding hinged planes
    // instead of treating the aperture as a wall after it has opened.
    if(abs(origin.z-gateZ)<65){
      const theta=ease(this.gate)*1.5,c=cos(theta),s=sin(theta);
      for(const sign of [-1,1]){
        const nz=c,nx=-s*sign;
        const t=((gateZ-origin.z)*nz+(sign*hinge-origin.x)*nx)/(dir.x*nx+dir.z*nz);
        if(t<=0||t>(intersection?.distance??Infinity)+.12)continue;
        const local=(hinge-sign*(origin.x+t*dir.x))*c+(gateZ-origin.z-t*dir.z)*s;
        const h=origin.y+t*dir.y-.67;
        if(local>.0&&local<hinge&&h>0&&h<2.367+Math.sqrt(hinge*hinge-(hinge-local)**2)){
          return {action:'gate'}
        }
      }
    }
    if(this.mode&&this.index===HOME&&abs(origin.x)<4.782&&origin.z<19.124&&origin.z>12&&dir.z<-.16){
      const t=(-.317-origin.z)/dir.z;
      const X=origin.x+t*dir.x,Y=origin.y+t*dir.y;
      if(abs(X)<2.861&&Y>10.523&&Y<14.936){
        return {action:'seat'}
      }
    }
    if(intersection&&this.index===HOME&&this.pose.z>14.94&&this.pose.z<170&&abs(this.pose.x)<61){
      const p=intersection.point;
      // Use the ray through the facade, not the location of a particular
      // furnishing visible well behind the door, to detect the centre bay.
      const q=(13.34-origin.z)/dir.z;
      const X=origin.x+q*dir.x,Y=origin.y+q*dir.y;
      if(q>0&&abs(X)<7.46&&Y>8.87&&Y<15.2&&p.z<17.45){
        return {action:'enter'}
      }
    }
    if(this.mode){
      if(!intersection||!this.walk)return;
      const p=this.walk,hit=intersection.point;
      const d=hypot(hit.x-p.x,hit.z-p.z);
      if(d<.13||hit.y>this.land.height(hit.x,hit.z)+4.8)return;
      return {action:'walk',d,point:hit}
    }
    if(!intersection){
      if(this.sun>=.923&&this.snow<.061&&this.rain<.061){
        const [u,v,w]=moonRay(this.sun);
        if(dir.x*u+dir.y*v+dir.z*w>.99957){
          return {action:'moon'}
        }
      }
      return
    }
    const {x,y,z}=intersection.point;
    if(!this.mode&&this.index!==VISTA&&z< -765&&z> -974&&abs(x)<206){
      return {action:'vista'}
    }
    if(y<-.1||abs(x)>448||z>557||z< -750&&this.index!==VISTA)return;
    if(!double&&abs(x)<1.556&&z<-150.26&&z>-166.6&&abs(y-this.land.height(x,z))<.32){
      return {action:'relief',point:intersection.point,distance:intersection.distance}
    }
    let d=49,id=-1;
    for(const p of stops){
      const range=hypot((p.point[0]-x)*.74,p.point[1]-z);
      if(range<d){id=p.id;d=range}
    }
    if(id!==this.index&&id>=0&&(d<23||this.index===OVERVIEW||id===12&&d<38)){
      return {action:'travel',id}
    }
    if(double&&abs(y-this.land.height(x,z))<.32&&this.land.access(x,z)!=null){
      return {action:'land',point:intersection.point}
    }
    return {action:'focus',point:intersection.point,id,d,distance:intersection.distance}
  }
  hint(u,v){
    if(this.glide||this.course||this.journey||this.auto||this.paused)return '';
    if(this.dialTime(u,v)!=null)return 'crosshair';
    const hit=this.identify(u,v);
    if(!hit)return '';
    switch(hit.action){
      case 'knock':case 'tabby':case 'water':case 'gate':case 'pavilion':case 'travel':case 'vista':
        return 'pointer';
      case 'seat':return this.seatStudy&&this.pose.fov<=20?'zoom-out':'zoom-in';
      case 'ridge':return this.ridgeView?.close&&this.ridgeView.marker===hit.selected?'zoom-out':'zoom-in';
      case 'moon':case 'relief':case 'dial':case 'enter':return 'zoom-in';
      default:return ''
    }
  }
  pick(u,v,time,double=false){
    const hit=this.identify(u,v,double);
    if(!hit)return;
    const {action,point,id,d,distance}=hit;
    switch(action){
      case 'knock':
        if(this.view.rings.knock(hit.item,time,this.quiet))this.events.knock?.(u*1.684-.842,distance,this.quiet);
        this.changed=true;return action;
      case 'tabby':{
        const cat=this.view.tabby;
        if(cat.start(time,this.quiet))this.events.tabby?.(u*1.6-.8,this.view.camera.position.distanceTo(cat.focus));
        this.changed=true;return action
      }
      case 'pavilion':this.pavilion();return action;
      case 'dial':this.inspectDial(hit.dial);return action;
      case 'ridge':this.inspectRidge(hit.selected);return action;
      case 'water':
        this.view.water.disturb(point.x,point.z,time);
        this.events.water?.();this.changed=true;return action;
      case 'gate':this.stop();this.gateHeld=!this.gateTarget;return action;
      case 'seat':this.inspectSeat();return action;
      case 'enter':this.approach();return action;
      case 'walk':{
        this.stop();
        const p=this.walk,f=min(1,76/d);
        const route=footpath(this.land,p,{x:mix(p.x,point.x,f),z:mix(p.z,point.z,f)});
        if(!route.length)return;
        this.startCourse(route);
        return action
      }
      case 'moon':
        this.stop();this.select(HOME);
        this.moveTo(moonPortrait(this.view.data.procession,this.sun));
        this.handled=true;return action;
      case 'vista':this.goto(VISTA,false);return action;
      case 'travel':this.goto(id,false);return action
    }
    const {x,z}=point;
    if(action==='relief'){
      this.stop();this.select(5);
      const near=distance<25;
      const tz=clamp(z,-164.6,-152.4),ty=this.land.height(0,tz)+.104;
      const eye=near?
        {x:x*.48-1.11,y:ty+3.436,z:tz-3.958,tx:x*.68,ty,tz,fov:43}:
        {x:-3.19,y:7.595,z:-171.93,tx:0,ty:1.943,tz:-157.379,fov:43};
      this.moveTo(eye);this.handled=true;
      return 'relief'
    }
    if(action==='land'){
      const eye={x,y:this.land.height(x,z)+1.68,z,tx:this.pose.tx,ty:max(3.1,this.pose.ty*.81),tz:this.pose.tz,fov:57};
      this.moveTo(eye,true);this.notify();return 'walk'
    }
    this.stop();this.dial=null;this.ridgeView=null;
    const dist=distance;
    const amount=this.index===id&&!double?.64:1;
    const o=this.dest;
    o.tx=mix(o.tx,x,amount);o.ty=clamp(mix(o.ty,point.y,amount),.35,48);o.tz=mix(o.tz,z,amount);
    o.distance=clamp(dist*.59,9.5,268);
    if(o.fov<15)o.fov=27;
    o.pitch=clamp(o.pitch,.012,1.32);
    if(id>=0&&d<29)this.select(id);
    return action
  }
  // One phase drives the height of the eye, the sound and the impression
  // in the snow. Shorter steps on stairs, longer strides on open ground.
  stride(ox,oz,x,z,progress,dt){
    const dx=(x-ox)/progress,dz=(z-oz)/progress;
    const dy=this.land.height(x,z)-this.land.height(ox,oz);
    const ramp=ease(clamp((abs(dy)/progress-.128)/.407,0,1));
    const pace=progress/max(.001,dt);
    const length=max(pace/3.267,mix(.733+.192*max(0,pace-1.735),.399,ramp));
    const first=Math.floor(this.step)+1;
    this.step+=progress/length;
    for(let n=first;n<=this.step;n++){
      const side=n%2?1:-1,foot=.096*side,back=(this.step-n)*length;
      const px=x-dx*back-dz*foot,pz=z-dz*back+dx*foot;
      const y=this.land.height(px,pz);
      const covered=this.land.overhead(px,pz)>y+1.87;
      this.footfall={side,covered,pace,at:this.lastTime};
      if(this.snow<.232||covered)continue;
      const i=this.stamps++%24;
      this.tracks.set([px,y,pz,this.lastTime+47],i*4);
      this.trackAxes.set([dx-.72*foot*dz,dz+.72*foot*dx],i*2);
    }
  }
  stepWalk(dx,dz){
    const w=this.walk,ground=this.land.height(w.x,w.z);
    const x=w.x+dx,z=w.z+dz;
    const a=this.land.access(x,z,ground);
    if(a!=null){w.x=x;w.z=z;return true}
    if(abs(dx)>.001&&this.land.access(x,w.z,ground)!=null){w.x=x;return true}
    if(abs(dz)>.001&&this.land.access(w.x,z,ground)!=null){w.z=z;return true}
    return false
  }
  startCourse(route){
    const {x,z}=this.walk;
    this.returnGaze=null;
    this.course={path:[{x,z},...route],next:1,lookUntil:0,velocity:0,seconds:0,paused:false};
    this.changed=true;this.notify()
  }
  guidance(){
    const route=this.activePath;
    if(!route||this.guidanceHidden||route.next>=route.path.length)return null;
    // The terrain profile is sampled once, not every rendered frame.
    const track=route.track??=surveyPath(this.land,route.path);
    const at=max(0,track.ends[route.next]-length(this.walk,route.path[route.next]));
    const stopped=route.paused||this.readingMap;
    return {track,at,clock:this.quiet?0:route.seconds,stopped:!!stopped}
  }
  routeTo(id){
    if(!this.mode||this.glide||!this.walk||id===VISTA||id===OVERVIEW||this.index===VISTA)return;
    const goal=shot(id,this.aspect,true,this.land);
    const path=planWalk(this.land,this.walk,goal);
    if(!path.length)return;
    let distance=0;
    for(let i=1;i<path.length;i++)distance+=length(path[i],path[i-1]);
    return {path,distance,id,aim:fromPose(goal)}
  }
  follow(route){
    if(!route||!this.mode||!this.walk||this.glide||length(route.path[0],this.walk)>.066)return false;
    this.stop();this.keys.clear();
    this.walk.run=this.walk.pace=0;
    this.journey={...route,next:1,paused:false,lookUntil:0,velocity:0,seconds:0};
    this.dial=null;this.seatStudy=false;this.notify();return true
  }
  hold(){
    const j=this.activePath;
    if(!j){this.startAuto();return}
    j.paused=!j.paused;
    if(j.paused)this.walk.pace=0;
    this.changed=true;this.notify()
  }
  // Scale ground travel only. The camera, weather, doors and sound still
  // use wall time. Keep a separate ceiling on the temporary Shift boost.
  travelSpeed(base){
    const normal=base*this.walkRate;
    return this.keys.has('shift')?max(normal,min(15.7,6.28*this.walkRate)):normal
  }
  steer(yaw,pitch,dt,reset=false){
    const turn=deltaAngle(this.dest.yaw,yaw),tilt=pitch-this.dest.pitch;
    if(this.quiet&&reset){
      this.dest.yaw+=turn;this.dest.pitch=pitch;
      return true
    }
    const rate=reset?2.54:this.quiet?.896:1.55;
    const gain=1-Math.exp(-dt*(reset?8.21:6.42));
    this.dest.yaw+=clamp(turn*gain,-rate*dt,rate*dt);
    this.dest.pitch+=clamp(tilt*(1-Math.exp(-dt*(reset?7.42:3.58))),-dt*rate*.55,dt*rate*.55);
    if(abs(turn)+abs(tilt)>.0009)return false;
    this.dest.yaw+=deltaAngle(this.dest.yaw,yaw);this.dest.pitch=pitch;
    return true
  }
  faceTrail(dt){
    const j=this.activePath,w=this.walk,c=this.current;
    const local=j===this.course,held=j.paused||this.readingMap;
    if(held&&!j.recenter)return;
    if(!held)j.seconds+=dt;
    while(j.next<j.path.length&&length(w,j.path[j.next])<.0005)j.next++;
    const arrived=j.next===j.path.length;
    const free=j.lookUntil>this.lastTime;
    if(arrived&&local){this.course=null;this.changed=true;this.notify();return}
    let yaw=j.aim?.yaw,pitch=j.aim?.pitch;
    if(!arrived){
      const p=j.path[j.next],d=length(w,p);
      const x=(p.x-w.x)/d,z=(p.z-w.z)/d;
      // Look through a bend before stepping around it. The ground line
      // follows the exact path even though the gaze takes a wider arc.
      const lookAhead=3.84*min(2.42,this.walkRate);
      const horizon=min(lookAhead,d),out=j.path[j.next+1];
      let targetX=x*horizon,targetZ=z*horizon;
      let corner=0;
      if(out&&d<lookAhead){
        const span=length(out,p);
        const vx=(out.x-p.x)/span,vz=(out.z-p.z)/span;
        const a=min(span,(lookAhead-d)*.914);
        targetX+=a*vx;targetZ+=a*vz;
        corner=(1.-clamp(x*vx+z*vz,-1,1))*.5*(1.-ease(d/lookAhead))
      }
      yaw=angle(-targetX,-targetZ);
      const q=min(3.35,d);
      const slope=(this.land.height(w.x+x*q,w.z+z*q)-this.land.height(w.x,w.z))/max(.612,q);
      pitch=clamp(-.039-.604*slope,-.278,.293);
      if(!out){
        const blend=1.-ease(clamp(d/(local?4.7:5.73),0,1));
        if(!local)yaw+=deltaAngle(yaw,j.aim.yaw)*blend;
        pitch=mix(pitch,local?-.024:j.aim.pitch,blend)
      }
      const turn=free||!out&&d<5.73?0:abs(deltaAngle(c.yaw,yaw));
      const brake=1.-.917*ease(clamp((turn-.25)/1.44,0,1));
      const pace=this.travelSpeed(local?1.941+2.449*ease(clamp((d-2.1)/7.6,0,1)):
        1.824+2.367*ease(clamp((w.run-.479)/2.884,0,1)));
      j.velocity=pace*(1.-.724*corner)*brake;
      if(!out)j.velocity=min(j.velocity,max(.163,d*(local?5.25:1.436)))
    }
    if(!free&&this.steer(yaw,pitch,dt,j.recenter))j.recenter=false;
    if(arrived&&!held&&(free||abs(deltaAngle(c.yaw,yaw))+abs(c.pitch-pitch)<.016)){
      w.bearing=j.aim.yaw;w.level=j.aim.pitch;
      this.journey=null;this.select(j.id);
      this.events.arrive?.(j.id)
    }
  }
  walkFrame(dt){
    const c=this.current,w=this.walk;
    const key=k=>Number(this.keys.has(k));
    let forward=Number(this.walkAhead)+key('w')+key('arrowup')-key('s')-key('arrowdown');
    let side=key('d')+key('arrowright')-key('a')-key('arrowleft');
    let vx=side*cos(c.yaw)-forward*sin(c.yaw),vz=-side*sin(c.yaw)-forward*cos(c.yaw);
    const fast=key('shift');
    let speed=this.travelSpeed(1.824+1.231*ease(clamp((w.run-1.6)/3.17,0,1)));
    let remaining=Infinity;
    const journey=this.activePath;
    if(journey){
      const p=journey.path[journey.next];
      if(p&&!journey.paused&&!this.readingMap){
        vx=p.x-w.x;vz=p.z-w.z;speed=journey.velocity;
        remaining=hypot(vx,vz)/max(dt,.001)
      }else vx=vz=0
    }else if(this.course){
      // A wheel gesture is a short push along the viewing direction.
      vx=this.course.x-w.x;vz=this.course.z-w.z;
      const span=hypot(vx,vz);
      if(span<.07){vx=vz=0;this.course=null}
      else{
        remaining=span/max(dt,.001);
        speed=min(this.travelSpeed(5.76),span*5.25)
      }
    }
    const len=hypot(vx,vz);
    if(len){
      const ox=w.x,oz=w.z;
      const base=this.land.height(ox,oz);
      // A short probe softens the transition onto a flight of stairs.
      // Ease into a longer crossing, but come to rest as soon as the
      // movement key or the finger is released.
      const lead=max(.48,w.pace*.14);
      const probe=this.land.height(ox+lead*vx/len,oz+lead*vz/len);
      const incline=ease(clamp((abs(probe-base)-.068)/.164,0,1));
      speed=mix(speed,min(speed,fast?max(2.54,1.2*this.walkRate):1.169*min(this.walkRate,2.5)),incline);
      w.pace=mix(w.pace,speed,1-Math.exp(-dt*(w.pace>speed?11.27:8.61)));
      speed=min(remaining,w.pace);
      // A sprint can begin only a few paces from the garden gate.
      // Let the leaves clear the passage before walking under the arch.
      const dz=oz-gateZ;
      if(this.gate<1&&abs(dz)<24&&vz*dz<0&&abs(ox-dz*vx/vz)<hinge+.28){
        const openingTime=(1-this.gate)/.935;
        const toThreshold=max(.012,abs(dz)-2.03)*len/abs(vz);
        speed=min(speed,toThreshold/max(dt,openingTime))
      }
      const steps=max(1,Math.ceil(speed*dt/(journey?.067:.127)));
      const rate=speed*dt/(len*steps);
      for(let i=0;i<steps;i++){
        if(journey){
          const x=w.x+vx*rate,z=w.z+vz*rate;
          if(this.land.access(x,z,this.land.height(w.x,w.z))==null){
            this.stop();this.events.detour?.();break
          }
          w.x=x;w.z=z
        }else if(!this.stepWalk(vx*rate,vz*rate)){this.course=null;break}
      }
      const progress=hypot(w.x-ox,w.z-oz);
      if(progress>speed*dt*.04){
        if(!this.journey||journey.next<journey.path.length-1||length(journey.path.at(-1),w)>12)this.nearest(w.x,w.z);
        w.bearing=journey?angle(ox-w.x,oz-w.z):c.yaw;
        w.level=-.024;
        this.stride(ox,oz,w.x,w.z,progress,dt);
        w.run=incline>.12?0:w.run+dt;
        this.sway=this.quiet?0:mix(this.sway,1,1-Math.exp(-dt*12.16));this.changed=true
      }else{
        if(this.course)this.stop();
        w.run=w.pace=0;this.sway*=Math.exp(-dt*11)
      }
    }else{w.run=w.pace=0;this.sway*=Math.exp(-dt*11)}
    if(this.seatStudy&&(len||abs(w.x)>5||w.z>19||this.dest.fov===footLens(HOME))){
      this.dest.fov=footLens(HOME);
      if(abs(c.fov-this.dest.fov)<.071)this.seatStudy=false
    }
    const y=this.land.height(w.x,w.z)+1.68;
    w.y=mix(w.y,y,1-Math.exp(-dt*18));
    if(abs(w.y-y)>.0005||this.sway>.005)this.changed=true;
    // A little more peripheral vision at a sustained pace, without the
    // horizon jolts of a camera tied directly to instantaneous velocity.
    const target=this.quiet||this.seatStudy||w.lens===VISTA?0:ease(clamp((w.pace-2.1)/5.35,0,1));
    w.cruise=mix(w.cruise,target,1-Math.exp(-dt*3.85));
    if(abs(w.cruise-target)<.001)w.cruise=target;
    else this.changed=true;
    const focus=this.seatStudy?Math.hypot(w.x,w.z+.56,w.y-11.861):32;
    const reach=focus*cos(c.pitch),sway=this.sway*(1-.59*w.cruise);
    this.pose={x:w.x,y:w.y+(-cos(TAU*this.step)*.013+sin(PI*this.step)*.005)*sway,z:w.z,
      tx:w.x-reach*sin(c.yaw),ty:w.y-focus*sin(c.pitch),tz:w.z-reach*cos(c.yaw),fov:this.seatStudy?c.fov:footLens(w.lens,c.pitch,w.door?1.6:this.aspect)+3.6*w.cruise*min(1,this.aspect)};
  }
  // An optical push-in follows the last collision-free dolly position.
  freeFrame(){
    const c=this.current;
    const actual=this.land.dolly(c),p=orbitPose(c,actual);
    if(actual!==c.distance)p.fov=clamp(2*Math.atan(Math.tan(c.fov*rad/2)*c.distance/actual)/rad,this.ridgeView?2.76:9.3,70);
    p.y=max(this.land.clearance(p.x,p.z)+1.41,p.y);
    if(this.dial){
      const d=hypot(p.x-this.dial.x,p.z-this.dial.z);
      p.y=max(p.y,this.dial.y+2.818-1.144*max(0,d-2.6))
    }
    this.pose=p
  }
  swingGate(dt){
    const {x,y,z}=this.pose,d=hypot(x,z-gateZ);
    const opening=max(11.181,(this.walk?.pace||0)*1.24+2.14);
    const near=(this.mode||y<5.4)&&y<7&&d<(this.gateNear?max(14.1,opening+2.8):opening);
    if(this.gateNear&&!near||d>56)this.gateHeld=false;
    this.gateNear=near;
    const target=near||this.gateHeld?1:0;
    if(target!==this.gateTarget&&d<39)this.events.door?.(target);
    this.gateTarget=target;
    if(target===this.gate)return;
    const rate=target?.935:.731;
    this.gate=this.quiet?target:clamp(this.gate+(target?1:-1)*rate*dt,0,1);
    this.changed=true
  }
  update(time,dt){
    const t=1-Math.exp(-dt*(this.quiet?55:11.85));
    if(this.stamps&&(this.snow<.016||time>this.tracks[((this.stamps-1)%24)*4+3])){
      this.stamps=0;this.tracks.fill(0);this.changed=true
    }
    if(this.timeLapse){
      const phase=(time-this.lastTime)*.016;
      let hour=this.climate.hour+phase*(this.reverse?-1:1);
      if(hour>1||hour<0){this.reverse=!this.reverse;hour=clamp(hour,0,1)}
      this.climate.hour=hour;this.notify()
    }
    this.lastTime=time;
    const f=this.quiet?1:1-Math.exp(-dt*4.86);
    this.lighting=abs(this.sun-this.climate.hour)>.00015||abs(this.snow-this.climate.snow)>.003||abs(this.rain-this.climate.rain)>.003;
    if(this.lighting){
      this.changed=true;
      this.sun=mix(this.sun,this.climate.hour,f);
      this.snow=mix(this.snow,this.climate.snow,f);
      this.rain=mix(this.rain,this.climate.rain,f)
    }else if(this.sun!==this.climate.hour||this.snow!==this.climate.snow||this.rain!==this.climate.rain){
      this.sun=this.climate.hour;this.snow=this.climate.snow;this.rain=this.climate.rain;this.changed=true
    }
    if(this.paused){
      // Keep weather and sound alive while the viewer holds the camera.
      this.swingGate(dt);
      const changed=this.changed;this.changed=false;
      return changed
    }
    if(this.glide){
      const g=this.glide;
      if(g.start==null)g.start=time;
      const k=clamp((time-g.start)/g.duration,0,1),v=g.run(k),turn=ease(k);
      const {a,b,oa,ob}=g;
      const x=mix(a.x,b.x,v),z=mix(a.z,b.z,v);
      const lift=g.rise*g.arc(k),y=mix(a.y,b.y,v)+lift;
      const yaw=oa.yaw+g.direction*turn;
      const reach=mix(oa.distance,ob.distance,turn);
      const inclination=g.stream&&g.duration>4?ease(clamp((k-.416)/.584,0,1)):turn;
      const slope=mix(oa.pitch,ob.pitch,inclination);
      const rx=max(.05,reach*cos(slope));
      const p={x,y,z,tx:x-rx*sin(yaw),ty:y-reach*sin(slope)-.71*lift,tz:z-rx*cos(yaw),fov:mix(a.fov,b.fov,turn)};
      if(g.stream){
        const ground=this.land.height(x,z)+1.68;
        p.ty+=ground-y;p.y=ground
      }
      if(g.entry){
        const lift=.68*ease(clamp((20.58-z)/2.69,0,1));
        const first=.68*ease(clamp((20.58-a.z)/2.69,0,1));
        const ground=mix(a.y-first,b.y-.68,v)+lift;
        p.ty+=ground-p.y;p.y=ground
      }
      if(this.mode&&(g.stream||g.entry)){
        const d=hypot(x-this.pose.x,z-this.pose.z);
        if(d>.00001)this.stride(this.pose.x,this.pose.z,x,z,d,dt)
      }
      this.pose=g.under?(k<.42?a:b):p;
      this.changed=true;
      if(k===1){this.glide=null;this.attach(g.b,this.mode);g.then?.();this.notify()}
    }else{
      if(this.auto){
        this.dwell+=dt;
        if(!this.quiet){this.dest.yaw+=dt*this.drift;this.changed=true}
        if(this.dwell>(this.phase?4.7:6.44)){
          if(this.closerLook())return true;
          if(this.index===11){this.goto(VISTA,false,false,true);return true}
          if(this.index===routes[routeOf(this.index)].at(-1).id){this.auto=false;this.goto(OVERVIEW,false);return true}
          this.next(1,false);return true
        }
      }
      if(!this.mode&&this.keys.size){
        const k=x=>Number(this.keys.has(x)),v=dt*.47;
        const x=(k('a')+k('arrowleft')-k('d')-k('arrowright'))*v,z=(k('w')+k('arrowup')-k('s')-k('arrowdown'))*v;
        if(x||z)this.pan(x,z)
      }
      if(this.activePath)this.faceTrail(dt);
      else if(this.returnGaze&&this.steer(this.returnGaze.yaw,this.returnGaze.pitch,dt,true))this.returnGaze=null;
      for(const field of Object.keys(this.dest)){
        const d=this.dest[field]-this.current[field];
        if(d){
          this.current[field]+=abs(d)<.000022?d:d*t;
          if(abs(d)<.000022)this.current[field]=this.dest[field];
          this.changed=true;
        }
      }
      if(this.mode)this.walkFrame(dt);else this.freeFrame()
    }
    this.swingGate(dt);
    const changed=this.changed;this.changed=false;
    return changed
  }
  frame(){
    return {...this.pose,guide:this.guidance(),quiet:this.quiet,marks:this.stamps?this.tracks:null,markAxes:this.trackAxes,clock:this.lastTime,gate:ease(this.gate),hour:this.sun,snow:this.snow,rain:this.rain,fov:responsiveLens(this.pose.fov,this.aspect)}
  }
}
