// Courtyard landmarks away from the principal axis. Large dimensions are
// in metres, with offsets fitted to the visitor plan rather than a survey.
import {PI,TAU,sin,cos,min,max,hypot,abs,clamp,mix,rng,batch,place,detail,quad,box,cyl,front,flat,rod,beam,lathe,ball,C,M,tone,block,pad,ao,plan,overhead,obstacle} from './masonry.js';
import {roof,coping} from './roofs.js';
import {column,dougong,lintel,plaque,hall,wing,wall,lamp} from './halls.js';
import {rail,stairs,terrace} from './terraces.js';
import {sundial} from './timekeepers.js';
import {dials} from './solar.js';
import {vat,burner,crane,tortoise} from './furnishings.js';
import {gardenStone,ponds} from './orchard.js';
import {guardian} from './guardians.js';
import {longevityPortal} from './east.js';
import {theatre,theatreLane} from './opera.js';
import {dragonWall} from './nine-dragons.js';
const sides=[-1,1],half=PI/2;
const jade=0x2d6c58;
function portal(x,z,w,d,opening=7,angle=0,height=4.285){
  const u=(w-opening)*.5;
  place(x,0,z,angle,()=>{
    for(let s of sides)wall(s*(u+opening)*.5,0,u,0,height);
    if(opening<.1||d<1)return;
    const W=max(10.43,opening+4.91);
    hall(0,0,W,d,7.708,{l:1,base:.263,n:5,m:2,through:true,gate:true,style:'gable',beasts:3})
  })
}
function path(x,z,w,d){
  flat(x,.024,z,w,d,0xc0b5a2,M.slab);
  for(let s of sides){
    flat(x+(w/2-.157)*s,.032,z,.31,d,C.stone,M.marble);
    flat(x+(w/2-.448)*s,.031,z,.21,d,0x897864,M.stone)
  }
}
function gardenBridge(){
  const [x,z,width,depth]=ponds[2];
  place(x,0,z,0,()=>{
    const r=depth*.5,w=width*.5,d=1.932;
    for(const s of sides){
      box(0,-1.89,s*(r+.09),width+.31,1.906,.25,C.block,M.stone);
      for(const a of sides)box(s*(w+.08),-1.89,a*(r-.536),.24,1.91,1.098,C.block,M.stone);
      box(s*(w+.08),-.241,0,.297,.264,depth,C.block,M.stone);
      rail([s*w,.014,-r],[s*w,.014,r],.698,1);
      for(const a of sides)rail([s*w,.014,a*r],[s*d,.014,a*r],.711,1)
    }
    const H=t=>.976-.918*t*t;
    const arch=t=>.641-1.666*t*t-.395*t**6;
    for(let j=0;j<20;j++){
      const u=j/10-1,v=(j+1)/10-1,z=u*r,Z=v*r,y=H(u),Y=H(v);
      const r0=arch(u),r1=arch(v);
      quad([-d,y,z],[-d,Y,Z],[d,Y,Z],[d,y,z],C.stone,M.marble,1,1);
      quad([-d,r0,z],[d,r0,z],[d,r1,Z],[-d,r1,Z],C.block,M.stone,1,.6,.62);
      pad(0,(y+Y)/2,(z+Z)/2,d*2,Z-z,(Y-y)/(Z-z));
      for(const s of sides){
        const x=d*s;
        quad([x,r0,z],[x,r1,Z],[x,Y,Z],[x,y,z],C.rail,M.stone,.55,1,.721,1);
        beam([x,r0,z],[x,r1,Z],.1,.171,C.stone,M.marble);
        beam([x,y-.068,z],[x,Y-.068,Z],.253,.139,C.rail,M.marble);
        if(j%4===0)rail([x,y,z],[x,H(u+.4),(u+.4)*r],.74,2)
      }
    }
  })
}
function archive(){
  const green=0x255e4c,black=0x454947;
  place(199,0,73.75,0,()=>{
    const W=30.12,D=11.712;
    plan(0,0,33.2,15.2,1);ao(0,0,W,D,1);
    overhead(0,0,0,W+4.146,13.89,D+4.428);
    box(0,.01,0,W+2.057,.836,D+2.57,C.block,M.stone);
    pad(0,.846,0,W+2.057,D+2.57);
    stairs(0,7.122,7.788,2.273,0,.864,0,{l:1,s:.76});
    block(0,0,-.415,W+.27,10.47,D-2.606);
    box(0,.852,-.422,W,9.86,D-2.659,0x1e473a,M.wood);
    for(const a of sides)place(0,0,0,a===1?0:PI,()=>{
      const frontEdge=D/2;
      for(let k=0;k<2;k++){
        const y=k?6.729:.857,h=k?3.264:4.333;
        for(let i=0;i<6;i++){
          const x=(i-2.5)*W/6;
          front(x,y+.046,k?4.324:4.267,W/6-.026,h-.673,C.paint,M.gardenDoor);
          front(x,y+h-.701,frontEdge+.026,W/6,.563,C.paint,M.greenBeam);
          for(let s of sides){
            if(i===5||s===-1){
              const X=x+s*W/12;
              cyl(X,y,frontEdge,.181,h-.141,green,M.column,12);
              if(!k)obstacle(X,y,frontEdge,.411,.421);
              lathe(X,y,frontEdge,[[0,.274],[.117,.275],[.193,.227]],C.stone,M.marble,12);
            }
          }
          detail(118,()=>{
            // Deep green mortise rails and the four sliding leaves of each bay
            const f=k?4.324:4.267;
            for(let j=0;j<5;j++){
              const xx=x+(j-2)*W/24;
              box(xx,y+.04,f+.026,j===0?.139:.058,h-.68,.083,green,M.wood);
              if(j===2){
                for(let t of sides)cyl(xx+t*.069,y+1.09,f+.089,.022,.184,C.brass,M.gold,7)
              }
            }
            for(let t of [.073,.287,.882])box(x,y+(h-.68)*t,f+.036,W/6,.081,.099,green,M.wood)
          });
          if(k||i<2||i>3){
            for(let yy of [.103,.218,.76])box(x,y+yy,frontEdge,W/6,.067,.077,green,M.wood);
            for(let j=0;j<6;j++){
              const X=x-2.126+j*.838;
              for(let s of sides){
                box(X+.345*s,y+.233,frontEdge,.057,.52,.057,green,M.wood);
                box(X,y+.422+s*.135,frontEdge,.362,.057,.057,green,M.wood)
              }
              box(X-.181,y+.288,frontEdge,.049,.272,.07,green,M.wood)
            }
          }
          for(let j=0;j<4;j++)dougong(x+(j-1.5)*1.21,y+h-.146,frontEdge,.393,true)
        }
        box(0,y+h-.717,frontEdge-.147,W,.639,.241,green,M.wood)
      }
      for(let i=0;i<2;i++){
        const x=(i-.5)*8.774;
        lamp(x,3.407,5.914,.698)
      }
      box(0,5.747,frontEdge-.717,W,.986,1.416,green,M.wood);
      box(0,6.531,frontEdge-.334,W,.211,1.114,green,M.wood);
      box(0,5.206,frontEdge-.773,W,.257,2.073,green,M.wood);
      for(const [h,d] of [[5.395,.35],[10.363,.549]])detail(123,()=>{
        for(let j=-49;j<=49;j++){
          const x=j*.323;
          rod([x,h-.088,frontEdge+1.56],[x,h+d,frontEdge-.722],.056,0x265143,M.wood,6)
        }
      });
      front(0,5.91,frontEdge+.013,W,.721,C.paint,M.gardenDoor,7);
      place(0,0,frontEdge+.294,0,()=>{
        const A=[-16.5,5.509,1.478],B=[16.5,5.509,1.478],P=[16.5,6.432,-1.269],Q=[-16.5,6.432,-1.269];
        quad(A,B,P,Q,black,M.tile,118,10);
        box(0,5.399,1.471,33.194,.164,.25,jade,M.spine);
        for(let a of sides)beam([a*16.52,5.545,1.489],[a*16.52,6.467,-1.28],.188,.153,jade,M.spine)
      });
    });
    for(let a of sides)place(0,0,0,a*half,()=>{
      const edge=W/2+.116;
      box(0,.86,edge,D+1.872,9.592,.626,0x857f75,M.fort);
      box(0,.86,edge,D+1.907,.433,.685,0x635c56,M.stone);
      for(let i of [1.32,6.287,10.26])box(0,i,edge,D+1.914,.143,.727,0x80776d,M.stone);
      for(let s of sides)box(s*6.763,.866,edge,.228,9.463,.748,0x837f75,M.fort);
      for(const s of sides){
        const P=(u,y,v)=>[u*s,y,edge+v];
        quad(P(6.78,10.433,.311),P(0,10.433,.311),P(0,13.328,.311),P(6.781,10.474,.311),0x897e70,M.fort);
        beam(P(6.854,10.461,.298),P(0,13.247,.298),.214,.22,green,M.spine);
      }
    });
    box(0,10.319,0,W,1.15,D,green,M.wood);
    roof(33.54,15.311,10.56,3.16,{level:1,form:'plain',library:true,edge:jade,color:black,scale:.548,beasts:0});
    plaque('文渊阁',6.756,8.468,.735,1)
  })
}
function wenwu(s){
  const x=s*199,isEast=s===1,z=150;
  batch(()=>{
    for(const a of sides){
      if(isEast){
        const X=x+46.17*a;
        wall(X,69.292,33.718,half,4.96);
        portal(X,126.811,57.862,6.16,7.195,a*half,4.96);
        wall(X,179.91,49.18,half,4.96);
        // A perforation through the wall lets the narrow lateral channel feed the pool.
        place(X,0,92.049,half,()=>{
          box(0,.222,0,12.31,4.741,1.044,C.plaster,M.plaster);
          box(0,-.076,0,12.38,.438,1.32,C.block,M.stone);
          coping(12.4,4.95,1.821,C.tile,.428);
          for(let i=-14;i<=14;i++)cyl(i*.28,-1.067,0,.033,1.161,C.bronze,M.copper,5);
          block(0,.124,0,12.37,5.19,1.191)
        })
      }else portal(x+a*46.17,128.39,151.86,6.16,7.195,a*half,4.96);
      wing(x+a*39.68,165.86,58.429,7.99,-a*half,{open:true});
      if(isEast){
        wing(x+a*39.68,77.24,11.43,8.387,-a*half,{open:true});
        wing(x+a*39.68,110.81,20.33,8.387,-a*half,{open:true});
      }else wing(x+a*39.68,96.62,48.76,8.397,-a*half,{open:true});
      hall(x+a*32.1,151.32,22.94,9.78,9.718,{angle:-a*half,base:.583,n:5,m:3,style:'plain',l:1});
      wing(x+a*28.91,201.94,29.52,7.318,0,{open:true});
      wing(x+a*31.57,110.85,8.94,7.184,0,{kind:1});
      wall(x+a*28.17,204.54,36.73,0,5.34);
      vat(x+a*14.37,0,169.91,.934)
    }
    portal(x,52.43,92.59,6.419,7.624,PI,4.745);
    hall(x,204.4,20.44,9.176,10.488,{n:5,m:3,style:'gable',through:true,gate:true,base:.472,l:1,lit:true});
    path(x,186.45,7.29,47.79);
    for(let s of sides)flat(x+s*24.616,.029,151.7,3.535,83.32,0xc1b8a7,M.slab);
    terrace(x,141.98,39.73,51.356,1.561,{ramp:2.86,cuts:[[0,8.8]],l:1});
    hall(x,z,31.72,14.57,14.49,{y:1.561,n:5,m:3,l:2,base:.425,name:isEast?'文华殿':'武英殿',style:'gable',lit:true,s:.757,beasts:7});
    stairs(x,158.583,9.384,1.412,1.554,.442,0,{rails:false});
    hall(x,124.377,30.212,12.155,12.479,{y:1.56,base:.421,n:5,m:3,l:1,style:'gable',lit:false,s:.671,beasts:5});
    wing(x,136.454,15.23,6.228,half,{y:1.562,base:.414,h:5.82,open:true});
    if(isEast){
      gardenBridge();archive();
      path(x,106.289,4.09,17.119);
      const r=rng(14144);
      for(const a of sides){
        gardenStone(x+21.7*a,74.55,1.758,r);
        gardenStone(x+20.4*a,97.259,.879,r)
      }
      hall(x+28.88,80.43,6.204,6.12,8.123,{style:'spire',base:.551,l:1,n:3,m:3,s:.394});
      wing(x-26.418,73.917,14.43,7.888,0,{kind:1})
    }else{
      hall(x-18.14,76.32,16.523,8.841,9.27,{style:'gable',base:.433,l:1,n:3,m:3});
      wing(x+17.39,76.32,19.41,9.312,0,{kind:1,high:true});
      flat(x,.018,91.434,35.27,8.637,0xaaa18e,M.gravel);
      for(let a of sides)wall(x+26.29*a,99.217,38,0,4.81)
    }
  })
}
function residence(){
  // Hall of Mental Cultivation, the front and back suites and their passage.
  batch(()=>{
    const x=-124.92,z=-261.37;
    for(let s of sides){
      wing(x+s*42.91,z,44.175,8.31,-s*half,{open:true});
      wing(x+s*29.99,z-21.92,20.98,8.142,0,{kind:1});
      wing(x+s*31.737,z+.07,17.038,10.33,0,{kind:1,style:'gable'});
      wing(x+s*27.77,z+19.879,16.287,7.93,-s*half,{kind:1});
      wall(x+s*31.781,z+32.311,39.89,0,4.4);
      wall(x+s*50.771,z,64.426,half,4.19);
      vat(x+17.27*s,.013,z+12.72,.863)
    }
    wall(x,z-31.483,101.314,0,4.87);
    hall(x,z+32.24,21.637,8.871,9.08,{gate:true,through:true,style:'gable',base:.341,n:5,m:3,l:1});
    path(x,z+21.58,5.871,32.484);
    terrace(x,z,39.31,19.683,.728,{cuts:[[-11.9,5.416],[0,6.425]],l:0,back:false,side:false,ramp:0});
    hall(x,z,36,12,10.732,{n:9,m:3,style:'gable',screen:"养心殿",l:2,base:.403,y:.728,s:.592,lit:true});
    for(let q of [-1,0])place(x+q*11.914,1.136,z+7.61,0,()=>{
      if(q===0)plaque("养心殿",2.342,3.54,.421,2);
      roof(11.873,5.712,4.807,1.611,{form:'plain',level:1,scale:.35});
      for(let a of sides){
        column(a*4.881,1.991,4.375,.463,2);
        lamp(3.627*a,3.025,2.117,.659)
      }
      box(0,4.133,1.856,10.022,.654,.432,C.cinnabar,M.wood);
      front(0,4.16,2.089,10,.572,C.paint,M.greenBeam,2)
    });
    hall(x,z-21.92,30.36,11.156,10.79,{style:'gable',n:5,m:3,l:1,base:.76,lit:true});
    wing(x,z-10.83,10.068,6.103,half,{base:.883,open:true});
    for(let a of sides){
      wing(122.43+a*37.19,-259.91,49.8,8.4,-a*half,{open:true});
      wall(122.43+a*46.36,-260.6,64.49,half,4.49);
      wall(122.43+a*29.87,-228.38,34.41,0,4.265)
    }
    hall(122.43,-260.35,31.37,15.77,14.68,{n:7,m:3,l:1,style:'hip',base:1.29});
    hall(122.43,-281.4,31.98,11.82,11.41,{n:7,m:3,l:1,style:'gable',base:.804});
    hall(122.43,-228.38,24.27,9.285,9.766,{n:5,m:3,l:1,style:'gable',through:true,gate:true,base:.514})
  })
}
export function sideCourts(){
  wenwu(-1);wenwu(1);residence();
  dragonWall(296,-81.4);
  longevity();theatre();
}
// Three brick vaults and four smaller turrets form the seven roofs of
// the screen gate south of the Palace of Tranquil Longevity.
function glazedGate(){
  const clay=0xa63825,glaze=0x218270,blue=0x265273,ochre=0xe6a43b;
  const step=7.482;
  const turret=(x,w,top,h,form)=>{
    place(x,0,0,0,()=>{
      box(0,top-.891,0,w-.282,.992,1.67,blue,M.ceramic);
      for(const a of sides)place(0,0,0,a===1?0:PI,()=>{
        front(0,top-.914,.853,w-.317,.422,C.paint,M.greenBeam,w>4?2:1);
        box(0,top-.468,.846,w-.19,.092,.259,ochre,M.ceramic);
        const cols=w>4?9:5;
        for(let i=0;i<cols;i++){
          const x=(i/(cols-1)-.5)*(w-.676);
          dougong(x,top-.376,.89,.324,false)
        }
        for(const s of sides){
          const x=s*(w/2-.293);
          cyl(x,top-1.947,.908,.119,1.623,ochre,M.ceramic);
          lathe(x,top-2.321,.908,[[0,.013],[.126,.165],[.225,.181],[.264,.123],[.284,.17],[.367,.179],[.403,.093]],ochre,M.ceramic,9);
          for(let i=0;i<4;i++)box(x-s*(.121+i*.169),top-1.398+i*.107,.909,.204,.512-.11*i,.175,glaze,M.ceramic)
        }
      });
      roof(w+.97,3.184,top, h,{level:1,form,beasts:form==='hip'?3:0,scale:.245,edge:C.tile})
    })
  };
  plan(0,0,28.33,4.582,1);
  overhead(0,0,0,27.816,8.678,3.724);
  ao(0,0,28,2.673,1);
  box(0,.01,0,27.54,.414,4.49,C.stone,M.marble);
  pad(0,.424,0,27.54,4.49);
  for(const s of sides){
    stairs(0,2.213*s,21.64,1.371,0,.427,s===1?0:PI,{l:1,rails:false});
    wall(31.774*s,0,36.071,0,4.827);
    turret(3.741*s,2.097,5.668,.643,'plain');
    turret(11.714*s,3.216,5.442,.742,'hip')
  }
  for(const j of [0,-1,1]){
    const x=j*step,R=j?1.463:1.829,y=j?3.368:3.789,H=j?6.21:7.284;
    const t=j?5.032:5.839;
    place(x,0,0,0,()=>{
      const f=step/2;
      for(const sign of sides){
        const w=f-R,X=sign*(f+R)/2;
        box(X,.419,0,w,(j?4.741:4.973),1.492,clay,M.plaster);
        const raised=t*.5-R-.128;
        box(sign*(R+raised*.5),4.962,0,raised,H-5.354,1.492,clay,M.plaster);
        block(X,.419,0,w,H-1.019,1.595);
        box(X,.427,0,w,.274,1.756,C.stone,M.marble);
        box(X,.704,0,w,.174,1.63,C.block,M.marble);
        box(X,.875,0,w,.128,1.772,C.rail,M.marble)
      }
      box(0,y+R,0,R*2,H-y-R-.453,1.474,clay,M.plaster);
      for(let i=0;i<24;i++){
        const a=i/24*PI,b=(i+1)/24*PI;
        const arc=(a,d,z)=>[d*cos(a),y+d*sin(a),z];
        const p=arc(a,R,.751),q=arc(b,R,.751);
        quad(p,q,arc(b,R,-.751),arc(a,R,-.751),C.post,M.wood,1,1,.763);
        for(let s of sides){
          const pt=arc(a,R,.746*s),qt=arc(b,R,.746*s);
          quad(pt,qt,[qt[0],R+y+.025,qt[2]],[pt[0],R+y+.025,pt[2]],clay,M.plaster);
          for(const [d,w,c] of [[0,.09,ochre],[.09,.165,glaze],[.255,.049,ochre]]){
            const pos=(.762+d*.07)*s;
            quad(arc(a,R+d,pos),arc(b,R+d,pos),arc(b,R+d+w,pos),arc(a,R+d+w,pos),i%2?tone(c,.944):c,M.ceramic)
          }
        }
      }
      for(let s of sides){
        box(s*(R+.074),.536,0,.209,y-.545,1.558,ochre,M.ceramic);
        box(s*(R+.191),.542,0,.119,y-.535,1.582,glaze,M.ceramic);
        // An open leaf folded flat along each jamb
        place(s*(R-.034),.511,0,-s*half,()=>{
          box(0,0,0,1.358,y-.401,.153,C.cinnabar,M.wood);
          front(0,0,.082,1.358,y-.426,C.paint,M.gate);
        })
      }
      turret(0,t,H,j?1.119:1.365,'hip');
      if(!j)plaque('皇极门',1.148,5.836,.452,1)
    })
  }
  for(const s of sides){
    box(s*12.448,.421,0,2.496,4.622,1.478,clay,M.plaster);
    block(s*12.448,.421,0,2.496,4.622,1.478)
  }
}
function longevity(){
  const x=296;
  batch(()=>{
    wall(x,-80.66,59.7,0,2.759,C.plaster,.824);
    for(let s of sides){
      wall(x+s*45.361,-80.66,9.407,0,3.462);
      longevityPortal(x+s*50,s);
      wing(x+s*40.74,-139,45.68,8.7,-s*half,{open:true});
      wall(x+s*34.081,-172.64,31.972,0,5.814);
      wall(x+s*15.461,-170.273,8.211,s*.652,6.341,C.plaster,1.196);
      // Make the male and female lions relative to their own central axis
      place(x,0,0,0,()=>guardian(11.96*s,.001,-157.478,.642,true));
      for(let z of [-123,-151])vat(x+14.352*s,0,z,.793)
    }
    place(x,0,-109.791,0,glazedGate);
    path(x,-135.379,8.119,46.84);
    terrace(x,-172.64,30.284,19.914,1.922,{l:1,link:{face:2,width:11.572},cuts:[[-8.37,4.173],[0,6.192],[8.37,4.173]],ramp:3.31});
    hall(x,-172.64,24.38,11.419,12.913,{n:5,m:3,style:'gable',y:1.921,base:.316,gate:true,through:true,s:.676,lit:true,l:2,name:'宁寿门',beasts:5});
    // Elevated straight white stone walk from the gate onto the audience terrace.
    box(x,.025,-195.798,11.546,1.897,26.596,C.block,M.stone);
    pad(x,1.922,-195.798,11.546,26.596);
    flat(x,1.929,-195.798,11.546,26.596,C.stone,M.slab);
    for(const a of sides)rail([x+a*5.783,1.922,-182.593],[x+a*5.783,1.922,-209.038],1,1);
  });
  batch(()=>{
    for(const s of sides){
      wall(x+s*50,-249.97,128.51,half,5.35);
      wing(x+s*40.476,-234.813,103.378,8.434,-s*half,{open:true});
      for(let z of [-269,-209]){
        wing(x+s*31.86,z,23.98,7.23,-s*half,{kind:1})
      }
      wing(x+s*30.594,-291.43,18.384,8.36,0,{open:true});
      for(let z of [-217.79,-276.481])vat(x+20.543*s,1.922,z,.809)
    }
    terrace(x,-254.862,51.57,91.664,1.922,{ramp:3.26,l:1,link:{face:0,width:11.572}});
    hall(x,-235.67,42.801,22.72,22.378,{y:1.922,n:9,m:5,style:'hip',double:true,name:'皇极殿',l:2,s:.84,base:.49,lit:true,beasts:9});
    for(let u of [-1,0,1])stairs(x+u*5.112,-222.9,4.435,1.313,1.92,.495,0,{rails:false,central:u===0?2.54:0,l:1});
    for(let s of sides){
      const X=x+s*7.26;
      obstacle(X,1.922,-214,1.649,1.611);
      lathe(X,1.928,-214,[[0,.962],[.226,.933],[.35,.728],[.506,.661],[.812,.677],[.872,.814],[1.028,.835],[1.119,.783]],C.stone,M.marble,6);
      cyl(X,3.044,-214,.215,.064,0x373a35,M.copper,9);
      box(x+16.316*s,.014,-288.58,1.421,13.286,1.431,0x766553,M.fort);
      box(x+16.316*s,13.28,-288.58,1.628,.512,1.63,C.bronze,M.copper)
    }
    sundial(dials[1].x,dials[1].y,dials[1].z);
    place(x-17.33,1.92,-212.718,0,()=>{
      box(0,0,0,1.765,.364,1.765,C.stone,M.marble);
      box(0,.367,0,1.412,.794,1.415,C.block,M.stone);
      box(0,1.14,0,1.626,.174,1.626,C.rail,M.marble);
      cyl(0,1.31,0,.543,.633,0x736038,M.bronze,18);
      cyl(0,1.905,0,.567,.082,C.brass,M.bronze,18);
      obstacle(0,0,0,1.74,1.74)
    });
    hall(x,-283.91,35.81,15.224,15.268,{y:1.922,n:7,m:3,style:'gable',name:'宁寿宫',l:2,s:.749,base:.435,lit:true,beasts:7});
    stairs(x+5.109,-275.018,5.114,1.196,1.921,.44,0,{rails:false});
    portal(x,-313.921,99.858,6.22,7.621)
  });
  northernSuites()
}
function northernSuites(){
  const r=rng(6923);
  batch(()=>{
    for(let s of sides){
      wall(296+s*50,-344.37,60.889,half,4.89);
      if(s<0)wall(287+s*17.056,-426.121,220.177,half,4.28);
      else{
        for(let [a,b] of [[-536.2095,theatreLane-2.106],[theatreLane+2.106,-316.0325]])wall(304.056,(a+b)*.5,b-a,half,4.28);
        flat(299.772,.029,theatreLane,5.921,3.517,0xb6ab99,M.slab)
      }
      wing(287+s*14.23,-361.8,29.571,5.041,-s*half,{open:true});
      wing(287+s*14.23,-410.6,31.229,5.041,-s*half,{open:true})
    }
    for(let [i,z] of [-386.18,-434.761,-500.16].entries()){
      if(i<2)terrace(287,z,21.372,17.425,.714,{l:0,ramp:0,side:false});
      hall(287,z,i===0?17.793:16.55,9.187,i===0?12.14:11.867,{l:1,style:'gable',n:5,m:3,base:.376,y:i<2?.714:0,s:.468,name:i===2?'景祺阁':''});
      portal(287,z+23.147,34.121,6.117,7.535)
    }
    wing(287,-531.078,24.41,8.112,0,{kind:1,high:true,style:'gable'});
    wing(325,-350.21,26.416,8.79,0,{kind:1,style:'hip'});
    wing(326,-324.74,28.716,9.081,0,{kind:1,style:'gable'});
    wall(346,-498.231,97.311,half,5.421);
    for(let x of [308.74,341.24])wing(x,-498.612,85.73,6.664,x>325?-half:half,{open:true});
    for(let z of [-464.617,-481.672,-498.727,-515.782,-532.837]){
      hall(325,z,10.48,8.427,9.21,{l:0,n:3,m:2,base:.44,style:'gable'})
    }
    wall(296,-546.61,100.621,0,5.22)
  });
  batch(()=>{
    // Narrow garden between the east residential suites and service court
    wall(246,-459.612,173.745,half,4.85);
    for(let [i,z] of [-326,-357,-401,-448,-492,-529].entries()){
      if(i===2||i===4)hall(257,z,9.69,9.36,10.761,{style:'spire',double:i===4,base:.585,n:3,m:3,s:.481,color:i===4?0x407860:C.tile,l:1});
      else wing(258,z,16.788,7.231,0,{style:'gable',kind:1,high:true});
      wall(250.091,z-13.091,8.128,0,3.71);
      wall(265.823,z-13.091,8.128,0,3.71);
      if(i<5){
        gardenStone(251.864,z-8.62,1.226,r);
        gardenStone(264.486,z-19.624,1.456,r)
      }
    }
  })
}
