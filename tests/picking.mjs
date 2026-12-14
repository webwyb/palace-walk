// Check screen-space hits against Three's unaccelerated triangle raycaster.
// Work from the same structural batches. Moving doors, the cat and other
// instanced items have their own specialised tests in interact.mjs.
import * as T from 'three';
import assert from 'node:assert/strict';
import {makeCity} from '../src/city.js';
import {visibility,makePicker} from '../src/visibility.js';
import {Rig,shot,responsiveLens} from '../src/navigation.js';

const data={scene:new T.Scene(),material:new T.MeshBasicMaterial({side:T.DoubleSide})};
makeCity(data);data.scene.updateMatrixWorld(true);
const camera=new T.PerspectiveCamera(42,1.6,.245,3200);
const {land}=new Rig({data,camera},{}),click=new T.Raycaster(),ndc=new T.Vector2();
const cull=visibility(data.chunks,false,false);
const pick=makePicker(data.chunks);
const structural=data.chunks.filter(b=>!b.isInstancedMesh&&!b.userData.gate&&!(b.userData.range<181));
const original=new Map(structural.map(o=>[o,o.geometry]));
let count=0,hits=0,maxError=0;
for(const [id,walk,aspect] of [[3,0,1.6],[1,1,1.6],[3,1,.46],[4,0,.46],[5,1,1.3],
    [10,0,1.6],[10,1,.46],[13,0,1.6],[12,0,1.6],[18,1,1.6],[21,0,.46],[26,0,1.6],[27,0,1.6],[28,0,1.6],[28,1,.46],[29,0,1.6],[30,1,.46],[31,0,1.6]]){
  const p=shot(id,aspect,walk,land);
  camera.aspect=aspect;
  camera.fov=responsiveLens(p.fov,aspect);camera.updateProjectionMatrix();
  camera.position.set(p.x,p.y,p.z);camera.lookAt(p.tx,p.ty,p.tz);camera.updateMatrixWorld();
  cull(camera,'draw',camera.position,Math.min(2.1,Math.max(.941,36/camera.fov)));
  const visible=structural.filter(b=>b.visible);
  for(const part of visible)part.geometry=original.get(part);
  click.far=walk?116:camera.far;
  for(const [x,y] of [[0,0],[-.56,.372],[.557,.265],[.271,-.43],[-.37,-.569],[.15,.85],[.55,-.835]]){
    click.setFromCamera(ndc.set(x,y),camera);
    const fast=pick(click.ray,click.far);
    const parts=visible.filter(q=>click.ray.intersectsBox(q.userData.bounds));
    const hit=click.intersectObjects(parts,false).find(q=>{
      const id=q.object.geometry.attributes.surf.array[q.face.a*4+3];
      return id<50||id>=60
    });
    const label='station '+id+' at '+[x,y].join(' ');
    assert.equal(!!fast,!!hit,label);
    if(hit){
      const error=fast.point.distanceTo(hit.point);
      assert.ok(error<.00005&&Math.abs(fast.distance-hit.distance)<.00005,label);
      maxError=Math.max(error,maxError);hits++
    }
    count++
  }
}
assert.ok(hits>count*.5);
console.log('Ray checks passed',{count,hits,maxError})
