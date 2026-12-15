// Plan redrawn in local units from the Palace Museum visitor map.
// All decoration and meshes are generated here. East and west compounds use
// representative bay modules, not a reconstruction of every surviving house.
import {PI,TAU,sin,cos,min,max,hypot,abs,clamp,mix,rng,pack,quad,batch,instance,begin,flushInstances,detail,place,box,cyl,front,flat,rod,beam,lathe,ball,C,M,tone,block,pad,ao,plan,overhead,obstacle} from './masonry.js';
import {imperialWay} from './causeway.js';
import {crystalCourt} from './lingzhao.js';
import {easternCourts,innerPortals} from './east.js';
import {westernCourts} from './west.js';
import {sideCourts} from './precincts.js';
import {guardian} from './guardians.js';
import {garden,courtyard,gardenPool} from './orchard.js';
import {cutGround,channel,inChannel,stream,riverWidth} from './waterways.js';
import {grow} from './gardens.js';
import {roof,coping} from './roofs.js';
import {hall,wing,wall,lamp,dougong} from './halls.js';
import {casement,folding} from './joinery.js';
import {watersideGallery} from './moat.js';
import {rail,stairs,terrace,triTerrace} from './terraces.js';
import {sundial,measure} from './timekeepers.js';
import {dials} from './solar.js';
import {vat,burner,crane,tortoise} from './furnishings.js';
const both=[-1,1], half=PI/2;
export const north=-630,south=331,east=376.5;
export {stream,riverWidth};
export function isWater(x,z){
  if(gardenPool(x,z))return true;
  if(inChannel(x,z))return true;
  if((z>323&&abs(x)<59.4)||(z<-621&&abs(x)<35.99)||(abs(z-226)<29&&abs(x)>366))return false;
  return abs(x)<448&&z>north-71&&z<south+53&&(abs(x)>east+18.45||z<north-18.42||z>south)
}
export function causeway(x,z,w,d,y=.009){
  flat(x,y,z,w,d,0xc0b29f,M.slab);
  for(let sign of both){
    flat(x+(w*.5-.29)*sign,y+.006,z,.48,d,C.stone,M.stone);
    flat(x+(w*.5-.89)*sign,y+.008,z,.46,d,0x927c64,M.stone);
  }
  flat(x,y+.005,z,w*.44,d,0xd4c4ae,M.slab)
}
function earth(){
  batch(()=>{
    cutGround();
    flat(0,-2.38,-150,900,1109,0x48534b,M.moss);
    flat(0,-4,0,6600,6600,0x857663,M.moss);
    // Outer banks, horizon greens and the broad avenue south of the gate
    for(const s of both){
      flat(s*990,-.056,-149,1083,3200,0x6a7556,M.moss);
      flat(s*454,-.032,-149,12,1115,0xa59982,M.gravel);
    }
    flat(0,-.04,-1140,902,877,0x616d4d,M.moss);
    flat(0,-.04,933,902,1099,0x777952,M.moss);
    box(0,-2.4,north-71,899,2.49,.97,0x978877,M.stone);
    box(0,-2.4,south+53,899,2.49,.97,0x978877,M.stone);
    flat(0,-.006,-717,902,32,C.court,M.gravel);
    flat(0,-.002,-718.56,902,13.56,0x7d7772,M.gravel);
    flat(0,.001,-664.9,69.334,84.75,0x938a7c,M.ground);
    flat(0,.008,-656.2,13.394,61.64,C.court,M.slab);
    for(let s of both){
      flat(7.08*s,.015,-657.1,.69,63.8,C.stone,M.stone);
      for(let j=0;j<4;j++)flat((25.11+1.36*j)*s,.007,-661.69,.728,72.581,C.court,M.slab);
      box(0,.01,-718.56+s*6.79,899,.116,.216,C.block,M.stone)
    }
    flat(0,-.006,394,902,19,C.court,M.gravel);
    box(0,-2.31,431,119,2.3,209,C.court,M.ground,1,false);
    box(0,-2.31,-663,72,2.3,81,C.court,M.ground,1,false);
    for(let s of both){
      box(s*409,-2.31,226,82,2.3,58,C.court,M.ground,1,false);
      for(let end of both)box(s*448,-2.4,end<0?-256.5:326,1.01,2.54,end<0?907:142,0x887f70,M.stone);
    }
    imperialWay();
    causeway(0,229,14.4,63);
    causeway(0,300,14.4,53);
    causeway(0,431,14.4,190);
    causeway(0,-184,11.5,52);
    causeway(0,-254,10,66);
    causeway(0,-453.3,8,42.6);
    for(const s of both){
      flat(s*81,.008,183,91,7,0xbfb5a4,M.slab);
      flat(s*101,.006,90,16.3,180,0xb5aa9b,M.slab);
      flat(s*84,.01,0,45,7,C.block,M.slab);
      flat(s*158,.017,29,71,6.8,C.block,M.slab);
      if(s>0)flat(141.404,.015,-209,50.627,7.8,C.block,M.slab);
      else flat(-177,.015,-205,106,7.8,C.block,M.slab);
      flat(s*69.4,.009,-345,10,232,C.block,M.slab);
      for(const x of [14.5,30.81]){
        flat(s*x,.003,241,4.78,36,0xb6aea1,M.slab);
        flat(s*x,.006,291,4.78,43,0xb6aea1,M.slab)
      }
    }
  },false)
}
function outerCourt(){
  batch(()=>{
    hall(0,0,60.11,33.33,26.24,{y:8.13,name:'太和殿',n:11,m:5,l:2,double:true,base:.68,s:1,h:8.77,sh:3.03,high:14.42,setback:4.15,over:4.15,drop:3.53,beasts:10});
    for(let s of both){
      for(const x of [5.4,12.85])stairs(s*x,18.337,4.41,1.873,8.13,.685,0,{rails:false});
      for(let x of [16.4,23.2,29.3])vat(s*x,8.15,23.03,.96);
      for(let x of [7.28,17.92])vat(s*x,8.15,-21,.89);
    }
    stairs(0,18.337,5.75,1.883,8.13,.691,0,{rails:false,central:3.4})
  });
  batch(()=>triTerrace());
  batch(()=>{
    for(let sign of both){
      for(let [y,z] of [[0,62.1],[2.77,56.04],[5.32,49.94],[8.13,43.52]]){
        for(let x of [6.02,16.3])burner(sign*x,y,z,.87);
      }
      for(let x of [21.6,27.18,32.8])burner(sign*x,8.13,43.5,.86);
      crane(sign*11.18,8.14,28.7,sign);
      tortoise(sign*14.19,8.14,31.85,sign);
      vat(sign*36.1,8.13,11.2,1.08);vat(sign*36.1,8.13,-11.2,1.08);
      for(let z of [1,-77,-115])burner(sign*(z===-77?33:48),8.13,z,.88)
    }
    const {x,y,z}=dials[0];
    sundial(x,y,z);
    measure(-x,y,z);
  });
  batch(()=>{
    hall(0,-63.2,21.6,21.6,17.3,{y:8.13,l:2,n:3,m:3,style:'spire',name:'中和殿',drop:3.5,base:.86,h:7.17,s:.904,beasts:7});
    for(let a of both){
      for(let x of [-6.31,0,6.31])stairs(x,-63.2+a*12.32,5.05,1.95,8.13,.88,a===1?0:PI,{central:x===0?2.45:0,rails:false});
      stairs(12.32*a,-63.2,6.4,2,8.13,.879,half*a,{rails:false});
      for(let z of [-47,-79])vat(14.03*a,8.13,z,.87)
    }
  });
  batch(()=>{
    hall(0,-115,48.01,25.85,20.54,{y:8.13,name:'保和殿',n:9,m:5,s:.905,base:.83,style:'gable',l:2,double:true,beasts:9,lit:true});
    for(let a of both){
      for(let x of [-7,0,7])stairs(x,-115+a*14.46,6.5,2.84,8.13,.85,a===1?0:PI,{central:x===0?3.56:0,rails:false});
      for(let z of [-96.2,-131.2])vat(21.3*a,8.13,z,.91)
    }
  });
  for(let dir of both)batch(()=>{
    const a=-dir*half;
    for(const [z,len] of [[268,31],[204.373,23.45],[128,57],[43,55],[-51.5,78],[-143,41]]){
      wing(dir*113.5,z,len,9.3,a,{open:true})
    }
    // The backs of the cloisters are continuous. Seal their exposed
    // returns at the gates, stopping short of the channel under the wing.
    for(const [a,b] of [[-208.22,-188.435],[-167.565,-162.82],[-122.66,-116.721],
        [-103.275,-90.41],[-12.68,-6.76],[6.76,15.77],[156.27,174.194],
        [187.803,192.86],[229.35,236.924],[250.494,252.819]])
      wall(dir*115.082,(a+b)*.5,b-a,half,4.474);
    for(const z of [-110,0,181,243.71]){
      hall(dir*113.5,z,16.85,9.1,10.3,{angle:a,n:5,m:2,l:1,style:'gable',gate:true,base:.371,through:true});
    }
    for(const z of [-109,0]){
      for(const a of both)wall(dir*88+11.174*a,z,5.641,0,4.96);
      hall(dir*88,z,19.5,8,9.25,{l:1,style:'gable',n:5,m:2,gate:true,base:.317,through:true,s:.57})
    }
    innerPortals(dir);
    {
      const z=85,name=dir===1?'体仁阁':'弘义阁',w=37.5;
      terrace(dir*113.5,z,w+5,18.6,1.27,{angle:a,l:0,side:false});
      hall(dir*113.5,z,w,15.1,15.88,{name,y:1.28,l:1,n:7,m:3,style:'gable',angle:a,double:true,s:.74})
    }
    wing(dir*73.9,-204.1,66,8.21,0,{open:true});
    wall(dir*92.9,-155,40,0,4.22);
    for(let z of [92,72,14,-14,-87])vat(dir*101,0,z,.85)
  })
}
function bridges(){
  batch(()=>{
    for(const dir of both){
      for(let i=0;i<112;i++){
        const x=i*2-112;
        const a=[x,.001,stream(x)+dir*riverWidth],b=[x+2,.001,stream(x+2)+dir*riverWidth];
        beam(a,b,.72,.126,C.block,M.stone);
        const X=abs(x+1);
        if(X<5.4||abs(X-14.5)<3.54||abs(X-31)<3.41)continue;
        if(abs(x)>125)continue;
        const left=dir===1?b:a,right=dir===1?a:b;
        rail(left,right,.966,1,false,true,false)
      }
    }
    for(let x of [-31,-14.5,0,14.5,31]){
      const z=stream(x),w=x===0?8.23:5.96;
      const A=12.4;
      const up=t=>.06+1.23*cos(t*.5*PI/A);
      const arch=t=>sqrtPositive(1-(t/6.1)**2)*2.331-1.752;
      plan(x,z,w,24,.5);
      place(x,0,z,0,()=>{
        for(let i=0;i<24;i++){
          const a=(i/12-1)*A,b=a+A/12,y=up(a),Y=up(b);
          const L=-w*.5,R=w*.5;
          quad([L,Y,b],[R,Y,b],[R,y,a],[L,y,a],C.stone,M.slab,w,1.03);
          pad(0,(y+Y)/2,(a+b)/2,w,b-a,(Y-y)/(b-a));
          for(let s of both){
            const X=s*R;
            const aa=[X,y,a],bb=[X,Y,b];
            const lo=[X,arch(a),a],hi=[X,arch(b),b];
            if(s===1)quad(hi,lo,aa,bb,C.stone,M.stone,1.02,2);
            else quad(lo,hi,bb,aa,C.stone,M.stone,1.02,2);
            beam(aa,bb,.39,.141,C.bright,M.stone);
            beam(lo,hi,.19,.24,C.bright,M.stone);
            if(i%2===0)rail([X,y+.097,a],[X,up(a+A/6)+.097,a+A/6],1.085,1,false,x!==0,i===22)
          }
          quad([L,arch(a),a],[R,arch(a),a],[R,arch(b),b],[L,arch(b),b],C.block,M.stone,w,1.12,.66)
        }
      });
      ao(x,z,w,21,.57)
    }
  })
}
const sqrtPositive=v=>Math.sqrt(max(v,0));
function southGate(){
  batch(()=>{
    const cuts=[[-13.2,5.12],[0,9.02],[13.2,5.12]];
    terrace(0,183,60.32,29.3,3.88,{cuts,l:1,ramp:4.24});
    hall(0,183,45.68,19.63,19.67,{y:3.88,l:2,double:true,name:'太和门',n:9,m:3,style:'gable',s:.887,gate:true,through:true,lit:true,base:0,h:7.9,sh:2.49,high:12.48,beasts:9});
    for(let s of both){
      wing(s*39.4,183,19.11,8.4,0,{open:true});
      wing(s*91,183,37,8.4,0,{open:true});
      hall(s*61.5,183,20.01,9.32,10.76,{style:'gable',n:5,m:3,gate:true,through:true,base:.71});
      guardian(s*17.64,0,207.5,.966);
      for(let t of [23.53,28.2])burner(s*t,.02,204.81,1.03);
      stairs(s*61.5,189.1,12,1.61,0,.72,0,{rails:false});
    }
  });
  bridges();
  batch(()=>{
    gateBase(0,321,124.4,29.3,12.31,0,5);
    hall(0,321,60.05,25,22.98,{y:12.31,base:.22,l:2,n:9,m:5,name:'午门',double:true,style:'hip',lit:false,s:.976,beasts:9,gate:false});
    for(let s of both){
      gateBase(s*58.3,354.5,73.85,19.74,12.31,-half*s,0);
      wingPassage(s);
      wing(s*58.3,352.12,47.41,9.82,-s*half,{y:12.32,high:true,open:true});
      for(let z of [321,381]){
        hall(58.3*s,z,16.04,16.04,16.64,{y:12.31,base:.11,n:3,m:3,double:true,style:'spire',s:.814,l:1,lit:false});
      }
      wing(58*s,443,104,10,half*s*-1,{color:0x626568,open:true});
      wall(s*58,451,144,half,4.25);
      wall(s*88.9,308.1,49.16,0,5.16);
      wing(s*113.5,296,29,9.3,-s*half,{open:true});
      wing(s*81,289,36,8.3,half,{open:true});
      wing(s*42.5,321,17.5,9.4,0,{open:true,y:12.26,h:6.25});
    }
    gateBase(0,539,126,22.5,10.32,0,3);
    hall(0,539,56,19.5,20.45,{y:10.3,n:9,m:3,base:.22,double:true,style:'gable',s:.91,lit:true});
  });
}
function wingPassage(sign){
  place(sign*48.41,0,349.6,-sign*half,()=>{
    const w=4.78;
    box(0,0,.014,w+.16,5.12,.24,0x4d291e,M.wood);
    front(0,.081,.149,w,5.03,C.paint,M.gate);
    box(0,5.12,.025,w+2.07,.42,.71,0xce7d28,M.gold);
    front(0,5.16,.386,w+2.07,.34,C.paint,M.gilding,3);
    for(const side of both)box(side*2.44,0,.043,.167,5.12,.36,0x6b1815,M.wood)
  })
}
function portal(x,d,w,h,red,mode,principal){
  // The straight lintel and the brick arch occupy opposite ends of the passage.
  const R=w*.5,top=h*.64*(principal?1:.86),spring=top-R;
  const frontZ=d/2,backZ=-frontZ,L=mode===5?.29:mode===3?.24:.09;
  const col=mode===3?0xc1aa8d:0xc2b7a3;
  const key=w*.073,steps=18;
  place(x,0,0,0,()=>{
    box(0,top,0,w,h-top,d,red,M.plaster,.94,false);
    const pt=(a,z,r=R)=>[cos(a)*r,spring+sin(a)*r,z];
    for(let i=0;i<steps;i++){
      const a=i/steps*PI,b=(i+1)/steps*PI;
      const A=pt(a,frontZ-L),B=pt(b,frontZ-L),P=pt(a,backZ),Q=pt(b,backZ);
      quad(A,P,Q,B,0x867869,M.stone,d,R*PI/steps,.412);
      quad(Q,P,[P[0],top,backZ],[Q[0],top,backZ],red,M.plaster);
      const z=backZ-.026;
      quad(pt(b,z),pt(a,z),pt(a,z,R+key),pt(b,z,R+key),i%2===0?col:0xd9ccb4,M.stone,.58,key,.96);
      if(i+1<steps){
        const p=pt(a,z-.015),q=pt(a,z-.015,R+key);
        rod(p,q,.016,0x786759,M.stone,4)
      }
    }
    const lintel=top-key*.467;
    box(0,lintel,frontZ-L*.54,w,top-lintel+.04,L,red,M.plaster);
    box(0,lintel-.11,frontZ+.075,w+2.56,.52,.52,0xcd872e,M.gold);
    box(0,lintel+.388,frontZ+.071,w+2.64,.11,.62,C.edge,M.spine);
    box(0,lintel-.191,frontZ+.071,w+2.67,.097,.625,0x974622,M.wood);
    front(0,lintel-.07,frontZ+.345,w+2.53,.39,C.paint,M.gilding,3);
    for(let s of both){
      box(s*(R+key*.5),0,backZ-.024,key,spring,.1,col,M.stone,.93);
      box(s*(R+.074),0,frontZ-.17,.177,lintel,.28,0x7d2821,M.wood);
      box(s*(R-.15),0,0,.33,spring,d-.01,0x624432,M.stone,.51);
      // Recessed red door leaves, opened against the inner sidewalls.
      place(s*(R-.273),0,frontZ-w*.383,-s*half,()=>{
        box(0,0,0,w*.51,lintel-.19,.28,C.umber,M.wood,.6);
        front(0,.067,.145,w*.503,lintel-.31,C.paint,M.gate,.49,1,.65,.59);
        for(let j=0;j<8;j++)box(0,.3+j*(lintel-.58)/8,.18,w*.51,.084,.144,0x6a4621,M.bronze,.69)
      })
    }
    for(let i=-1;i<=1;i++)box(0,lintel-.42,i*w*.46,w-.16,.44,.32,0x512d1b,M.wood,.47);
    flat(0,.053,0,w,d+.63,0x8e8073,M.slab);
    pad(0,.053,0,w,d+.63);
  })
}
function gateBase(x,z,w,d,h,a=0,count=3){
  place(x,0,z,a,()=>{
    plan(0,0,w,d,2);ao(0,0,w,d,1);
    const gaps=count===0?[]:count===3?[[-12.6,5.19],[0,6.32],[12.6,5.19]]:[[-16.3,5.05],[0,6.61],[16.3,5.05]];
    const red=0xb83f30;
    let left=-w/2;
    for(const [u,gap] of [...gaps,[w/2,0]]){
      const end=u-gap/2;
      const v=(left+end)/2;
      box(v,-.021,0,end-left,h+.021,d,red,M.plaster,1,false);
      box(v,-.01,0,end-left,h*.084,d+.15,0x9e8d78,M.stone,.97,false);
      box(v,h*.077,0,end-left,.155,d+.25,0xc0ad8e,M.stone);
      block(v,0,0,end-left,h,d);
      if(gap)portal(u,d,gap,h,red,count,u===0);
      left=u+gap/2
    }
    box(0,h-.725,0,w+.12,.677,d+.225,0x816f61,M.fort);
    box(0,h-.78,0,w+.32,.1,d+.33,0xbaaa92,M.stone);
    box(0,h-.23,0,w+.54,.228,d+.64,0xd2c3ad,M.slab);
    // The public path is under this gatehouse. Only the tunnel is walkable.
    overhead(0,h-.3,0,w,.3,d);
    for(let s of both){
      const n=Math.floor(w/1.49);
      for(let j=0;j<n;j++){
        const xi=(j/n-.5)*w+.37;
        box(xi,h-.045,s*d*.5,.92,.324,.53,0x857162,M.fort,1,false);
      }
      if(count&&s===1){
        rail([-w*.49,h,s*d*.48],[-4.5,h,s*d*.48],.925,1);
        rail([4.5,h,s*d*.48],[w*.49,h,s*d*.48],.925,1);
        front(0,h-.24,s*d*.48,8.94,1.23,C.paint,M.greenBeam,2)
      }else rail([-w*.49,h,s*d*.48],[w*.49,h,s*d*.48],.93,0);
    }
    if(count===5){
      for(const side of both){
        wing(side*34.7,d/2+3.8,15.39,5.19,0,{base:.29,h:3.1});
        // Rear side entrances and stone reveals beyond the axial three.
        const X=side*34.17;
        const radius=2.53,Z=-d/2-.039;
        for(let i=0;i<20;i++){
          const a=i/20*PI,b=(i+1)/20*PI;
          const p=(u,R)=>[X+R*cos(u),3.49+R*sin(u),Z];
          quad(p(b,radius),p(a,radius),p(a,radius+.31),p(b,radius+.31),C.stone,M.stone,.59,.56);
          const A=p(a,radius),B=p(b,radius);
          quad(B,A,[A[0],.02,Z],[B[0],.02,Z],0x451c16,M.wood);
        }
        for(const a of both)box(X+a*2.67,0,Z,.29,3.55,.16,C.stone,M.stone);
      }
    }
  })
}

