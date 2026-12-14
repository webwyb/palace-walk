// A small garden visitor. Units are metres: X nosewards, Y up, Z across.
// The body changes profile as the shoulders and hips lift independently.
// The same topology is retained from the tucked pose through a walking cycle.
import * as T from 'three';
import {PI,TAU,abs,min,max,sin,cos,clamp,mix} from './masonry.js';
const sides=[-1,1];
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const ease=(t,a,b)=>smooth((t-a)/(b-a));
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
function curve(list,at){
  const n=list.length-1,z=clamp(at,0,1)*n,i=min(n-1,Math.floor(z)),t=z-i;
  const a=list[max(0,i-1)],b=list[i],c=list[i+1],d=list[min(n,i+2)];
  return b.map((x,j)=>x+.5*t*(c[j]-a[j]+t*(2*a[j]-5*x+4*c[j]-d[j]+t*(-a[j]+3*x-3*c[j]+d[j]))))
}
const tabby=0xcb7836, golden=0xe2974d, cream=0xf5dfbe,white=0xffeed3, russet=0xb65a28, peach=0xce7f68;
const flank=106,face=107,feet=108,tail=109,fur=110,glass=111,bare=112;
const angular=new Map();
function circle(n){
  let a=angular.get(n);
  if(!a){a=Array.from({length:n+1},(_,i)=>[cos(i*TAU/n),sin(i*TAU/n)]);angular.set(n,a)}
  return a
}
const frame=new T.Matrix4(),pivot=new T.Vector3(),v=new T.Vector3();
const tmp=new T.Quaternion(),rotate=new T.Euler();
const identity=new T.Vector3(1,1,1);

