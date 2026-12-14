import {PI,TAU,sin,cos,min,max,sqrt,abs,mix,triangle,hypot,unit,rng,pack,quad,batch,instance,detail,place,box,cyl,front,flat,rod,beam,sweep,lathe,ball,C,M,tone,block,pad,ao,plan,overhead,obstacle} from './masonry.js';
import {hall,wing,wall,lamp,dougong,lintel,column} from './halls.js';
import {roof,coping} from './roofs.js';
import {rail,stairs,terrace} from './terraces.js';
import {burner} from './furnishings.js';
import {mask} from './guardians.js';
const sides=[-1,1],half=PI*.5;
export const poolX=53.8,poolZ=-545.5,poolWidth=26,poolDepth=9.4;
export const ponds=[
  [-poolX,poolZ,poolWidth,poolDepth],[poolX,poolZ,poolWidth,poolDepth],[199,92.18,30.29,11.02],[-292.4,-49.87,24.38,6.967]
];
export function gardenPool(x,z){
  return ponds.some(([X,Z,w,d])=>abs(x-X)<w*.5&&abs(z-Z)<d*.5)
}
export function courtyard(x1,z1,x2,z2,surface){
  let patches=[[x1,z1,x2,z2]];
  for(const [x,z,w,d] of ponds){
    const l=x-w*.5,r=x+w*.5,n=z-d*.5,s=z+d*.5;
    patches=patches.flatMap(([a,b,c,e])=>l<a||r>c||n<b||s>e?[[a,b,c,e]]:[
      [a,b,c,n],[a,s,c,e],[a,n,l,s],[r,n,c,s]
    ])
  }
  for(const patch of patches)surface(...patch)
}
export const gateZ=-511.25;
export const hinge=1.821;
const spring=2.367,base=.67;
const stone=0xbcbab1,trim=0xc9c5b6;

