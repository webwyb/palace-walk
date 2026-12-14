import {chromium,webkit} from 'playwright';
import {mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const apple=process.argv.includes('webkit');
const out=process.env.SHOTS||join(tmpdir(),'palace-walk');
await mkdir(out,{recursive:true});
const browser=apple?await webkit.launch():await chromium.launch({channel:'chromium',args:['--enable-gpu','--use-angle=metal']});
try{
  const errors=[];
  for(const mobile of [false,true]){
    const viewport=mobile?{width:390,height:844}:{width:1344,height:840};
    const p=await browser.newPage({viewport,hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1});
    const save=name=>p.screenshot({path:join(out,(apple?'wk-':'')+(mobile?'m-':'')+name+'.png')});
    const press=id=>p.locator('#'+id)[mobile?'tap':'click']();
    p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|CONTEXT_LOST_WEBGL/.test(m.text()))errors.push(m.text().slice(0,800))});
    p.on('pageerror',m=>errors.push(m.message));
    await p.goto(pathToFileURL(resolve('dist/index.html')).href+'?review');
    await p.waitForFunction(()=>window.review?.ready);
    await p.evaluate(()=>{
      const {rig:r,view:v}=review;
      window.t=1;
      window.step=n=>{
        for(let i=0;i<n;i++)r.update(window.t+=1/45,1/45);
        v.render(r.frame(),t);
        return [r.pose.x,r.pose.z,r.index,r.mode,r.journey?.id,r.journey?.paused]
      };
      review.go('walk22');
    });
    const advance=n=>p.evaluate(n=>step(n),n);
    await press('map');
    await press('by-foot');
    await press('nav-23');
    assert.equal(await p.locator('#depart').isEnabled(),true);
    assert.ok((await p.locator('#itinerary').textContent()).includes('畅音阁'));
    await save('path-plan');
    await press('depart');
    await press('pace');
    assert.equal(await p.evaluate(()=>review.rig.walkRate),2);
    const before=await advance(160);
    assert.equal(before[4],23);
    await save('path-start');
    await press('pause');
    await press('pace');
    assert.equal(await p.evaluate(()=>review.rig.walkRate),2.5);
    await press('pace');
    assert.equal(await p.evaluate(()=>review.rig.walkRate),3);
    await press('pace');
    assert.equal(await p.evaluate(()=>review.rig.walkRate),1);
    const paused=await advance(150);
    assert.ok(paused[5]&&paused[0]===before[0]&&paused[1]===before[1]);
    await press('pause');
    await press('pace');
    assert.equal(await p.evaluate(()=>review.rig.walkRate),1.5);
    await advance(188);
    if(!mobile){
      await p.mouse.move(445,389);await p.mouse.down();
      await p.mouse.move(826,387,{steps:9});await p.mouse.up();
      const around=await advance(25);
      assert.equal(around[4],23);
      await save('path-turn');
    }
    await press('map');
    const q=await advance(10);
    assert.deepEqual(q,await advance(140),'chart should hold the eye');
    await press('axis');
    await press('nav-10');
    assert.ok((await p.locator('#itinerary').textContent()).includes('御花园'));
    await press('estates');await press('nav-23');await press('depart');
    const eyes=await p.evaluate(()=>{
      let r=review.rig,view=review.view;
      const journey=[];
      for(let i=0;i<8000&&r.journey;i++){
        r.update(window.t+=1/45,1/45);
        const {x,z,y}=r.pose;
        if(r.land.access(x,z)==null)throw Error('walk crosses masonry');
        if(z< -425&&x>298.54&&x<315.6&&(!journey.length||x>journey.at(-1).x+3.1))journey.push({x,y,z,pose:r.frame()});
      }
      window.eyes=journey;
      return journey.map(a=>[a.x,a.y,a.z].map(x=>+x.toFixed(2)))
    });
    assert.ok(eyes.length>=4,'walk should cross the west gallery');
    for(let i=0;i<eyes.length;i++){
      await p.evaluate(i=>{review.view.render(eyes[i].pose,t)},i);
      await save('path-portal-'+i)
    }
    const arrived=await advance(145);
    assert.ok(arrived[2]===23&&arrived[3]&&!arrived[4]);
    assert.ok(Math.hypot(arrived[0]-325,arrived[1]+427.551)<.015);
    await save('path-end');
    assert.ok(await p.locator('#pause').isHidden());
    await press('map');await press('by-foot');await press('axis');await press('nav-7');await press('depart');
    await advance(123);
    await p.keyboard.press('Space');assert.ok((await advance(45))[5]);
    await p.keyboard.press('Space');assert.ok(!(await advance(55))[5]);
    await p.keyboard.press('Escape');
    assert.ok(!(await advance(5))[4]);
    await press('map');await press('direct');await press('axis');await press('nav-5');
    assert.ok((await advance(309))[2]===5);
    await p.evaluate(()=>review.go('walk3'));
    await press('map');await press('by-foot');await press('estates');await press('nav-18');
    const trip=await p.locator('#itinerary').textContent();
    assert.match(trip,/九龙壁.*3[6-9]\d/);
    await press('depart');
    const way=await p.evaluate(()=>{
      const r=review.rig,frames=[],markers=[106,113,119,158,183,216,230,240,244,246,250,258,278,289];
      for(let i=0;i<8700&&r.journey;i++){
        r.update(window.t+=1/45,1/45);
        if(r.pose.x>markers[frames.length])frames.push(r.frame())
      }
      window.cross=frames;
      return frames.map(f=>[f.x,f.z].map(x=>+x.toFixed(2)))
    });
    assert.equal(way.length,14,'east approach stopped');
    assert.ok(Math.abs(way[1][1])<1.6&&Math.abs(way[9][1]+94.91)<1.02,'unexpected path');
    for(let i=0;i<way.length;i++){
      await p.evaluate(i=>{review.view.render(cross[i],t)},i);
      await save('east-approach-'+i)
    }
    const east=await advance(75);
    assert.ok(east[2]===18&&east[3]&&!east[4]);
    await save('east-arrival');
    console.log(mobile?'Touch':'Pointer',eyes,arrived,trip,way[1],way[9],east);
    await p.close()
  }
  assert.equal(errors.length,0,errors.join(', '));
}finally{await browser.close()}
