// Ceilings and the lower faces of painted beams, seen at walking height.
// The end bays meet the short sides on the same perimeter so the trim
// never projects through a window. The ornament is a free reconstruction.
import {pack,PI,abs,min,max,place,detail,quad,box,front,flat,rod,beam,lathe,instance,C,M} from './masonry.js';
const sides=[-1,1],half=PI*.5;
const spruce=0x185448,indigo=0x163951,ochre=0xc68737;

function tie(x,y,z,length,w,h,ang,s,pattern){
  place(x,y,z,ang,()=>{
    box(0,0,0,length,h,w,indigo,M.wood,.931);
    flat(0,-.004,0,length,w*.921,C.paint,M.tie,max(1,Math.round(length/(1.58*s))),1,.817);
    for(const a of sides)place(0,0,0,a>0?0:PI,()=>{
      front(0,.009*s,w*.505,length,h*.888,C.paint,pattern,length>9*s?2:1,1,.941,.816);
      box(0,.068*h,w*.516,length,.026*s,.029*s,ochre,M.gold,.804)
    })
  })
}
function stud(){
  box(0,-.027,0,.108,.038,.108,0x985520,M.gold);
  lathe(0,-.093,0,[[0,.013],[.017,.043],[.028,.051],[.04,.037],[.061,.047],[.075,.034]],C.brass,M.gold,7)
}
function panels(x,y,z,w,d,n,s,rich){
  const u=n*(rich?3:2),v=max(1,Math.round(d*u/w));
  // Wood borders and metal pin heads stand proud of the recessed panel.
  flat(x,y,z,w,d,C.paint,M.ceiling,u,v,rich?1:.79);
  for(let j=0;j<=v;j++){
    const Z=z+(j/v-.5)*d;
    box(x,y-.093*s,Z,w,.105*s,.104*s,spruce,M.wood);
    if(rich)box(x,y-.102*s,Z,w,.014*s,.022*s,ochre,M.gold)
  }
  for(let i=0;i<=u;i++){
    const X=x+(i/u-.5)*w;
    box(X,y-.089*s,z,.087*s,.094*s,d,indigo,M.wood);
    if(rich){
      box(X,y-.096*s,z,.025*s,.014*s,d,ochre,M.gold);
      if(i%3)for(let j=0;j<=v;j++)
        place(X,y-.102*s,z+(j/v-.5)*d,0,()=>instance('ceiling-pin',s,37,stud,53))
    }
  }
}
// These rectilinear members have axis-aligned normals. Stretch one
// timber in three axes, preserving the world-space wood grain and the
// individual shadow of every piece, even in a run of hundreds of rafters.
function timber(x,y,z,w,h,d,c,amb){
  const range=pack.radius;
  place(x,y,z,0,()=>{
    const m=instance('rafter-'+c+'-'+range,1,range,()=>box(0,0,0,1,1,1,c,M.wood,amb),78);
    m.scale({x:w,y:h,z:d})
  })
}
function rafters(w,d,s,y,n){
  const num=max(n*3,Math.round(w/(s*.344)));
  const u=w/num;
  for(let i=0;i<num;i++){
    const X=(i+.5)*u-w*.5;
    timber(X,y-.138*s,0,u*.431,.15*s,d+.007,i%2?0x742f20:0x893726,.881)
  }
  for(const a of sides)box(0,y-.182*s,a*(d*.5-.062),w,.193*s,.141*s,spruce,M.wood);
}
export function porch({name,level,width,depth,n,m,h,drop,s,through}){
  if(!level||drop<.82)return;
  const royal=name==='太和殿',rich=level>1&&!!name;
  const y=h-(royal?2.16:2.035)*s;
  for(let i=0;i<4;i++)place(0,0,0,i*half,()=>{
    const end=i%2,w=(end?depth-2*drop:width),d=end?width:depth,bays=end?m:n;
    const run=drop-.373*s,z=d*.5-drop+run*.5;
    detail(rich?94:51,()=>place(0,0,z,0,()=>{
      if(rich)panels(0,y,0,w,run,bays,s,true);
      else rafters(w,run,s,y,bays);
      for(let j=0;j<=bays;j++){
        const X=(j/bays-.5)*w;
        if(!end&&abs(X)>width*.5-.226*s&&!through)continue;
        if(rich)tie(X,y-.319*s,0,run,.374*s,.334*s,half,s,j%2?M.painted:M.greenBeam);
        else box(X,y-.241*s,0,.256*s,.244*s,run,indigo,M.wood,.824)
      }
    }))
  });
  if(!through)return;
  const wide=n===3?1:3,w=wide*width/n,d=depth-2*drop;
  detail(rich?96:62,()=>{
    if(rich)panels(0,y,0,w,d,wide,s,true);
    else rafters(w,d,s,y,wide);
    for(let i=0;i<=wide;i++){
      const x=w*(i/wide-.5);
      tie(x,y-.339*s,0,d,.392*s,.351*s,half,s,i%2?M.greenBeam:M.painted)
    }
    for(const j of sides)tie(0,y-.389*s,j*(d*.5-.021),w,.413*s,.403*s,0,s,M.painted)
  })
}
// Jingyun and Longzong have an exposed roof frame. The main crossbeams
// support successively shorter beams, purlins and two sloping runs of
// small rafters. The crossing is fully open up to the ridge.
export function exposed({width:w,depth:d,n,h,H,s}){
  const r=d*.5,halfW=w*.49;
  const y=h-1.155*s;
  const top=(H-h)*.705;
  const at=t=>y+top*t*(.43+.57*t);
  for(let a of sides){
    for(let j=0;j<4;j++){
      const t=j/4,u=t+.25,v=at(t),p=at(u);
      const z=a*(1-t)*r,Z=a*(1-u)*r;
      quad([-halfW,v,z],[halfW,v,z],[halfW,p,Z],[-halfW,p,Z],0x773623,M.wood,w,1.9,.796,.727);
      if(a>0||j!==0)rod([-halfW,v-.261*s,z],[halfW,v-.261*s,z],.202*s,spruce,M.wood,9);
      detail(73,()=>{
        const num=n*14;
        for(let i=0;i<num;i++){
          const x=((i+.5)/num-.5)*w*.978;
          beam([x,v-.048*s,z],[x,p-.049*s,Z],.125*s,.151*s,i%3===0?0x9e4727:0x973d1b,M.wood,.91)
        }
      });
      // Opaque end infill behind the last complete frame.
      const z2=(r-.25*r*(j+.5))*a;
      for(let b of sides)box(halfW*b,h-1.167*s,z2,.33*s,p-y+.113*s,r*.25+.045,C.plaster,M.plaster)
    }
    for(let i=1;i<=2;i++){
      const t=i*.25;
      tie(0,at(t)-.912*s,a*(1-t)*r,w*.974,.369*s,.439*s,0,s,M.greenBeam)
    }
  }
  rod([-halfW,at(1)-.186,0],[halfW,at(1)-.186,0],.172,ochre,M.wood,9);
  for(let j=0;j<=n;j++){
    const x=(j/n-.5)*(w-.41*s);
    for(let k=0;k<4;k++){
      const q=at(k/4)-1.082*s,b=d*(1-k/4);
      tie(x,q,0,b,.528*s,.642*s,half,s,k%2?M.greenBeam:M.painted);
      const len=at((k+1)/4)-at(k/4);
      for(let a of (k===3?[0]:sides)){
        const z=a*(b/2-d*.125);
        box(x,q+.591*s,z,.346*s,len-.412*s,.407*s,C.post,M.wood);
        box(x,q+len-.141*s,z,.5*s,.197*s,.617*s,spruce,M.wood)
      }
    }
  }
}
// Lighter work in the ordinary galleries, where the underside of the
// roof is visible from a path between the outer row of posts and the wall.
export function corridor(w,d,h,n,s){
  const run=d*.511;
  detail(51,()=>place(0,h-.473*s,d*.211,0,()=>{
    const pieces=6*n;
    for(let j=0;j<pieces;j++){
      const x=((j+.5)/pieces-.5)*w;
      timber(x,-.098*s,0,.134*s,.126*s,run,0x883323,.936)
    }
    for(let i=0;i<=n;i++){
      const x=(i/n-.5)*(w-.27*s);
      box(x,-.394*s,0,.311*s,.456*s,run,indigo,M.wood);
      place(x,-.398*s,0,half,()=>flat(0,0,0,run,.27*s,C.paint,M.tie,3,1,.891))
    }
    for(let a of sides)box(0,-.255*s,a*(run*.5-.074*s),w,.274*s,.18*s,spruce,M.wood)
  }))
}