function gateLeaf(sign){
  const k=sign===1?M.leafR:M.leafL;
  // Each half leaf has a curved top, nine rows of domed gilt bosses and
  // a heavy stile, all animated about the same vertical hinge.
  const R=hinge-.025;
  const panel=(p,q,z,c)=>{
    const y=x=>base+spring+sqrt(max(0,R*R-x*x))-.014;
    quad([p*sign,base,z],[q*sign,base,z],[q*sign,y(q),z],[p*sign,y(p),z],c,k,q-p,y(q)-base,.74,.98)
  };
  for(let i=0;i<18;i++){
    const a=R*i/18,b=R*(i+1)/18;
    panel(a,b,.009,0x8e2016);panel(a,b,-.138,0x711911);
  }
  for(const x of [.038,R-.039]){
    const h=spring+sqrt(max(0,R*R-x*x))-.03;
    box(x*sign,base,-.058,.061,h,.192,0x651e15,k)
  }
  for(let i=0;i<9;i++){
    const y=base+.23+.407*i;
    const distance=i===8?1.373:i===7?1.621:i===6?1.716:1.782;
    for(let j=0;j<9;j++){
      const x=sign*(j+.5)*distance/9;
      ball(x,y,.023,.049,.048,.045,0xe5ae42,k,7)
    }
    box(distance*.496*sign,y,-.149,distance*.984,.115,.104,0x74261d,k)
  }
  ball(sign*.235,base+1.436,.043,.115,.13,.084,0xd39844,k,10)
}
function tianyi(data){
  const w=8.32,d=4.54,h=5.63;
  batch(()=>place(0,0,gateZ,0,()=>{
    plan(0,0,w,d,1);ao(0,0,w,d,1);
    pad(0,base,0,w+3.46,d+2.42);
    box(0,.01,0,w+3.42,base-.009,d+2.44,C.stone,M.stone);
    stairs(0,d*.5+1.209,3.98,1.843,0,base,0,{s:.814,l:2});
    stairs(0,-d*.5-1.209,3.98,1.843,0,base,PI,{s:.814,l:2});
    for(const a of sides){
      const size=w/2-hinge;
      box(a*(hinge+size/2),base,0,size,h-base,d,stone,M.fort);
      block(a*(hinge+size/2),0,0,size,h,d);
      box(a*(hinge+size/2),base,0,size+.011,.399,d+.117,trim,M.stone);
      for(const s of sides){
        rail([a*1.939,base,s*3.24],[a*(w/2+1.662),base,s*3.24],.86,1)
      }
      rail([a*(w/2+1.65),base,-3.23],[a*(w/2+1.65),base,3.23],.84,1);
      const screenX=a*(w*.5+1.97);
      box(screenX,0,.03,3.979,3.876,1.11,0x90301e,M.plaster);
      block(screenX,0,.03,3.974,3.99,1.07);
      box(screenX,0,0,3.981,.701,1.49,C.block,M.stone);
      for(const z of [.629,-.629]){
        for(const y of [.66,3.27]){
          box(screenX,y,z,4.23,.335,.245,0x4a7b5d,M.wood);
          front(screenX,y+.031,z+.142,4.115,.273,C.paint,M.gilding,.7)
        }
        place(screenX,1.076,z,z>0?0:PI,()=>{
          front(0,0,.043,3.966,2.147,C.paint,M.craneTile,-a);
          const pts=[];
          for(let j=0;j<52;j++){
            const angle=TAU*j/52,r=1+.096*cos(4*angle);
            pts.push([r*1.342*cos(angle),1.075+r*.827*sin(angle),.063])
          }
          sweep(pts,.027,0xba7926,M.spine,5,1,true)
        })
      }
      place(screenX,0,.01,0,()=>coping(4.33,3.76,1.969,C.tile,.71));
      wall(14.532*a,0,12.747,0,3.64);
      wall(a*20.73,-8.12,16.20,half,3.63);
      wall(a*20.73,-31.37,22.58,half,3.63);

      lamp(a*7.47,2.857,.821,.714)
    }
    wall(0,-42.684,41.49,0,3.63);
    const crown=base+spring+hinge;
    box(0,crown,0,2*hinge,h-crown,d,stone,M.fort);
    const pt=(t,Z,r=hinge)=>[r*cos(t),base+spring+r*sin(t),Z];
    for(let i=0;i<30;i++){
      const a=i/30*PI,b=(i+1)/30*PI;
      // Behind each arched reveal is a taller rectangular pocket for the
      // turning doors. Keep the 1.82 m leaves completely inside this recess.
      const rear=-2.067,throat=.208;
      quad(pt(a,d/2),pt(a,throat),pt(b,throat),pt(b,d/2),stone,M.fort,d/2-throat,.182,.61);
      quad(pt(a,rear),pt(a,-d/2),pt(b,-d/2),pt(b,rear),stone,M.fort,.204,.182,.58);
      for(const depth of [throat,rear]){
        const p=pt(a,depth),q=pt(b,depth);
        quad(q,p,[p[0],crown,depth],[q[0],crown,depth],stone,M.fort,.224,.792,.68)
      }
      for(let s of sides){
        const z=s*d/2,Z=z+s*.014;
        const p=pt(a,z),q=pt(b,z);
        quad(q,p,[p[0],crown,z],[q[0],crown,z],stone,M.fort);
        quad(pt(b,Z),pt(a,Z),pt(a,Z,hinge+.324),pt(b,Z,hinge+.324),i%2?0xa9a89f:0xbab8ac,M.stone,.199,.342)
      }
    }
    overhead(0,0,0,w+.54,8.36,d+.62);
    box(0,h,0,w+.249,.898,d+.33,C.jade,M.wood);
    for(let s of sides)place(0,0,0,s===1?0:PI,()=>{
      front(0,h+.011,d*.5+.186,w+.247,.571,C.paint,M.greenBeam,2);
      for(let j=0;j<=18;j++){
        const x=(j/18-.5)*8.57;
        box(x,h+.543,d/2+.189,.216,.263,.57,0x326653,M.wood);
        box(x,h+.794,d/2+.38,.291,.172,.71,C.jade,M.wood)
      }
    });
    box(0,h-.084,d*.5+.632,1.31,.98,.14,C.brass,M.gold);
    front(0,h-.075,d*.5+.718,1.288,.957,C.paint,M.overhead+2);
    roof(10.47,6.71,h+1.064,1.467,{level:2,form:'gable',beasts:5,scale:.416});
  }));
  const at=data.chunks.length;
  batch(()=>place(0,0,gateZ,0,()=>{
    gateLeaf(-1);gateLeaf(1)
  }));
  for(const part of data.chunks.slice(at)){
    part.userData.gate=true;part.geometry.boundingSphere.radius+=4.2
  }
}
function xiezhi(){
  const c=0x9b6828,g=0xe6b94a,K=M.vermeil;
  box(0,0,0,1.392,.23,1.93,C.stone,M.stone);
  box(0,.23,0,1.24,.43,1.746,C.rail,M.marble);
  box(0,.66,0,1.45,.14,1.961,C.stone,M.marble);
  ball(0,1.256,-.121,.427,.505,.693,c,K,12);
  ball(0,1.76,.161,.416,.617,.375,c,K,11);
  for(const a of sides){
    ball(.346*a,1.149,-.443,.242,.337,.385,c,K,11);
    sweep([[a*.289,1.768,.226,.183],[a*.339,1.311,.439,.138],[a*.4,.916,.649,.108]],.121,c,K,10,3);
    for(let i=0;i<5;i++)ball(a*.374,1.218-.067*i,.493+.048*i,.14,.075,.169,i%2?g:c,K,9);
    for(let j=-1;j<2;j++)ball(a*.397+j*.103,.859,.76,.072,.077,.142,c,K,8);
    for(let j=0;j<7;j++){
      const z=.09-j*.113;
      sweep([[a*.139,1.348,z,.114],[a*.211,1.549,z-.039,.087],[a*.269,1.77,z+.016,.041],[a*.227,1.851,z-.047,.005]],.092,g,K,6,2)
    }
  }
  place(0,2.19,.417,0,()=>mask(.509,c,K,false));
  sweep([[0,2.441,.67,.085],[0,2.641,.62,.057],[0,2.853,.441,.004]],.067,g,K,8,2)
}
function roundPavilion(x,z){
  // Square platform and eaves below the round upper tier at Wanchun/Qianqiu.
  place(x,0,z,0,()=>{
    const r=3.426;
    plan(0,0,12.78,12.78,1);ao(0,0,12,12,1);
    overhead(0,0,0,14.18,13.43,14.18);
    box(0,.01,0,10.38,.713,10.38,C.stone,M.stone);
    box(0,.72,0,10.64,.113,10.64,C.stone,M.marble);
    pad(0,.832,0,10.58,10.58);
    block(0,0,0,7.99,7.57,7.99);
    box(0,.826,0,7.953,3.98,7.953,0x732119,M.wood);
    for(let i=0;i<4;i++)place(0,0,0,i*half,()=>{
      box(0,.02,5.183,5.768,.811,2.025,C.stone,M.stone);
      pad(0,.832,5.186,5.761,2.026);
      stairs(0,6.17,3.84,1.94,0,.835,0,{s:.7,l:1});
      box(0,.832,4.676,4.15,3.646,1.68,C.cinnabar,M.wood);
      block(0,.83,4.676,4.15,3.76,1.68);
      front(0,.98,5.544,4.092,3.026,C.paint,M.lightDoor);
      front(0,3.99,5.551,4.49,.54,C.paint,M.painted,1);
      box(0,4.459,5.62,4.51,.19,.47,C.jade,M.wood);
      front(0,.951,3.991,7.86,.89,C.paint,M.hexFrieze,4);
      front(0,1.846,4.011,7.86,2.208,C.paint,M.fretwork,4);
      front(0,4.05,4.064,8.17,.515,C.paint,M.greenBeam,2);
      for(const a of sides){
        rail([a*1.939,.83,6.054],[a*2.744,.83,6.054],.73,1);
        rail([a*2.744,.83,6.054],[a*2.744,.83,5.106],.73,1);
        rail([a*2.744,.83,5.106],[a*5.106,.83,5.106],.73,1);
        place(a*2.109,0,4.713,a*half,()=>{
          front(0,.96,.004,1.55,.873,C.paint,M.hexFrieze);
          front(0,1.839,.004,1.55,2.15,C.paint,M.fretwork);
          front(0,4,.004,1.55,.552,C.paint,M.greenBeam,.5)
        });
        for(let [x,z] of [[2.153,5.553],[2.149,4.128],[4.024,4.024]]){
          cyl(a*x,.8,z,.173,4.087,C.post,M.column,12);
          cyl(a*x,.83,z,.254,.123,C.bright,M.marble,12);
          if(x<3)cyl(a*x,4.09,z,.194,.374,C.jade,M.wood,8);
        }
        lamp(a*1.578,3.547,5.745,.693)
      }
      detail(158,()=>{
        for(let j=0;j<7;j++){
          dougong((j-3)*.715,4.459,5.615,.419,j%3===0);
          if(Math.abs(j-3)>1)dougong((j-3)*1.334,4.397,4.037,.465,true)
        }
      });
      place(0,0,4.973,0,()=>roof(6.11,4.517,4.951,1.434,{level:1,form:'hip',color:C.tile,beasts:3,scale:.317}))
    });
    roof(10.88,10.88,4.91,1.529,{level:1,color:C.tile,skirt:3.245,beasts:3,scale:.39});
    cyl(0,4.5,0,r-.11,3.47,0x593024,M.wood,32);
    const P=(angle,r,y)=>[sin(angle)*r,y,cos(angle)*r];
    for(let j=0;j<24;j++){
      const a=j*TAU/24,b=(j+1)*TAU/24;
      for(let [y,h,art,u] of [[5.37,.96,M.greenBeam,.35],[6.329,.82,M.painted,.407],[7.156,.476,M.gilding,.41]]){
        quad(P(a,r,y),P(b,r,y),P(b,r,y+h),P(a,r,y+h),C.paint,art,u,1,.824,.74,j*u)
      }
      if(j%2===0)cyl(...P(a,r+.034,5.83),.124,2.14,C.post,M.column,10);
      detail(138,()=>{
        for(let l=0;l<2;l++)place(0,0,0,a+(b-a)*l*.5,()=>{
          dougong(0,7.146,r+.058,.528,true);
          beam([0,7.589,r],[0,7.673,5.042],.17,.166,C.post,M.wood);
          box(0,7.729,4.62,.175,.1,.713,C.jade,M.wood)
        })
      })
    }
    const y=7.915,large=5.238,top=.221,h=4.013,n=140;
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n;
      const p=(a,t)=>P(a,mix(large,top,t),y+h*(.347*t+.653*t*t));
      for(let l=0;l<12;l++){
        const t=l/12,T=(l+1)/12;
        quad(p(a,t),p(b,t),p(b,T),p(a,T),tone(C.tile,.967+.036*sin(i)),M.tile,1,1.58,1,1,i,1.58*l)
      }
      quad(P(a,large,y-.178),P(b,large,y-.178),p(b,0),p(a,0),C.edge,M.eaves,.125,1,1,1,.125*i);
      detail(46,()=>{
        const path=[];
        for(let j=0;j<=12;j++){
          const t=j/12;
          path.push([...p(a,t),.067*(1-.921*t)])
        }
        sweep(path,.054,i%3===0?0xe39c38:0xeead46,M.spine,5,1)
      })
    }
    cyl(0,y-.252,0,large-.019,.112,0x6a2a1e,M.wood,72);
    lathe(0,11.82,0,[[0,.451],[.176,.482],[.256,.29],[.482,.347],[.726,.241],[.82,.152]],0x285e70,M.spine,24);
    lathe(0,12.58,0,[[0,.383],[.054,.552],[.134,.56],[.268,.305],[.484,.167],[.557,.207],[.865,.015]],C.gold,M.gold,24);
    detail(107,()=>{for(let j=0;j<16;j++)ball(...P(j*TAU/16,.53,12.594),.058,.136,.056,C.gold,M.gold,7)})
  })
}
function wellPavilion(x,z){
  place(x,0,z,0,()=>{
    plan(0,0,3.711,3.711);
    box(0,.05,0,3.421,.36,3.421,C.stone,M.stone);
    pad(0,.408,0,3.421,3.421);
    overhead(0,0,0,4.661,5.73,4.661);
    lathe(0,.418,0,[[0,.711],[.134,.733],[.31,.641],[.54,.603],[.62,.724],[.73,.69]],C.stone,M.marble,8);
    cyl(0,1.142,0,.723,.089,C.block,M.marble,8);
    obstacle(0,.41,0,1.21,1.21);
    for(let j=0;j<4;j++)place(0,0,0,half*j,()=>{
      cyl(.972,.42,.972,.142,3.077,C.post,M.column,12);
      lathe(.972,.42,.972,[[0,.212],[.146,.24],[.266,.151]],C.bright,M.marble,12);
      box(0,3.127,1.011,2.096,.386,.239,C.jade,M.wood);
      front(0,3.127,1.135,2.091,.39,C.paint,M.greenBeam);
      if(j!==0)rail([-1.336,.41,1.336],[1.336,.41,1.336],.766,1);
      else stairs(0,1.708,2.464,.923,0,.419,0,{s:.62,l:1,rails:false})
    });
    roof(4.326,4.326,3.611,1.353,{level:1,form:'lu',beasts:2,scale:.268});
  })
}
function waterPavilion(x,z){
  // Fubi and Chengrui are open square pavilions on single-arch bridges.
  place(x,0,z,0,()=>{
    const r=poolDepth/2,W=poolWidth/2,deck=1.145;
    plan(0,0,11.44,11.44);ao(0,0,9.43,10);
    overhead(0,0,0,11.91,12.432,12.6);
    overhead(0,0,6.102,8.478,8.83,6.763);
    for(const a of sides){
      box(a*(W+.146),-1.771,0,.316,1.936,2*r+.539,C.block,M.stone);
      rail([a*W,0,-r],[a*W,0,r],.693,1);
      box(0,-1.761,a*(r+.138),W*2,1.839,.342,C.block,M.stone);
      for(const b of sides){
        rail([a*4.723,0,b*r],[a*W,0,b*r],.69,1)
      }
    }
    const arch=t=>[r*t,.809-1.894*t*t-.402*t**4];
    for(let i=0;i<32;i++){
      const [a,y]=arch(i/16-1),[b,Y]=arch((i+1)/16-1);
      quad([-4.689,y,a],[4.689,y,a],[4.689,Y,b],[-4.689,Y,b],C.lead,M.stone,9.379,.366,.49);
      for(let s of sides){
        const x=s*4.689;
        quad([x,y,a],[x,Y,b],[x,1.031,b],[x,1.031,a],C.block,M.stone,b-a,1.011-y,.68,.99,a);
        quad([x+s*.018,y,a],[x+s*.018,Y,b],[x+s*.018,Y+.219,b],[x+s*.018,y+.219,a],i%2?C.stone:C.block,M.marble)
      }
    }
    for(const a of sides)box(0,-1.701,a*(r-.076),9.419,2.788,.177,C.block,M.stone);
    box(0,.977,0,9.74,.168,9.689,C.stone,M.slab);
    pad(0,deck,0,9.76,9.698);
    box(0,.031,6.491,6.37,deck-.031,3.333,C.stone,M.stone);
    pad(0,deck,6.491,6.379,3.34);
    stairs(0,8.157,4.822,2.973,0,deck,0,{s:.78,l:1});
    stairs(0,-4.846,4.822,2.853,0,deck,PI,{s:.78,l:1});
    for(let a of sides){
      rail([a*4.694,deck,-4.67],[a*4.694,deck,4.733],.663,1);
      rail([a*4.694,deck,-4.67],[a*2.412,deck,-4.67],.663,1);
      rail([a*4.694,deck,4.689],[a*3.038,deck,4.689],.663,1);
      rail([a*3.038,deck,4.689],[a*3.038,deck,7.991],.663,1)
    }
    place(0,deck,0,0,()=>{
      box(0,3.658,0,8.163,.949,8.17,C.umber,M.wood);
      flat(0,3.639,0,8.01,8.01,C.paint,M.ceiling,4,4);
      for(let j=0;j<4;j++)place(0,0,0,j*half,()=>{
        for(let q=0;q<3;q++)column(8*q/3-4,4,4.145,.466,1);
        lintel(8,4.612,4,3,.478,1,false);
        for(let a of sides){
          box(a*2.612,3.019,4,2.51,.509,.139,C.umber,M.wood);
          front(a*2.612,3.059,4.094,2.51,.441,C.paint,M.fretwork);
          if(j!==0)box(a*2.65,.385,4,2.462,.135,.389,C.cinnabar,M.wood)
        }
      });
      roof(11.426,11.426,4.615,5.183,{level:1,form:'spire',color:0x357657,edge:C.tile,beasts:4,scale:.548});
      for(let a of sides){
        column(a*2.681,7.541,4.134,.461,1);
        lamp(a*2.079,2.851,7.628,.746)
      }
      lintel(5.42,4.373,7.541,3,.467,1,false);
      box(0,3.396,5.816,5.476,.974,3.608,C.umber,M.wood);
      flat(0,3.375,5.841,5.425,3.564,C.paint,M.ceiling,3,2);
      for(const a of sides)place(a*2.744,0,5.868,a*half,()=>{
        front(0,3.426,.016,3.516,.721,C.paint,M.greenBeam)
      });
      place(0,0,6.491,0,()=>roof(8.43,5.832,4.358,2.177,{level:1,form:'gable',color:0x337352,edge:C.tile,beasts:3,scale:.424}))
    })
  })
}
function rockery(x,y,z,w,h,d,r){
  const az=r(0,6.28);
  place(x,y,z,az,()=>{
    const slices=11,levels=9;
    const cells=[];
    for(let j=0;j<=levels;j++){
      const t=j/levels;
      const s=.5+.62*sin(PI*t*.889)-.957*t**6;
      for(let i=0;i<slices;i++){
        const p=i*TAU/slices;
        const k=s*(.87+.16*cos(p*5+2*t)+.21*sin(p*3+9*t)+r(-.146,.146));
        const X=w*(sin(p)*k+.168*cos(t*5.49)),Z=d*(cos(p)*k+.122*sin(t*7.21));
        const Y=h*(t+r(-.06,.049)-.041);
        cells.push([X,Y,Z]);
      }
    }
    const at=(i,j)=>cells[j*slices+(i%slices)];
    for(let i=0;i<slices;i++){
      triangle(at(i,levels),at(i+1,levels),[.123*w,h,.095*d],0x7d7568,M.rock);
      for(let j=0;j<levels;j++){
        const c=tone(0x736c5c,.89+.18*j/levels+r(-.08,.071));
        quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),c,M.rock,.42,.315,.84,.964)
      }
    }
    obstacle(0,0,0,w*1.52,d*1.56)
  })
}
export function gardenStone(x,z,s,random){
  for(let j=0;j<7;j++){
    const a=j*2.512;
    rockery(x+sin(a)*s*1.754,-.036,z+cos(a)*s*1.174,s*random(.51,1.1),s*random(.96,3.014),s*random(.65,1.13),random)
  }
}
function beds(x,z,w,d){
  flat(x,w<8?.166:.088,z,w,d,0x5d5636,M.moss);
  for(const a of sides){
    box(x,.04,z+a*d/2,w+.318,.37,.31,C.stone,M.marble);
    box(x+a*w/2,.04,z,.307,.37,d,C.stone,M.marble)
  }
  obstacle(x,.01,z,w+.285,d+.281)
}
export function garden(data){
  const random=rng(411);
  tianyi(data);
  batch(()=>{
    courtyard(-71.5,-573.5,71.5,-468.5,(x,z,X,Z)=>{
      flat((x+X)/2,-.009,(z+Z)/2,X-x,Z-z,0x8c8672,M.gravel)
    });
    flat(0,.023,-518,7.72,89,0xcac1b1,M.slab);
    flat(0,.058,-491.2,1.715,38.2,0xded3ba,M.slab);
    for(let s of sides){
      flat(s*2.554,.065,-490,1.231,34.49,0xaba598,M.slab);
      flat(s*2.167,.071,-490,.216,34.49,0xebe4d7,M.marble);
      flat(s*2.351,.072,-490,.071,34.49,0xe2dcca,M.marble)
    }
    for(let i=0;i<80;i++){
      const z=-474-i*.395;
      box(0,.054,z,1.709,.021,.365,i%2?0xcfc5b2:0xc2bcae,M.marble)
    }
    for(let z of [-483.9,-498.1,-523.31,-559])flat(0,.03,z,139.61,4.073,0xb7a990,M.pebble);
    for(let s of sides){
      for(let x of [4.1,23.61,38.813])flat(s*x,.026,-520,3.1,97,0xac9f87,M.pebble);
      for(let z of [-490,-505.48]){
        beds(s*13.8,z,13.89,10.06);
        beds(s*13.8,z,6.73,5.91)
      }
      wall(s*43,-573,56.11,0,5.61);
      for(let j of [-535.24,-552.16])flat(s*45.53,.042,j,48,3.14,C.block,M.slab);
      place(s*4.867,0,-502.843,-s*.208,xiezhi);
      place(s*4.867,0,-502.843,0,()=>{
        obstacle(0,0,0,2.832,3.38);
        // Dark, narrow railings leave the pair of gilded xiezhi visible.
        box(0,.068,0,2.97,.1,3.69,C.stone,M.marble);
        for(let side=0;side<4;side++)place(0,0,0,half*side,()=>{
          const w=side%2?3.46:2.732,edge=side%2?1.366:1.73;
          const iron=0x272728;
          for(let y of [.23,.923,1.013])box(0,y,edge,w,.047,.061,iron,M.bronze);
          for(let i=0;i<18;i++)cyl((i/18-.5)*w,.208,edge,.014,.752,iron,M.bronze,5);
          for(let x of [-w/2,0]){
            box(x,.16,edge,.118,.975,.118,iron,M.bronze);
            ball(x,1.148,edge,.082,.093,.083,C.brass,M.gold,9);
            box(x,.149,edge,.16,.096,.16,iron,M.bronze)
          }
        })
      });
      for(let z of [-537,-552.56]){
        gardenStone(s*30,z,1.25,random)
      }
      for(let z of [-491,-512,-529])gardenStone(s*35,z,random(.84,1.4),random);
      wing(s*61.69,-489.2,16.333,8.728,-s*half,{high:s<0,kind:1});
      wing(s*54,-563.2,26.017,7.754,0,{kind:1});
      waterPavilion(s*poolX,poolZ);
      roundPavilion(s*53.36,-518.87);
      wellPavilion(s*30.4,-510.72);
      for(let z of [-519.67,-527.27])burner(s*12.98,0,z,.92)
    }
    // A viewing pavilion on the piled hill, facing a taller western gallery.
    for(let j=0;j<43;j++){
      const a=2.403*j,p=8.54*sqrt(j/43);
      rockery(32.01+sin(a)*p,-.234,-562.21+cos(a)*p,random(1.51,2.91),10.02-p*.719+random(-1,1.39),random(1.65,2.775),random)
    }
    block(32.11,.02,-562.3,17.4,9,16.41);
    hall(32.11,-562.3,5.82,5.65,7.67,{y:8.97,style:'spire',base:.582,l:1,n:3,m:3,lit:true,s:.482});
    hall(-31.89,-558.82,14.711,8.243,14.56,{double:true,style:'gable',l:1,lit:true,n:5,m:3,s:.661});
    hall(0,-572.2,22.07,11.76,13.41,{l:1,double:true,n:5,m:3,style:'gable',through:true,gate:true,base:.423});
    terrace(0,-541.6,26.7,21.65,1.27,{cuts:[[0,6]],ramp:3.05,l:1});
    hall(0,-542.41,22.16,12.31,14.06,{y:1.28,l:1,n:5,m:3,style:'lu',double:true,lit:true,name:'钦安殿'});
    stairs(0,-537.74+2.571,5.354,1.6,1.27,.68,0,{rails:false});
    burner(0,.069,-494.38,.997)
  })
}
