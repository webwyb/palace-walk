import * as T from 'three';
import {airResolve,airlight} from './air.js';
import {graduation} from './focus.js';
import {drafts} from './lite.js';
import {makeRings} from './bronze.js';
import {makeTabby} from './tabby.js';
import {blockers} from './occlusion.js';
import {visibility,makePicker} from './visibility.js';
import {makeLife} from './seasons.js';
import {makeWater} from './water.js';
import {makeGuidance} from './guidance.js';
import {clamp,mix} from './masonry.js';
import {createLight,illuminate,uniform,gateMotion,worldVertex,worldFragment,skyVertex,skyFragment} from './light.js';
import {citySections} from './city.js';
import mineral from '../assets/mineral.webp';
import brick from '../assets/brick.webp';
import slab from '../assets/slab.webp';
import stone from '../assets/stone.webp';
import glaze from '../assets/glaze.webp';
import paint from '../assets/paint.webp';
import stoneRelief from '../assets/relief.webp';
import inlay from '../assets/inlay.webp';
import clouds from '../assets/cloud.webp';
import skyAtlas from '../assets/sky.webp';
import bough from '../assets/bough.webp';

const screenV=`
varying vec2 vUV;
void main(){
 vUV=uv;
 gl_Position=vec4(position.xy,0.,1.);
}`;
const screenF=`
uniform sampler2D frame,depths;
uniform vec2 size;
uniform vec4 depthInfo;
uniform vec2 lens;
uniform float time;
uniform float quality;
${airResolve}
varying vec2 vUV;
float viewZ(vec2 uv) {
 float z=texture2D(depths,uv).r;
 return depthInfo.x/(depthInfo.y-z*depthInfo.z);
}
float noise(vec2 p){
 return fract(52.982*.01*fract(dot(p,vec2(.06711056,.00583715)))*100.);
}
void main(){
 vec2 uv=vUV;
 float d=viewZ(uv);
 vec3 c=texture2D(frame,uv).rgb;
 float seed=noise(gl_FragCoord.xy);
 // One-sided depth weighting preserves the silhouette of the subject
 // against a distant skyline. No extra reads at architectural distances.
 float blur=min(lens.y*abs(1.-lens.x/d),min(10.21,.00809*min(size.x,size.y)));
 float level=quality*smoothstep(.494,1.52,blur);
 if(level>.003){
   vec3 blurred=c*.74;
   float denom=.74;
   float angle=seed*.61;
   vec2 axis=vec2(cos(angle),sin(angle));
   mat2 rot=mat2(-.73737,.67549,-.67549,-.73737);
   for(int i=0;i<20;i++){
     float r=sqrt((float(i)+.51)/20.);
     vec2 at=uv+axis*(r*blur)/size;
     float z=viewZ(at);
     float sampleBlur=lens.y*(1.-lens.x/z);
     float weight=1.-.296*r;
     if(d>lens.x)weight*=smoothstep(.0,.54,sampleBlur/blur);
     else weight*=smoothstep(.0,.54,-sampleBlur/blur);
     vec3 tex=texture2D(frame,at).rgb;
     weight*=1.+.738*smoothstep(.694,.955,dot(tex,vec3(.243,.682,.075)));
     blurred+=weight*tex;
     denom+=weight;
     axis*=rot;
   }
   c=mix(c,blurred/denom,level);
 }
 float shadow=0.;
 if(d<330.&&quality>.01&&level<.996){
   float pixel=d*depthInfo.w/size.y;
   float radius=clamp(1.34/pixel,2.1,43.);
   float angle=seed*6.283185307;
   vec2 axis=vec2(cos(angle),sin(angle));
   mat2 rot=mat2(-.737,.675,-.675,-.737);
   // Symmetric depth pairs cancel inclines and thin foreground edges.
   for(int j=0;j<7;j++){
     float r=(.054+.136*float(j))*radius+.89;
     vec2 offset=r*axis/size;
     float a=(d-viewZ(uv+offset))/(r*pixel);
     float b=(d-viewZ(uv-offset))/(r*pixel);
     float cover=clamp(a,-1.,1.)+clamp(b,-1.,1.);
     float fade=1.-smoothstep(1.75,8.,max(abs(a),abs(b))*r*pixel);
     shadow+=max(.0,cover-.106)*fade;
     axis*=rot;
   }
   c*=1.-min(shadow*.034,.297)*(1.-level)*(1.-smoothstep(133.,330.,d));
 }
 // Soft veiling light around sunlit balusters, roof glints and lanterns.
 if(quality>.05){
   vec3 lift=vec3(0.);
   vec2 spread=vec2(1.13,.492)/size;
   mat2 twist=mat2(-.837,.547,-.547,-.837);
   for(int i=0;i<8;i++){
     vec3 halo=texture2D(frame,uv+spread*(.77+float(i)*.78)).rgb;
     float high=smoothstep(.764,.971,dot(halo,vec3(.271,.671,.058)));
     lift+=halo*high;
     spread=twist*spread;
   }
   c+=lift*.0086*(vec3(1.)-.31*c);
 }
 c=air(c,uv,d);
 vec2 center=uv-.5;
 float vignette=dot(center*vec2(.938,1.08),center);
 c*=1.011-smoothstep(.04,.64,vignette)*.206;
 c+=vec3(.007,.009,.014)*(1.-c)*.81;
 c+=(seed-.5)*.009;
 gl_FragColor=vec4(c,1.);
}`;
function contactMap(data){
  const c=document.createElement('canvas'),n=2048;
  c.width=c.height=n;
  const g=c.getContext('2d',{alpha:false});
  g.fillStyle='white';g.fillRect(0,0,n,n);
  const k=n/1080;
  g.scale(k,k);g.translate(540,690);
  for(const t of data.occlusion){
    g.save();g.translate(t.x,t.z);g.rotate(-Math.atan2(t.b,t.a));
    for(let i=1;i<=6;i++){
      const dw=i*i*.082;
      g.fillStyle='rgba(0,0,0,'+((.16-.017*i)*t.h)+')';
      g.fillRect(-t.w-dw,-t.d-dw,2*(t.w+dw),2*(t.d+dw))
    }
    g.restore()
  }
  // R is contact occlusion. Pack a roof-height field and the reach and
  // elevation of each nearby lantern into the other three channels. The same
  // map shelters both the settling snow and flakes falling through the scene.
  const pixels=new Uint8Array(g.getImageData(0,0,n,n).data.buffer);
  for(let i=0;i<pixels.length;i+=4)pixels[i+1]=pixels[i+2]=pixels[i+3]=0;
  function paint(x,z,rx,rz,write){
    const l=Math.max(0,Math.floor((x+540-rx)*k)),r=Math.min(n,Math.ceil((x+540+rx)*k));
    const a=Math.max(0,Math.floor((z+690-rz)*k)),b=Math.min(n,Math.ceil((z+690+rz)*k));
    for(let j=a;j<b;j++){
      const dz=(j+.5)/k-690-z;
      for(let i=l;i<r;i++)write((j*n+i)*4,(i+.5)/k-540-x,dz)
    }
  }
  for(const t of data.roofs){
    const x=Math.abs(t.a)*t.w+Math.abs(t.b)*t.d,z=Math.abs(t.a)*t.d+Math.abs(t.b)*t.w;
    const eaves=Math.round(Math.min(63.75,t.y+.52*t.h)*4);
    paint(t.x,t.z,x,z,(index,dx,dz)=>{
      const u=Math.abs(dx*t.a-dz*t.b),v=Math.abs(dx*t.b+dz*t.a);
      if(u<t.w-.17&&v<t.d-.17)pixels[index+1]=Math.max(eaves,pixels[index+1])
    })
  }
  // Project broad panels of light from the actual door bays onto each
  // porch. Lattice, jamb and column shadows lose definition with distance.
  // Bake their footprint and effective height into the same local light
  // field as the lanterns. The shader handles falloff above and below it.
  for(const t of data.windows){
    const depth=t.porch+t.h*1.72,lateral=t.span*.93+t.h*.573;
    const power=t.gain*(.896+.107*Math.sin(t.x*1.371+t.z*.526));
    const r=Math.max(lateral,depth);
    paint(t.x,t.z,r,r,(index,dx,dz)=>{
      const x=Math.abs(dx*t.a-dz*t.b),z=dx*t.b+dz*t.a;
      if(z<-.63||z>depth||x>lateral)return;
      const range=Math.max(0,z-t.porch);
      const half=t.span*.5+range*.143,feather=.478+Math.max(0,z)*.206;
      const edge=Math.min(1,Math.max(0,.5+(half-x)/feather));
      if(!edge)return;
      const shade=.918+.082*Math.cos(x/t.span*37.699/Math.max(1,1+z*.055));
      const falloff=1/(1+(z/(t.h*.866+.107))**2);
      const cutoff=Math.min(1,Math.max(0,(depth-z)*.481));
      const occluded=1.-.739*Math.exp(-((x-half)**2)/(.083+range*.117))*Math.min(1,Math.max(0,z-t.porch+.149));
      const energy=edge*falloff*shade*power*cutoff*cutoff*occluded*Math.min(1,Math.max(.09,(.571+z)*1.76));
      const prev=pixels[index+2]/255,combined=prev+(1-prev)*energy;
      if(combined>.003){
        const height=8*(t.y+Math.max(.11,Math.min(1.742,t.h*.311)-z*.153));
        pixels[index+2]=Math.round(255*combined);
        pixels[index+3]=Math.min(255,Math.round((height*energy+pixels[index+3]*prev)/(energy+prev)))
      }
    })
  }
  for(const [x,y,z] of data.lights){
    const reach=4.82+Math.min(y,12)*.26;
    paint(x,z,reach,reach,(index,dx,dz)=>{
      const dd=dx*dx+dz*dz;
      const weight=Math.round(255*Math.exp(-dd*.074)*(1-Math.min(1,dd/(reach*reach)))**2);
      if(weight>pixels[index+2]){
        pixels[index+2]=weight;pixels[index+3]=Math.min(255,Math.round(y*8))
      }
    })
  }
  const m=new T.DataTexture(pixels,n,n,T.RGBAFormat,T.UnsignedByteType);
  m.flipY=true;m.generateMipmaps=true;
  m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;
  m.needsUpdate=true;return m
}
function platforms(data){
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=2192;
  const g=canvas.getContext('2d',{alpha:false});
  g.fillStyle='white';g.fillRect(0,0,canvas.width,canvas.height);
  g.scale(canvas.width/162,canvas.height/231);g.translate(81,164);
  for(const t of data.footprints){
    g.save();g.translate(t.x,t.z);g.rotate(-Math.atan2(t.b,t.a));
    for(let i=0;i<8;i++){
      const dw=i*i*.017;
      g.fillStyle='rgba(0,0,0,'+((.22-.024*i)*t.h)+')';
      if(t.round){
        g.beginPath();g.ellipse(0,0,t.w+dw,t.d+dw,0,0,Math.PI*2);g.fill()
      }else g.fillRect(-t.w-dw,-t.d-dw,2*(t.w+dw),2*(t.d+dw))
    }
    g.restore()
  }
  return compactMap(g)
}
// Upload only the fields read by the shader and discard the temporary
// RGBA backing store. Relief and ambient masks use red. Leaves need red
// and opacity, clouds need the red and blue noise fields.
function compactMap(g,extra=0){
  const c=g.canvas,w=c.width,h=c.height;
  const source=g.getImageData(0,0,w,h).data;
  const values=new Uint8Array(w*h*(extra?2:1));
  if(extra){
    for(let i=0,j=0;i<values.length;i+=2,j+=4){
      values[i]=source[j];values[i+1]=source[j+extra]
    }
  }else for(let i=0;i<values.length;i++)values[i]=source[i*4];
  c.width=c.height=1;
  const m=new T.DataTexture(values,w,h,extra?T.RGFormat:T.RedFormat,T.UnsignedByteType);
  m.flipY=true;m.generateMipmaps=true;
  m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;
  m.needsUpdate=true;
  return m
}
function textureURL(url,channel,maxWidth){
  return new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>{
      let map;
      try{
        if(channel!=null||image.width>maxWidth){
          const c=document.createElement('canvas');
          c.width=Math.min(image.width,maxWidth);c.height=Math.round(image.height*c.width/image.width);
          const g=c.getContext('2d',{alpha:channel===3});
          g.imageSmoothingQuality='high';
          g.drawImage(image,0,0,c.width,c.height);
          map=channel!=null?compactMap(g,channel):new T.CanvasTexture(c)
        }
      }catch(error){
        // A non-compact relief map can still be sampled via its R channel.
        // Paired fields require their copy to succeed.
        if(channel){reject(error);return}
      }
      if(!map)map=new T.Texture(image);
      map.needsUpdate=true;
      map.wrapS=map.wrapT=T.RepeatWrapping;
      map.anisotropy=4;
      resolve(map);
    };
    image.onerror=()=>reject(new Error('材质读取失败'));
    image.src=url;
  })
}
function makeShadow(size,width){
  const camera=new T.OrthographicCamera(-width/2,width/2,width/2,-width/2,1,2300);
  const target=new T.WebGLRenderTarget(size,size,{format:T.RedFormat,depthBuffer:true,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  const texture=new T.DepthTexture(size,size,T.UnsignedIntType);
  texture.compareFunction=T.LessEqualCompare;
  texture.minFilter=texture.magFilter=T.LinearFilter;
  target.depthTexture=texture;
  return {camera,target,texture,matrix:new T.Matrix4(),at:new T.Vector3(9999,0,9999),width,size}
}
export async function makeView(canvas,{review=false,lite=false,progress=null}={}){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,depth:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  renderer.info.autoReset=false;
  renderer.setClearColor(0xe4c999,1);
  const ctx=renderer.getContext();
  const ext=ctx.getExtension('WEBGL_debug_renderer_info');
  const gpu=ext?ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL):'';
  const low=lite||/SwiftShader|llvmpipe/.test(gpu);
  const palm=matchMedia('(pointer:coarse)').matches || innerWidth<700;
  const mobile=palm||renderer.capabilities.maxTextureSize<6144;
  const near=makeShadow(low&&!review?1024:mobile?1536:2560,mobile?162:212);
  const wide=makeShadow(low&&!review?1120:mobile?1536:2560,1350);
  const micro=makeShadow(low?512:mobile?1120:2048,33.2);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.29,3200);
  const u=createLight();
  u.focusBand=uniform(new T.Vector2());u.focusScale=uniform(1);
  const maps={mineral,brick,stone,slab,glaze,paint,inlay,stoneRelief,clouds,skyAtlas,bough};
  const channels={stoneRelief:0,clouds:2,bough:3};
  const textures=Object.entries(maps);
  let decoded=0;
  await Promise.all(textures.map(async([name,data])=>{
    // A mobile viewport samples far less than the full 6K hemisphere.
    // Keep fine architectural painting intact even on touch screens.
    const maxWidth=name==='skyAtlas'&&(mobile||low)?3072:renderer.capabilities.maxTextureSize;
    const tex=await textureURL(data,channels[name],maxWidth);
    if(low||mobile)tex.anisotropy=2;
    if(name==='clouds'||name==='skyAtlas')tex.anisotropy=1;
    if(name==='skyAtlas')tex.wrapT=T.ClampToEdgeWrapping;
    u[name]=uniform(tex);
    progress?.('textures',++decoded,textures.length);
  }));
  Object.assign(u,{
    nearSun:uniform(near.matrix),wideSun:uniform(wide.matrix),
    nearZ:uniform(near.texture),wideZ:uniform(wide.texture),
    microSun:uniform(micro.matrix),microZ:uniform(micro.texture),microActive:uniform(0),
    shadowUnit:uniform(new T.Vector3(1/near.size,1/wide.size,1/micro.size)),
    contact:uniform(null),platformContact:uniform(null),wetMap:uniform(u.mineral.value),wetProjection:uniform(new T.Matrix4()),wetPlane:uniform(-9)
  });
  const shader=new T.ShaderMaterial({uniforms:u,vertexShader:worldVertex,fragmentShader:worldFragment,side:T.DoubleSide});
  // MSAA coverage keeps slender leaves legible while the camera moves.
  shader.alphaToCoverage=!mobile&&(!low||review);
  const data={scene,material:shader};
  const sections=citySections(data);
  for(let i=0;i<sections.length;i++){
    if(progress)await progress('buildings',i,sections.length);
    sections[i]();
  }
  if(progress)await progress('light');
  const geometryMask=blockers(data.solids);
  const visible=visibility(data.chunks,mobile,low&&!review,geometryMask);
  const pick=makePicker(data.chunks);
  const tabby=makeTabby(scene,shader,u),rings=makeRings(data.knockers);
  const chisel=new T.ShaderMaterial({uniforms:{...u,inlay:u.stoneRelief},vertexShader:worldVertex,fragmentShader:worldFragment,side:T.DoubleSide});
  for(const part of data.chunks)if(part.userData.relief)part.material=chisel;
  if(!low||review)graduation(data.chunks,shader);
  const sketch=low&&!review?drafts(data.chunks,u):null;
  let quick=false;
  const cull=sketch?function(c,pass,p,zoom){
    geometryMask.enabled=!(pass==='mirror'||quick&&pass==='draw');
    visible(c,pass,p,zoom);
    sketch(c,pass,pass==='mirror'||quick&&pass==='draw')
  }:visible;
  const water=makeWater(u,mobile||!!sketch);scene.add(water.mesh,water.floor);
  if(progress)await progress('light',1,3);
  u.contact.value=contactMap(data);u.platformContact.value=platforms(data);
  if(progress)await progress('light',2,3);
  const sky=new T.Mesh(new T.SphereGeometry(10,32,16),new T.ShaderMaterial({uniforms:u,vertexShader:skyVertex,fragmentShader:skyFragment,side:T.BackSide,depthWrite:false,depthTest:true}));
  sky.frustumCulled=false;sky.renderOrder=900;scene.add(sky);
  const sunMaterial=new T.ShaderMaterial({side:T.DoubleSide,colorWrite:false,uniforms:{bough:u.bough,gate:u.gate},vertexShader:`
    ${gateMotion}
    varying vec2 uv0;attribute vec4 surf;flat varying float cut;
    void main(){
      cut=surf.w;uv0=uv;
      vec4 p=vec4(position,1.);
      #ifdef USE_INSTANCING
        p=instanceMatrix*p;
      #else
        p=modelMatrix*p;
      #endif
      if(cut>89.5&&cut<91.5)p.xz=swing(p.xz,cut);
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader:`varying vec2 uv0;flat varying float cut;uniform sampler2D bough;
    void main(){if(cut>49.5&&cut<59.5&&texture2D(bough,uv0).g<.32)discard;gl_FragColor=vec4(0.);}`}); 
  const frame=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),samples:(low&&!review)||mobile?0:4});
  const postScene=new T.Scene(),postCamera=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const f={
    frame:uniform(frame.texture),depths:uniform(frame.depthTexture),size:uniform(new T.Vector2(1,1)),
    depthInfo:uniform(new T.Vector4()),lens:uniform(new T.Vector2()),time:u.time,quality:uniform(1)
  };
  const illuminateAir=airlight(u,f,screenV,camera,low,mobile);
  const filter=new T.ShaderMaterial({uniforms:f,vertexShader:screenV,fragmentShader:screenF,depthWrite:false,depthTest:false});
  postScene.add(new T.Mesh(new T.PlaneGeometry(2,2),filter));
  const life=makeLife(data,u,f);
  const guidance=makeGuidance(f);
  const environment=new T.Scene();
  const skyAgain=sky.clone(),waterAgain=water.mesh.clone();
  environment.add(waterAgain,skyAgain);
  const eye=new T.Vector3(0,0,0);
  const sunBefore=new T.Vector3(0,-1,0);
  function shadowPass(shadow,look){
    const c=shadow.camera;
    shadow.at.copy(look);
    c.position.copy(look).addScaledVector(u.sun.value,1130);
    c.lookAt(look);c.updateMatrixWorld(true);
    shadow.matrix.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
    cull(c,shadow===wide?'wide':'depth',look);
    const visible=tabby.mesh.visible;
    if(shadow!==micro)tabby.mesh.visible=false;
    renderer.setRenderTarget(shadow.target);
    renderer.render(scene,c);
    tabby.mesh.visible=visible
  }
  const detailEye=new T.Vector3(),forward=new T.Vector3();
  const fineSun=new T.Vector3(),nearSun=new T.Vector3();
  let doorAngle=0;
  function shadows(look,changing,visitor){
    const sun=u.sun.value;
    const turn=sunBefore.distanceToSquared(sun)>(changing?.00165:.0000001);
    const nearTurn=nearSun.distanceToSquared(sun)>(changing?.00016:.0000001);
    const movedDoor=Math.abs(u.gate.value-doorAngle)>.064||
      (u.gate.value!==doorAngle&&(u.gate.value===1||u.gate.value===0));
    if(movedDoor)doorAngle=u.gate.value;
    const relocate=movedDoor||near.at.distanceToSquared(look)>near.width*near.width*.041;
    const close=!low&&camera.position.y<44&&camera.position.distanceTo(look)<96;
    u.microActive.value=close?1:0;
    // Unused shadow samplers still need a depth texture with comparison
    // mode enabled on WebGL. The near map is initialized on the first frame.
    u.microZ.value=close?micro.texture:near.texture;
    camera.getWorldDirection(forward);
    detailEye.copy(camera.position).addScaledVector(forward,10);
    const small=close&&(visitor||movedDoor||micro.at.distanceToSquared(detailEye)>20.25||
         fineSun.distanceToSquared(sun)>(changing?.000031:.0000001));
    if(turn||nearTurn||relocate||small){
      sky.visible=false;water.mesh.visible=false;water.floor.visible=false;
      scene.overrideMaterial=sunMaterial;
      if(turn){
        shadowPass(wide,new T.Vector3(0,10,-151));
        sunBefore.copy(sun)
      }
      if(nearTurn||relocate){shadowPass(near,look);nearSun.copy(sun)}
      if(small){shadowPass(micro,detailEye);fineSun.copy(sun)}
      scene.overrideMaterial=null;
      sky.visible=true;water.mesh.visible=true
    }
  }
  let w=1,h=1,lastScale=1,full=1;
  function resize(scale=1){
    const W=canvas.clientWidth,H=canvas.clientHeight;
    if(W<1||H<1)return;
    const hd=review?1:Math.min(devicePixelRatio||1,mobile?1.67:1.55);
    const cap=(low&&!review?1.12:mobile?1.6:review?8.6:3.85)*1e6;
    full=Math.min(hd,Math.sqrt(cap/(W*H)));
    const nw=Math.max(1,Math.round(W*full*scale)),nh=Math.max(1,Math.round(H*full*scale));
    if(nw===w&&nh===h)return;
    w=nw;h=nh;lastScale=scale;
    renderer.setSize(w,h,false);frame.setSize(w,h);f.size.value.set(w,h);
    camera.aspect=W/H;camera.updateProjectionMatrix()
  }
  resize();
  const background=()=>{
    renderer.autoClear=false;
    renderer.setRenderTarget(frame);
    renderer.render(environment,camera);
    renderer.autoClear=true
  };
  function compose(){
    renderer.setRenderTarget(null);renderer.render(postScene,postCamera);
    guidance.draw(renderer,camera);life(renderer,camera)
  }
  function idle(seconds){
    u.time.value=seconds;
    water.animate(renderer,camera);
    background();
    compose()
  }
  function render(p,t=0,moving=false,changing=false,tap=null){
    camera.position.set(p.x,p.y,p.z);
    camera.fov=p.fov;camera.near=p.y<5?.117:p.y>130?.97:.243;
    camera.lookAt(p.tx,p.ty,p.tz);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    if(tap){
      const offset=camera.projectionMatrix.elements;
      offset[8]+=2*tap[0]/w;offset[9]+=2*tap[1]/h;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    }
    eye.set(p.tx,clamp(p.ty,0,27),p.tz);
    illuminate(u,p.hour,p.snow,p.rain);
    u.time.value=t;u.gate.value=p.gate??0;
    u.trackClock.value=p.marks?Math.max(.0001,p.clock):0;
    if(p.marks){u.tracks.value=p.marks;u.trackAxes.value=p.markAxes}
    quick=!!sketch&&moving;
    renderer.info.reset();
    const swinging=rings.step(t);
    shadows(eye,changing,tabby.render(camera,t,p.quiet)||swinging);
    u.focusScale.value=.554*(mobile?.83:1);
    water.refresh(renderer,scene,camera,t,moving,cull);
    const zoom=clamp(36/camera.fov,.941,2.1);
    u.focusScale.value=(mobile?.83:1)*zoom;
    cull(camera,'draw',camera.position,zoom);
    f.depthInfo.value.set(camera.near*camera.far,camera.far,camera.far-camera.near,Math.tan(camera.fov*Math.PI/360)*2);
    // Estimate a circle of confusion in physical pixels. On narrow
    // screens the field of view has already been adapted by the camera.
    const film=.024*Math.max(1,1.298/camera.aspect);
    const focal=film/f.depthInfo.value.w;
    const distance=Math.hypot(p.tx-p.x,p.ty-p.y,p.tz-p.z);
    const aperture=4.2+clamp((focal-.084)*31,0,6.6);
    const radius=h*focal*focal/(2*film*aperture*Math.max(.1,distance-focal));
    f.lens.value.set(distance,low?0:Math.min(radius,Math.min(w,h)*.019));
    f.quality.value=moving&&low?0:1;
    renderer.setRenderTarget(frame);renderer.render(scene,camera);
    illuminateAir(renderer,postCamera);
    guidance.update(p.guide,canvas.clientHeight,p.quiet);
    compose();
    const info=renderer.info.render;
    return {triangles:info.triangles,calls:info.calls,width:w,height:h,scale:lastScale}
  }
  function restore(){
    // The browser re-creates the GL objects, but the cached passes are blank.
    for(const dir of [sunBefore,nearSun,fineSun])dir.set(9,9,9);
    water.reset();
    renderer.resetState()
  }
  return {renderer,camera,scene,data,u,render,resize,pick,gpu,low,mobile,water,idle,restore,tabby,rings,geometryMask}
}
