// Take only the distribution file to an empty folder. With the browser in
// offline mode, make repeated passes through every camera, time and climate,
// alternating portrait and landscape, exercising real GL reallocations.
import {chromium} from 'playwright';
import {copyFile,mkdtemp,readdir,unlink,rmdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';

const destination=await mkdtemp(join(tmpdir(),'palace-solo-'));
const only=join(destination,'云游故宫 单页.html');
const metal=process.argv.includes('metal');
await copyFile(resolve('dist/index.html'),only);
const browser=await chromium.launch({channel:metal?'chromium':undefined,args:metal?
 ['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const errors=[];
try{
  const c=await browser.newContext({offline:true,viewport:{width:1144,height:690}});
  c.on('request',req=>{
    if(!['file:','data:','blob:'].includes(new URL(req.url()).protocol))errors.push(req.url().slice(0,160))
  });
  const page=await c.newPage();
  page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|CONTEXT_LOST_WEBGL|GL_OUT_OF_MEMORY/.test(m.text()))errors.push(m.text().slice(0,180))});
  page.on('pageerror',m=>errors.push(m.message));
  const file=pathToFileURL(only).href;
  await page.goto(file+'?review=live');
  await page.waitForFunction(()=>window.review?.ready,null,{timeout:45000});
  const passes=[];
  const names=Array.from({length:32},(_,i)=>'stop'+i).concat(
    ['walk3','walk7','walk10','walk26','walk27','walk28','walk29','walk30','walk31','visit1','visit3c','visit3d_1','visit3d_0.612_0_1','visit25b']);
  const rounds=metal?12:2;
  for(let i=0;i<rounds;i++){
    const upright=i%2===1;
    await page.setViewportSize(upright?{width:390,height:844}:{width:1144,height:690});
    await page.waitForFunction(tall=>{
      const c=document.getElementById('world');
      return (c.height>c.width)===tall&&Math.abs(c.width/c.height-c.clientWidth/c.clientHeight)<.01
    },upright);
    const result=await page.evaluate(async({i,names,metal})=>{
      const {view,go}=review;
      const gl=view.renderer.getContext(),stats=view.renderer.info;
      const t=performance.now();
      const colors=new Set(),sample=new Uint8Array(4);
      let count=0;
      for(const [j,label] of names.entries()){
        if(!metal&&j%9!==0)continue;
        const weather=['_0.53','_0.742_0_1','_0.232_1','_1_0_1','_0.95_1','_1'][(j+i)%6];
        const state=go(label.includes('_')?label:label+weather);
        if(state.width<1||state.height<1)throw Error('empty canvas');
        gl.readPixels(Math.floor(state.width/2),Math.floor(state.height/2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,sample);
        colors.add(sample.join(','));
        if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error(label+' failed');
        count++
      }
      return {elapsed:Math.round(performance.now()-t),count,colors:colors.size,
        ...stats.memory,programs:stats.programs.length}
    },{i,names,metal});
    assert.ok(result.colors>result.count*.8);
    passes.push(result);
    console.log('Round',i+1,JSON.stringify(result))
  }
  if(metal)for(let k of ['geometries','textures','programs']){
    assert.ok(passes.at(-1)[k]<=passes.at(-7)[k],k+' grew on repeated visits')
  }
  assert.equal((await readdir(destination)).length,1);
  assert.deepEqual(errors,[]);
  console.log('Passed single-file offline tour')
}finally{
  await browser.close();await unlink(only);await rmdir(destination)
}
