// Fixed late-autumn declination, true-solar hours. The dial's axis and
// the lighting use one latitude and the same north (-Z), in metres.
const rad=Math.PI/180;
export const latitude=39.92*rad;
const declination=-14.18206615*rad;
const a=Math.cos(latitude),b=Math.sin(latitude);
const c=Math.cos(declination),d=Math.sin(declination);
export const sunset=.854;
// A designed moon path between evening and night, shared by the sky,
// the shadow cameras and the view from the south-west hip.
export const moonStart=[-.767,.27,-.55],moonEnd=[-.477,.595,-.52];
export function moonRay(t){
  const u=Math.min(1,Math.max(0,(t-.914)/.086));
  const q=moonStart.map((v,i)=>v+u*(moonEnd[i]-v));
  const n=Math.hypot(...q);
  return q.map(v=>v/n)
}
const noon=.43,golden=.695;
const end=12+Math.acos(-Math.tan(latitude)*Math.tan(declination))/(15*rad);
const knots=[[0,7.121],[noon,12],[golden,15.27642408],[sunset,end],[.914,18.55],[1,21.14]];
export function solarHour(t){
  let i=1;
  while(i<knots.length-1&&t>knots[i][0])i++;
  const [a,u]=knots[i-1],[b,v]=knots[i];
  return u+(v-u)*(t-a)/(b-a)
}
export function solarPosition(t,vec){
  const h=(solarHour(t)-12)*15*rad;
  return vec.set(-c*Math.sin(h),b*d+a*c*Math.cos(h),b*c*Math.cos(h)-a*d)
}
export const dials=[
  {id:3,x:30.58,y:8.13,z:39.7},
  {id:21,x:313.33,y:1.922,z:-212.71},
  {id:29,x:220.37,y:1.766,z:-198.31}
];
export const faceHeight=3.022;
export function daylightAt(hour){
  if(hour<=knots[0][1])return 0;
  if(hour>=end)return sunset;
  let i=1;
  while(hour>knots[i][1])i++;
  const [a,u]=knots[i-1],[b,v]=knots[i];
  return a+(b-a)*(hour-u)/(v-u)
}
// Intersect a viewing ray with the south face of the actual dial. A quarter
// revolution of its shadow corresponds to six apparent solar hours.
export function readPlate(dial,ray,loose=false){
  const O=ray.origin,D=ray.direction,k=b*D.y-a*D.z;
  if(k<.1)return null;
  const x=O.x-dial.x,y=O.y-dial.y-faceHeight,z=O.z-dial.z;
  const d=(-.0425-b*y+a*z)/k;
  if(d<0||d>4.24)return null;
  const u=x+d*D.x,v=a*(y+d*D.y)+b*(z+d*D.z);
  const r=Math.hypot(u,v);
  if(r<.043||!loose&&r>.365)return null;
  return daylightAt(12+Math.atan2(u,-v)*12/Math.PI)
}
