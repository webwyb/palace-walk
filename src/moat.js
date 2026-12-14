import {PI,place,instance,detail,box,cyl,front,lathe,beam,flat,block,overhead,ao,plan,C,M} from './masonry.js';
import {roof} from './roofs.js';
import {column,dougong} from './halls.js';

const both=[-1,1];
const red=0x9f2522, deep=0x75201c, slate=0x706b62;
function cloister(w,d,n){
  box(0,2.978,d,w+.493,.349,.317,deep,M.wood);
  box(0,3.271,d,w+.574,.091,.513,0x29302d,M.wood);
  box(0,3.351,d,w+.762,.129,.808,0x74291d,M.wood);
  box(0,3.497,d,w+.971,.21,.913,0x412d26,M.wood);
  for(let i=0;i<n;i++){
    const s=w/n,X=-.5*w+i*s;
    // Open balustrade in front of the sheltered gallery
    column(X,d,3.331,.377,1);
    for(let h of [.162,.664,.873]){
      box(X+s/2,h,d,s,.083,.086,red,M.wood)
    }
    const count=Math.round(s/.207);
    for(let j=1;j<count;j++){
      box(X+s*j/count,.12,d,.046,.563,.052,j%2?red:deep,M.wood);
      if(j%2===1)box(X+s*j/count,.664,d,.079,.208,.073,red,M.wood)
    }
    for(let a of both){
      const U=X+s*.5;
      box(U+a*(s*.5-.307),2.811,d,.467,.177,.169,deep,M.wood);
      beam([U+a*(s*.5-.151),2.46,d],[U+a*(s*.5-.637),2.935,d],.153,.209,red,M.wood)
    }
    for(let j=0;j<3;j++)place(X+s*j/3,3.202,d+.109,0,()=>{
      instance('watch-eave',.357,136,()=>dougong(0,0,0,1,false))
    })
  }
}
export function watersideGallery(side){
  place(383.52*side,0,-638.33,PI,()=>{
    const level=1.928;
    box(0,-.013,0,19.36,level,12.611,0x918275,M.bank,1,false);
    box(0,level-.136,0,19.412,.176,12.73,0xbbb19a,M.marble);
    block(0,0,0,19.38,1.93,12.73);
    overhead(0,0,0,20.43,8.018,12.312);
    plan(0,0,19.628,11.774);ao(0,0,20.33,13.43);
    place(0,level+.039,0,0,()=>{
      flat(0,.006,0,19.178,12.485,0x877566,M.slab);
      box(0,3.363,0,18.106,.371,10.119,0x56352c,M.wood);
      for(let j=0;j<4;j++)place(0,0,0,j*PI*.5,()=>{
        if(j%2)cloister(8.562,8.212,3);
        else cloister(16.424,4.281,5)
      });
      roof(19.298,11.522,3.708,2.488,{color:slate,edge:0x786f63,form:'hip',scale:.393,level:2,beasts:0,lift:.465});
      for(let i of both)place(i*5.22,0,-1.47,0,()=>{
        box(0,.018,0,4.198,3.387,3.176,red,M.wood);
        for(let j=0;j<4;j++)place(0,0,0,j*PI*.5,()=>{
          const d=j%2?2.104:1.591,w=j%2?2.93:3.895;
          front(0,.666,d+.019,w,2.446,C.paint,M.diamond,22,14,.91,.757);
          for(let a=-2;a<=2;a++)box(a*w*.25,.578,d+.062,.088,2.542,.088,deep,M.wood);
          box(0,.574,d+.031,w,.09,.115,deep,M.wood)
        });
        block(0,0,0,4.198,3.39,3.176)
      });
      box(0,.01,-3.02,6.341,3.24,.088,0x762824,M.wood,.783);
      front(0,.013,-2.962,6.323,3.026,C.paint,M.door,2);
      for(let i=-1;i<=1;i++)box(i*3.152,.021,-2.947,.116,3.33,.145,0xa03321,M.wood);
      for(const s of both)for(let j of both)place(s*8.224,3.579,j*4.276,s*PI*.5,()=>{
        detail(101,()=>{
          cyl(.654*j,-.543,.674,.009,.546,C.brass,M.bronze,6);
          lathe(.654*j,-.723,.674,[[0,.127],[.04,.112],[.142,.074],[.19,.027]],0x62584a,M.bronze,8);
          cyl(.654*j,-.744,.674,.026,.072,C.brass,M.bronze,5)
        })
      })
    })
  })
}
