// Exercise real ground clicks, the depth-projected line, and both reset
// commands in the standalone page. All simulation times are reproducible.
import {chromium,webkit} from 'playwright';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const apple=process.argv.includes('webkit'),lite=process.argv.includes('lite');
const dir=process.env.SHOTS||join(tmpdir(),'palace-walk');
await mkdir(dir,{recursive:true});
const browser=apple?await webkit.launch():await chromium.launch({channel:'chromium',args:['--enable-gpu','--use-angle=metal']});
try{
  const errors=[];
  for(const mobile of [false,true]){
    const viewport=mobile?{width:390,height:844}:{width:1400,height:875};
    const p=await browser.newPage({viewport,hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1});
    const save=name=>p.screenshot({path:join(dir,(apple?'wk-':lite?'lite-':'')+(mobile?'m-':'')+'guide-'+name+'.png')});
    const press=id=>p.locator('#'+id)[mobile?'tap':'click']();
    p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|CONTEXT_LOST_WEBGL/.test(m.text()))errors.push(m.text().slice(-950))});
    p.on('pageerror',m=>errors.push(m.message));
    await p.goto(pathToFileURL(resolve('dist/index.html')).href+(lite?'?review=lite':'?review'));
    await p.waitForFunction(()=>window.review?.ready);
    await p.evaluate(lite=>{
      const {rig:r,view:v}=review;
      window.now=1;
      window.step=n=>{
        for(let i=0;i<n;i++)r.update(window.now+=1/60,1/60);
        const f=r.frame();
        v.render(f,now,lite);
        review.ui.reflect();
        return {x:f.x,y:f.y,z:f.z,yaw:r.heading,pitch:r.current.pitch,fov:f.fov,id:r.index,
          path:r.activePath?.path.length,goal:r.activePath?.path.at(-1),at:f.guide?.at,length:f.guide?.track.distance,paused:f.guide?.stopped,walk:r.mode}
      }
    },lite);
    const step=n=>p.evaluate(n=>step(n),n);
    const go=name=>p.evaluate(name=>{review.go(name);return step(1)},name);
    const tap=async(x,z)=>{
      const pos=await p.evaluate(([x,z])=>{
        const {rig:r,view:v}=review;
        const q=v.camera.position.clone().set(x,r.land.height(x,z),z).project(v.camera);
        const u=(1+q.x)/2,b=(1-q.y)/2;
        return [u*innerWidth,b*innerHeight,r.identify(u,b)?.action]
      },[x,z]);
      assert.equal(pos[2],'walk','pick '+[x,z]+' at '+pos);
      assert.ok(pos[0]>0&&pos[0]<viewport.width&&pos[1]>0&&pos[1]<viewport.height,'tap outside viewport '+pos);
      if(mobile)await p.touchscreen.tap(pos[0],pos[1]);else await p.mouse.click(pos[0],pos[1])
    };
    const close=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<.001;
    const a=await go('walk3');
    await save('rest');
    await tap(mobile?6:11,79);
    const b=await step(5);
    assert.ok(b.path&&b.at>0&&b.length>20,'missing click guide '+JSON.stringify(b));
    await save('start');
    assert.equal(errors.length,0,errors.join('\n'));
    const c=await step(61);
    assert.ok(c.at>b.at+4&&c.yaw<-.14&&Math.abs(c.pitch)<.06,'not facing path '+JSON.stringify(c));
    await save('straight');
    await press('pause');
    const still=await step(85);
    assert.ok(still.paused&&close(c,still));
    if(!lite&&!mobile){
      // Capture the same paused scene with on-screen guidance enabled and
      // disabled. Both exported photos must contain just the architecture.
      const photo=async()=>{
        await p.keyboard.press('p');
        await p.waitForFunction(()=>document.querySelector('#photo').naturalWidth>0);
        const info=await p.evaluate(()=>{
          const img=document.getElementById('photo');
          const canvas=document.createElement('canvas');
          const w=canvas.width=img.naturalWidth,h=canvas.height=img.naturalHeight;
          const ctx=canvas.getContext('2d',{willReadFrequently:true});
          ctx.drawImage(img,0,0);
          const pixels=ctx.getImageData(0,0,w,h).data;
          let hash=0;
          for(let i=0;i<pixels.length;i++)hash=(Math.imul(hash,31)+pixels[i])|0;
          return {w,h,hash}
        });
        await p.keyboard.press('Escape');
        return info
      };
      const a=await photo();
      assert.ok(a.w>1500&&a.h>720&&a.hash);
      await p.keyboard.press('h');
      const b=await photo();await p.keyboard.press('h');
      assert.deepEqual(a,b,'path was exposed in the exported picture');
      console.log('Clean photo',a.w,a.h);
      await press('pause')
    }else await p.keyboard.press('Space');
    assert.ok(!(await step(1)).paused);
    const changed=await p.evaluate(lite=>{
      const r=review.rig,v=review.view;
      const canvas=document.createElement('canvas'),s=v.renderer.domElement;
      canvas.width=s.width;canvas.height=s.height;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      const capture=f=>{
        v.render(f,now,lite);
        ctx.drawImage(s,0,0);
        return ctx.getImageData(0,0,s.width,s.height).data
      };
      const f=r.frame(),base=capture({...f,guide:null}),line=capture(f);
      let count=0,y0=s.height,y1=0;
      for(let i=0;i<base.length;i+=4){
        if(Math.abs(base[i]-line[i])+Math.abs(base[i+1]-line[i+1])+Math.abs(base[i+2]-line[i+2])<36)continue;
        count++;const y=Math.floor(i/(4*s.width));y0=Math.min(y,y0);y1=Math.max(y,y1)
      }
      return {count,span:(y1-y0)/s.height}
    },lite);
    console.log(mobile?'touch':'pointer',b.length,changed);
    assert.ok(changed.count>150&&changed.span>.25,'missing projected ribbon');
    await p.keyboard.press('h');
    assert.equal((await step(1)).at,undefined);
    await p.keyboard.press('h');
    assert.ok((await step(1)).at>c.at);
    await p.evaluate(()=>review.rig.orbit(.7,.19));
    const turned=await step(22);
    assert.ok(turned.yaw>c.yaw+.78&&turned.path);
    await press('reset-view');
    const centered=await step(63);
    assert.ok(centered.path&&Math.abs(centered.yaw-c.yaw)<.04,'reset lost track '+JSON.stringify(centered));
    await save('reset');
    await p.keyboard.press('Escape');
    assert.ok(await p.locator('#pause').isHidden());
    const atRest=await step(100);
    assert.ok(!atRest.path&&close(atRest,centered)&&!close(atRest,a));
    await p.evaluate(()=>review.rig.orbit(-.9,-.33));
    const sideways=await step(55);
    assert.ok(Math.abs(atRest.yaw-sideways.yaw)>.8);
    await p.keyboard.press('r');
    const back=await step(115);
    assert.ok(close(sideways,back)&&Math.abs(back.yaw-atRest.yaw)<.055&&Math.abs(back.pitch)<.08,'reset moved eye '+JSON.stringify(back));
    await p.keyboard.press('0');
    const origin=await step(310);
    assert.ok(close(a,origin)&&Math.abs(origin.yaw-a.yaw)<.001&&Math.abs(origin.pitch-a.pitch)<.001);
    await tap(mobile?3:6,80);
    const first=await step(9);
    await tap(mobile?-3:-6,80);
    const second=await step(2);
    assert.ok(first.goal.x>1&&second.goal.x< -1&&second.at<first.at,'second tap should repath');
    await p.keyboard.press('w');
    assert.ok(!(await step(1)).path&&await p.locator('#pause').isHidden());
    for(const light of ['0.702_1','1','0.673_0_1']){
      await go('walk3_'+light);
      await p.evaluate(l=>{review.rig.setWeather(...l.split('_').map(Number));step(160)},light);
      await tap(mobile?-4:-9,83);
      await step(57);await save(light);
    }
    await go('walk1_0.64_0_0');
    await p.evaluate(()=>{review.rig.setWeather(.64,0,0);step(148)});
    await tap(-14.5,247);
    const bridge=await step(17);
    assert.ok(bridge.path>=2);await save('bridge');
    await p.evaluate(()=>{const r=review.rig;r.goto(3,true,true);r.moveTo({x:0,y:1.68,z:72,tx:0,ty:4,tz:37,fov:57},true,true);step(1)});
    await tap(0,34);
    const stair=await step(25);
    assert.ok(stair.path);await save('steps');
    await step(110);await save('steps-near');
    const end=await step(1320);
    // The ray hits the sloping carving in front of the hidden terrace.
    assert.ok(stair.goal.z>38&&stair.goal.z<61);
    assert.ok(!end.path&&end.at===undefined&&close(stair.goal,end),'destination '+JSON.stringify([stair.goal,end]));
    await save('arrive');
    await go('walk3');
    for(let i=0;i<3;i++)await p.keyboard.press('BracketRight');
    assert.equal(await p.locator('#rate').textContent(),'3×');
    await tap(0,76);await step(60);
    const fast=await step(24);
    assert.ok(fast.at>16&&fast.path,'3× click did not accelerate');
    await press('pause');
    await p.evaluate(()=>{review.rig.orbit(.82,-.24);step(79)});
    await press('reset-view');
    const aimed=await step(112);
    assert.ok(aimed.paused&&close(aimed,fast)&&Math.abs(aimed.yaw)<.025&&Math.abs(aimed.pitch)<.09);
    await press('pause');await step(320);
    assert.ok(await p.locator('#pause').isHidden());
    await press('pace');await press('pace');
    const view=await go('home');
    await p.evaluate(()=>{const {rig:r}=review;r.orbit(.24,.18);r.zoom(-316);step(114)});
    await press('reset-view');
    const aerial=await step(285);
    assert.ok(!aerial.walk&&close(view,aerial)&&Math.abs(view.fov-aerial.fov)<.001);
    assert.deepEqual(errors,[]);
    await p.close()
  }
  console.log('Passed route pixels, camera tracking, reset, clean photo and arrival')
}finally{await browser.close()}
