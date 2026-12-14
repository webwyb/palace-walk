// Cheap motion rendering for CPU implementations of WebGL. This path is
// used only while the camera/light changes on software rasterizers. Both
// passes use the physical scene, the current shadow maps and the same lens.
import * as T from 'three';
import {worldVertex,atmosphere,paintFunctions} from './light.js';

const fragment=/* glsl */`
varying vec3 pp,norm;
varying vec4 tint;
varying vec2 vUV;
flat varying int kind;
uniform sampler2D mineral,glaze,brick,stone,slab,paint,inlay,bough,contact;
uniform mat4 nearSun,wideSun;
uniform highp sampler2DShadow nearZ,wideZ;
uniform float mirror,mirrorLevel;
${atmosphere}
${paintFunctions}
void main(){
  if(mirror>.5&&pp.y<mirrorLevel)discard;
  int i=kind;
  vec3 c=tint.rgb,N=normalize(norm);
  bool leaf=i>=50&&i<60;
  if(!gl_FrontFacing&&!leaf)N=-N;
  vec3 view=cameraPosition-pp;
  float d=length(view),ao=tint.a;
  view/=max(.01,d);
  float glow=0.,shine=.036;
  if(leaf){
    vec4 t=texture2D(bough,vUV);
    if(t.g<.346)discard;
    c*=.415+.875*t.r;
  }else if(i==1||i==72){
    vec3 surface=texture2D(glaze,vUV/6.).rgb;
    float rib=abs(fract(vUV.x)-.5);
    float wear=texture2D(mineral,vec2(vUV.x*.137,vUV.y*.017)).g-.5;
    c*=clamp((surface.r-.68)*1.78+.949,.18,1.208)*
      mix(1.032+.32*wear-.293*smoothstep(.103,.258,rib),.819,smoothstep(.237,.83,fwidth(vUV.x)));
    c.gb*=vec2(.932,.986);
    N=normalize(N+vec3(surface.g-.5,(surface.b-.5)*.81,.035));
    shine=.232;
  }else if(i==2||i==3||i==4||i==40||i==46){
    vec2 st=i==40?vec2(pp.x,-pp.z):vUV;
    vec2 a=st/(i==3?vec2(6.6,4.1):i==4?vec2(5.47,6.6):vec2(6.12,6.84));
    float grey=i==3?texture2D(stone,a).r:i==4?texture2D(slab,a).r:texture2D(brick,a).r;
    c*=clamp(1.19*grey+.136,.17,1.23)*(i==2||i==40?.905:1.);
    c*=1.-rain*.241;
  }else if(i==9)glow=.812*night;
  else if(i>=10&&i<40){
    c=painting(i,vUV);
    if(i==12||i==13)glow=night*(.46-.42*smoothstep(.121,.39,abs(c.r-c.g)));
    if(i==17)c*=tint.rgb*vec3(1.06,1.54,3.8);
    else if(i>=20)c*=1.22;
    else if(i==10||i==11||i==15||i==16)c*=1.116;
  }else if(i>=60&&i<=66||i>=75&&i<=78||i>=80&&i<=89||i>=94&&i<=101||i>=115&&i<=119)c=ornament(i,vUV)*1.164;
  else if(i==68||i==79||i==90||i==91)c=painting(i==68?12:14,vUV);
  else if(i==102||i==103){
    vec2 grid=abs(fract(vUV.x+vUV.y*vec2(.57735,-.57735)+.5)-.5);
    float fret=1.-smoothstep(.085,.124,min(grid.x,grid.y));
    fret=mix(fret,.475,smoothstep(.15,.64,length(fwidth(vUV))));
    c=mix(vec3(.197,.167,.141),vec3(.558,.176,.092),fret);
    glow=(1.-fret)*night*.368;
  }else if(i==104){
    c=vec3(.719,.661,.569);
    glow=night*.275;
  }else if(i==69||i==70){
    c=i==69?vec3(.232,.28,.248):vec3(.752,.713,.659);
  }else if(i==113||i==122||i==123)c*=.85+.22*texture2D(inlay,vUV).r;
  else if(i==8||i==48||i==49||i==7)shine=.213;
  float bright=max(0.,dot(N,sun));
  vec3 pos=pp+N*.093+sun*.055;
  vec3 q=(nearSun*vec4(pos,1.)).xyz*.5+.5;
  float shade=1.;
  if(max(abs(q.x-.5),abs(q.y-.5))<.493)shade=texture(nearZ,q);
  else{
    q=(wideSun*vec4(pos+N*.58,1.)).xyz*.5+.5;
    if(max(abs(q.x-.5),abs(q.y-.5))<.497)shade=texture(wideZ,q);
  }
  vec4 ground=texture2D(contact,vec2((pp.x+540.)/1080.,(390.-pp.z)/1080.));
  if(pp.y<.27)ao*=ground.r;
  if(snow>.01&&N.y>.04){
    float cover=smoothstep(-1.3,1.38,pp.y-63.75*ground.g+.167);
    if(i==1||i==43||i==72)cover=max(cover,.82);
    c=mix(c,vec3(.939,.955,.996),snow*cover*smoothstep(.1,.57,N.y)*(leaf?.51:.953));
  }
  if(leaf)bright=.31+.76*bright;
  vec3 sky=base*(.775+.276*N.y)+vec3(.139,.086,.057)*(.74-.63*N.y)*(1.-night);
  if(i==10||i==11||i==17||i==18||i>=115&&i<=119||i>=20&&i<40)sky+=vec3(.143,.163,.196)*(1.-night);
  vec3 halfV=normalize(view+sun);
  float spec=pow(max(0.,dot(N,halfV)),46.)*shine;
  vec3 rgb=c*c*(sky*ao+direct*(.92*shade*bright*(.66+.34*ao)))+direct*shade*spec;
  rgb+=glow*vec3(1.,.337,.076)+night*ground.b*vec3(.88,.342,.106)*(.112+.621*c*c);
  rgb=grade(rgb);
  float fog=hazeAmount(d,cameraPosition.y);
  if(i==47)fog*=.52;
  else if(abs(cameraPosition.y)<174.){
    float farLimit=385.+abs(cameraPosition.y)*2.12;
    fog=mix(fog,1.,smoothstep(farLimit*.68,farLimit,d));
  }
  gl_FragColor=vec4(mix(rgb,fogColor(-view),fog),1.);
}`;

