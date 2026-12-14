// North-facing glazed screen in front of Huangji Gate. Units are metres.
// The dragons have separate curved bodies, raised scales and crest fins.
// The distant painted tiles, relief and marble plinth remain independent.
import {PI,TAU,pack,unit,sin,cos,hypot,min,max,mix,rng,tone,C,M,place,batch,box,quad,triangle,front,ball,sweep,rod,block,plan,ao} from './masonry.js';
import {roof} from './roofs.js';
const K=M.ceramic,ochre=0xd89426,amber=0xf2bc4c,blue=0x28466c,green=0x31776c;
const chalk=0xd9d3ba,mulberry=0x67302c,ink=0x221f17;
const both=[-1,1];
const pip=(x,y,z,w,h,d,c,n=8)=>ball(x,y,z,w,h,d,c,K,n);

// Positions and sections are interpolated as curves. Scale plates are
// oriented along the local tangent so that they continue around the curls.
function spline(points,f){
  let t=f*(points.length-1);
  const a=Math.floor(t);t-=a;
  const at=i=>points[min(points.length-1,max(0,a+i))];
  return at(0).map((_,k)=>{
    const A=at(-1)[k],B=at(0)[k],C=at(1)[k],D=at(2)[k];
    return B+.5*t*(C-A+t*(2*A-5*B+4*C-D+t*(-A+3*B-3*C+D)))
  })
}
function body(points,c,r){
  const pale=tone(c,1.24);
  const n=96,segments=16,spine=[],belly=[],line=[];
  let last=null,length=0;
  for(let i=0;i<=n;i++){
    const t=i/n;
    const [x,y,z,w]=spline(points,t);
    const [X,Y]=spline(points,min(1,t+.002));
    const [A,B]=spline(points,max(0,t-.002));
    const angle=Math.atan2(Y-B,X-A);
    const along=(f,v,d)=>[x+w*(cos(angle)*f-sin(angle)*v),y+w*(sin(angle)*f+cos(angle)*v),z+w*d];
    if(last)length+=hypot(x-last[0],y-last[1]);
    last=[x,y,z];
    for(let j=0;j<=segments;j++){
      const a=PI*j/segments;
      const p=along(0,-cos(a),.842*sin(a));
      const N=unit([-sin(angle)*-cos(a),cos(angle)*-cos(a),sin(a)]);
      const plate=j>13?tone(0xebe0c6,.943):j===13?0xc6a067:c;
      const index=pack.v(p,N,plate,M.scales,length/.072,j/segments*5.64,.742+.258*sin(a));
      if(i&&j)pack.quad(index-segments-2,index-1,index,index-segments-1)
    }
    const a=along(-.443,-.85,.163),b=along(.427,-.89,.16),d=along(.43,-1.34,.235);
    if(i%2===0){
      triangle(a,d,b,tone(c,1.18),K);
      triangle(a,d,along(.18,-.783,.45),pale,K)
    }
    spine.push(along(0,-.911,.32));
    belly.push(along(0,.944,.27));
    line.push(along(0,.781,.554));
  }
  sweep(spine,.009,tone(c,.85),K,5);
  sweep(belly,.012,0xd4c59c,K,5);
  sweep(line,.005,0x684433,K,5);
  const [x,y,z]=points.at(-1),[p,q]=points.at(-2);
  const a=Math.atan2(y-q,x-p);
  for(let j=-2;j<3;j++){
    const ux=cos(a+j*.42),uy=sin(a+j*.42);
    const path=[[x-.067*cos(a),y-.067*sin(a),z,.041],[x,y,z+.016,.041],
      [x+.12*ux,y+.135*uy,z+.012,.027],[x+.25*ux+.066*uy,y+.208*uy-.062*ux,z,.003]];
    sweep(path,.025,j%2?amber:c,K,6,3)
  }
}
function claw(x,y,dx,dy,c,turn){
  const wx=x+dx,wy=y+dy;
  const angle=Math.atan2(dy,dx);
  sweep([[x,y,.054,.084],[x+dx*.53-dy*.222*turn,y+dy*.557+dx*.23*turn,.087,.063],
    [wx-dx*.29,wy-dy*.226,.088,.041],[wx,wy,.088,.053]],.066,c,K,8,3);
  pip(wx,wy,.095,.074,.061,.041,c);
  for(let k=-2;k<3;k++){
    const a=angle+k*.563;
    const v=f=>[wx+cos(a)*f,wy+sin(a)*f,.119];
    const end=[wx+cos(a+.23)*.193,wy+sin(a+.23)*.193,.104,.003];
    sweep([[...v(.014),.024],[...v(.082),.02],[...v(.121),.013],end],.023,k%2?amber:c,K,6,3);
    rod(v(.125),end,.012,0xf5dfaa,K,5,.002)
  }
}
function pearl(x,y,z=.097){
  pip(x,y,z,.105,.109,.094,0xd66a21,12);
  for(let i=0;i<5;i++){
    const a=TAU*i/5;
    const f=(t,r,w)=>[x+sin(t)*r,y+cos(t)*r,z+.031,w];
    sweep([f(a,.1,.041),f(a+.482,.129,.026),f(a+.65,.176,.017),f(a+.57,.249,.003)],.025,amber,K,6,3)
  }
}
function head(x,y,c,facing=0){
  const light=tone(c,1.21),axis=facing*.047;
  place(x,y,0,0,()=>{
    pip(0,.021,.082,.198,.184,.093,c,12);
    pip(0,.145,.131,.135,.116,.064,c,12);
    pip(0,.022,.155,.066,.094,.035,amber,10);
    for(let a of both){
      sweep([[a*.021,.093,.149,.032],[a*.111,.168,.143,.034],
        [a*.176,.21,.122,.021],[a*.219,.28,.092,.008]],.022,0xddc69f,K,7,3)
    }
    for(let a of both){
      const on=(x,y,z,w)=>[x*a,y,z,w];
      // Antlers, ears, cheeks and a beard picked out in contrasting glaze
      sweep([on(.069,.121,.113,.034),on(.13,.21,.091,.028),on(.243,.25,.082,.022),
        on(.287,.327,.088,.017),on(.249,.385,.079,.004)],.022,light,K,7,3);
      sweep([on(.158,.238,.092,.019),on(.158,.294,.092,.016),on(.183,.337,.098,.003)],.018,light,K,6,3);
      for(let j=0;j<7;j++){
        const d=.317+.068*sin(j*2.15),b=.124-j*.043;
        sweep([on(.116,b,.082,.051),on(.217+.018*j,b+.013,.105,.034),on(d-.048,b+.08*cos(j*.68),.086,.027),
          on(d+.044,b+.074*cos(j*.8)+.063,.061,.004)],.027,j%2?ochre:light,K,6,3)
      }
      pip(.09*a,.069,.154,.064,.063,.042,0x85401d);
      pip(.09*a,.065,.185,.036,.035,.021,0xe6ca8e);
      pip(.093*a+axis*.3,.071,.202,.018,.019,.007,ink);
      pip(.093*a+axis*.3-.005,.081,.21,.009,.009,.004,0xfff1cc);
      sweep([on(.036,.104,.169,.022),on(.087,.132,.178,.028),on(.164,.133,.16,.022),
        on(.217,.168,.127,.006)],.021,amber,K,6,3);
    }
    pip(axis,-.112,.126,.142,.082,.057,0x68251b);
    pip(axis,-.018,.146,.119,.078,.054,light);
    for(let a of both){
      pip(a*.06+axis,-.037,.196,.021,.012,.008,ink);
      rod([a*.086+axis,-.062,.193],[a*.072+axis,-.146,.193],.022,0xf4deaf,K,6,.004);
      const pts=[];
      for(let j=0;j<17;j++){
        const t=j/16;
        pts.push([axis+a*(.09+.417*t),-.046-.104*sin(t*5.7),.184-.086*t,.014-.011*t])
      }
      sweep(pts,.012,0xe9c786,K,5,2);
    }
    for(let j=-3;j<4;j++){
      const t=j/3;
      sweep([[axis+.104*t,-.144,.156,.019],[axis+t*.126,-.201,.147,.021],
        [axis+t*.11-.031,-.246,.112,.015],[axis+t*.138,-.298+.062*t*t,.081,.003]],.021,c,K,6,2)
    }
    pip(axis,-.148,.183,.043,.018,.012,0xbd4121)
  })
}
function profile(x,y,c,dir){
  place(x,y,0,0,()=>{
    const v=(p,q,z,w)=>[p*dir,q,z,w];
    const trim=tone(c,1.179),dark=tone(c,.571);
    pip(0,0,.101,.206,.161,.081,c,12);
    pip(.127*dir,-.048,.112,.156,.085,.071,trim,10);
    pip(.253*dir,-.013,.111,.063,.071,.047,c,10);
    pip(.262*dir,.006,.15,.024,.021,.015,dark);
    sweep([v(-.13,-.041,.121,.056),v(.027,-.123,.131,.036),v(.108,-.199,.127,.039),v(.25,-.182,.096,.008)],.038,c,K,8,4);
    for(let j=0;j<4;j++)rod(v(.066+j*.046,-.093,.138),v(.084+j*.042,-.16,.13),.017,0xeee2be,K,6,.004);
    pip(.045*dir,.024,.172,.051,.056,.024,0x693e22);
    pip(.046*dir,.025,.191,.036,.034,.017,0xd5c483);
    pip(.055*dir,.025,.204,.019,.016,.009,ink);
    sweep([v(-.083,.113,.153,.015),v(.019,.084,.162,.024),v(.086,.048,.158,.021),v(.129,.069,.157,.003)],.02,trim,K,7,3);
    for(let j=0;j<7;j++){
      const b=.127-j*.036;
      sweep([v(-.071,b,.128,.031),v(-.161,b-.019,.143,.029),v(-.222-.046*cos(j*1.611),b+.012,.121,.021),
        v(-.309-.076*sin(j*1.1),b+.09*cos(j*.74),.097,.001)],.022,j%2?c:tone(c,.737),K,6,3)
    }
    for(let j of both){
      sweep([v(-.081,.091,.119,.024),v(-.126,.21,.084,.02),v(-.241,.222+j*.043,.056,.016),
        v(-.326,.286+j*.068,.055,.003)],.021,trim,K,6,3);
      sweep([v(.184,-.058,.151,.012),v(.296,-.059+j*.043,.121,.01),v(.414,.126*j,.087,.009),
        v(.539,.133*j-.038,.08,.008),v(.617,.208*j,.049,.001)],.012,0xf5dfaa,K,5,4)
    }
  })
}
function ridingDragon(i,x,c,r){
  const dir=[1,-1,1,-1,0,-1,1,-1,1][i];
  const high=c===chalk||c===ochre,side=high?1:-1;
  const points=[
    [.207,.403,.068,.091],[-.008,.427,.054,.096],[-.393,.46,.042,.093],[-.506,.38,.054,.092],
    [-.423,.245,.068,.085],[-.208,.081,.064,.091],[-.287,-.061,.079,.095],[-.685,-.121,.064,.091],
    [-.87,-.264,.049,.082],[-.768,-.462,.063,.086],[-.499,-.437,.067,.088],[-.281,-.36,.063,.083],
    [.023,-.479,.064,.077],[.32,-.532,.053,.074],[.398,-.277,.044,.069],[.547,-.204,.041,.067],
    [.783,-.444,.043,.058],[.955,-.413,.054,.049],[1.142,-.213,.046,.032],[1.213,-.271,.043,.015]
  ];
  place(x,1.678,0,0,()=>{
    for(let j=0;j<points.length;j++){
      points[j][0]*=dir;
      points[j][1]=points[j][1]*side+.094*sin(.79*j+1.6*i)+.042*cos(j*.54+i);
      if(i%2===1){
        points[j][0]+=.103*cos(j*.42);
        points[j][1]+=points[j][0]*.118;
      }
    }
    body(points,c,r);
    profile(points[0][0],points[0][1]-.042,c,dir);
    for(let [j,u,v,a] of [[5,.645,.098,1],[7,-.29,-.17,-1],[12,-.361,-.158,-1],[15,.115,-.388,1]]){
      const p=points[j];
      claw(p[0],p[1],dir*u,side*v,c,a)
    }
    pearl(dir*.937,.329*side)
  })
}
function emperorDragon(r){
  place(0,1.692,0,0,()=>{
    const c=0xe7a834;
    const path=[[280,92],[241,65],[278,39],[310,51],[299,99],[212,129],[136,130],[110,156],[136,213],
      [170,228],[219,199],[263,150],[355,117],[431,137],[484,219],[474,254],[425,277],
      [363,278],[334,298],[299,328],[234,338],[206,293],[166,281],[115,297],[68,267]];
    body(path.map(([x,y],j)=>[(x-282)*.004964,(214-y)*.004951,.052+.021*sin(j*1.936),j<19?.086:.087-(j-18)*.0123]),c,r);
    for(let a of both){
      claw(.822*a,.45,-.311*a,.26,c,a);
      claw(.587*a,-.517,.253*a,-.16,c,-a);
      const points=[[.26,.051,.079,.011],[.426,.39,.093,.017],[.734,.41,.109,.016],
        [.942,.648,.087,.017],[.732,.852,.071,.014],[.379,.81,.083,.01],[.345,.693,.09,.003]];
      for(let p of points)p[0]*=a;
      sweep(points,.012,0x744459,K,6,3);
    }
    head(0,.423,c);pearl(0,-.208,.105);
  })
}
function cliff(x,r){
  place(x,.692,.023,0,()=>{
    for(let i=0;i<15;i++){
      const a=i/14;
      const X=sin(a*9.144)*.063;const y=a*1.846;
      const w=.207-.087*a;
      pip(X,y,.014,w,.177,.084,i%2?0x57445a:0x44384d);
      for(let s of both){
        const R=r(.071,.187);
        sweep([[X,y-.021,.07,.044],[X+s*w*.72,y+.085,.077,.037],
          [X+s*(w+.034),y+R,.039,.034],[X+s*w,y+.163,.013,.006]],.034,i%2?green:0x287468,K,5,3);
      }
    }
  })
}
export function dragonWall(x,z){
  const r=rng(1827),w=29.4;
  batch(()=>place(x,0,z,PI,()=>{
    block(0,0,0,w+.3,3.56,.815);plan(0,0,w,1.65,1);ao(0,0,w,.87,1.079);
    box(0,.01,0,w+.42,.152,1.068,C.stone,M.marble);
    for(let [y,d,h,c] of [[.157,.914,.093,C.block],[.25,.84,.081,C.rail],[.331,.716,.137,C.stone],
      [.467,.892,.093,C.block],[.557,1.023,.099,C.bright]]){
      box(0,y,0,w+.273,h,d,c,M.marble)
    }
    box(0,.641,0,w,2.426,.449,0x257764,K);
    front(0,.647,.228,w,2.112,C.paint,M.cloudTile,8);
    for(const s of both){
      box(s*(w/2-.078),.632,.23,.139,2.163,.111,green,K);
      box(s*(w/2-.193),.632,.24,.055,2.163,.073,amber,K)
    }
    box(0,.643,.284,w+.024,.073,.102,green,K);
    front(0,2.76,.236,w,.193,C.paint,M.greenBeam,26);
    for(let i=-34;i<=34;i++){
      box(i*.425,2.82,.319,.129,.213,.25,green,K);
      box(i*.425,2.938,.396,.247,.089,.294,0x295363,K);
      box(i*.425,3.019,.442,.165,.072,.325,amber,K)
    }
    roof(30.22,1.429,3.092,.303,{level:1,form:'hip',scale:.167,beasts:3});
    place(0,0,.243,0,()=>{
      const colors=[ochre,mulberry,blue,chalk,amber,blue,chalk,ochre,mulberry];
      const centers=[-12.562,-9.538,-5.988,-3.024,0,3.024,5.988,9.538,12.562];
      for(const s of both){
        cliff(s*7.58,r);cliff(s*1.575,r)
      }
      for(let j=0;j<9;j++){
        if(j===4)emperorDragon(r);else ridingDragon(j,centers[j],colors[j],r)
      }
    })
  }),true,188);
  // A coarse glazed field keeps its silhouette visible across the city.
  batch(()=>place(x,0,z,PI,()=>{
    box(0,.13,-.018,29.178,2.848,.424,0x23627c,M.plain);
    box(0,3.092,-.041,29.81,.238,.7,C.tile,M.spine)
  }))
}
