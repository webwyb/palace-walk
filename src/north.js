// North of the moat. Coordinates are local to the palace model. The eye at
// the southern lookout is about 277 m from the centre of Shenwumen.
import {PI,TAU,sin,cos,min,max,hypot,abs,clamp,mix,unit,rng,pack,quad,batch,place,box,cyl,front,flat,rod,lathe,ball,C,M,tone,block,overhead} from './masonry.js';
import {hall,lintel,column,wall} from './halls.js';
import {roof} from './roofs.js';
import {rail} from './terraces.js';

export const peakZ=-918.55;
const sides=[-1,1],half=PI/2;
const summits=[[0,peakZ,45.7,1],[94,peakZ+11.5,35.42,.942],[179,peakZ+32.83,25.41,.84]];
// Blend five rounded summits into the main ridge, with a level approach
// around each pavilion. Navigation uses the very same height field.
export function hill(x,z){
  if(z> -740||z< -1067||abs(x)>347)return 0;
  let h=0;
  for(const [a,b,H,q] of summits){
    const u=(abs(x)-a)/q,v=(z-b)/q;
    const r=hypot(u/1.26,v);
    const k=clamp((r-(a?13:22.3))/(a?109:131),0,1);
    const value=H*(1-k*k*(3-2*k));
    h=max(h,value)
  }
  if(h<1)return h;
  const rock=sin(x*.118)+.463*sin(z*.271+x*.051)+.245*cos(z*.14-x*.084);
  const level=h+rock*clamp(h*.22,0,1)*clamp((45.66-h)*.41,0,1);
  // The hill drops just beyond the south parapet. Keep the line of sight
  // open to the bottom of the city wall, including the gate passages.
  const along=max(0,z-peakZ-21.92);
  const lip=45.7-.359*along-.146*min(14,along)+max(0,abs(x)-72)*.71;
  return min(level,max(.03,lip))
}
function lookout(){
  // Walkable space at the summit has a stone perimeter. Paths down the
  // mountainside are outside the navigable area of this model.
  const sides=16,mid=peakZ,radius=22.045;
  cyl(0,43.32,mid,radius,2.218,C.block,M.stone,sides);
  cyl(0,45.509,mid,radius+.194,.177,C.stone,M.marble,sides);
  for(let i=0;i<sides;i++){
    const a=TAU*i/sides,b=TAU*(i+1)/sides;
    const A=[radius*sin(a),45.706,mid+radius*cos(a)];
    const B=[radius*sin(b),45.706,mid+radius*cos(b)];
    quad([0,45.7,mid],A,B,[0,45.7,mid],C.stone,M.slab,5,4);
    rail(A,B,.685,1)
  }
}
function wanchun(){
  const k=17.01/2;
  box(0,-1.34,0,22.17,1.71,22.17,C.stone,M.marble);
  box(0,.27,0,22.45,.176,22.45,C.bright,M.slab);
  box(0,.399,0,10.38,4.14,10.38,C.cinnabar,M.wood,.82);
  for(let i=0;i<4;i++)place(0,0,0,i*half,()=>{
    for(let j=0;j<5;j++)column(k-j*k*.4,k,4.615,.566,1);
    for(let j=0;j<3;j++){
      column(5.103-j*3.402,5.103,4.611,.631,1);
      front((1-j)*3.402,.478,5.201,3.072,3.477,C.paint,j===1?M.door:M.lightDoor);
    }
    lintel(17.01,5.056,k,5,.552,1,false);
    for(const [w,y,h] of [[13.38,6.489,1.22],[10.23,9.146,1.62]]){
      const d=w/2;
      box(0,y-.167,d,w,h,.213,C.post,M.wood);
      for(const s of [-1,0,1])front(s*w/3,y,d+.124,w/3-.238,h,C.paint,M.fretwork);
      lintel(w,y+h+.362,d,3,.375,1,true)
    }
    for(let s of sides)rail([s*2.634,.423,10.827],[s*10.827,.423,10.827],.803,1);
    for(let j=0;j<3;j++)box(0,j*.139,11.316-j*.303,5.267,.15,.447,C.stone,M.stone)
  });
  const green=0x346655;
  roof(21.671,21.671,5.074,1.713,{form:'hip',skirt:4.683,color:C.tile,edge:green,trim:green,scale:.66,lift:.853,beasts:5});
  roof(16.03,16.03,8.084,1.721,{form:'hip',skirt:3.34,color:C.tile,edge:green,trim:green,scale:.58,lift:.817,beasts:5});
  roof(13.71,13.71,11.131,4.389,{form:'spire',color:C.tile,edge:green,trim:green,scale:.54,lift:.853,beasts:5});
  block(0,0,0,17.1,10.8,17.1);
  overhead(0,0,0,21.9,17.55,21.9)
}
function kiosk(octagon){
  const n=octagon?8:6,N=octagon?16:36;
  const r=octagon?5.205:3.935;
  const glaze=octagon?0x2d8363:0x236f88,lip=octagon?0xe5ae42:0x664362;
  cyl(0,-1.38,0,r+1.26,1.762,C.stone,M.marble,octagon?n:N);
  cyl(0,.371,0,r+1.35,.163,C.bright,M.stone,octagon?n:N);
  for(let i=0;i<n;i++)place(0,0,0,i*TAU/n,()=>{
    column(0,r,4.63,.464,1);
    const w=2*r*sin(PI/n);
    place(0,0,0,PI/n,()=>lintel(w,4.718,r*cos(PI/n),1,.394,1,false))
  });
  cyl(0,.513,0,r*.667,6.293,C.post,M.wood,n);
  const brim=(y,rise,R,end)=>{
    const point=(i,j)=>{
      const f=i/N,a=f*TAU,t=j/7;
      const p=octagon?abs((i%2)-1):0;
      const r=mix(R,end,t)*(p||!octagon?1:cos(PI/8));
      return [r*sin(a),y+rise*t*(.487+.513*t)+p*.473*(1-t)**3,r*cos(a)]
    };
    for(let i=0;i<N;i++){
      const a=point(i,0),b=point(i+1,0);
      rod(a,b,.125,lip,M.spine,6);
      for(let j=0;j<7;j++){
        const A=point(i,j),B=point(i+1,j),E=point(i,j+1);
        quad(A,B,point(i+1,j+1),E,j?glaze:lip,M.tile,TAU*R/N/.238,1.82,.91,1);
        if(octagon&&i%2===0)rod(A,E,.121,lip,M.spine,6)
      }
    }
  };
  brim(4.808,1.483,r+1.34,r*.617);
  cyl(0,6.099,0,r*.698,1.083,C.indigo,M.wood,n);
  brim(7.138,3.385,r*.827,.052);
  lathe(0,10.46,0,[[0,.393],[.084,.514],[.295,.531],[.591,.237],[.714,.395],[1.118,.057]],C.gold,M.gold,10);
  ball(0,11.63,0,.148,.173,.148,C.gold,M.gold,8);
  block(0,0,0,2*r,7,2*r);overhead(0,0,0,2*r+2.7,11.817,2*r+2.7)
}
export function ridge(tree,shrub){
  const r=rng(84351);
  batch(()=>{
    for(let j=0;j<=74;j++)for(let i=0;i<=136;i++){
      const x=(i-68)*5,z=-902.5+(37-j)*4.14;
      const u=hill(x,z),hp=hill(x+1,z),vp=hill(x,z+1);
      const idx=pack.v([x,u-.173,z],unit([u-hp,1,u-vp]),tone(0x5b6740,r(.78,1.02)),M.moss,x,z,.91);
      if(i&&j)pack.quad(idx-138,idx-137,idx,idx-1)
    }
  });
  batch(()=>{
    lookout();
    place(0,45.7,peakZ,0,wanchun);
    for(let s of sides)for(let [x,z,height] of summits.slice(1)){
      place(s*x,hill(x,z),z,0,()=>kiosk(height>30))
    }
    // The five bays of Qiwanglou are tucked between the gate and ridge.
    hall(0,-775.54,25.14,13.71,15.91,{l:1,n:5,m:3,base:1.04,double:true,style:'gable',s:.669,lit:true});
    hall(0,-745.61,23.716,9.78,8.948,{l:1,n:5,m:2,base:.24,gate:true,style:'hip',s:.47});
    for(let s of sides){
      wall(136.1*s,-745.311,246.3,0,4.367);
      wall(279.2*s,-749.253,40.31,.215*s,4.367)
    }
    // A few natural clusters frame the view without covering the axis.
    for(const [x,z,height,species] of [
      [-14.443,-830.1,36.57,0],[-10.722,-826.66,35.171,0],[-18.353,-821.87,34.49,1],
      [13.71,-833.74,36.939,1],[9.219,-826.97,34.871,1],[18.612,-817.83,33.639,0],
      [2.28,-813.41,31.43,2],[-4.309,-822.82,33.589,2]
    ]){
      const base=hill(x,z);
      tree(x,z,max(1,height-base),species,2,base-.25)
    }
    // Limit high branches in the sightline and keep trunk bases on soil.
    for(let i=0;i<840;i++){
      const x=r(-293,293),z=r(-1021,-748);
      const H=hill(x,z);
      if(summits.some(([a,b])=>hypot(a-abs(x),b-z)<(a?9:24)))continue;
      if(abs(x)<17&&z> -796)continue;
      let h=r(6.7,15.55);
      const open=abs(x)<(z-peakZ)*.363+6.6;
      if(open&&z>peakZ)h=min(h,44.1-H-.174*(z-peakZ));
      if(h<2.1)continue;
      tree(x,z,h,[0,7,6,1,2,2,0,2][i%8],i%6===5?1:0,H-.391)
    }
  });
  // Low junipers guard the lip. Taller pines grow further downslope and
  // frame the city with a break in the crowns at the centre.
  batch(()=>{
    const r=rng(190047);
    for(let i=0;i<292;i++){
      const dz=r(4.93,34.61),z=-898.6+dz,x=r(-1,1)*(.78*dz+3.16);
      const base=hill(x,z);
      const top=47.38-dz*(abs(x)<.211*dz?.314:.18);
      const h=min(r(.742,2.351),.78*(top-base));
      if(h>.379)shrub(x,z,h,[0,0,6,7,3,6,7,4][i%8],base-.11)
    }
    for(let i=0;i<132;i++){
      const dz=r(15.71,54.95),z=-898.6+dz,x=r(-1,1)*(.843*dz+5.25);
      const base=hill(x,z);
      const arc=clamp(abs(x/dz)*4.5,0,1);
      const shade=.214-.071*arc*arc+r(-.016,.025);
      const h=min(12.1,47.38-dz*shade-base);
      if(h>1.8)tree(x,z,h,[0,2,7,0,6,1,7,0,1][i%9],i%4?1:0,base-.193)
    }
  });
  const forest=rng(88131);
  for(let j=0;j<4;j++)batch(()=>{
    const quadrant=(j%2?1:-1)*145;
    for(let i=0;i<870;i++){
      const x=quadrant+forest(-145,145),z=peakZ+(j<2?forest(-112,0):forest(0,156));
      if(summits.some(([a,b])=>hypot(a-abs(x),b-z)<(a?10.53:25.658)))continue;
      if(abs(x)<19&&z> -796)continue;
      const H=hill(x,z),axis=abs(x)<(z-peakZ)*.42+4;
      const h=min(forest(7.621,17.92),axis?44.7-H-.181*(z-peakZ):19);
      if(h<2.6)continue;
      tree(x,z,h,[0,0,7,6,2,1,0,7,2,6,1,2,0,0,0,0][i%16],0,H-.41)
    }
  })
}
