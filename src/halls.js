import {PI, sin,cos,abs,min,max,pack,hypot,clamp,mix,place,instance,sweep,detail,quad,box,cyl,rod,beam,lathe,ball,front,flat,C,M,tone,block,pad,ao,plan,overhead,obstacle,glow,bayLight,shadowFoot} from './masonry.js';
import {bronzeLeaf as openLeaf} from './bronze.js';
import {porch,exposed,corridor} from './overhead.js';
import {throneRoom} from './throne.js';
import {joinery,linkingRings} from './joinery.js';
import {cluster} from './dougong.js';
import {roof,coping} from './roofs.js';
export const names='太和殿 中和殿 保和殿 太和门 午门 乾清门 乾清宫 交泰殿 坤宁宫 神武门 钦安殿 养心殿 体仁阁 弘义阁 文华殿 武英殿 文渊阁 皇极殿 宁寿宫 皇极门 宁寿门 畅音阁 阅是楼 景祺阁 慈宁宫 慈宁门 咸若馆 大佛堂 慈荫楼 长信门 寿康宫 临溪亭 景运门 隆宗门 锡庆门 敛禧门 奉先殿 奉先门 箭亭'.split(' ');
export function wall(x,z,l,angle=0,h=4.7,col=C.plaster,width=1.04,cap=C.tile,y=0){
  place(x,y,z,angle,()=>{
    box(0,0,0,l,h,width,col,M.plaster,.94,false);
    box(0,0,0,l+.012,h*.144,width+.12,0x726760,M.stone,.86,false);
    box(0,h-.3,0,l+.018,.2,width+.22,tone(col,.76),M.wood);
    coping(l+.032,h,width+.65,cap,clamp(width*.42,.36,.83));
    block(0,0,0,l,h+.52,width+.3);
    plan(0,0,l,width,2);ao(0,0,l,width+.5,.8)
  })
}
export function lamp(x,y,z,s){
  glow(x,y,z);
  place(x,y,z,0,()=>{
    cyl(0,.63*s,0,.026*s,.64*s,C.umber,M.wood,6);
    cyl(0,.52*s,0,.27*s,.12*s,C.brass,M.gold,10);
    lathe(0,0,0,[[-.42*s,.24*s],[-.26*s,.41*s],[.05*s,.47*s],[.31*s,.42*s],[.53*s,.26*s]],0xd64119,M.lamp,12);
    cyl(0,-.52*s,0,.25*s,.125*s,C.brass,M.gold,10);
    detail(120,()=>{
      for(let j=0;j<10;j++){
        const a=j*PI*.2,at=(r,h)=>[r*s*sin(a),h*s,r*s*cos(a)];
        rod(at(.26,.51),at(.472,.06),.016*s,C.gold,M.gold,4);
        rod(at(.472,.06),at(.23,-.45),.013*s,C.brass,M.gold,4)
      }
      cyl(0,-1.02*s,0,.074*s,.52*s,C.post,M.wood,8,.032*s);
      ball(0,-.62*s,0,.093*s,.095*s,.093*s,C.gold,M.gold,7)
    });
  });
}
function footing(){
  lathe(0,0,0,[[0,.274,.78],[.091,.281,.98],[.109,.25],[.142,.232],[.183,.245],[.228,.215],[.248,.166,.91]],C.stone,M.stone,12,true,1,3);
  cyl(0,.222,0,.196,.053,0x762e20,M.wood,10)
}
export {openLeaf};
export function column(x,z,h,s,l){
  const r=s*.444;obstacle(x,0,z,2*r,2*r);
  if(l>1)shadowFoot(x,z,2.78*r,2.78*r,.64,true);
  cyl(x,.27*s,z,r,h-.18*s,C.post,M.column,l>1?16:9,r*.948,.84,.83);
  cyl(x,0,z,r*1.36,.32*s,C.stone,M.stone,10);
  if(l>1)detail(186,()=>{
    lathe(x,.17*s,z,[[0,r*1.44,.76],[.1*s,r*1.48],[.207*s,r*1.17],[.24*s,r*1.15],[.29*s,r*1.27]],C.bright,M.stone,14);
    cyl(x,.437*s,z,r*1.073,.117*s,C.umber,M.wood,12);
    for(let j=0;j<3;j++)cyl(x,h-(.28+j*.15)*s,z,r*1.034,.1*s,j===1?C.gold:C.jade,M.wood,11);
  })
}
// Blue-green tiered bracket sets projecting in both plan directions.
export function dougong(x,y,z,s,principal){
  place(x,y,z,0,()=>{
    box(0,0,0,.39*s,.27*s,.43*s,C.indigo,M.wood);
    box(0,.2*s,.197*s,.27*s,.255*s,.85*s,C.jade,M.wood);
    box(0,.37*s,.33*s,.815*s,.175*s,.28*s,0x215369,M.wood);
    box(0,.46*s,.5*s,.22*s,.25*s,.8*s,0x2d836e,M.wood);
    if(principal){
      box(0,.71*s,.61*s,1.3*s,.145*s,.2*s,C.indigo,M.wood);
      box(0,.86*s,.79*s,.294*s,.18*s,.77*s,C.jade,M.wood);
    }
    for(const dir of [-1,1]){
      box(dir*.335*s,.53*s,.37*s,.225*s,.2*s,.415*s,C.jade,M.wood);
      if(principal)box(dir*.55*s,.86*s,.635*s,.225*s,.18*s,.4*s,C.jade,M.wood);
    }
    front(0,.486*s,.905*s,.215*s,.135*s,C.gold,M.gold);
    front(0,.246*s,.63*s,.242*s,.11*s,C.gold,M.gold);
    if(principal)front(0,.89*s,1.184*s,.224*s,.1*s,C.gold,M.gold)
  })
}
function corbel(sign,gilt=false){
  const pt=(x,y,z)=>[x*sign,y,z];
  const edge=[[.24,-1.053],[.538,-1.026],[.756,-.815],[.741,-.704],[.872,-.553],[1.098,-.482],[1.243,-.559],[1.421,-.391],[1.509,-.227],[1.811,-.177],[1.859,.012]];
  const p=(n,z=.177)=>pt(edge[n][0],edge[n][1],z);
  for(let i=0;i<edge.length-1;i++){
    const a=pt(edge[i][0],.003,.177),b=pt(edge[i+1][0],.003,.177);
    const first=pack.count;
    for(const v of [p(i),p(i+1),b,a]){
      pack.v(v,[0,0,sign],gilt?0xe1b361:0x418178,M.pendant,abs(v[0])*.524,v[1]*.91+.988,.976)
    }
    pack.quad(first,first+1,first+2,first+3);
    quad(p(i,.164),p(i+1,.164),p(i+1,-.169),p(i,-.169),gilt?C.brass:C.indigo,gilt?M.gold:M.wood);
    quad(p(i,-.168),p(i+1,-.168),pt(edge[i+1][0],.003,-.168),pt(edge[i][0],.003,-.168),gilt?0xe2a348:C.jade,gilt?M.gold:M.wood);
    rod(p(i,.193),p(i+1,.193),.026,C.gold,M.gold,5)
  }
  for(const [x,y,r] of [[.568,-.775,.139],[.741,-.532,.107],[1.166,-.361,.137],[1.388,-.174,.075]]){
    const pts=[];
    for(let i=0;i<15;i++){
      const a=i*.612,d=r*(1-i/16);
      pts.push(pt(x+d*cos(a),y+d*sin(a),.204))
    }
    sweep(pts,gilt?.041:.021,gilt?0xffd77e:0xd39841,M.gold,5)
  }
}

