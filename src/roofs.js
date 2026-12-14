import {Matrix4} from 'three';
import {ridgeFigure,ridgeTerminal} from './creatures.js';
import {tailPlate} from './dougong.js';
import {PI, sin,cos,abs,min,max,hypot,unit,add,sub,cross,clamp,mix,lerp,pack,place,instance,ring,sweep,detail,quad,box,rod,beam,lathe,ball,front,triangle,C,M,tone} from './masonry.js';

function eaveEnd(){
  // Model space is one roll wide. A convex round tile terminates above a
  // pointed drip, with its painted rosette sampled from the eaves atlas.
  const c=0xe8a334,l=0xffc15d,b=0x9b5b1c;
  rod([0,0,-.17],[0,0,.129],.393,b,M.spine,12,.419);
  const point=a=>[.413*cos(a),.413*sin(a),.134];
  for(let i=0;i<12;i++){
    const a=point(i*PI/6),d=point((i+1)*PI/6);
    for(let p of [[0,0,.149],a,d]){
      const normal=unit([p[0],p[1],1.22]);
      pack.v(p,normal,c,M.tileEnd,.5+p[0]*1.18,.5+p[1]*1.18,1);
    }
    const last=pack.count;pack.tri(last-3,last-2,last-1)
  }
  ring([0,0,.124],[.401,0,0],[0,.401,0],.033,l,M.spine,12,4);
  triangle([.159,-.265,.046],[.507,-.641,.079],[.848,-.265,.046],c,M.spine);
  rod([.192,-.323,.061],[.507,-.646,.085],.035,l,M.spine,4);
  rod([.827,-.324,.061],[.507,-.646,.085],.035,l,M.spine,4)
}
function finialRelief(col,dir){
  const hi=tone(col,1.121),deep=tone(col,.72);
  for(const a of [-1,1]){
    const f=(v,r,c=hi,ed=6,j=2)=>sweep(v.map(([x,y,z,k])=>[x*dir,y,z*a,k]),r,c,M.spine,ed,j);
    const jewel=(x,y,z,w,h,d,c)=>ball(dir*x,y,z*a,w,h,d,c,M.spine,9);
    // Flaring mouth of the dragon, whiskers and eye.
    f([[-.95,.016,.248,.082],[-.803,.258,.28,.123],[-.514,.33,.31,.089],[-.217,.267,.33,.089],[.021,.39,.383,.082],[.113,.563,.391,.072]],.083);
    f([[-.904,.048,.282],[-.68,.105,.322],[-.43,.134,.332],[-.083,.116,.346],[.208,.222,.329]],.051,deep);
    f([[-.848,.332,.274],[-.614,.518,.309],[-.413,.536,.397],[-.193,.428,.408],[-.313,.329,.418]],.065);
    jewel(-.153,.793,.35,.27,.273,.101,deep);jewel(-.169,.79,.42,.217,.207,.158,col);
    jewel(-.183,.791,.544,.084,.093,.074,deep);
    f([[-.448,.81,.337,.093],[-.197,1.04,.332,.137],[.067,1.03,.389,.072],[.281,1.144,.347,.014]],.094);
    for(let j=0;j<4;j++){
      const y=.256+j*.177;
      f([[.026,y,.341,.034],[.295,y+.132,.322,.093],[.43,y+.364,.291,.042],[.386,y+.522,.276,.01]],.071,j%2?col:hi);
    }
    // A curled tail, scales and a ridge of spines behind the fins.
    const curve=[[.348,.127,.292],[.541,.424,.323],[.794,1.124,.277],[.924,1.898,.277],[.879,2.411,.279],[.648,2.649,.288],[.291,2.693,.261],[.147,2.547,.252],[.267,2.378,.282],[.458,2.401,.291]];
    f(curve,.067);
    f(curve.map(([x,y,z])=>[x-.098,y-.065,z]),.048,deep);
    for(let i=0;i<10;i++){
      const y=.54+i*.154,x=.515+.223*sin((i-3)*.286);
      f([[x-.197,y+.172,.292],[x-.034,y,.301],[x+.117,y+.145,.289]],.042,i%2?hi:col,5,2)
    }
    f([[.066,1.102,.281,.068],[.346,1.536,.281,.087],[.322,1.901,.28,.073],[.104,2.127,.287,.012]],.047,hi)
  }
  for(let j=0;j<9;j++){
    const y=.573+j*.207,x=.684+.29*sin(j*.296);
    sweep([[x*dir,y,0,.11],[(x+.168)*dir,y+.041,0,.101],[(x+.321)*dir,y+.302,0,.01]],.068,col,M.spine,6,2)
  }
  // Body descends over the end of the ridge.
  ball(.449*dir,.349,0,.486,.536,.416,col,M.spine,11);
  for(let i=-1;i<2;i++)rod([-.507*dir,.36,.158*i],[-.734*dir,.016,.161*i],.058,hi,M.spine,7,.009)
}
// Beyond the tiled planes, the largest hall receives separate rounded rolls.
// The strip ends on the true hip line at every elevation, including the skirt.
function rollRows(W,shape,shrink,limit,span,steps,c){
  const num=Math.floor(W/span),base=shape(0,0);
  for(let i=-num;i<num;i++){
    const x=(i+.5)*span,edge=W-abs(x);
    if(edge<span*.707)continue;
    let end=limit;
    if(shrink(limit)>edge-span*.27){
      let lo=0,hi=limit;
      for(let j=0;j<9;j++){const v=(lo+hi)*.5;if(shrink(v)>edge-span*.242)hi=v;else lo=v}
      end=lo
    }
    if(end<.008)continue;
    const H=max(2,Math.round(steps*end/limit));
    const at=(x,t)=>shape(x/(W-shrink(t)),t);
    for(let j=0;j<=H;j++){
      const t=j/H*end,p=at(x,t),q=at(x,min(end,t+.0004)),r=at(x,max(.0,t-.0004));
      const dir=unit(sub(q,r));
      const delta=unit(sub(at(x+.015,t),at(x-.015,t)));
      const norm=unit(cross(delta,dir));
      for(let k=0;k<=4;k++){
        const a=(k/4-.5)*PI;
        const n=unit(add(delta.map(v=>v*sin(a)),norm,cos(a)));
        const point=add(p,n,.222*span);point[1]-=.013;
        const v=pack.v(point,n,c,M.roll,i+(k/4-.5)*.443+.5,(base[2]-p[2]+.24*(p[1]-base[1]))/.331,.97);
        if(k&&j)pack.quad(v-6,v-5,v,v-1)
      }
    }
  }
}
function processionDetail(i,col){
  const hi=tone(col,1.084),dark=tone(col,.75),mat=M.spine;
  const line=(p,r,c=col)=>sweep(p,r,c,mat,6,2);
  ball(0,.307,-.038,.171,.171,.26,col,mat,9);
  for(const s of [-1,1]){
    ball(s*.095,.546,.247,.043,.041,.046,dark,mat,6);
    line([[s*.09,.331,-.12,.084],[s*.121,.207,-.21,.06],[s*.083,.042,-.193,.044],[s*.117,.023,-.082,.031]],.072);
    line([[s*.101,.331,.122,.069],[s*.092,.129,.135,.041],[s*.09,.02,.224,.037]],.035);
    if(i===2||i===0||i===10){
      for(let j=0;j<4;j++){
        line([[s*.131,.216+j*.04,.096,.054],[s*.19,.316+j*.057,-.132,.071],[s*(.214+j*.026),.302+j*.091,-.378,.017]],.055,j%2?col:hi)
      }
    }
    if([1,3,6,9].includes(i)){
      for(let j=0;j<4;j++){
        ball(s*.107,.338+j*.069,.042,.063,.071,.061,hi,mat,6)
      }
    }
  }
  if(i===0){
    line([[0,.74,-.133],[0,.864,-.148],[0,1.045,-.238]],.075,hi);
    line([[0,.64,-.157],[0,.574,.018],[0,.644,.122]],.058,hi);
    line([[0,.303,-.214,.117],[0,.354,-.412,.069],[0,.582,-.566,.005]],.034)
  }else if(i===2||i===7){
    line([[0,.267,-.19,.119],[0,.173,-.341,.091],[0,.201,-.49,.051],[0,.392,-.577,.01]],.095,hi)
  }else{
    line([[0,.22,-.157,.068],[0,.319,-.349,.053],[0,.611,-.416,.041],[0,.681,-.322,.021]],.061)
  }
}

