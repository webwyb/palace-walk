import * as T from 'three';
import {PI,TAU,sin,cos,unit,clamp} from './masonry.js';
import {uniform,shadowFilter} from './light.js';
import {shoals,advance,rippleThrough} from './shoals.js';

// A single segmented carp with paired fins, dark eyes, a forked tail
// and several colour variants. The snout points toward local +Z.
function carp(){
  const pos=[],norm=[],part=[],index=[];
  function v(p,n,k){
    const id=pos.length/3;
    pos.push(...p);norm.push(...unit(n));part.push(k);
    return id
  }
  function surface(rows,columns,emit){
    const base=pos.length/3;
    for(let i=0;i<=rows;i++)for(let j=0;j<=columns;j++){
      const n=emit(i,j,i/rows,j/columns);
      if(i&&j)index.push(n-columns-2,n-1,n-columns-1,n-columns-1,n-1,n)
    }
    return base
  }
  const rings=[
    // length, half-width, height, spine
    [.443,.004,.006,-.022],[.428,.034,.024,-.017],[.386,.067,.053,-.011],
    [.335,.083,.073,-.005],[.281,.087,.094,.001],[.202,.09,.111,.008],
    [.13,.091,.119,.012],[.057,.087,.116,.015],[-.016,.077,.106,.017],
    [-.089,.065,.09,.016],[-.148,.051,.07,.009],[-.209,.033,.052,.007],
    [-.28,.018,.036,.007],[-.333,.008,.031,.006]
  ];
  surface(rings.length-1,16,(i,j,s,u)=>{
    const [z,w,h,c]=rings[i],a=TAU*u;
    const before=rings[Math.max(0,i-1)],after=rings[Math.min(rings.length-1,i+1)];
    const tilt=(Math.abs(cos(a))*(after[1]-before[1])+Math.abs(sin(a))*(after[2]-before[2]))/(before[0]-after[0]);
    return v([w*cos(a),c+h*sin(a),z],[cos(a)*h/w,sin(a),tilt],0)
  });
  for(const s of [-1,1]){
    surface(5,8,(i,j,t,u)=>{
      const x=cos(PI*t),a=sin(PI*t),y=cos(TAU*u)*a,z=sin(TAU*u)*a;
      return v([s*.07+x*.012,.019+y*.016,.354+z*.017],[x,y,z],2)
    });
    for(const k of [0,1]){
      const root=k?-.073:.232,rad=k?.67:1;
      surface(7,8,(i,j,t,u)=>{
        const arc=.7+.3*sin(PI*u);
        return v([s*(k?.042:.069)+s*t*arc*(.105-.036*u)*rad,-.038-.035*t-.023*sin(PI*t),root-.073*u-t*rad*(.021+.153*u)],[s*.27,.84,-.16],1)
      })
    }
  }
  surface(10,9,(i,j,t,u)=>{
    const h=.11-.038*u+.063*t*(.195+.805*(1-u))*(.36+.64*sin(PI*u));
    return v([.012*sin(u*PI)*t,h,.182-.318*u-.086*t],[1,.09,0],1)
  });
  surface(10,12,(i,j,t,u)=>{
    const lobe=Math.pow(Math.abs(u-.5)*2,1.51);
    return v([.008*cos(t*PI)*sin(u*PI),.003+(2*u-1)*(.033+.093*t),-.312-t*(.131+.132*lobe)],[1,.065,.03],3)
  });
  const g=new T.InstancedBufferGeometry();
  g.setIndex(index);
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  g.setAttribute('part',new T.Float32BufferAttribute(part,1));
  for(const key of ['motion','swim','style']){
    g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(4*128),4).setUsage(T.DynamicDrawUsage))
  }
  return g
}

