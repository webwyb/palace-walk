import * as T from 'three';
import {rng} from './masonry.js';

// Flow leaves the actual stone lip. Retarded release time keeps individual
// ripples travelling down the trajectory as the head of water changes. The
// transfer surfaces at zero, 2.77 and 5.32 metres are part of the geometry.
const runoffV=/* glsl */`
uniform float time,rain,waterAge;
uniform vec2 size;
attribute vec4 mouth;
attribute vec4 flow;
varying float alpha,phase,slip;
varying vec2 coord;
float supply(float t){
  float beat=flow.z*6.2831853;
  float tide=.809+.122*sin(t*1.72+beat*2.)+.057*sin(t*3.1+beat);
  return tide*(.282+.87*flow.w)*smoothstep(.41,.939,rain);
}
vec3 path(float t,float span){
  float duration=t*span;
  float release=time-duration;
  float surge=supply(release);
  vec2 nozzle=flow.xy;
  vec2 side=vec2(-nozzle.y,nozzle.x);
  float wobble=sin(release*21.82+flow.z*61.2)+.362*sin(release*36.8+flow.z*12.7);
  vec2 run=nozzle*(duration*(.214+surge*.836)+.014)+side*(wobble*.006*t);
  return mouth.xyz+vec3(run.x,-4.905*duration*duration,run.y);
}
void main(){
  float viewDistance=distance(cameraPosition,mouth.xyz);
  float wet=rain*(1.-smoothstep(28.,62.,viewDistance))*smoothstep(.31+flow.z*2.9,1.73+flow.z*2.9,waterAge);
  float duration=sqrt(mouth.w/4.905);
  float k=flow.z*71.37;
  float t=position.y;
  vec3 p;
  phase=k;
#ifdef SPRAY
  float i=position.z;
  float a=fract(time*(1.843+.456*fract(k))+i*.38197+flow.w*1.6);
  float turn=(i*2.39996+k)+floor(time*1.243+i*.267)*.561;
  float wave=.227+.672*fract(k+i*.63927);
  float height=.034+.109*wave;
  p=path(1.,duration);
  p.y+=height*4.*a*(1.-a);
  p.xz+=vec2(cos(turn),sin(turn))*a*(.109+wave*.195);
  alpha=wet*(1.-a)*.74;
  slip=a;
  vec4 eye=viewMatrix*vec4(p,1.);
  float extent=max(.009,-eye.z*.00107);
  eye.xy+=position.xy*extent*vec2(.832,1.211+wave);
  gl_Position=projectionMatrix*eye;
  coord=position.xy;
#else
  float jet=supply(time-duration*t);
  slip=jet;
  p=path(t,duration);
  vec3 tangent=path(t+.017,duration)-p;
  vec3 across=cross(tangent,cameraPosition-p);
  across*=inversesqrt(max(.00000001,dot(across,across)));
  float density=.761+.153*sin((time-t*duration)*37.+k)+.091*sin((time-t*duration)*78.1+k*.217);
  float split=smoothstep(.047,.69,t);
  float width=(.013+jet*.027)*mix(1.0,density,split)*(.51+.49*exp(-7.12*t));
  float minSize=1.42*viewDistance/(size.y*projectionMatrix[1][1]);
  alpha=wet*(.223+.291*jet+.107*density)*min(1.,width/max(.0001,minSize));
  vec3 v=p+across*position.x*max(minSize,width);
  gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
  coord=vec2(position.x,t);
#endif
}
`;
const runoffF=/* glsl */`
uniform sampler2D depths;
uniform vec2 size;
uniform float time,night;
varying float alpha,phase,slip;
varying vec2 coord;
void main(){
  if(alpha<.005||gl_FragCoord.z>texture2D(depths,gl_FragCoord.xy/size).r+.000000117)discard;
  float op=alpha;
  vec3 c=vec3(.817,.879,.897);
#ifdef SPRAY
  op*=1.-smoothstep(.13,.96,length(coord));
#else
  float k=coord.y;
  float r=coord.x;
  float t=time-k*.696;
  float bias=sin(phase+t*41.)*.189+cos(90.167*t+k*5.)*.053;
  float ripple=sin(31.*t+phase+sin((r+bias)*3.328))*.5+.5;
  float glaze=smoothstep(.274,.783,abs(r+bias));
  float gleam=1.-smoothstep(.086,.383,abs(r-.412-bias));
  float surface=.66+.157*glaze+.246*gleam+.188*ripple;
  c*=surface;
  op*=1.-smoothstep(.696,.987,abs(r));
  float droplets=abs(sin(t*66.1+phase*.327+r*1.868+sin(t*34.8)));
  op*=mix(1.,smoothstep(.125,.617,droplets),smoothstep(.281,.948,k)*.813);
  op*=smoothstep(.01,.08,k)*(.427+.661*glaze+.507*gleam+.287*slip);
#endif
  gl_FragColor=vec4(c*(1.-.577*night),op);
}
`;
export function runoff(data,uniforms){
  const front=new T.Group(),r=rng(87532);
  const p=[],v=[];
  for(const [x,y,z,drop,dx,dz,open] of data.outlets){
    if(!open)continue;
    p.push(x,y,z,drop);
    v.push(dx,dz,r(),r(.081,1))
  }
  const sources=new T.InstancedBufferAttribute(new Float32Array(p),4);
  const streams=new T.InstancedBufferAttribute(new Float32Array(v),4);
  for(const spray of [false,true]){
    const pos=[],index=[];
    if(spray){
      for(let j=0;j<9;j++){
        const a=pos.length/3;
        pos.push(-1,-1,j,1,-1,j,1,1,j,-1,1,j);
        index.push(a,a+1,a+2,a,a+2,a+3)
      }
    }else{
      const n=19;
      for(let i=0;i<=n;i++){
        const a=i*2,t=i/n;
        pos.push(-1,t,0,1,t,0);
        if(i)index.push(a-2,a-1,a,a,a-1,a+1)
      }
    }
    const geo=new T.InstancedBufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('mouth',sources);geo.setAttribute('flow',streams);
    geo.instanceCount=p.length/4;geo.setIndex(index);
    const mat=new T.ShaderMaterial({defines:spray?{SPRAY:1}:{},uniforms,vertexShader:runoffV,fragmentShader:runoffF,
      side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false,forceSinglePass:true});
    const mesh=new T.Mesh(geo,mat);
    mesh.frustumCulled=false;front.add(mesh)
  }
  return front
}