function pearl(x,y,z,s,c){
  lathe(x,y,z,[[0,.54*s],[.25*s,.65*s],[.43*s,.31*s],[.66*s,.29*s],[.77*s,.44*s],[.9*s,.16*s],[1.31*s,.06*s]],c,M.gold,10);
}
// Upturned tails of the chiwen at either end of the principal ridge.
function chiwen(x,y,s,dir,c,level){
  const blade=(p,z)=>[x+p[0]*s*dir,y+p[1]*s,z*s];
  const curve=[[-.95,0],[-.65,.42],[-.33,.68],[-.47,1.05],[-.22,1.22],[.19,1.14],[.46,1.42],[.4,1.85],[.03,2.25],[.03,2.58],[.45,2.79],[.87,2.66],[1.05,2.32],[.96,1.56],[.69,.75],[.69,.28],[1.12,-.15],[.69,-.32],[-.04,-.16]];
  const mid=[.21,.78],u=.24;
  for(let i=0;i<curve.length;i++){
    const a=curve[i],b=curve[(i+1)%curve.length];
    quad(blade(a,-u),blade(b,-u),blade(b,u),blade(a,u),c,M.gold);
    for(const k of [-1,1]){
      const rev=k*dir>0;
      triangle(blade(rev?b:a,k*u),blade(rev?a:b,k*u),blade(mid,k*u*1.3),c,M.spine);
    }
  }
  if(level>1)place(x,y,0,0,()=>instance('ridge'+dir+'-'+c,s,77,()=>finialRelief(c,dir),56));
  if(level>1)detail(150,()=>{
    for(const side of [-1,1]){
      const p=v=>blade(v,side*.325);
      const hl=tone(c,1.16);
      for(const [a,b] of [[[.2,1.15],[.74,2]],[[.74,2],[.44,2.66]],[[-.68,.22],[.08,.44]],[[-.68,.57],[.21,.63]],[[.13,.14],[.58,.53]],[[.58,.53],[.37,1.21]]]){
        rod(p(a),p(b),s*.073,hl,M.gold,5)
      }
      ball(...p([-.09,.9]),.22*s,.19*s,.14*s,tone(c,.73),M.spine,7);
      ball(...blade([-.12,.94],side*.425),.12*s,.125*s,.117*s,hl,M.gold,7);
      for(let j=0;j<4;j++)rod(p([.37,.78+j*.26]),p([.77,1.05+j*.26]),s*.064,hl,M.gold,4,s*.013);
    }
    const a=blade([.24,2.21],0),b=blade([-.17,3.04],0);
    rod(a,b,s*.063,tone(c,.71),M.gold,6);
    rod(blade([-.41,2.82],0),blade([.29,2.55],0),s*.06,c,M.gold,5);
  });
}
function beast(p,d,s,k,c,level){
  const dx=d[0],dz=d[2];
  place(...p,Math.atan2(dx,dz),()=>{
    const sz=s*(k===0?1.27:k%3===0?1.05:.94);
    const pt=(a,b,c)=>[a*sz,b*sz,c*sz];
    if(level>1)instance('crest-'+k+'-'+c,sz,53,()=>processionDetail(k,c),29);
    rod(pt(0,-.08,-.13),pt(0,.29,-.13),.145*sz,c,M.spine,5,.125*sz);
    rod(pt(0,.16,.12),pt(0,.56,.14),.115*sz,c,M.spine,5,.09*sz);
    rod(pt(0,.27,-.18),pt(0,.27,.15),.17*sz,c,M.gold,6,.138*sz);
    rod(pt(0,.49,.063),pt(0,.47,.34),.141*sz,c,M.spine,6,.07*sz);
    if(level>1)detail(135,()=>{
      ball(...pt(0,.52,.155),.155*sz,.153*sz,.15*sz,c,M.spine,6);
      if(!k) {
        rod(pt(0,.29,-.1),pt(0,.75,-.1),.115*sz,c,M.spine,7,.14*sz);
        ball(...pt(0,.83,-.1),.12*sz,.139*sz,.125*sz,c,M.spine,6);
      }
      for(const j of [-1,1]){
        if(k%3!==1)rod(pt(.05*j,.57,.14),pt(.14*j,.76-.045*(k%4),.06),sz*.047,c,M.gold,4,.012*sz);
        rod(pt(.09*j,.24,.1),pt(.1*j,-.015,.16),.057*sz,c,M.spine,4);
        if(k%3===1)rod(pt(.1*j,.32,0),pt(.34*j,.52,-.37),.112*sz,c,M.gold,4,.015*sz);
      }
      rod(pt(0,.32,-.24),pt(0,.53,-.34),.092*sz,c,M.gold,4,.045*sz);
    });
  });
}
// Share a hexagonal beam in local Z. Its side normals lie in
// the uniformly scaled XY section, perpendicular to the actual eave.
const tailFrame=new Matrix4();
function rafterTail(a,b,r,c){
  const span=sub(b,a),axis=unit(span);
  const x=unit(cross(axis,abs(axis[1])<.9?[0,1,0]:[1,0,0])),y=cross(axis,x);
  place(...a,0,()=>{
    const m=instance('eave-tail-'+c,1,172,()=>{
      for(let j=0;j<=6;j++){
        const t=j*PI/3,normal=[cos(t),sin(t),0];
        const i=pack.v(normal,normal,c,M.wood,j/6,0);
        pack.v([normal[0],normal[1],1],normal,c,M.wood,j/6,1);
        if(j)pack.quad(i-2,i,i+1,i-1)
      }
    },68);
    m.multiply(tailFrame.set(
      r*x[0],r*y[0],span[0],0,
      r*x[1],r*y[1],span[1],0,
      r*x[2],r*y[2],span[2],0,
      0,0,0,1))
  })
}
// Four ruled, continuously curved slopes. A partial skirt surrounds the upper
// drum. A hipped gable ends the short slopes at the bargeboard spring line.
export function roof(w,d,y,h,opt={}){
  const {level=1, form='hip',color=C.tile,skirt=0,beasts=0}=opt;
  const flatTop=form==='lu';
  const peak=form==='spire', gable=form==='gable'&&!skirt, straight=form==='plain'&&!skirt;
  const till=gable?.46:1, span=d/2;
  const tx=skirt|| (flatTop?span*.706:straight?0:peak?w*.5:gable?min(span*.42,w*.17):min(span,w*.49));
  const tz=skirt||(flatTop?span*.706:span), s=opt.scale||clamp(d/30,.33,1.07);
  const lip=opt.lip||(.27*s+.046);
  const lift=opt.lift??(straight?0:skirt?min(1.48*s,skirt*.28):min(d*.052,h*.24));
  const elaborate=level>=2&&s>.86&&color===C.tile;
  const color2=opt.edge||tone(color,1.06);
  const rC=opt.edge||tone(color,1.095);
  const n=level>1?12:level===1?7:4;
  const e=level>1?24:level===1?12:6;
  const incline=t=>h*t*(.46+.54*Math.pow(t,1.36));
  const rise=t=>{
    if(!opt.rolled||t<.84)return incline(t);
    const v=(t-.84)/.16;
    return mix(incline(t),h*(1.025-.068*(1-v)*(1-v)),v*v*(3-2*v))
  };
  const wing=(u,t)=>lift*Math.pow(max((abs(u)-.48)/.52,0),3.7)*Math.pow(max(1-t/(gable?till:1),0),2.6);
  const insetX=t=>tx*min(1,t/till),insetZ=t=>tz*t;
  for(let side=0;side<4;side++){
    const lateral=side%2;
    if(lateral&&straight){
      place(0,0,0,side*PI/2,()=>{
        const x=w*.5-.083;
        for(let j=0;j<4;j++){
          const a=j/4,b=(j+1)/4;
          quad([-span*(1-a),y+rise(a)-.018,x],[span*(1-a),y+rise(a)-.018,x],[span*(1-b),y+rise(b)+.01,x],[-span*(1-b),y+rise(b)+.01,x],opt.library?0x817e75:0x772620,opt.library?M.fort:M.plaster,d*.65,h*.22,.8)
        }
        if(side===1)box(0,y-.255,0,d,.268,w,opt.library?0x234034:0x552b22,M.wood,.91);
        if(opt.library){
          for(let a of [-1,1])for(let i=0;i<9;i++){
            const p=t=>[a*span*(1-t),y+rise(t)+.112,x+.071];
            beam(p(i/9),p((i+1)/9),.164,.132,rC,M.spine)
          }
          box(0,y-.16,x+.098,d+.071,.156,.17,rC,M.spine)
        }
      });
      continue
    }
    const W=(lateral?d:w)*.5,D=(lateral?w:d)*.5;
    const push=lateral?insetX:insetZ,shrink=lateral?insetZ:insetX;
    const lim=lateral?till:1;
    const shape=(u,t)=>[u*(W-shrink(t)),y+rise(t)+wing(u,t),D-push(t)];
    place(0,0,0,side*PI/2,()=>{
      const N=level>0?(lateral?e:Math.round(e*1.5)):e;
      const J=skirt?max(3,n>>1):n;
      const lineT=j=>gable&&!lateral?(j<=Math.floor(J/2)?till*j/Math.floor(J/2):till+(1-till)*(j-Math.floor(J/2))/Math.ceil(J/2)):j*lim/J;
      const tileSpan=clamp(s*.255+.104,.21,.35);
      if(elaborate){
        const end=Math.floor(W/tileSpan);
        for(let i=-end;i<end;i++){
          const v=(i+.5)*tileSpan/W;
          const p=shape(v,0);
          place(p[0],p[1]-tileSpan*.307,p[2]+.024,0,()=>instance('pan-end',tileSpan,47,eaveEnd,24))
        }
        if(s>.994)detail(38,()=>rollRows(W,shape,shrink,lim,tileSpan,J,color))
      }
      for(let j=0;j<=J;j++){
        const t=lineT(j);
        for(let i=0;i<=N;i++){
          const u=2*i/N-1, p=shape(u,t);
          const du=sub(shape(u+.0001,min(t,.999)),shape(u-.0001,min(t,.999)));
          const dv=sub(shape(u,min(lim,t+.002)),shape(u,max(0,t-.002)));
          const normal=unit(cross(du,dv));
          const edgeDist=min(1,(W-shrink(t))*(1-abs(u))*1.05);
          const shade=(.76+.24*edgeDist)*(1-(skirt?.37:.11)*Math.pow(t,4));
          const k=pack.v(p,normal,opt.trim&&j===0?opt.trim:color,M.tile,p[0]/tileSpan,(t*(lateral?tx/till:tz)+.24*rise(t))/.331,shade);
          if(i&&j)pack.quad(k-N-2,k-N-1,k,k-1)
        }
      }
      for(let i=0;i<N;i++){
        const a=shape(i*2/N-1,0),b=shape((i+1)*2/N-1,0);
        const u=add(a,[0,-lip,0]),v=add(b,[0,-lip,0]);
        quad(u,v,b,a,color2,level?M.eaves:M.spine,(b[0]-a[0])/(tileSpan*8),1,.86,1,a[0]/(tileSpan*8)-.125/8);
        const start=skirt?.41:.223;
        const L=add(shape(i*2/N-1,start),[0,-lip*1.6-.32*s,0]),R=add(shape((i+1)*2/N-1,start),[0,-lip*1.6-.32*s,0]);
        quad(v,u,L,R,C.under,M.wood,1,1,.82,.59);
        if(level){
          const f=add(u,[0,-.1*s,-.056]),g=add(v,[0,-.1*s,-.056]);
          quad(f,g,v,u,opt.library?rC:C.gold,opt.library?M.spine:M.gold,1,1,.85);
          const z=add(f,[0,-.12*s,-.11]),q=add(g,[0,-.12*s,-.11]);
          quad(z,q,g,f,opt.library?0x264f46:C.cinnabar,M.wood);
          if(level>=2)detail(172,()=>{
            // distinct projecting rafter tails below the tiled lip
            const num=max(1,Math.round((b[0]-a[0])/(.322*s)));
            for(let t=0;t<num;t++){
              const v=(t+.5)/num;
              const a=lerp(f,g,v);
              rafterTail(add(a,[0,-.091*s,-.049*s]),add(lerp(L,R,v),[0,-.085,.06]),s*.083,t%4===0?0xb48044:0x884433);
              if(elaborate)tailPlate(a,s);
            }
          })
        }
      }
      if(gable&&lateral){
        const half=span*(1-till);
        const pz=D-tx-.21*s;
        const base=y+rise(till)-.02;
        for(const dir of [-1,1]){
          const path=t=>[dir*span*(1-t),y+rise(t),pz];
          for(let j=0;j<5;j++){
            const a=path(till+(1-till)*j/5),b=path(till+(1-till)*(j+1)/5);
            const c=[a[0],base,pz],dd=[b[0],base,pz];
            if(dir>0)quad(dd,c,a,b,C.cinnabar,M.wood);else quad(c,dd,b,a,C.cinnabar,M.wood);
            const ext=[0,0,.235*s];
            beam(add(a,ext),add(b,ext),s*.36,s*.26,rC,M.spine);
            beam(add(a,[0,-.34*s,.09*s]),add(b,[0,-.34*s,.09*s]),s*.25,.23*s,C.jade,M.wood)
          }
          if(level)beam([dir*half*.64,base+.24*s,pz+.05],[0,base+(y+h-base)*.6,pz+.05],.18*s,.19*s,C.gold,M.gold);
        }
        front(0,base,pz+.06,half*1.68,.74*s,C.paint,M.painted,2);
        box(0,base,pz+.075,.28*s,h-rise(till),.22*s,C.post,M.wood);
      }
      // Projecting hip ridge, dais and corner procession.
      if(!straight){
        const p=t=>shape(1,t);
        const offset=(v,height)=>add(v,[0,height,0]);
        let last=p(0);
        const steps=level>1?14:level?8:4;
        for(let j=1;j<=steps;j++){
          const t=till*j/steps,q=p(t);
          const thick=s*(level>1?.46:.39);
          beam(offset(last,-.12*s),offset(q,-.12*s),thick*1.24,.39*s,tone(rC,.89),M.spine);
          if(level){
            rod(offset(last,.25*s),offset(q,.25*s),thick*.51,rC,M.spine,7);
          }
          last=q;
        }
        if(level){
          const pt=p(0),inner=offset(p(skirt?.37:.188),-lip*1.63-.43*s);
          beam(inner,offset(pt,-lip-.36*s),.42*s,.346*s,C.cinnabar,M.wood);
          beam(add(inner,[0,-.107*s,0]),offset(pt,-lip-.427*s),.365*s,.105*s,C.indigo,M.wood);
        }
        if(beasts>0&&level)detail(level>1?286:200,()=>{
          const stepT=min(till*.85/(beasts+2),.655*s/hypot(tx/till,tz));
          const dir=unit(sub(p(0),p(.04)));
          for(let i=0;i<=beasts;i++){
            const base=offset(p(stepT*(i+.22)),.424*s);
            if(beasts===10)ridgeFigure(offset(base,.056),dir,i);
            else beast(base,dir,s*.83,i,rC,level);
          }
          const h0=offset(p(stepT*(beasts+1.4)),.43*s);
          if(beasts===10)ridgeTerminal(p,h0,dir,stepT);
          else{
            ball(...h0,.43*s,.49*s,.43*s,rC,M.spine,7);
            rod(h0,add(add(h0,dir,-.38*s),[0,.82*s,0]),.29*s,rC,M.gold,6,.12*s)
          }
        })
      }
    })
  }
  const ridgeY=y+h-.09*s, rw=w-2*tx;
  if(flatTop){
    const dd=d-2*tz;
    box(0,y+h-.092,0,rw+.17,.197,dd+.17,C.aged,M.spine);
    for(let i of [-1,1]){
      box(0,y+h,i*dd/2,rw+.43,.29,.327,C.edge,M.spine);
      box(i*rw/2,y+h,0,.327,.29,dd+.43,C.edge,M.spine);
      for(let j of [-1,1])pearl(i*rw/2,y+h+.053,j*dd/2,.632,C.gold)
    }
  }else if(peak){
    lathe(0,y+h-.3*s,0,[[0,.96*s],[.28*s,1.03*s],[.62*s,.65*s],[.76*s,.7*s],[1.04*s,.52*s],[1.37*s,.34*s]],rC,M.spine,10);
    pearl(0,y+h+1.04*s,0,s*1.66,C.gold);
    ball(0,y+h+3.1*s,0,.32*s,.37*s,.32*s,C.gold,M.gold,9)
  }else if(!skirt&&opt.rolled){
    rod([-rw/2-.138,ridgeY+.208*s,0],[rw/2+.138,ridgeY+.208*s,0],.245*s,color,M.spine,10)
  }else if(!skirt){
    box(0,ridgeY,0,rw+.8*s,.69*s,.64*s,tone(color,.94),M.spine);
    box(0,ridgeY+.65*s,0,rw+1.07*s,.24*s,.82*s,rC,M.spine);
    if(level&&!opt.library){
      for(let i of [-1,1]){
        place(0,0,0,i===1?0:PI,()=>front(0,ridgeY+.03*s,.326*s,rw,.57*s,C.paint,M.gilding,max(1,Math.round(rw/5))));
        if(!straight)chiwen(i*rw/2,ridgeY+.46*s,.96*s,i,rC,level);
      }
    }
  }
}
// Grey or gold brick copings along the compound and garden walls.
export function coping(len,y,d,color,up=.54){
  const a=[-len*.5,y+up,0],b=[len*.5,y+up,0];
  for(let s of [-1,1]){
    const p=[-len*.5*s,y,d*.5*s],q=[len*.5*s,y,d*.5*s];
    quad(p,q,s===1?b:a,s===1?a:b,color,M.tile,len/.215,d*2);
  }
  box(0,y+up-.008,0,len+.05,.14,.24,tone(color,1.06),M.spine);
  box(0,y-.12,0,len,.14,d,tone(color,.91),M.spine)
}
