import {M,pack,tone,quad,rng} from './masonry.js';

// Marble causeway between the foot of the north stairs of Taihe Gate and
// the foot of the Three Terraces. 2.2 m, 30 mm of camber, 0.6 m margins.
// Course lengths and the smaller side paving are an artistic reconstruction.
const first=62.137,last=160.984,span=1.1,margin=1.7,road=2.84,edge=3.276;
const height=x=>x<=span?.056-.03*(x/span)**2:x<=margin?.026-.016*(x-span):.0164-.005*(x-margin);
export const pavingHeight=(x,z)=>z>=first&&z<=last&&Math.abs(x)<=edge?height(Math.abs(x)):0;

export function imperialWay(){
  const random=rng(317479);
  // Same analytic cross section for the walking surface and the normals.
  function course(x1,x2,color,number,central=false){
    let z=first;
    const steps=central?12:2,width=x2-x1;
    const dz=(last-first)/number;
    for(let i=0;i<number;i++){
      const end=i===number-1?last:first+(i+1+random(-.104,.104))*dz;
      const stone=tone(color,random(.913,1.043));
      for(let j=0;j<=steps;j++){
        const x=x1+width*j/steps,abs=Math.abs(x),y=height(abs);
        const dx=central?.06*x/(span*span):Math.sign(x)*(abs>margin?.005:.016);
        // Store physical distance to each longitudinal edge. Transverse
        // joints are mapped in the same units on both sides of the crown.
        const u=Math.min(j,steps-j)/steps*width;
        for(let l=0;l<=2;l++){
          const v=l===1?(end-z)*.5:0;
          const index=pack.v([x,y,end-l*(end-z)/2],[dx,1,0],stone,M.yulu,u,v);
          if(l&&j)pack.quad(index-4,index-1,index,index-3)
        }
      }
      z=end
    }
  }
  course(-span,span,0xded7c7,47,true);
  for(const s of [-1,1]){
    const band=(a,b)=>s>0?[a,b]:[-b,-a];
    course(...band(span,margin),0xd1c7b5,s>0?55:56);
    const [a,b]=band(margin,road);
    // Stagger the short rows of darker bricks running along either side.
    quad([a,height(Math.abs(a)),last],[b,height(Math.abs(b)),last],
      [b,height(Math.abs(b)),first],[a,height(Math.abs(a)),first],
      0x918b82,M.brick,1.02,98.61,.91,.934,s>0?0:3.06,0);
    course(...band(road,edge),0xcabeaa,s>0?59:60);
    const x=edge*s,t=height(edge);
    quad([x,-.032,first],[x,-.032,last],[x,t,last],[x,t,first],0x928672,M.stone,last-first,.042,.72,.92)
  }
}
