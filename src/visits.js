import {moonRay} from './solar.js';
// Short, opt-in reframings within a visit. These are surveyed against
// the same clearances as the free camera and never change the selected hall.
// [eye, focus, vertical lens, yaw drift, portrait lens multiplier]
const views={
  1:[[-23.94,1.94,271.384,-14.296,.838,262,42.57,-.013,1.212]],
  2:[[14.676,1.857,214.783,17.607,2.883,207.128,40.5,-.016,1.018]],
  3:[[7.409,19.386,30.728,0,21.634,14.271,25,-.016,.87],
     [-4.982,11.741,30.028,1.584,15.791,16.775,29.24,.014,.89]],
  5:[[-3.19,7.595,-171.93,0,1.943,-157.379,43,-.024,.985]],
  10:[[1.573,1.711,-500.466,1.426,1.331,-506.71,66,.012,.82]],
  12:[[405.686,8.35,-699.481,376.5,17.34,-625.489,17.07,-.021,1.18]],
  16:[[185.571,2.586,103.592,197.534,4.632,73.75,38.17,.029,.934]],
  18:[[291.211,1.863,-86.573,296,1.697,-81.4,29.23,.027,.91],
      [234.46,2.638,-103.16,246,3.519,-95.613,45.253,.011,.975]],
  21:[[312.796,4.861,-208.803,313.33,4.882,-212.71,24.77,-.022,.933]],
  23:[[325.217,2.354,-416.707,325,4.432,-403.162,33.13,.011,.957]],
  28:[[-293.569,2.216,-81.4,-291.94,5.215,-108,44.47,-.006,.995]],
  25:[[39.541,2.132,-541.817,48.712,1.653,-545.167,38,-.019,1.079],
      [40.56,2.205,-544.4,44.39,-.75,-545.27,47.66,-.034,1.047]]
};
// Position the lens outside the roof, parallel to the visible side of
// the hip. The focus is fixed to a physical socket on the actual ridge.
export function ridgePortrait(row,item,close,aspect){
  const [x,y,z]=item.p;
  const centre=close?item:row.find(({id,p})=>id===5&&x*p[0]>0&&z*p[2]>0&&(y>22)===(p[1]>22));
  const move=close?0:.163;
  const [a,h,b]=centre.p;
  const tx=a-Math.sign(a)*move,tz=b-Math.sign(b)*move,ty=h+(close?centre.id===0?.080:centre.id===10?.075:-.003:y>22?.19:.204);
  return {x:tx-Math.sign(x)*8.471,y:ty+(close?.265:.642),z:tz+Math.sign(z)*17.483,
    tx,ty,tz,fov:close?4.601:16.253+Math.max(0,Math.min(1,(1.48-aspect)*2.1))*3.423}
}
export function moonPortrait(row,hour){
  const [x,y,z]=row.find(({id,p})=>p[0]<0&&p[2]>0&&p[1]<22&&id===0).p;
  const [u,v,w]=moonRay(hour),d=9.96;
  return {x:x+d*u/w-.13,y:y+1.411+d*v/w,z:z+d,tx:x+.536,ty:y+.753,tz:z-.657,fov:15.28}
}
export function closer(id,phase,aspect,rain=0,row,hour=.695,snow=0){
  // When the terrace is draining, descend from the painted eaves to the
  // mouths of the stone dragons before crossing to the next hall.
  if(id===3&&phase===3){
    const east=row.find(({id,p})=>p[0]>0&&p[2]>0&&p[1]>22&&id===5);
    return {eye:ridgePortrait(row,east,false,aspect),drift:-.0114,marker:east}
  }
  if(id===3&&phase===4&&hour>=.923&&snow<.061&&rain<.061)
    return {eye:moonPortrait(row,hour),drift:-.00415};
  const spouts=id===3&&phase===4&&rain>.25;
  const shot=spouts?[25.274,1.81,60.9,17.92,1.763,57.021,52,.009,.91]:views[id]?.[phase-1];
  if(!shot)return;
  const [x,y,z,tx,ty,tz,fov,drift,vertical]=shot;
  const amount=Math.max(0,Math.min(1,(1-aspect)*1.8));
  return {eye:{x,y,z,tx,ty,tz,fov:fov*(1+amount*(vertical-1))},drift}
}