function innerCourt(){
  batch(()=>{
    terrace(0,-216.7,34.4,20.2,2.14,{l:1,cuts:[[-8.26,4.7],[0,6.1],[8.26,4.7]]});
    hall(0,-216.7,26.86,12.31,13.85,{y:2.14,base:0,l:2,gate:true,style:'gable',through:true,lit:true,n:5,m:3,name:'乾清门',beasts:7});
    for(let s of both){
      wall(51.9*s,-216.7,68.41,0,6.44);
      wing(33.9*s,-223.82,30.2,5.91,0,{open:true});
      wall(129*s,-212.71,80);
      guardian(12.4*s,0,-203.5,.716,true);
      for(let z of [-238,-288])wing(60.81*s,z,40.5,9.3,-s*half,{open:true});
      for(let z of [-339,-424]){
        wing(60.81*s,z,67.1,9.18,-s*half,{open:true});
        hall(43.6*s,z,14.4,11.1,13.7,{n:3,m:3,style:'gable',l:1,base:.8});
        wall(43*s,z-18.42,32,0,5.4)
      }
      for(let z of [-263,-384])hall(60.8*s,z,14.82,9.02,10.64,{angle:-s*half,n:3,style:'gable',m:2,gate:true,lit:true});
      for(let z of [-321,-417])vat(s*35.6,0,z,1.08)
    }
  });
  batch(()=>{
    terrace(0,-339.3,61.74,63.4,2.8,{l:1,cuts:[[-10.56,6.15],[0,8.22],[10.56,6.15]]});
    hall(0,-345.4,43.72,24.21,19.86,{n:9,m:5,base:.82,y:2.8,s:.93,l:2,double:true,name:'乾清宫',style:'hip',lit:true,beasts:9});
    for(let s of both){
      for(let z of [-317.9,-325.12])burner(s*25.4,2.8,z,.85,C.brass);
      vat(s*22.8,2.8,-328.11,.96);
      hall(41*s,-330,8.4,7.8,9.2,{l:0,n:3,m:2,style:'spire',base:.45,beasts:0})
    }
    stairs(0,-331.745,13,2.475,2.81,.84,0,{central:3.72,rails:false});
  });
  batch(()=>{
    terrace(0,-388,32,30.24,2.42,{l:1,ramp:3.11});
    hall(0,-388,16.75,16.75,16.37,{s:.792,n:3,m:3,l:1,style:'spire',name:'交泰殿',y:2.42,base:.77,lit:true});
    terrace(0,-435,60.89,37.18,2.51,{l:1,cuts:[[-10.35,5.85],[0,8.21],[10.35,5.85]]});
    hall(0,-435,45.46,21.88,18.42,{n:9,m:3,l:2,name:'坤宁宫',double:true,y:2.51,base:.69,lit:true});
    // The freestanding brick flue belongs to the west heated chamber.
    // The pole on the east side of the terrace no longer stands.
    place(-14.758,2.51,-450.557,0,()=>{
      const fired=0x786f62,cap=0x716356;
      box(0,.01,0,1.728,.33,1.476,C.block,M.marble);
      box(0,.294,0,1.586,.73,1.312,0x847465,M.fort);
      box(0,.98,0,1.451,11.642,1.188,fired,M.fort);
      block(0,0,0,1.586,13.91,1.312);
      box(0,.941,0,1.62,.153,1.412,cap,M.stone);
      for(const h of [6.551,12.485,12.669])box(0,h,0,1.543,.092,1.286,cap,M.fort);
      box(0,12.611,0,1.408,.863,1.05,0x382f2a,M.fort);
      for(const a of both)for(const b of both)
        box(a*.574,12.634,b*.469,.289,.845,.238,0x786d5e,M.fort);
      box(0,13.285,0,1.662,.284,1.321,fired,M.fort);
      coping(1.812,13.564,1.618,0x86714d,.396);
      box(0,.381,1.477,1.141,.804,2.56,fired,M.fort);
      obstacle(0,0,1.433,1.129,2.509);
    });
    place(15.496,2.51,-419.15,0,()=>{
      obstacle(0,0,0,1.281,1.219);
      box(0,0,0,1.311,.242,1.299,C.stone,M.marble);
      lathe(0,.241,0,[[0,.654],[.13,.651],[.214,.532],[.254,.469],[.425,.474],[.526,.573],[.643,.573]],C.rail,M.marble,8);
      cyl(0,.883,0,.174,.008,0x493e34,M.copper,12);
    });
    stairs(0,-378.31,7.1,1.82,2.42,.77,0,{rails:false});
    for (let x of [-10.3,0,10.3])stairs(x,-422.66,6.12,1.72,2.51,.696,0,{rails:false});
    for(let a of both)wall(a*36,-466,54.9,0,5.6);
    hall(0,-466,17,7.43,8.85,{gate:true,through:true,n:5,m:2,style:'gable',base:.38});
  })
}
function palaceWalls(){
  for(let sign of both){
    batch(()=>{
      const z=sign===1?south-5.3:north+5.3;
      for(let s of both){
        place(s*218.5,0,z,0,()=>fort(315));
        if(sign===1){
          place(s*(east-5.3),0,-221,half,()=>fort(815));
          place(s*(east-5.3),0,291.5,half,()=>fort(78))
        }
      }
    });
    batch(()=>{
      gateBase(sign*(east-7.9),222,64,16.6,10.33,sign*half,3);
      hall(sign*(east-7.9),222,35.63,13.52,16.28,{angle:sign*half,n:7,m:3,l:1,s:.74,double:true,style:'hip',y:10.33,base:.21,lit:true});
      for(let z of [south-6.3,north+6.3])corner(sign*(east-6.3),z);
    });
  }
  batch(()=>{
    gateBase(0,north+8.54,123.4,21.3,10.68,PI,3);
    place(0,0,north+8.54,PI,()=>{
      box(0,7.46,10.73,10.42,1.96,.28,0x754529,M.wood);
      front(0,7.53,10.878,10.22,1.79,C.paint,39)
    });
    hall(0,north+8.54,47.43,17.42,20.78,{n:7,m:5,l:2,double:true,angle:PI,style:'hip',name:'神武门',y:10.68,base:.32,s:.89,lit:true,beasts:9});
    for(let s of both){
      wall(s*43.7,north+25.6,44.86,0,6);
      wing(s*165,-601,176,8.26,0,{color:C.aged});
      wing(s*299,-597,48,9.22,0,{color:C.aged})
    }
  })
}
function crenels(x,z,w,a=0,y=10.62){
  const n=Math.max(2,Math.round(w/1.53));
  place(x,y,z,a,()=>{
    box(0,-.55,0,w,.66,.84,0x948878,M.fort,.94,false);
    box(0,.1,0,w,.083,.9,0xc0ad8e,M.stone);
    for(let i=0;i<n;i++){
      const X=((i+.5)/n-.5)*w;
      box(X,.162,0,.98,.46,.79,0x8c8275,M.fort,.97,false);
      box(X,.623,0,1.077,.093,.891,0xbfb5a4,M.stone,1,false)
    }
  })
}
function fort(w){
  box(0,-1.62,0,w,11.76,10.6,0x94897b,M.fort,.94,false);
  box(0,-1.77,0,w,2.77,10.97,0x817766,M.stone,.87,false);
  box(0,9.86,0,w,.22,10.75,0x837366,M.stone);
  for(const s of both)crenels(0,s*4.86,w);
  block(0,-2,0,w,13.5,10.84);plan(0,0,w,10.6,2);ao(0,0,w,10.6,.7);
}
function corner(x,z){
  place(x,0,z,0,()=>{
    box(0,-2.33,0,19.58,12.49,19.58,0x847971,M.fort,.98,false);
    box(0,-2.35,0,19.89,3.8,19.89,0x928775,M.stone,.9,false);
    box(0,9.96,0,20.03,.38,20.03,C.block,M.slab);
    box(0,10.28,0,18.78,.44,18.78,C.rail,M.slab);
    const y=10.72;
    const c=0x9d2820;
    plan(0,0,16.9,16.9,1);
    block(0,0,0,19.42,27.5,19.42);
    // The central 8.73 m square has a single-bay projecting porch on each side.
    box(0,y,0,8.73,10.1,8.73,c,M.wood);
    for(let i=0;i<4;i++)place(0,0,0,i*half,()=>{
      const outward=i===0?z>0:i===1?x>0:i===2?z<0:x<0;
      const d=outward?1.6:3.98,z0=4.365+d;
      const f=4.365;
      if(outward)crenels(0,9.79,19.42,0,10.29);
      if(!outward)rail([-9.16,y,9.18],[9.16,y,9.18],.798,1);
      box(0,y,4.355+d*.5,4.21,6.51,d+.088,c,M.column);
      place(0,y+.025,z0+.066,0,()=>{
        if(outward)casement(3.994,3.95,.58,false,6);
        else folding(3.994,3.94,.578,6)
      });
      front(0,y+3.99,z0+.059,4.16,1.17,C.paint,M.painted,1);

      front(0,y+3.92,f+.047,8.72,1.18,C.paint,M.greenBeam,3);
      for(const a of both){
        place(a*3.149,y+.021,f+.041,0,()=>casement(1.947,3.94,.53,false,3));
        place(a*2.159,y+.022,4.364+d*.5,a*half,()=>casement(d-.187,3.93,.544,false,outward?2:4));
        cyl(4.29*a,y,f,.28,5.13,C.post,M.column,12);
        cyl(2.06*a,y,z0+.085,.231,5.28,C.post,M.column,10);
        cyl(2.06*a,y,f,.194,5.01,C.post,M.column,9);
        lamp(1.46*a,y+3.35,z0+.42,.574)
      }
      for(const [w,Z,H,count] of [[4.113,z0+.036,4.313,6],[8.644,f+.011,4.314,11],
        [8.463,f+.016,6.791,11],[8.538,f+.019,9.133,11]]){
        for(let b=0;b<=count;b++){
          const X=(b/count-.5)*w;
          if(H===4.314&&abs(X)<2.13)continue;
          place(X,y+H,Z+.063,0,()=>instance('corner-bracket',.513,185,()=>dougong(0,0,0,1,true)))
        }
      }
      front(0,y+6.46,f+.078,8.7,1.93,C.paint,M.painted,3);
      front(0,y+9.32,f+.087,8.73,1.59,C.paint,M.greenBeam,3);
      // The lower two roof zones each receive a projecting gable.
      place(0,0,4.06+d*.64,half,()=>{
        roof(2.63+d*1.68,6.76,y+5.046,1.826,{form:'hip',skirt:1.04,scale:.413,level:1,beasts:3});
        roof(2.92+d*1.37,5.89,y+7.396,2.437,{form:'gable',scale:.374,level:1,beasts:3});
      })
    });
    roof(13.45,13.45,15.774,1.984,{form:'hip',skirt:2.55,scale:.514,level:1,beasts:5});
    roof(12.54,12.54,18.175,2.36,{form:'hip',skirt:2.21,scale:.484,level:1,beasts:5});
    const cfg={form:'gable',scale:.517,level:2,beasts:5};
    roof(13.816,9.852,20.664,4.484,cfg);
    place(0,0,0,half,()=>roof(13.804,9.827,20.684,4.505,cfg));
    lathe(0,25.498,0,[[0,.54],[.23,.69],[.341,.54],[.55,.35],[.78,.49],[.99,.41],[1.21,.15],[1.4,.24],[1.79,.038]],C.gold,M.gold,14)
  })
}
function waterside(){
  batch(()=>{
    const z=-149.5;
    for(const dir of both){
      const x=dir*384.8;
      box(x,-2.46,z,20.2,2.484,967.3,0x786948,M.moss,1,false);
      for(const [a,b] of [[-647.42,197],[255,334.8]]){
        const mid=(a+b)*.5;
        box(dir*394.14,-2.4,mid,1.81,3.55,b-a,0xb0a192,M.bank,1,false);
        box(dir*394.14,1.14,mid,1.82,.69,b-a,0x756f69,M.fort);
        box(dir*394.14,1.77,mid,1.92,.17,b-a,0xbfad9e,M.stone);
        block(dir*394.14,0,mid,1.92,1.94,b-a)
      }
      for(const end of both)rail([dir*395,.02,226+end*28.62],[dir*448,.02,226+end*28.62],1,0)
      for(let j=0;j<68;j++){
        const s=z+(j-34)*14.12;
        if(abs(s-226)<29)continue;
        cyl(dir*395.23,.83,s,.13,.38,0xc2b59b,M.stone,8)
      }
    }
    for(const s of both){
      box(213*s,-2.41,-638.2,363.71,2.437,19.65,0x77734d,M.moss,1,false);
      box(213*s,-2.41,-647.29,364,3.61,1.82,0xbfb3a1,M.bank,1,false);
      box(213*s,1.161,-647.29,364,.61,1.91,0x756f69,M.fort);
      box(213*s,1.76,-647.29,364,.137,2.06,0xb4a799,M.stone);
      block(213*s,0,-647.29,364,1.9,2.06);
      for(let i=0;i<25;i++){
        box((41+i*14.23)*s,1.49,-648.26,.381,.13,.122,0xa79c89,M.stone)
      }
      watersideGallery(s);
    }
    // A flanking low masonry parapet on each of the northern approaches
    for(const s of both){
      for(const [x,z,len] of [[35.28,-679.4,49.92],[58.11,363.2,48.4]]){
        box(s*x,-1.94,z,.943,2.684,len,0xaa9e8d,M.stone);
        box(s*x,.73,z,1.041,.124,len,0xc0b29f,M.slab);
        rail([s*x,.849,z+len/2],[s*x,.849,z-len/2],.823,0)
      }
    }
  })
}

