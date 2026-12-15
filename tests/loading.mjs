// Stream the real gzip response in controlled increments. A file:// preview or
// a post-load screenshot cannot prove that progress appeared during download.
import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {gzipSync} from 'node:zlib';
import {chromium,webkit} from 'playwright';

const root=new URL('../dist/index.html',import.meta.url);
const html=await readFile(root,'utf8');
const body=gzipSync(html);
const out=process.env.SHOTS||join(tmpdir(),'palace-walk');
await mkdir(out,{recursive:true});
const mobileWidth=390;
// This page only uses system fonts. The normal screenshot font check waits
// for the end of the document, which this test intentionally withholds.
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1';
const metal=process.argv.includes('metal');
const apple=process.argv.includes('webkit');
const browser=apple?await webkit.launch():await chromium.launch({channel:metal?'chromium':undefined,
  args:metal?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const errors=[];
let send,retry=0;
const server=createServer((req,res)=>{
  if(req.url==='/interrupted'){
    const truncated=html.slice(0,html.indexOf('<script>window.palaceLoad.receive('))+'</body></html>';
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
    res.end(retry++===0?truncated:html);
    return;
  }
  if(req.url!=='/'){res.writeHead(404).end();return}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':body.length,
    'Content-Encoding':'gzip','Cache-Control':'no-store'});
  let pos=0;
  send=ratio=>{
    const end=Math.floor(body.length*ratio);
    res.write(body.subarray(pos,end));
    pos=end;
    if(ratio===1)res.end();
  };
  send(.012);
});
try{
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/';
  for(const mobile of [false,true]){
    const p=await browser.newPage({viewport:mobile?{width:mobileWidth,height:844}:{width:1440,height:900},
      deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'});
    const name=mobile?'phone':'desktop';
    const save=step=>p.screenshot({path:join(out,'opening-'+name+'-'+step+'.png'),timeout:12000});
    p.on('pageerror',err=>errors.push(err.message));
    p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(-240))});
    p.on('request',req=>{if(/^https?:/.test(req.url())&&req.url()!==url)errors.push(req.url())});
    await p.addInitScript(()=>{
      window.log=[];
      const capture=()=>{
        const n=document.querySelector('#arrival-meter');
        if(!n)return;
        const pct=Number(n.getAttribute('aria-valuenow'));
        const stage=document.querySelector('#arrival-stage')?.textContent;
        if(pct!==window.log.at(-1)?.pct||stage!==window.log.at(-1)?.stage)
          window.log.push({pct,stage,ready:document.body.classList.contains('ready')});
      };
      new MutationObserver(capture).observe(document,{subtree:true,attributes:true,childList:true,
        attributeFilter:['aria-valuenow']});
    });
    await p.goto(url,{waitUntil:'commit'});
    await p.getByRole('progressbar').waitFor({state:'visible',timeout:8000});
    assert.ok(await p.locator('#viewer').evaluate(el=>el.inert));
    assert.equal(await p.locator('#arrival-percent').innerText(),'0');
    assert.equal(await p.locator('.arrival-sun i').first().evaluate(el=>getComputedStyle(el).animationName==='none'),mobile);
    assert.equal(await p.locator('.arrival-sun').evaluate(el=>getComputedStyle(el,'::after').animationName==='none'),mobile);
    for(const [sent,min,max] of [[.22,13,22],[.55,39,50],[.93,68,79]]){
      send(sent);
      await p.waitForFunction(min=>{
        const n=+document.querySelector('#arrival-percent').textContent;
        const line=document.querySelector('.arrival-fill');
        return n>=min&&Math.abs(line.getBoundingClientRect().width/line.parentElement.clientWidth*100-n)<.25;
      },min,{timeout:8000});
      const value=Number(await p.getByRole('progressbar').getAttribute('aria-valuenow'));
      assert.ok(value>=min&&value<=max,name+' progress '+value);
      assert.ok(await p.locator('#arrival-wait').isHidden());
      assert.equal(await p.locator('#viewer').evaluate(el=>el.ownerDocument.body.classList.contains('ready')),false);
      if(sent===.55){
        await save('middle');
        if(!mobile){
          await p.locator('#arrival-retry').waitFor({state:'visible',timeout:14000});
          assert.equal(await p.locator('#arrival-percent').innerText(),String(value),'progress advanced during a stall');
          await save('slow');
        }
        if(mobile){
          await p.setViewportSize({width:844,height:390});
          await save('landscape');
          await p.setViewportSize({width:mobileWidth,height:844});
        }
      }
      if(sent===.22||sent===.93)await save(String(Math.round(sent*100)));
    }
    send(1);
    await p.waitForFunction(()=>document.body.classList.contains('ready')||!document.getElementById('unsupported').hidden,
      null,{timeout:60000});
    assert.equal(await p.locator('#unsupported').isHidden(),true,errors.join('\n'));
    await p.locator('#arrival').waitFor({state:'detached',timeout:4000});
    assert.ok(!await p.locator('#viewer').evaluate(el=>el.inert));
    assert.equal(await p.evaluate(()=>typeof window.palaceLoad),'undefined');
    const samples=await p.evaluate(()=>window.log);
    assert.ok(samples.every((s,i)=>!i||s.pct>=samples[i-1].pct));
    assert.ok(samples.every(s=>s.pct<100||s.ready));
    assert.equal(samples.at(-1).pct,100);
    const stages=[...new Set(samples.map(s=>s.stage).filter(Boolean))];
    assert.deepEqual(stages,['正在载入宫城','铺开彩画','营建殿宇','调和光影','准备入宫','宫门已启']);
    await save('ready');
    await p.locator('#walk')[mobile?'tap':'click']();
    await p.locator('#pace').waitFor({state:'visible'});
    console.log(name,samples.length,'progress updates',stages.join(' → '));
    await p.close();
  }
  const interrupted=await browser.newPage({viewport:{width:375,height:667}});
  interrupted.on('pageerror',err=>errors.push(err.message));
  await interrupted.goto(url+'interrupted');
  await interrupted.locator('#arrival-retry').waitFor({state:'visible'});
  assert.equal(await interrupted.locator('#arrival-notice').innerText(),'加载中断，请重试');
  await interrupted.locator('#arrival-retry').click();
  await interrupted.waitForSelector('body.ready',{timeout:60000});
  assert.equal(retry,2);
  await interrupted.close();
  assert.deepEqual(errors,[]);
  console.log('Passed streamed loading, stalls, retry, reduced motion, first frame and handoff');
}finally{
  await browser.close();
  server.close();
}
