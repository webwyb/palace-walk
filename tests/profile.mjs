// Headless timings here compare variants on the same GPU. No timing is used
// as a pass/fail criterion on another machine.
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
  const names=process.argv.filter(s=>/^(home|stop|walk|visit|bridgepost)[A-Za-z0-9._]+$/.test(s)||s==='home');
  for(const name of names.length?names:['home','stop10','walk2_0.612_0_1','stop12','stop13','walk3']){
    const perf=await page.evaluate(async({name,sw})=>{
      const {view,rig,go}=window.review;
      const gl=view.renderer.getContext(),buffer=new Uint8Array(4);
      const flush=()=>gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buffer);
      const t=()=>performance.now(),round=x=>Math.round(x*10)/10;
      go(name);flush();
      const f=window.review.lastPose;
      const N=sw?1:18;
      const out=[];
      for(let state of ['still','orbit','idle']){
        if(state==='orbit')view.resize(view.low?.475:view.mobile?.77:.84);
        const render=i=>{
          if(state==='idle'){view.idle(i/24);return}
          return view.render({...f,x:f.x+(state==='orbit'?Math.sin((i+1)*.103)*10:0)},i/30,state==='orbit')
        };
        let res=render(1);flush();
        const a=t();
        for(let i=0;i<N;i++)res=render(i);
        flush();
        out.push(state+' '+round((t()-a)/N)+(res?' ('+res.calls+' / '+Math.round(res.triangles/1000)+'k)':''))
      }
      const ts=[];
      for(const [a,b] of [[.5,.4],[.382,.764],[.325,.281],[.657,.659],[.817,.69]]){
        const n=t();
        rig.pick(a,b,13);
        ts.push(round(t()-n))
      }
      view.resize(1);
      return out.join(' · ')+' · pick '+ts.join('/')
    },{name,sw});
    console.log(name,perf)
  }
  if(errors.length)throw Error(errors[0]);
}finally{await browser.close()}
