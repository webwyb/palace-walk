// A short, shadowed volume in front of the lens. The broad atmospheric
// perspective of the distant city lives in light.js. This pass only treats
// the dusty air between eaves, trunks and open courtyards close to the eye.
import * as T from 'three';
import {uniform} from './light.js';
import {clamp} from './masonry.js';

// Integrate visibility along each ray up to its first opaque surface.
// Orthographic light-space positions interpolate linearly. Quadratic
// placement puts the shortest steps beside the eye and the nearest doors.
const fog=/*glsl*/`
varying vec2 vUV;
uniform sampler2D depths;
uniform highp sampler2DShadow nearZ,wideZ;
uniform vec4 depthInfo;
uniform mat4 nearSun,wideSun,eyeBasis;
uniform float aspect;
float shadowAt(vec3 p,vec3 q){
  float edge=max(abs(p.x-.5),abs(p.y-.5));
  if(edge<.45)return texture(nearZ,p);
  float cover=texture(wideZ,q);
  if(edge>.497)return cover;
  return mix(texture(nearZ,p),cover,smoothstep(.45,.497,edge));
}
void main(){
  float z=texture2D(depths,vUV).r;
  float depth=depthInfo.x/(depthInfo.y-z*depthInfo.z);
  vec3 ray=mat3(eyeBasis)*vec3((vUV-.5)*vec2(aspect,1.)*depthInfo.w,-1.);
  float travel=min(105.,depth*length(ray));
  vec3 eye=eyeBasis[3].xyz;
  vec3 axis=normalize(ray)*travel;
  vec3 first=(nearSun*vec4(eye,1.)).xyz*.5+.5;
  vec3 last=(wideSun*vec4(eye,1.)).xyz*.5+.5;
  vec3 stepA=mat3(nearSun)*axis*.5;
  vec3 stepB=mat3(wideSun)*axis*.5;
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float lit=0.;
  float medium=0.;
  const int count=STEPS;
  const float dt=1./float(count);
  for(int i=0;i<count;i++){
    float a=(float(i)+jitter)*dt;
    float t=.331*a+.669*a*a;
    float h=max(eye.y+axis.y*t-4.1,0.);
    float density=exp2(-h*.036-t*travel*.0132)*dt*(.331+1.338*(float(i)+.5)*dt);
    float open=shadowAt(first+stepA*t,last+stepB*t);
    lit+=density*open;
    medium+=density;
  }
  gl_FragColor=vec4(lit,sqrt(min(1.,depth/105.)),medium,1.);
}`;

// Depth-aware, compact reconstruction. Weight the four nearest rays and
// skip samples on the wrong side of a roof contour. No extra light from
// a sun hidden below the horizon, and no screen-space flare sprites.
export const airResolve=/*glsl*/`
uniform sampler2D radiance;
uniform mat4 eyeBasis;
uniform vec3 lightTravel,lightHue;
uniform float scatter,aspect;
uniform vec2 grid;
vec3 air(vec3 base,vec2 uv,float z){
  if(scatter<.0001)return base;
  vec3 ray=mat3(eyeBasis)*vec3((uv-.5)*vec2(aspect,1.)*depthInfo.w,-1.);
  float d=length(ray)*z;
  float nearEye=min(105.,d);
  float mu=max(0.,dot(normalize(ray),lightTravel));
  float aligned=pow(mu,7.);
  float forward=pow(mu,39.);
  float rim=pow(mu,144.);
  float phase=.049+.162*mu*mu+.661*aligned+.893*forward+.957*rim;
  float linearZ=sqrt(min(1.,z/105.));
  vec2 pos=uv*grid-.5,q=fract(pos);
  vec3 sum=vec3(0.);
  for(int j=0;j<2;j++)for(int i=0;i<2;i++){
    vec2 k=vec2(float(i),float(j));
    vec3 a=texture2D(radiance,(floor(pos)+k+.5)/grid).rgb;
    float dz=abs(a.g-linearZ);
    vec2 b=1.-abs(q-k);
    float w=(.042+b.x*b.y)/(.001+dz*dz);
    sum+=w*vec3(a.r,a.b,1.);
  }
  vec2 s=sum.xy/max(sum.z,.001);
  float open=s.x/max(.037,s.y);
  float medium=nearEye*s.x;
  // Keep the sun disk in the sky dome. In the clear, the colour grade
  // already includes the distance haze. Model local extinction only once.
  float transmission=1.-smoothstep(74.,431.,d)*.779;
  float middle=4.*open*max(0.,1.-open);
  float balance=.738+.784*middle;
  float energy=medium*phase*scatter*balance*transmission;
  vec3 glow=lightHue*energy;
  // Single-scattering adds radiance. Lift the dark smoke-coloured
  // shadows more readily than gilded surfaces in the sun.
  return sqrt(base*base+glow*(.21+.53*base)*max(vec3(.0),1.-base));
}`;

export function airlight(u,f,vertexShader,camera,disabled,mobile){
  const grid=new T.Vector2(1,1);
  const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  Object.assign(f,{
    eyeBasis:uniform(camera.matrixWorld),aspect:uniform(1),grid:uniform(grid),lightTravel:u.sun,
    lightHue:uniform(new T.Vector3()),radiance:uniform(disabled?u.mineral.value:target.texture),scatter:uniform(0)
  });
  const scene=new T.Scene();
  const mat=new T.ShaderMaterial({
    uniforms:{...f,nearSun:u.nearSun,wideSun:u.wideSun,nearZ:u.nearZ,wideZ:u.wideZ},
    vertexShader,fragmentShader:fog,depthWrite:false,depthTest:false,defines:{STEPS:mobile?23:36}
  });
  scene.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));
  const ramp=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  return (renderer,postCamera)=>{
    const y=camera.position.y;
    const sun=u.sun.value,h=sun.y;
    const haze=(.38+.62*(1-ramp(.117,.55,h)))*ramp(.004,.072,h);
    const enabled=disabled?0:(1-ramp(26,96,y))*(1-ramp(.797,.856,u.hours.value));
    const strength=enabled*haze*(1-.944*u.rain.value)*(1-.854*u.snow.value);
    f.scatter.value=strength*.00871;
    if(f.scatter.value<.0001)return;
    const c=u.direct.value;
    f.lightHue.value.set(1,.119+.773*Math.sqrt(c.y/c.x),.053+.707*Math.sqrt(c.z/c.x));
    const scale=mobile?.254:.284;
    const k=Math.min(scale,(mobile?432:812)/Math.max(f.size.value.x,f.size.value.y));
    grid.set(Math.max(1,Math.round(f.size.value.x*k)),Math.max(1,Math.round(f.size.value.y*k)));
    target.setSize(grid.x,grid.y);f.aspect.value=camera.aspect;
    renderer.setRenderTarget(target);renderer.render(scene,postCamera)
  }
}
