import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {tmpdir} from 'node:os';
import {mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';
const gpu=process.argv.includes('metal');
const out=process.env.SHOTS||join(tmpdir(),'palace-walk');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:gpu?'chromium':undefined,args:gpu?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const errors=[];
try{
  const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce',hasTouch:true});
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
  p.on('pageerror',m=>errors.push(m.message));
  await p.goto(pathToFileURL(resolve('dist/index.html')).href+'?review=live');
  await p.waitForFunction(()=>window.review?.ready,null,{timeout:35000});
  const audit=async(selector,width,height)=>{
    const problems=await p.evaluate(selector=>{
      const buttons=[...document.querySelectorAll(selector)].filter(b=>b.getClientRects().length);
      let issues=[];
      for(let b of buttons){
        const pane=b.closest('.pane');
        if(pane)b.scrollIntoView({block:'nearest'});
        const a=b.getBoundingClientRect();
        const cx=a.left+a.width/2,cy=a.top+a.height/2;
        if(!b.contains(document.elementFromPoint(cx,cy)))issues.push('blocked '+b.id);
        for(let q of buttons){
          if(b===q||b.id>q.id)continue;
          const c=q.getBoundingClientRect();
          const x=Math.min(a.right,c.right)-Math.max(a.left,c.left),y=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top);
          if(x>1.5&&y>1.5)issues.push([b.id,q.id,Math.round(x),Math.round(y)].join(' '));
        }
      }
      return issues
    },selector);
    for(const msg of problems)errors.push(width+'x'+height+' '+selector+' '+msg);
  };
  for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[491,875],[568,320],[844,390],[721,810],[768,1024],[941,700],[1024,600],[1366,768],[1920,820]]){
    await p.setViewportSize({width,height});
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>{review.go('home');resolve()}))));
    const take=label=>p.screenshot({path:join(out,'shape-'+width+'-'+label+'.png')});
    await take('home');
    assert.ok(await p.locator('#pace').isHidden());
    await audit('#bottom button,#top button',width,height);
    await p.locator('#map').click();
    await audit('#map-panel button',width,height);
    await p.locator('#estates').click();
    await take('chart');
    await audit('#map-panel button',width,height);
    await p.locator('#nav-26').click();
    assert.equal(await p.locator('#place').innerText(),'延禧宫');
    await p.keyboard.press('Escape');
    await p.locator('#weather').click();
    await audit('#light-panel button',width,height);
    await p.keyboard.press('Escape');
    await p.evaluate(()=>{review.go('walk3')});
    await p.locator('#pace').waitFor();
    await take('walk');
    await audit('#bottom button,#top button',width,height);
    const rate=async value=>{
      assert.equal(await p.locator('#rate').textContent(),value+'×');
      assert.equal(await p.evaluate(()=>review.rig.walkRate),value)
    };
    await rate(1.5);
    for(const choice of [2,2.5,3,1,1.5]){
      await p.locator('#pace').tap();
      await rate(choice)
    }
    if(width===390){
      await p.keyboard.press('BracketRight');await rate(2);
      await p.keyboard.press('BracketRight');await rate(2.5);
      await p.keyboard.press('BracketRight');await rate(3);
      await p.keyboard.press('BracketRight');await rate(3);
      await p.reload();
      await p.waitForFunction(()=>window.review?.ready);
      await p.evaluate(()=>{review.go('walk3')});
      await rate(3);
      await p.keyboard.press('BracketLeft');await rate(2.5);
      await p.keyboard.press('BracketLeft');await rate(2);
      await p.keyboard.press('BracketLeft');await rate(1.5);
      await p.keyboard.press('BracketLeft');await rate(1);
      await p.keyboard.press('BracketLeft');await rate(1);
      await p.locator('#pace').tap();await rate(1.5)
    }
    await p.locator('#map').click();
    await audit('#map-panel button',width,height);
    await p.locator('#by-foot').click();
    await p.locator('#estates').click();
    await p.locator('#nav-23').click();
    assert.equal(await p.locator('#depart').isEnabled(),true);
    await take('trail');
    await audit('#map-panel button',width,height);
    await p.keyboard.press('Escape');
    await p.evaluate(()=>{const r=review.rig;r.follow(r.routeTo(4));r.hold()});
    await audit('#bottom button,#top button,#pause',width,height);
    await p.locator('#reset-view').tap();
    assert.ok(await p.evaluate(()=>review.rig.journey?.paused));
    await p.keyboard.press('Escape')
  }
  const compact=new Set(errors.map(s=>s.replace(/^\d+x\d+ /,'')));
  console.log('Issues',errors.length,[...compact].slice(0,12));
  if(errors.length){console.log(errors.slice(0,8));throw Error('Control overlap or inaccessible action')}
  console.log('Verified 13 sizes, speed control, reload, routes and light controls')
}finally{await browser.close()}
