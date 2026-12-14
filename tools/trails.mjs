// Bake just the connectivity of a metre grid. Elevation, camera motion
// and clearance checks always come from the same model as free walking.
import * as T from 'three';
import {writeFile} from 'node:fs/promises';
import {makeCity} from '../src/city.js';
import {buildTerrain,stops} from '../src/navigation.js';
import assert from 'node:assert/strict';
const data={scene:new T.Scene(),material:new T.MeshBasicMaterial()};
makeCity(data);
const land=buildTerrain(data);
const width=913,rows=1246,ox=456,oz=723,size=width*rows;
const at=(x,z)=>(z+oz)*width+x+ox;
const open=new Uint8Array(size),link=new Uint8Array(size);
function clear(x,z,dx,dz){
  let h;
  for(let t=0;t<=10;t++){
    h=land.access(x+dx*t*.1,z+dz*t*.1,h,.069);
    if(h==null)return false
  }
  return true
}
for(let j=1;j<rows-1;j++){
  const z=j-oz;
  for(let i=1;i<width-1;i++){
    const x=i-ox,k=j*width+i;
    if(land.access(x,z,undefined,.069)==null)continue;
    open[k]=1;
    if(open[k-1]&&clear(x,z,-1,0)){link[k]|=1;link[k-1]|=2}
    if(open[k-width]&&clear(x,z,0,-1)){link[k]|=4;link[k-width]|=8}
  }
}
const queue=new Int32Array(size),first=at(0,439);
let read=0,end=1;
queue[0]=first;open[first]=0;
const shifts=[-1,1,-width,width];
while(read<end){
  const k=queue[read++];
  for(let d=0;d<4;d++)if(link[k]&(1<<d)){
    const near=k+shifts[d];
    if(!open[near])continue;
    open[near]=0;
    queue[end++]=near
  }
}
for(let i=0;i<size;i++)if(open[i])link[i]=0;
for(const {name,walk:[x,z]} of stops){
  const k=at(Math.round(x),Math.round(z));
  let found=false;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(link[k+i+j*width])found=true;
  assert.ok(found,name+' has no connection to the gate')
}
const raw=[];
for(let i=0;i<size;){
  const mask=link[i],start=i++;
  while(i<size&&link[i]===mask&&i<start+3855)i++;
  const length=i-start;
  if(length<=15)raw.push(mask*16+length);
  else raw.push(mask*16,(length-16)&255,(length-16)>>8)
}
const encoded=Buffer.from(raw).toString('base64');
const output='// Generated from the physical scene by tools/trails.mjs.\nexport const trails={width:'+width+',rows:'+rows+',ox:'+ox+',oz:'+oz+',runs:"'+encoded+'"};\n';
await writeFile(new URL('../assets/trails.js',import.meta.url),output);
console.log(stops.length+' destinations, '+end+' connected samples, '+output.length+' bytes');
