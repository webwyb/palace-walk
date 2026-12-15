// Confirm that restoring GPU resources does not reset a visit or leave
// missing depth maps or empty reflections in subsequent frames.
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
  const path=pathToFileURL(resolve('dist/index.html')).href;
  const page=await browser.newPage({viewport:{width:1176,height:735},reducedMotion:'reduce'});
  page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|GL_OUT_OF_MEMORY/.test(m.text()))errors.push(m.text().slice(0,250))});
  page.on('pageerror',m=>errors.push(m.message));
  await page.goto(path);
  await page.waitForSelector('body.ready');
  await page.locator('#map').click();
  await page.locator('#nav-12').click();
  await page.locator('#weather').click();await page.locator('#rain').click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('h');
  await page.waitForTimeout(2610);
  const capture=async name=>page.screenshot({path:join(out,name+'.png')});
  const first=await capture('recovery-before');
  await page.evaluate(()=>{
    const canvas=document.getElementById('world');
    const gl=canvas.getContext('webgl2');
    window.lose=gl.getExtension('WEBGL_lose_context');window.lose.loseContext();
  });
  await page.waitForSelector('body.suspended');
  await page.waitForSelector('#recover',{state:'visible',timeout:8500});
  await capture('recovery-suspended');
  await page.evaluate(()=>window.lose.restoreContext());
  await page.waitForFunction(()=>!document.body.classList.contains('suspended'));
  await page.waitForTimeout(1480);
  const after=await capture('recovery-after');
  const diff=await page.evaluate(async data=>{
    const pixels=await Promise.all(data.map(async s=>{
      const img=new Image();img.src='data:image/png;base64,'+s;await img.decode();
      const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
      const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
      return ctx.getImageData(0,0,c.width,c.height).data
    }));
    let sum=0;
    for(let i=0;i<pixels[0].length;i++)sum+=Math.abs(pixels[0][i]-pixels[1][i]);
    return sum/pixels[0].length
  },[first.toString('base64'),after.toString('base64')]);
  console.log('Mean pixel difference after context restoration',diff);
  assert.ok(diff<.25,'Visual mismatch after restoring the context');
  assert.equal(await page.locator('#place').innerText(),'东北角楼');
  assert.equal(await page.locator('#rain').getAttribute('aria-pressed'),'true');
  await page.keyboard.press('h');
  await page.locator('#title').click();
  assert.equal(await page.locator('#place').innerText(),'太和殿');
  await page.waitForTimeout(500);
  await page.close();
  assert.deepEqual(errors,[]);
  const fallback=await browser.newPage({viewport:{width:1100,height:690}});
  await fallback.addInitScript(()=>{
    const f=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      if(type.startsWith('webgl'))return null;
      return f.call(this,type,...args)
    }
  });
  await fallback.goto(path);
  await fallback.waitForSelector('#unsupported',{state:'visible'});
  assert.equal(await fallback.locator('#arrival').count(),0);
  assert.ok(!await fallback.locator('#viewer').evaluate(el=>el.inert));
  await fallback.waitForTimeout(580);
  await fallback.screenshot({path:join(out,'fallback.png')});
  assert.equal(await fallback.locator('#reload').innerText(),'重新进入');
  console.log('Checked accessible recovery and unsupported-browser screens');
}finally{
  if(errors.length)console.error(errors.slice(0,4));await browser.close()
}
