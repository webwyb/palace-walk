// The physical cover tiles lie on another surface with the same courses
// and colouring. Fade one ridge at a time according to its projected size.
// A single switch at the boundary of the whole roof is very conspicuous.
// The smaller ornaments have analogous backing surfaces. Leave silhouettes,
// glass, foliage cut-outs and full structural meshes in the opaque pass.
import {ShaderMaterial,CustomBlending,SrcAlphaFactor,OneMinusSrcAlphaFactor,
        OneFactor,AddEquation,BufferAttribute,Vector2} from 'three';
const curves=new Map([
  [38,[24,63]],   // cover tiles
  [47,[38,66]],   // eave ends
  [94,[86,117]], [123,[107,149]], [125,[108,151]],
  [117,[101,147]], // pendants and the outer ranks of brackets
  [24,[18,33]], [87,[74,112]], [65,[54,78]], [79,[65,100]]
]);
export function graduation(parts,source){
  const groups=new Map(),stone=new Map();
  for(const part of parts){
    const t=part.userData;
    if(t.lod?.close.attributes.farPosition){
      // Only a nearby moulded fixture needs the two extra vertex streams.
      const far=part.material;
      if(!stone.has(far))stone.set(far,new ShaderMaterial({
        uniforms:far.uniforms,defines:{TURNED_PROFILE:1},
        vertexShader:far.vertexShader,fragmentShader:far.fragmentShader,
        side:far.side,alphaToCoverage:far.alphaToCoverage
      }));
      t.surfaces={far,close:stone.get(far)}
    }
    const edge=curves.get(t.range);
    if(!edge||t.relief||t.swing||t.gate||t.surfaces)continue;
    if(t.range===94&&part.geometry.attributes.surf.getW(0)!==65)continue;
    // Tiny ornaments use the four coverage samples of the main target.
    // On single-sample targets, use a deterministic sample per pixel.
    // Blending many intersecting bronze and stone facets is order-dependent.
    const rolls=t.range===38;
    const samples=rolls?0:source.alphaToCoverage?4:1;
    if(!groups.has(edge)){
      const mat=new ShaderMaterial({
        defines:{FINE_APPLIED:1,DETAIL_SAMPLES:samples},
        uniforms:{...source.uniforms,focusBand:{value:new Vector2(...edge)}},
        vertexShader:source.vertexShader,fragmentShader:source.fragmentShader,
        side:source.side,...(rolls?{
          blending:CustomBlending,blendEquation:AddEquation,
          blendSrc:SrcAlphaFactor,blendDst:OneMinusSrcAlphaFactor,
          blendSrcAlpha:OneFactor,blendDstAlpha:OneMinusSrcAlphaFactor
        }:{alphaToCoverage:samples===4})
      });
      groups.set(edge,mat)
    }
    t.depthRange=t.range;
    t.range=edge[1];
    // The blended pass needs the bed and the sky beneath its edges.
    part.material=groups.get(edge);
    part.renderOrder=rolls?1001:0
  }
}

// At the distance where a cap changes topology, each vertex on the fine
// carving is set on the same triangle cut into the distant cap. Retain the
// interpolated surface normal and shade as well. Each post in a balustrade
// can then resolve independently, even when drawn as one instanced mesh.
export function registerProfiles({far,close,range},low,high){
  const n=close.attributes.position.count;
  const xyz=new Float32Array(4*n),normal=new Float32Array(4*n);
  const a=far.attributes;
  for(let group=0;group<high.length;group++){
    const coarse=low[group],fine=high[group];
    for(let j=0;j<=fine.H;j++)for(let i=0;i<=fine.W;i++){
      const u=coarse.W*i/fine.W,v=coarse.H*j/fine.H;
      const c=Math.min(coarse.W-1,Math.floor(u)),r=Math.min(coarse.H-1,Math.floor(v));
      const dx=u-c,dy=v-r;
      const left=coarse.first+r*(coarse.W+1)+c;
      const bottom=left+coarse.W+1;
      const index=4*(fine.first+j*(fine.W+1)+i);
      const weights=dx+dy<=1?
        [[left,1-dx-dy],[left+1,dx],[bottom,dy]]:
        [[bottom+1,dx+dy-1],[bottom,1-dx],[left+1,1-dy]];
      for(const [k,q] of weights){
        for(let d=0;d<3;d++){
          xyz[index+d]+=q*a.position.array[3*k+d];
          normal[index+d]+=q*a.surf.array[4*k+d]/127
        }
        normal[index+3]+=q*a.col.array[4*k+3]/255
      }
      xyz[index+3]=range
    }
  }
  close.setAttribute('farPosition',new BufferAttribute(xyz,4));
  close.setAttribute('farNormal',new BufferAttribute(normal,4));
}
