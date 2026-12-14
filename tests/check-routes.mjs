import {moonRay,latitude,solarHour,solarPosition,daylightAt,readPlate,dials,faceHeight,sunset} from '../src/solar.js';
import {shoals,advance,rippleThrough} from '../src/shoals.js';
import {makeCity,stream,isWater} from '../src/city.js';
import {Rig,responsiveLens,places,deltaAngle,OVERVIEW,HOME,WALK_RATES} from '../src/navigation.js';
import {crossings,riverLine,inChannel} from '../src/waterways.js';
import {gateZ} from '../src/orchard.js';
import {footpath} from '../src/footpath.js';
import * as T from 'three';
import assert from 'node:assert/strict';

// Project the real shadow vector in world coordinates and read it back
// on the lower face, once for every minute of direct light.
const north=new T.Vector3(0,Math.sin(latitude),-Math.cos(latitude));
assert.equal(solarHour(.43),12);
for(let minute=60*7+8;minute<=Math.floor(60*solarHour(sunset));minute++){
  const t=daylightAt(minute/60),sun=solarPosition(t,new T.Vector3());
  assert.ok(Math.abs(solarHour(t)*60-minute)<1e-6&&sun.y>=0&&sun.dot(north)<0);
  const tangent=sun.clone().projectOnPlane(north).normalize().multiplyScalar(-.287);
  for(const d of dials){
    const c=new T.Vector3(d.x,d.y+faceHeight,d.z);
    const surface=c.add(tangent).addScaledVector(north,-.0425);
    const eye=new T.Vector3(d.x-.25,d.y+faceHeight-.208,d.z+1.79);
    const ray=new T.Ray(eye,surface.sub(eye).normalize());
    const time=readPlate(d,ray);
    assert.ok(time!=null&&Math.abs(time-t)<1e-6,'dial mismatch at '+minute)
  }
}
const data={scene:new T.Scene(),material:new T.MeshBasicMaterial()};
makeCity(data);
const rig=new Rig({data,camera:{aspect:1.55}},{});
const land=rig.land;
// The centre stone has a slight camber, continuing beneath a walking eye.
for(const z of [62.22,107.473,160.8]){
  assert.ok(Math.abs((land.height(0,z)-land.height(1.1,z))-.03)<.00001);
  assert.ok(land.access(0,z)!=null&&land.access(-1.699,z)!=null);
  for(let i=1;i<=27;i++){
    const x=i*.121;
    assert.equal(land.height(x,z),land.height(-x,z));
    assert.ok(land.height(x,z)<land.height(x-.121,z))
  }
}
assert.equal(land.access(6.02,62.1),null,'cannot walk into a tripod');
const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);
const pitch=p=>Math.atan2(p.y-p.ty,Math.hypot(p.x-p.tx,p.z-p.tz));
// Walk a straight, level stretch of the central causeway. All inputs should
// cover the selected multiple of their original distance in the same time.
{
  const r=new Rig({data,camera:{aspect:1.6}},{});
  assert.equal(r.walkRate,1.5);
  assert.deepEqual(WALK_RATES,[1,1.5,2,2.5,3]);
  const metres=(kind,rate,boost=false)=>{
    r.keys.clear();
    r.walkAhead=kind==='touch';
    r.walkRate=rate;
    r.moveTo({x:0,z:132,y:1.68,tx:0,tz:10,ty:1.68,fov:57},true,true);
    if(kind==='keys')r.keys.add('w');
    if(kind==='click')r.startCourse([{x:0,z:76}]);
    if(kind==='path')assert.ok(r.follow({id:HOME,path:[{x:0,z:132},{x:0,z:76}],distance:56,aim:{yaw:0,pitch:0}}));
    if(boost)r.keys.add('shift');
    for(let i=1;i<=180;i++)r.update(i/60,1/60);
    const distance=132-r.pose.z;
    if(kind==='keys'||kind==='touch'){
      r.walkAhead=false;r.keys.clear();r.update(181/60,1/60);
      assert.equal(132-r.pose.z,distance,'release must stop movement')
    }
    return distance
  };
  // A wheel gesture covers the same short distance at each setting, but
  // reaches its mark sooner. Never lengthen an already requested step.
  let previous=Infinity;
  for(const rate of WALK_RATES){
    r.walkRate=rate;
    r.moveTo({x:0,z:132,y:1.68,tx:0,tz:10,ty:1.68,fov:57},true,true);
    r.zoom(-120);
    let ticks=0;
    while(r.course&&ticks<150)r.update(++ticks/60,1/60);
    assert.ok(!r.course&&Math.abs(r.walk.z-126)<.071&&ticks<previous,'wheel advance at '+rate+'×');
    previous=ticks
  }
  // The door must clear a short run-up even on the first frame after a
  // switch to 3×. Exercise approach from either side at different frame rates.
  for(const offset of [-9,-5,5,10.5,12.5])for(const dt of [1/60,1/24,.075,.12])for(const boost of [false,true]){
    r.walkRate=3;r.gate=0;r.gateNear=false;r.gateTarget=0;r.keys.clear();
    const z=gateZ+offset,tz=gateZ-Math.sign(offset)*9;
    const goal={x:0,z:tz};
    r.moveTo({x:0,z,y:r.land.height(0,z)+1.68,tx:0,tz,ty:2,fov:57},true,true);
    r.startCourse([goal]);
    if(boost)r.keys.add('shift');
    for(let i=0;i<800&&r.course;i++){
      r.update(r.lastTime+dt,dt);
      if(Math.abs(r.walk.z-gateZ)<1.9)assert.ok(r.gate>.98,'fast approach reached a closing leaf')
    }
    assert.ok(!r.course&&Math.abs(r.walk.z-tz)<.001,'short walk through garden gate')
  }
  for(const kind of ['keys','touch','click','path']){
    const base=metres(kind,1);
    assert.ok(base>4,kind+' stationary');
    for(const rate of WALK_RATES){
      const current=metres(kind,rate);
      assert.ok(Math.abs(current-base*rate)<.01,kind+' at '+rate+'× moved '+current+' vs '+base);
      assert.ok(metres(kind,rate,true)>current,'Shift boost at '+rate+'×')
    }
  }
}
const ctr={flights:0,walks:0,frames:0,orbits:0};
console.log('Scene',data.tris,'triangles in',data.chunks.length,'chunks');
assert.equal(data.outlets.length,1142,'three-terrace spouts');
assert.equal(new Set(data.outlets.map(p=>p.slice(0,3).join(','))).size,1142);
for(const [x,y,z,drop,dx,dz,open] of data.outlets){
  if(open)for(const offset of [.151,.513,.807]){
    assert.ok(Math.abs(land.height(x+dx*offset,z+dz*offset)-(y-drop))<.122,'water hits solid stone')
  }
  assert.ok(Math.abs(Math.hypot(dx,dz)-1)<1e-4);
  assert.ok(Math.min(...[0,2.77,5.32].map(h=>Math.abs(y-drop-h-.019)))<.001,'spout drop height')
}
const geometries=new Set();
for(const mesh of data.chunks)for(const g of [mesh.geometry,mesh.userData.lod?.close,mesh.userData.lod?.far]){
  if(!g)continue;
  if(geometries.has(g))continue;
  geometries.add(g);
  assert.ok(Number.isFinite(g.boundingSphere.radius));
  for(const attrib of [g.attributes.position,g.attributes.uv]){
    for(const n of attrib.array)if(!Number.isFinite(n))assert.fail('nonfinite vertex attribute');
  }
  if(g.attributes.uv.isFloat16BufferAttribute){
    for(const n of g.attributes.uv.array)if((n&0x7c00)===0x7c00)assert.fail('nonfinite half-precision UV');
  }
  const channels=g.attributes.surf?.array;
  for(let i=3;i<channels?.length;i+=4)if(channels[i]<0||channels[i]>126)assert.fail('unknown material id');
  for(const v of g.index.array)if(v>=g.attributes.position.count)assert.fail('mesh index outside geometry');
}
for(const p of places){
  const [x,z]=p.walk;
  assert.notEqual(land.access(x,z),null,p.name+' walk entry');
  rig.goto(p.id,false,true);rig.update(0,.01);
  const c=rig.pose;
  assert.ok(Math.hypot(c.x-p.view[0],c.y-p.view[1],c.z-p.view[2])<.08,p.name+' camera displacement')
}
for(const walk of [false,true])for(const a of places)for(const b of places){
  if(walk&&(a.id===OVERVIEW||b.id===OVERVIEW))continue;
  rig.goto(a.id,walk,true);rig.goto(b.id,walk,false);
  const name=[a.name,b.name,walk?'on foot':'elevated'].join(' / ');
  let yaw=rig.heading,prev=rig.pose;
  const dt=1/60;
  for(let t=0;t<6.2&&rig.glide;t+=dt){
    rig.update(t,dt);
    const p=rig.pose;
    assert.ok(Math.abs(deltaAngle(yaw,rig.heading))<.052,name+' yaw jump');
    assert.ok(Math.abs(pitch(p)-pitch(prev))<.052,name+' pitch jump');
    assert.ok(p.y>=land.overhead(p.x,p.z,.25)+.097,name+' obstruction');
    prev=p;yaw=rig.heading;ctr.frames++;
  }
  assert.equal(rig.glide,null,name+' did not arrive');ctr.flights++
}
for(const stop of places){
  rig.goto(stop.id,false,true);
  const start={...rig.current};
  for(const [distance,pitch] of [[start.distance,start.pitch],[15,0],[32,.36],[50,.035],[76,.24],[110,.07],[120,.01],[150,.1],[27,-.23]]){
    let prev=null;
    for(let i=0;i<=720;i++){
      rig.current={...start,yaw:i*Math.PI/360,pitch,distance};
      rig.freeFrame();
      const p=rig.pose;
      assert.ok(!prev||dist(prev,p)<4,stop.name+' abrupt orbit');
      assert.ok(p.y>=land.height(p.x,p.z)+1&&p.y>land.overhead(p.x,p.z,.1),stop.name+' blocked orbit');
      prev=p;
      ctr.frames++;
    }
    ctr.orbits++
  }
}
function passage(axis,start,end,lateral=false){
  const n=Math.ceil(Math.abs(end-start)/.085);
  let y;
  for(let i=0;i<=n;i++){
    const t=start+(end-start)*i/n,x=lateral?t:axis,z=lateral?axis:t;
    y=land.access(x,z,y);
    assert.notEqual(y,null,'blocked at '+x+', '+z)
  }
  ctr.walks++
}
// Every span of the continuous water course has a walkable crown.
for(let [x,z,w,d,a] of crossings){
  const u=a?x:z;
  passage(a?z:x,u-d/2-.75,u+d/2+.75,!!a)
}
for(let [x,z] of riverLine)assert.ok(inChannel(x,z)||Math.abs(z+624)<.01||Math.abs(z-326)<.01,'river disconnected at '+x+' '+z);
passage(-243.6,-120,-206.81);
passage(-292.4,-34.118,-67.832);
passage(0,445,13.8);
const exposedRun=Math.sqrt(16.57**2-2.77**2);
assert.ok(Math.abs(land.height(0,-160)-(1-9.74/exposedRun)*2.77)<.01,'incorrect gradient of Baohe carving');
passage(2.46,-177,-138.5);
for(const s of [-1,1]){
  passage(199*s,219,168.24);
  passage(199*s,167.29,156.377);
  passage((199+24.616)*s,185.8,106.99);
}
passage(199,109,80.311);
passage(200.113,108,78.99);
passage(-124.92,-220,-247);
passage(296,-96,-224);
for(const s of [-1,1]){
  passage(-178,100*s,122*s,true);
  for(const z of [-94.91,-87.606,-102.214])passage(z,296+s*42,296+s*57,true)
}
passage(204.27,-155,-210.792);
passage(-149.04,161.736,176.001,true);
passage(-149.04,233.1,241.521,true);
passage(243.71,-152,-92,true);
passage(243.71,92,152,true);
passage(325,-431,-407);
passage(-428.766,298.52,325,true);
for(let s of [-1,1])passage(296+7.482*s,-91,-123);
for(const s of [-1,1]){
  passage(s*53.8,-532,-555);
  passage(s*10.8,75,31);
  passage(s*16.3,348,301);
  for(const x of [14.5,31])passage(s*x,286,226);
  passage(222,355*s,454*s,true)
}
for(const [a,b] of [[-164,-335],[-47,-54],[-83,-104],[-398,-425],[-496,-529],[-579,-714]])passage(0,a,b);
for(const x of [0,1.6,-1.6,4.2,5.4,6.1])passage(x,35,13.7);
for(const [x,z] of [[-284.34,-49.781],[290,-81.4],[193,92.18],[305,-237],[321,-398],[42,-545.5],[-63,-542],[6,stream(6)],[0,-494.38],[4.84,-502.843],[0,0],[0,-341.38],[0,655],[422,-667]]){
  assert.equal(land.access(x,z),null,'missing barrier at '+x+', '+z)
}
for(const [x,z,X,Z] of [[0,349,0,290],[0,71,0,14],[18,68,18,35],[-14.5,285,0,245],[15,282,23,241],
  [0,211,0,156],[0,210,8,157],[-1,-170,1,-247],[0,-484,0,-529],[-2.08,-496.871,0,-529],[0,-531,1.8,-486],
  [199,193,223.616,178.32],[223.616,116,199,106.66],[199,106.66,200.113,79.7],
  [296,-93.21,296,-149.34],[296,-149.34,296,-208.12],[296,-208.12,310,-216],
  [-287.19,-35.769,-292.4,-58.163],[-292.4,-58.163,-292.4,-98.167],
  [-292.4,-58.163,-251.1,-74.7],[-243.6,-129,-243.6,-202.26],[281,-127,303,-101.36],[325,-425,325,-407.456],[298.614,-428.776,325,-425.71],[325,-425.71,298.614,-428.776],[-114.951,-218,-124.9,-246.1]]){
  const path=footpath(land,{x,z},{x:X,z:Z});
  assert.ok(path.length);
  for(const rate of WALK_RATES){
    rig.walkRate=rate;
    rig.moveTo({x,z,y:land.height(x,z)+1.68,tx:x,tz:z-25,ty:3,fov:57},true,true);
    rig.startCourse(path);
    const track=rig.frame().guide.track;
    assert.ok(Math.hypot(track.samples.at(-1).x-X,track.samples.at(-1).z-Z)<.24);
    let at=0;
    for(let k=0;k<3600&&rig.course;k++){
      const dt=[.016,.031,.083,.12][k%4];
      rig.update(rig.lastTime+dt,dt);
      const guide=rig.guidance();
      if(guide){
        assert.ok(guide.track===track&&guide.at>=at-.001&&guide.at<=track.distance+.001,'guide left the route');
        at=guide.at
      }
      if(Math.abs(rig.walk.z-gateZ)<1.9)assert.ok(rig.gate>.98,'doors not clear');
    }
    assert.ok(!rig.course&&rig.frame().guide==null,'course lingered after arrival');
    assert.ok(Math.hypot(X-rig.walk.x,Z-rig.walk.z)<.24,[x,z,X,Z]+' incorrect destination at '+rate);
    ctr.walks++
  }
}
rig.walkRate=1.5;
rig.goto(HOME,false,true);
for(let i=0;i<120;i++)rig.swingGate(1/60);
assert.equal(rig.gate,0);
// Play both guided itineraries with portrait and landscape cameras,
// including the close views. A held glide must resume from the same frame.
for(const hours of [.923,.938,.961,.984,1]){
  rig.goto(3,false,true);rig.auto=true;rig.phase=3;
  rig.setWeather(hours,0,0);assert.ok(rig.closerLook());
  const before=rig.glide.b;
  for(const ratio of [1.71,.454]){
    const camera=new T.PerspectiveCamera(responsiveLens(before.fov,ratio),ratio,.24,3100);
    camera.position.set(before.x,before.y,before.z);
    camera.lookAt(before.tx,before.ty,before.tz);camera.updateMatrixWorld();
    const ray=new T.Vector3(...moonRay(hours));
    const moon=ray.multiplyScalar(520).add(camera.position).project(camera);
    const rider=new T.Vector3(...data.procession.find(({id,p})=>p[0]<0&&p[2]>0&&p[1]<22&&id===0).p).project(camera);
    const size=Math.min(1,ratio/1.298);
    assert.ok(Math.max(Math.abs(moon.x),Math.abs(moon.y))<.8);
    assert.ok(Math.abs(moon.x-rider.x)<.058&&moon.y-rider.y>.35*size,'moon not over the rider '+hours)
  }
  for(let i=0;i<430;i++)rig.update(i/60,1/60);
  assert.ok(dist(rig.pose,before)<.26,'moon camera moved outside the parapet');
  rig.auto=false;
}
ctr.visits=0;
for(const aspect of [1.617,.462]){
  rig.aspect=aspect;
  for(const tour of [0,1]){
    rig.goto(HOME,false,true);
    const wet=aspect<1&&tour===0;
    rig.setWeather(.66,0,wet?1:0);
    rig.startAuto(tour);
    let elapsed=0,arrivals=0;
    for(let i=0;i<60*450&&(rig.auto||rig.glide);i++){
      elapsed+=1/60;
      const previous=rig.pose,gliding=rig.glide;
      if(gliding&&gliding.start!=null&&i%409===107&&rig.auto){
        rig.startAuto();
        assert.ok(rig.paused&&!rig.auto);
        rig.update(elapsed+=11.441,.067);
        assert.equal(dist(previous,rig.pose),0,'changed camera during pause');
        rig.startAuto();assert.ok(rig.auto&&!rig.paused)
      }
      rig.update(elapsed,1/60);
      const p=rig.pose;
      assert.ok(p.y>=land.overhead(p.x,p.z,.25)+.097,'tour camera obstructed '+rig.index);
      assert.ok(Number.isFinite(p.y)&&Number.isFinite(p.fov));
      if(gliding&&!rig.glide){
        const eye=rig.pose;
        rig.update(elapsed+.00001,.00001);
        assert.ok(dist(eye,rig.pose)<.01,'camera jump at '+rig.index);
        arrivals++;if(rig.phase)ctr.visits++
      }
      ctr.frames++;
    }
    assert.equal(rig.index,OVERVIEW);
    assert.ok(!rig.auto&&!rig.glide);
    assert.equal(arrivals,tour?26:wet?24:23)
  }
}
// Tap disturbances repeatedly near the banks, from clear water into snow.
// Check the space occupied by nose and tail, not just the centre of mass.
const pools=shoals();
assert.equal(data.procession.length,88);
for(let id=0;id<=10;id++)assert.equal(data.procession.filter(a=>a.id===id).length,8);
ctr.carp=pools.reduce((n,g)=>n+g.members.length,0);
for(let i=0;i<60*15;i++)for(const g of pools){
  if(i%57===0){
    rippleThrough([g],g.members[1].x,g.members[1].z);
    assert.equal(g.members[1].panic,1)
  }
  advance(g,i/15,i>800?1:0);
  for(const f of g.members){
    const len=f.len*.61;
    for(const s of [-1,1])assert.ok(isWater(f.x+s*f.vx*len,f.z+s*f.vz*len),'carp on dry land');
    assert.ok(f.depth>f.len*.15&&f.depth<1&&Number.isFinite(f.tail))
  }
}
console.log('Passed',ctr)
