import {heights} from '../assets/heights.js';
import {ShapeUtils,Vector2} from 'three';
import {rng,PI, sin,cos,abs,min,max,hypot,unit,add,sub,cross,clamp,mix,lerp,pack,place,carved,outlet,instance,sweep,ring,detail,quad,box,cyl,rod,beam,lathe,ball,front,flat,C,M,tone,block,pad,ao,plan,polygonPad,obstacle,shadowFoot} from './masonry.js';

const both=[-1,1];
import {post} from './finials.js';
function spout(){
  const pale=C.rail,base=C.stone,shade=C.block;
  // The head is a continuation of the square drain in the upper moulding.
  box(0,-.093,.261,.337,.212,.48,base,M.marble,.89);
  ball(0,.015,.529,.201,.172,.237,base,M.marble,9);
  ball(0,-.047,.702,.167,.129,.185,pale,M.marble,10);
  // A pierced lip with a long turned-down lower jaw. The drainage throat
  // recedes into the stone and occludes the origin of the water stream.
  const contour=[[.18,.128,.704,.67],[.151,.115,.864,.97],[.12,.083,.941,.92],
                 [.079,.064,.958,.94],[.057,.042,.944,.52],[.052,.038,.897,.12]];
  for(let i=0;i<contour.length;i++){
    const [w,h,z,brightness]=contour[i];
    for(let j=0;j<=12;j++){
      const a=j*PI/6,c=cos(a),v=sin(a);
      const n=i<3?unit([c,v,.218+i*.249]):i===3?[0,0,1]:unit([-c,-v,.099]);
      const k=pack.v([c*w,-.098+v*h,z],n,i>3?0x65594d:base,M.marble,j/12,i,brightness);
      if(j&&i)pack.quad(k-14,k-13,k,k-1)
    }
  }
  front(0,-.139,.895,.114,.082,0x1d1b19,M.wood,1,1,.28);
  ball(0,.041,.752,.104,.079,.153,pale,M.marble,8);
  for(let a of both){
    ball(a*.122,.083,.664,.079,.081,.084,pale,M.marble,7);
    ball(a*.085,.039,.826,.072,.054,.107,base,M.marble,7);
    sweep([[a*.043,.128,.69,.038],[a*.144,.166,.578,.045],[a*.18,.198,.421,.024],[a*.158,.218,.348,.007]],.032,pale,M.marble,5,2);
    sweep([[a*.143,-.019,.662,.053],[a*.199,.021,.542,.058],[a*.181,-.017,.328,.017]],.05,base,M.marble,5,2)
  }
}
function whiskers(){
  for(let a of both){
    ball(a*.134,.091,.731,.045,.045,.023,0xb6ab92,M.marble,6);
    ball(a*.136,.095,.749,.029,.03,.021,C.stone,M.marble,6);
    ball(a*.085,.054,.913,.029,.017,.024,0x746858,M.marble,6);
    sweep([[a*.018,.033,.911],[a*.055,.07,.927],[a*.097,.074,.92],[a*.121,.051,.906],[a*.103,.031,.916]],.017,C.rail,M.marble,5,2);
    sweep([[a*.069,.079,.738],[a*.114,.142,.721],[a*.174,.148,.69],[a*.216,.155,.61],[a*.193,.173,.536]],.026,C.stone,M.marble,6,2);
    sweep([[a*.133,.003,.848],[a*.13,-.057,.886],[a*.135,-.105,.919,.007]],.024,C.rail,M.marble,6,2);
    sweep([[a*.063,-.063,.95],[a*.091,-.063,.934],[a*.133,-.088,.878],[a*.154,-.087,.788]],.013,0xbfb4a1,M.marble,5,2);
    sweep([[a*.04,-.026,.916],[a*.105,-.027,.889],[a*.143,-.071,.803],[a*.221,-.067,.611],[a*.215,.052,.59]],.017,C.stone,M.marble,5,2);
    sweep([[a*.029,-.141,.895],[a*.127,-.119,.852],[a*.177,-.081,.691]],.023,C.rail,M.marble,5,2);
    for(let i=0;i<3;i++){
      const z=.454-.082*i;
      sweep([[a*.176,.092,z],[a*.188,.022,z+.048],[a*.196,-.042,z-.017],[a*.181,-.105,z-.03]],.023,C.rail,M.marble,5)
    }
  }
}
function bottle(){
  lathe(0,.674,0,[[0,.083],[.028,.051],[.071,.032],[.114,.049],[.134,.063],[.162,.041],[.189,.081]],C.stone,M.marble,7)
}
export function rail(a,b,s=1,l=1,dragon=false,twist=false,tail=null){
  const v=sub(b,a),len=hypot(v[0],v[2]);
  if(len<.2)return;
  // Adapt the stone bays between actual stair openings. The two long
  // northern runs at the upper tier take an extra bay each. This yields
  // 1,142 carved spouts in the three terraces. Individual spacings are
  // interpolated, not the result of a site survey.
  const ceremonial=typeof dragon==='number';
  const n=ceremonial?max(1,Math.round(len/1.58)+(a[1]>8&&a[2]<-137.9&&len>38?1:0)):
    max(1,Math.round(len/(2.22*s)));
  const yaw=Math.atan2(-v[2],v[0]);
  const segments=max(1,Math.ceil(abs(v[1])/.63));
  for(let j=0;j<segments;j++){
    place(...lerp(a,b,(j+.5)/segments),yaw,()=>obstacle(0,0,0,len/segments,.37*s));
  }
  const lift=t=>[0,t*s,0];
  const normal=unit([-v[2],0,v[0]]);
  beam(a,b,.362*s,.172*s,C.stone,M.marble,.903,len);
  beam(add(a,lift(.153)),add(b,lift(.153)),.153*s,.476*s,C.rail,M.marble,.94,len);
  if(l>0){
    for(let side of both){
      const e=add(lift(.206),normal,side*.081*s);
      const f=add(lift(.589),normal,side*.081*s);
      const p=side>0?a:b,q=side>0?b:a;
      quad(add(p,e),add(q,e),add(q,f),add(p,f),C.paint,M.rail,n*.5,1,.968,1)
    }
    beam(add(a,lift(.594)),add(b,lift(.594)),.216*s,.101*s,C.bright,M.marble,.958,len);
    beam(add(a,lift(.812)),add(b,lift(.812)),.179*s,.076*s,C.stone,M.marble,.9,len)
  }
  beam(add(a,lift(.871)),add(b,lift(.871)),.248*s,.126*s,C.bright,M.marble,.99,len);
  for(let i=0;i<n;i++){
    const p=lerp(a,b,i/n);
    post(...p,s,l,twist);
    if(l>0)for(const t of [.238,.5,.762]){
      place(...lerp(a,b,(i+t)/n),yaw,()=>instance('bottle',s,65,bottle,47))
    }
    if(dragon)place(...add(p,lift(-.231)),yaw,()=>{
      // A small angular calcite run below each carved head is shaded by it.
      beam([0,-.09,.014*s],[0,-.09,.685*s],.327*s,.217*s,C.stone,M.marble,.93);
      if(ceremonial)outlet(0,-.098*s,.937*s,dragon+.045-.329*s-.019,i!==0);
      instance('drain',s,87,spout,38);
      instance('whiskers',s,24,whiskers,21)
    })
  }
  if(tail??(Math.abs(v[1])>.1))post(...b,s,l,twist);
}
// The long slab north of Baohe Hall has nine coiling dragons. The mesh
// contains the large relief. The tiny carved scales share the same height
// field in the shader. V grows from the low step to the upper landing.
const slabs=heights.map(([x,y,w,h,U,V,raw])=>({x,y,w,h,U,V,field:atob(raw)}));
function danbi(key,width,depth,H){
  const {x,y,w,h,U,V,field}=slabs[key],lift=(key===0?.178:.123)/255;
  const stride=key===4?2:1, W=U/stride+1;
  const sample=(i,j)=>field.charCodeAt((V-clamp(j,0,V))*(U+1)+clamp(i,0,U))*lift;
  carved(()=>{
    for(let j=0;j<=V;j+=stride){
      for(let i=0;i<=U;i+=stride){
        const u=i/U,v=j/V,high=sample(i,j);
        const dx=(sample(i+stride,j)-sample(i-stride,j))*U/(2*stride*width);
        const dy=(sample(i,j+stride)-sample(i,j-stride))*V/(2*stride);
        const k=pack.v([(u-.5)*width,.042+v*H+high,(1-v)*depth],unit([-dx,1,(H+dy)/depth]),
          0xddd4c4,M.relief,(x+2+u*(w-4))/2048,1-(y+2+(1-v)*(h-4))/2560,.962+.34*high);
        if(i&&j)pack.quad(k-W-1,k-W,k,k-1)
      }
    }
    pack.simplify(U/stride,V/stride,Math.round(U/(6*stride)),Math.round(V/(6*stride)),0,true)
  })
}
// Build the rounded nosing as part of the tread. At the two ends of
// each stone the radius and elevation return to the same values. This
// gives adjacent blocks a continuous profile with a scored vertical joint.
function tread(a,b,y,z,h,d,color,random){
  const half=min(d*.5,h*.78),count=(b-a)>2.86?6:4;
  const radius=min(.0123,h*.185,d*.13);
  const polish=random(.005,.019);
  for(let j=0;j<=count;j++){
    const u=j/count,x=mix(a,b,u);
    const wear=polish*sin(PI*u)**2*random(.764,1.053);
    const r=radius+.338*wear;
    const rows=[
      [-.003,0,0,0,1,.714],
      [h-r-wear,0,h-r,0,1,.947],
      [h-.293*r-wear,.293*r,h,.7071,.7071,.997],
      [h-wear,r,h,1,0,.998],
      [h-wear*.342,half,d-half,1,0,.965],
      [h,d,0,1,0,.772]
    ];
    for(let i=0;i<rows.length;i++){
      const [v,s,g,ny,nz,shade]=rows[i];
      const k=pack.v([x,y+v,z-s],[0,ny,nz],color,M.yulu,Math.min(x-a,b-x),g,shade);
      if(i&&j)pack.quad(k-7,k-1,k,k-6)
    }
  }
  pack.simplify(5,count,5,2);
}
export function stairs(x,z,w,depth,bottom,height,angle=0,opt={}){
  const {central=0,rails=true,s=1,l=1}=opt;
  // local +z runs toward the foot of the staircase
  place(x,bottom,z,angle,()=>{
    const N=opt.steps??max(2,Math.round(height/.164)),d=depth/N,h=height/N;
    const random=rng(Math.round(43367*x+13889*z+8824*w+67043*height));
    const H=height;
    // Riser and tread pairs leave the sides for the sloping kerbstones.
    for(let i=0;i<N;i++){
      const p=depth-i*d,t=i*h;
      const u=w-.04;
      for(const a of (central?[-1,1]:[0])){
        const width=a?(u-central)/2:u,mid=a*(central+width)/2;
        let left=mid-width/2;
        const n=max(1,Math.floor(width/random(2.227,4.267)+.377));
        // A replaced length of stone is occasionally visible as a patch
        // in a flight. Do not subdivide a narrow tread on the imperial way.
        const patch=width>4.18&&random()<.179?Math.floor(random(0,n)):-1;
        for(let j=0;j<n;j++){
          const right=mid+width*((j+1+(j===n-1?0:random(-.303,.303)))/n-.5);
          const base=tone(C.stone,random(.934,1.043));
          if(j===patch){
            const L=mix(left,right,random(.158,.52)),R=L+min((right-L)*.71,random(.368,.697));
            tread(left,L,t,p,h,d,base,random);
            tread(L,R,t,p,h,d,tone(0x969187,random(.91,1.163)),random);
            tread(R,right,t,p,h,d,base,random)
          }else tread(left,right,t,p,h,d,base,random);
          left=right;
        }
      }
    }
    pad(0,H/2,depth*.5,w,depth,-H/depth);
    for(const dir of [-1,1]){
      const x=dir*(w/2-.117*s);
      const a=[x,H-.005,0],b=[x,.006,depth];
      beam(a,b,.421*s,.21*s,C.bright,M.stone,1,depth);
      const sz=dir*(w/2+.043*s);
      const p=[sz,0,depth],q=[sz,0,0],v=[sz,H,0];
      const normal=[dir,0,0];
      for(const d of [p,q,v])pack.v(d,normal,C.block,M.stone,d[2],d[1],.96);
      const t=pack.count;
      if(dir>0)pack.tri(t-3,t-2,t-1);else pack.tri(t-1,t-2,t-3);
      if(rails)rail(add(a,[0,.184*s,0]),add(b,[0,.184*s,0]),s,l)
    }
    if(central){
      const f=central/2,key=opt.relief??(central>2&&H>1.91?4:-1);
      const edge=key<0?f:f+.139*s;
      for(const j of [-1,1])beam([j*edge,H+.041,0],[j*edge,.041,depth],.32*s,.13*s,C.rail,M.stone,.94,depth);
      if(key>=0){
        beam([0,H-.084,0],[0,-.084,depth],central,.127,C.block,M.marble,.89,depth);
        danbi(key,central,depth,H)
      }else quad([-f,.061,depth],[f,.061,depth],[f,H+.061,0],[-f,H+.061,0],C.paint,M.carving,1,max(1,Math.round(depth/6)),1);
    }
    if(bottom>1)shadowFoot(0,depth*.5,w,depth,.3);else ao(0,depth*.5,w,depth,.63)
  })
}
function tilePolygon(outline,y,co,mat){
  const points=outline.map(([x,z])=>new Vector2(x,z));
  const indices=ShapeUtils.triangulateShape(points,[]);
  const start=pack.count;
  for(let [x,z] of outline)pack.v([x,y,z],[0,1,0],co,mat,x,-z);
  for(let a of indices)pack.tri(start+a[0],start+a[2],start+a[1]);
  polygonPad(outline,y)
}
function terraceFace(a,b,h,holes,l,drains=true){
  const topA=add(a,[0,h,0]),topB=add(b,[0,h,0]);
  const len=hypot(b[0]-a[0],b[2]-a[2]);
  // The wall is recessed between the lotus mouldings of the Xumizuo.
  const norm=unit([a[2]-b[2],0,b[0]-a[0]]);
  const rows=l>0?[[0,.11,.73],[.05,.11,.87],[.094,.04,.96],[.157,.0,.98],[.211,-.074,.89],[.72,-.074,.83],[.764,-.022,.95],[.81,.06,.98],[.877,.06,.76],[.882,.19,.87],[1,.19,1]]:[[0,.09,.83],[.9,.09,.96],[1,.151,1]];
  const pt=(a,r)=>add(add(a,norm,r[1]),[0,h*r[0],0]);
  for(let i=1;i<rows.length;i++){
    const u=rows[i-1],v=rows[i];
    quad(pt(a,u),pt(b,u),pt(b,v),pt(a,v),i<9?C.block:C.stone,i===5&&h>1.3?M.ashlar:M.stone,len,h*(v[0]-u[0]),u[2],v[2],0,u[0]*h);
  }
  beam(add(topA,[0,-.076,0]),add(topB,[0,-.076,0]),.51,.114,C.bright,M.slab,.97,len);
  if(l>0)detail(205,()=>{
    const n=max(1,Math.round(len/3.186));
    for(let i=0;i<n;i++){
      const u=add(lerp(a,b,i/n),norm,-.061);
      const w=min(.282,h*.115);
      box(...add(u,[0,h*.195,0]),w,h*.553,w,0xcabda7,M.stone,.94,false);
      for(const f of [.205,.684])box(...add(u,[0,h*f,0]),w*1.193,h*.046,w*1.173,C.stone,M.marble,.944)
    }
  });
  function section(t,u){
    if(u<=t+.001)return;
    const p=add(lerp(topA,topB,t),[0,.045,0]),q=add(lerp(topA,topB,u),[0,.045,0]);
    rail(p,q,1.02,l,drains)
  }
  let cursor=0;
  for(const [x,w] of holes){
    const start=clamp(.5+(x-w/2)/len,0,1),stop=clamp(.5+(x+w/2)/len,0,1);
    section(cursor,start);cursor=stop;
  }
  section(cursor,1);
}
export function triTerrace(){
  const holes=[[-10.8,5.81],[0,8.35],[10.8,5.81]];
  const central=[[-7.55,4.05],[0,7.36],[7.55,4.05]];
  for(let i=0;i<3;i++){
    const e=(2-i)*6.13;
    const y=[0,2.77,5.32][i],h=[2.77,2.55,2.81][i],l=i===2?2:1;
    const south=44.8+e,north=-138-e,W=49.75+e,V=34.78+e;
    const right=[[35.64+e,south],[35.64+e,27+e],[W,27+e],[W,-33-e],[V,-33-e],[V,-88+e],[W,-88+e],[W,north]];
    const outline=right.concat(right.slice().reverse().map(([x,z])=>[-x,z]));
    tilePolygon(outline,y+h,0xbfb8ab,M.brick);
    for(let j=0;j<outline.length;j++){
      const [x,z]=outline[j],[X,Z]=outline[(j+1)%outline.length];
      const axes=abs(X-x)>.06;
      const sideSteps=!axes&&j%2===0&&abs(z-Z)>30;
      const cuts=j===15?holes:j===7?central:sideSteps?[[0,5.63]]:[];
      terraceFace([x,y,z],[X,y,Z],h,cuts,l,h);
      if(sideSteps)stairs(x,(z+Z)/2,5.63,5.19,y,h,Math.sign(x)*PI/2,{l});
    }
    for(const [x,w] of holes)stairs(x,south,w,5.11,y,h,0,{central:x===0?4.7:0,relief:i+1,l:2});
    for(const [x,w] of central){
      const large=i===0&&x===0;
      const run=large?Math.sqrt(16.57**2-h**2):5.21;
      stairs(x,north,w,run,y,h,PI,{central:x===0?3.07:0,l:1,steps:large?28:undefined,relief:large?0:i+1})
    }
    if(!i){ao(0,-29,112,179,.91);ao(0,-122,132,54,.96);ao(0,-6,132,78,.97)}
  }
  flat(0,8.155,-47,6.1,181,0xded7c7,M.slab);
  for(let s of [-1,1])flat(3.21*s,8.16,-47,.21,181,0x968975,M.stone);
}
export function terrace(x,z,w,d,h,{y=0,angle=0,back=true,side=true,cuts=[[0,8.2]],run=h*1.91,l=1,ramp=3.72,link=null}={}){
  place(x,y,z,angle,()=>{
    const outline=[[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]];
    flat(0,h,0,w,d,0xc5bcaa,M.slab);
    pad(0,h,0,w,d);ao(0,0,w,d,1);
    for(let i=0;i<4;i++){
      const [a,b]=outline[i],[c,e]=outline[(i+1)%4];
      const joined=link&&link.face===i;
      const gaps=joined?[...(link.cuts||[]),[0,link.width]].sort((a,b)=>a[0]-b[0]):i===0||i===2&&back?cuts:i%2&&side?[[0,4.5]]:[];
      terraceFace([a,0,b],[c,0,e],h,gaps,l,h>=2.2);
      if(joined&&!link.cuts)continue;
      place(0,0,0,i*PI/2,()=>{
        for(const [offset,width] of (joined?link.cuts:gaps))stairs(offset,(i%2?w:d)*.5,width,run,0,h,0,{central:offset===0&&i%2===0?ramp:0,l})
      })
    }
  })
}
