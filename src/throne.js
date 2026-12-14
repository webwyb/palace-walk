import {PI,TAU,sin,cos,abs,place,detail,box,cyl,rod,beam,lathe,ball,front,flat,ring,sweep,C,M,tone} from './masonry.js';

import {screen,throne} from './seat.js';
const sides=[-1,1];
const bronze=0x9e7139,wood=0x64301a,bright=0xe1ac5c,ebony=0x3c2016;

// The dais is a separate set of carved rails, mouldings, stairs and gilt
// furniture. All dimensions below are relative to the polished brick floor.
function platform(){
  const width=6.76;
  for(let [y,h,off,c] of [[0,.21,.14,wood],[.21,.13,.09,bronze],[.34,.19,0,wood],[.51,.163,-.18,bronze],[.66,.794,-.26,ebony],[1.45,.14,-.12,bronze],[1.59,.18,-.038,wood],[1.77,.16,.07,bronze],[1.93,.097,.15,wood]]){
    box(0,y,-.374,width+off,h,5.63+off,c,M.wood,.95,false)
  }
  for(const a of sides){
    front(a*2.39,.68,2.321,1.66,.77,C.paint,M.filigree,2);
    for(let i=0;i<11;i++)ball(a*(1.421+i*.172),1.672,2.432,.087,.103,.08,bronze,M.gold,6);
    for(let i=0;i<=7;i++){
      const z=2.42-i*.812;
      lathe(3.35*a,2.01,z,[[0,.087],[.09,.092],[.21,.038],[.48,.052],[.51,.068],[.58,.04]],bronze,M.gold,7)
    }
    for(let j of [2.223,2.489])rod([3.35*a,j,-3.18],[3.35*a,j,2.41],.035,bronze,M.gold,7);
    for(let i=0;i<5;i++){
      const x=a*(1.45+i*.476);
      cyl(x,2,2.445,.061,.55,wood,M.wood,7);ball(x,2.53,2.445,.071,.089,.073,bright,M.gold,7)
    }
    rod([a*1.45,2.445,2.445],[a*3.35,2.445,2.445],.046,bronze,M.gold,8)
  }
  for(const angle of [0,-PI*.5,PI*.5])place(0,0,-.374,angle,()=>{
    const z=angle?3.39:2.86,w=angle?1.75:2.62,d=angle?2.36:2.58;
    for(let i=0;i<9;i++){
      const h=2.03/9,t=z+d*(1-i/9);
      box(0,0,t-d/18,w,h*(i+1),d/8.9,wood,M.wood,.92,false);
      front(0,h*i,t+.01,w*.69,h,0x9c261d,M.wood);
      flat(0,h*(i+1)+.009,t-d/18,w*.69,d/9,0xb33321,M.wood)
    }
    for(let k of sides){
      const x=k*w*.5;
      const at=t=>[x,2.033*t+.207*sin(t*PI),z+d*(1-t)];
      let last;
      for(let j=0;j<=8;j++){
        const p=at(j/8),a=[x,p[1]+.5,p[2]];
        if(j>0){
          beam(last[0],p,.128,.211,bronze,M.wood);
          rod(last[1],a,.052,bronze,M.gold,8)
        }
        cyl(...p,.046,.53,wood,M.wood,8);
        ball(...a,.066,.094,.069,bright,M.gold,6);
        last=[p,a]
      }
    }
  });
  // A red runner with silk brocade edges.
  flat(0,.039,8.65,2.383,7.44,0x972d1c,M.wood);
  for(let k of sides)flat(k*1.08,.044,8.65,.21,7.421,C.paint,M.gilding,.53,10)
}
function censer(x,y,z){
  place(x,y,z,0,()=>{
    for(let j=0;j<4;j++){
      const p=[.276*sin(j*PI*.5),0,.278*cos(j*PI*.5)];
      rod(p,[p[0]*.67,1.16,p[2]*.67],.044,wood,M.wood,6,.062);
    }
    for(const k of [.1,.91,1.07])cyl(0,k,0,k>1?.422:.268,.12,k>1?bronze:wood,M.gold,8);
    lathe(0,1.186,0,[[0,.212],[.081,.265],[.19,.25],[.217,.361],[.373,.412],[.59,.394],[.695,.261],[.74,.248],[.8,.321],[.89,.224],[.97,.041]],C.paint,M.enamel,17);
    for(let a of sides){
      rod([a*.344,1.62,0],[a*.523,1.977,0],.033,bright,M.gold,7);
      rod([a*.52,1.969,0],[a*.297,1.96,0],.027,bright,M.gold,7)
    }
    for(let [k,r] of [[.06,.273],[.217,.369],[.68,.289],[.801,.34]])cyl(0,k+1.18,0,r,.032,bright,M.gold,14);
    ball(0,2.145,0,.112,.104,.112,bright,M.gold,8)
  })
}
// Enamel crane with folded wings and fine gold cloisons.
function courtCrane(){
  const ivory=0xefe3c1,black=0x27211c,jade=0x2d594d,k=M.gold;
  lathe(0,0,0,[[0,.337],[.049,.356],[.088,.287],[.148,.237],[.192,.299],[.214,.238],[.241,.226]],jade,M.bronze,17);
  for(const [h,r] of [[.031,.355],[.159,.256],[.205,.284]])
    ring([0,h,0],[r,0,0],[0,0,r],.013,bronze,k,17,5);
  for(const a of sides){
    const x=a*.094,z=.047*a;
    sweep([[x,.213,z,.026],[x,.573,z-.045,.017],[x,.611,z-.051,.027],[x,.804,z,.024],[x,1.083,z+.059,.06]],.024,bronze,k,8,2);
    ball(x,.612,z-.048,.033,.031,.042,bright,k,7);
    for(let i=-1;i<=1;i++)sweep([[x,.233,z],[x+.043*i,.248,z+.091],[x+.099*i,.228,z+.166]],.011,bronze,k,5,3);
  }
  ball(0,1.071,0,.175,.21,.389,ivory,k,15);
  sweep([[0,.974,-.48,.014],[0,1.074,-.218,.141],[0,1.093,.138,.189],[0,1.209,.271,.134],
    [0,1.351,.324,.078],[0,1.576,.293,.059],[0,1.771,.239,.062],[0,1.939,.272,.059],[0,2.018,.378,.071]],.071,ivory,k,12,4);
  for(const a of sides){
    ball(a*.156,1.097,-.039,.091,.153,.273,ivory,k,11);
    for(let i=0;i<11;i++){
      const u=i/10,h=1.211-.218*u,l=.166+.064*sin(u*PI),Y=1.014-.212*u;
      const path=[[.114*a,h,.194,.013],[l*a,h+.011,.042,.024],[a*(l+.008),h-.059,-.203,.031],[a*.163,Y+.086,-.36,.029],[a*(.09+.05*u),Y-.051,-.523+.179*u,.006]];
      sweep(path,.021,i>6?black:tone(ivory,.923+.054*(i%2)),k,7,3);
      if(i%2)sweep(path.map(([x,y,z])=>[x+a*.019,y+.006,z]),.0046,bronze,k,5,3)
    }
    sweep([[a*.036,1.231,.372,.014],[a*.043,1.431,.373,.027],[a*.042,1.693,.323,.022],
      [a*.054,1.863,.305,.021],[a*.071,1.957,.324,.031],[a*.081,2.024,.381,.02]],.021,black,k,7,3);
  }
  ball(0,2.033,.368,.095,.096,.139,ivory,k,12);
  ball(0,2.107,.369,.073,.041,.09,0xcc4428,k,10);
  for(const a of sides){
    ball(.082*a,2.058,.399,.017,.024,.021,bronze,k,9);
    ball(.094*a,2.059,.401,.011,.014,.013,black,k,8)
  }
  rod([0,2.055,.454],[0,2.079,.807],.042,bright,k,10,.002);
  rod([0,2.015,.454],[0,2.056,.795],.034,bronze,k,9,.002)
}
function ornaments(){
  for(const s of sides){
    censer(s*2.042,.035,3.396);
    place(s*2.262,2.029,.132,-s*1.103,courtCrane);
    place(s*2.96,2.025,1.76,0,()=>{
      lathe(0,0,0,[[0,.29],[.1,.29],[.22,.202],[.334,.267],[1.443,.242],[1.5,.28],[1.6,.211],[1.96,.144],[2.12,.048]],C.paint,M.enamel,11);
      for(const y of [.16,.34,1.46,1.56,1.61])cyl(0,y,0,.285,.068,bronze,M.gold,12);
      ball(0,2.125,0,.104,.155,.106,bright,M.gold,7)
    })
  }
}
function caisson(){
  const y=11.976;
  for(let i=0;i<5;i++){
    const r=3.6-i*.512;
    const n=i<1?4:8;
    const p=a=>[r*sin(a+PI/n),y-.82+i*.32,r*cos(a+PI/n)];
    for(let j=0;j<n;j++){
      const a=p(j*TAU/n),b=p((j+1)*TAU/n);
      beam(a,b,.621,.377,0x326553,M.wood);
      beam([a[0],a[1]-.103,a[2]],[b[0],b[1]-.103,b[2]],.722,.135,bronze,M.gold)
    }
  }
  flat(0,12.915,0,3.71,3.727,C.paint,M.ceiling);
  rod([0,11.02,0],[0,12.93,0],.066,bronze,M.gold,8);
  ball(0,10.96,0,.35,.343,.35,0xd0cec1,M.gold,15)
}
export function throneRoom(W,D,h,s,span){
  // The outer wall is interrupted at three bays, so daylight and shadow
  // can travel through the real entrance. The ceiling rises above the eaves.
  const gap=3*span;
  for(const a of sides){
    box(a*(W+gap)/4,0,D*.5-.127,(W-gap)/2,h+.13,.254,C.plaster,M.plaster,.94,false);
    box(a*(W*.5-.172),0,0,.344,h+.35,D,C.plaster,M.plaster,.92,false);
    box(a*(W+gap)/4,0,D*.5-.149,(W-gap)/2,.72,.323,0x644331,M.stone,.86,false);
    box(a*(W*.5-.138),0,0,.324,.723,D+.04,0x644331,M.stone,.86,false);
  }
  box(0,0,-D*.5+.116,W,h+.35,.232,C.plaster,M.plaster,.86,false);

  // Side-beams of the outer covered walkway, under the first roof.
  for(let a of sides){
    box(0,h-2.141,a*(D*.5+1.72),W+7.13,2.36,3.71,C.under,M.wood);
    box(a*(W*.5+1.66),h-2.14,0,3.61,2.36,D+.25,C.under,M.wood)
  }
  box(0,h-2.27,D*.5-.234,W,2.658,.42,C.umber,M.wood);
  // Dark floor, back windows and columns remain visible at court distances.
  flat(0,.016,0,W-.27,D-.27,0x443832,M.slab);
  front(0,.12,-D/2+.24,W-.46,7.45,C.paint,M.window,9);
  for(const side of sides){
    for(let j=0;j<4;j++){
      const x=side*(8.274+j*5.478);
      for(let z of [8.78,2.665,-3.85,-10.18]){
        cyl(x,0,z,.51,12.3,0xba3121,M.column,12,.491);
        cyl(x,0,z,.66,.29,0x766350,M.stone,12)
      }
    }
    for(const z of [-8.87,-2.61,3.98]){
      const x=side*3.972;
      cyl(x,0,z,.51,11.18,C.paint,M.pillar,25,.505,.72,.91);
      lathe(x,0,z,[[0,.657],[.131,.68],[.222,.6],[.26,.621],[.352,.492]],bronze,M.gold,15);
      for(let y of [.38,8.9,9.24,10.56])cyl(x,y,z,.545,.057,bright,M.gold,20)
    }
    box(side*3.972,.841,4.534,1.012,7.5,.142,ebony,M.wood);
    front(side*3.972,.841,4.613,.997,7.5,C.paint,side<0?M.coupletL:M.coupletR)
  }
  box(0,6.324,4.26,6.811,2.794,.224,ebony,M.wood);
  front(0,6.35,4.399,6.77,2.76,C.paint,M.decree);
  detail(190,()=>{
    for(let i=0;i<4;i++){
      const z=-9.56+6.721*i;
      box(0,9.25,z,W-.39,2.38,.88,C.indigo,M.wood);
      front(0,9.29,z+.47,W-.43,2.34,C.paint,M.painted,9);
      for(let j=-15;j<=15;j++)box(j*1.69,8.87,z+.23,.313,.44,1.49,C.brass,M.gold)
    }
    for(const k of sides){
      flat(k*13.85,11.84,0,21.21,25.89,C.paint,M.ceiling,10,12);
      flat(0,11.84,k*8.01,6.66,9.82,C.paint,M.ceiling,3,5);
      box(k*3.95,9.238,0,.61,2.701,D,C.indigo,M.wood)
    }
    caisson();
    platform();screen();ornaments();
    detail(99,throne)
  })
}
