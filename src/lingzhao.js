// Yanxi, south-east of the Eastern Six Palaces. The remains of Lingzhao
// occupy 24.73 x 18.57 m. Locations of the ironwork and openings are
// approximated from the south elevation. The unbuilt aquarium is left dry.
import {
  PI,TAU,sin,cos,min,abs,place,batch,detail,instance,quad,triangle,box,lathe,
  cyl,beam,ring,sweep,rod,ball,flat,front,C,M,tone,ao,block,plan,overhead
} from './masonry.js';
import {roof} from './roofs.js';
import {hall} from './halls.js';

const iron=M.iron,stone=M.limestone,metal=0x473e3b,light=0x6a5a51,dark=0x352e30;
const white=0xe7d9be,cream=0xd4c4a9,silver=0xbeb9ad;
const both=[-1,1],originX=154,originZ=-331;
const R=3.156,X=12.365-R,Z=9.285-R*cos(PI/6);
const base=.943,cap=7.141;
const column=(x,y,z,r,h,c=metal,b=r)=>cyl(x,y,z,r,h,c,iron,10,b);
const pipe=(a,b,r=.028,c=metal,n=7)=>rod(a,b,r,c,iron,n);
const leaf=(pts,w,c=light,n=6,smooth=2)=>sweep(pts,w,c,iron,n,smooth);
const sphere=(x,y,z,r,c=light,n=8)=>ball(x,y,z,r,r,r,c,iron,n);
function section(n,r,fn,start=0){
  const half=PI/n,w=2*r*sin(half),a=r*cos(half);
  for(let i=0;i<n;i++){
    const t=i*TAU/n+start;
    place(a*sin(t),0,a*cos(t),t,()=>fn(w,i,t))
  }
}
function slab(n,r,y,h,c,k){
  section(n,r,w=>{
    const f=r*cos(PI/n);
    triangle([-w/2,y+h,0],[w/2,y+h,0],[0,y+h,-f],c,k);
    triangle([-w/2,y,0],[0,y,-f],[w/2,y,0],c,k,.71);
    front(0,y,0,w,h,c,k)
  })
}
function lintel(x,y,z,w,c=metal,h=.285,d=.155){
  const t=min(.031,h*.108);
  box(x,y,z,w,h,d*.22,c,iron,.741);
  box(x,y,z,w,t,d,c,iron,.84);
  box(x,y+h-t,z,w,t,d,tone(c,1.14),iron);
}
// Recessed segmental arches. Extrude along the local wall normal, preserving
// every opening into the darker, columned space beyond.
function arch(w,h,span,rise,sill,spring,d,door=false){
  const col=door?white:cream,r=span/2,f=(w-span)/2,t=d*.5;
  for(let s of both)box(s*(r+f/2),0,0,f,h,d,col,stone,.99);
  if(sill>0){
    box(0,0,0,span,sill,d,col,stone);
    box(0,sill-.153,t,span+.346,.121,.254,white,stone);
    box(0,sill-.037,t,span+.605,.069,.17,cream,stone)
  }
  const pos=(u,m,z)=>[-(r+m)*cos(u),spring+(rise+m)*sin(u),z];
  const n=door?24:16;
  for(let i=0;i<n;i++){
    const a=PI*i/n,b=PI*(i+1)/n;
    const A=pos(a,0,t),B=pos(b,0,t),C=pos(a,0,-t),D=pos(b,0,-t);
    quad(A,B,[B[0],h,t],[A[0],h,t],col,stone);
    quad(D,C,[A[0],h,-t],[B[0],h,-t],cream,stone,1,1,.781);
    quad(A,C,D,B,cream,stone,1,1,.695);
    for(let j=0;j<3;j++){
      const lo=[0,.115,.198][j],hi=[.115,.198,.249][j];
      const z=t+[.066,.108,.073][j],u=i===n/2||i===n/2-1;
      const k=tone(j===1?white:cream,u?1.046:.984+.039*sin(i*9.41));
      const f=pos(a,lo,z),g=pos(b,lo,z),p=pos(b,hi,z),q=pos(a,hi,z);
      quad(f,g,p,q,k,stone);
      quad(f,pos(a,lo,t),pos(b,lo,t),g,k,stone,1,1,.667);
      quad(q,p,pos(b,hi,t),pos(a,hi,t),k,stone);
      if(!j&&i%2===0)rod(f,pos(a,.237,t+.116),.008,0xa59982,stone,4);
    }
  }
  for(const s of both){
    box((r+.096)*s,sill,t+.032,.161,spring-sill,.11,white,stone);
    box((r+.159)*s,spring-.092,t+.074,.342,.102,.136,cream,stone);
    box((r+.159)*s,spring-.139,t+.081,.262,.044,.102,white,stone)
  }
  box(0,spring+rise+.034,t+.087,.249,.265,.127,cream,stone);
  if(door){
    for(const s of both){
      box(2.551*s,0,t+.061,.403,3.664,.196,white,stone);
      box(2.551*s,.148,t+.214,.482,.784,.219,cream,stone);
      for(let j=-2;j<=2;j++)rod([2.551*s+j*.067,1.023,t+.16],[2.551*s+j*.067,3.5,t+.16],.028,cream,stone,6);
      box(2.551*s,3.297,t+.098,.558,.113,.265,white,stone)
    }
  }
}
function spiral(x,y,z,r,sign=1,kind=iron,c=light){
  const path=[];
  for(let j=0;j<18;j++){
    const a=j*.539,k=1-.049*j;
    path.push([x+r*k*cos(a)*sign,y+r*k*sin(a),z,r*k*.182+.005])
  }
  sweep(path,.012,c,kind,6,2)
}
function pilaster(){
  lathe(0,0,0,[
    [0,.332],[.071,.332],[.111,.29],[.196,.293],[.223,.281],[.913,.264],[1.073,.251],
    [1.124,.303],[1.172,.306],[1.208,.24],[1.31,.199],[1.386,.225],[1.437,.232],[1.509,.185],
    [3.996,.161],[4.041,.214],[4.108,.219],[4.124,.182],[4.225,.237],[4.343,.273],[4.39,.31],[4.423,.308]
  ],metal,iron,16);
  for(let i=0;i<14;i++){
    const a=TAU*i/14;
    place(0,0,0,a,()=>{
      pipe([0,1.523,.183],[0,3.975,.157],.014,light,6);
      leaf([[0,4.089,.188,.021],[0,4.159,.207,.04],[0,4.258,.26,.049],[0,4.301,.301,.014]],.028);
      leaf([[0,.213,.273,.027],[0,.524,.27,.059],[0,.697,.258,.025],[0,.832,.264,.006]],.048)
    })
  }
  for(const s of both)spiral(s*.171,4.361,.213,.116,s);
  for(let j=0;j<4;j++)box(0,4.417+.058*j,0,.634+.045*j,.057,.623+.039*j,j%2?light:metal,iron);
  for(let s of both)box(0,4.636,.312*s,.802,.367,.115,dark,iron);
  box(0,4.64,0,.776,.364,.594,metal,iron);
  for(let i of both)for(let j of both)sphere(.298*i,4.817,.377*j,.041)
}
function internalColumn(){
  lathe(0,0,0,[[0,.221],[.157,.221],[.218,.169],[.284,.151],[.973,.141],[1.027,.149],[1.12,.098],
    [4.108,.083],[4.179,.147],[4.222,.131],[4.293,.172],[4.506,.202],[4.534,.214],[4.977,.219]],metal,iron,10);
  for(let i=0;i<6;i++)place(0,0,0,TAU*i/6,()=>{
    pipe([0,1.13,.098],[0,4.116,.086],.012,light);
    leaf([[0,4.209,.116,.014],[0,4.331,.191,.047],[0,4.464,.207,.032]],.027)
  })
}
function rivets(x,y,z,w,h,count=4){
  for(let j=0;j<count;j++)for(let s of both)sphere(x+w*(j/(count-1)-.5),y+h*s/2,z,.028,light,6)
}
function panel(w,h,y,c=metal){
  box(0,y,-.021,w,h,.079,c,iron);
  box(0,y+.056,.022,w-.132,h-.112,.036,tone(c,.81),iron);
  box(0,y+.118,.053,w-.247,h-.236,.032,tone(c,1.116),iron);
  box(0,y+h-.056,.037,w+.026,.048,.083,light,iron);
  rivets(0,y+h/2,.055,w-.097,h-.086,5)
}
function crownPavilion(){
  // Lower cylinder with a projecting open inspection gallery. Only the
  // upper drum has the surviving metal leaves and pale, ribbed domed cap.
  section(8,3.185,w=>{
    box(-w/2,5.941,0,.295,4.177,.265,metal,iron);
    box(-w/2,6.132,.131,.118,3.786,.021,light,iron);
    box(-w/2,6.032,0,.398,.333,.352,dark,iron);
    lintel(0,8.514,0,w+.124);
    lintel(0,9.521,0,w+.179,dark,.413,.295);
    rivets(-w/2,8.658,.151,.22,.187,3)
  });
  slab(8,4.146,9.928,.376,metal,iron);
  section(8,4.141,w=>{
    lintel(0,9.978,.026,w,metal,.364,.14);
    for(let j=0;j<3;j++){
      const x=w*(j/3-.5);
      box(x,10.025,.075,.05,.604,.052,light,iron);
      pipe([x,10.047,.078],[x,10.796,.333],.021)
    }
    for(let j=0;j<2;j++){
      const b=j*.32;
      pipe([-w*.553,10.466+b,.207+b*.43],[w*.553,10.466+b,.207+b*.43],.024,dark);
    }
    for(const s of both)beam([s*w*.301,9.169,-.821],[s*w*.301,9.983,0],.088,.117,metal,iron)
  });
  section(8,2.293,(w,i)=>{
    box(-w/2,10.311,0,.164,2.778,.19,metal,iron);
    lintel(0,11.538,0,w,metal,.175,.183);
    if(!(i%2))panel(w,1.127,10.326,0x645954);
    else box(0,10.326,0,w,.282,.113,metal,iron);
    panel(w,.622,11.727,0x776b5e);
    lintel(0,12.377,.031,w+.076,dark,.287,.246);
    for(let j=0;j<4;j++)box(0,12.663+j*.076,-.073+j*.032,w+.047*j,.079,.423+.076*j,j%2?light:metal,iron);
    if(!(i%2)){
      for(const s of both){
        spiral(s*.2,10.863,.082,.211,s,iron,silver);
        leaf([[0,10.607,.084,.013],[s*.153,10.938,.091,.022],[s*.062,11.188,.091,.002]],.02,silver)
      }
    }
  });
  slab(8,2.521,12.966,.114,0xaea793,iron);
  lathe(0,13.061,0,[[0,2.312],[.136,2.23],[.296,1.993],[.45,1.657],[.564,1.242],[.658,.78],[.723,.221]],silver,iron,32);
  section(8,2.455,w=>{
    leaf([[0,13.096,.037],[0,13.283,-.132],[0,13.511,-.62],[0,13.719,-1.47],[0,13.805,-2.131]],.037,0xbfb8a4,6,3);
    const x=-w/2;
    column(x,13.047,.021,.092,.454,silver,.053);
    sphere(x,13.251,.039,.136,light);
    sphere(x,13.496,.03,.075,silver);
    for(let s of both)leaf([[x,13.284,.031,.083],[x+.135*s,13.438,.086,.049],[x+.167*s,13.672,.113,.004]],.053,silver)
  });
  column(0,13.778,0,.118,.731,silver,.052);
  for(let i=0;i<3;i++)sphere(0,13.844+i*.287,0,.185-i*.037,silver,10);
  for(let s of both)leaf([[0,14.098,0,.081],[s*.13,14.206,0,.087],[s*.266,14.239,0,.022]],.066,silver);
  overhead(0,6.436,0,7.88,8.22,7.88);
  plan(0,0,7.46,7.46,1)
}
function cornerTower(sx,sz){
  // The six-sided metal turrets are independent of the iron frame
  // of the middle pavilion. Some curved ribs terminate in open air.
  for(const [r,y,h,c] of [[R+.18,-1.882,2.52,0xa69583],[R+.23,.637,.322,cream],[R+.03,5.589,.189,white],
    [R+.134,5.774,.161,cream],[R+.209,5.932,.091,white],[R+.048,6.019,.777,white],[R+.089,6.784,.233,0x897d6d],
    [R+.037,7.011,.133,0x978573]])slab(6,r,y,h,c,stone);
  section(6,R,(w,i,t)=>{
    const facing=sin(t)*sx+cos(t)*sz;
    if(facing>-.798)place(0,base,0,0,()=>arch(w,5.587-base,1.336,.839,1.156,2.526,.437));
    else{
      box(-w/2,base,0,.314,4.65,.397,cream,stone);
      box(0,4.871,0,w,.716,.429,cream,stone)
    }
    const a=sin(t)*sx,b=cos(t)*sz;
    if(a>.711||b>.714){
      for(const s of both){
        box(s*1.17,base+.181,.256,.431,2.157,.102,white,stone);
        box(s*1.17,base+.781,.301,.365,1.453,.079,cream,stone);
        detail(117,()=>{
          for(let j=0;j<4;j++){
            const l=j%2?1:-1,y=base+.967+j*.327;
            spiral(s*1.17+l*.031,y,.346,.134,l,stone,white);
            sweep([[s*1.17-.102*l,y-.177,.341],[s*1.17-.137*l,y+.048,.341],[s*1.17+.086*l,y+.167,.342]],.018,white,stone,5,3)
          }
        })
      }
    }
    for(const [y,h,d] of [[1.112,.117,.569],[1.257,.073,.522],[5.024,.078,.587],[5.126,.061,.502],[5.482,.107,.641]]){
      box(0,y,-.021,w+.018,h,d,white,stone)
    }
  });
  const q=R-.178;
  section(6,q,(w,i,t)=>{
    panel(w,.826,cap,0x6a5245);
    box(-w/2,cap-.13,0,.143,3.396,.157,metal,iron);
    box(-w/2,cap+.018,.081,.078,3.19,.018,light,iron);
    lintel(0,cap+.83,0,w+.022,light,.169,.219);
    lintel(0,cap+2.348,0,w+.01,metal,.183,.137);
    lintel(0,cap+2.606,0,w+.105,dark,.457,.183);
    lintel(0,cap+3.082,0,w+.081,light,.13,.281);
    if(!(i===3&&sx<0||i===0&&sx>0)){
      for(const s of both){
        leaf([[s*w*.458,cap+3.195,.021],[s*w*.462,cap+3.495,.19],[s*w*.5,cap+3.601,.4]],.027);
      }
      pipe([-w*.58,cap+3.602,.401],[w*.58,cap+3.602,.401],.03)
    }
    if(i===2||i===5||Math.abs(cos(t))<.91)beam([0,cap+3.197,.025],[0,cap+3.211,-q*.87],.117,.115,dark,iron);
    rivets(-w/2,cap+2.734,.098,.091,.319,2)
  });
  const d=cap+3.362;
  const skin=(i,j)=>{
    const a=PI*i/22,b=TAU*j/22;
    return [1.341*cos(a)*sin(b),d+.83*sin(a),1.341*cos(a)*cos(b)]
  };
  for(let j=0;j<22;j++){
    const cover=sz>0&&((sx<0&&j>11&&j<21)||(sx>0&&j>2&&j<9));
    if(cover)for(let k=0;k<11;k++)quad(skin(k,j),skin(k,j+1),skin(k+1,j+1),skin(k+1,j),0x6a6259,iron);
    if(j%3===0&&sz>0){
      const path=Array.from({length:13},(_,i)=>skin(i*.916,j));
      leaf(path,.038,metal,6,1)
    }
  }
  if(sz>0)ring([0,d,0],[1.333,0,0],[0,0,1.333],.041,dark,iron,25,6);
  block(0,-1.82,0,5.422,12.41,5.532);
  plan(0,0,5.831,5.531,1)
}
function cellars(){
  // Stepped front wall, open south trench and column plinths.
  box(0,-2.163,0,28.7,.171,23.849,0x766e60,M.brick,.677);
  for(const s of both){
    box(0,-2.106,11.67*s,28.94,2.142,.301,0xa59c89,stone,.814);
    box(14.381*s,-2.128,0,.294,2.16,23.477,0x8c8274,stone);
    box(0,.01,11.603*s,29.073,.143,.641,0xc0ad90,stone);
    box(14.216*s,.011,0,.623,.149,22.663,0xb7aa99,stone);
    for(let i=0;i<2;i++){
      place(0,0,0,s<0?i*PI/2:PI+i*PI/2,()=>{
        const w=i?23.17:28.597,z=i?14.193:11.669,N=i?10:12;
        column(-w/2,.132,z,.046,1.029,dark);
        for(let j=1;j<=N;j++){
          const x=w*(j/N-.5);
          column(x,.132,z,.038,1.041,dark);
          sphere(x,1.162,z,.052)
        }
        for(const y of [.374,.792,1.146])pipe([-w/2,y,z],[w/2,y,z],y>1?.039:.021,dark,8)
      })
    }
    box(0,-2.101,5.346*s,17.13,2.721,.441,0x9b8c76,stone);
    box(7.526*s,-2.084,0,.448,2.731,12.63,0x877661,stone);
    for(let j=-3;j<=3;j++){
      box(j*2.013,-1.576,5.579*s,1.317,1.571,.128,dark,iron);
      box(j*2.013,-1.54,5.662*s,1.126,1.463,.063,0x201e1c,iron)
    }
    for(let j=-2;j<=2;j++){
      box(7.808*s,-1.562,j*1.814,.183,1.564,1.173,dark,iron);
      box(7.921*s,-1.518,j*1.814,.061,1.382,.97,0x251c1b,iron);
      box(11.288*s,-2,j*2.067,.48,2.645,.48,0xb0a18d,stone);
    }
    for(let j=-3;j<=3;j++){
      box(2.431*j,-2,s*8.342,.49,2.679,.51,0xbfad91,stone)
    }
    for(let i=0;i<8;i++){
      const y=base-(i+1)*.201;
      const z=8.938+i*.313;
      box(0,y-.205,s*z,5.244,.211,.339,0xa89074,stone);
      box(0,y,s*(z+.041),5.267,.046,.388,cream,stone)
    }
    for(let a of both)beam([a*2.598,-.953,11.474*s],[a*2.598,.724,8.514*s],.184,.224,metal,iron)
  }
  for(const [y,h,d,c] of [[.186,.127,17.278,cream],[.311,.123,17.322,white],[.433,.27,17.179,cream],[.701,.12,17.396,white],[.818,.124,17.129,cream]]){
    box(0,y,0,23.137,h,d,c,stone);
  }
  block(0,-2,0,28.721,3.18,23.646);
  plan(0,0,24.73,18.57,0);
  ao(0,0,28.556,23.53,.783);
  flat(0,base+.006,0,22.18,16.847,0x968577,M.brick)
}
function arcade(){
  // Main axial entrance, surrounded by open windows, with a steel canopy.
  place(0,base,5.996,0,()=>arch(6.194,4.745,4.548,.89,0,2.86,.703,true));
  for(let s of both){
    place(s*4.991,base,5.996,0,()=>arch(3.79,4.745,1.73,.904,1.093,2.548,.703));
    box(s*5.076,1.057,6.344,3.908,.18,.299,white,stone);
    place(3.063*s,base,8.209,0,()=>instance('iron-porch',1,395,pilaster,55));
    place(6.618*s,base,6.812,0,()=>instance('iron-fluted',1,341,internalColumn,55));
    for(let j=0;j<4;j++)box(3.115*s,1.102+j*1.123,6.36,.213,.871,.119,white,stone);
  }
  box(0,5.421,6.084,13.814,.189,.936,0xb1a283,stone);
  box(0,5.588,6.129,13.872,.224,1.144,cream,stone);
  lintel(0,5.733,7.174,14.689,metal,.27,.198);
  lintel(0,5.652,8.636,7.482,metal,.456,.407);
  box(0,5.752,7.362,7.348,.264,2.378,metal,iron,.874);
  for(let i=-6;i<=6;i++){
    box(i*.543,6.019,7.616,.508,.079,2.407,0x786855,iron);
    rivets(i*.543,5.865,8.762,.387,.235,2)
  }
  for(const s of both)lintel(4.871*s,5.957,6.685,4.266,light,.119,.162);
  block(0,base,6.892,13.74,5.195,3.918)
}
function shell(){
  cellars();
  for(let s of both){
    place(0,0,0,s<0?PI:0,arcade);
    for(const b of both)place(s*X,0,b*Z,0,()=>cornerTower(s,b));
    for(let i=-2;i<=2;i++)place(s*11.381,base,i*2.044,0,()=>instance('iron-fluted',1,341,internalColumn,55));
    place(s*11.347,0,0,s*PI/2,()=>{
      lintel(0,5.814,0,10.648,metal,.213);
      lintel(0,5.604,0,10.672,dark,.193);
      for(let j=-2;j<=2;j++)box(j*2.044,5.051,.045,.112,.867,.12,light,iron);
    });
    place(s*6.912,base,0,s*PI/2,()=>{
      arch(8.531,4.739,3.168,.819,0,2.692,.499,true);
      box(0,4.49,0,8.74,.213,.676,white,stone)
    });
  }
  for(let i=-2;i<=2;i++){
    const x=i*2.904;
    for(let j=-2;j<=2;j++){
      if(!i&&!j||!i&&abs(j)===2)continue;
      place(x,base,j*2.61,0,()=>instance('iron-fluted',1,341,internalColumn,55))
    }
    place(x,0,0,PI/2,()=>lintel(0,5.956,0,12.97,dark));
    lintel(0,6.203,i*2.649,14.13,metal);
  }
  // Neither glass infill nor a full roof was fitted to the steelwork.
  crownPavilion()
}
// The later repositories have solid painted walls and glazed hip roofs.
// Deep window reveals and vents make them distinct from timber galleries.
function archive(w,d,count){
  const red=0x9b3b32,face=d/2;
  box(0,.01,0,w,8.243,d,red,M.plaster);
  box(0,.026,0,w+.089,.423,d+.098,0x867c6b,M.stone);
  for(let s of both)place(0,0,0,s===1?0:PI,()=>{
    box(0,4.087,face+.03,w,.131,.147,0x742622,M.wood);
    for(let i=0;i<count;i++){
      const x=w*.92*((i+.5)/count-.5);
      for(let j=0;j<2;j++){
        const low=j===0&&i===Math.floor(count*.5);
        const y=low?.257:j*3.727+1.314,h=3.611+j*3.727-y,r=low?2.185:1.516;
        box(x,y,face+.04,r,h,.16,0x44332e,M.wood);
        front(x,y+.051,face+.13,r-.14,h-.112,0x29302f,M.plain);
        for(let l=-1;l<=1;l++)box(x+l*r*.229,y+.047,face+.158,.043,h-.098,.071,0x593732,M.wood);
        for(let l=1;l<5;l++)box(x,y+h*l/5,face+.16,r-.131,.047,.064,0x583128,M.wood);
        box(x,y+h,face+.038,r+.272,.093,.26,0x965840,M.wood);
        box(x,y-.103,face+.038,r+.259,.114,.35,0x938271,M.stone)
      }
    }
    for(let i=0;i<5;i++)box(0,7.702+i*.113,face+.043,w,.111,.174+i*.11,i%2?C.indigo:C.umber,M.wood);
  });
  roof(w+2.362,d+2.179,8.346,2.51,{level:1,scale:.54,form:'hip',beasts:3,color:C.aged});
  block(0,0,0,w,8.42,d+.33);overhead(0,8.294,0,w+2.362,2.832,d+2.179);
  plan(0,0,w,d);ao(0,0,w,d,.866)
}
export function crystalCourt(){
  batch(()=>place(originX,0,originZ,0,()=>{
    place(0,0,-21.324,0,()=>archive(43.86,8.208,11));
    for(let s of both){
      place(s*20.452,0,.316,-s*PI/2,()=>archive(30.116,7.273,7));
      flat(s*15.544,-.01,0,2.252,32.347,0x928779,M.slab);
    }
    flat(0,.001,14.61,32.679,5.037,0xa69c8d,M.slab);
    flat(0,.012,21.69,5.363,11.95,C.block,M.slab);
    hall(0,24.921,12.473,4.427,6.835,{n:3,m:2,gate:true,through:true,style:'gable',l:1,base:.317});
  }));
  batch(()=>place(originX,0,originZ,0,shell));
}
