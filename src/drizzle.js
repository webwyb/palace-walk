import * as T from 'three';
import {rng} from './masonry.js';

// The moving rain lives in a toroidal volume centred in front of the camera.
// Each drop is a tapered quad stretched along its own velocity. Occlusion
// is evaluated against both the roof map and the actual scene depth.
const rainV=/* glsl */`
uniform float time,rain,night;
uniform sampler2D contact;
uniform vec2 size;
uniform vec3 wind;
attribute vec4 origin;
varying float alpha,glow;
varying vec2 coord;
void main(){
  float speed=7.65+origin.w*3.513;
  vec3 velocity=vec3(1.11+.317*sin(12.365*origin.w),-speed,.539);
  float span=43.77;
  vec3 center=cameraPosition+wind;
  vec3 p=origin.xyz*span+time*velocity;
  vec3 delta=mod(p-center+span*.5,span)-span*.5;
  p=delta+center;
  float reach=distance(p,cameraPosition);
  float fade=(1.-smoothstep(.324*span,.5*span,length(delta)))*smoothstep(.19,1.98,reach);
  vec2 uv=vec2((p.x+540.)/1080.,(390.-p.z)/1080.);
  vec4 info=textureLod(contact,uv,0.);
  float light=info.b*exp(-abs(p.y-info.a*31.875)*.342);
  glow=light*night;
  float damp=rain*fade*smoothstep(-.17,.77,p.y-info.g*63.75);
  vec3 view=(viewMatrix*vec4(p,1.)).xyz;
  vec3 stretch=mat3(viewMatrix)*velocity;
  vec2 normal=normalize(vec2(stretch.y,-stretch.x)+vec2(.0001));
  float width=min(.017,max(.00161,-view.z/(size.y*projectionMatrix[1][1])*.973));
  float sizeK=.0144+.0164*origin.w;
  vec3 v=view+stretch*position.y*sizeK;
  v.xy+=normal*position.x*width;
  gl_Position=projectionMatrix*vec4(v,1.);
  coord=position.xy;
  alpha=damp*(.117+.19*origin.w)*(.592+.561*glow)*(1.-smoothstep(15.,34.,reach));
}`;
const rainF=/* glsl */`
uniform sampler2D depths;
uniform vec2 size;
uniform float night;
varying float alpha,glow;
varying vec2 coord;
void main(){
  if(alpha<.005||gl_FragCoord.z>texture2D(depths,gl_FragCoord.xy/size).r+.00000036)discard;
  float fall=1.-abs(coord.y);
  float u=(1.-coord.x*coord.x)*(.317+.68*fall)*(1.-smoothstep(.703,1.,abs(coord.y)));
  vec3 color=mix(vec3(.912,.954,1.)*(1.-.295*night),vec3(1.,.707,.375),glow);
  gl_FragColor=vec4(color,alpha*u);
}`;
// Tiny circles in the puddles are anchored in the courtyard, not to the
// screen. Bridge decks, stone plinths and other raised surfaces occlude them.
const splashV=/* glsl */`
uniform float time,rain;
uniform sampler2D contact;
uniform vec3 wind;
attribute vec4 origin;
varying float alpha,life;
varying vec2 coord;
void main(){
  float t=time*(1.417+origin.w*.331)+origin.z*51.293;
  life=fract(t);
  vec2 seed=fract(origin.xy+vec2(.4578,.3342)*floor(t));
  vec2 center=cameraPosition.xz+wind.xz*.371;
  vec2 delta=mod(seed*26.-center+13.,26.)-13.;
  vec2 xz=delta+center;
  float fade=rain*(1.-smoothstep(7.,13.,length(delta)));
  vec4 info=textureLod(contact,vec2((xz.x+540.)/1080.,(390.-xz.y)/1080.),0.);
  float h=(abs(xz.x)<34.73&&xz.y<44.71&&xz.y>-139.&&cameraPosition.y>8.3)?8.174:.031;
  vec2 p=xz+position.xy*(.053+.114*origin.w);
  alpha=fade*smoothstep(-.094,.42,h-info.g*63.75+.421)*(1.-life)*.462;
  gl_Position=projectionMatrix*viewMatrix*vec4(p.x,h,p.y,1.);
  coord=position.xy;
}`;
const splashF=/* glsl */`
uniform sampler2D depths;
uniform vec2 size;
uniform vec4 depthInfo;
uniform float night;
varying float alpha,life;
varying vec2 coord;
void main(){
  if(alpha<.004)discard;
  float r=length(coord);
  if(r>1.)discard;
  float d=texture2D(depths,gl_FragCoord.xy/size).r;
  float diff=depthInfo.x/(depthInfo.y-depthInfo.z*d)-1./gl_FragCoord.w;
  if(diff<-.029||diff>.448)discard;
  float width=clamp(fwidth(r)*.70,.022,.171);
  float crest=1.-smoothstep(.016,width+.061,abs(r-.085-1.026*life));
  float impact=1.-smoothstep(.04,.142,life);
  float flash=impact*(1.-smoothstep(.076,.29,r));
  gl_FragColor=vec4(vec3(.91,.935,.96)*(1.-night*.5),alpha*(crest*.607+.77*flash));
}`;
function layer(count,vertexShader,fragmentShader,uniforms,r){
  const g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  g.setIndex([0,1,2,0,2,3]);g.instanceCount=count;
  const arr=new Float32Array(count*4);for(let i=0;i<arr.length;i++)arr[i]=r();
  g.setAttribute('origin',new T.InstancedBufferAttribute(arr,4));
  const drops=new T.Mesh(g,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide,
    forceSinglePass:true,transparent:true,depthTest:false,depthWrite:false}));
  drops.frustumCulled=false;
  return drops
}
export function makeDrizzle(uniforms){
  const g=new T.Group(),r=rng(311471);
  g.add(layer(18263,rainV,rainF,uniforms,r),layer(1762,splashV,splashF,uniforms,r));
  return g
}