const vertex=/* glsl */`
attribute vec4 motion,swim,style;
attribute float part;
varying vec3 world,norm,point;
varying vec4 id;
uniform float waterY;
void main(){
  vec3 p=position;
  float fin=step(2.5,part);
  p.z-=fin*style.w*.102;
  float tail=clamp(.391-p.z,0.,1.05);
  float phase=swim.z-6.22*tail;
  float k=tail*tail;
  float sway=.111*style.y*sin(phase)-.042*swim.w;
  float dx=2.*tail*sway-k*.691*style.y*cos(phase);
  float pitch=style.z;
  if(part==1.&&abs(p.x)>.06)p.y+=sin(swim.z*.477)*.023;
  p.x+=sway*k;
  p.z+=.028*k*abs(dx);
  p.y+=pitch*p.z;
  vec3 forward=vec3(swim.x,0.,swim.y);
  vec3 side=vec3(swim.y,0.,-swim.x);
  mat3 local=mat3(side,vec3(0.,1.,0.),forward);
  norm=local*normalize(vec3(normal.x-dx*normal.z,normal.y,normal.z+dx*normal.x-pitch*normal.y));
  world=motion.xyz+motion.w*(local*p);
  point=position;
  id=vec4(part,style.x,swim.z,motion.w);

  // Snell's law, solved on the level surface. We reproject each vertex
  // through the interface; normal-map ripples refract this pass again.
  vec3 ray=world-cameraPosition;
  float h=cameraPosition.y-waterY,depth=max(.001,waterY-world.y);
  vec2 air=ray.xz;
  for(int j=0;j<3;j++){
    float q=dot(air,air);
    air=ray.xz-depth*air*inversesqrt(max(.0001,1.77689*h*h+.77689*q));
  }
  vec3 hit=vec3(cameraPosition.x+air.x,waterY,cameraPosition.z+air.y);
  vec4 clip=projectionMatrix*viewMatrix*vec4(hit,1.);
  vec4 original=projectionMatrix*viewMatrix*vec4(world,1.);
  clip.z=original.z*clip.w/original.w;
  gl_Position=clip;
}`;
const fragment=/* glsl */`
uniform vec3 sun,base,direct;
uniform float waterY,time,night;
varying vec3 world,norm,point;
varying vec4 id;
${shadowFilter}
void main(){
  float mark=id.y;
  vec3 pigment=mix(vec3(.881,.166,.046),vec3(1.,.55,.098),smoothstep(.31,.53,mark));
  float sinuous=sin(17.*point.z+mark*152.)+sin(31.*point.x+51.*mark+24.*point.z)*.61
      +sin(point.y*27.+point.z*8.)*.61+sin(point.x*84.+point.z*78.)*.19;
  if(mark>.51){
    pigment=mix(vec3(.959,.255,.059),vec3(.994,.939,.829),smoothstep(-.217,.071,sinuous));
    if(mark>.727)pigment=mix(pigment,vec3(.105,.092,.107),smoothstep(.92,1.22,-sinuous));
    if(mark>.934)pigment=mix(vec3(.122,.114,.141),vec3(.376,.352,.27),smoothstep(.28,1.71,sinuous));
  }
  float alpha=1.;
  vec3 n=normalize(norm);
  if(id.x>.5){
    if(id.x>1.5&&id.x<2.5)pigment=vec3(.045,.037,.021);
    else{
      float ray=cos((point.y*21.+point.z*14.)*17.)*.079;
      pigment=mix(pigment,vec3(.97,.802,.517),.38+ray);
      alpha=id.x>2.5?.802:.532;
      n=normalize(vec3(n.x,.57,n.z));
    }
  }else{
    // Alternating scale edges, a dark operculum and bright flank.
    float row=floor(point.z*30.);
    float scale=.553+.447*cos(188.496*point.z+1.63*cos(point.x*153.+row*3.14159));
    pigment*=.943+.077*scale-.113*(1.-smoothstep(.0,.009,abs(point.z-.269-.15*point.y)));
  }
  float depth=waterY-world.y;
  vec3 L=normalize(vec3(.75*sun.x,sqrt(1.-.5625*dot(sun.xz,sun.xz)),.75*sun.z));
  float lit=shade(vec3(world.x,waterY,world.z),vec3(0.,1.,0.),.85);
  float caustic=sin(world.x*18.+world.z*13.+time*1.72)+sin(world.z*32.-time*2.35);
  float diffuse=.57*max(dot(n,L),0.)+.24+.096*caustic;
  vec3 col=pigment*(base*1.66+lit*direct*diffuse)*(.752+.232*n.y);
  col+=lit*direct*pow(max(0.,dot(n,normalize(L+normalize(cameraPosition-world)))),33.)*.079;
  float pass=exp(-max(.0,depth-.071)*1.858);
  gl_FragColor=vec4(col,alpha*pass*(1.-.592*night));
}`;
export function makeCarp(u,waterY,small){
  const scene=new T.Scene(),schools=shoals(),g=carp();
  const shader=new T.ShaderMaterial({
    vertexShader:vertex,fragmentShader:fragment,
    uniforms:{...u,waterY:uniform(waterY)},side:T.DoubleSide});
  const body=new T.Mesh(g,shader);body.frustumCulled=false;scene.add(body);
  const target=new T.WebGLRenderTarget(1,1,{samples:small?0:4});
  const on=uniform(0),saved=new T.Color(),origin=new T.Vector3(),sphere=new T.Sphere(origin,1);
  const uniforms={carpImage:uniform(target.texture),carpOn:on};
  function render(renderer,camera,frustum){
    on.value=0;
    const c=camera.position;
    if(c.y>23.3||c.y<waterY||Math.abs(c.x)>330)return;
    const t=u.time.value,a=g.attributes;
    let n=0;
    for(const group of schools){
      const {x,z,w,d}=group;
      if(Math.abs(x-c.x)+Math.abs(z-c.z)>42)continue;
      sphere.radius=Math.max(w,d)+.47;
      origin.set(x,waterY,z);
      if(!frustum.intersectsSphere(sphere))continue;
      advance(group,t,u.snow.value);
      for(const f of group.members){
        if(n>=a.style.count)break;
        a.motion.setXYZW(n,f.x,waterY-f.depth,f.z,f.len);
        a.swim.setXYZW(n,f.vx,f.vz,f.tail,clamp(f.turn,-2.2,2.2));
        a.style.setXYZW(n,f.pattern,clamp(f.speed/f.len,.64,1.6),clamp(-f.vertical/(.216+f.speed),-.28,.14),f.pattern>.832?1:0);
        n++
      }
    }
    if(!n)return;
    g.instanceCount=n;
    a.motion.needsUpdate=a.style.needsUpdate=a.swim.needsUpdate=true;
    const longest=small?704:1216,aspect=camera.aspect;
    target.setSize(Math.round(longest*Math.min(1,aspect)),Math.round(longest*Math.min(1,1/aspect)));
    renderer.getClearColor(saved);
    const alpha=renderer.getClearAlpha();
    renderer.setClearColor(0,0);
    renderer.setRenderTarget(target);renderer.render(scene,camera);
    renderer.setClearColor(saved,alpha);
    on.value=1
  }
  return {uniforms,render,disturb:(x,z)=>rippleThrough(schools,x,z)}
}
