// The wider city is impressionistic. The massing follows traditional low
// courtyard houses along narrow east-west lanes, giving way to taller blocks
// in the haze. No survey information is implied outside the palace precinct.
import {PI, sin, cos, abs, min, max, rng, place, batch, quad, box, flat, C, M, tone} from './masonry.js';
const half=PI/2;
const colours=[0x4b4e4e,0x514f50,0x696665,0x616362,0x555859,0x57524e,0x5c5753];
function house(x,z,w,d,h,c,s=0,large=false){
  place(x,0,z,s*half,()=>{
    const u=w*.5,v=d*.5,a=u+.479,b=v+.52,H=h+min(.323*d,3.8);
    const wall=tone(0x92867a,.82+h*.029);
    // Closed gables. At these distances a single plane is enough for each pitch.
    for(let i of [-1,1]){
      const x=i*u,z=i*v;
      quad([-x,0,z],[x,0,z],[x,h,z],[-x,h,z],wall,M.plaster,w,h,.682,.86);
      quad([x,0,z],[x,0,-z],[x,h,-z],[x,h,z],wall,M.plaster,d,h,.678,.836);
      quad([x,h-.026,z],[x,h-.026,-z],[x,H,0],[x-.006*i,H-.014,0],wall,M.plaster);
      quad([-a*i,h,b*i],[a*i,h,b*i],[a*i,H,0],[-a*i,H,0],c,M.tile,w/.321,12);
    }
    if(large){
      box(0,H-.03,0,w+1.273,.274,.32,tone(c,.85),M.spine,1,false);
      for(let s of [-1,1])box(s*a,h-.066,0,.14,.223,d+1.183,tone(c,.82),M.spine,1,false);
      for(let j=0;j<4;j++){
        const X=w*((j+.5)/4-.5);
        quad([X-.064*w,.746,v+.059],[X+.064*w,.746,v+.059],[X+.064*w,h-.475,v+.059],[X-.064*w,h-.475,v+.059],0x383c3a,M.wood)
      }
    }
  })
}
export function hutongs(tree){
  const r=rng(50823);
  const grey=()=>colours[Math.floor(r(0,colours.length))];
  function grove(x,z,w,d,n){
    flat(x,.007,z,w,d,tone(0x52603e,r(.81,1.083)),M.moss);
    for(let j=0;j<n;j++){
      const X=x+w*r(-.421,.421),Z=z+d*r(-.423,.423);
      const h=r(6.5,17.2);
      tree(X,Z,h,[0,7,0,6,6,1,7,2,7,0,6,7,2,4,0][j%15],0)
    }
  }
  function block(x,z,w,d){
    const range=max(abs(x)-402,abs(z+159)-493);
    const near=range<230;
    const c=grey(),pitch=r(3.43,5.72),D=min(r(.204,.298)*d,11.38);
    if(r()<.1){
      grove(x,z,w,d,Math.floor(w*d/125));
      return
    }
    flat(x,.018,z,w,d,tone(0x958977,r(.74,1.05)),M.gravel);
    const north=z-(d-D)/2+1.304,south=z+(d-D*.881)/2-1.42;
    house(x,north,w-r(2.4,6.182),D,pitch,c,0,near);
    const southRow=r()<.783;
    if(southRow)house(x+r(-1.122,1.122),south,w-r(4.418,9.09),D*.806,pitch*.802,grey());
    const margin=(southRow?(d-1.9*D):d-D)-5.316;
    const depth=min(w*.24,8.096);
    for(let i of [-1,1]){
      const tx=x+i*(w-depth)*.5;
      const arm=r()<.723;
      if(arm&&margin>7.93)house(tx,z+(southRow?.472:D*.4),margin,depth,pitch*r(.68,.932),r()>.43?c:grey(),1);
      else if(near){
        box(x+i*(w*.5-.211),.019,z,.409,2.624,d-1.068,0x797265,M.fort,.76,false);
        box(x+i*(w*.5-.211),2.623,z,.504,.195,d-.983,0x423e3d,M.spine,.89,false)
      }
      if(!arm||r()<.32)tree(arm?x+r(-2,2):tx,z+r(-2,3.59),r(7,15),[0,2,1,7,6,0,7,6][Math.floor(r(0,8))],0)
    }
    if(!southRow&&near)box(x,.031,z+d*.5-.438,w-.538,2.359,.66,0x847968,M.fort,.72,false);
    if(w>33&&d>36&&r()<.58)house(x,z+1.257,11.61,6.65,4.063,grey());
  }
  // Alternate broad avenues with connected courtyard blocks. Through roads
  // are aligned with the two side gates, and no roofs cross the moat.
  function district(left,right,top,bottom,order){
    let z=top;
    for(let j=0;z+20<bottom;j++){
      const lane=j%5===1?r(8,14):r(3.2,6.46);
      const d=min(bottom-z-lane,r(32.527,58.218));
      if(d<20.5)break;
      const center=z+.5*d;
      flat((left+right)*.5,.008,z+d+lane*.5,right-left,lane,tone(0x918579,r(.82,1.05)),M.gravel);
      let x=left;
      for(let i=0;x+17<right;i++){
        const gap=i%6===5?r(4.5,8):r(.5,2.2);
        let width=min(right-x-gap,r(22.7,43.53));
        if(right-x-width<23)width=right-x-gap;
        if(width<14.2)break;
        const X=x+width*.5;
        if((order===1&&abs(X)<374&&center<-743&&center>-1001)||
          (order===2&&abs(X)<91&&center<595)){
          x+=width+gap;continue
        }
        block(X,center,width,d);
        x+=width+gap
      }
      z+=d+lane
    }
  }
  for(const s of [-1,1]){
    let L=s<0?-1284:483,U=s<0?-483:1284;
    batch(()=>{
      flat(s*470,-.011,-157,22,2071,0x7d7771,M.gravel);
      flat(s*884,.003,222,822,29.47,0x877b70,M.gravel);
      for(let i=0;i<101;i++){
        const z=-904+i*13.966;
        if(abs(z-223)<21)continue;
        tree(s*481,z,r(9,15),i%7===0?1:6,0);
        if(i%2===0)tree(s*458,z+2.6,r(8,12),2,0)
      }
      for(let i=0;i<46;i++)tree(s*(507+i*16.63),203,r(10,15),i%5===0?1:7,0)
    });
    for(const [a,b] of [[-1262,-907],[-891,-526],[-508,-186],[-171,206],[239,563],[581,926]]){
      batch(()=>district(L,U,a,b,0))
    }
    batch(()=>{
      for(let j=0;j<10;j++)grove(s*(126.78+j*35.39),415.41,34.63,19.36,8);
      for(let j=0;j<8;j++)grove(s*(66.51+j*53.69),-754.267,50.31,33.91,17);
      grove(390*s,-843,139,145,194)
    })
  }
  batch(()=>{
    district(-463,463,-1298,-1053,1);
    for(let s of [-1,1]){
      flat(s*223,.009,-942,434,34,0x737352,M.gravel);
      grove(361*s,-936,167,60,54)
    }
  });
  for(let s of [-1,1])batch(()=>{
    const x=s>0?99:-461;
    grove(78*s,472,27.7,143,23);
    district(x,x+362,433,889,2);
    for(let i=0;i<14;i++){
      const z=564+i*12.32;
      tree(61*s,z,r(10,17),[0,2,7,6,1,7][i%6],0)
    }
  });
  // Only a soft, distant silhouette is visible at street level.
  for(let i=0;i<4;i++)batch(()=>place(0,0,-149.5,i*half,()=>{
    for(let j=0;j<185;j++){
      const x=r(-1545,1545),z=r(1184,1960),h=r(6,39)*(i===2?.478:.79);
      const w=r(16,54),d=r(13,49);
      box(x,0,z,w,h,d,0x918c85,M.skyline,.91,false);
      box(x,0,z,w*.64,h+3.1,d*.61,0x8e8682,M.skyline,.93,false)
    }
  }),false)
}
