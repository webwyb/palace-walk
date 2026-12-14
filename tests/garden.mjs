import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const gpu=process.argv.includes('metal');
const out=process.env.SHOTS||join(tmpdir(),'palace-walk');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:gpu?'chromium':undefined,args:gpu?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const errors=[];
try{
  const page=await browser.newPage({viewport:{width:975,height:610}});
  page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|GL_OUT_OF_MEMORY/.test(m.text()))errors.push(m.text().slice(0,320))});
  page.on('pageerror',m=>errors.push(m.message));
  await page.goto(pathToFileURL(resolve('dist/index.html')).href+'?review');
  await page.waitForFunction(()=>window.review?.ready);
  await page.evaluate(()=>review.go('stop10'));
  await page.locator('#audio').click();
  await page.waitForSelector('#audio[aria-pressed="true"]');
  await page.evaluate(()=>{
    document.querySelectorAll('.interface,.edge-light').forEach(e=>e.hidden=true);
    const {view,rig}=window.review;
    window.tap=t=>{
      const s=view.tabby.focus.clone().project(view.camera);
      return rig.pick(.5*(1+s.x),.5*(1-s.y),t)
    }
  });
  assert.equal(await page.evaluate(()=>window.tap(14)),'tabby');
  const times=[0,.736,1.13,1.587,2.069,2.674,3.577,4.061,4.207,5.28,7.138,8.23,8.998,9.837,10.611];
  for(let i=0;i<times.length;i++){
    const pose=await page.evaluate(([t,i])=>{
      const {view,rig}=window.review;
      const p=Math.min(1,Math.max(0,(t-2.962)/3.469));
      const x=2.667-.143*p+.08*Math.sin(p*3.14),z=-503.234-2.429*p;
      const s=[1,3,11,13].includes(i);
      const c={...rig.frame(),x:s?x-.703:x-1.304,y:.397,z:s?z+.562:z+.232,fov:s?34:38,tx:x-(s?.11:0),ty:.252,tz:z,hour:.517};
      view.render(c,14+t);
      const pos=view.tabby.mesh.geometry.attributes.position.array;
      let min=100,max=-100;
      for(let j=1;j<pos.length;j+=3){min=Math.min(pos[j],min);max=Math.max(pos[j],max)}
      return [min,max,view.tabby.focus.z]
    },[times[i],i]);
    console.log(i,...pose.map(n=>n.toFixed(3)));
    assert.ok(pose.every(Number.isFinite));
    await page.screenshot({path:join(out,'step'+i+'.png')})
  }
  assert.equal(await page.evaluate(()=>window.tap(25)),'tabby');
  const home=await page.evaluate(()=>{
    review.go('stop10');
    for(let i=0;i<70;i++)review.view.render(review.rig.frame(),25+i*.16);
    return review.view.tabby.focus.z
  });
  assert.ok(Math.abs(home+503.234)<.04);
  assert.deepEqual(errors,[]);
}finally{
  if(errors.length)console.error(errors.slice(0,4));await browser.close()
}