// Keep roof planes, columns, openings, floors and structural silhouettes.
// Tiny projected details use the full geometry as soon as the user stops.
function reduced(part,source){
  const pos=source.attributes.position.array,id=source.attributes.surf.array,ix=source.index.array;
  const scale=part.matrix.elements,sx=scale[0],sy=scale[5],sz=scale[10];
  const out=new ix.constructor(ix.length);
  let length=0;
  for(let i=0;i<ix.length;i+=3){
    const j=ix[i],a=3*j,b=3*ix[i+1],c=3*ix[i+2];
    const x=(pos[b]-pos[a])*sx,y=(pos[b+1]-pos[a+1])*sy,z=(pos[b+2]-pos[a+2])*sz;
    const X=(pos[c]-pos[a])*sx,Y=(pos[c+1]-pos[a+1])*sy,Z=(pos[c+2]-pos[a+2])*sz;
    const k=id[j*4+3],area=(y*Z-z*Y)**2+(x*Z-z*X)**2+(x*Y-y*X)**2;
    const threshold=k===1||k===113||k===46||k===47?.012:k===45?.118:
      k===42||k===43||k===7||k===8||k===71?.756:.218;
    if(area<threshold*threshold)continue;
    out[length++]=j;out[length++]=ix[i+1];out[length++]=ix[i+2]
  }
  if(length>.88*ix.length)return source;
  const ret=new T.BufferGeometry();
  for(const key of Object.keys(source.attributes))ret.setAttribute(key,source.attributes[key]);
  ret.setIndex(new T.BufferAttribute(out.slice(0,length),1));
  return ret
}
export function drafts(chunks,u){
  const sketch=new T.ShaderMaterial({uniforms:u,vertexShader:worldVertex,fragmentShader:fragment,side:T.DoubleSide});
  const stone=new T.ShaderMaterial({uniforms:{...u,inlay:u.stoneRelief},vertexShader:worldVertex,fragmentShader:fragment,side:T.DoubleSide});
  for(const p of chunks){
    const d=p.userData;
    d.drawMaterial=p.material;
    d.baseGeometry=p.geometry;
    if(!p.isInstancedMesh&&d.range===Infinity)d.simple=reduced(p,d.lod?.far||p.geometry)
  }
  return function set(camera,pass,quick){
    const c=camera.position;
    for(const p of chunks){
      if(!p.visible)continue;
      const d=p.userData;
      p.material=quick?(d.relief?stone:sketch):d.drawMaterial;
      if(!d.lod)p.geometry=d.baseGeometry;
      if(!quick){
        if(pass==='wide'&&d.simple){
          p.geometry=d.simple;
          if(!p.geometry.index.count)p.visible=false
        }
        continue
      }
      const distance=d.bounds.distanceToPoint(c);
      const alt=Math.abs(c.y);
      if(alt<174&&distance>385+alt*2.12){p.visible=false;continue}
      if(d.range!==Infinity){
        if(d.lod)p.geometry=d.lod.far;
        if(distance>Math.min(pass==='mirror'?12:31,d.range*.273))p.visible=false
      }else if(d.simple&&distance>(pass==='mirror'?17:54)){
        p.geometry=d.simple;
        if(!p.geometry.index.count)p.visible=false
      }else if(distance>16&&d.lod)p.geometry=d.lod.far
    }
  }
}
