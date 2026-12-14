import * as T from 'three';
import assert from 'node:assert/strict';
import {Rig,stops,places,deltaAngle,WALK_RATES} from '../src/navigation.js';
import {makeCity} from '../src/city.js';
import {length,traversable} from '../src/trails.js';
const data={scene:new T.Scene(),material:new T.MeshBasicMaterial()};
makeCity(data);
const failures=[],all=process.argv.includes('all');
let arrived,misses=0,runs=0,frames=0,peak=0,total=0,totalMs=0,worst=0,longest=0;
const rig=new Rig({data,camera:{aspect:1.602}},{arrive:id=>arrived=id,detour:()=>misses++});
const paceArg=process.argv.find(s=>s.startsWith('--rate='));
if(paceArg){
  rig.walkRate=Number(paceArg.slice(7));
  assert.ok(WALK_RATES.includes(rig.walkRate))
}
const dts=[1/30,1/60,.084,.026,.067,1/45,.12,1/24];
let elapsed=1;
function run(from,to){
  rig.goto(from,true,true);
  rig.keys.clear();
  rig.update(elapsed+=.02,.02);
  const ts=performance.now(),route=rig.routeTo(to),duration=performance.now()-ts;
  totalMs+=duration;worst=Math.max(worst,duration);
  const label=places[from].name+' > '+places[to].name;
  assert.ok(route,label+' not found');
  if(from===3&&to===18){
    // Exit the main courtyard through its side gate and enter Xiqing,
    // avoiding a long detour via the eastern city gate.
    assert.ok(route.distance<420);
    for(const [x,z,r] of [[113.5,0,4.76],[246,-94.91,8.52]]){
      const k=route.path.findIndex(p=>p.x>x),a=route.path[k-1],b=route.path[k];
      const cross=a.z+(b.z-a.z)*(x-a.x)/(b.x-a.x);
      assert.ok(Math.abs(cross-z)<r,'unexpected gate crossing: '+cross)
    }
  }
  for(let i=1;i<route.path.length;i++){
    const a=route.path[i-1],b=route.path[i];
    assert.ok(traversable(rig.land,a,b),label+' blocked segment '+JSON.stringify([a,b]))
  }
  longest=Math.max(longest,route.distance);
  arrived=null;assert.ok(rig.follow(route));
  const boosted=(from+to)%5===0;
  if(boosted)rig.keys.add('shift');
  const limit=boosted?Math.min(15.7,6.28*rig.walkRate):4.191*rig.walkRate;
  for(let j=0;j<31000&&rig.journey;j++){
    const old=rig.pose,angle=rig.heading,dt=dts[(from+to+j)%dts.length];
    const g=rig.journey;
    rig.update(elapsed+=dt,dt);
    const p=rig.pose,d=length(p,old),turn=Math.abs(deltaAngle(angle,rig.heading))/dt;
    frames++;total+=d;
    peak=Math.max(peak,turn);
    const h=rig.land.access(p.x,p.z);
    const tag=()=>label+' step '+j+' at '+[p.x,p.z].map(x=>x.toFixed(5))+' leg '+JSON.stringify(g.path.slice(g.next-1,g.next+1));
    if(h==null||Math.abs(p.y-h-1.68)>.67)throw Error('height '+h+' vs '+p.y+' '+tag());
    if(d>dt*(limit+.003)||turn>4.5)throw Error('speed '+d/dt+' turn '+turn+' '+tag());
    if(!rig.journey&&arrived!==to)throw Error('early stop '+tag());
    if(j===22&&rig.journey){
      rig.hold();const q={...rig.pose};
      for(let k=0;k<12;k++)rig.update(elapsed+=.017,.017);
      assert.equal(length(rig.pose,q),0);rig.hold()
    }
  }
  if(arrived!==to||rig.index!==to||length(rig.pose,route.path.at(-1))>.016)throw Error('incomplete '+label+' '+arrived);
  runs++
}
for(const {id:a} of stops){
  for(const {id:b} of stops){
    if(a===b||!all&&a!==0&&b!==0&&Math.abs(a-b)!==1&&!(a===22&&b===23))continue;
    try{run(a,b)}catch(e){if(failures.length<15)console.log(e.message);failures.push(e.message)}
  }
}
console.log('Walks', {rate:rig.walkRate,runs,frames,misses,failed:failures.length,metres:Math.round(total),longest:Math.round(longest),peakYaw:peak.toFixed(3),msMean:Math.round(totalMs/Math.max(1,runs)),msWorst:Math.round(worst)});
assert.equal(failures.length,0);
assert.equal(misses,0);