function animal(material){
  const geo=new T.BufferGeometry();
  const mesh=new T.Mesh(geo,material);
  mesh.name='御花园 · 橘白';
  mesh.frustumCulled=false;
  mesh.visible=false;
  let init=true,count=0,foot=0;
  const pads=new Float32Array(12);
  let xyz=[],uv=[],attr=[],cols=[],tri=[];
  const iden=()=>frame.identity();
  function transform(x,y,z,rz,ry,rx=0){
    pivot.set(x,y,z);
    tmp.setFromEuler(rotate.set(rx,-ry,rz,'YZX'));
    frame.compose(pivot,tmp,identity)
  }
  function patch(rows,n,point,col,kind=fur,light=1,prep=null){
    const base=count,width=n+1,trig=circle(n);
    for(let i=0;i<=rows;i++){
      const u=i/rows;
      if(prep)prep(u);
      for(let j=0;j<=n;j++){
        const w=j/n,c=trig[j];
        const p=point(u,w,c[0],c[1]);
        v.set(p[0],p[1],p[2]).applyMatrix4(frame);
        const k=count++;
        xyz[k*3]=v.x;xyz[k*3+1]=v.y;xyz[k*3+2]=v.z;
        if(!init)continue;
        uv.push(u,w);attr.push(0,0,0,kind);
        const tint=typeof col==='number'?col:col(u,w,p);
        cols.push(tint>>>16,tint>>>8&255,tint&255,Math.round(light*255));
        if(i&&j)tri.push(k-width-1,k-width,k-1,k-width,k,k-1)
      }
    }
    return base
  }
  function ellipsoid(x,y,z,l,h,b,c,id=fur,n=10){
    patch(n,2*n,(u,w,co,si)=>{
      const r=sin(PI*u);
      return [x-l*cos(PI*u),y+r*h*co,z+r*b*si]
    },c,id)
  }
  // Loft sections measured along the spine. Width, height and lateral
  // displacement are independent so the hips can roll over a planted paw.
  function loft(points,n,c,id=fur){
    let s;
    patch((points.length-1)*3,n,(u,w,co,si)=>[s[0],s[1]+co*s[2],(s[4]||0)+si*s[3]],
      c,id,1,u=>s=curve(points,u))
  }
  function strand(points,n,col,id=fur,steps=2,sideways=false){
    let p,a,b,h;
    patch((points.length-1)*steps,n,(u,w,co,si)=>{
      const u0=co*p[3],u1=si*(p[4]??p[3]);
      return [p[0]+u0*a.x+u1*b.x,p[1]+u0*a.y+u1*b.y,p[2]+u0*a.z+u1*b.z]
    },col,id,1,u=>{
      p=curve(points,u);
      const q=curve(points,u-.0007),r=curve(points,u+.0007);
      h=new T.Vector3(r[0]-q[0],r[1]-q[1],r[2]-q[2]).normalize();
      if(!a){
        a=new T.Vector3(0,sideways?1:0,sideways?0:1);
        if(Math.abs(h.dot(a))>.97)a.set(1,0,0)
      }
      b=new T.Vector3().crossVectors(h,a).normalize();
      a.crossVectors(b,h).normalize();
    })
  }
  function ear(s,alert,wave){
    const tip=[-.019+.012*alert+.008*wave,.075+.023*alert,.075-.012*alert-.009*wave];
    const earAt=(u,w,back=0)=>{
      const factor=u*(.997+.003*u),roll=Math.sin(PI*w);
      const x=mix(.019-.028*w-.011*roll,tip[0],factor)
          +back*(.019*roll*(1-u)+.0023);
      const y=mix(.031-.01*w-.008*roll,tip[1],factor)+.003*roll;
      const z=mix(.014+.052*w,tip[2],factor)+.005*sin(u*PI)*w;
      return [x,y,z*s]
    };
    patch(10,12,(u,w)=>earAt(u,w,-1),tabby,fur);
    patch(10,12,(u,w)=>earAt(u,w,.05),(u,w)=>w<.12||w>.88||u>.897?russet:peach,fur,.89);
    for(let side of [0,1]){
      const points=[];
      for(let j=0;j<=6;j++)points.push([...earAt(j/6,side,.04),.0046-j*.000468]);
      strand(points,7,side?russet:golden)
    }
    for(let j=0;j<7;j++){
      const w=j/8+.037;
      const A=earAt(.179+.063*(j%3),w,.49),B=earAt(.52+(j%4)*.079,.35+w*.31,.63);
      strand([[...A,.0017],[...B,.0002]],3,cream,fur,1)
    }
  }
  function eye(s,awake){
    // Curved lid margins narrow into one line when blinking.
    const edge=(t,f,outer=0)=>{
      const a=2*t-1;
      const env=Math.pow(max(.001,1-a*a),.71);
      const z=.0284+.0131*a;
      const rise=.006+.0015*a-.0012*env;
      return [.0554-.00684*a+(.0027+.0047*env)*(1-.173*abs(f))+outer,
        rise+f*(.0004+.01112*awake)*env,z*s]
    };
    patch(6,16,(u,w)=>edge(w,u*2-1),0x422817,bare);
    const cap=(u,w)=>edge(.035+w*.93,(u*2-1)*.774,.00036);
    patch(7,16,cap,0xada35e,glass);
    patch(7,8,(u,w)=>edge(.51+(w-.5)*.303*sin(PI*u),(u*2-1)*.849,.0008),0x1d1b14,glass);
    const p=edge(.399,.218,.00103);
    ellipsoid(p[0],p[1],p[2],.0017*awake,.00172*awake,.0019*awake,0xfffee8,glass,4);
    for(const f of sides){
      const ps=[];
      for(let j=0;j<=8;j++)ps.push([...edge(j/8,f>0?.97:-.94,.00061),f>0?.00127:.00082]);
      strand(ps,5,f>0?0x4c2616:0x68401e,bare,1,true)
    }
  }
  function head(open,alert,clock){
    loft([[-.069,-.01,.003,.006],[-.058,.001,.038,.041],[-.035,.007,.054,.062],
      [-.008,.006,.062,.07],[.018,.001,.059,.069],[.036,-.006,.05,.058],
      [.05,-.012,.037,.046],[.057,-.019,.025,.032],[.063,-.025,.014,.021],[.068,-.027,.001,.001]],
      42,(u,w,p)=>p[1]<-.033?cream:tabby,face);
    ellipsoid(.047,-.043,0,.023,.012,.023,white);
    for(const s of sides){
      ear(s,alert,.7*sin(clock*1.77+s)*Math.pow(max(0,cos(clock*1.073+.45*s)),22));
      ellipsoid(.058,-.026,.012*s,.019,.014,.017,cream,fur,10);
      strand([[.078,-.025,.0002*s,.00082],[.074,-.036,.002*s,.0007],[.067,-.038,.014*s,.0004]],5,0x743c2e,bare);
      for(let i=0;i<5;i++){
        const d=(i-2)*.00314;
        const x=.074-(i%2)*.003;
        strand([[x,-.027+d,.024*s,.00038],[x+.009,-.026+d*1.73,.049*s,.000371],
          [x+.006,-.031+d*2.52,.079*s,.00027],[x-.009,-.044+d*2.956,(.103+i*.004)*s,.000096]],4,0xfff0ce,bare);
        ellipsoid(x-.0009,-.027+d,.023*s,.000914,.001,.001,0x8e613b,bare,3);
      }
      eye(s,open);
    }
    loft([[.034,.004,.015,.013],[.048,-.003,.018,.013],
      [.061,-.012,.012,.014],[.075,-.018,.005,.009]],13,golden);
    patch(6,9,(u,w)=>[.0756+.0034*sin(PI*w)+.003*u,-.0146-.011*u,(w-.5)*.019*(1-.82*u)],0xa95042,bare);
    for(let s of sides)ellipsoid(.0782,-.0179,.0054*s,.00125,.00109,.00246,0x532d24,bare,4)
  }
  function paw(px,py,pz){
    pads[foot++]=px+.006;pads[foot++]=pz;pads[foot++]=py;
    ellipsoid(px,py+.017,pz,.031,.0165,.021,cream,fur,6);
    for(let i=-1;i<=1;i++)ellipsoid(px+.019-.002*abs(i),py+.011,pz+i*.0119,.016,.011,.0097,white,fur,5)
  }
  function leg(s,front,phase,amount,stand,hipLift,roll){
    const sign=front?1:-1;
    const z=s*(front?.036:.044);
    const t=(phase+(front?.17:.413)+(s<0?.5:0))%1;
    const flight=clamp((t-.615)/.385,0,1);
    const advance=(t<.615?.5-t/.615:smooth(flight)-.5)*amount*.237;
    const air=Math.pow(sin(PI*flight),1.25)*amount;
    const y=.056*air;
    if(front){
      const x=mix(.213,.147,stand)+advance;
      const up=.101+.128*stand+hipLift;
      const elbowX=mix(.048,.078,stand)+advance*.335;
      const elbowY=.033+stand*.089+air*.027;
      strand([[.102,up,z+roll*.48,.029,.056],[.108,up-.031,z+roll,.036,.051],
        [elbowX,elbowY,z,.022,.03],[mix(elbowX,x-.023,.45),mix(elbowY,y+.035,.59),z,.016,.02],
        [x-.017,y+.028,z,.014,.017],[x,y+.016,z,.014,.015]],14,
        u=>u>.691?cream:golden,feet,3);
      paw(x,y,z)
    }else{
      const px=mix(-.045,-.099,stand)+advance;
      const X=mix(-.14,-.121,stand);
      const Y=.089+.112*stand+hipLift;
      const kneeX=mix(-.048,-.048,stand)+advance*.451;
      const hockX=mix(-.147,-.163,stand)+advance*.874;
      strand([[X-.01,Y+.041,z+roll,.024,.049],[X,Y+.001,z+roll,.047,.067],
        [kneeX-.027,mix(.06,.146,stand)+air*.038,z+.009*s,.04,.055],
        [mix(kneeX,hockX,.59),mix(.038,.103,stand)+air*.045,z+.009*s,.024,.035],
        [hockX,y+.021+.052*stand,z,.016,.021],[mix(px,hockX,.45),y+.025+stand*.015,z,.015,.016],
        [px-.006,y+.016,z,.014,.018]],15,u=>u>.807?cream:tabby,feet,3);
      paw(px,y,z)
    }
  }
  function compose(t,pose){
    const {front,rear,phase,stride,look,tilt,alert}=pose;
    count=foot=0;iden();
    const breath=.0024*cos(2.77*t);
    const interval=TAU*phase;
    const lean=sin(interval)*.0094*stride;
    const bob=.009*cos(interval*2)*stride;
    const hip=.089+.112*rear+bob,shoulder=.098+.112*front-bob*.593+breath;
    const mid=mix(hip,shoulder,.5);
    const neckX=.168+.024*front;
    const neckY=shoulder+.024+.047*alert-.024*(1-front);
    const skull=neckY+.006+.006*alert;
    const body=[[-.221,hip,.003,.002,lean],[-.205,hip,.043,.039,lean],[-.164,hip+.003,.078,.073,lean],
      [-.131,hip+.006,.081,.077,lean],[-.091,hip+.008,.08,.074,lean*.71],
      [-.053,mid+.006,.081,.076,lean*.32],[-.008,mid,.084,.08,0],[.041,mix(mid,shoulder,.38),.085,.08,-lean*.48],
      [.087,shoulder,.084,.076,-lean],[.125,shoulder,.077,.066,-lean],
      [.148,shoulder+.01,.065,.057,-lean],[neckX-.009,neckY-.018,.049,.048,-lean],
      [neckX+.009,neckY,.023,.032,-lean],[neckX+.011,skull,.003,.002,-lean]];
    loft(body,36,tabby,flank);
    for(const s of sides){
      leg(s,true,phase,stride,front,-bob*.593,-lean);
      leg(s,false,phase,stride,rear,bob,lean)
    }
    const tip=.024*sin(t*1.753)+.016*cos(t*2.421);
    const T1=[[-.169,.107,-.01,.029],[-.206,.087,.038,.029],[-.234,.053,.082,.026],
      [-.223,.028,.125,.024],[-.164,.023,.145,.022],[-.094,.019,.128,.021],
      [-.021,.018,.096,.018],[.038,.019,.09+tip*.329,.016],[.074,.022,.108+tip,.01],[.086,.027,.121+tip,.001]];
    const T2=[[-.166,hip+.033,lean,.028],[-.214,hip+.002,lean,.026],[-.254,hip+.027,-lean,.023],
      [-.295,hip+.079,-.011,.023],[-.324,hip+.131,-.029+tip,.022],[-.349,hip+.187,-.021+tip*1.19,.021],
      [-.363,hip+.244,.009+tip*1.34,.019],[-.35,hip+.29,.023+tip*1.7,.015],[-.323,hip+.301,.037+tip*1.747,.011],
      [-.307,hip+.291,.053+tip*1.977,.0012]];
    strand(T1.map((p,i)=>blend(p,T2[i],rear)),15,tabby,tail,3);
    const blink=Math.pow(max(0,cos(t*1.604+.7)),174);
    const eyes=clamp((.078+.027*sin(t*1.383))*(1-alert)+alert*(.866-.69*blink),.023,1);
    transform(neckX+.026-.022*alert,skull,-lean,tilt,look);
    head(eyes,alert,t);
    if(init){
      init=false;
      xyz=new Float32Array(xyz);attr=new Float32Array(attr);
      geo.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage));
      geo.setAttribute('surf',new T.BufferAttribute(attr,4).setUsage(T.DynamicDrawUsage));
      geo.setAttribute('col',new T.Uint8BufferAttribute(cols,4,true));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.setIndex(tri);
      cols=tri=uv=null
    }
    geo.computeVertexNormals();
    const ns=geo.attributes.normal.array;
    const ca=cos(pose.yaw),sa=sin(pose.yaw);
    for(let i=0;i<count;i++){
      const c=i*3;v.fromArray(xyz,c);
      xyz[c]=v.x*ca-v.z*sa+pose.x;
      xyz[c+1]=v.y+pose.y;
      xyz[c+2]=v.z*ca+v.x*sa+pose.z;
      attr[4*i]=(ns[c]*ca-ns[c+2]*sa)*127;
      attr[4*i+1]=ns[c+1]*127;
      attr[4*i+2]=(ns[c+2]*ca+ns[c]*sa)*127
    }
    geo.attributes.position.needsUpdate=true;
    geo.attributes.surf.needsUpdate=true;
    geo.computeBoundingSphere()
  }
  return {mesh,compose,pads}
}
const entrance={x:2.667,y:.066,z:-503.234};
const direction=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
const pose0=2.684,pose1=2.109;
const end=-505.663;

