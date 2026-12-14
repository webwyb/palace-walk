// The 3D world is sampled at one instant, with a different optical centre
// in each pass. The rotated grid suppresses eave, lattice and wire shimmer
// without multiplying the dimensions of the depth and reflection targets.
const taps=[[.125,-.375],[-.125,.375],[.375,.125],[-.375,-.125]];
function encode(surface){
  return new Promise((ok,fail)=>surface.toBlob(
    b=>b?ok(b):fail(new Error('PNG 导出失败')),'image/png'))
}
export async function photograph(canvas,view,pose,time){
  const one=()=>{
    view.render(pose,time);
    return encode(canvas)
  };
  if(view.low)return one();
  const result=document.createElement('canvas');
  result.width=canvas.width;result.height=canvas.height;
  const ctx=result.getContext('2d',{alpha:false});
  if(!ctx)return one();
  try{
    const n=view.mobile?2:taps.length;
    for(let i=0;i<n;i++){
      view.render(pose,time,false,false,taps[i]);
      ctx.globalAlpha=1/(i+1);
      ctx.drawImage(canvas,0,0)
    }
    return await encode(result)
  }catch(error){
    if(view.renderer.getContext().isContextLost())throw error;
    return one()
  }finally{
    result.width=result.height=1;
  }
}
