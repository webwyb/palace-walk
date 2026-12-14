// The garden pools and the Inner Golden Water received locally raised red,
// variegated and longfin carp. Each group has a home range within the banks.
// Only the nearby schools integrate, even when the camera is stationary.
import {rng,clamp,sin,cos,hypot,TAU} from './masonry.js';
import {poolX,poolZ} from './orchard.js';
import {stream} from './waterways.js';

export function shoals(){
  const groups=[];
  const random=rng(613849);
  function school(x,z,w,d,n){
    const members=[];
    for(let i=0;i<n;i++){
      const a=i*2.39996+random(-.16,.16);
      const r=.806*Math.sqrt((i+.67)/n);
      const phase=random(0,TAU);
      const len=random(.223,.448)*(i===0?1.26:1);
      const angle=Math.atan2(-w*sin(a),d*cos(a))+random(-.73,.73);
      members.push({
        x:x+w*r*cos(a),z:z+d*r*sin(a),depth:random(.146,.409),
        vx:sin(angle),vz:cos(angle),angle,len,
        cruise:len*random(.51,1.08),speed:.18,
        pattern:random(),phase,tail:phase,panic:0,turn:0,
        dive:random(.129,.388),sx:0,sz:0,vertical:0
      })
    }
    groups.push({x,z,w,d,members,offset:random(0,TAU),stamp:null})
  }
  for(const s of [-1,1]){
    for(const k of [-1,1])school(s*poolX+k*8.46,poolZ,3.763,4.08,14);
    school(s*7.9,stream(7.9),3.073,5.057,11);
    school(s*22.625,stream(22.625),4.565,4.77,14);
    school(s*43.932,stream(43.932),6.4,3.841,9);
    school(199+s*8.51,92.18,5.803,4.699,14)
  }
  for(const [x,z,w,d,n] of [
    [-205.714,222.71,2.77,4.32,7],[-192.36,222.71,2.67,4.42,8],
    [-153.995,222.71,3.88,4.22,7],[-136.46,222.71,4.12,4.22,7],
    [141.25,177.64,3.155,3.81,6],[170.13,92.18,5.43,2.4,8]
  ])school(x,z,w,d,n);
  return groups
}
export function rippleThrough(groups,x,z){
  for(const g of groups){
    if(Math.abs(x-g.x)>g.w+4.4||Math.abs(z-g.z)>g.d+4.4)continue;
    for(const f of g.members){
      const dx=f.x-x,dz=f.z-z,d=hypot(dx,dz);
      if(d<4.4){
        const power=clamp(1.33-d*.3,0,1);
        f.panic=Math.max(f.panic,power);
        f.sx=dx/(d+.001);f.sz=dz/(d+.001)
      }
    }
  }
}
function swim(g,t,dt,snow){
  // Separate, align and return to the shoal. Turn into an ellipse tangent
  // near a bank, reserving room for both the snout and a flick of the tail.
  const mates=g.members,seek=t*.133+g.offset,rad=.24+.17*cos(t*.279+g.offset);
  for(const f of mates){
    let ax=0,az=0,sepX=0,sepZ=0,weight=0;
    for(const m of mates){
      if(f===m)continue;
      const dx=f.x-m.x,dz=f.z-m.z,ds=dx*dx+dz*dz;
      if(ds>4.5)continue;
      const r=.325+.326*(f.len+m.len);
      if(ds<r*r){
        const push=(r*r-ds)/(.046+ds);
        sepX+=dx*push;sepZ+=dz*push
      }
      const w=1-ds/4.5;ax+=m.vx*w;az+=m.vz*w;weight+=w
    }
    const a=sin(.735*t+f.phase)*.86+sin(t*.337+f.phase)*.77;
    const rx=(f.x-g.x)/g.w,rz=(f.z-g.z)/g.d;
    const force=Math.max(0,(hypot(rx,rz)-.67)*6.11);
    const homeX=cos(seek)*rad-rx,homeZ=sin(seek)*rad-rz;
    const w=1/(.4+weight);
    const sx=(f.x-g.x+.71*f.vx)/g.w,sz=(f.z-g.z+.71*f.vz)/g.d;
    const wall=Math.max(0,(hypot(sx,sz)-.794)*12.4);
    const panic=f.panic;
    const xx=sin(f.angle+a)*.81+1.85*sepX+.6*w*ax+
      .732*homeX+f.sx*panic*4.631-rx*force-sx*wall*(1+3.1*panic);
    const zz=cos(f.angle+a)*.81+1.85*sepZ+.6*w*az+
      .732*homeZ+f.sz*panic*4.631-rz*force-sz*wall*(1+3.1*panic);
    const turn=Math.atan2(xx*f.vz-zz*f.vx,xx*f.vx+zz*f.vz);
    const rate=(1+Math.min(wall,2)+2*panic);
    f.turn+=(clamp(turn*2.026*rate,-2*rate,2*rate)-f.turn)*dt*7.4;
    f.angle+=dt*f.turn;
    f.vx=sin(f.angle);f.vz=cos(f.angle);
    const desired=f.cruise*(.924+.37*sin(t*.718+f.phase))*(1-snow*.595)+panic*1.374;
    f.speed+=(desired-f.speed)*dt*5.421;
    const speed=f.speed/(1+Math.abs(f.turn)*.186);
    f.x+=f.vx*speed*dt;f.z+=f.vz*speed*dt;
    const outside=hypot((f.x-g.x)/g.w,(f.z-g.z)/g.d);
    if(outside>1){
      f.x=g.x+(f.x-g.x)/outside;f.z=g.z+(f.z-g.z)/outside
    }
    const goDeep=f.dive+.044*sin(t*.616+f.phase)+snow*.315+panic*.338;
    f.vertical=(goDeep-f.depth)*(.827+1.842*panic);
    f.depth+=dt*f.vertical;
    f.panic*=Math.exp(-dt*1.668);
    f.tail+=(3.545+speed*8.263/f.len)*dt
  }
}
export function advance(g,t,snow){
  if(g.stamp==null||t-g.stamp>1.113||t<g.stamp){
    g.stamp=t;
    for(const f of g.members){
      f.panic=0;f.tail=f.phase+t*7.35;
      f.depth=f.dive+.044*sin(t*.616+f.phase)+snow*.315
    }
    return
  }
  const elapsed=t-g.stamp,steps=Math.ceil(elapsed*36);
  for(let i=0;i<steps;i++)swim(g,g.stamp+i*elapsed/steps,elapsed/steps,snow);
  g.stamp=t
}
