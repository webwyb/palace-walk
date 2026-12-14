import * as T from 'three';
import {PI,TAU,sin,cos,rng,clamp} from './masonry.js';
import {uniform} from './light.js';
import {runoff} from './runoff.js';
import {makeDrizzle} from './drizzle.js';
// The transparent, animated pass reads the very same depth buffer as the
// architecture. Birds can disappear behind a ridge and flakes behind rails.
const visible=`
uniform sampler2D depths;
uniform vec2 size;
bool beyond(float bias){
 return gl_FragCoord.z-bias>texture2D(depths,gl_FragCoord.xy/size).r;
}
`;
const moteV=`
uniform float time,snow;
uniform vec2 size;
uniform vec3 wind;
uniform sampler2D contact;
attribute float seed;
varying float alpha,rotation;
void main(){
  float t=time+seed*89.;
  float falling=snow>.01?1.:0.;
  float life=falling>0.?snow:1.;
  float vx=t*(.35+.46*seed)+sin(t*.72)*.43;
  vec3 center=cameraPosition+wind;
  float span=falling>0.?54.:33.;
  vec3 p=position*span+vec3(vx,-t*(.84+.7*seed),cos(seed*12.+t*.69)*.74+sin(.439*t)*.46);
  p=mod(p-center+span*.5,span)-span*.5;
  float opacity=1.-smoothstep(.31*span,.5*span,length(p));
  p+=center;
  vec4 v=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*v;
  float reach=clamp(-v.z,.001,75.);
  float visibility=smoothstep(.57,3.,reach)*(1.-smoothstep(27.,48.,reach));
  alpha=opacity*visibility*life*smoothstep(-.4,.74,p.y)*(.63+seed*.36);
  if(alpha>.001){
    vec2 uv=vec2((p.x+540.)/1080.,(390.-p.z)/1080.);
    float shelter=textureLod(contact,uv,0.).g*63.75;
    alpha*=smoothstep(-.82,.38,p.y-shelter);
  }
  rotation=seed*48.+time*(1.9+seed);
  gl_PointSize=clamp((.02+.052*seed)*size.y/reach,1.15,falling>0.?10.:18.);
}`;
const moteF=`
${visible}
uniform float snow,night;
varying float alpha,rotation;
void main(){
 if(alpha<.014||beyond(.0000014))discard;
 vec2 p=gl_PointCoord*2.-1.;
 vec3 c=vec3(.977,.987,1.)*(1.-night*.21);
 float f=1.-smoothstep(.15,1.,length(p));
 if(snow<.01){
   float a=cos(rotation),b=sin(rotation);
   vec2 q=mat2(a,b,-b,a)*p;
   float x=q.x/(.12+.53*abs(cos(rotation*.625)));
   f=(1.-smoothstep(.67,.91,length(vec2(x,q.y))))*smoothstep(-.85,.56,q.y);
   c=mix(vec3(.91,.42,.093),vec3(1.,.867,.2),.5+.45*sin(rotation))*(1.-.61*night);
 }
 gl_FragColor=vec4(c,alpha*f);
}`;
const swiftV=`
uniform float time;
uniform vec3 sun;
attribute vec4 seed;
attribute float shade;
varying float alpha,glint;
void main(){
  float t=time*(.288+.015*cos(seed.z*.62))+seed.x;
  vec3 pos=vec3(seed.y+cos(t)*27.,seed.w+sin(t*.753)*2.65,seed.z+sin(t)*19.);
  vec3 dir=normalize(vec3(-27.*sin(t),1.99*cos(t*.753),19.*cos(t)));
  vec3 wing=normalize(cross(dir,vec3(0.,1.,0.)));
  vec3 up=cross(wing,dir);
  float phase=time*(29.91+sin(seed.x*13.)*2.7)+seed.z*32.;
  float glide=smoothstep(-.156,.41,cos(phase*.0429));
  float bank=-.366+.294*sin(t*2.0)+.07*sin(phase*.21);
  float wrist=smoothstep(.096,.426,abs(position.x));
  float flap=sin(phase-wrist*.79)*glide;
  float angle=bank+sign(position.x)*(.13+.72*flap-.167*wrist);
  float scale=1.02+.103*sin(seed.y*45.);
  vec3 p=position;
  p.z+=wrist*(.038*cos(phase-1.42)*glide+.011*sin(phase*.12));
  p.y+=.043*glide*sin(phase+.606);
  p.xy=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p.xy;
  vec3 world=pos+scale*(wing*p.x+up*p.y+dir*p.z);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  float d=distance(world,cameraPosition);
  alpha=smoothstep(.7,3.8,d)*(1.-smoothstep(127.,202.,d));
  glint=shade*(.654+.61*max(0.,dot(sun,up*cos(angle)-wing*sin(angle))));
}`;
const swiftF=`
${visible}
uniform float night,snow;
varying float alpha,glint;
void main(){
  if(alpha<.01||beyond(.0000001))discard;
  gl_FragColor=vec4(vec3(.085,.079,.081)+glint*vec3(.14,.125,.11),alpha*(1.-night)*(1.-snow)*.968);
}`;
function flock(uniforms){
  const pos=[],seeds=[],shade=[],r=rng(5212);
  for(const [x,y,z] of [[-25,37.14,25],[24,40,-2],[11,28.6,209],[-17,34,364],[39,31,-367],[24,19,-506],[369,29,-634],[-63,30,-126],[0,40,-668],[0,46,-762]]){
    const n=Math.floor(r(4,8));
    const a=r(0,TAU);
    for(let i=0;i<n;i++){
      const seed=[a+i*.141+r(-.06,.08),x+r(-2,2),z+r(-7,7),y+r(-2,3)];
      const tri=(a,b,c,light=.388)=>{
        pos.push(...a,...b,...c);seeds.push(...seed,...seed,...seed);shade.push(light,light,light)
      };
      const quad=(a,b,c,d,light)=>{tri(a,b,d,light);tri(b,c,d,light)};
      // Streamlined body and white chin. The curved sickle wings sweep back
      // at the wrists and the primaries trail the upper arm in each beat.
      const body=[[.219,.004,.016],[.176,.04,.027],[.088,.057,.006],[-.009,.063,0],[-.101,.039,-.013],[-.159,.019,-.017]];
      const ring=(j,i)=>{
        const [z,w,h]=body[j];
        return [w*cos(TAU*i/8),h+w*sin(TAU*i/8)*.934,z]
      };
      for(let j=0;j<body.length-1;j++)for(let k=0;k<8;k++){
        quad(ring(j,k),ring(j,k+1),ring(j+1,k+1),ring(j+1,k),j===1&&k>4&&k<7?2.611:k<4?.53:.278)
      }
      for(const s of [-1,1]){
        const rows=[[.011,.025,.094,-.126],[.089,.041,.108,-.075],[.159,.061,.118,-.048],
          [.223,.069,.119,-.024],[.288,.057,.099,-.017],[.348,.042,.062,-.037],
          [.403,.03,.008,-.064],[.449,.015,-.061,-.113],[.493,.004,-.151,-.172],[.501,-.006,-.191,-.192]];
        const edge=(j,t)=>{
          const [x,y,z,w]=rows[j];
          return [s*x,y+sin(t*PI)*.012,z*(1-t)+t*w]
        };
        for(let j=0;j<rows.length-1;j++){
          quad(edge(j,0),edge(j+1,0),edge(j+1,.546),edge(j,.546),.562);
          quad(edge(j,.546),edge(j+1,.546),edge(j+1,1),edge(j,1),.29+.078*j);
          if(j<7){
            const tip=edge(j+1,1);
            tri(edge(j,.823),edge(j+1,.84),[tip[0]+s*.005,tip[1],tip[2]-.037],.316)
          }
        }
        quad([0,-.013,-.106],[s*.036,-.007,-.091],[s*.086,-.013,-.265],[0,-.016,-.181],.505);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('seed',new T.Float32BufferAttribute(seeds,4));
  geo.setAttribute('shade',new T.Float32BufferAttribute(shade,1));
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:swiftV,fragmentShader:swiftF,uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,depthTest:false,forceSinglePass:true}));
  mesh.frustumCulled=false;
  return mesh
}
function lights(data,uniforms){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(data.lights.flat(),3));
  const p=new T.Points(g,new T.ShaderMaterial({
    uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,
    vertexShader:`
    uniform vec2 size;uniform float night;
    varying float alpha;
    void main(){
      vec4 view=viewMatrix*vec4(position,1.);
      float dist=length(view.xyz);
      view.xyz*=1.-.57/max(1.,dist);
      gl_Position=projectionMatrix*view;
      gl_PointSize=clamp(size.y*(6.62/max(1.,-view.z)),3.,296.);
      alpha=night*(1.-smoothstep(102.,328.,dist));
    }`,
    fragmentShader:`
    ${visible}
    varying float alpha;
    void main(){
      float r=length(gl_PointCoord*2.-1.);
      if(alpha<.03||r>1.||beyond(.000001))discard;
      float w=exp(-r*r*5.)*.18+exp(-r*r*49.)*.56;
      gl_FragColor=vec4(1.,.432,.158,alpha*w);
    }`
  }));
  return p
}
export function makeLife(data,u,f){
  const scene=new T.Scene(),r=rng(1222);
  const vars={...u,depthInfo:f.depthInfo,depths:f.depths,size:f.size,wind:uniform(new T.Vector3())};
  const birds=flock(vars),lamps=lights(data,vars);
  const count=9200;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:3*count},()=>r()),3));
  g.setAttribute('seed',new T.Float32BufferAttribute(Array.from({length:count},()=>r()),1));
  const flakes=new T.Points(g,new T.ShaderMaterial({uniforms:vars,vertexShader:moteV,fragmentShader:moteF,depthWrite:false,depthTest:false,transparent:true}));
  flakes.frustumCulled=false;
  const drizzle=makeDrizzle(vars);
  vars.waterAge=uniform(99);
  const water=runoff(data,vars);
  let accumulation=0,stamp=null;
  scene.add(birds,lamps,flakes,water,drizzle);
  return function draw(renderer,camera){
    const p=camera.position;
    const amongTrees=(Math.abs(p.x)>117||p.z< -461||p.z>344)&&p.y<26;
    const snowy=u.snow.value>.01;
    const wet=u.rain.value>.009;
    drizzle.visible=wet;
    const t=u.time.value;
    if(!wet)accumulation=0;
    else if(stamp==null||u.rain.value===1&&accumulation===0||t<stamp)accumulation=99;
    else accumulation+=Math.max(0,t-stamp)*u.rain.value;
    stamp=t;vars.waterAge.value=accumulation;
    water.visible=wet&&p.y<65&&Math.abs(p.x)<125&&p.z>-214&&p.z<123;
    birds.visible=!snowy&&!wet&&u.night.value<.63;
    lamps.visible=u.night.value>.01;
    flakes.visible=snowy||(amongTrees&&!wet);
    if(flakes.visible||wet){
      camera.getWorldDirection(vars.wind.value);vars.wind.value.multiplyScalar(wet?11.2:snowy?15.7:8.7);
      g.setDrawRange(0,snowy?count:308)
    }
    renderer.autoClear=false;renderer.render(scene,camera);renderer.autoClear=true
  }
}
