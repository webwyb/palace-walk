import {registerProfiles} from './focus.js';
import {crest} from '../assets/crown.js';
import {PI,TAU,sin,cos,min,max,cross,sub,unit,pack,place,instance,box,cyl,lathe,C,M} from './masonry.js';

// The stone baluster of the central bridge has a relief cap. Those on the
// four smaller bridges and along the curving banks have 24 spiral cuts.
const field=atob(crest);
function sample(u,v){
  const k=Math.round(u*72+72)%72,h=Math.round(24*(1-v));
  return field.charCodeAt(72*h+k)/255
}
function mouldings(fine){
  const n=fine?24:12;
  lathe(0,1.065,0,[[0,.163],[.043,.193],[.059,.194],[.064,.177,.86],
    [.09,.177],[.095,.193],[.11,.192],[.139,.143,.95],[.158,.136,.883]],C.rail,M.marble,n,false);
  if(fine){
    cyl(0,1.152,0,.181,.009,C.bright,M.marble,n);
    cyl(0,1.214,0,.148,.014,C.bright,M.marble,n,.151)
  }
  box(0,.166,0,.354,.068,.354,C.rail,M.marble,.94,false)
}
function mantle(fine,flame){
  mouldings(fine);
  const W=flame?(fine?144:24):(fine?72:18);
  const H=fine?(flame?18:24):6;
  const first=pack.count;
  function point(i,j){
    const u=i/W,t=j/H;
    const h=flame?.395:.353;
    let a=TAU*u,r;
    if(flame){
      const f=1-Math.pow(t,1.844);
      const rib=Math.max(0,.5+.5*cos(TAU*24*u));
      a+=.697*t+.401*t*t;
      r=.004+(.123+.139*sin(t*PI*.794))*f;
      if(fine){
        const cut=.0131+.0017*cos(TAU*(u*7+t))+.0015*sin(TAU*(3*u-t));
        r-=cut*Math.pow(rib,2.6)*sin(PI*t)**.635;
        r+=.00119*sin(4*a+t*3)+.00067*cos(13*a-t*1.49)
      }
    }else{
      const k=Math.sqrt(1-t*t);
      const fade=Math.min(1,t*6,(1-t)*5);
      r=.0038+(.126+.054*sin(t*PI*.945))*k;
      r+=fade*(fine?.036*sample(u,t):.012)
    }
    return [sin(a)*r,1.208+h*t,cos(a)*r]
  }
  for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){
    const u=i/W,t=j/H,p=point(i,j);
    const dx=sub(point(i+1,j),point(i-1,j));
    const dy=sub(point(i,min(H,j+1)),point(i,max(0,j-1)));
    const n=j===H?[0,1,0]:unit(cross(dx,dy));
    const ao=flame&&fine?1-.26*Math.pow(.5+.5*cos(TAU*24*u),1.327)*sin(t*PI):.976;
    const k=pack.v(p,n,C.rail,flame?M.marble:M.crown,(u*1529+3.3)/2048,(t*506+3)/2560,ao);
    if(i&&j)pack.quad(k-W-2,k-W-1,k,k-1)
  }
  const cap=pack.count-1-W;
  for(let j=1;j<W-1;j++)pack.tri(cap,cap+j,cap+j+1);
  if(!flame){
    for(let i=0;i<4;i++)place(0,0,0,i*PI*.5,()=>{
      const u=(1538+256*(i%2))/2048,
        x=.149,y=.236,Y=1.006,z=.1645;
      for(const [a,b] of [[-x,y],[x,y],[x,Y],[-x,Y]])
        pack.v([a,b,z],[0,0,1],C.rail,M.postScroll,u+(a>0?250/2048:0),b===Y?.197:.003,.989);
      const k=pack.count-4;
      pack.quad(k,k+1,k+2,k+3)
    })
  }
  return [{first,W,H}]
}
function lowDragon(){return mantle(false,false)}
function lowFlame(){return mantle(false,true)}
const dragon={draw:()=>mantle(true,false),distance:13.6,relief:true,register:registerProfiles};
const spiral={draw:()=>mantle(true,true),distance:18.3,register:registerProfiles};
export function post(x,y,z,s,l,twist=false){
  const k=.323*s;
  box(x,y,z,k,1.093*s,k,C.rail,M.marble,.935,false);
  if(l>0){
    box(x,y+1.008*s,z,k*1.14,.11*s,k*1.14,C.bright,M.marble,.979,false);
    box(x,y,z,k*1.228,.17*s,k*1.228,C.stone,M.marble,.865,false);
    place(x,y,z,twist?0:PI*.5,()=>{
      if(twist)instance('flame',s,168,lowFlame,24,spiral);
      else instance('lotus',s,168,lowDragon,23,dragon)
    })
  }
}
