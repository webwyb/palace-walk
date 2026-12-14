import * as T from 'three';
import {uniform,atmosphere} from './light.js';
import {isWater} from './city.js';
import {waterBoxes,waterDistance} from './waterways.js';
import {ponds} from './orchard.js';
import {clamp} from './masonry.js';
import {makeCarp} from './carp.js';
const level=-.79,floorY=8.846;
const vertex=/* glsl */`
varying vec3 world;
varying vec4 screen,viewer;
uniform mat4 reflectionVP;
void main(){
 world=(modelMatrix*vec4(position,1.)).xyz;
 screen=reflectionVP*vec4(world,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 viewer=gl_Position;
}`;
const fragment=/* glsl */`
${atmosphere}
varying vec3 world;
varying vec4 screen,viewer;
uniform sampler2D reflectedImage,mineral,slab,carpImage;
uniform float carpOn;
uniform float proximity;
uniform vec3 ripple;
void main(){
  vec3 direction=cameraPosition-world;
  float d=length(direction);
  vec3 v=normalize(direction);
  vec2 p=world.xz;
  if(abs(p.x-154.)<15.&&abs(p.y+331.)<12.5)discard;
  if(world.y>1.){
    vec2 uv=screen.xy/screen.w*.5+.5;
    vec3 polish=texture2D(slab,p/3.521).rgb;
    vec2 grain=texture2D(mineral,p*.419).rg-.5;
    float bright=1.-smoothstep(17.,49.,length(cameraPosition-vec3(0.,10.4,1.1)));
    vec3 floorColor=(vec3(.116,.095,.081)+.048*grain.x)*(.55+.55*bright);
    uv+=(polish.gb-.5)*.024+grain*.009;
    vec3 ref=texture2D(reflectedImage,uv).rgb*.32;
    vec2 off=vec2(.0007,.0025)*(1.+d*.17);
    for(int i=1;i<=3;i++){
      ref+=.113*(texture2D(reflectedImage,uv+off*float(i)).rgb+
                  texture2D(reflectedImage,uv-off*float(i)).rgb);
    }
    float fresnel=pow(clamp(1.-v.y,0.,1.),2.);
    float reflectivity=clamp(.19+.52*fresnel+.13*grain.y,.0,.98);
    vec3 c=mix(floorColor,ref,bright*reflectivity);
    gl_FragColor=vec4(c*(polish.r*.96+.27),1.);
    return;
  }
  vec2 flow=vec2(time*.013,-time*.028);
  vec2 a=(p*vec2(.042,.109)+flow);
  vec2 slope=texture2D(mineral,a*.37).rg-.5;
  slope+=.46*(texture2D(mineral,p*.055-flow*.31).gb-.5);
  slope+=.27*(texture2D(mineral,p*.34+flow*.71).rg-.5);
  vec2 trail=p-ripple.xy;
  float elapse=time-ripple.z;
  float dst=length(trail);
  float radiate=exp(-abs(dst-2.85*elapse)*1.21-abs(elapse)*.58)*sin(dst*8.6-elapse*22.);
  slope+=.98*radiate*trail/max(.1,dst);
  if(rain>.001){
    // Each water ripple expands from a time-varying point on the world grid.
    for(int j=0;j<3;j++){
      float k=float(j);
      vec2 uv=p*(2.45+k*.43)+k*.137;
      vec2 key=floor(uv);
      float t=time*1.387+hash12(key+12.417)*42.;
      float phase=fract(t);
      vec2 ctr=.24*vec2(hash12(key+floor(t)),hash12(key-floor(t)))-.12;
      vec2 rel=fract(uv)-.5-ctr;
      float radius=length(rel)-phase*.42;
      float form=sin(radius*73.)*exp(-abs(radius)*37.);
      slope+=rain*(1.-phase)*form*rel/max(.024,length(rel))*(1.-smoothstep(11.,41.,d));
    }
    slope+=rain*.58*(texture2D(mineral,p*.84-time*.081).rg-.5);
  }
  vec3 n=normalize(vec3(slope.x*.22,1.,slope.y*.22));
  vec3 uvw=screen.xyz/max(.01,screen.w)*.5+.5;
  vec2 r=uvw.xy;
  r+=slope*vec2(.016,.038)*clamp(35./d,.18,1.9);
  float aoi=max(0.,dot(v,n));
  float fresnel=.264+.71*pow(1.-aoi,3.3);
  vec3 water=mix(vec3(.132,.231,.205),vec3(.236,.326,.298),slope.y+.5);
  water*=1.-night*.68;
  if(carpOn>.5&&d<25.){
    vec2 sampleUV=viewer.xy/viewer.w*.5+.5;
    sampleUV+=slope*vec2(.004,.006)*clamp(7.5/d,.3,1.6);
    vec4 animal=texture2D(carpImage,sampleUV);
    float cover=animal.a*(1.-smoothstep(12.,24.4,d))*(1.-rain*.237);
    water=mix(water,animal.rgb,cover);
    fresnel*=1.-cover*.594*smoothstep(.15,.698,aoi);
  }
  float sunGlow=max(dot(reflect(-v,n),sun),0.);
  vec3 gleam=direct*(.46*pow(sunGlow,259.)+.136*pow(sunGlow,37.));
  vec3 ref=mix(horizon*.83,texture2D(reflectedImage,clamp(r,.004,.996)).rgb,proximity);
  vec3 col=mix(water,ref,clamp(fresnel+.13,0.,1.))*(.935+.074*slope.y)+gleam;
  col+=abs(radiate)*.115;
  float birdEye=smoothstep(.33,.86,aoi)*smoothstep(27.,171.,cameraPosition.y);
  vec3 nadir=vec3(.118,.273,.286)*(.87+.22*texture2D(mineral,world.xz*.011).r);
  vec3 highSky=mix(zenith,silver,.25)*(.164+.084*slope.g);
  vec3 skyWater=nadir*(1.-night*.75)+highSky;
  col=mix(col,skyWater+gleam*.35,birdEye*.901);
  col=mix(col,fogColor(-v),hazeAmount(d,cameraPosition.y)*(1.-birdEye*.17));
  gl_FragColor=vec4(col,1.);
}`;
export function makeWater(u,small){
  const mirrored=new T.PerspectiveCamera();
  const target=new T.WebGLRenderTarget(small?640:1248,small?428:805,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true});
  const m=new T.Matrix4(),vp=new T.Matrix4();
  const ripple=new T.Vector3(0,0,-200);
  const carp=makeCarp(u,level,small);
  const vars={...u,...carp.uniforms,reflectedImage:uniform(target.texture),reflectionVP:uniform(vp),proximity:uniform(0),ripple:uniform(ripple)};
  const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:vars});
  const mesh=new T.Mesh(new T.PlaneGeometry(896.4,1085.8),mat);
  mesh.rotation.x=-Math.PI*.5;mesh.position.set(0,level,-158.58);mesh.renderOrder=10;
  mesh.updateMatrixWorld();
  const floor=new T.Mesh(new T.PlaneGeometry(52.38,26.01),mat);
  floor.rotation.x=-Math.PI*.5;floor.position.set(0,floorY,0);floor.renderOrder=10;
  floor.updateMatrixWorld();
  const frustum=new T.Frustum(),clip=new T.Matrix4();
  const bounds=[
    ...ponds.map(([x,z,w,d])=>[x-w*.5,z-d*.5,x+w*.5,z+d*.5]),
    ...waterBoxes,[-448,-701,448,-647],[-448,331,448,384],
    [-448,-647,-394,334],[394,-647,448,334]
  ].map(([x,z,X,Z])=>new T.Box3(new T.Vector3(x,level-.02,z),new T.Vector3(X,level+.02,Z)));
  const polished=new T.Box3(new T.Vector3(-26,floorY-.03,-13),new T.Vector3(26,floorY+.03,13));
  const oldEye=new T.Vector3(),oldDir=new T.Vector3(),ray=new T.Vector3(),oldSun=new T.Vector3();
  let stamp=0,lastSnow=0,lastProjection=-1,lastLevel=0,lastRain=0;
  function refresh(renderer,scene,camera,t,moving,cull){
    const c=camera.position;
    const dist=waterDistance(c.x,c.z);
    const prox=clamp(1-(dist-74)/68,0,1)*clamp(1-(c.y-67)/94,0,1);
    vars.proximity.value=prox;
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(clip);
    carp.render(renderer,camera,frustum);
    const inside=Math.hypot(c.x,c.z-1)<49&&c.y>floorY&&c.y<23.2&&c.z>-.86&&frustum.intersectsBox(polished);
    floor.visible=inside;
    const rain=u.rain.value,wet=rain>.002&&!inside&&c.y<149.6;
    const edge=prox>.0001&&bounds.some(b=>b.distanceToPoint(c)<173&&frustum.intersectsBox(b));
    if(!edge)vars.proximity.value=0;
    // Water and damp flagstones share one mirrored pass. Choose a height
    // near the observer, with the river taking precedence along its banks.
    const dais=Math.abs(c.x)<52&&c.z<49&&c.z>-143&&c.y>8.46;
    const elevation=inside?floorY:edge&&dist<24?level:wet?(dais?8.101:-.027):level;
    u.wetPlane.value=wet?elevation:-9;
    if(!inside&&!edge&&!wet)return;
    camera.getWorldDirection(ray);
    if(stamp>0 && lastLevel===elevation&&lastProjection===camera.projectionMatrix.elements[0]&&oldDir.distanceToSquared(ray)<.000001 && oldEye.distanceToSquared(c)<.0025 && oldSun.distanceToSquared(u.sun.value)<.00002 && lastSnow===u.snow.value&&Math.abs(lastRain-rain)<.0008)return;
    oldEye.copy(c);oldDir.copy(ray);oldSun.copy(u.sun.value);lastSnow=u.snow.value;
    lastRain=rain;stamp=t+.0001;lastProjection=camera.projectionMatrix.elements[0];lastLevel=elevation;
    mirrored.copy(camera);
    if(inside||wet){mirrored.far=inside?96:564;mirrored.updateProjectionMatrix()}
    mirrored.position.y=2*elevation-c.y;
    mirrored.up.set(0,-1,0);
    mirrored.lookAt(c.x+ray.x,2*elevation-c.y-ray.y,c.z+ray.z);
    mirrored.updateMatrixWorld();
    m.copy(mirrored.projectionMatrix);
    vp.multiplyMatrices(m,mirrored.matrixWorldInverse);
    mesh.visible=false;floor.visible=false;u.mirror.value=1;
    u.mirrorLevel.value=elevation+(wet?.116:.001);
    // Never sample the texture attached to the active framebuffer.
    u.wetMap.value=u.mineral.value;
    cull(mirrored,'mirror',c,1,u.mirrorLevel.value);
    renderer.setRenderTarget(target);renderer.render(scene,mirrored);
    u.mirror.value=0;mesh.visible=true;floor.visible=inside;
    u.wetProjection.value.copy(vp);
    u.wetMap.value=target.texture;
  }
  function disturb(x,z,t){
    if(!isWater(x,z))return false;
    ripple.set(x,z,t);carp.disturb(x,z);return true
  }
  const reset=()=>{stamp=0;lastProjection=-1;u.wetMap.value=u.mineral.value;u.mirror.value=0};
  return {mesh,floor,refresh,disturb,level,reset,animate:(r,c)=>carp.render(r,c,frustum)}
}
