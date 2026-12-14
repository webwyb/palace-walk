// Gates, open forecourt and ancestral halls to the east of the outer court.
// The bay counts and kinds of roofs follow the descriptions of the Palace
// Museum. The dimensions of the gates and individual reliefs are estimates.
import {PI,TAU,sin,cos,place,batch,detail,instance,quad,triangle,box,lathe,cyl,
  beam,sweep,rod,ball,flat,front,C,M,tone,ao,block,pad,plan,overhead} from './masonry.js';
import {roof} from './roofs.js';
import {hall,wing,wall,dougong,plaque,openLeaf} from './halls.js';
import {terrace,stairs} from './terraces.js';
import {sundial,measure} from './timekeepers.js';
import {dials} from './solar.js';
const sides=[-1,1],half=PI*.5,green=0x23725b,teal=0x357d75,blue=0x194f70,ochre=0xe6a13a;
const clay=M.ceramic,stone=M.marble;
// Ridged carriage ramps (礓磋慢道). A continuous collision surface runs
// under the thin triangular lips of the masonry courses.
function apron(x,z,w,l,h,angle){
  place(x,0,z,angle,()=>{
    const r=w*.5, n=Math.ceil(l/.138);
    const y=z=>h*(1-z/l)+.009;
    pad(0,h*.5,l*.5,w,l,-h/l);
    quad([-r,y(l),l],[r,y(l),l],[r,y(0),0],[-r,y(0),0],C.block,M.stone,w,l);
    for(const a of sides){
      const X=a*(r+.09);
      beam([X,h-.027,0],[X,-.015,l],.242,.176,C.stone,stone,1,l);
      const p=[a*r,y(l),l],q=[a*r,0,0],v=[a*r,y(0),0];
      if(a>0)triangle(p,q,v,C.block,M.stone);
      else triangle(q,p,v,C.block,M.stone)
    }
    detail(74,()=>{
      for(let j=0;j<n;j++){
        const f=j*l/n,b=(j+1)*l/n;
        for(let i=0;i<3;i++){
          const left=-r+(w/3)*i+.007,right=left+w/3-.013;
          const clr=tone(C.block,[.965,1.023,.982,.938,1.018][(j+2*i)%5]);
          quad([left,y(b)+.021,b],[right,y(b)+.021,b],[right,y(f)+.003,f],[left,y(f)+.003,f],clr,stone,w/3,b-f);
          quad([left,y(b),b],[right,y(b),b],[right,y(b)+.021,b],[left,y(b)+.021,b],clr,stone,w/3,.023,.83)
        }
      }
    })
  })
}
// Jingyun and Longzong have three passages through a five-bay timber gate.
export function innerPortals(s){
  const u=s*113.5,w=24.86,d=10.14,h=.384,k=.645,z=-178;
  place(u,0,z,s*half,()=>{
    hall(0,0,w,d,12.586,{name:s===1?'景运门':'隆宗门',n:5,m:3,l:2,drop:1.817,
      h:6.373,base:h,style:'gable',gate:true,through:true,s:k,beasts:5});
    for(const a of sides){
      for(const i of [0,-1,1])apron(w/5*i,a*(d+3.38*k)*.5,4.35,3.876,h,a>0?0:PI);
      // The deep rear leaves hinge at the inner line of columns.
      for(const j of [0,-1,1])openLeaf(w/5*j+a*(w*.1-.325),h,-3.18,a,2.214,4.43)
    }
  })
}
// Ceramic floral box, recessed between two projecting pilaster mouldings.
// The curving stems and the petals use separate glazed surfaces.
function lotusBox(){
  box(0,-.696,0,.77,1.392,.103,green,clay);
  box(0,-.64,.046,.68,1.28,.071,ochre,clay);
  box(0,-.61,.086,.615,1.22,.043,0x17574e,clay);
  for(const a of sides){
    box(.352*a,-.683,.079,.023,1.369,.044,0xe29d3c,clay);
    const at=i=>[a*(.089+.132*cos(i*TAU)),a*(.069+.464*i),.118];
    sweep(Array.from({length:13},(_,i)=>at(i/12)),.016,ochre,clay,5,1);
    for(let i=1;i<6;i++){
      const [x,y,z]=at((i+.3)/6);
      const b=[x,y,z],t=[x+(x*a<.08?1:-1)*.09*a,y+.067*a,z+.018];
      rod(b,t,.036,teal,clay,6,.006);
      ball(...b,.027,.026,.021,ochre,clay,5)
    }
  }
  for(const [x,y,r] of [[0,0,.227],[-.103,.408,.103],[.103,-.408,.103]]){
    for(let i=0;i<9;i++){
      const t=TAU*i/9;
      const p=f=>[x+sin(t)*r*f,y+cos(t)*r*f,.144+f*.022];
      rod(p(.097),p(.678),r*.062,ochre,clay,7,r*.221);
      rod(p(.678),p(1),r*.221,0xffcb65,clay,7,.009)
    }
    ball(x,y,.179,r*.352,r*.352,r*.166,teal,clay,9);
    ball(x,y,.194,r*.185,r*.185,r*.173,ochre,clay,7)
  }
}
function ceramicPortal(j,name){
  const middle=!j,s=middle?1:.862,r=1.644*s,H=5.948*s,top=H+1.092*s,b=.374,side=1.287;
  const w=r*2+2*side, depth=1.656,deck=3.463;
  box(0,.01,0,w+.407,b-.01,deck,C.stone,stone);
  pad(0,b,0,w+.407,deck);
  plan(0,0,w+1.04,3.535,1);ao(0,0,w,3.448,1);
  overhead(0,0,0,w+1.164,top+1.38*s,3.72);
  for(const a of sides){
    const x=(r+side/2)*a;
    apron(0,a*deck*.5,r*2+.21,3.129*s,b,a>0?0:PI);
    block(x,b,0,side+.178,H,depth+.435);
    box(x,b,0,side,top-b,depth,C.plaster,M.plaster);
    for(const [y,h,lip] of [[0,.151,.36],[.15,.128,.26],[.269,.107,.194],[.364,.247,.111],[.594,.115,.213],[.701,.08,.29],[.777,.089,.37]])
      box(x,b+y,0,side+lip,h,depth+lip,C.stone,stone);
    openLeaf(a*(r-.124),b,.741,a,r-.141,H-b-.737*s);
    for(const f of sides)place(0,0,0,f>0?0:PI,()=>{
      const Y=b+.901;
      const Z=depth/2+.033;
      const X=x;
      box(X,H-.21*s,Z,side+.088,.28*s,.122,green,clay);
      for(const dir of sides){
        const u=X+dir*(side*.5-.088);
        box(u,Y,Z,.089,H-Y,.114,ochre,clay);
        cyl(u,Y,Z+.072,.049,H-Y,teal,clay,7);
        lathe(u,Y-.073,Z+.072,[[0,.054],[.023,.114],[.213,.093],[.25,.06],[.279,.096],[.304,.05]],ochre,clay,7)
      }
      place(X,(H+Y)*.5-.183,Z,0,()=>instance('lotus-cassette',s,103,lotusBox,42));
      for(const sign of sides){
        const y=(H+Y)*.5-.183+sign*.777*s;
        box(X,y-.029,Z,.971,.058,.103,ochre,clay);
        detail(109,()=>front(X,y-.022,Z+.057,.97,.045,C.paint,M.greenBeam))
      }
      for(let i=0;i<5;i++)box(X-a*(.431+.091*i),H-.67*s+i*.122*s,Z,.301,.538*s-i*.084*s,.172,i%2?teal:ochre,clay)
    })
  }
  box(0,H-.638*s,0,2*r,top-H+.681*s,depth-.042,0x841d13,M.wood);
  box(0,H-.151*s,0,w+.001,1.26*s,depth+.06,blue,clay);
  for(const f of sides)place(0,0,0,f>0?0:PI,()=>{
    box(0,H-.627*s,.807,r*2,.282*s,.191,C.post,M.wood);
    front(0,H-.311*s,.879,w,.581*s,C.paint,M.painted,3);
    box(0,H+.256*s,.913,w+.122,.079*s,.203,ochre,clay);
    front(0,H+.33*s,.874,w,.344*s,C.paint,M.greenBeam,2);
    for(let i=-5;i<=5;i++)dougong(i*(w-.326)*.1,H+.659*s,.876,.411*s,i%2===0);
    for(const i of [-3,-1,1,3])box(i*r*.232,H-.538*s,.939,.113*s,.101*s,.175,C.brass,M.gold)
  });
  if(middle)plaque(name,1.331,H-.799,.551,2);
  roof(w+1.103,3.466,top,1.3*s,{level:1,beasts:3,scale:.271*s})
}
// Outer east precinct. The western gateway has three distinct roofs,
// not the seven-roofed glazed screen at the north of the same square.
export function longevityPortal(x,s){
  const z=-94.91;
  for(const [a,b] of [[-185.71,z-10.118],[z+10.118,-80.51]])
    wall(x,(a+b)*.5,b-a,half,4.862);
  place(x,0,z,s*half,()=>{
    for(const a of sides)wall(a*3.667,0,1.509,0,4.271);
    for(const j of [-1,0,1])place(j*7.304,0,0,0,()=>ceramicPortal(j,s===-1?'锡庆门':'敛禧门'))
  })
}
function path(x,z,w,d){
  flat(x,.023,z,w,d,0xb7aa96,M.slab);
  for(const s of sides)flat(x+s*w/2,.026,z,.313,d,C.block,M.marble)
}
function ancestorHall(){
  const X=204.27,Y=1.766;
  batch(()=>place(X,0,0,0,()=>{
    const d=dials[2];
    terrace(0,-239.706,58.659,61.612,Y,{l:1,back:false,link:{face:0,width:40}});
    terrace(0,-202.9,40,12,Y,{l:1,side:false,cuts:[[-10.249,5.071],[0,6.422],[10.249,5.071]],link:{face:2,width:40}});
    hall(0,-223.31,52.851,23.179,19.758,{y:Y,base:.468,n:9,m:4,s:.858,drop:1.886,l:2,double:true,
      style:'hip',name:'奉先殿',beasts:7,lit:true});
    for(const i of [0,1,-1])stairs(i*10.249,-210.271,5.153,1.235,Y,.47,0,{l:1,rails:false});
    sundial(d.x-X,Y,d.z);
    measure(X-d.x,Y,d.z);
    // The covered transverse passage and the smaller, single-roofed hall
    // behind it share the same white stone base as the front hall.
    hall(0,-260.103,52.831,14.291,13.546,{y:Y,base:.471,n:9,m:2,s:.676,drop:1.675,l:1,style:'hip',screen:'奉先寝殿',beasts:5});
    place(0,Y,-244.11,0,()=>{
      box(0,.001,0,28.234,8.52,21.586,C.plaster,M.plaster);
      box(0,.003,0,28.651,.479,21.734,C.stone,stone);
      block(0,0,0,28.445,11.156,21.436);
      overhead(0,0,0,32.61,12.338,22.64);plan(0,0,29,21);
      for(const a of sides)place(a*14.117,0,0,a*half,()=>{
        front(0,.632,.039,18.86,5.699,C.paint,M.door,5,1);
        front(0,6.34,.039,18.92,1.248,C.paint,M.greenBeam,5,1);
        for(let i=0;i<6;i++)cyl((i-2.5)*3.619,.477,.078,.298,7.218,C.post,M.column,9);
        // Keep the crossing ridge below the roofs at both intersections.
        for(let k=0;k<8;k++){
          const point=(x,n)=>[x,7.589+3.546*(n/8)**1.39,2.184-n*2.044];
          quad(point(-10.97,k),point(10.97,k),point(10.97,k+1),point(-10.97,k+1),C.aged,M.tile,84,1)
        }
      });
      beam([0,11.146,-10.97],[0,11.146,10.97],.49,.451,C.ridge,clay)
    });
  }));
  batch(()=>place(X,0,0,0,()=>{
    const edge=34.537,entry=-149.04;
    wall(0,-287.77,2*edge,0,5.779);
    for(const a of sides){
      const x=a*edge;
      for(const [u,v] of [[-287.77,entry-4.9],[entry+4.9,-114.48]])wall(x,(u+v)/2,v-u,half,5.811);
      hall(x,entry,10.114,4.52,7.83,{n:5,m:2,l:1,style:'gable',gate:true,base:.3,through:true,angle:a*half,over:1.352});
      wall(a*22.83,-169.324,23.652,0,5.216);
      wall(a*29.183,-136.514,10.76,0,4.543)
    }
    hall(0,-169.324,23.49,9.992,11.875,{n:5,m:3,style:'gable',name:'奉先门',gate:true,through:true,
      base:.382,s:.593,l:2,beasts:5,lit:true});
    for(const a of sides)apron(0,-169.324+a*5.998,12.765,3.713,.382,a>0?0:PI);
    path(0,-173.44,6.31,45.83);
    // Thirteen storage bays outside the south precinct.
    wing(0,-135.722,47.561,9.581,0,{n:13,kind:1});
    wall(0,-114.48,69.095,0,4.969);
    wing(-7.396,-119.912,42.582,8.31,PI,{color:C.aged});
  }))
}
function pavilion(){
  batch(()=>{
    // Jianting is a detached, five-by-three hall with column galleries
    // on all sides and flush-fitted brick gable walls.
    const z=-28.16,x=162.62;
    hall(x,z,27.609,14.694,13.274,{n:5,m:3,drop:2.182,l:1,s:.655,over:2.533,
      h:7.549,base:.763,style:'gable',name:'箭亭',beasts:5,lit:true});
    for(const a of sides){
      for(const i of [-1,0,1])stairs(x+5.52*i,z+8.453*a,4.238,1.929,0,.775,a>0?0:PI,{s:.773,rails:false});
      stairs(x+a*14.882,z,3.796,1.938,0,.775,a*half,{s:.774,rails:false})
    }
    path(x,17.651,4.527,71.62);
    // Short hall south of Xiqing and the lane along the wall of Ningshou.
    wing(228.62,-69.472,22.176,8.49,PI,{n:6,kind:1});
    wall(231.12,-61.03,29.61,0,4.381);
    wall(216.32,-23.28,75.61,half,4.388);
    wing(223.14,-21.869,68.811,9.74,half,{open:true});
    wing(229.691,17.663,16.913,7.564,0,{color:C.aged});
    path(242.411,-206.21,3.427,214.348);
    flat(219.047,.015,-94.909,46.486,4.389,C.block,M.slab);
    flat(138.42,.022,-177.992,48.883,5.09,C.block,M.slab)
  })
}
export function easternCourts(){
  ancestorHall();pavilion()
}
