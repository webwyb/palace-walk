import * as T from 'three';

// Store the profile of the same polyline used for walking. The samples only
// bound the projection volume. Actual tread heights, paving and threshold
// details come from the scene depth at each covered fragment.
export function surveyPath(land,path){
  const ends=new Float64Array(path.length);
  const samples=[];
  let distance=0;
  const add=(x,z,at)=>samples.push({x,y:land.height(x,z),z,at});
  add(path[0].x,path[0].z,0);
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],x=b.x-a.x,z=b.z-a.z;
    const d=Math.hypot(x,z),steps=Math.ceil(d/.64);
    for(let k=1;k<=steps;k++)add(a.x+x*k/steps,a.z+z*k/steps,distance+d*k/steps);
    ends[i]=distance+=d
  }
  return {samples,ends,distance}
}

// Render into the final image, outside the shadow, reflection and picking
// passes. Back faces also work when the eye enters the projection volume.
const ribbonV=`
attribute vec4 startPoint,endPoint;
varying vec3 ray;
flat varying vec4 base,span;
void main(){
  span=endPoint-startPoint;
  base=vec4(startPoint.xyz-cameraPosition,startPoint.w);
  vec2 dir=span.xz/max(.00001,span.w);
  vec3 world=mix(startPoint.xyz,endPoint.xyz,position.z+.5);
  world.xz+=position.x*vec2(-dir.y,dir.x)*1.29+dir*position.z*.12;
  world.y+=position.y*1.04;
  ray=world-cameraPosition;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
const surface=`
uniform sampler2D depths;
uniform vec2 size;
uniform vec4 depthInfo;
uniform float cursor,clock,amount;
float viewZ(vec2 uv){
  return depthInfo.x/(depthInfo.y-texture2D(depths,uv).r*depthInfo.z);
}
float stroke(float d,float w,float aa){
  return 1.-smoothstep(max(.0,w-aa),w+aa,d);
}
vec3 silk=vec3(1.,.945,.707);
vec3 gold=vec3(1.,.655,.181);
vec3 edge=vec3(.376,.189,.038);
`;
const ribbonF=surface+`
varying vec3 ray;
flat varying vec4 base,span;
uniform float total;
void main(){
  float d=viewZ(gl_FragCoord.xy/size);
  vec3 point=ray*(gl_FragCoord.w*d)-base.xyz;
  vec2 tangent=span.xz/max(.00001,span.w);
  float s=dot(point.xz,tangent);
  float v=base.w+s;
  float u=abs(dot(point.xz,vec2(-tangent.y,tangent.x)));
  float dy=abs(point.y-span.y*clamp(s/span.w,0.,1.));
  float ahead=v-cursor;
  if(s<-.00024||s>span.w+.00024||dy>.365||u>.611||ahead<.19||ahead>100.)discard;
  float px=max(.001,depthInfo.w*d/size.y);
  float aa=min(.083,.73*px);
  float line=min(.099,max(.015,1.195*px));
  float w=line+.009+.66*aa;
  float strokeA=stroke(u,line,aa);
  float margin=stroke(u,w,aa);
  float halo=exp(-u*u/(.0036+line*.51));
  // Flow away from the visitor at a gentle, constant visual cadence.
  float phase=mod(ahead-clock*1.325+2.23,4.46)-2.23;
  float glow=exp(-phase*phase*2.35);
  float chevron=abs(phase+u*1.76);
  float fw=clamp(.035+px*d*.31,.039,.41);
  float arrow=stroke(chevron,.046,fw)*(1.-smoothstep(.119,.155,u))*(1.-smoothstep(12.,23.,d));
  float rim=stroke(chevron,.105,fw)*(1.-smoothstep(.137,.175,u))*(1.-smoothstep(12.,23.,d));
  float mask=mix(1.,.31,smoothstep(.15,.31,dy));
  float alpha=max(.178*halo*(.69+.31*glow),max(margin,rim)*.555);
  float inner=max(strokeA,arrow);
  vec3 color=mix(gold,edge,max(margin,rim)*.92);
  color=mix(color,mix(vec3(1.,.768,.301),silk,clamp(.42+.66*glow+arrow,0.,1.)),inner);
  alpha=max(alpha,inner*.981);
  // Let the path emerge beyond the title and the foot of the image.
  float lower=smoothstep(.101,.239,gl_FragCoord.y/size.y);
  float tail=smoothstep(.38,1.64,ahead)*lower;
  float finish=smoothstep(.33,.51,total-v);
  alpha*=tail*finish*mask*amount*(1.-smoothstep(58.,97.,ahead));
  gl_FragColor=vec4(color,alpha);
}`;

const ringV=`
uniform vec3 goal;
varying vec3 ray;
void main(){
  vec3 world=goal+position*vec3(1.66,1.14,1.66);
  ray=world-cameraPosition;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
const ringF=surface+`
uniform vec3 goal;
varying vec3 ray;
void main(){
  float d=viewZ(gl_FragCoord.xy/size);
  vec3 delta=(cameraPosition-goal)+ray*(gl_FragCoord.w*d);
  float r=length(delta.xz);
  if(abs(delta.y)>.32||r>.807)discard;
  float aa=clamp(fwidth(r)*.543,.005,.14);
  float arc=abs(r-.395);
  float rim=stroke(arc,.059,aa);
  float core=max(stroke(arc,max(.024,aa*.69),aa),stroke(r,.082,aa));
  float t=fract(clock*.73);
  float echo=stroke(abs(r-.404-.344*t),.013,aa)*(1.-t);
  float wash=exp(-r*r*5.7);
  float shade=max(.36*wash,rim*.68);
  float glow=max(core,echo*.87);
  gl_FragColor=vec4(mix(mix(gold,edge,rim),silk,glow),max(shade,glow)*amount);
}`;

// A small suspended lozenge keeps the destination legible when the ring
// is almost edge-on. Its stem is fixed to the selected stone.
const pinV=`
uniform vec3 goal;
uniform vec2 size;
uniform float pixelScale;
varying vec2 p;
varying float eye;
void main(){
  vec4 q=projectionMatrix*viewMatrix*vec4(goal+vec3(0.,.039,0.),1.);
  p=vec2(position.x*42.,(position.y+.5)*60.);
  eye=q.w;
  q.xy+=p*pixelScale*2.*q.w/size;
  gl_Position=q;
}`;
const pinF=surface+`
varying vec2 p;
varying float eye;
void main(){
  float d=viewZ(gl_FragCoord.xy/size);
  if(eye<.2||eye>d+.33)discard;
  float y=32.4+sin(clock*3.48)*1.8;
  float diamond=abs(p.x)+abs(p.y-y)*.766;
  float line=stroke(abs(p.x),.88,.71)*(1.-smoothstep(y-14.,y-10.,p.y));
  float rim=stroke(abs(diamond-7.),2.11,1.);
  float key=stroke(abs(diamond-7.),.94,.83);
  float heart=stroke(diamond,2.82,.81);
  float halo=exp(-dot(p-vec2(0.,y),p-vec2(0.,y))*.0091);
  float edgeA=stroke(diamond,8.,1.);
  float a=max(max(.361*halo,.82*edgeA),max(rim,line*.8));
  vec3 color=mix(gold,edge,edgeA*.95);
  color=mix(color,silk,max(line,max(key,heart)));
  gl_FragColor=vec4(color,a*amount);
}`;

// Only the next hundred metres are drawn, even on a kilometre-long walk.
const capacity=384;
export function makeGuidance(frame){
  const scene=new T.Scene();
  const uniforms={
    size:frame.size,depths:frame.depths,depthInfo:frame.depthInfo,
    goal:{value:new T.Vector3()},cursor:{value:0},total:{value:0},
    amount:{value:0},clock:{value:0},pixelScale:{value:1}
  };
  function add(geometry,vert,frag,order){
    const material=new T.ShaderMaterial({
      vertexShader:vert,fragmentShader:frag,uniforms,transparent:true,
      side:order===2?T.FrontSide:T.BackSide,depthTest:false,depthWrite:false
    });
    const mesh=new T.Mesh(geometry,material);
    mesh.frustumCulled=false;mesh.renderOrder=order;
    scene.add(mesh);return mesh
  }
  const box=new T.BoxGeometry(1,1,1);
  const ribbon=new T.InstancedBufferGeometry();
  ribbon.index=box.index;ribbon.setAttribute('position',box.attributes.position);
  const attribute=key=>{
    const a=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4);
    a.setUsage(T.DynamicDrawUsage);ribbon.setAttribute(key,a);return a
  };
  const starts=attribute('startPoint'),ends=attribute('endPoint');
  add(ribbon,ribbonV,ribbonF,0);
  const ring=add(box,ringV,ringF,1),pin=add(new T.PlaneGeometry(1,1),pinV,pinF,2);
  let on=false,track=null,index=1,lastAt=-1,until=0;
  function update(guide,cssHeight,quiet){
    on=!!guide;
    if(!on){track=null;return}
    const {at,clock,stopped}=guide;
    const {distance,samples}=guide.track;
    if(track!==guide.track||at<lastAt){track=guide.track;index=1;until=-1}
    lastAt=at;
    // The points don't move. Keep the same GPU buffers across frames,
    // sliding the window forward only when a new field of view is needed.
    if(at>=until){
      while(index<samples.length&&samples[index].at<at)index++;
      let n=0;
      for(let k=index;k<samples.length&&samples[k-1].at<at+125&&n<capacity;k++){
        const a=samples[k-1],b=samples[k];
        if(b.at-a.at<.0001)continue;
        starts.setXYZW(n,a.x,a.y,a.z,a.at);
        ends.setXYZW(n,b.x,b.y,b.z,b.at);n++
      }
      starts.needsUpdate=ends.needsUpdate=true;
      ribbon.instanceCount=n;
      until=at+21
    }
    const left=distance-at;
    const goal=samples.at(-1);
    uniforms.goal.value.set(goal.x,goal.y,goal.z);
    ring.visible=pin.visible=left<97;
    uniforms.total.value=distance;uniforms.cursor.value=at;
    uniforms.pixelScale.value=frame.size.value.y/Math.max(1,cssHeight)*T.MathUtils.clamp(cssHeight/820,.84,1.23);
    uniforms.amount.value=(stopped?.684:1)*T.MathUtils.smoothstep(left,.28,Math.min(1.94,Math.max(.49,distance*.53)));
    uniforms.clock.value=quiet?0:clock;
    if(uniforms.amount.value===0)on=false
  }
  function draw(renderer,camera){
    if(!on)return;
    const clear=renderer.autoClear;
    renderer.autoClear=false;
    renderer.render(scene,camera);
    renderer.autoClear=clear
  }
  return {update,draw}
}
