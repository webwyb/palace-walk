import {PI, sin,cos,place,instance,box,rod,quad,front,pack,unit,add,M,C} from './masonry.js';

// Local coordinates in metres at the scale of a lower roof. A bracket set
// rests on the large bottom block. Bevelled timber arms are stacked across
// the eave and interlocked with arms projecting towards the rain line.
const indigo=0x284858,teal=0x397664,verdant=0x428779,navy=0x1e374a,
      green=0x31645a,vermilion=0x8b3223,ochre=0xc79342,edge=0xe0b75e;
function block(x,y,z,w,h,d,c){
  // The foot is narrower than the shoulder. A line of shadow separates the
  // flared base from the square cap. There is no hidden top or bottom face.
  const level=(a,u,v)=>[[x-u,y+a,z+v],[x+u,y+a,z+v],[x+u,y+a,z-v],[x-u,y+a,z-v]];
  const p=level(0,w*.31,d*.315),q=level(h*.51,w*.492,d*.491),r=level(h,w*.5,d*.5);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    quad(p[i],p[j],q[j],q[i],c,M.wood,1,1,.65,.82);
    quad(q[i],q[j],r[j],r[i],c,M.wood,1,1,.87,.96)
  }
  front(x,y+h*.581,z+d*.505,w*.90,h*.111,ochre,M.gold,.91)
}
function arm(y,z,half,h,d,c){
  // Under the flat top of each gong is a stepped boat-shaped soffit.
  const outline=[[-1,.443],[-.89,.364],[-.782,.319],[-.671,.095],[-.52,0],
                 [.52,0],[.671,.095],[.782,.319],[.89,.364],[1,.443]];
  let last;
  for(let i=0;i<outline.length;i++){
    const [u,v]=outline[i],x=u*half;
    const a=[x,y+h*v,z+d*.5],b=[x,y+h,z+d*.5],e=[x,y+h*v,z-d*.5],f=[x,y+h,z-d*.5];
    if(last){
      const [A,B,E,F]=last;
      quad(A,a,b,B,c,M.wood,1,1,.861,.934);
      quad(e,E,F,f,c,M.wood,1,1,.74,.819);
      quad(E,e,a,A,indigo,M.wood,1,1,.69,.84)
    }
    if(i===0||i===outline.length-1)quad(a,e,f,b,c,M.wood);
    last=[a,b,e,f]
  }
  front(0,y+h*.711,z+d*.5+.002,half*1.922,.012,edge,M.gold);
  front(0,y+h*.521,z+d*.5+.002,half*1.867,.018,navy,M.wood);
}
function ang(y,z,w,h,c,gilt,slant){
  // A projecting, slightly downturned beak with an inclined painted end.
  const profile=[[z-.374,0],[z-.113,0],[z+.032,-slant],
                 [z+.071,h*.705-slant],[z-.031,h],[z-.374,h]];
  const at=(i,s)=>[s*w*.5,y+profile[i][1],profile[i][0]];
  for(let i=0;i<5;i++){
    const a=at(i,-1),b=at(i,1),p=at(i+1,1),q=at(i+1,-1);
    quad(a,b,p,q,i===2?gilt?0xe6b255:green:i===1?vermilion:c,i===2?M.bracket:M.wood,1,1,.742,.971);
  }
  for(const s of [-1,1]){
    quad(at(0,s),at(1,s),at(4,s),at(5,s),c,M.wood);
    quad(at(1,s),at(2,s),at(3,s),at(4,s),gilt?ochre:teal,M.wood);
  }
}
function frame(principal,high){
  block(0,0,.135,.404,.22,.441,navy);
  arm(.186,.199,.373,.168,.224,indigo);
  ang(.177,.525,.219,.20,green,true,.053);
  for(const sign of [-1,1])block(sign*.292,.345,.198,.187,.134,.243,verdant);
  block(0,.347,.444,.222,.143,.264,indigo);
  arm(.459,.425,.497,.175,.209,teal);
  ang(.454,.822,.218,.204,indigo,false,.107);
  for(const sign of [-1,1])block(sign*.411,.625,.405,.198,.113,.242,indigo);
  block(0,.641,.739,.23,.123,.241,green);
  arm(.728,.729,principal?.674:.589,.157,.216,indigo);
  ang(.721,1.083,.243,.195,teal,true,.153);
  for(const sign of [-1,1]){
    const x=sign*(principal?.543:.481);
    block(x,.868,.721,.201,.151,.22,verdant);
    box(x,.986,.792,.152,.145,.323,navy,M.wood,.944)
  }
  block(0,.875,.992,.227,.157,.27,green);
  if(high||principal){
    arm(.971,1.006,principal?.73:.633,.156,.168,green);
    ang(.955,high?1.365:1.291,.204,.186,navy,true,.041);
    for(const a of [-1,1])block(a*(principal?.574:.5),1.114,.998,.19,.139,.223,indigo)
  }
  box(0,1.114,.91,.258,.141,.605,indigo,M.wood,.781)
}
export function cluster(x,y,z,s,principal,high){
  place(x,y,z,0,()=>{
    instance('stack'+Number(principal)+Number(high),s,principal?184:123,()=>frame(principal,high),51)
  })
}
// Painted ends of the round rafters, beneath the square flying rafters.
// The star and gilt band occupy the visible end grain only.
function endGrain(){
  const p=(a,t=.989)=>[t*cos(a),t*sin(a),.018];
  const n=10;
  for(let j=0;j<n;j++){
    const a=j*PI*2/n,b=(j+1)*PI*2/n;
    const f=p(a),g=p(b);
    const v=pack.v([0,0,.128],[0,0,1],teal,M.bracket,.5,.5);
    for(const q of [f,g])pack.v(q,unit([q[0],q[1],3.7]),teal,M.bracket,.5+q[0]*.5,.5+q[1]*.5);
    pack.tri(v,v+1,v+2)
  }
  rod([0,0,-1.7],[0,0,.011],.968,0x752d22,M.wood,10,1)
}
export function tailPlate(p,s){
  place(...add(p,[0,-.084*s,.045*s]),0,()=>instance('roundTail',.089*s,47,endGrain,42))
}