function decoratedHead(){
  const n=14;
  for(let i=0;i<=n;i++){
    const u=i/n,a=1.327*(u-.5);
    const x=sin(a),z=cos(a);
    const k=pack.v([x*.453,-.289,z*.453],[x,0,z],C.paint,M.capital,u*.998,.001,.964);
    pack.v([x*.491,.537,z*.491],[x,0,z],C.paint,M.capital,u*.998,.998,.894);
    if(i)pack.quad(k-2,k,k+1,k-1)
  }
  for(const t of [-1,1]){
    const x=.296*t;
    rod([x*.947,-.289,.358],[x,.542,.39],.017,0xcca257,M.gold,5)
  }
}
function mountedPlaque(name,depth,y,s,l,scale=1){
  const projection=(l>1?1.762:1.324)*s;
  for(const a of [-1,1]){
    const x=a*.716*scale*s;
    box(x,y+.21*s,depth+projection*.52,.158*s,.142*s,projection,0x582017,M.wood,.693);
    box(x,y+1.946*scale*s,depth+projection*.52,.177*s,.169*s,projection,0x673222,M.wood,.804);
    beam([x,y+.071*s,depth+.331*s],[x,y+.588*s,depth+projection*.94],.139*s,.109*s,C.umber,M.wood)
  }
  plaque(name,depth+projection,y,s*scale,l)
}
export function lintel(w,y,z,n,s,l,upper,gilt=false){
  const k=upper?M.greenBeam:M.painted;
  const h=upper?2.45:2.37;
  box(0,y-h*s,z,w+.67*s,(h+.32)*s,.69*s,C.indigo,M.wood,.84);
  const x=z+.357*s;
  front(0,y-h*s,x,w,1.1*s,C.paint,k,n,1,1,.96);
  front(0,y-1.28*s,x,w,1.17*s,C.paint,k===10?11:10,n,1,.88,.68);
  box(0,y-h*s-.079*s,z,w+.82*s,.122*s,.79*s,C.post,M.wood);
  box(0,y-1.34*s,z,w+.83*s,.098*s,.77*s,0x4c9586,M.wood);
  if(l){
    if(l>1&&!upper){
      for(let j=0;j<n;j++){
        for(const sign of [-1,1]){
          const x=((j+(sign<0?1:0))/n-.5)*w;
          place(x,y-h*s,z+.117*s,0,()=>instance((gilt?'gold-':'corbel-')+sign,min(s,w/n*.255),117,()=>corbel(sign,gilt),52))
        }
      }
    }
    box(0,y-.26*s,z+.31*s,w+1.12*s,.18*s,.97*s,0x266964,M.wood);
    if(l>1) {
      box(0,y-1.32*s,z+.08*s,w+.87*s,.034*s,.805*s,C.gold,M.gold);
      box(0,y-.06*s,z+.53*s,w+1.83*s,.23*s,1.53*s,C.umber,M.wood);
      box(0,y-.225*s,z+1.158*s,w+1.47*s,.137*s,.262*s,0x1e4550,M.wood);
      box(0,y-.113*s,z+1.188*s,w+1.44*s,.026*s,.279*s,0xc79441,M.gold);
      front(0,y-.223*s,z+1.301*s,w+1.47*s,.132*s,C.paint,M.tie,n*12,1,.96);
    }
    detail(l>1?240:103,()=>{
      for(let j=0;j<=n;j++){
        const x=(j/n-.5)*w;
        if(l>1){
          cluster(x,y-1.24*s,z+.34*s,s,true,upper);
          if(j!==n){
            const m=clamp(Math.round(w/n/(1.423*s)),2,5);
            for(let a=1;a<m;a++)cluster(x+w/n*a/m,y-1.174*s,z+.27*s,s*.927,false,upper)
          }
        }else place(x,y-1.24*s,z+.34*s,0,()=>{
          instance('bracket-short',s,103,()=>dougong(0,0,0,1,true),72)
        })
      }
    });
  }
}
export function plaque(name,z,y,s,l){
  const k=names.indexOf(name);
  if(k<0)return;
  const horizontal=['乾清宫','太和门'].indexOf(name);
  const wide=horizontal!==-1;
  const w=(wide?4.91:2.04)*s,h=(wide?2.21:3.04)*s;
  box(0,y,z,w,h,.28*s,0x80391e,M.wood);
  if(k>=24){
    const u=w*.5,v=z+.142*s;
    quad([-u,y,v],[u,y,v],[u,y+h,v],[-u,y+h,v],C.paint,M.westPlate,.999,1,1,1,k-24);
  }else front(0,y,z+.142*s,w,h,C.paint,wide?M.overhead+horizontal:k>=16?M.sidePlate+k-16:M.plate+k);
  for(const a of [-1,1]){
    box(a*w*.49,y-.06*s,z+.1*s,.099*s,h+.17*s,.16*s,C.brass,M.gold);
    if(l>1)detail(127,()=>{
      const strip=wide?.327*s:.311*s;
      const x=a*(w*.5-strip*.46);
      const n=wide?5:6;
      box(x,y,z+.151*s,strip,h,.091*s,0xa67636,M.gold);
      for(let i=0;i<n;i++){
        const Y=y+i*h/n,f=z+.208*s;
        quad([x-strip*.5,Y,f],[x+strip*.5,Y,f],[x+strip*.5,Y+h/n,f],[x-strip*.5,Y+h/n,f],
          C.paint,M.frame,.497,.998,1,1,a===1?.5:.001);
      }
      for(const d of [-1,1])rod([x+d*strip*.496,y,z+.201*s],[x+d*strip*.496,y+h,z+.201*s],.025*s,C.gold,M.gold,6);
      for(const d of [0,h])ball(a*w*.504,y+d,z+.117*s,.098*s,.119*s,.103*s,C.gold,M.gold,7)
    })
  }
  for(const a of [0,h])box(0,y+a-.049*s,z,w+.35*s,.11*s,.39*s,C.gold,M.gold)
}
function innerDoor(w,h,x,z,kind,s,l,open=false,empty=false){
  if(open){
    if(!empty)front(x,0,z+.003,w,h,0x251916,M.wood);
    for(let a of [-1,1])front(x+a*w*.406,0,z+.02,w*.189,h,C.paint,kind,.27,1,.89,.73)
  }else front(x,0,z,w,h,C.paint,kind,1,1,.98,.79);
  if(open){
    for(let i of [-1,1])box(x+i*w*.321,.06,z+.075*s,.154*s,h,.16*s,C.umber,M.wood);
    box(x,.04,z+.121*s,w*.66,.163*s,.32*s,C.umber,M.wood);
    for(let j=0;j<=9;j++)box(x+(j/9-.5)*w*.67,0,z+.177*s,.039*s,.91*s,.04*s,C.brass,M.gold);
    for(let j of [.29,.84])box(x,j*s,z+.191*s,w*.69,.046*s,.052*s,C.brass,M.gold);
  }
  if(!l)return;
  detail(l>1?137:64,()=>{
    for(let j=0;j<=4;j++){
      if(open&&j!==0&&j!==4)continue;
      const t=x+(j/4-.5)*w;
      box(t,0,z+.05*s,(j===0||j===4?.145:.065)*s,h,.098*s,C.cinnabar,M.wood,.86);
    }
    for(const f of (open?[.07,.995]:[.07,.28,.845,.995])){
      box(x,h*f-.04*s,z+.061*s,w,.078*s,.132*s,C.umber,M.wood,.86);
      if(l>1)box(x,h*f+.03*s,z+.093*s,w,.022*s,.098*s,C.brass,M.gold);
    }
    if(!open&&l>1){
      for(const sign of [-1,1]){
        const v=x+sign*.15*s;
        cyl(v,h*.327,z+.144*s,.04*s,.27*s,C.brass,M.gold,7);
        ball(v,h*.37,z+.122*s,.076*s,.078*s,.07*s,C.gold,M.gold,7);
      }
    }
  })
}
function face({w,d,n,h,s,l,name,screen,side,gate,balcony,lit,through,recess}){
  const span=w/n;
  const ht=h-2.37*s;
  const inZ=d/2-recess;
  const fa=!side||side===2;
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*span;
    if(fa&&!gate&&abs(x)+span*.5<=w*.5-recess*.9){
      const imperial=name==='太和殿'&&!side;
      const open=imperial&&abs(x)<span*1.6;
      bayLight(x,0,inZ+.047,span,ht,recess,open?.37:imperial?.649:side?.187:lit?.448:.286)
    }
    let detailed=false;
    if(screen)place(0,0,inZ+.029*s,0,()=>{
      detailed=joinery(screen,side,i,n,span,recess,ht+.08*s,s)
    });
    if(!detailed&&fa&&(abs(x)+span*.5<=w*.5-recess*.9||recess<.8)){
      const door=gate?M.gate:(abs(x)<span*2.35||!lit?M.door:M.lightDoor);
      if(!through || abs(x)>span*(n===3?.5:1.05))innerDoor(span,ht+.08*s,x,inZ+.029*s,door,s,l,!side&&((name==='太和殿'&&abs(x)<span*1.6)||(name==='午门'&&abs(x)<span*.5)),name==='太和殿');
      if(!through&&l&&side===0&&abs(x)<span*2.1)detail(240,()=>box(x,.017,inZ+.29*s,span,.17*s,.54*s,C.umber,M.wood));
    }
  }
  for(let j=side%2?1:0;j<=n-(side%2?1:0);j++){
    const x=(j/n-.5)*w;
    column(x,d/2,ht+.38*s,s,l);
    if(l>1)place(x,ht,d/2,0,()=>instance('column-head',s,119,decoratedHead,45))
  }
  lintel(w,h,d/2,n,s,l,false,name==='皇极殿'||name==='宁寿宫');
  if(name==='宁寿宫'&&!side)linkingRings(w,ht,d/2+.116*s,n,s);
  if(!side&&name&&!balcony)mountedPlaque(name,d/2,h-2.67*s,s,l,.87);
  if(l&&fa&&lit)detail(260,()=>{
    for(let i=0;i<n;i++){
      const x=(i+.5-n/2)*span;
      if(abs(x)>w*.49||abs(x)<span*.75||((n>8)&&(i%2===1)))continue;
      lamp(x,ht-1.23*s,d/2+.13*s,s*.96)
    }
  })
}
// Parameter w,d measure the column grid. The roof and the stone floor
// extend independently beyond that grid. H denotes height to the ridge cap.
export function hall(x,z,w,d,H,opt={}){
  const {y=0,angle=0,n=7,m=3,l=1,style='hip',double=false,name='',gate=false,lit=false,
    through=false,base=.67,over=null,color=C.tile,beasts=l===2?7:l===1?3:0}=opt;
  const s=opt.s||clamp(min(d/22,H/(double?20:13)),.46,1.04);
  const reach=over??(3.47*s+.34);
  const h=opt.h??(double?H*.37:H*(style==='spire'?.44:.528));
  const drop=opt.drop??min(3.45*s,d*.17,w/n*.85);
  place(x,y,z,angle,()=>{
    if(base){
      box(0,0,0,w+3*s,base,d+3*s,C.block,M.stone,1,false);
      box(0,base*.79,0,w+3.38*s,base*.21,d+3.38*s,C.stone,M.slab);
      if(y<10)pad(0,base,0,w+3.38*s,d+3.38*s);
    }
    plan(0,0,w+reach*1.3,d+reach*1.3,l>1?1:0);
    ao(0,0,w+2*s,d+2*s,1);
    if(y>=8&&y<10)shadowFoot(0,0,w+3*s,d+3*s,.82);
    place(0,base+.008,0,0,()=>{
      const W=w-drop*2,D=d-drop*2;
      const royal=name==='太和殿';
      if(royal){
        throneRoom(W,D,h,s,w/n);
        block(0,0,0,W+.25,H,D+.25)
      }else if(!through){
        const bricks=name==='箭亭';
        box(0,0,0,W,h+.25*s,D,bricks?0xa4a096:C.plaster,bricks?M.ashlar:M.plaster,.85,false);
        box(0,0,0,W+.02,.86*s,D+.02,0x68544a,M.stone,.93,false);
        block(0,0,0,W+.25,H,D+.25);
      }else{
        const openings=n===3?1:3,doorW=openings*w/n;
        for(const a of [-1,1]){
          const v=(W-doorW)/2;
          box(a*(v+doorW)/2,0,0,v,h+.25*s,D,C.plaster,M.plaster,.95,false);
          block(a*(v+doorW)/2,0,0,v,H,D)
        }
        for(const a of [-1,1]){
          box(a*doorW/2,0,0,.21*s,h-2.21*s,D+.31*s,C.umber,M.wood);
          if(openings===3){
            box(a*doorW/6,0,0,.33*s,h-2.21*s,D+.21*s,C.cinnabar,M.wood);
            block(a*doorW/6,0,0,.33*s,h-2.21*s,D+.21*s)
          }
          if(name!=='景运门'&&name!=='隆宗门'){
            // A studded leaf swings through ninety degrees to rest
            // against each jamb. The direction is mirrored on the back.
            for(let j=0;j<openings;j++){
              const gap=w/n,mid=(j+.5-openings/2)*gap;
              openLeaf(mid+a*(gap*.5-.264*s),.024,.5*D,a,min(gap*.472,D*.761),h-2.422*s)
            }
          }
        }
      }
      if(name==='景运门'||name==='隆宗门')exposed({width:w,depth:d,n,h,H,s});
      else{
        if(!royal)box(0,h-2.01*s,0,w+.12*s,2.38*s,d+.12*s,C.under,M.wood);
        if(royal||l===2&&name||through)porch({name,level:l,width:w,depth:d,n,m,h,drop,s,through})
      }
      for(let side=0;side<4;side++){
        const f=side%2;
        place(0,0,0,side*PI/2,()=>face({w:f?d:w,d:f?w:d,n:f?m:n,h,s,l,name,screen:opt.screen||name,side,gate,balcony:double,lit,through,recess:drop}))
      }
      const ww=w+reach*2,dd=d+reach*2;
      overhead(0,0,0,ww,H+.8,dd);
      if(double){
        const setback=opt.setback??min(4.4*s,d*.164);
        const skirt=reach+setback+.19*s;
        const sh=opt.sh??H*.117, high=opt.high??H*.593;
        const uw=w-2*setback,ud=d-2*setback;
        roof(ww,dd,h,sh,{level:l,color,skirt,beasts,scale:s});
        if(royal){
          box(0,13.43,0,uw,high-13.43+.47*s,ud,0x5c2c24,M.wood,.86);
          for(let side of [-1,1]){
            box(0,h,side*(ud/2-.157),uw,5.01,.31,0x5c2c24,M.wood,.86);
            box(side*(uw/2-.15),h,0,.31,5.01,ud,0x5c2c24,M.wood,.86)
          }
        }else box(0,h,0,uw,high-h+.47*s,ud,0x5c2c24,M.wood,.86);
        for(let i=0;i<4;i++)place(0,0,0,i*PI/2,()=>{
          const a=i%2?ud:uw,b=i%2?uw:ud,k=max(2,(i%2?m:n)-2);
          const sy=(high-h-sh+.15*s)/2.4;
          front(0,h+sh-.12*s,b/2+.044*s,a,high-h-sh+.25*s,C.paint,M.greenBeam,k,1,.92,.72);
          for(let j=0;j<=k;j++){
            const t=(j/k-.5)*a;
            box(t,h+sh-.21*s,b/2,.32*s,high-h-sh+.5*s,.5*s,C.post,M.wood)
          }
          lintel(a,high,b*.5,k,min(s,sy),l,true);
          if(!i&&name){
            // A low suspension keeps the inscription clear of the upper
            // eave, even from the elevated visitor approach.
            const offset=royal?.92:.691;
            mountedPlaque(name,b*.5,h+sh-offset*s,s,l)
          }
        });
        roof(uw+reach*1.87,ud+reach*1.87,high,H-high-.76*s,{level:l,color,edge:opt.edge,form:style,beasts,scale:s});
      }else{
        roof(ww,dd,h,H-h-.76*s,{level:l,color,edge:opt.edge,form:style,beasts,scale:s});
      }
    })
  })
}
// Colonnades, bookend halls and the small residential wings.
export function wing(x,z,w,d,a=0,opt={}){
  const {color=C.tile,base=.46,y=0,high=false,open=false,kind=0,gray=false}=opt;
  const s=clamp(d/10,.6,1.16);
  const h=opt.h||((high?6.6:4.7)*s),n=opt.n??max(1,Math.round(w/(3.8*s)));
  const depth=d*.5;
  place(x,y,z,a,()=>{
    box(0,0,0,w+.36,base,d+.45,C.block,M.stone,.94,false);
    box(0,base,open?-d*.26:-d*.11,w,h,d*(open?.42:.76),gray?0x958a77:C.plaster,M.plaster,.84,false);
    box(0,h+base-.45*s,0,w,.56*s,d+.04,0x51251f,M.wood);
    if(!open)front(0,base+.27*s,d*.27+.02,w,h-1.28*s,C.paint,kind?M.lightDoor:M.door,n,1,.84,.63);
    front(0,h+base-1.08*s,depth+.025,w,1.03*s,C.paint,M.painted,n,1,.99,.7);
    box(0,h+base-1.26*s,depth-.08,w,.22*s,.42*s,C.cinnabar,M.wood);
    for(let i=0;i<=n;i++){
      const xx=(i/n-.5)*(w-.27*s);
      const z=depth-.17*s;
      cyl(xx,base,z,.178*s,h-.44*s,C.post,M.column,9,.163*s,.91,1);
      obstacle(xx,base,z,.481*s,.481*s);
      place(xx,base,z,0,()=>instance('gallery-base',s,134,footing,81))
    }
    if(open)corridor(w,d,h+base,n,s);
    const e=(opt.over??1.13)*s,ww=w+2*e,dd=d+2.55*s;
    overhead(0,0,0,ww,h+base+d*.32,dd);
    roof(ww,dd,h+base,clamp(d*.29,1.75,4.2),{level:0,form:opt.style||'plain',color,scale:s*.51});
    plan(0,0,w,d);ao(0,0,w,d,.8);
    block(0,0,open?-d*.26:-d*.11,w,h+base+2.8,d*(open?.42:.76));
    if(y<10)pad(0,base,0,w+.36,d+.45)
  })
}
