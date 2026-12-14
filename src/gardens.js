import {PI,TAU,sin,cos,min,max,hypot,abs,clamp,mix,rng,pack,quad,batch,detail,place,instance,box,cyl,front,flat,rod,sweep,beam,lathe,ball,C,M,tone,block,pad,ao,plan,obstacle,add,sub,cross,unit} from './masonry.js';
import {hall,wing,wall} from './halls.js';
import {gardenPool} from './orchard.js';
import {inChannel,crossings} from './waterways.js';
import {ridge} from './north.js';
import {hutongs} from './hutongs.js';
import {roof} from './roofs.js';
let r;
const half=PI/2;
const shades=[0x476039,0xd99029,0x405e4b,0x8c4c26,0xcc4c1b,0x7d8b3b,0x637b43,0x526330];
const grays=[0x605a54,0x665b57,0x776b5b,0x61635e];
const bark=[0x4d3222,0x493932,0x453731,0x5e3b2b,0x674234,0x674632,0x483a28,0x39271a];
function leafCard(p,w,d,az,tilt,type,col,light=.8,curved=false){
  const u=[cos(az),0,sin(az)],v=[-sin(az)*cos(tilt),sin(tilt),cos(az)*cos(tilt)];
  for(let j=0;j<4;j++){
    const a=j===0||j===3?-1:1,b=j<2?-1:1;
    const q=add(add(p,u,a*w*.5),v,b*d*.5);
    const n=unit(add(add([0,.812+b*.347,0],u,a*.48),v,b*.261));
    pack.v(q,n,col,type,((type-50)%2+(a===1?.993:.007))*.5,(type<52?.5:0)+(b===1?.496:.004),light*(b<0?.816:1));
  }
  const i=pack.count;
  if(curved){
    const c=add(p,cross(v,u),.098*min(w,d));
    const center=pack.v(c,unit(add([0,1,0],cross(v,u),.415)),col,type,((type-50)%2+.5)*.5,(type<52?.5:0)+.25,light*.946);
    for(let n=0;n<4;n++)pack.tri(i-4+n,i-4+(n+1)%4,center)
  }else pack.quad(i-4,i-3,i-2,i-1)
}
// Crowns grow on a three-dimensional branch structure. The smaller needle
// clusters on each branch are cut out from the procedurally painted atlas.
function tree(x,z,h,species=0,level=1,y=0,high=false){
  if(abs(x)<370&&z<331){
    if(inChannel(x,z)||gardenPool(x,z))return;
    if(abs(x)>125)for(const [X,Z,w,d,a] of crossings){
      if(abs(x-X)<(a?d:w)*.5+.761&&abs(z-Z)<(a?w:d)*.5+.761)return
    }
  }
  const t=species,will=t===5,cypress=t===2,pine=t===0;
  const rad=h*(pine?.41:cypress?.158:will?.392:.35)*r(.74,1.1);
  const leaves=tone(shades[t],r(.73,1.17));
  const wood=bark[t],bend=r(-.092,.11),phase=r(0,6.28);
  const pt=(f,a=0,len=0)=>[x+h*bend*(f*.81+sin(f*9+phase)*.153)+sin(a)*len,y+h*f,z+.03*h*sin(f*6+phase)+cos(a)*len];
  const type=pine||cypress?51:t%2?52:50;
  // A second random stream leaves landmark positions independent of the
  // level of crown refinement. Curving boughs fork out to groups of shoots.
  const dense=level>1||(level>0&&z<-457&&z>-585&&abs(x)<88);
  const local=rng(Math.round((x*313.19+z*109.41)*117.9));
  function foliage(p,l,a,b,c,am){
    const tall=cypress?1.26:pine?.62:1;
    const many=will?2:3;
    leafCard(p,l*.679,l*tall*.68,a,b,type,c,am,true);
    for(let i=0;i<many;i++){
      const w=l*local(.316,.568),q=a+i*2.39+local(-.47,.47);
      const length=local(.109,.324)*l;
      const pos=[p[0]+sin(q)*length,p[1]+local(-.216,.223)*l*tall,p[2]+cos(q)*length];
      leafCard(pos,w,w*tall,half-q,local(pine?.098:.365,pine?.965:1.757),type,
        tone(c,local(.831,1.211)),am*local(.897,1.104),true)
    }
    if(!will&&detailed){
      const size=pine?.921:cypress?.659:.93;
      place(p[0],p[1]-l*.06,p[2],a,()=>instance('boughs-'+t,l*size,106,()=>shoots(t,type),38))
    }
  }
  const detailed=dense&&((z<-452&&z>-603&&abs(x)<92)||abs(x)<345);
  if(level>0){
    ao(x,z,rad*.85,rad*.85,.7);
    const N=dense?8:3;obstacle(x,y,z,h*.046,h*.046);
    const scale=h*(cypress?.021:pine?.03:.024);
    if(dense){
      const path=[[...pt(-.019),scale*1.72],[...pt(.032),scale*1.19]];
      for(let j=1;j<=N;j++)path.push([...pt(.94*j/N),scale*(1.015-.899*j/N)]);
      sweep(path,scale,wood,M.bark,11,2)
    }else for(let i=0;i<N;i++){
      const v=i/N,w=(i+1)/N;
      rod(pt(v*.894-.018),pt(w*.894),scale*(1-v*.85),wood,M.bark,level>1?7:5,scale*(1-w*.85))
    }
    if(dense)detail(94,()=>{
      for(let j=0;j<6;j++){
        const a=phase+j*1.047;
        sweep([[...pt(.103,a,scale*.28),scale*.52],[...pt(.048,a,scale*.76),scale*.521],
          [...pt(.011,a-.195,scale*1.418),scale*.39],[...pt(-.006,a+.178,scale*2.8),scale*.159]],scale*.3,wood,M.bark,7,2)
      }
    });
    const m=level===1?6:(cypress?13:pine?11:12);
    for(let j=0;j<m;j++){
      const f=j/m,az=phase+2.401*j+r(-.48,.46);
      const b=high?.536+f*.391:(cypress?.17:pine?.395:.328)+f*(cypress?.715:pine?.548:.591);
      const len=rad*(pine?1.-f*.61:cypress?.74-.37*f:sin(PI*(f*.71+.19))*.88)*r(.67,1.13);
      const v=pt(b-.1),u=pt(b-.036,az-.14,len*.48),w=pt(b+r(.019,.072),az,len);
      if(dense){
        const kink=pt(b-.047,az+local(-.389,.27),len*.25);
        const vein=pt(b-.053,az+local(-.278,.113),len*.712);
        sweep([[...v,scale*.478],[...kink,scale*.358],[...u,scale*.274],
          [...vein,scale*.215],[...w,scale*.061]],scale*.29,wood,M.bark,6,2);
        detail(121,()=>{
          for(let a of [-1,1]){
            const angle=az+local(.36,.78)*a;
            const tip=pt(b+local(.008,.099),angle,len*local(.813,1.044));
            const mid=pt(b+local(-.059,.025),mix(angle,az,.371),len*.735);
            sweep([[...u,scale*.219],[...mid,scale*.136],[...tip,scale*.031]],scale*.112,wood,M.bark,4,2);
            const twig=pt(b+local(.064,.101),angle+a*.208,len*local(.581,.851));
            rod(mid,twig,scale*.086,wood,M.bark,4,scale*.021);
            if(detailed&&!will){
              const rule=()=>shoots(t,type);
              place(...twig,angle,()=>instance('boughs-'+t,h*.128,106,rule,38));
              place(...tip,-angle,()=>instance('boughs-'+t,h*.135,106,rule,38))
            }
            leafCard(twig,h*.102,h*(pine?.059:.105),half-angle,local(.347,1.374),type,leaves,.827,true);
            leafCard(tip,h*.116,h*(pine?.077:.122),half-angle,local(.447,1.21),type,leaves,.923,true)
          }
        })
      }else rod(v,w,scale*.31,wood,M.bark,4,scale*.065);
      const count=level>1?4:2;
      for(let k=0;k<count;k++){
        const dr=k*.633-.59;
        const p=pt(b+r(.04,.087),az+dr,len*r(.72,1.08));
        const l=(cypress?.31:pine?.348:.308)*h*r(.72,1.24);
        const c=tone(leaves,r(.805,1.113));
        const light=.71+.289*f;
        const a=r(.04,6.21),b1=r(.51,1.45);
        if(dense)foliage(p,l,a,b1,c,light);
        else leafCard(p,l,pine?l*.69:cypress?l*1.45:l,a,b1,type,c,light);
        if(level>1||k===1){
          const q=az+r(-.58,.58),v1=r(.158,1.398);
          leafCard(p,l*(dense?.441:.91),pine?l*(dense?.286:.51):l*(dense?.425:1),q,v1,type,c,light,dense);
        }
        if(will&&k<2){
          const p0=pt(b-.12,az+dr,len*1.112);
          leafCard(p0,l*.72,l*1.46,half-az-dr,1.46,53,tone(leaves,r(.89,1.17)),.86);
        }
      }
    }
    if(dense){
      // A low clump over the leader softens the transition into the canopy.
      const k=h*(cypress?.215:pine?.314:.255);
      for(let j=0;j<4;j++)foliage(pt(local(.864,.933),phase+j*1.594,rad*local(.061,.227)),
        k*local(.683,1.05),phase+j*1.49,local(.015,1.496),tone(leaves,local(.86,1.104)),.976)
    }
  }else{
    const wide=rad*2.08;
    cyl(x,y,z,.026*h,.53*h,wood,M.bark,4,.015*h);
    for(let j=0;j<5;j++){
      const az=j*.63+phase;
      leafCard(pt(.59+r(-.058,.061),az,r(0,rad*.28)),wide*r(.82,1.08),h*(cypress?.884:.759),az,r(.74,1.64),type,tone(leaves,r(.77,1.08)),.817);
    }
    leafCard(pt(.64),wide*1.113,wide,phase,.16,type,leaves,.89)
  }
}
// Small off-axis sprays conceal the edges of larger leaf clusters. One
// instanced module per species keeps an entire courtyard below a few draws.
function shoots(t,type){
  const q=rng(689043+t),slender=t===0||t===2;
  for(let i=0;i<14;i++){
    const a=2.411*i;
    const d=q(.096,.331),lift=q(-.14,.287);
    const x=sin(a)*d,z=cos(a)*d;
    const y=slender?lift*(t===0?.73:1.647):lift;
    const c=tone(shades[t],q(.812,1.235));
    const r=q(.201,.342);
    const b=q(.312,1.217)*(t===0?.773:1);
    leafCard([x,y,z],r,r*q(.77,1.224),half-a,b,type,c,.898+lift*.338);
    if(i%3===0)leafCard([x*.823,y+.061,z*.841],r*.72,r*.91,a+.13,q(.043,1.5),type,c,.941);
  }
}
function bank(){
  const both=[-1,1];
  for(let s of both)batch(()=>{
    const x=s*456.83;
    for(let i=0;i<80;i++){
      const z=-682+i*13.4+r(-1.6,1.6);
      if(abs(z-225)<34)continue;
      tree(x+r(-1,1),z,r(9,16),i%4?5:1,i%3===0?2:1)
    }
    for(let i=0;i<89;i++){
      const z=-630+i*11+r(-2,2);
      if(abs(z-224)<37||s<0&&abs(z+566)<26)continue;
      tree(s*r(352,362),z,r(7,14),i%7===0?1:2,1)
    }
    for(let i=0;i<25;i++){
      const x=s*(76+i*11.4)+r(-1,1);
      tree(x,389+r(1,11),r(11,14),i%3===0?1:5,1);
      tree(x,-723+r(-1,1),r(14,18),i%3?5:4,1)
    }
    for(let i=0;i<28;i++)tree(s*(87+i*9.5),-613+r(-1,1),r(9,18),i%4===0?1:0,1);
    for(let i=0;i<19;i++)tree(s*(118+i*12),r(302,313),r(8,15),i%4===0?1:2,1);
    // Willow boughs catch the sky around the northeast corner
    tree(s*452,-686.44,17.33,5,2);
    tree(s*398.9,-703.68,17.82,5,2);
    tree(s*451.89,-634.57,12.76,5,2);
    tree(s*344,-705.41,13.2,5,2);
    for(let i=0;i<32;i++){
      const q=43+i*10.34;
      tree(s*q,r(-643,-637),r(3.35,8.18),[0,2,7,4,0,2][i%6],1);
      if(i%3===0)tree(s*(q-2.6),-642.47,r(7,11.56),5,1);
      for(let j=0;j<4;j++)tree(s*(q+j*2.35),-644.34,r(1.81,4.5),[0,3,7,7][j],0)
    }
    for(let i=0;i<80;i++){
      const z=-619.4+i*11.74+r(-1.6,1.6);
      if(abs(z-225)<34)continue;
      tree(s*r(383,389),z,r(6.6,12.5),i%4?5:0,i<5?2:1);
      for(let k=0;k<4;k++)tree(s*r(387.47,391.64),z+k*2.54,r(2.3,5.5),k%2?7:0,0)
    }
  })
}
function palaceGardens(){
  const sides=[-1,1];
  for(let s of sides){
    batch(()=>{
      for(let i=0;i<30;i++){
        const z=174-i*11.74+r(-1.9,1.9);
        if(abs(z)<9||abs(z-84)<10||abs(z+110)<7)continue;
        tree(r(124,130)*s,z,r(9,16.1),i%5===1?1:i%4?2:0,1);
        if(i%4===0)tree(135.2*s,z-1,r(7,14),4,1);
      }
      for(let j=0;j<15;j++){
        tree(s*r(147,149),j*7.7+68,r(11,17),[0,2,2,1][j%4],1);
        if(j<12)tree(s*r(249,254),j*11.8+74,r(8,16),j%3===1?1:2,1)
      }
      for(let i=0;i<38;i++){
        const x=s*r(244,335),z=r(46,235);
        if(abs(z-148)>12)tree(x,z,r(8,18),[0,2,4,2,6,1][i%6],1)
      }
      for(let k=0;k<4;k++){
        const x=(93+7.82*k)*s;
        tree(x,r(215,218),r(10,14),k===2?1:0,k<2?2:1);
        tree(s*r(135,148),r(192,244),r(12,18),5,1);
      }
      for(let k=0;k<7;k++)tree(s*(130+k*27),r(248,251),r(7,14),k%2?0:1,1);
    });
    batch(()=>{
      for(let j=0;j<3;j++){
        for(let i=0;i<2;i++){
          const x=s*(99+i*55),z=-331-j*58.4;
          if(s===1&&j===0&&i===1){
            tree(x-13.59,z+15.756,r(7,12),4,1);
            tree(x+14.28,z+16.47,r(9,14),2,1);continue
          }
          tree(x+s*9.444,z+13.61,r(7,12),i===j?4:1,1);
          tree(x-s*10.08,z-11.014,r(9,14),2,1);
        }
      }
      for(let i=0;i<42;i++){
        const x=s*r(195,241);
        const z=r(-563,-202);
        if(x<0&&z> -286||x>0&&z> -295)continue;
        tree(x,z,r(6,16),[0,2,1,1,4,0,2][i%7],i%2)
      }
      for(let i=0;i<35;i++){
        const x=s*r(247,337),z=r(-581,-176);
        if(s<0&&z< -334&&abs(abs(x)-297)>17)tree(x,z,r(8,19),[0,1,4,2,2][i%5],i%3?1:0)
      }
      for(let i=0;i<24;i++)tree(s*r(80,s===1?238:271),r(-596,-472),r(7.5,13),i%5===2?1:2,1);
      for(let i=0;i<24;i++){
        const z=r(-206,55),x=s*r(136.7,341);
        if(x<0&&z<12||x>0&&x<242)continue;
        if(abs(abs(x)-190)<13||abs(abs(x)-297)<15||(x>242&&z< -39))continue;
        tree(x,z,r(8,16),[0,2,4,1,0][i%5],1)
      }
    })
  }
}
function shrub(x,z,h,species=6,y=.113){
  const c=tone(shades[species],r(.73,1.08));
  for(let j=0;j<6;j++){
    const a=2.41*j,w=r(.91,1.58)*h;
    leafCard([x+sin(a)*.34*h,y+r(.26,.64)*h,z+cos(a)*.364*h],w,h*1.24,a,r(.29,1.479),50,tone(c,.85+j*.043),.91,true)
  }
}
function marriedCypress(s){
  const x=s*2.799,z=-518.34,c=0x5c4235;
  tree(x,z,14.01,2,2,.034,true);
  // From each trunk, a long low bough bends over the path to meet its twin.
  const path=[[x,.04,z,.496],[x+s*.24,1.66,z-.223,.436],[x-s*.18,3.8,z+.138,.346],
    [1.777*s,4.723,z-.042,.236],[.761*s,5.057,z-.2*s,.197],[-.186*s,5.243,z+s*.231,.139],
    [-1.545*s,5.678,z-s*.243,.086],[-2.23*s,6.52,z-s*.538,.025]];
  sweep(path,.19,c,M.bark,13,4);
  for(let j=0;j<4;j++){
    const [x0,y0,z0,radius]=path[j+3];
    let A=j*2.401+s;
    const dx=1.42*sin(A),dz=1.35*cos(A);
    sweep([[x0,y0,z0,radius*.48],[x0+dx*.33,y0+.856,z0+dz*.43,.083],[x0+dx,y0+1.57,z0+dz,.029]],.072,c,M.bark,7,3);
    for(let i=0;i<8;i++){
      const a=i*1.1312,w=r(1.7,2.4);
      leafCard([x0+dx+.51*sin(a),y0+1.5+r(-.225,.942),z0+dz+.51*cos(a)],w,w*.913,a,.33+i*.17,51,tone(0x49603a,r(.72,1.18)),.848,true)
    }
  }
}
function imperialGarden(){
  for(let s of [-1,1]){
    batch(()=>{
      marriedCypress(s);
      // Raised beds on either side of the processional path. Keep a gap
      // between the mature pines for views of the gate and the hall beyond.
      for(let z of [-490,-505.48]){
        const ht=z===-490?16.7:14.8;
        tree(s*9.743,z+2.42,ht,s===1?0:2,2,.119,true);
        tree(s*14.19,z-.36,ht+1.74,z===-490?(s===1?1:0):2,2,.166);
        tree(s*18.16,z-2.65,r(9,12.41),z===-490?4:0,2,.141);
        tree(s*9.434,z-2.835,z===-490?12.49:14.39,z===-490?1:2,2,.122,true);
        for(let i=0;i<12;i++){
          const x=s*(7.87+i);
          shrub(x,z+4.37,r(.42,.82),7);shrub(x,z-4.37,r(.45,.846),6);
          if(i<8)shrub(7.5*s,z+3.45-i,r(.56,.99),i%4?7:4);
          if(i<7)shrub(10.98*s,z+2.379-i*.8,r(.66,1.279),i%3?7:3)
        }
        for(let i=0;i<15;i++)shrub(s*r(11.733,16.76),z+r(-2.51,2.5),r(.583,1.12),[7,6,3,7,7,4][i%6],.174)
      }
      for(const [x,z,h,t] of [
        [9.58,-516.46,15,0],[16.36,-524.23,11,2],[17.31,-534.72,13.51,0],
        [17.36,-543.54,12,2],[16.88,-551.54,12,1],[9.83,-528.16,7.14,2],
        [9.56,-478.39,11.38,0],[20.43,-478.93,13.56,2],[28.42,-479,13.18,1]
      ])tree(x*s,z,h,t,2);
    });
    batch(()=>{
      for(const [x,z,h,t] of [
        [27.67,-487.44,11.12,0],[36.17,-478.09,12.38,2],[45.9,-482.1,13.63,2],
        [49.4,-494.01,12.7,1],[40.02,-508.74,10.22,0],[38.714,-513.68,8.52,4],
        [29.03,-495.31,9.34,2],[27.06,-503.97,13.45,0],[26.33,-511,11.69,2],
        [30.74,-518.76,13.74,2],[27.68,-524.57,9.573,1],[35.27,-520.85,9.189,2],
        [43.76,-531.02,14.46,1],[60.357,-531.04,9.62,2],[64.89,-532,9.94,1],
        [63.92,-521.11,15,0],[62.51,-508.74,10.32,2],[32.9,-541.99,13.99,2],
        [37.16,-549.33,10.08,0],[43.466,-555.617,12,1],[27.89,-543.17,12,0],
        [18.5,-559.26,12.7,0],[21.03,-567.84,14.04,2],[63.61,-554.69,8.14,2]
      ])tree(s*x,z,h*r(.93,1.08),t,x<42?2:1);
      for(const z of [-491,-512,-529,-537,-552.56]){
        const x=s*(z<-531?30:35);
        for(let i=0;i<13;i++)shrub(x+r(-3.85,3.74),z+r(-1.88,1.7),r(.65,1.37),[7,6,3,6,2][i%5],.02)
      }
    })
  }
}
function skyline(){
  ridge(tree,shrub);
  hutongs(tree)
}
export function grow(){
  r=rng(2194);
  palaceGardens();
  r=rng(12414);scenicGardens();
  r=rng(875504);imperialGarden();
  r=rng(64889);bank();skyline();
  r=rng(17741);westernPlanting();
  r=rng(6092);easternPlanting()
}
// Historic courts have quite different planting patterns. Lay them out
// explicitly, keeping both the processional routes and roof silhouettes clear.
function scenicGardens(){
  const sides=[-1,1];
  function clump(x,z,height,t,q=2){
    tree(x,z,height,t,q,.012,t===0);
    const radius=height*(t===2?.162:.19);
    flat(x,.012,z,2*radius,1.815*radius,0x645840,M.moss);
    for(let i=0;i<16;i++){
      const a=i*2.412,p=radius*r(.41,.926);
      shrub(x+p*sin(a),z+p*.85*cos(a),r(.38,.866),[0,6,6,2,7,3][i%6],.021)
    }
  }
  for(const s of sides)batch(()=>{
    const x=s*199;
    for(const a of sides){
      clump(x+28.231*a,180.8,s===1?13.22:15.876,s===1?2:0);
      clump(x+27.734*a,191.776,s===1?10.46:12.333,s===1?1:2);
      clump(x+28.148*a,133.7,r(9,12.875),2);
      clump(x+31.842*a,118.55,r(9.7,14.774),s===a?0:1,1);
      clump(x+14.054*a,182.967,s===1?10.886:8.916,s===1?0:1);
      if(s===1){
        clump(x+23.17*a,85.135,a===1?11.354:10.85,a===1?2:1);
        tree(x+20.591*a,67.17,13.835,a===1?0:2,2);
        tree(x+17.948*a,87.213,a===1?7.409:10.612,a===1?4:0,2);
        for(let i=0;i<18;i++)shrub(x+a*r(16.632,20.617),r(95.991,98.786),r(.426,.842),[0,6,2,2,7,3][i%6]);
        for(let z of [60.91,67.11])tree(x+27.744*a,z,r(10,13),a===1?0:2,1)
      }else{
        clump(x+13.622*a,89.446,14.1,1);
        clump(x+30.189*a,83.37,16.53,0);
        tree(x+5.411*a,70.617,12.644,2,1)
      }
    }
  });
  batch(()=>{
    for(const s of sides){
      clump(-124.92+21.74*s,-244.652,s===1?10.6:12.1,s===1?2:0);
      tree(-124.92+s*14.963,-239.647,s===1?7.613:8.773,2,2);
      for(let x of [251.42,265.211])for(let i=0;i<4;i++){
        const z=[-372.51,-419.429,-468.917,-510.97][i];
        tree(x+1.121*s,z+4.352*s,r(10,15),[0,2,1][i%3],1);
        if(s===1)tree(x,z+3.717,r(7,11),i%2===0?0:2,1)
      }
      for(let z of [-356.312,-365.513,-467.746,-491.671])tree(287+10.516*s,z,r(8,12),2,1)
    }
  });
  batch(()=>{
    for(let s of sides){
      clump(296+s*22.066,-118.693,r(12,14),0);
      clump(296+s*29.181,-151.673,r(13.137,16),s===1?0:2);
      tree(296+24.275*s,-156.921,r(10,15),2,2);
      clump(296+s*31.874,-130.779,12.382,s===1?1:2);
      tree(296+31.515*s,-103.194,12.712,0,2);
      tree(296+24.284*s,-70.214,r(10.3,14),0,1);
      tree(296+15.348*s,-64.631,r(8,11),2,1);
      tree(296+30.823*s,-191.233,12.112,2,1);
      tree(296+31.466*s,-304.612,13.13,0,1);
      tree(296+31.421*s,-253.573,13.418,2,1)
    }
  })
}
function westernPlanting(){
  const X=-292.4;
  batch(()=>{
    for(const [x,z,h,k] of [
      [-20.11,-43.27,11.46,0],[-13.65,-40.11,15.4,2],[-9.6,-43.95,15.81,0],[-6.93,-33.16,7.52,6],
      [-18.38,-56.655,9.3,6],[-11.408,-61.34,13.63,2],[-7.46,-56.139,14.126,1],[9.95,-55.211,14.871,0],
      [16.199,-62.212,9.653,6],[20.63,-41.413,13.337,2],[6.682,-38.101,7.776,6],
      [-12.241,-23.669,9.118,6],[7.38,-29.64,9.731,1],[13.609,-15.571,8.713,2],[-16.618,-16.281,11.886,0],
      [-9.113,-90.483,14.912,0],[7.696,-92.574,13.988,0],[10.49,-80.624,8.871,6],[-10.693,-77.685,9.24,2],
      [12.613,-123.298,11.189,2],[-13.711,-120.693,12.436,2]
    ])tree(X+x,z,h,k,2,.021,k===0);
    for(const s of [-1,1]){
      for(let j=0;j<68;j++){
        const x=X+s*r(4.335,12.563),z=j%2?r(-43.681,-34.29):r(-65.121,-55.158);
        shrub(x,z,r(.384,1.26),[7,6,2,6,7,6,0,3][j%8],.011)
      }
      for(const z of [-75.842,-26.725])for(let j=0;j<45;j++){
        shrub(X+s*r(.079,2.765),z+r(-2.661,2.661),r(.308,.821),[6,6,6,7,6,0,6,3][j%8],1.018)
      }
    }
  });
  batch(()=>{
    for(const s of [-1,1]){
      tree(-243.6+s*23.682,-180.323,12.836,2,2);
      tree(-243.6+s*20.423,-235.167,14.431,s===1?0:1,1);
      tree(-243.6+s*27.92,-173.385,8.241,6,1);
      tree(-308.67+s*10.227,-187.379,10.122,2,1);
      tree(-308.67+s*13.518,-219.391,9.141,2,1);
    }
    for(const x of [-223,-200,-170,-150])for(const z of [-103,-73,-43,-15])
      tree(x+r(-6,6),z+r(-3,3),r(7,14),[1,2,2,6,0][Math.floor(r(0,5))],1)
  })
}
function easternPlanting(){
  batch(()=>{
    // Low eaves framing long parallel avenues. The centre of the arena
    // stays clear and the tree groups stop just short of the crossing.
    for(const s of [-1,1]){
      for(let j=0;j<7;j++){
        const z=6.01+j*7.044+r(-.59,1.261);
        tree(162.62+s*r(15.33,17.221),z,r(12,16),j%3===0?1:0,2);
        if(j%2)tree(162.62+s*r(21.156,23.01),z-1.833,r(8,12),2,1)
      }
      tree(162.62+s*23.611,-13.02,r(12,14),0,2);
      tree(162.62+s*23.963,-15.612,r(9,11),2,1);
      tree(204.27+s*26.427,-183.296,r(13,15.416),0,2);
      tree(204.27+s*27.467,-187.632,r(8,10),2,1);
      tree(204.27+s*26.193,-157.365,r(10,14),2,1);
      tree(204.27+s*30.061,-161.977,r(10,13),0,1);
      tree(204.27+s*25.391,-107.126,r(10,14),0,2)
    }
    for(let i=0;i<6;i++)tree(180.241+i*7.97,r(-111.219,-107.442),r(8,15.218),i%3===1?1:2,1);
    for(const [x,z,h,t] of [[198,-78,13.3,1],[202,-81,14.2,0],[209,-70,11.31,2],
      [205,-63.457,15,0],[191,-73.72,10,2],[235,-85.01,10.48,2],[229.35,-86.03,13,0],
      [139.67,-102.203,14,0],[164.625,-97.52,10,2],[165.61,-105.55,13.77,0],
      [138,-190.242,11,0],[156.831,-191.06,9.697,2],[148,-200.52,12.206,4]])tree(x,z,h,t,2);
  })
}
