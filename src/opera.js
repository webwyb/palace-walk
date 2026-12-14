// North-facing court theatre. The two side galleries and the audience
// pavilion enclose the yard. All dimensions below are in metres.
import {PI, sin,cos,max,place,detail,batch,box,cyl,front,flat,quad,lathe,beam,rod,ball,C,M,tone,ao,block,pad,plan,overhead,obstacle} from './masonry.js';
import {lintel,wing,lamp,hall,wall} from './halls.js';
import {stairs} from './terraces.js';
import {roof} from './roofs.js';
const deep=0x155454,pillar=0x32756d,vermilion=0xb32822,plank=0x733727,grey=0x867c6f;
const sides=[-1,1],half=PI*.5;

function fence(w,y,z,h,panels,filled){
  const step=w/panels;
  for(const a of [.07,.83])box(0,y+a*h,z,w,.135*h,.12,vermilion,M.wood);
  for(let i=0;i<=panels;i++){
    const x=(i-panels*.5)*step;
    box(x,y,z,.139,h,.135,vermilion,M.wood);
    if(i===panels)continue;
    if(filled){
      box(x+step*.5,y+.17*h,z,step,.572*h,.068,0xb02b24,M.wood);
      box(x+step*.5,y+.38*h,z+.03,.118,.128,.03,0x243b30,M.bronze)
    }else detail(87,()=>{
      for(let j=0;j<4;j++){
        const X=x+step*(j+.5)/4;
        for(let s of sides)box(X+s*step*.097,y+h*.159,z,.034,h*.686,.04,C.post,M.wood);
        for(let a of [.26,.68])box(X,y+a*h,z,.203*step,.039,.037,C.post,M.wood);
        box(X,y+h*.262,z,.031,.437*h,.041,C.post,M.wood)
      }
    });
    if(!filled)ball(x,y+h+.031,z,.077,.088,.077,vermilion,M.wood,7)
  }
}
function tablet(y,z,w,h,id){
  box(0,y,z,w+.058,h+.052,.144,0x513524,M.wood);
  front(0,y,z+.08,w,h,C.paint,M.stagePlaque+id)
}
function decoratedPillars(W,y,z,H,L){
  const spacing=W*.197;
  for(let s of sides){
    for(let i=0;i<2;i++){
      const x=s*(i?W*.5:spacing),r=L===0?.261:.213;
      cyl(x,y,z,r,H-y-.582,pillar,M.column,15,r*.971);
      lathe(x,y,z,[[0,r*1.22],[.046,r*1.22],[.15,r*1.12],[.2,r*1.12]],L?C.umber:0x626664,M.stone);
      for(let v of [.971,1.035,1.243])cyl(x,H-v,z,r*1.053,.059,deep,M.wood);
      for(let a of sides){
        if(i&&s===a)continue;
        detail(118,()=>{
          for(let j=0;j<7;j++){
            const t=j/7;
            const size=(1-t)*(1-t)*.557+.07;
            box(x+a*(.187+t*1.315),H-.938-size,z+.008,.221,size,.163,j%3===0?deep:0x186066,M.wood);
            ball(x+a*(.183+t*1.315),H-.949-size,z+.117,.063,.071,.034,C.gold,M.gold,6)
          }
        })
      }
    }
    if(!L){
      const x=s*spacing;
      front(x,H-1.304,z+.327,1.77,1.077,C.paint,M.stageMask);
      box(x,y+.523,z+.273,.361,H-y-1.838,.102,0x18202d,M.wood);
      front(x,y+.558,z+.329,.334,H-y-1.918,C.paint,M.stageCouplet+(s<0?1:0));
    }
  }
  lintel(W,H,z,3,.471,1,false);
  front(0,H-.93,z+.218,W,.485,C.paint,M.hexFrieze,9);
  for(let u of [.27,.32,1.042])box(0,H-u,z+.229,W+.23,.031,.079,C.gold,M.gold)
}
function stageLevel(n,W,y,H){
  const half=W*.5;
  box(0,H-.421,0,W+.171,.463,W+.065,deep,M.wood);
  quad([-half,H-.449,half],[-half,H-.449,-half],[half,H-.449,-half],[half,H-.449,half],C.paint,M.ceiling,6,6,.68);
  for(let dir of [0,1,-1])place(0,0,0,dir*PI/2,()=>{
    decoratedPillars(W,y,half,H,n);
    if(!dir)tablet(H-1.256,half+.396,n?3.454:3.721,n?1.041:1.168,n);
    fence(W+.666,y,half+.346,n?.551:.614,n?9:10,n);
    if(n===0){
      box(0,y-.139,half+.41,W+.819,.146,.232,plank,M.wood);
      for(let s of sides){
        beam([s*(half-2.788),H-.708,half],[s*half,H-.708,half-2.788],.401,.333,C.jade,M.wood)
      }
    }
  });
  // Rounded front of the upper playing platforms, recessed behind the apron.
  if(n){
    for(let i=0;i<8;i++){
      const t=i/8,u=(i+1)/8;
      const pt=(t,a)=>[(t-.5)*(W-3.298),a,half-1.534-2.525*sin(t*PI)];
      const left=pt(t,y),right=pt(u,y),L=pt(t,H-.314),R=pt(u,H-.314);
      quad(left,right,R,L,C.paint,M.lightDoor,1,1,.69,.59);
      rod(left,L,.098,deep,M.column,7);
      beam(pt(t,H-1.371),pt(u,H-1.371),.249,.097,C.gold,M.gold);
    }
    box(0,y,-.643,W-3.51,H-y-.19,W-7.167,C.plaster,M.wood);
    for(let side of sides)place(0,y,0,side*PI/2,()=>{
      const z=half-1.663;
      box(0,0,z-.171,W-.623,H-y-.25,.29,deep,M.wood);
      front(0,.026,z,W-3.437,H-y-.461,C.paint,M.door,3,1,.72,.53);
      for(let s of sides)lamp(s*2.888,H-y-2.23,z+.419,.547)
    });
  }else{
    // Behind the open lower stage, paired staircase flights flank two exits.
    const z=-5.83;
    box(0,y,-6.124,W-.045,H-y,.522,0x582e22,M.wood,.62);
    front(0,y+.038,z,W-.08,H-y-.421,C.paint,M.door,5,1,.624,.437);
    for(let x of [-4.6,-1.815,1.815,4.6]){
      for(let i=0;i<12;i++){
        box(x,y+i*.218,z+(12-i)*.251,1.213,.236,.315,plank,M.wood,.736);
        if(i%4===0)for(let s of sides)box(x+.603*s,y+i*.218,z+(12-i)*.251,.08,.966,.083,deep,M.wood)
      }
      for(let s of sides)beam([x+.612*s,y+.938,z+3.1],[x+.612*s,y+3.57,z],.086,.072,C.umber,M.wood)
    }
    for(let s of sides)lamp(5.737*s,H-1.962,-2.681,.686)
  }
  if(n<2){
    const W2=n===0?12.85:10.73;
    const floor=H+1.238,edge=W2+.975;
    box(0,H-.134,0,W2+.48,1.361,W2+.48,deep,M.wood);
    box(0,floor-.411,0,edge+.092,.411,edge+.092,0x357064,M.wood);
    for(let q=0;q<4;q++)place(0,0,0,q*PI/2,()=>{
      front(0,floor-.426,edge*.5+.053,edge,.373,C.paint,M.stageFrieze,5);
      box(0,floor-.078,edge*.5,.118+edge,.074,.187,C.gold,M.gold)
    });
    const ww=W+4.723;
    roof(ww,ww,H,.978,{skirt:(ww-edge)/2+.204,level:2,scale:.463,color:C.tile,beasts:3,lift:.812});
  }else roof(W+4.84,W+4.84,H,3.126,{level:2,scale:.49,rolled:true,form:'gable',beasts:3,lift:.956,color:0x398465,edge:C.tile})
}
function stage(){
  ao(0,0,16.3,16.39,1);
  plan(0,0,16.7,16.7,1);
  block(0,0,0,15.75,19.82,15.75);
  overhead(0,0,0,19.21,21.14,19.21);
  box(0,0,0,15.67,1.106,15.67,grey,M.fort);
  box(0,0,0,15.81,.253,15.81,C.block,M.stone);
  box(0,1.037,0,15.849,.21,15.849,C.stone,M.marble);
  box(0,1.248,0,15.271,.158,15.271,plank,M.wood);
  for(let i=-19;i<=19;i++){
    box(i*.38,1.405,0,.371,.038,14.918,tone(0x87523b,1+.065*sin(i*1.359)),M.wood)
  }
  for(const a of sides){
    for(const b of sides)box(a*7.61,.14,b*7.61,.537,.956,.537,C.rail,M.marble);
    for(let j=-1;j<2;j++)box(a*6.793,1.41,j*6.782,.431,4.681,.436,deep,M.wood)
  }
  stageLevel(0,14.511,1.431,6.731);
  stageLevel(1,12.85,7.969,12.171);
  stageLevel(2,10.73,13.409,17.42);
  place(0,0,-12.237,0,()=>gallery(24.17,8.48,5,1))
}
// The two-storey viewing hall and side galleries have open red balconies.
// A ground-level connection through one western bay makes the theatre
// accessible on foot. The opening is part of the virtual itinerary, not
// a surveyed claim about the current museum circulation.
const westWidth=49.366,bay=westWidth/11,crossing=3*bay;
export const theatreLane=-415.3-crossing;
function lowerPassage(x,frontZ){
  const halfBay=bay*.5,entrance=-4.41,exit=frontZ+.54,depth=exit-entrance;
  place(x,0,0,0,()=>{
    const mid=(exit+entrance)/2;
    box(0,.01,mid,bay,.558,depth,C.block,M.stone);
    pad(0,.568,mid,bay,depth);
    flat(0,.574,mid,bay,depth,0xae9e87,M.slab);
    for(const s of sides){
      const offset=s*(halfBay-.228);
      box(offset,.56,-1.47,.456,3.407,5.846,C.plaster,M.plaster,.81);
      block(offset,.56,-1.47,.456,3.451,5.846);
      box(offset,.567,-1.47,.49,.344,5.864,grey,M.stone,.77);
      for(const z of [-3.16,-1.04,1.076]){
        box(s*(halfBay-.498),.562,z,.184,3.346,.197,C.cinnabar,M.wood,.83);
        box(s*(halfBay-.498),.557,z,.232,.26,.267,C.stone,M.marble)
      }
      // Draw the doors folded against both reveals of the passage.
      place(s*(halfBay-.623),.608,entrance+.913,-s*half,()=>{
        box(0,0,0,1.628,2.52,.144,0x732119,M.wood);
        front(0,.027,.077,1.571,2.435,C.paint,M.gate,.49,1,.715,.628);
        for(let j=0;j<3;j++)box(0,.163+j*.986,.107,1.63,.068,.071,0x89321c,M.wood,.847);
      });
      block(s*(halfBay-.62),.56,entrance+.907,.136,2.642,1.668)
    }
    const lintel=3.127;
    box(0,lintel,-1.644,bay,1.318,5.587,C.umber,M.wood);
    for(let i=0;i<5;i++){
      const z=entrance+.733+i*1.161;
      box(0,3.257,z,bay,.245,.238,deep,M.wood,.816);
      front(0,3.231,z+.122,bay,.284,C.paint,M.painted,1,1,.811,.677)
    }
    for(const s of sides){
      place(0,0,s===1?frontZ-2.026:entrance,s===1?0:PI,()=>{
        for(const a of sides){
          const X=a*(halfBay-.538);
          box(X,.536,0,.233,2.702,.275,C.cinnabar,M.wood);
          box(X,.557,0,.278,.303,.302,C.bright,M.marble);
        }
        box(0,3.117,0,bay,.633,.336,C.jade,M.wood);
        front(0,3.143,.171,bay-.053,.532,C.paint,M.greenBeam);
        box(0,3.069,0,bay,.102,.434,C.post,M.wood);
        for(let a of [-3,-1,1,3])cyl(a*.268,2.976,.139,.058,.103,C.gold,M.gold,8);
      })
    }
    // A small tiled canopy and a pair of lanterns over the west approach.
    place(0,3.781,entrance-.3,PI,()=>{
      box(0,-.091,0,4.963,.212,1.218,deep,M.wood);
      roof(5.314,1.648,.098,.826,{level:1,form:'plain',scale:.246});
      for(let a of sides)lamp(a*1.813,-.623,.316,.514)
    });
    for(const a of sides){
      const z=a===1?exit:entrance;
      stairs(0,z,bay-.291,1.232,0,.568,a===1?0:PI,{rails:false,s:.73,steps:4})
    }
  })
}
function gallery(w,d,n,kind=0,passage=false){
  const h=kind===1?10:kind===2?7.694:9.51;
  const frontZ=d*.5;
  const s=h*.052;
  ao(0,0,w,d,.886);
  plan(0,0,w,d,kind?0:1);
  const panels=passage?[[-w/2,crossing-bay/2],[crossing+bay/2,w/2]]:[[-w/2,w/2]];
  for(const [a,b] of panels)block((a+b)*.5,0,-1.011,b-a,h+1.09,d-2.051);
  if(passage)lowerPassage(crossing,frontZ);
  overhead(0,0,0,w+3.6,h+3.79,d+3.764);
  box(0,0,0,w+.982,.568,d+1.08,C.block,M.stone);
  pad(0,.568,0,w+.982,d+1.08);
  for(const [a,b] of panels)box((a+b)*.5,.567,-1.01,b-a,h-.476,d-2.1,kind===2?C.plaster:grey,kind===2?M.plaster:M.fort);
  if(passage)box(crossing,h*.5,-1.01,bay,h*.5+.091,d-2.1,C.plaster,M.plaster);
  box(0,h/2+.061,.22,w+.213,.413,d+.759,C.umber,M.wood);
  for(let j=0;j<=n;j++){
    const x=w*(j/n-.5);
    cyl(x,.569,frontZ,.424*s,h-1.48,C.post,M.column,12);
    lathe(x,.56,frontZ,[[0,.331],[.091,.337],[.154,.278]],C.bright,M.marble);
    obstacle(x,.57,frontZ,.468,.468)
  }
  for(let k=0;k<2;k++){
    const y=k?h*.5+.476:.593,z=frontZ-2.026;
    if(!k&&passage){
      for(const [a,b] of panels)front((a+b)*.5,y,z,b-a-.041,h*.5-.668,C.paint,M.lightDoor,Math.round((b-a)/bay))
    }else front(0,y,z,w-.271,h*.5-.668,C.paint,k?M.door:M.lightDoor,n);
    if(!k&&passage){
      for(const [a,b] of panels)box((a+b)*.5,y,frontZ,b-a,.128,.277,C.umber,M.wood)
    }else box(0,y,frontZ,w+.327,.128,.277,C.umber,M.wood);
    if(k)fence(w,y,frontZ+.092,.822,n*2,false);
    else front(0,h*.5+.041,frontZ+.621,w,.382,C.paint,M.stageFrieze,n)
  }
  lintel(w,h,frontZ,n,s,1,false);
  box(0,h-.375,0,w+.17,.439,d+.199,C.under,M.wood);
  if(!kind){
    tablet(h-1.33,frontZ+.501,3.67,1.232,3);
    stairs(0,frontZ+.527,7.578,1.335,0,.57,0,{l:0,rails:false})
  }
  roof(w+3.66,d+3.897,h,kind===2?2.54:3.794,{form:kind===2?'plain':'gable',scale:s,rolled:kind!==2,level:kind?0:1,edge:kind===2?undefined:0x306951});
}
export function theatre(){
  batch(()=>place(325,0,-398,PI,stage));
  batch(()=>{
    place(325,0,-439.17,0,()=>gallery(25.02,9.761,5));
    for(let a of sides){
      place(325+a*16.572,0,-415.3,-a*half,()=>gallery(westWidth,6.314,11,2,a<0));
      if(a>0)wall(325+a*20.982,-412.6,76.871,half,4.5);
      wall(325+a*13.171,-449.76,15.813,0,4.5);
      wall(325+a*13.171,-375.092,15.813,0,4.5)
    }
  })
}
