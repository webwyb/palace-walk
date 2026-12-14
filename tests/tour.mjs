import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { resolve,join } from 'node:path';
import assert from 'node:assert/strict';
const file = pathToFileURL(resolve('dist/index.html')).href;
const output = process.env.SHOTS || join(tmpdir(),'palace-walk');
await fs.mkdir(output,{recursive:true});
const args = process.argv.slice(2);
const metal=args.includes('metal');
const live=args.includes('live');
const qa=args.includes('qa');
const bench=args.includes('bench');
const b = await chromium.launch({ channel:metal?'chromium':undefined,args: ['--enable-unsafe-swiftshader', ...(metal?['--enable-gpu','--use-angle=metal']:args.includes('software') ? ['--use-angle=swiftshader'] : [])] });
try {
  const size = args.find(s => /^\d+x\d+$/.test(s))?.split('x').map(Number) || [1440,900];
  const shots = args.filter(s=>!/^\d+x\d+$/.test(s)&&!['software','metal','live','qa','bench','check'].includes(s));
  const touch=size[0]<850;
  const p = await b.newPage({viewport: {width: size[0], height: size[1]}, deviceScaleFactor: 1, hasTouch:touch});
  const errors=[];
  p.on('console', m=>{
    if(m.type()==='error'||/GL_INVALID|GL_OUT_OF_MEMORY|CONTEXT_LOST_WEBGL/.test(m.text()))errors.push(m.text().slice(0,3200));
    if(!m.text().includes('GPU stall')&&!m.text().includes('CONTEXT_LOST_WEBGL'))console.log(m.type()+':',m.text().slice(0,3200))
  });
  p.on('pageerror', e=>{console.error(e);errors.push(e.message)});
  const screenshot=async name=>p.screenshot({path:output+'/'+(touch?'m-':'')+name+'.png',timeout:45000});
  console.log(await p.evaluate(()=>{
    let g=document.createElement('canvas').getContext('webgl2');
    return [g?.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),g?.getParameter(g.MAX_TEXTURE_SIZE)];
  }));
  if(!args.includes('check')){
    const start=Date.now();
    await p.goto(file+(live?'':'?review'),{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.review?.ready||document.body.classList.contains('ready'), null, {timeout:30000});
    console.log('Startup',Date.now()-start);
    if(live){
      await p.waitForTimeout(1850);
      await screenshot('live');
      console.log('interactive at',Date.now()-start,'ms');
      if(qa){
        await p.locator('#weather').click();await p.waitForTimeout(600);await screenshot('hours');
        await p.locator('[data-time="1"]').click();await p.waitForTimeout(3000);await p.locator('#snow').click();
        await p.waitForTimeout(2600);await p.keyboard.press('Escape');await screenshot('snowy');
        const pressed=async id=>await p.locator('#'+id).getAttribute('aria-pressed')==='true';
        await p.locator('#weather').click();await p.locator('#rain').click();
        assert.ok(await pressed('rain')&&!await pressed('snow'));
        await p.locator('#flow').click();assert.ok(await pressed('flow'));
        await p.waitForTimeout(880);await p.locator('#flow').click();
        assert.ok(!await pressed('flow'));
        assert.ok(Number(await p.locator('#daylight').inputValue())<1000);
        await p.keyboard.press('Escape');await p.waitForTimeout(700);await screenshot('night-rain');
        await p.locator('#weather').click();await p.locator('#snow').click();
        assert.ok(!await pressed('rain')&&await pressed('snow'));
        await p.keyboard.press('Escape');
        await p.locator('#map').click();await p.waitForTimeout(470);await screenshot('chart');
        await p.locator('#estates').click();
        assert.ok(await pressed('estates'));
        await p.locator('#nav-23').click();
        assert.equal(await p.locator('#place').innerText(),'畅音阁');
        await p.waitForTimeout(5200);await screenshot('snow-stage');
        await p.locator('#map').click();
        await p.locator('#axis').click();
        assert.ok(await pressed('axis'));
        await p.locator('#nav-12').click();
        assert.equal(await p.locator('#place').innerText(),'东北角楼');
        await p.waitForTimeout(5700);await screenshot('stopped');
        await p.locator('#audio').click();
        await p.waitForFunction(()=>document.querySelector('#audio').getAttribute('aria-pressed')==='true');
        await p.waitForTimeout(450);await p.locator('#audio').click();
        await p.locator('#title').click();await p.waitForTimeout(5350);
        await p.locator('#walk').click();
        await p.waitForTimeout(2780);
        assert.equal(await p.locator('#walk').getAttribute('aria-pressed'),'true');
        await p.keyboard.down('w');await p.waitForTimeout(900);await p.keyboard.up('w');
        await screenshot('onFoot');
        await p.locator('#capture').click();await p.waitForSelector('#photo',{state:'visible'});
        await p.waitForFunction(()=>document.querySelector('#photo').naturalWidth>0);
        await p.waitForTimeout(420);
        const size=await p.locator('#photo').evaluate(e=>[e.naturalWidth,e.naturalHeight]);
        assert.ok(Math.max(...size)>1600&&Math.min(...size)>700);
        console.log('capture',size);await screenshot('postcard');
        const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#save-photo').click()]);
        assert.ok(download.suggestedFilename().endsWith('.png'));
        assert.equal(await download.failure(),null);
        const bytes=await fs.readFile(await download.path());
        assert.ok(bytes.length>100000&&bytes.readUInt32BE(0)===0x89504e47);
        assert.equal(bytes.readUInt32BE(16),size[0]);assert.equal(bytes.readUInt32BE(20),size[1]);
        await fs.writeFile(join(output,(touch?'m-':'')+'camera-save.png'),bytes);
        console.log('snapshot',download.suggestedFilename());
        await p.keyboard.press('Escape');
        await p.keyboard.press('v');await p.waitForTimeout(2820);
        assert.equal(await p.locator('#walk').getAttribute('aria-pressed'),'false');
        await p.keyboard.press('PageDown');assert.equal(await p.locator('#place').innerText(),'中和殿');
        await p.keyboard.press('PageUp');assert.equal(await p.locator('#place').innerText(),'太和殿');
      }
    }else{
      for(let s of shots.length?shots:['home']){
        console.log(s,await p.evaluate(k=>window.review.go(k),s));
        await p.waitForTimeout(220);
        await screenshot(s);
      }
      if(bench)console.log(await p.evaluate(async()=>{
        const {view,rig}=window.review;
        const result={},gl=view.renderer.getContext(),buffer=new Uint8Array(4);
        const t=()=>performance.now();
        const flush=()=>gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buffer);
        const frame=rig.frame();flush();
        for(const [name,n] of [['still',5],['motion',10],['idle',8]]){
          const z=t();let info;
          if(name==='motion')view.resize(.58);
          for(let i=0;i<n;i++){
            if(name==='idle')view.idle(i/24);
            else info=view.render({...frame,x:frame.x+i*1.12},i/24,name==='motion');
          }
          flush();result[name]={time:(t()-z)/n,stats:info}
        }
        return result
      }));
      if(qa){
        await p.locator('#weather').click();await screenshot('hours');
        await p.keyboard.press('Escape');
        await p.locator('#map').click();await screenshot('chart');
        await p.locator('#nav-1').click();
        assert.equal(await p.locator('#place').innerText(),'内金水桥');
        await p.keyboard.press('PageDown');assert.equal(await p.locator('#place').innerText(),'太和门');
        await p.keyboard.press('Home');assert.equal(await p.locator('#place').innerText(),'太和殿');
        await p.locator('#walk').click();assert.equal(await p.locator('#walk').getAttribute('aria-pressed'),'true')
      }
    }
  }
  assert.deepEqual(errors,[]);
} finally { await b.close(); }
