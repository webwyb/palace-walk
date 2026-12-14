// Compare actual RGBA output with and without architectural occlusion.
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const mobile=process.argv.includes('touch'),sw=process.argv.includes('software');
const gpu=process.argv.includes('metal');
const browser=await chromium.launch({channel:gpu?'chromium':undefined,args:gpu?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const errors=[];
try{
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile,deviceScaleFactor:1});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('pageerror',e=>errors.push(e.message));
  const begin=Date.now();
  await page.goto(pathToFileURL(resolve('dist/index.html')).href+'?review=live');
  await page.waitForFunction(()=>window.review?.ready);
  console.log('Initialize',Date.now()-begin);
  const requested=process.argv.slice(2).filter(s=>!['metal','touch','software','quick'].includes(s));
  const names=requested.length?requested:[...Array.from({length:32},(_,i)=>'stop'+i),...Array.from({length:32},(_,i)=>'walk'+i),
    'home_0.612_0_1','walk2_0.612_0_1','walk1_0.633_1','seat2','west3','visit3c','visit3d_1','visit28','visit16','visit10'];
  const quick=process.argv.includes('quick');
  if(quick)await page.setViewportSize(mobile?{width:326,height:622}:{width:920,height:573});
  const failures=[];let total=0,saved=0,max=0,calls=0,draws=0;
  for(let i=0;i<names.length;i+=9){
    const checks=await page.evaluate(keys=>{
      const {view,go}=review;
      const gl=view.renderer.getContext(),mask=view.geometryMask;
      return keys.map(k=>{
        go(k);
        const frame=review.lastPose;
        const render=opt=>{
          mask.enabled=opt;view.water.reset();
          const val=view.render(frame,13.4);
          const pixels=new Uint8Array(val.width*val.height*4);
          gl.readPixels(0,0,val.width,val.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          return {pixels,tri:val.triangles,calls:val.calls}
        };
        const before=render(false),after=render(true);
        let max=0,changed=0;
        for(let i=0;i<before.pixels.length;i++){
          const diff=Math.abs(before.pixels[i]-after.pixels[i]);
          if(diff>max)max=diff;
          if(diff)changed++
        }
        return {k,max,changed,tri:before.tri,saved:before.tri-after.tri,calls:before.calls,skipped:before.calls-after.calls}
      })
    },names.slice(i,i+9));
    for(const d of checks){
      total+=d.tri;saved+=d.saved;calls+=d.calls;draws+=d.skipped;
      max=Math.max(max,d.max);
      if(d.max>0)failures.push(d);
      if(d.k==='stop3'||d.k==='walk1'||d.k==='stop28'||requested.length)console.log(d.k,d.tri,d.saved,d.skipped)
    }
  }
  console.log({tested:names.length,total,saved,calls,draws,max});
  if(failures.length||errors.length)throw Error(JSON.stringify([failures.slice(0,6),errors.slice(0,2)]));
}finally{await browser.close()}