function households(){
  const random=rng(256);
  // Courtyards of the Six Eastern and Six Western Palaces
  for(const sign of both){
    for(let j=0;j<3;j++)batch(()=>{
      for(let i=0;i<2;i++){
        const x=sign*(99+i*55),z=-331-j*58.4;
        enclosure(x,z,50.2,54.86,4.35,8.231);
        if(sign>0&&i===1&&j===0)continue;
        for(let side of both){
          wing(x+side*19,z+9.32,12.55,7.68,-side*half,{kind:1});
          wing(x+side*19,z-14.64,12.55,7.68,-side*half,{kind:1})
        }
        hall(x,z+23.47,13.4,6.45,7.91,{n:5,m:2,gate:true,through:true,style:'gable',l:0,base:.317});
        wing(x,z-20.08,29.62,9.614,0,{high:true,style:j%2?'plain':'hip',kind:i%2});
        if(j===0&&i===1||j===2&&sign<0)hall(x,z+.681,24.49,10.43,10.27,{n:5,m:3,style:'gable',l:1,base:.441});
        else wing(x,z+.761,28.85,10.281,0,{high:true,style:j===2?'gable':'hip',kind:(i+j)%2});
        causeway(x,z+12,5.43,28,.014)
      }
      for(let x of [198,231]){
        const xx=(x+random(-4,4))*sign;
        if(!j)continue;
        wing(xx,-274-j*67,27,10.1,0,{kind:1,color:C.aged});
        wing(xx,-239-j*67,26,10.1,0,{style:'hip',color:C.aged});
        wall(xx,-225-j*67,38);
      }
    });
    batch(()=>{
      wall(70*sign,-391,341,half,5);
      if(sign===1)wall(182,-412.455,241.09,half,4.84);
      else wall(-182,-373,320,half,4.84);
      wall(73*sign,-517,113,half,5.28);
      for(let x of [94,133,173,212]){
        for(let z of [-560,-527,-493])wing(sign*x,z,28,8.84,0,{color:random()>.6?C.aged:C.tile,kind:1});
        wall(sign*x,-472,40,0,4.91);
      }
      for(let x of [78,117,158,198,231])wall(sign*x,-525,111,half);
      for(let z of [-72,12,95,181,267]){
        if(sign===1&&(z<0||z===267)||sign===-1&&z===181)continue;
        if(sign===1||z===267){
          wing(sign*(sign===1?340:334.5),z,65,11.2,-sign*half,{color:z>0?C.lead:C.aged});
          wing(sign*318,z-27,28,9.03,0,{color:C.aged})
        }else if(z===95){
          for(let [center,w] of [[78,31],[128,29]])wing(-331.75,center,w,9.96,half,{color:C.lead});
          wing(-268.62,73,68.667,9.15,0,{color:C.aged})
        }
      }
    });
    batch(()=>{
      enclosure(sign*210,276,147,44,4);
      wing(sign*235,265,80,10.87,0,{color:0x73675b});
      wing(sign*179,292,64,8.19);
      if(sign===1)wall(344,89,254,half,5.84);
      else {
        for(const [a,b] of [[-207.78,-29.417],[-16.588,47.544],[60.491,97.18],[110.817,149.239]])wall(-341.234,(a+b)*.5,b-a,half,5.06);
        for(let z of [-23,54,104])hall(-341.234,z,13.314,5.26,7.596,{l:1,angle:-half,n:5,m:2,through:true,base:.24,style:'gable',gate:true})
      }
      if(sign===1)wall(sign*298,37,96,0,5.3);
      if(sign===1){
        enclosure(293,-6,111,73,4.36);
        for(let x of [258,291,326]){
          for(let z of [-28,-6,19])wing(x,z,24.39,10.93,0,{color:0x468075,style:'hip'})
        }
      }else{
        enclosure(-230,36.5,203,49,4.29,13);
        for(let z of [25,49]){
          wing(-180,z,68,9.43,0,{kind:1});
          wing(-272,z,70,10.23,0,{color:C.aged})
        }
      }
    });
    for(let j=0;j<3;j++)batch(()=>{
      if(sign>0||!j)return;
      const x=sign*294.693,z=-274-j*109;
      const front=z+52.5,back=z-52.5,openAt=[null,-345,-501][j];
      for(let a of both)wall(x,z+a*52.5,88.442,0,4.66);
      wall(x+44.221,z,105,half,4.66);
      if(openAt===null)wall(x-44.221,z,105,half,4.66);
      else{
        for(let [p,q] of [[back,openAt-5.762],[openAt+5.762,front]])wall(x-44.221,(p+q)*.5,q-p,half,4.66);
        hall(x-44.221,openAt,12.835,5.723,7.13,{n:5,m:2,base:.311,style:'gable',l:1,through:true,gate:true,angle:-half})
      }
      for(let a of both){
        if(a>0||!j)wing(x+a*37.61,z,76,8.82,-a*half,{open:true});
        else{
          for(const [p,q] of [[z-37.75,openAt-8.517],[openAt+8.517,z+37.75]])if(q-p>6)wing(x-36.686,(p+q)*.5,q-p,7.197,half,{open:true})
        }
        wing(x+a*21.35,z+31,21,8.5,0,{color:C.aged})
      }
      wing(x,z+44,27,8.4,0,{style:'gable'});
      if(sign===1||j===0)hall(x,z-2.8,32.41,15.11,15.22,{n:7,m:3,l:1,double:!j,style:'hip'});
      wing(x,z-38,35,12.42,0,{style:'hip'})
    })
  }
}
function enclosure(x,z,w,d,h,gap=0) {
  for(let a of both){
    wall(x+a*w/2,z,d,half,h);
    const u=(w-gap)*.5;
    wall(x+a*(u+gap)*.5,z+d*.5,u,0,h);
  }
  wall(x,z-d*.5,w,0,h);
}
// The live renderer yields between districts. Offline tools use the exact
// same construction order synchronously to keep geometry and routes stable.
export function citySections(data){
  return [()=>{begin(data);earth();channel()},outerCourt,southGate,innerCourt,
    palaceWalls,households,westernCourts,easternCourts,crystalCourt,sideCourts,
    ()=>garden(data),waterside,grow,flushInstances];
}
export function makeCity(data){
  for(const build of citySections(data))build();
}