export function makeTabby(scene,material,u){
  const {mesh,compose,pads}=animal(material);
  u.pads={value:pads};
  scene.add(mesh);
  const a=entrance,b={x:2.524,y:.066,z:end};
  const focus=new T.Vector3(a.x,.203,a.z);
  const projected=new T.Vector3();
  const sphere=new T.Sphere(focus,.268);
  u.tabby={value:new T.Vector4(-20,-20,0,-1)};
  let started=-20,present=false,last=-10,which=false,lastShadow=-10;
  let still=false,awake=false,nearby=false,lastCheck=-20;
  const start=(time,quiet=false)=>{
    if(quiet){awake=!awake;last=-10;return true}
    if(time-started<10.67)return;
    which=!which;started=time;last=-10;return true
  };
  function render(camera,t,quiet){
    const c=camera.position;
    const dist=c.distanceTo(focus);
    nearby=dist<28;
    const now=quiet?14:t;
    if(!quiet&&dist<2.75&&c.y>.75&&c.y<2.57&&last+2.6>now&&now-started>14.365)start(now);
    let elapsed=quiet?22:now-started;
    // Keep the paws planted on the turning beats, adapting the duration of
    // the straight section to the clear paving between the statue and steps.
    if(elapsed>2.962)elapsed+=min(1.121,(elapsed-2.962)*.323152);
    const active=elapsed>=0&&elapsed<10.127;
    const lift=ease(elapsed,1.226,2.369)-ease(elapsed,8.315,9.531);
    const rear=ease(elapsed,.884,1.991)-ease(elapsed,8.217,9.243);
    const alert=quiet?Number(awake):ease(elapsed,0,.634)-ease(elapsed,8.759,10.117);
    const progress=clamp((elapsed-2.962)/4.59,0,1);
    const walk=ease(progress,0,.068)-ease(progress,.94,1);
    const turning=ease(elapsed,1.846,2.32)-ease(elapsed,2.86,3.094)+ease(elapsed,7.39,7.822)-ease(elapsed,8.317,8.619);
    const stride=clamp(walk+.35*turning,0,1);
    const distance=which?progress:1-progress;
    const x=mix(a.x,b.x,distance)+sin(PI*distance)*.082,z=mix(a.z,b.z,distance);
    focus.set(x,.166+.146*lift,z);
    projected.copy(focus).project(camera);
    mesh.visible=nearby&&projected.z<1&&projected.z>0&&abs(projected.x)<1.5&&abs(projected.y)<1.5;
    const refresh=mesh.visible!==present;
    present=mesh.visible;still=quiet;lastCheck=now;
    if(!present){
      u.tabby.value.w=-1;
      return refresh
    }
    if(!refresh&&!active&&now-last<.074&&now>=last)return false;
    last=now;
    const travel=which?(-PI*.5-.062):PI*.5-.062;
    const begin=which?pose0:pose1,dest=which?pose1:pose0;
    const inPlace=ease(elapsed,1.767,3.119),turnBack=ease(elapsed,7.431,8.524);
    const yaw=begin+direction(begin,travel)*inPlace+direction(travel,dest)*turnBack;
    const phase=progress*6.324+inPlace*.7+turnBack*.67;
    const watch=alert*(1.-ease(elapsed,1.315,2.5)+ease(elapsed,7.907,8.694));
    const interest=clamp(direction(yaw,Math.atan2(c.z-z,c.x-x)),-1.06,1.06);
    const look=mix(.046*sin(now*1.548)+.093*(turning+stride),interest,watch);
    const tilt=mix(-.183+.035*sin(now*1.237),.182+.028*cos(now*3.514),alert)-stride*.19;
    const pose={x,y:a.y,z,yaw,phase,stride,front:lift,rear,alert,look,tilt};
    compose(now,pose);
    u.tabby.value.set(x,z,yaw,lift);
    const dirty=refresh||active&&now-lastShadow>.065||now<lastShadow;
    if(dirty)lastShadow=now;
    return dirty
  }
  function hit(ray,limit){
    if(!present)return false;
    const d=ray.origin.distanceTo(focus);
    sphere.radius=clamp(.243+d*.013,.239,.417);
    if(limit+.459<d||!ray.intersectsSphere(sphere))return false;
    return true
  }
  function wantsFrame(t){
    if(still)return false;
    if(!present)return nearby&&t-started<10.28&&t-lastCheck>.111;
    const elapsed=t-started;
    return t-last>(elapsed>=0&&elapsed<10.28?.032:.091)
  }
  return {render,hit,mesh,wantsFrame,start,focus}
}
