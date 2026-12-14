import {Box3,Frustum,Matrix4,Vector3,Ray} from 'three';
const far=new Vector3(0,2000,0);
// The long, low courtyard wings and walls have very loose bounding spheres.
// Store their true bounds for each eye, including the three shadow cameras.
export function visibility(chunks,small,slow,mask=null){
  const frustum=new Frustum(),clip=new Matrix4();
  const viewScale=slow?.607:small?.83:1;
  for(const part of chunks){
    const src=part.isInstancedMesh?part:part.geometry;
    if(!src.boundingBox)src.computeBoundingBox();
    const box=src.boundingBox.clone();
    if(!part.isInstancedMesh)box.applyMatrix4(part.matrix);
    if(part.userData.gate)box.expandByScalar(2.27);
    if(part.userData.swing)box.expandByScalar(.519);
    if(part.userData.lod)box.expandByScalar(.062);
    part.userData.bounds=box;
    // The explicit frustum test below covers instanced and regular meshes.
    part.frustumCulled=false
  }
  return function cull(camera,pass,eye=far,zoom=1,plane=-Infinity){
    const depth=pass==='depth'||pass==='wide';
    const scale=pass==='wide'?0:pass==='mirror'?.554*viewScale:depth?.748*viewScale:viewScale*zoom;
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(clip);
    const test=mask?.enabled&&!depth&&mask.update(camera,frustum,plane);
    for(const part of chunks){
      const {bounds,cast}=part.userData;
      const range=depth?(part.userData.depthRange??part.userData.range):part.userData.range;
      if(depth&&!cast||range!==Infinity&&(!scale||bounds.distanceToPoint(eye)>range*scale)){
        part.visible=false;continue
      }
      part.visible=frustum.intersectsBox(bounds)&&(!test||!mask.hidden(bounds));
      if(part.visible&&part.userData.lod){
        const {far,close,range}=part.userData.lod;
        const near=bounds.distanceToPoint(eye)<range*scale;
        part.geometry=near?close:far;
        const surfaces=part.userData.surfaces;
        if(surfaces)part.material=near?surfaces.close:surfaces.far
      }
    }
  }
}
// For ray picking, consecutive triangles already have spatial coherence
// in the architectural batches. Retain tight intervals for those runs. A
// pointer event needs one position, rather than a list of every triangle hit.
export function makePicker(chunks){
  const stride=3*128,box=new Box3(),a=new Vector3(),b=new Vector3(),c=new Vector3(),p=new Vector3();
  const candidates=[],local=new Ray();
  for(const part of chunks){
    const {userData:t,geometry:g}=part;
    if(part.isInstancedMesh||t.gate||t.range<181)continue;
    const pos=g.attributes.position.array,ix=g.index.array;
    const bounds=new Float32Array(6*Math.ceil(ix.length/stride));
    for(let i=0,k=0;i<ix.length;i+=stride,k+=6){
      const end=Math.min(i+stride,ix.length);
      let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity;
      for(let j=i;j<end;j++){
        const f=ix[j]*3,u=pos[f],v=pos[f+1],w=pos[f+2];
        if(u<x)x=u;if(u>X)X=u;
        if(v<y)y=v;if(v>Y)Y=v;
        if(w<z)z=w;if(w>Z)Z=w;
      }
      bounds[k]=x;bounds[k+1]=y;bounds[k+2]=z;
      bounds[k+3]=X;bounds[k+4]=Y;bounds[k+5]=Z
    }
    candidates.push({part,bounds,ix,pos,kinds:g.attributes.surf.array,inverse:part.matrix.clone().invert()})
  }
  return function closest(ray,limit){
    let dist=limit*limit;
    const point=new Vector3();
    for(const {part,bounds,ix,pos,kinds,inverse} of candidates){
      if(!part.visible||!ray.intersectsBox(part.userData.bounds))continue;
      local.copy(ray).applyMatrix4(inverse);
      for(let k=0,first=0;k<bounds.length;k+=6,first+=stride){
        box.min.fromArray(bounds,k);box.max.fromArray(bounds,k+3);
        if(!local.intersectBox(box,p))continue;
        if(p.applyMatrix4(part.matrix).distanceToSquared(ray.origin)>dist&&!box.containsPoint(local.origin))continue;
        const end=Math.min(first+stride,ix.length);
        for(let i=first;i<end;i+=3){
          const id=kinds[ix[i]*4+3];
          // A leaf card has large transparent corners. Never intercept a tap
          // on the path through one of these corners.
          if(id>=50&&id<60)continue;
          a.fromArray(pos,ix[i]*3);b.fromArray(pos,ix[i+1]*3);c.fromArray(pos,ix[i+2]*3);
          if(local.intersectTriangle(a,b,c,false,p)){
            const d=p.applyMatrix4(part.matrix).distanceToSquared(ray.origin);
            if(d<dist){dist=d;point.copy(p)}
          }
        }
      }
    }
    return dist<limit*limit?{point,distance:Math.sqrt(dist)}:undefined
  }
}
