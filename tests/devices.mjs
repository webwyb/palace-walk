// Device emulation checks viewport, pixel ratio and touch paths. Memory
// figures below count live buffer data, not the driver's private allocations.
import {webkit,chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import {mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const apple=process.argv.includes('webkit');
const out=process.env.SHOTS||join(tmpdir(),'palace-walk');
await mkdir(out,{recursive:true});
const browser=apple?await webkit.launch():await chromium.launch({channel:'chromium',args:['--enable-gpu','--use-angle=metal']});
const errors=[];
try{
  for(const mobile of [true,false]){
    const settings=mobile?{width:390,height:844}:{width:1920,height:1200};
    const p=await browser.newPage({viewport:settings,deviceScaleFactor:mobile?3:2,hasTouch:mobile,isMobile:mobile});
    const key=(apple?'webkit':'metal')+(mobile?'-phone':'-desk');
    p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|CONTEXT_LOST_WEBGL/.test(m.text())){console.log(m.text().slice(0,291));errors.push(m.text().slice(0,291))}});
    p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
    p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('Unexpected request '+req.url())});
    await p.addInitScript(()=>{
      let attrib={},data=new Map();
      const P=WebGL2RenderingContext.prototype;
      for(const op of ['bindBuffer','bufferData','deleteBuffer','bindTexture','deleteTexture','bindRenderbuffer','deleteRenderbuffer','texStorage2D','renderbufferStorage','renderbufferStorageMultisample']){
        const original=P[op];
        if(!original)continue;
        P[op]=function(...args){
          const [k,v,t,w,h]=args;
          if(op.startsWith('bind'))attrib[k]=v;
          else if(op.startsWith('delete'))data.delete(k);
          else if(op==='bufferData')data.set(attrib[k],['geometry',typeof v==='number'?v:v.byteLength]);
          else if(op==='texStorage2D')data.set(attrib[k],['texture',w*h*(t===this.R8?1:t===this.RG8?2:4)*(v>1?4/3:1)]);
          else if(op==='renderbufferStorage')data.set(attrib[k],['targets',t*w*4]);
          else if(op==='renderbufferStorageMultisample')data.set(attrib[k],['targets',w*h*4*Math.max(v,1)]);
          return original.apply(this,args)
        }
      }
      window.allocated=()=>{
        let a={};
        for(const [k,v] of data.values())a[k]=(a[k]||0)+v;
        return Object.fromEntries(Object.entries(a).map(([k,v])=>[k,Math.round(v/1048576)]))
      }
    });
    const now=Date.now();
    await p.goto(pathToFileURL(resolve('dist/index.html')).href+'?review=live');
    await p.waitForFunction(()=>window.review?.ready||!document.querySelector('#unsupported').hidden,null,{timeout:33000});
    assert.ok(await p.evaluate(()=>!!window.review?.ready),'No rendered page');
    const ns=['home','stop10_0.62_1','visit28','stop12_1','visit3d_0.57_0_1','stop28','walk1','visit3c','stop13','seat1'];
    console.log(key,Date.now()-now,'ms');
    const bench=()=>p.evaluate(n=>{
      const {view,go}=review,gl=view.renderer.getContext(),colour=new Uint8Array(4),seen=new Set();
      let size;
      for(let name of n){
        const {width:w,height:h}=go(name);size=[w,h];
        gl.readPixels(Math.floor(w/2),Math.floor(h/2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,colour);
        seen.add(colour.join(''));
        if(gl.isContextLost()||gl.getError())throw Error('device lost at '+name)
      }
      if(seen.size<n.length-1)throw Error('empty renders '+seen.size);
      return {...allocated(),...view.renderer.info.memory,size}
    },ns);
    const turn=async options=>{
      await p.setViewportSize(options);
      await p.waitForFunction(({width,height})=>{
        const el=document.getElementById('world');
        return el.clientWidth===width&&el.clientHeight===height&&Math.abs(el.width/el.height-width/height)<.01
      },options,{timeout:4300})
    };
    const a=await bench();
    await turn({width:settings.height,height:settings.width});
    await bench();await turn(settings);await bench();
    await turn({width:settings.height,height:settings.width});
    const b=await bench();
    await turn(settings);
    await bench();
    await turn({width:settings.height,height:settings.width});
    const c=await bench();console.log(key,a,b,c);
    for(const k of ['geometry','texture','targets','geometries','textures'])if(b[k]!=null)assert.ok(c[k]<=b[k]+1,k+' grew');
    await turn(settings);
    await p.evaluate(()=>review.go('home'));
    await p.screenshot({path:join(out,key+'.png')});
    if(mobile){
      await p.locator('#map').tap();await p.locator('#estates').tap();await p.locator('#nav-28').tap();
      assert.equal(await p.locator('#place').innerText(),'临溪亭')
    }
    await p.close()
  }
  assert.deepEqual(errors,[]);
  console.log('Passed pixel density and browser checks')
}finally{await browser.close()}
