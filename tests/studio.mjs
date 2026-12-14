// Re-run the local screenshot suite after a rebuild without repeatedly
// starting Chromium. Accept only the names defined in the review harness.
import { createInterface } from 'node:readline';
import { tmpdir } from 'node:os';
import { mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const output=process.env.SHOTS||join(tmpdir(),'palace-walk');
await mkdir(output,{recursive:true});
const gpu=process.argv.includes('metal');
const browser=await chromium.launch({channel:gpu?'chromium':undefined,args:gpu?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const lines=createInterface({input:process.stdin,terminal:false});
try{
  console.log('READY');
  for await (const request of lines){
    if(request.trim()==='exit')break;
    const tokens=request.trim().split(/\s+/);
    const resolution=tokens.find(s=>/^\d{3,4}x\d{3,4}$/.test(s))||'1440x900';
    const [width,height]=resolution.split('x').map(i=>Math.min(4096,Number(i)));
    const touch=width<850;
    const page=await browser.newPage({viewport:{width,height},hasTouch:touch,deviceScaleFactor:1});
    const errors=[];
    page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|CONTEXT_LOST_WEBGL/.test(m.text())) errors.push(m.text())});
    page.on('pageerror',m=>errors.push(m.message));
    try{
      await page.goto(pathToFileURL(resolve('dist/index.html')).href+(tokens.includes('lite')?'?review=lite':'?review'));
      await page.waitForFunction(()=>window.review?.ready,null,{timeout:15000});
      for(const token of tokens){
        if(!/^[a-zA-Z0-9]+(?:_[01](?:\.\d{1,4})?){0,3}$/.test(token))continue;
        if(token==='clean'||token==='lite'||token==='draft'||token===resolution)continue;
        let info=await page.evaluate(([key,move])=>window.review.go(key,move),[token,tokens.includes('draft')]);
        if(tokens.includes('clean'))await page.evaluate(()=>document.querySelector('#viewer').classList.add('clean'));
        const path=join(output,(touch?'m-':'')+(tokens.includes('draft')?'q-':tokens.includes('lite')?'l-':'')+token+'.png');
        if(tokens.includes('clean'))await page.waitForTimeout(770);
        await page.screenshot({path});
        if(errors.length){console.error(errors[0].slice(0,800));break}
        console.log(token,Math.round(info.triangles/1000)+'k',info.calls)
      }
    }catch(e){console.error(e.message.slice(0,400))}
    finally{await page.close();console.log('READY')}
  }
}finally{await browser.close()}
