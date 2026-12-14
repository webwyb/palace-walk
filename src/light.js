import {solarPosition,sunset,moonStart,moonEnd} from './solar.js';
import {Vector3} from 'three';
import {gateZ,hinge} from './orchard.js';
import {clamp,mix} from './masonry.js';
// Direction, sky irradiance, sun radiance, haze, high sky, horizon, cloud light and shade.
// A moving light rather than a colour overlay: the same hour drives the shadow cameras.
const key=[
 [0,    [.93,.081,-.25],[.205,.235,.354],[1.92,.76,.345], '#f9bc96','#555e88','#ffba89','#ffd2b0','#937f94',.00265,.14],
 [.215, [.825,.424,.328],[.245,.32,.428],[1.57,1.20,.85],'#c4cbd0','#307ab8','#ffedcf','#fff1d2','#aac2d1',.00179,0],
 [.43,  [.04,.87,.49],[.208,.291,.388],[1.28,1.217,1.088],'#bfcdd9','#14649f','#dce9f1','#fffbed','#b4c9d4',.00144,0],
 [.65,  [-.605,.402,.717],[.211,.276,.391],[1.815,1.291,.859],'#cec8c2','#1066a5','#ffe6c4','#fff4de','#95b2cd',.00146,0],
 [.759, [-.87,.205,.384],[.213,.26,.38],[2.416,1.212,.527],'#edc3a2','#295887','#ffd1a4','#ffe8cb','#a09baf',.00192,0],
 [.839, [-.98,.062,-.188],[.187,.183,.342],[2.67,.82,.306],'#fc9e79','#494574','#ffab72','#ffcb9c','#986376',.00284,.19],
 [.914, moonStart,[.093,.124,.248],[.241,.229,.374],'#8583a5','#232557','#ef947a','#b2808a','#554868',.0024,.68],
 [1,    moonEnd,[.053,.081,.163],[.161,.232,.375],'#334968','#0d173a','#4d6799','#58698c','#2d3858',.00184,1]
];
const vecHex=s=>new Vector3(...[0,2,4].map(i=>parseInt(s.substr(i+1,2),16)/255));
for(let f of key){
  for(let i=1;i<=3;i++)f[i]=new Vector3(...f[i]);
  for(let i=4;i<=8;i++)f[i]=vecHex(f[i]);
}
export const uniform=(value)=>({value});
export function createLight(){
  const u={};
  for(let s of ['sun','base','direct','mist','zenith','horizon','silver','cloudTint'])u[s]=uniform(new Vector3());
  for(let s of ['haze','night','snow','rain','time','hours','exposure','mirror','mirrorLevel','gate'])u[s]=uniform(0);
  u.tracks=uniform(new Float32Array(24*4));u.trackAxes=uniform(new Float32Array(24*2));
  u.trackClock=uniform(0);
  return u
}
export function illuminate(u,t,snow=0,rain=0){
  t=clamp(t,0,1);
  let i=1;while(t>key[i][0]&&i<key.length-1)i++;
  const a=key[i-1],b=key[i],k=(t-a[0])/(b[0]-a[0]);
  let j=0;
  for(let s of ['sun','base','direct','mist','zenith','horizon','silver','cloudTint']){
    j++;u[s].value.lerpVectors(a[j],b[j],k)
  }
  if(t<=sunset){
    solarPosition(t,u.sun.value)
  }else if(t<.914){
    // After sunset the warm direct light dies away. A much fainter
    // moon key takes over through twilight.
    const blend=(t-sunset)/(.914-sunset);
    solarPosition(sunset,u.sun.value).lerp(key[6][1],blend*blend*(3-2*blend)).normalize();
    const dusk=1-Math.pow(1-blend,6);
    u.direct.value.lerp(key[6][3],dusk)
  }else u.sun.value.normalize();
  u.haze.value=mix(a[9],b[9],k);
  u.night.value=mix(a[10],b[10],k);
  u.rain.value=rain;u.snow.value=snow;u.hours.value=t;u.exposure.value=1;
  if(snow>0){
    const dusk=u.night.value;
    u.direct.value.multiplyScalar(1-.66*snow);
    u.base.value.lerp(new Vector3(.514,.546,.611).multiplyScalar(1-dusk*.78),snow*.93);
    for(let s of ['horizon','mist','silver','cloudTint','zenith']){
      const c=s==='zenith'?'#7894ac':s==='cloudTint'?'#b4c1ce':'#e4e6eb';
      u[s].value.lerp(vecHex(c).multiplyScalar(1-dusk*.65),.9*snow)
    }
    u.haze.value+=.00168*snow;
  }
  if(rain>0){
    const dusk=u.night.value;
    const glow=Math.exp(-((t-.815)**2)*141)+.39*Math.exp(-(t*t)*211);
    u.direct.value.multiplyScalar(1-rain*(.883-.186*glow));
    u.base.value.lerp(new Vector3(.394,.444,.512).multiplyScalar(1-dusk*.798),rain*.87);
    for(const s of ['horizon','mist','silver','cloudTint','zenith']){
      const c=s==='zenith'?'#415872':s==='cloudTint'?'#576d85':s==='silver'?'#aab8ca':s==='horizon'?'#b9bdbe':'#919fae';
      u[s].value.lerp(vecHex(c).multiplyScalar(1-dusk*.693),rain*(.956-glow*.277))
    }
    u.haze.value+=.001969*rain;
    u.exposure.value=1.026
  }
}
export const atmosphere=/* glsl */`
uniform vec3 sun,base,direct,mist,zenith,horizon,silver,cloudTint;
uniform float time,haze,night,snow,rain,hours,exposure;
uniform sampler2D clouds, skyAtlas;
float hash12(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float luma(vec3 x){return dot(x,vec3(.2126,.7152,.0722));}
vec3 fogColor(vec3 ray){
  float gleam=max(0.,dot(ray,sun));
  return mix(mist,horizon,.225+.695*pow(gleam,3.8));
}
float hazeAmount(float dist, float height){
  float d=max(0.,dist-51.)*haze;
  float lift=1.-.89*smoothstep(78.,630.,height);
  return max(smoothstep(1470.,2690.,dist),1.-exp2(-(d*.366+d*d*.947)*lift));
}
vec3 grade(vec3 c){
  c=max(c*exposure,vec3(0));
  vec3 f=c*(c*1.93+.47)/(c*(1.65*c+1.29)+.575);
  vec3 rgb=pow(max(f,0.),vec3(.472));
  return mix(vec3(luma(rgb)),rgb,1.035);
}
`;
export const gateMotion=/* glsl */`
uniform float gate;
mat2 gateBasis(float id) {
  float a=(id<90.5?-1.:1.)*gate*1.50;
  return mat2(cos(a),-sin(a),sin(a),cos(a));
}
vec2 swing(vec2 p,float id) {
  vec2 origin=vec2(id<90.5?${hinge}:-${hinge},${gateZ});
  return origin+gateBasis(id)*(p-origin);
}
`;
export const worldVertex=/* glsl */`
${gateMotion}
attribute vec4 col;
#ifdef TURNED_PROFILE
  attribute vec4 farPosition,farNormal;
  uniform float focusScale;
#endif
attribute vec4 surf;
varying vec3 pp;
varying vec2 vUV;
varying vec4 tint;
varying vec3 norm;
flat varying int kind;
void main(){
  pp=position;
  norm=surf.xyz/127.;
  tint=col;
  #ifdef USE_INSTANCING
    #ifdef TURNED_PROFILE
    if(farPosition.w>1.5){
      vec3 here=(instanceMatrix*vec4(pp,1.)).xyz;
      float k=smoothstep(.562,.981,distance(cameraPosition,here)/(farPosition.w*focusScale));
      pp=mix(pp,farPosition.xyz,k);
      norm=mix(norm,farNormal.xyz,k);
      tint.a=mix(tint.a,farNormal.w,k);
    }
    #endif
    pp=(instanceMatrix*vec4(pp,1.)).xyz;
    norm=normalize(mat3(instanceMatrix)*norm);
  #else
    pp=(modelMatrix*vec4(pp,1.)).xyz;
  #endif
  kind=int(surf.w+.5);
  if(kind==90||kind==91){
    pp.xz=swing(pp.xz,surf.w);
    norm.xz=gateBasis(surf.w)*norm.xz;
  }
  vUV=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(pp,1.);
}`;
export const shadowFilter=/* glsl */`
uniform mat4 nearSun,wideSun,microSun;
uniform highp sampler2DShadow microZ;
uniform float microActive;
uniform highp sampler2DShadow nearZ;
uniform highp sampler2DShadow wideZ;
uniform vec3 shadowUnit;
float shade(vec3 p,vec3 norm, float incidence){
  float slope=1.-clamp(incidence,0.,1.);
  vec3 pos=(nearSun*vec4(p+norm*(.042+.076*slope)+sun*.046,1.)).xyz*.5+.5;
  float edge=max(abs(pos.x-.5),abs(pos.y-.5));
  float vis=1.;
  if(edge<.496){
    vec2 d=shadowUnit.x*vec2(.51,1.07);
    vis=texture(nearZ,pos)*.24;
    vis+=.19*texture(nearZ,pos+vec3(d,0.));
    vis+=.19*texture(nearZ,pos-vec3(d,0.));
    d=vec2(d.y,-d.x);
    vis+=.19*texture(nearZ,pos+vec3(d,0.));
    vis+=.19*texture(nearZ,pos-vec3(d,0.));
  }
  if(edge>.465){
    vec3 wide=(wideSun*vec4(p+norm*(.21+.53*slope)+sun*.33,1.)).xyz*.5+.5;
    float s=1.;
    if(max(abs(wide.x-.5),abs(wide.y-.5))<.5)s=texture(wideZ,wide);
    vis=mix(vis,s,smoothstep(.465,.496,edge));
  }
  if(microActive>.5){
    vec3 loc=(microSun*vec4(p+norm*(.009+.016*slope)+sun*.009,1.)).xyz*.5+.5;
    float rim=max(abs(loc.x-.5),abs(loc.y-.5));
    if(rim<.492){
      vec2 d=vec2(.51,.89)*shadowUnit.z;
      float c=texture(microZ,loc)*.25;
      c+=.1875*texture(microZ,loc+vec3(d,0.));
      c+=.1875*texture(microZ,loc-vec3(d,0.));
      d=vec2(d.y,-d.x);
      c+=.1875*texture(microZ,loc+vec3(d,0.));
      c+=.1875*texture(microZ,loc-vec3(d,0.));
      vis=mix(c,vis,smoothstep(.368,.492,rim));
    }
  }
  return vis;
}
`;
export const paintFunctions=/* glsl */`
vec3 painting(int id,vec2 uv){
  vec4 region;
  if(id==10||id==11)region=vec4(id==10?0.:1024.,0.,1024.,256.);
  else if(id<=15)region=vec4(float(id-12)*512.,256.,512.,768.);
  else if(id==16)region=vec4(0.,1024.,1024.,256.);
  else if(id==17||id==18)region=vec4(1024.,id==17?1024.:1152.,1024.,128.);
  else if(id<36)region=vec4(float(id-20)*128.,1280.,128.,512.);
  else region=vec4(float(id-36)*512.,1792.,512.,256.);
  vec2 u=(region.xy+vec2(1.75)+(region.zw-vec2(3.5))*vec2(fract(uv.x),1.-fract(uv.y)))/2048.;
  vec2 scale=(region.zw-vec2(3.5))/2048.;
  return textureGrad(paint,vec2(u.x,1.-u.y),dFdx(uv)*scale,dFdy(uv)*scale).rgb;
}
vec3 ornament(int id,vec2 uv){
  vec4 region;
  if(id==60)region=vec4(0.,0.,768.,320.);
  else if(id<63)region=vec4(768.+float(id-61)*128.,0.,128.,1024.);
  else if(id<65)region=vec4(float(id-63)*256.,320.,256.,704.);
  else if(id==65)region=vec4(512.,320.,256.,256.);
  else if(id==66)region=vec4(512.,576.,256.,192.);
  else if(id==75)region=vec4(1024.,0.,512.,384.);
  else if(id==76)region=vec4(1024.,384.,512.,192.);
  else if(id==77)region=vec4(1024.,576.,512.,448.);
  else if(id==78)region=vec4(1536.,0.,512.,384.);
  else if(id>=80&&id<=87)region=vec4(1536.+mod(float(id-80),4.)*128.,384.+floor(float(id-80)/4.)*320.,128.,320.);
  else if(id==88)region=vec4(1024.+mod(floor(uv.x),5.)*204.,2048.+floor(uv.x*.2)*340.,204.,340.);
  else if(id==89)region=vec4(0.,2048.,1024.,1024.);
  else if(id>=94&&id<=97)region=vec4(mod(float(id-94),2.)*512.,1024.+192.*floor(float(id-94)/2.),512.,192.);
  else if(id==98||id==99)region=vec4(1024.+float(id-98)*128.,1024.,128.,512.);
  else if(id==100)region=vec4(1280.,1024.,768.,512.);
  else if(id==101)region=vec4(0.,1408.,1024.,128.);
  else if(id==115)region=vec4(0.,1536.,512.,256.);
  else if(id==116)region=vec4(512.,1536.,256.,256.);
  else if(id==117)region=vec4(768.,1536.,256.,256.);
  else if(id==118)region=vec4(1024.,1536.,512.,256.);
  else if(id==119)region=vec4(1536.,1536.,512.,256.);
  else region=vec4(512.,768.,256.,256.);
  vec2 du=(region.zw-vec2(4.))/vec2(2048.,3072.);
  vec2 v=(region.xy+vec2(2.))/vec2(2048.,3072.)+vec2(fract(uv.x),1.-fract(uv.y))*du;
  return textureGrad(inlay,vec2(v.x,1.-v.y),dFdx(uv)*du,dFdy(uv)*du).rgb;
}
`;
export const worldFragment=/* glsl */`
varying vec3 pp;
varying vec2 vUV;
varying vec4 tint;
varying vec3 norm;
flat varying int kind;
uniform sampler2D mineral,glaze,brick,stone,slab,paint,inlay,contact,bough,platformContact;
uniform float mirror,mirrorLevel,wetPlane;
uniform sampler2D wetMap;
uniform mat4 wetProjection;
uniform vec2 focusBand;
uniform float focusScale;
uniform float trackClock;
uniform vec4 tracks[24],tabby;
uniform vec3 pads[4];
uniform vec2 trackAxes[24];
${atmosphere}
${shadowFilter}
vec3 triplanar(vec3 co,vec3 w){
  return texture2D(mineral,co.xy).rgb*w.z+texture2D(mineral,co.zy).rgb*w.x+texture2D(mineral,co.xz).rgb*w.y;
}
vec3 tangentSpace(vec3 n,vec2 uv,vec2 derivative){
  vec3 u=dFdx(pp), v=dFdy(pp);
  vec2 du=dFdx(uv), dv=dFdy(uv);
  vec3 a=cross(v,n);
  vec3 b=cross(n,u);
  vec3 t=a*du.x+b*dv.x;
  vec3 b2=a*du.y+b*dv.y;
  float scale=inversesqrt(max(1.e-12,max(dot(t,t),dot(b2,b2))));
  return normalize(n+(t*derivative.x+b2*derivative.y)*scale);
}
vec3 embossed(vec3 N,float height){
  vec3 u=dFdx(pp), v=dFdy(pp);
  vec3 a=cross(v,N),b=cross(N,u);
  float area=dot(a,u);
  vec3 stepGrad=(a*dFdx(height)+b*dFdy(height))*sign(area);
  return normalize(max(max(.0000001,abs(area)),length(stepGrad)*1.14)*N-stepGrad);
}
${paintFunctions}
void main(){
  if(mirror>.5&&pp.y<mirrorLevel) discard;
  int id=kind;
  vec3 view=cameraPosition-pp;
  float dist=length(view);
  view/=max(.001,dist);
  vec3 N=dot(norm,norm)>.00001?normalize(norm):vec3(0.,1.,0.);
  if(!gl_FrontFacing&&(kind<50||kind>=60))N=-N;
  vec3 n=N;
  vec3 mask=abs(N);
  vec2 projected=abs(N.y)>.72?pp.xz:vec2(dot(pp.xz,normalize(vec2(mask.z,mask.x)+.0001)),pp.y);
  vec3 grain=texture2D(mineral,projected*.109).rgb;
  vec3 wash=texture2D(mineral,projected*.024+.32).rgb;
  vec3 weights=mask*mask*mask;
  weights/=max(.001,dot(weights,vec3(1.)));
  if(id==7||id==8||id==48||id==49||id==45||id==70||id==71||id==63||id==1){
    grain=triplanar(pp*.16,weights);
    wash=triplanar(pp*.032+.582,weights);
  }
  vec3 c=tint.rgb;
  float pressed=0.,coverage=1.,tileAA=0.;
  #ifdef FINE_APPLIED
  {
    coverage=1.-smoothstep(focusBand.x,focusBand.y,dist/focusScale);
    if(coverage<.003)discard;
    #if DETAIL_SAMPLES
      if(coverage<.999){
        float phase=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        if(mirror>.5||DETAIL_SAMPLES==1){
          // Reflections and the mobile framebuffer are single-sampled.
          if(coverage<phase)discard;
          coverage=1.;
        }else coverage=clamp(coverage+(phase-.5)*.242,0.,1.);
      }
    #endif
  }
  #endif
  float ao=tint.a;
  float shine=.032, power=33.,glow=0.;
  float cloudFactor=texture2D(clouds,(pp.xz+pp.y*.5)*.00096+vec2(time*.00038,.81)).r;
  bool tree=id>=50&&id<60;
  bool chamber=abs(pp.x)<26.38 && abs(pp.z)<13.064 && pp.y>8.816 && pp.y<22.35;
  if(pp.y>17.31)chamber=chamber&&abs(pp.z)<12.36&&abs(pp.x)<25.69;
  bool fur=id>=106&&id<=110;
  if(id==125){
    // Wrought and cast iron: spring rust, old red lead and remaining
    // black finish. Pitted areas are rougher and less specular.
    vec3 chips=triplanar(pp*.948,weights);
    vec3 pores=triplanar(pp*3.22,weights);
    vec3 runoff=triplanar(pp*vec3(.871,.096,.871),weights);
    float iron=smoothstep(.54,.754,chips.r*.475+runoff.g*.357+wash.r*.215+.164*(pores.g-.501));
    float fleck=smoothstep(.529,.721,pores.b*.493+pores.r*.561);
    c=mix(c,vec3(.542,.255,.118)*(.73+.414*pores.g),iron*.487*smoothstep(.13,.74,1.-c.r));
    c*=.775+.264*chips.g+.162*grain.b+.151*(pores.g-.451)-.132*fleck;
    n=normalize(N+.178*(chips-.5)+.113*(pores-.5));
    shine=.263-.184*iron;power=54.-26.*iron;
  }else if(id==126){
    vec3 chips=triplanar(pp*2.176,weights);
    vec3 surface=triplanar(pp*.133,weights);
    vec3 runoff=triplanar(pp*vec3(.663,.075,.663),weights);
    float drip=smoothstep(.504,.727,.508*runoff.r+.234*surface.g+.297*wash.r+.106*(chips.r-.5));
    float flake=smoothstep(.577,.799,.607*surface.r+.43*chips.b);
    c*=.809+.214*surface.g+.136*chips.g;
    c*=1.-.19*drip-.123*flake-(1.-smoothstep(.621,1.93,pp.y))*(.128+drip*.176);
    c=mix(c,vec3(.576,.508,.439),drip*.236);
    n=normalize(N+.11*(chips-.5)+.065*(surface-.5));
    shine=.046;power=23.;
  }else if(id==124){
    // Gilt-yellow glaze, iron oxides in the recesses and small breaks
    // in the glaze. The glint moves as the observer travels along the roof.
    vec3 ceramic=triplanar(pp*1.77,weights);
    vec3 chips=triplanar(pp*6.37,weights);
    float aged=smoothstep(.482,.706,ceramic.r*.69+chips.b*.39);
    c*=vec3(1.-aged*.233,.992-aged*.276,.986-aged*.138)*(.811+.332*ceramic.g+.141*(chips.r-.48));
    n=normalize(N+.136*(ceramic-.5)+.086*(chips-.5));
    shine=.34-.16*aged;power=93.;
  }else if(id==121){
    // Larger vertical stone courses under the terrace cap, with calcite
    // streaks, variations in the bedding and dirt at the lower moulding.
    vec2 g=projected*vec2(.237,.103);
    vec3 vein=texture2D(mineral,g).rgb;
    float shift=texture2D(mineral,g*vec2(.172,1.118)).g;
    vec3 streaks=texture2D(mineral,g*vec2(1.69,.314)+shift*.063).rgb;
    float joint=abs(fract(vUV.x/2.846+.051)-.5);
    float aa=clamp(fwidth(vUV.x)*.158,.00019,.055);
    float mortar=(1.-smoothstep(.0012-aa,.0026+aa,joint))*.74;
    float edge=1.-smoothstep(.0014,.013+aa,joint);
    float course=hash12(vec2(floor(vUV.x/2.846+.551),7.181));
    float stain=smoothstep(.502,.76,streaks.g*.336+vein.b*.36+streaks.r*.38+.061*(grain.b-.5));
    float wear=smoothstep(.537,.787,vein.g*.58+grain.r*.47);
    c*=vec3(1.-stain*.316,1.-stain*.307,1.-stain*.29)*(.876+.123*course+.189*(grain.g-.51)+.174*(vein.r-.471));
    c=mix(c,vec3(.895,.873,.823),wear*.276);
    c*=1.-mortar*.629-edge*.223;
    n=embossed(N,grain.r*.009+vein.b*.008-edge*.021);
    shine=.041;
  }else if(id==120){
    // Positions measured from the centre in the equatorial plane. Mark
    // 96 quarters and keep the strokes crisp as the angle wraps at midnight.
    float radius=length(vUV);
    float h=atan(vUV.y,vUV.x)/6.28318530718+.75;
    float clock=fract(h+.0625);
    float vertical=(radius-.172)/.478;
    vec2 column=vec2(clock,1./3.+((1.-vertical)*.1245+.0004)*(2./3.));
    vec2 dx=dFdx(column),dy=dFdy(column);
    dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
    float text=textureGrad(inlay,column,dx,dy).r;
    float aa=max(.0004,.581*fwidth(radius));
    float face=1.-smoothstep(.013,.083,aa);
    float etching=smoothstep(.04,.77,text)*smoothstep(.17,.18,radius)*(1.-smoothstep(.647,.65,radius));
    if(N.y>0.)etching*=.15+.46*wash.r;
    float band=min(min(abs(radius-.114),abs(radius-.673)),min(abs(radius-.909),abs(radius-.97)));
    float arc=1.-smoothstep(.004-aa,.0066+aa,band);
    float quarter=floor(h*96.+.5);
    float spacing=abs(fract(h*96.+.5)-.5)*.0654498*radius;
    float lengthQ=mod(quarter,4.)<.1?.672:mod(quarter,2.)<.1?.761:.814;
    float tick=(1.-smoothstep(.0016-aa,.0041+aa,spacing))*smoothstep(lengthQ-aa,lengthQ+aa,radius)*(1.-smoothstep(.912-aa,.912+aa,radius));
    float cut=max(arc,max(etching,tick))*face;
    vec3 chips=triplanar(pp*1.218,weights);
    float spots=.783+.211*grain.g+.183*chips.r+.066*chips.b;
    c*=spots;
    c=mix(c,vec3(.243,.217,.187)*(.73+.476*chips.g),cut*.869);
    n=embossed(N,.0011*chips.g-.0032*cut);
    shine=.039;power=33.;
  }else if(fur){
    // Grain follows the coat coordinates. Bands narrow near the neck;
    // a pale bib, paws, and muzzle are distinct from the mottled guard hairs.
    vec2 uv=vUV;
    vec2 scale=id==106?vec2(4.8,2.1):id==107?vec2(1.7,.98):vec2(2.4,.74);
    vec3 comb=texture2D(mineral,uv*scale*vec2(.73,3.8)).rgb;
    float hair=texture2D(mineral,uv*scale*vec2(1.284,9.23)).r;
    float drift=(comb.g-.48)*.82+(hair-.5)*.49;
    float f=abs(fract(uv.y+.5)-.5)*2.;
    float bands=0.;
    if(id==106){
      float ribs=sin(uv.x*52.+f*3.646+cos(uv.x*16.+f*4.77)*2.+drift*2.9);
      float striation=smoothstep(.15,.83,ribs)*(1.-smoothstep(.38,.754,f+drift*.066));
      bands=.526*striation+.483*(1.-smoothstep(.042,.191,f))+.136*cos(f*21.+hair);
      float chest=smoothstep(.573,.774,f+drift*.087+smoothstep(.65,.94,uv.x)*.304);
      c=mix(c,vec3(.941,.804,.647),chest);
    }else if(id==107){
      bands=.61*smoothstep(.1,.645,cos(f*49.+sin(uv.x*6.+8.)*1.6+drift*2.43));
      bands*=1.-smoothstep(.484,.56,f);
      bands+=.621*smoothstep(.413,.728,cos(f*48.+uv.x*16.+drift))*smoothstep(.22,.44,f)*(1.-smoothstep(.56,.71,f));
      bands*=1.-smoothstep(.62,.85,uv.x);
      float jaw=smoothstep(.612,.794,f+drift*.056+smoothstep(.509,.92,uv.x)*.46);
      c=mix(c,vec3(.979,.852,.716),jaw);
    }else if(id==108||id==109){
      float q=id==109?49.:32.;
      bands=.691*smoothstep(.16,.762,sin(uv.x*q+drift*2.2+cos(f*3.18)));
      if(id==108)bands*=1.-smoothstep(.531,.739,uv.x);
      if(id==109)c=mix(c,vec3(.945,.851,.697),smoothstep(.784,.923,uv.x+.011*drift));
    }
    c*=1.-bands*vec3(.294,.486,.481);
    c*=.93+drift*.287+.198*hair;
    ao*=.52+.48*smoothstep(.064,.239,pp.y);
    n=normalize(n+(comb-.5)*.233);
    shine=.016;
  }else if(id==111){
    shine=.446;power=86.;glow=.116;
  }else if(id==112){
    shine=.029;power=43.;
  }else if(id>=115&&id<=119){
    vec3 mask=ornament(id,vUV);
    float gilt=smoothstep(.382,.771,mask.r);
    float raised=dot(mask,vec3(.523,.359,.118));
    c=mask*vec3(1.057,1.023,.963)*(.96+.178*grain.g+.085*(wash.r-.5));
    if(id==115&&tint.r>.7)c=mix(c,vec3(.857,.59,.22)*(.707+.34*raised),.57);
    if(id==117)c*=vec3(1.04,.997,.81);
    n=embossed(N,raised*(id==117?.009:id==115?.026:.012));
    shine=.081+.222*gilt;
    power=id==117?76.:52.;
  }else if(id==114){
    vec2 g=vUV-.5;
    float r=length(g);
    float a=atan(g.y,g.x);
    float band=1.-smoothstep(.017,.041,abs(r-.395));
    float face=1.-smoothstep(.219,.251,r+.064*cos(a*6.));
    float hole=1.-smoothstep(.021,.069,r);
    float motif=max(band,max(face-hole,hole*.46));
    float fade=smoothstep(.058,.383,length(fwidth(vUV)));
    c=mix(c*vec3(.773,.818,.897),vec3(.993,.771,.326),mix(motif,.29,fade)*.89);
    c*=.93+.167*grain.r;
    n=embossed(N,motif*.0021*(1.-fade));shine=.079+.241*motif;power=58.;
  }else if(id==113||id==122||id==123){
    if(id==122||id==123){
      grain=triplanar(pp*.618,weights);
      wash=triplanar(pp*1.014+.621,weights);
      c*=1.012;
    }
    // Wind and rain have polished the crest of the carving, leaving
    // mineral deposits and darker stone in the recesses of the clouds.
    float h=texture2D(inlay,vUV).r;
    float base=textureLod(inlay,vUV,2.52).r;
    float localFade=1.-smoothstep(.0026,id==113?.019:.029,length(fwidth(vUV)));
    float cut=(h-base)*localFade;
    float polish=smoothstep(.22,.74,h);
    c*=vec3(.864,.875,.896)+.147*polish+.164*(grain.r-.499)+.106*(wash.g-.51);
    c+=vec3(.071,.064,.043)*max(0.,cut);
    ao*=mix(.729,1.,smoothstep(.041,.47,h))*clamp(1.+cut*1.72,.41,1.);
    // A continuous tangent gradient avoids the 2-by-2 derivative pattern
    // of screen-space embossing when each dragon scale spans only a pixel.
    vec2 px=dFdx(vUV),py=dFdy(vUV);
    vec2 stepUV=max(vec2(.00067),(.73*abs(px)+.73*abs(py)));
    vec2 slope=.5*vec2(
      texture2D(inlay,vUV+vec2(stepUV.x,0.)).r-texture2D(inlay,vUV-vec2(stepUV.x,0.)).r,
      texture2D(inlay,vUV+vec2(0.,stepUV.y)).r-texture2D(inlay,vUV-vec2(0.,stepUV.y)).r)/stepUV;
    vec3 ax=cross(dFdy(pp),N),ay=cross(N,dFdx(pp));
    float determinant=dot(ax,dFdx(pp));
    float depth=id==113?.067:id==122?.0131:.0082;
    vec3 grad=sign(determinant)*(ax*dot(px,slope)+ay*dot(py,slope))*depth*localFade;
    n=normalize(N-grad/max(max(abs(determinant),.0000001),length(grad)*.992));
    shine=.039+polish*.096;power=44.+polish*42.;
  }else if(id==105){
    // Pale, staggered blocks below courses of blue-grey brick. The dark
    // stripe follows the water level and collects most at the mortar joints.
    vec2 grid=projected*vec2(.913,2.52);
    grid.x+=.51*mod(floor(grid.y),2.);
    grid.x+=(hash12(vec2(floor(grid.y),44.))-.5)*.291;
    vec2 edge=abs(fract(grid)-.5);
    float gap=min((.5-edge.x)*1.095,(.5-edge.y)*.397);
    vec2 filterSize=fwidth(grid)*vec2(.854,.397);
    float a=clamp(.373*max(filterSize.x,filterSize.y),.002,.049);
    float joint=1.-smoothstep(.007-a,.017+a,gap);
    float key=hash12(floor(grid)+vec2(4.5,91.3));
    vec3 surface=texture2D(mineral,projected*.461).rgb;
    float algae=1.-smoothstep(-.72,.216,pp.y+(surface.b-.58)*.28+(grain.g-.51)*.65-.113*joint);
    c*=.98+.141*(key-.49)+.191*(surface.g-.51)+.253*(grain.r-.517);
    c*=1.-joint*.343;
    c=mix(c,c*vec3(.39,.455,.337),algae);
    n=embossed(N,surface.r*.009+grain.g*.012-joint*.012);
    shine=.046+algae*.136;
  }else if(id>=102&&id<=104){
    // Equilateral lattice with six-petalled bosses, diagonal lattice, and
    // mulberry-paper windows with vertical bars, in units of one cell.
    vec2 cell=vUV;
    vec2 footprint=fwidth(cell);
    float fw=max(.006,.46*max(footprint.x,footprint.y));
    float bars=0.,brass=0.;
    vec3 surface=texture2D(mineral,projected*vec2(.317,.252)).rgb;
    float fibre=.856+.162*grain.r+.152*(surface.g-.32);
    if(id==104){
      float dx=abs(fract(cell.x+.5)-.5);
      bars=1.-smoothstep(.096-fw,.121+fw,dx);
      bars=mix(bars,.226,smoothstep(.35,.76,fw));
      vec3 paper=vec3(.818,.766,.643)*fibre;
      float shade=.86+.142*wash.r+.04*surface.b;
      c=mix(paper,vec3(.432,.289,.207),bars*.846)*shade;
      glow=(1.-bars*.885)*night*.378*(.646+.43*grain.g);
      n=embossed(N,bars*.007+surface.r*.002);
    }else{
      cell.y*=id==102?1.1547005:1.;
      vec2 m=vec2(cell.x+cell.y*.5,cell.x-cell.y*.5);
      if(id==103)m=cell.xy+vec2(cell.y,-cell.x);
      vec2 a=abs(fract(m+.5)-.5);
      vec2 center=vec2(fract(cell.x-.5*floor(cell.y+.5)+.5),fract(cell.y+.5))-.5;
      center.y*=.8660254;
      float d=min(a.x,a.y);
      if(id==102)d=min(d,abs(center.y));
      float relief=1.-smoothstep(.071-fw,.089+fw,d);
      float rim=1.-smoothstep(.032-fw,.047+fw,d);
      if(id==102){
        float r=length(center);
        float petal=cos(6.*atan(center.y,center.x+.00001));
        float knot=abs(r-(.198+.036*petal));
        float b=1.-smoothstep(.028-fw,.041+fw,knot);
        relief=max(relief,b);
        brass=b*.31+(1.-smoothstep(.051-fw,.079+fw,r))*.89;
      }
      float away=smoothstep(.174,.432,fw);
      bars=mix(relief,id==102?.518:.336,away);
      brass=mix(brass,id==102?.046:0.,away);
      vec3 screen=vec3(.201,.176,.151)*fibre;
      vec3 frame=mix(vec3(.39,.098,.064),vec3(.631,.213,.088),mix(rim,.38,away));
      c=mix(mix(screen,frame,bars),vec3(.897,.608,.257),brass)*(.926+.13*grain.g);
      shine=.028+bars*.056+brass*.233;
      glow=(1.-bars)*night*.433*(.587+.62*surface.r);
      n=embossed(N,bars*.015+brass*.016+surface.b*.001);
    }
  }else if(id==92||id==93){
    vec3 shineMap=triplanar(pp*vec3(1.43,1.73,2.1),weights);
    float spots=.46*shineMap.g+.69*shineMap.r;
    c*=.81+spots*.279+.126*grain.b;
    c=mix(c,vec3(.39,.293,.177),.214*smoothstep(.71,.91,spots));
    n=normalize(N+(shineMap-.5)*.136);
    power=61.;shine=.347;
    if(id==93){
      vec2 uv=vUV;
      float v=fract(uv.y);
      float u=fract(uv.x+floor(uv.y)*.5);
      float arch=u-.77*pow(abs(v-.5)*2.,1.62);
      float outline=min(abs(arch),abs(arch-1.));
      float scale=1.-smoothstep(.021,.122,outline);
      float edge=1.-smoothstep(.007,.053,min(v,1.-v));
      float visible=1.-smoothstep(.13,.62,fwidth(uv.x));
      c*=1.+(.108-.35*scale-.117*edge-.14*u)*visible;
      n=embossed(N,visible*(-.003*scale-.001*edge+.002*(1.-u)));
      shine=.361+.053*u;
    }
  }else if(id==79){
    vec3 original=painting(12,vUV);
    float red=smoothstep(.037,.184,original.r-original.g);
    c=mix(original,original.r*vec3(.277,.839,.695),red)*1.12;
    glow=night*(1.-red)*.29;
    shine=.128;
  }else if(id==90||id==91){
    float gold=smoothstep(.22,.44,c.g);
    vec3 grooves=triplanar(pp*vec3(.69,.109,.69),weights);
    c*=.81+.201*grooves.r+.204*grain.b;
    c*=.78+.22*smoothstep(.74,1.85,pp.y+grain.g*.5);
    n=normalize(N+(grooves-.5)*.064);
    shine=.115+.32*gold;power=44.+31.*gold;
  }else if(id>=75&&id<=78){
    vec3 art=ornament(id,vUV);
    float relief=art.r*.758+art.g*.231;
    n=embossed(N,relief*(id==77?.019:.036)+.006*grain.r);
    c=art*(.915+.17*grain.r+.081*wash.r);
    shine=id==77?.092:.17;
    if(id==78){
      vec2 p=fract(vec2((pp.x+14.7-296.)/.65333,(pp.y-.647)/.352));
      vec2 edge=min(p,1.-p);
      float joint=1.-smoothstep(.004,.023,min(edge.x,.61*edge.y));
      c*=.956-.418*joint;
      n=embossed(N,relief*.083-.004*joint);
      shine=.203;
    }
    if(id==77)glow=(1.-smoothstep(.19,.62,art.r))*night*.461;
  }else if(id==74){
    vec3 holes=triplanar(pp*vec3(.285,.143,.285),weights);
    vec3 striations=triplanar(pp*vec3(.75,1.98,.75),weights);
    float pits=smoothstep(.34,.635,holes.g*.41+striations.r*.263+holes.b*.417);
    c=mix(c*vec3(.53,.58,.536),c*vec3(1.09,1.12,1.16),.14+.88*pits);
    c*=.792+.535*striations.b;
    n=normalize(N+.279*(striations.rgb-.511));
    shine=.013;
  }else if(id==73){
    // Imperial Garden pebble pavement. Stagger the stone courses around
    // a repeat of malus blossoms, with a darker double-edged string course.
    vec2 grid=vUV*vec2(13.71,17.33);
    vec2 grad=fwidth(grid);
    grid.x+=mod(floor(grid.y),2.)*.5;
    vec2 key=floor(grid);
    vec2 rand=vec2(hash12(key),hash12(key+vec2(.02,77.)));
    vec2 stoneC=fract(grid)-.5+(rand-.5)*.129;
    float rim=length(stoneC*vec2(.932,1.032));
    vec2 motif=(key+vec2(.5,.3))/vec2(13.71,17.33);
    motif=fract(motif*.593+.5)-.5;
    float a=atan(motif.x,motif.y);
    float r=length(motif);
    float petal=abs(r-(.162-.066*cos(5.*a+.724)));
    float band=abs(r-.353);
    float pattern=1.-smoothstep(.043,.061,petal);
    float ring=1.-smoothstep(.012,.036,band);
    float core=1.-smoothstep(.042,.063,r);
    vec3 base=mix(vec3(.462,.425,.383),vec3(.793,.737,.655),rand.x);
    vec3 color=mix(base,vec3(.306,.339,.354),max(pattern,ring));
    color=mix(color,vec3(.83,.576,.314),core);
    color*=.81+.313*rand.y;
    color*=1.-.425*smoothstep(.36,.525,rim);
    float d=smoothstep(.285,1.32,max(grad.x,grad.y));
    c=mix(color,c*.807,d)*(.89+.172*grain.g);
    n=tangentSpace(N,vUV,stoneC*.73*(1.-d));
    shine=.084;power=41.;
  }else if(id==72){
    vec3 profile=texture2D(glaze,vUV/6.).rgb;
    grain=triplanar(pp*.149,weights);
    float fired=.92+.085*grain.r+.127*(wash.g-.48);
    c*=fired*(.832+.197*profile.r);
    n=normalize(N+vec3((grain.r-.5)*.067,(profile.b-.5)*.375,(grain.g-.5)*.078));
    shine=.485;power=96.;
  }else if(id==70||id==71){
    vec3 chips=triplanar(pp*.713+.345,weights);
    float light=dot(chips-.49,vec3(.139,.105,.119))+.097*(wash.b-.5);
    float stain=smoothstep(.57,.84,grain.g*.428+chips.r*.12+grain.r*.497);
    c*=.989+light;
    c=mix(c,c*vec3(.763,.728,.647),stain*.64);
    shine=.069;power=21.;
    if(id==70){
      float pattern=ornament(66,vUV).g;
      c*=.631+.478*pattern;
      n=embossed(N,pattern*.013+light*.002);
    }else n=normalize(N+(chips.rgb-.5)*.092);
  }else if(id>=60){
    if((id>=80&&id<=89)||id>=94){
      vec3 plaque=ornament(id,vUV);
      c=plaque*1.236;
      n=embossed(N,plaque.r*.016);
      shine=.12+.148*plaque.r;
    }else if(id==69){
      vec3 pattern=ornament(66,vUV);
      float relief=pattern.r;
      c=vec3(.181,.208,.178)*(.63+relief*.95);
      shine=.18;
    }else if(id==68){
      vec3 grille=painting(12,vUV);
      float lattice=1.-smoothstep(.007,.168,abs(grille.r-grille.g));
      float panes=smoothstep(.284,.31,fract(vUV.y))-smoothstep(.825,.86,fract(vUV.y));
      glow=lattice*panes;
      c=grille;
    }else{
      vec2 uv=vUV;
      if(id==63)uv.y*=.106;
      if(id==67)uv.y*=.84;
      c=ornament(id,uv)*(.92+.182*grain.r+.07*grain.b);
      if(id==65){
        float gilding=smoothstep(.259,.821,c.r);
        c*=vec3(1.235,1.311,1.338);
        n=embossed(N,gilding*.014+.003*grain.b);
        shine=.084+.257*gilding;power=67.;
      }
      if(id==63||id==67||id==66||id==64){
        float brass=dot(c,vec3(.513,.349,.138));
        float engraving=id==63?.022:id==64?.039:.009;
        n=embossed(N,engraving*brass+grain.g*.0036);
        if(id==63||id==64){
          float gold=smoothstep(.193,.87,brass);
          vec3 leaf=mix(vec3(.267,.126,.053),vec3(.942,.709,.366),gold);
          c=mix(c,leaf,id==63?.42:.617);
        }
        shine=.047+.36*brass;
        power=57.;
      }
    }
  }else if(tree){
    vec4 leaf=texture2D(bough,vUV);
    vec3 sheet=cross(dFdx(pp),dFdy(pp));
    float face=abs(dot(sheet,view))*inversesqrt(max(1.e-19,dot(sheet,sheet)));
    float fade=smoothstep(.021,.263,face);
    float cover=leaf.g*mix(.19+.81*fade,1.,smoothstep(27.,149.,dist));
    if(cover<.343)discard;
    coverage=smoothstep(.256,.707,cover);
    vec3 clusters=texture2D(mineral,pp.xy*.357+pp.z*vec2(.159,.738)).rgb;
    float yellow=smoothstep(.086,.383,c.r-c.b);
    c*=.417+leaf.r*.875+(clusters.r-.43)*.399;
    c+=vec3(.049,.052,.026)*grain.g;
    c.g+=yellow*.087*(clusters.b-.47);
    c.r+=yellow*.123*clusters.g*(leaf.r-.241);
    shine=.016;
    N=normalize(N+vec3(.74*(clusters.r-.5),.03+.7*(leaf.r-.52),.76*(clusters.g-.5)));
    n=N;
    ao=mix(.35,1.,ao);
  }else if(id==1){
    vec2 uv=vUV/6.;
    vec3 t=texture2D(glaze,uv).rgb;
    float ribs=t.x;
    c*=mix(.93,1.045,grain.r)*mix(.891,1.072,wash.r);
    // Integrate the fundamental of the cylindrical rolls over the
    // pixel footprint. Attenuate higher harmonics first, so that a row
    // becomes a continuous glint instead of flickering as it recedes.
    vec2 footprint=vec2(dFdx(vUV.x),dFdy(vUV.x));
    float nRows=max(.01,length(footprint));
    tileAA=smoothstep(.103,.389,nRows);
    vec2 k=max(vec2(.001),abs(footprint)*3.141593);
    vec2 sinc=sin(k)/k;
    float filterWidth=sinc.x*sinc.y*(1.-smoothstep(.372,.674,nRows));
    float wave=-cos(vUV.x*6.2831853)*filterWidth;
    float arc=abs(fract(vUV.x)-.5);
    float crest=1.-smoothstep(.104,.268,arc);
    float seam=(1.-smoothstep(.012,.103,abs(arc-.246)))*(1.-tileAA);
    crest=mix(crest,.419+.468*wave,tileAA);
    float kiln=(texture2D(mineral,vec2(vUV.x*.137,vUV.y*.017)).g-.51)*.37;
    c*=mix(.821+.291*crest-.237*seam+kiln*(1.-.681*tileAA),.885,smoothstep(.319,.783,nRows));
    vec3 kilnWash=texture2D(mineral,vec2(vUV.x*.093,vUV.y*.012)+.321).rgb;
    float oxide=smoothstep(.43,.779,kilnWash.b*.55+grain.g*.26+wash.r*.222);
    // Glaze darkens in the drainage channels. Older tiles have a slightly
    // coppery edge, while highlights retain the yellow of the fired ridges.
    c*=1.-oxide*(.082+.053*(1.-crest))+.122*(kilnWash.g-.544);
    c.gb*=vec2(1.-oxide*.079,1.+oxide*.165);
    float tone=mix(clamp((ribs-.68)*1.78+.949,.18,1.208),
                   .994+.106*wave+.307*(ribs-.705),tileAA);
    c*=tone;
    c.gb*=vec2(.919,.823)+grain.g*vec2(.068,.27);
    c*=.98+.095*(texture2D(mineral,vec2(vUV.x*.026,vUV.y*.002)).b-.5);
    vec2 slope=mix((t.gb-.5)*2.71,vec2(sin(vUV.x*6.2831853)*(-.287*filterWidth),0.)+(t.gb-.5)*.381,tileAA);
    n=tangentSpace(N,uv,slope);
    float bright=smoothstep(.59,.87,ribs);
    shine=(.194+bright*.483)*(.541+.792*wash.r)*(1.-.426*tileAA);
    power=mix(88.,39.,tileAA);
    ao*=mix(.74,1.,smoothstep(.38,.77,ribs));
  }else if(id==19){
    // Worn marble. The recesses along individual joints remain distinct
    // under grazing light, even when their shadows are below a texel.
    vec2 calcite=pp.xz+pp.y*vec2(.897,1.061);
    vec3 chips=texture2D(mineral,mat2(1.412,1.128,-1.056,1.514)*calcite+grain.rg*.114).rgb;
    vec3 sand=texture2D(mineral,mat2(5.862,-2.613,2.54,5.984)*calcite+chips.gr*.063).rgb;
    vec3 veins=texture2D(mineral,mat2(.264,.167,-.134,.223)*calcite+grain.g*.023).rgb;
    vec2 gap=vUV+.0123*(chips.rg-.5)+.004*(sand.gr-.5);
    vec2 aa=clamp(.53*fwidth(vUV),.00043,.114);
    vec2 cut=1.-smoothstep(vec2(.002)-aa,vec2(.007)+aa,gap);
    vec2 bevel=1.-smoothstep(vec2(.005)-aa,vec2(.028)+aa,gap);
    float seam=max(cut.x,cut.y)*(1.-smoothstep(.013,.113,mix(aa.y,aa.x,step(cut.y,cut.x))));
    float rim=max(bevel.x,bevel.y)*(1.-smoothstep(.02,.104,mix(aa.y,aa.x,step(bevel.y,bevel.x))));
    float wear=smoothstep(.526,.741,veins.r*.451+.29*chips.r+.28*grain.g+.08*(sand.b-.46));
    float grey=1.-smoothstep(.003,.051,abs(veins.b-.328+.033*chips.g-.041*grain.r));
    float pit=smoothstep(.674,.853,chips.g*.387+sand.r*.427+veins.r*.199);
    float groove=1.-smoothstep(.003,.051,min(gap.x,gap.y));
    c*=.989+.214*(grain.g-.51)+.205*(veins.r-.514)+.113*(sand.g-.5);
    c*=vec3(1.-.143*wear,1.-.129*wear,1.-.121*wear);
    c*=1.-.087*grey-.263*pit-.085*groove-.277*seam-.048*rim;
    n=embossed(N,.0018*chips.r+.00043*sand.g-.0083*seam-.0057*rim-.0019*groove-.0018*pit);
    shine=.061+.075*(1.-wear)-.041*rim;power=51.;
  }else if(id==2||id==3||id==4||id==40){
    vec2 st=id==40?vec2(pp.x,-pp.z):vUV;
    vec2 a=st/(id==3?vec2(6.6,4.1):id==4?vec2(5.47,6.6):vec2(6.12,6.84));
    vec3 t=id==3?texture2D(stone,a).rgb:id==4?texture2D(slab,a).rgb:texture2D(brick,a).rgb;
    n=tangentSpace(N,a,(t.gb-.5)*(id==40?1.32:1.04));
    float grey=t.r;
    c*=clamp(1.19*grey+.136,.17,1.245);
    c*=1.+(grain.g-.51)*.147+(wash.r-.5)*.14+(grain.b-.5)*.054;
    if(id==40||id==2){
      vec3 aged=texture2D(mineral,pp.xz*.0118).rgb;
      float wet=smoothstep(.47,.99,aged.r*.67+grain.r*.231+wash.g*.24);
      c*=vec3(1.-.18*wet,1.-.146*wet,1.-.118*wet);
      float patina=smoothstep(.37,.859,wash.r*.512+aged.g*.568);
      c*=mix(vec3(1.036,1.019,.992),vec3(.811,.874,.914),patina);
      if(id==40){
        float swept=exp(-abs(pp.x)*.029);
        c*=vec3(.987,1.002,1.057)*(.98+.066*swept+.073*(aged.g-.531));
        // Individual fired bricks and their bedding remain legible near
        // the eye. Suppress the transverse pattern at grazing angles.
        vec2 uv=st/vec2(.51,.285);
        vec2 scale=fwidth(uv);
        float detail=1.-smoothstep(.72,1.87,scale.y);
        float row=floor(uv.y);
        float col=floor(uv.x+.5*mod(row,2.));
        vec2 cell=fract(uv+vec2(.5*mod(row,2.),0.));
        vec2 mortar=min(cell,1.-cell)*vec2(.51,.285);
        vec2 fuzz=clamp(.24*scale*vec2(.51,.285),.0005,.029);
        vec2 chip=1.-smoothstep(.001-fuzz,.007+fuzz,mortar+.007*(grain.rg-.51));
        float unit=hash12(vec2(col,row));
        c*=1.+detail*(.149*(unit-.493)-.145*max(chip.x,chip.y));
        c*=1.+.204*(t.r-.71);
      }
      shine=.027+wet*.042;
      power=22.;
    }else{
      shine=.073; power=25.;
    }
  }else if(id==46){
    vec2 uv=vec2(dot(pp.xz,normalize(vec2(mask.z,mask.x)+.0001)),pp.y)*vec2(.16,.29);
    vec3 t=texture2D(brick,uv).rgb;
    float damp=(.7*wash.r+.3*grain.g);
    c*=.81+1.57*(t.r-.646)+.21*grain.g+.13*grain.r;
    c*=vec3(.864,.904,.969)+.19*(damp-.5);
    c*=1.-.17*smoothstep(.32,.54,wash.b)*smoothstep(.34,.75,grain.b);
    if(pp.y<2.48){
      float wetCourse=1.-smoothstep(-.161,1.21,pp.y+.497*(wash.g-.56)+.24*grain.b);
      c=mix(c,c*vec3(.41,.498,.417),wetCourse);
    }
    if(abs(pp.x)<4.4&&abs(pp.z+511.25)<2.57){
      c=mix(c,c*vec3(1.145,1.044,.969)+.038,.91);
    }
    n=tangentSpace(N,uv,(t.gb-.5)*1.1);shine=.012;
  }else if(id==5){
    float age=grain.g*.26+grain.b*.53+wash.r*.54-.69;
    vec3 r=texture2D(mineral,projected*vec2(.09,.023)).rgb;
    c*=.986+age*.19+(r.b-.5)*.118;
    float tide=1.-smoothstep(.2,2.38,pp.y+age+grain.r*.52);
    float scar=smoothstep(.594,.81,r.b*.54+grain.r*.26+grain.g*.19+age*.15);
    vec3 powder=texture2D(mineral,projected*.522).rgb;
    c+=vec3(.008,.021,.022)+vec3(.018,.021,.026)*(powder.r-.52);
    c*=.973+.127*powder.g+.08*(r.g-.59);
    c=mix(c,vec3(.585,.403,.296),tide*(.167+.234*powder.g)+scar*.194);
    n=normalize(N+vec3(powder.rg-.5,powder.b-.51)*.068);
    c=mix(c,c*.74+vec3(.24,.23,.21),smoothstep(.59,.92,r.g+age*.381)*.46);
    c*=.783+.217*smoothstep(0.,1.5,pp.y+age*.65);
    shine=.014;
  }else if(id==6||id==45||id==42){
    vec3 m=id==45?triplanar(pp*vec3(.817,.154,.817),weights):
        texture2D(mineral,projected.yx*vec2(.17,.95)).rgb;
    c*=.91+.128*grain.r+.105*m.g;
    if(id==45){
      float woodAge=(texture2D(mineral,pp.xy*vec2(.427,.106)+pp.z*.06).r-.5);
      c*=.948+woodAge*.21+m.g*.076;
      shine=.16;power=43.;
    }
    else if(id==42){
      vec3 ridges=triplanar(pp*vec3(2.15,.198,2.15),weights);
      float raised=smoothstep(.292,.713,ridges.g*.314+ridges.r*.73);
      c*=.462+.668*raised+.427*m.b;
      c=mix(c,vec3(.275,.31,.149),smoothstep(.607,.876,grain.r*.72+m.b*.38)*.59);
      n=normalize(N+vec3(ridges.r-.5,.01,ridges.g-.5)*.653);
      shine=.014;
    }
  }else if(id==48||id==49){
    vec3 chips=triplanar(pp*1.14,weights);
    float worn=clamp(.467*grain.b+.283*chips.r+.244*chips.g-.041*wash.g,0.,1.);
    float pits=smoothstep(.48,.714,grain.g*.51+chips.r*.57+.12*grain.r);
    vec3 patina=id==48?vec3(.243,.372,.345):vec3(.358,.236,.127);
    c=mix(c,patina,clamp(.77-worn,0.,1.)*.41+pits*(id==48?.44:.365));
    c*=.77+.184*chips.g+.22*grain.r+.21*worn;
    float wear=clamp(.19*chips.g+.49*grain.b+.36*wash.r,.0,1.);
    c*=.948+.138*wear;
    if(id==49){
      vec3 substrate=tint.rgb*vec3(.47,.389,.326);
      c=mix(c,substrate,.62*(1.-smoothstep(.261,.417,wear)));
      c=mix(c,vec3(.961,.729,.367),.51*smoothstep(.63,.796,wear));
    }
    n=normalize(N+(chips.rgb-.5)*.213);
    power=47.+(1.-pits)*29.;
    shine=(.163+.22*worn+.112*N.y)*(1.-.59*pits);
  }else if(id==7||id==8||id==43){
    bool lacquer=id==43;
    c*=.85+.22*grain.r+.106*grain.g;
    if(lacquer&&tint.r>tint.b+.16){
      vec3 cracked=triplanar(pp*.74+.05,weights);
      float dirt=smoothstep(.482,.793,grain.r*.617+cracked.r*.216+wash.b*.223);
      c*=vec3(1.-dirt*.18,.957-dirt*.213,.943-dirt*.112);
      n=normalize(N+.073*(cracked-.5));
    }
    shine=lacquer?.203:id==8?.472:.279;
    power=id==7?42.:76.;
    if(id==7)c=mix(c,vec3(.248,.369,.31),.33*smoothstep(.47,.82,grain.r));
  }else if(id==9){
    c*=.85+.26*grain.r;
    float silk=1.-.154*pow(abs(sin(vUV.x*37.699)),7.);
    c*=silk;glow=night*(.66+.431*silk)+.047;
  }else if(id>=10&&id<40){
    vec3 art=painting(id,vUV);
    c=art*(.908+.18*grain.g+.056*wash.r);
    if(id==10||id==11){
      c*=vec3(1.09,1.137,1.169);
      float brass=smoothstep(.437,.731,art.r);
      c+=vec3(.04,.023,.013)*brass;
      n=embossed(N,brass*.011+grain.g*.001);
    }
    if(id==17||id==18){
      c*=id==17?tint.rgb*vec3(1.06,1.54,3.8):vec3(1.07,.931,.873);
      shine=.177;
    }else if(id==12||id==13){
      float g=1.-smoothstep(.12,.39,abs(art.r-art.g));
      glow=night*(.039+g*.46)*(.8+wash.r*.37);
      c.r+=night*.176;
      c.g+=night*.033;
    }else{
      if(id<15||id>=20)shine=.049+.12*smoothstep(.6,.95,c.r);
      if(id==16||id==15){
        float shape=luma(c);
        float variation=1.+.117*(grain.g-.51)+.153*(wash.g-.54);
        c=mix(c,vec3(1.,.992,.957)*smoothstep(.0,1.,shape),.087)*1.096*variation;
        n=embossed(N,shape*(id==16?.026:.067)+grain.g*.003);
        shine=.055;
      }
      if(id>=20)c*=1.22;
    }
  }else if(id==44||id==41){
    c*=.68+.46*wash.r+grain.g*.19;
  }else{
    c*=.93+grain.g*.14;
  }
  if(id==1||id==72){
    // Cylindrical cover tiles bedded over troughs of flat tiles. The
    // raised rolls and the distant surface use the same staggered courses,
    // fired colour and deposits so a ridge reads as one continuous run.
    vec2 spread=fwidth(vUV);
    vec2 cell=floor(vUV);
    float crest=1.-smoothstep(.121,.258,abs(fract(vUV.x)-.5));
    float definition=1.-smoothstep(.263,.841,spread.x);
    if(id==1){
      float visibility=1.-smoothstep(.252,.653,length(vec2(dFdx(vUV.x),dFdy(vUV.x))));
      crest=mix(crest,.395-.342*cos(6.2831853*vUV.x)*visibility,tileAA);
      definition=mix(definition,visibility,tileAA);
    }
    float course=fract(vUV.y+.16*hash12(vec2(cell.x,33.682)));
    float seat=min(course,1.-course);
    float join=(1.-smoothstep(.001,.036+spread.y*.351,seat))*.366;
    float lip=(1.-smoothstep(.003,.051+spread.y*.186,abs(course-.072)))*.189;
    float detail=definition*(1.-smoothstep(.099,.647,spread.y));
    float row=hash12(vec2(cell.x,6.328))-.49;
    float piece=hash12(vec2(cell.x,cell.y+step(course,fract(vUV.y))*.723))-.5;
    float fire=row*definition*.111+piece*detail*.109;
    float gilt=smoothstep(.07,.26,tint.r-tint.b);
    vec3 variegated=texture2D(mineral,vec2(vUV.x*.036,vUV.y*.016)+pp.xz*.011).rgb;
    float mineralPatch=smoothstep(.28,.792,.359*variegated.g+.47*wash.g+.243*grain.r);
    float channel=mix(.437,1.-crest,definition);
    float moss=(.163+.775*channel)*smoothstep(.39,.714,.69*mineralPatch+.329*grain.b);
    c*=1.+fire-.116*moss+detail*(lip-join)*(.617+.41*crest);
    c.gb*=1.+gilt*vec2(-.025-.078*mineralPatch+fire*.47,.081+moss*.186);
    c+=vec3(.039,.042,.024)*moss;
    ao*=.986-channel*(.109+.104*mineralPatch)-.176*join*detail;
    shine*=max(.132,1.257-.434*channel-.567*moss+.163*row);
    n=normalize(n+detail*(lip-join)*.42*normalize(vec3(N.x,.11,N.z)));
  }
  // Coarse calcite, warm inclusions and grey surface pitting. Let the
  // polished surfaces keep their high albedo instead of baking dirt into
  // the textures at all distances.
  if((id==16||id==71||id==122||id==123)&&dist<39.5){
    float near=1.-smoothstep(8.,39.5,dist);
    vec3 mineralGrain=triplanar(pp*vec3(3.21,4.1,3.519),weights);
    vec3 fleck=triplanar(pp*11.835,weights);
    float nick=smoothstep(.552,.811,.58*mineralGrain.r+.45*fleck.g);
    float deposit=smoothstep(.535,.72,mineralGrain.g*.274+grain.r*.349+fleck.g*.144+wash.g*.288);
    vec3 weather=vec3(.977)+.183*(mineralGrain.g-.5)+.095*(fleck.b-.53)
                 -vec3(.137,.151,.172)*deposit-vec3(.371,.348,.316)*nick;
    c*=mix(vec3(1.),weather,near*.706);
    n=normalize(n+near*((mineralGrain-.5)*.251+.105*(fleck-.5)));
    shine*=1.-near*(nick*.45+deposit*.36);
  }
  vec2 groundUV=vec2((pp.x+540.)/1080.,(390.-pp.z)/1080.);
  vec4 groundInfo=vec4(1.,0.,0.,0.);
  if(pp.y<1.38||snow>.001||night>.001||rain>.001)groundInfo=texture2D(contact,groundUV);
  if(snow>.001&&(N.y>.06||id==72)&&!chamber&&(id<106||id==113||id==122||id>=124)){
    float settle=snow*smoothstep(.19,.674,N.y+grain.r*.33+wash.g*.158-.18);
    float cover=groundInfo.g*63.75;
    float exposed=smoothstep(-1.35,.15,pp.y-cover+.087);
    if(id==1||id==17||id==43||id==72)exposed=max(.72,exposed);
    settle*=exposed;
    if(tree){
      float spray=smoothstep(.334,.688,grain.b*.6+grain.r*.52+.471*(ao-.642));
      settle*=.08+.638*spray*clamp(ao+.16,0.,1.);
    }
    if(id==1||id==72){
      // Snow settles in the pans first. North-westerly winds leave narrow
      // breaks along the rounded crests and stronger patches at the lip.
      // Keep these streaks fixed to the roof while the viewer moves.
      vec3 drift=texture2D(mineral,pp.xz*mat2(.046,.026,-.031,.057)+.428).rgb;
      vec3 scour=texture2D(mineral,vec2(vUV.x*.093,vUV.y*.016)+.285).rgb;
      float breeze=clamp(dot(N,vec3(-.72,.23,-.51))+.42,0.,1.);
      float abrasion=drift.r*.544+scour.r*.24+grain.g*.103+wash.b*.176;
      float edge=(1.-smoothstep(.0,4.538,vUV.y))*(.84+.16*drift.b);
      float thaw=smoothstep(.626,.881,abrasion+breeze*.041+edge*.057);
      float sweep=smoothstep(.563,.859,abrasion+edge*.173+.076*breeze);
      float limit=1.-smoothstep(.218,.836,fwidth(vUV.x));
      float rib=1.-smoothstep(.069,.233,abs(fract(vUV.x)-.5));
      float crown=id==72?1.:mix(.309,rib,limit);
      float glazeLoss=.217*thaw+.113*edge*sweep;
      float topLoss=(.071+.39*sweep+.148*edge)*crown;
      float face=id==72?.832+.167*smoothstep(-.02,.52,N.y):1.;
      if(id==72)settle=mix(settle,snow*exposed*face,.81);
      settle*=1.-min(.921,glazeLoss+topLoss);
      ao*=1.-.044*sweep;
    }
    if(trackClock>0.&&settle>.12&&N.y>.64&&dist<25.&&(id==2||id==3||id==4||id==19||id==40||id==41||id==71||id==73)){
      for(int i=0;i<24;i++){
        vec4 m=tracks[i];vec3 delta=pp-m.xyz;
        if(m.w<trackClock||dot(delta,delta)>.0625)continue;
        vec2 axis=trackAxes[i];
        vec2 q=vec2(dot(delta.xz,vec2(axis.y,-axis.x)),dot(delta.xz,axis));
        float side=mod(float(i),2.)*2.-1.;
        q.x+=side*(.004*cos(q.y*32.)+.008);
        vec2 toe=abs(q-vec2(.0,.049))-vec2(.015,.046);
        vec2 heel=abs(q+vec2(.0,.086))-vec2(.017,.017);
        float a=length(max(toe,0.)/vec2(.043,.047));
        float b=length(max(heel,0.)/vec2(.03,.034));
        float arch=length((q+vec2(side*.015,.039))/vec2(.028,.052));
        float sd=min(min(a,b),arch)+.187*grain.g;
        float tread=smoothstep(.15,.591,cos((q.y+abs(q.x)*.59)*375.));
        float age=smoothstep(0.,36.,m.w-trackClock);
        pressed=max(pressed,age*(1.-smoothstep(.733,1.313,sd))*(.943-.187*tread));
      }
      settle*=1.-pressed*.418;
      ao*=1.-pressed*.33;
    }
    float blanket=id==1||id==72?.983:id==40?.779:.943;
    float powder=.932+.127*grain.g;
    vec3 snowLight=vec3(.95,.969,1.)*powder;
    if(id==1||id==72)snowLight*=.947+.073*grain.r+.036*wash.g;
    c=mix(c,snowLight,blanket*settle);
    n=normalize(mix(n,N,settle*(id==1?.31:.72))); shine*=1.-settle*.8;
    if(trackClock>0.&&dist<25.)n=embossed(n,-.018*pressed);
    c*=mix(vec3(1.),vec3(.692,.744,.78),pressed);
  }
  if(tabby.w>=0.&&pp.y<.081&&id<106&&abs(pp.z-tabby.y)<.64&&abs(pp.x-tabby.x)<.64){
    vec2 delta=pp.xz-tabby.xy;
    vec2 axis=vec2(cos(tabby.z),sin(tabby.z));
    vec2 q=vec2(dot(delta,axis),dot(delta,vec2(-axis.y,axis.x)));
    float center=length(q/vec2(.248,.104));
    float paws=0.;
    for(int i=0;i<4;i++){
      vec2 leg=(q-pads[i].xy)/vec2(.046,.026);
      paws=max(paws,exp(-dot(leg,leg)-pads[i].z*57.));
    }
    ao*=max(.052,1.-.71*exp(-center*center)*mix(1.,.49,tabby.w)-.771*paws);
  }
  if(pp.y<1.38){
    float contactAO=groundInfo.r;
    ao*=mix(contactAO,1.,smoothstep(.18,1.52,pp.y));
  }
  if(pp.x>-81.&&pp.x<81.&&pp.z>-164.&&pp.z<67.&&pp.y>1.31&&pp.y<9.21&&N.y>.58){
    vec2 uv=vec2((pp.x+81.)/162.,(67.-pp.z)/231.);
    float contactAO=texture2D(platformContact,uv).r;
    float weight=(id==2||id==4||id==3||id==19)?1.:.146;
    ao*=mix(1.,contactAO,weight);
  }
  float damp=0.;
  float film=0.;
  float smoothStone=0.;
  if(rain>.001&&!chamber){
    float cover=groundInfo.g*63.75;
    damp=rain*(.188+.812*smoothstep(-1.3,1.35,pp.y-cover+1.191));
    bool pavement=(id==2||id==3||id==4||id==19||id==40||id==41||id==71||id==73||id==113);
    bool tiles=(id==1||id==43||id==72||id==124);
    if(tiles)damp=rain;
    if(pavement){
      vec3 broad=texture2D(mineral,pp.xz*.034+.531).rgb;
      vec3 small=texture2D(mineral,pp.xz*.355-.162).rgb;
      float basin=.524*broad.r+.214*small.r+.336*grain.g+.215*wash.b-.047*small.g;
      film=smoothstep(.57,.663,basin+.421*(.535-dot(c,vec3(.31,.44,.25))));
      if(id==19&&pp.y<.092&&abs(pp.x)<3.28&&pp.z>62.14&&pp.z<161.){
        float drain=smoothstep(.21,1.93,abs(pp.x));
        film*=.175+.812*drain;
        film=max(film,(1.-smoothstep(.0,.051,min(vUV.x,vUV.y)))*.812);
      }
      smoothStone=smoothstep(.942,.998,N.y);
      c*=1.-damp*(.222+.063*film);
      n=normalize(mix(n,N,damp*film*.831*smoothStone));
      shine+=damp*(.047+film*.232);
    }else if(tiles){
      c*=1.-damp*.132;
      shine+=damp*.284;
    }else if(id==122||id==123||id==16||id==121||id==126){
      c*=1.-damp*.187;
      shine+=damp*.263;
    }else if(tree||id==5||id==42||id==74||id==46)c*=1.-damp*.16;
  }
  float visc=dot(N,sun);
  float unlit=shade(pp,N,visc);
  if(id==1||id==72||id==43||id==124){
    // Cool diffuse skylight around the backlit hip and main ridge.
    // The projected silhouette remains visible under the moon.
    unlit=mix(unlit,.356+.556*unlit,night*night);
  }
  if(id==120&&visc>.039){
    // Analytic contact with the tapered iron gnomon complements the
    // shadow map at a scale smaller than a texel. Keep real building shadows.
    vec2 projectedRay=normalize(vec2(-sun.x,-dot(sun.yz,vec2(.766943,.641715))));
    float travel=dot(projectedRay,vUV)*.3585;
    float along=travel*visc/max(.013,sqrt(max(.0,1.-visc*visc)));
    float gap=length((vUV*.3585)-projectedRay*travel);
    float width=(.013-.0045*smoothstep(.0,.089,along))*(1.-smoothstep(.088,.13,along));
    float soft=.0011+.64*fwidth(gap);
    float cover=(1.-smoothstep(width-soft,width+soft,gap))*smoothstep(-.005,.0,travel)*(1.-smoothstep(.113,.131,along));
    unlit=min(unlit,1.-cover*.984);
  }
  float diffuse=max(0.,dot(n,sun))*smoothstep(-.215,.127,visc);
  if(tree)diffuse=.31+diffuse*.76;
  vec3 hs=normalize(view+sun);
  float spec=pow(max(0.,dot(n,hs)),power)*shine*(.5+.5*diffuse)*smoothstep(-.15,.12,visc);
  float rim=pow(1.-clamp(dot(n,view),.0,1.),3.);
  vec3 sky=base*(.775+.276*N.y);
  sky+=vec3(.087,.049,.03)*(.74-.63*N.y)*(1.-night);
  float beamPaint=(id==10||id==11||id==65||id==17||id==18||id>=115&&id<=119||id>=20&&id<=39)?1.:0.;
  sky+=beamPaint*vec3(.148,.173,.206)*(1.-night);
  float bounce=1.-smoothstep(4.,25.,pp.y);
  sky+=bounce*vec3(.074,.05,.033)*(1.-night)*(.57-.53*N.y)*smoothstep(.078,.58,sun.y);
  float dapple=smoothstep(.177,.774,cloudFactor);
  vec3 sunlight=direct*unlit*(1.-dapple*.184);
  if(id==1){
    float caustic=pow(max(0.,dot(normalize(n+N*.53),hs)),184.);
    float streak=pow(max(.0,dot(n,hs)),32.);
    // A broad reflected strip survives after the individual rolls
    // disappear. At a grazing angle only a few of the crowns glint.
    vec3 along=normalize(abs(N.z)>abs(N.x)?vec3(0.,abs(N.z),-sign(N.z)*N.y):vec3(-sign(N.x)*N.y,abs(N.x),0.));
    float sunLine=pow(max(0.,1.-pow(abs(dot(along,hs)),2.)),37.);
    float reflectivity=tileAA*sunLine*(.081+.056*grain.b);
    spec+=unlit*((.307*caustic+.105*streak)*(1.-tileAA*.727)+reflectivity)*max(0.,N.y);
  }
  vec3 albedo=c*c;
  vec3 lit=albedo*((sky*ao)+sunlight*diffuse*(.66+.34*ao));
  if(fur){
    lit+=albedo*base*.43;
    lit+=c*vec3(.37,.236,.153)*rim*max(.013,dot(sun,-view))*unlit;
  }
  if(id==111&&c.b>.52)lit+=vec3(.713,.68,.56);
  if(tree)lit+=albedo*direct*pow(max(0.,dot(sun,-view)),4.)*.52*ao;
  vec3 reflection=mix(vec3(1.),c,.29);
  lit+=sunlight*reflection*spec;
  lit+=base*reflection*shine*rim*(.6+.6*max(N.y,0.));
  if(id==48||id==49){
    vec3 bounce=reflect(-view,n);
    float skylight=smoothstep(-.15,.59,bounce.y);
    float ridge=exp(-pow(abs(bounce.y-.13)*5.1,2.));
    vec3 reflected=mix(vec3(.104,.072,.054),sky*.7,skylight)+horizon*horizon*ridge*.57;
    lit+=reflected*mix(c,vec3(1.),.207)*(.097+rim*.28)*shine*1.92;
  }
  if(id==1||id==43||id==72||id==124){
    float lightSky=clamp(reflect(-view,n).y*.54+.39,0.,1.);
    float gloss=(.59+.47*wash.g)*(.72+.54*grain.b);
    lit+=mix(horizon*horizon,zenith*zenith,lightSky)*(.018+.157*rim)*lightSky*gloss*(1.-.83*snow);
    lit+=albedo*base*.183*pow(max(0.,dot(n,view)),4.);
  }
  if(night>.001){
    float level=1.-smoothstep(4.,62.,pp.y);
    float lanterns=(id==10||id==11||id==6||id==45||id==5||id==14||id==12||id==13)?1.:.0;
    float roof=(id==1||id==72||id==43||id==17||id==18||id==124)?1.:0.;
    lit+=albedo*night*vec3(1.,.452,.182)*level*(.054+.453*lanterns+.212*roof)*(.54+wash.g*.79);
    if(id==124){
      float thin=pow(1.-smoothstep(.02,.67,dot(n,view)),2.);
      lit+=night*vec3(.764,.492,.232)*(.296*albedo+.047+.163*thin);
      lit+=night*vec3(.241,.382,.581)*thin*max(0.,dot(n,sun)+.12);
    }
    float lampHeight=groundInfo.a*31.875;
    float dy=pp.y-lampHeight;
    float lampFalloff=groundInfo.b*exp(-dy*dy*.092)*(.914+.083*sin(time*1.126+pp.z*.231));
    float stoneBounce=max(0.,N.y)*(.733+.51*snow-.36*rain);
    float dappleLight=lampFalloff*(.352+1.299*stoneBounce+max(0.,.51-abs(N.y))*.413);
    vec3 bounced=vec3(1.,.397,.127)*(.789+.348*grain.b);
    lit+=night*dappleLight*bounced*((.111+1.314*albedo)*ao+.171*shine);
    float screen=1.;
    if(id==12||id==13||id==102||id==103||id==104||id==77){
      float glowHeight=exp(-pow(abs(pp.y-lampHeight-1.071)*.352,2.));
      float taper=.821+.127*cos(pp.x*.754+pp.z*.593)+.143*wash.b;
      screen=(.814+.628*glowHeight+.213*groundInfo.b)*taper;
    }
    lit+=glow*vec3(1.,.369,.098)*screen;
  }
  if(chamber){
    // Cool courtyard light at the threshold. Indirect light fades as
    // it reaches the instrument stands and the screen behind the throne.
    float inside=1.-smoothstep(14.5,35.,length(cameraPosition-vec3(0.,10.4,1.1)));
    float facing=max(.0,dot(n,normalize(vec3(-.26,.24,.892))));
    float front=1.-smoothstep(4.,24.,abs(pp.x));
    float pool=.36+.64*exp(-.027*dot(pp.xz,pp.xz));
    vec3 fill=(vec3(.132,.129,.15)+vec3(.28,.201,.135)*pool)*(.48+facing*.73);
    fill*=.73+.3*front;
    float glint=pow(max(0.,dot(n,normalize(view+normalize(vec3(.36,.34,1.))))),18.);
    float edgeLight=pow(max(0.,dot(n,normalize(view+normalize(vec3(-.84,.181,.41))))),26.);
    // Six bays of cool window reflections moving across warm gold leaf.
    vec3 bounced=reflect(-view,n);
    float across=pp.x+(12.9-pp.z)*bounced.x/max(bounced.z,.024);
    float above=pp.y-8.816+(12.9-pp.z)*bounced.y/max(bounced.z,.024);
    float fromDoor=smoothstep(.05,.4,bounced.z)*(1.-smoothstep(5.7,9.,abs(across)));
    fromDoor*=smoothstep(-2.,1.4,above)*(1.-smoothstep(5.,7.7,above));
    float bars=.69+.31*sin(.96*across);
    float left=max(0.,dot(bounced,normalize(vec3(-.72,.23,-.83))));
    vec3 reflectance=vec3(1.,.812,.507)*shine*(.39*glint+.61*edgeLight+.79*fromDoor*bars+.439*pow(left,18.));
    vec3 local=albedo*(fill*ao+.51*sunlight*diffuse)+reflectance;
    if(id==68)local+=glow*vec3(.94,.858,.743)*(.92-.8*night);
    if(id==60||id==61||id==62)local+=.356*albedo;
    float brass=id==63||id==64||id==66||id==8||id==67||id==119?1.:0.;
    float age=.38*grain.b+.37*wash.g+.25*grain.r;
    float dazzle=(glint+.38*edgeLight)*brass;
    local*=.76+.15*grain.g+.063*grain.r;
    local*=mix(vec3(1.),vec3(.923,.822,.712)*(.6+.8*age),brass);
    local+=.071*dazzle*vec3(1.,.72,.336);
    float recess=1.-.65*smoothstep(.0,.56,max(.0,bounced.y))*(1.-fromDoor);
    local*=mix(1.,recess,brass*.644);
    local*=1.-.19*smoothstep(3.84,5.62,pp.y-8.81)*brass;
    float canopy=1.-smoothstep(.76,3.8,abs(pp.x));
    if(pp.z<1.6&&pp.y<15.32) {
      float underSeat=1.-smoothstep(.4,.96,abs(pp.z+.597));
      float contact=exp(-abs(pp.y-10.844)*21.)*(1.-smoothstep(.79,1.04,abs(pp.x)));
      local*=1.-.758*underSeat*contact;
      local*=1.-.49*canopy*smoothstep(.872,1.95,-pp.z);
    }
    float well=1.-smoothstep(0.,12.,abs(pp.x));
    float high=smoothstep(7.5,12.9,pp.y-8.815);
    local*=mix(.52,1.,well)*(1.-high*.59);
    float back=1.-smoothstep(-10.,2.,pp.z);
    local*=1.-.38*back;
    if(id==68)local+=glow*vec3(.485,.4,.34)*(.84-.79*night);
    vec3 warmBrass=vec3(1.,.592,.224)*pool*(.203+.47*brass);
    lit=local*(.069+1.018*inside)*(1.-.516*night);
    lit+=night*warmBrass*(.043+albedo*.348)*(1.-high*.614)*(.73+.24*dazzle);
  }
  if(id==78||id==92||id==93){
    lit+=albedo*(vec3(.188,.191,.191)+vec3(.091,.085,.081)*grain.r)*(1.-.86*night)*ao;
    float skyRef=smoothstep(-.16,.877,reflect(-view,n).y);
    lit+=vec3(.119,.152,.172)*shine*skyRef*(1.-night*.74);
  }
  if(id==2||id==3||id==4||id==19||id==40)lit*=.78+.22*ao;
  vec3 rgb=grade(lit);
  if(damp>.01&&smoothStone>.02&&mirror<.5&&wetPlane>-2.){
    float height=max(.0,abs(pp.y-wetPlane)-.089);
    float precisionMask=1.-smoothstep(.243,2.351,height);
    vec4 projected=wetProjection*vec4(pp.x,wetPlane,pp.z,1.);
    vec2 rt=projected.xy/max(.061,projected.w)*.5+.5;
    float frameMask=1.-smoothstep(.483,.538,max(abs(rt.x-.5),abs(rt.y-.5)));
    vec3 grainRipple=texture2D(mineral,pp.xz*.861+time*.013).rgb;
    float rough=(1.-film*.853);
    vec2 offset=(grainRipple.rg-.5)*.021+(grain.gb-.5)*vec2(.09,.118)*rough;
    offset+=n.xz*.019;
    vec2 edge=clamp(rt+offset,.01,.99);
    vec3 reflected=textureLod(wetMap,edge,1.046+rough*2.88).rgb;
    vec3 sheen=mix(horizon,zenith,clamp(view.y,0.,1.))*.672;
    reflected=mix(sheen,reflected,precisionMask*frameMask);
    float angle=pow(1.-clamp(view.y,.0,1.),2.73);
    float fec=.105+.295*angle+(.286+.167*angle)*film;
    rgb=mix(rgb,reflected,damp*smoothStone*fec*(1.-smoothstep(127.,273.,dist)));
  }
  vec3 mistColor=fogColor(-view);
  if(id==47){
    vec3 tintCity=mix(mistColor,zenith,.114)-vec3(.048,.041,.046);
    rgb=mix(rgb,tintCity,.84);
  }
  // A diffuse aerial layer over the outer city separates the dense hutongs
  // from the ceremonial enclosures, even under the steep top-down lens.
  // A clearer view down the axis on a crisp day. Soften distant roof
  // silhouettes where the lowest part of the city is hidden by the haze.
  float northView=smoothstep(668.,879.,-cameraPosition.z)*(1.-smoothstep(75.,190.,cameraPosition.y));
  float reach=northView*max(0.,view.z*-1.)*(1.-max(rain,snow)*.731);
  float fog=hazeAmount(dist*(1.-.225*reach),cameraPosition.y);
  float aerial=smoothstep(105.,608.,cameraPosition.y);
  float city=max(abs(pp.x)-427.,abs(pp.z+155.)-511.);
  float outside=smoothstep(0.,222.,city);
  fog=mix(fog,1.,aerial*outside*(.17+.814*smoothstep(410.,769.,city)));
  if(id==47){
    fog*=.561+.439*smoothstep(1000.,2120.,dist);
    fog=mix(fog,1.,1.-smoothstep(0.,23.,pp.y));
    fog=mix(fog,1.,snow*.56);
  }
  rgb=mix(rgb,mistColor,fog);
  gl_FragColor=vec4(rgb,coverage);
}`;
export const skyVertex=/* glsl */`
varying vec3 ray;
void main(){
  ray=position;
  vec4 clip=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
  gl_Position=clip.xyww;
}`;
export const skyFragment=/* glsl */`
varying vec3 ray;
${atmosphere}
float hills(float x){
  float a=texture2D(clouds,vec2(x,.764)).g;
  float b=texture2D(clouds,vec2(x*2.,.326)).r;
  return a*.7+b*.31;
}
void main(){
  vec3 dir=normalize(ray);
  float cosS=dot(dir,sun);
  float sunD=length(dir-sun);
  float s=clamp(cosS,0.,1.);
  float y=max(.001,dir.y);
  float clear=smoothstep(.045,.26,hours)*(1.-smoothstep(.68,.872,hours))*(1.-snow);
  float h=pow(1.-exp(-y*(5.72+3.06*clear)),.852);
  vec3 col=mix(horizon,zenith,h);
  vec3 toward=vec3(1.,.742,.433);
  col+=toward*pow(s,5.)*.17*(1.-night*.7);
  float angle=atan(dir.x,-dir.z)/6.283185307+.5+time*.00024;
  float elevation=asin(min(1.,y));
  float v=(sqrt(.2916+4.1231853*elevation)-.54)/2.06159265;
  vec2 dome=vec2(angle,v);
  // A seam in the azimuth crosses the southern sky. Unwrap the footprint
  // before mip selection to prevent a dotted meridian in wide lenses.
  vec2 dx=dFdx(dome),dy=dFdy(dome);
  dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
  vec3 air=textureGrad(skyAtlas,dome,dx,dy).rgb;
  float veil=smoothstep(.028,.181,y);
  float lighting=clamp(air.g/max(.01,air.r),0.,1.);
  float depth=air.r;
  col=mix(col,silver,pow(air.b,1.94)*veil*.371);
  vec3 t=mix(cloudTint,silver,clamp(.05+.676*lighting+.176*s+.204*(1.-depth),0.,1.));
  t+=vec3(.144,.102,.049)*pow(s,7.)*(1.-night);
  float cloud=pow(depth,1.27+.54*clear)*veil*(.744+smoothstep(.73,.83,hours)*.16-.148*clear);
  col=mix(col,t,cloud*(.857-.41*night));
  float transition=smoothstep(.839,.857,hours)*(1.-smoothstep(.913,.978,hours));
  float disk=(1.-smoothstep(.0063,.0082,sunD))*(1.-transition);
  float halo=exp(-sunD*5.)*.36+exp(-sunD*17.)*.35+exp(-sunD*29.)*.55;
  float transmission=(1.-.89*transition)*(1.-.91*snow)*(1.-.955*rain)*(1.-.62*cloud);
  float lunar=smoothstep(.864,.918,hours);
  col+=transmission*(1.-lunar)*(toward*halo+disk*vec3(.94,.83,.68));
  if(lunar>.001){
    // Angular disk in world space with a soft limb. This is a fixed,
    // artistic phase rather than a prediction for a particular evening.
    vec3 east=normalize(cross(sun,vec3(0.,1.,0.)));
    vec3 up=cross(east,sun);
    vec2 uv=vec2(dot(east,dir),dot(up,dir))/.00536;
    float r=length(uv);
    float aa=clamp(.65*fwidth(r),.014,.72);
    float mask=1.-smoothstep(1.-aa,1.+aa,r);
    vec3 face=vec3(uv,sqrt(max(0.,1.-r*r)));
    float phi=dot(face,normalize(vec3(.601,.157,.779)));
    float maria=texture2D(clouds,.224+face.xy*.243).g*.67+
             texture2D(clouds,.391+face.xy*.546).r*.33;
    float scatter=exp(-sunD*12.)*.207+exp(-sunD*39.)*.187+exp(-sunD*137.)*.395;
    col+=lunar*transmission*scatter*vec3(.538,.69,.923);
    vec3 moon=mix(vec3(.164,.218,.323),vec3(1.,.959,.815)*(.84+.258*maria+.087*phi),smoothstep(-.037-aa,.121+aa,phi));
    col=mix(col,moon,mask*lunar*transmission*(1.-.27*cloud));
  }
  if(rain>.001){
    float w=texture2D(clouds,vec2(angle*3.,v*.76)+time*.000772).r;
    vec3 grey=mix(mist,zenith,pow(smoothstep(.0,.58,y),.63));
    grey+=vec3(.154,.159,.178)*(depth-.54)*(.87-.63*night);
    grey+=vec3(.276,.246,.21)*pow(s,9.)*(1.-night);
    grey*=.81+.262*w;
    col=mix(col,grey,rain*.698);
  }
  if(night>.08){
    vec2 p=dir.xz/(y+.6)*300.;
    float rnd=hash12(floor(p));
    float star=1.-smoothstep(.0,.105,length(fract(p)-vec2(.5)));
    col+=.77*(1.-rain)*(1.-snow)*star*step(.97,rnd)*night*smoothstep(.03,.25,y)*(1.-cloud)*smoothstep(.009,.051,sunD);
  }
  col=mix(fogColor(dir),col,smoothstep(-.029,.075,dir.y));
  // Three far planes of the Western Hills recede into atmospheric blue.
  float a=atan(dir.x,dir.z)/6.2831853;
  float side=.48-.25*dir.x-.08*dir.z;
  for(int i=0;i<3;i++){
    float j=float(i);
    float h=(hills(a+1.37*j+.42)*.046+(1.-j)*.012)*side-.005;
    h+=.011*hills(a*26.+j*23.)*side+.009*texture2D(clouds,vec2(a*4.,.278+j*.2)).g;
    h+=side*(.0038*hills(a*92.+.71)+.011*sin(a*191.+j)+.0023*sin(a*479.-j));
    h-=cameraPosition.y*.000033;
    vec3 c=mix(fogColor(dir),zenith,.097+j*.029)-vec3(.007+j*.006)*(1.-night*.8);
    float horizonBlend=smoothstep(-.007,.055,dir.y+.014);
    col=mix(col,c,(1.-smoothstep(h-.0023,h+.001,dir.y))*(1.-snow*.73)*.431*horizonBlend);
  }
  gl_FragColor=vec4(mix(fogColor(dir),col,smoothstep(-.014,.016,dir.y)),1.);
}`;
