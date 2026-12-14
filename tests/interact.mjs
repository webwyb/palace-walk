// Exercise the same ray picking, movement integrator and WebGL shaders used
// in the page, with a controllable clock for reproducible browser tests.
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const gpu=process.argv.includes('metal');
const out=process.env.SHOTS||join(tmpdir(),'palace-walk');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:gpu?'chromium':undefined,args:gpu?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const errors=[];
try{
  const page=await browser.newPage({viewport:{width:1376,height:860},hasTouch:true});
  page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|CONTEXT_LOST_WEBGL/.test(m.text()))errors.push(m.text().slice(0,800))});
  page.on('pageerror',m=>errors.push(m.message));
  page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('Unexpected request '+req.url())});
  await page.goto(pathToFileURL(resolve('dist/index.html')).href+'?review');
  await page.waitForFunction(()=>window.review?.ready);
  await page.evaluate(()=>{
    const {view,rig}=window.review;
    window.time=1;
    window.step=n=>{for(let i=0;i<n;i++)rig.update(window.time+=1/60,1/60)};
    window.pickAt=(x,y,z)=>{
      const p=view.camera.position.clone().set(x,y,z).project(view.camera);
      if(Math.abs(p.x)>1||Math.abs(p.y)>1)throw new Error('point outside camera '+[x,y,z]);
      return rig.pick(.5+p.x*.5,.5-p.y*.5,time)
    };
    window.draw=()=>view.render(rig.frame(),time)
  });
  const save=async(name)=>{await page.screenshot({path:join(out,name+'.png')})};
  const go=async(name)=>page.evaluate(name=>review.go(name),name);
  const hover=async(point,wanted)=>{
    const {x,y,state}=await page.evaluate(vec=>{
      const {view,rig}=review;
      const q=view.camera.position.clone().set(...vec).project(view.camera);
      window.liveState=()=>JSON.stringify([rig.index,rig.pose,rig.gateHeld,rig.gate,rig.dest,!!rig.glide,rig.climate,rig.course]);
      return {x:(1+q.x)*innerWidth/2,y:(1-q.y)*innerHeight/2,state:liveState()}
    },point);
    await page.mouse.move(x,y);
    await page.waitForTimeout(140);
    assert.equal(await page.locator('#world').evaluate(el=>getComputedStyle(el).cursor),wanted,'pointer at '+point);
    assert.equal(await page.evaluate(()=>liveState()),state,'hover changed the scene at '+point)
  };
  // Point at a real ring on the west gate, leaving the rig at rest.
  await go('ringXi');
  const hinge=await page.evaluate(()=>{
    const b=review.view.data.knockers.find(v=>Math.abs(v.pivot.x-246.47)<.08&&Math.abs(v.pivot.z+96.23)<.12);
    if(!b)throw Error('Missing Xiqing ring');
    window.knocker=b;
    return b.pivot.toArray()
  });
  await hover(hinge,'pointer');
  const coords=await page.evaluate(()=>{
    const p=knocker.pivot.clone().project(review.view.camera);
    return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]
  });
  const lift=async(t)=>page.evaluate(t=>{
    const {view,lastPose}=review,q=knocker;
    view.render(lastPose,q.since+t);
    const m=q.rest.clone();q.mesh.getMatrixAt(q.index,m);
    const diff=Math.max(...m.elements.map((n,i)=>Math.abs(n-q.rest.elements[i])));
    return [view.rings.active.size,q.angle,diff];
  },t);
  await save('ring-closed');
  await page.mouse.click(...coords);
  await page.waitForFunction(()=>review.view.rings.active.size===1);
  const a=await lift(.184);
  assert.ok(a[1]>1&&a[2]>.084);
  await save('ring-raised');
  const b=await lift(.454);
  assert.ok(b[1]>.19&&b[1]<.22&&b[2]<a[2]);
  const c=await lift(.653);
  assert.ok(!c[0]&&c[1]===0&&c[2]<.00003);
  await save('ring-return');
  console.log('Ring',a,b,c);
  // The roof silhouettes are instanced. Acquire the whole row from the
  // opening view, then the rider, then the whole row again.
  await go('home');
  await hover(await page.evaluate(()=>review.view.data.procession.find(({id,p})=>id===0&&p[0]>0&&p[2]>0&&p[1]>22).p),'zoom-in');
  const focus=await page.evaluate(()=>{
    const {rig,view}=review;
    const figure=view.data.procession.find(({id,p})=>id===0&&p[0]>0&&p[2]>0&&p[1]>22);
    const values=[];
    for(let i=0;i<2;i++){
      const type=pickAt(...figure.p);
      step(395);draw();values.push([type,rig.ridgeView?.close,rig.pose.fov])
    }
    return values
  });
  assert.equal(focus[0][0],'ridge');assert.equal(focus[0][1],false);
  assert.equal(focus[1][0],'ridge');assert.equal(focus[1][1],true);assert.ok(focus[1][2]<5);
  await save('inspect-rider');
  console.log('Hip ridge',focus);
  const xingshi=await page.evaluate(()=>{
    const {rig,view}=review;
    const figure=id=>view.data.procession.find(m=>m.id===id&&m.p[0]>0&&m.p[2]>0&&m.p[1]>22);
    const first=pickAt(...figure(0).p);
    step(339);draw();
    const next=pickAt(...figure(10).p);
    step(390);draw();
    return [first,next,rig.ridgeView?.marker.id,rig.pose.fov]
  });
  assert.equal(xingshi[0],'ridge');assert.equal(xingshi[1],'ridge');assert.equal(xingshi[2],10);
  assert.ok(xingshi[3]<5);
  await save('inspect-xingshi');
  const rebound=await page.evaluate(()=>{
    const r=review.rig;
    for(let i=0;i<36;i++){r.zoom(-160);step(31)}
    step(90);const near=r.pose.fov;
    r.zoom(48);step(47);
    return [near,r.pose.fov]
  });
  assert.ok(rebound[1]>rebound[0]+.04,'invisible wheel travel after roof zoom');
  await go('visit3d_1');
  const moon=await page.evaluate(()=>{
    const {view,rig}=review;
    const point=view.camera.position.clone().addScaledVector(view.u.sun.value,500);
    const tap=pickAt(...point.toArray());
    step(420);draw();
    return [tap,rig.index,rig.pose.fov]
  });
  assert.deepEqual(moon,['moon',3,15.28]);
  await save('moon-tap');
  // Click on the south face, then drag from 09:00 to 15:00 on the real
  // model. Use projected world coordinates instead of a fixed screen point.
  const testDial=async touch=>{
    await go('visit21');
    await hover([313.33,4.944,-212.71],'zoom-in');
    const dial=await page.evaluate(()=>{
      const k=pickAt(313.33,4.944,-212.71);
      step(370);draw();
      const c=review.view.camera;
      return [k,...[9,15].map(t=>{
        const a=(t-12)*Math.PI/12,l=39.92*Math.PI/180;
        const x=313.33+.292*Math.sin(a),w=-.292*Math.cos(a);
        const point=c.position.clone().set(x,4.944+Math.cos(l)*w-.0425*Math.sin(l),-212.71+Math.sin(l)*w+.0425*Math.cos(l)).project(c);
        return [(1+point.x)*innerWidth/2,(1-point.y)*innerHeight/2]
      })]
    });
    const [hit,from,to]=dial;
    assert.equal(hit,'dial');
    if(touch){
      await page.touchscreen.tap(...from)
    }else{
      await page.mouse.move(...from);await page.mouse.down();await page.mouse.move(from[0]+5,from[1],{steps:2})
    }
    const display=()=>page.locator('#clock').innerText();
    const morn=await display();assert.ok(/^0(8:5|9:0)/.test(morn),morn);
    if(touch)await page.touchscreen.tap(...to);
    else{await page.mouse.move(...to,{steps:10});await page.mouse.up()}
    const afternoon=await display();assert.ok(/^1(4:5|5:0)/.test(afternoon),afternoon);
    await page.evaluate(()=>{step(142);draw()});
    await save(touch?'mobile-sundial':'drag-sundial');
    console.log(touch?'Touch dial':'Drag dial',morn,afternoon);
  };
  await testDial(false);
  await go('home');
  await hover([0,12.741,13.336],'zoom-in');
  assert.equal(await page.evaluate(()=>pickAt(0,12.741,13.336)),'enter');
  const inside=await page.evaluate(()=>{
    step(560);draw();
    const {mode,pose}=review.rig;
    return [mode,pose.y,pose.z]
  });
  console.log('Taihe',inside);
  assert.ok(inside[0]&&Math.abs(inside[2]-14.42)<.06);
  await save('insideqa');
  await hover([0,11.967,-.376],'zoom-in');
  assert.equal(await page.evaluate(()=>pickAt(0,11.967,-.376)),'seat');
  await page.evaluate(()=>{step(149);draw()});
  await save('seat-door');
  await hover([0,11.967,-.376],'zoom-out');
  const fixed=await page.evaluate(()=>{
    const r=review.rig,p=r.pose;
    r.zoom(-409);step(111);draw();
    const q=r.pose;
    return [q.fov,Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z),Math.hypot(q.tx-q.x,q.ty-q.y,q.tz-q.z)];
  });
  assert.ok(fixed[0]<6.3&&fixed[1]<.002&&fixed[2]<16);
  await save('seat-carving');
  assert.equal(await page.evaluate(()=>pickAt(0,11.967,-.376)),'seat');
  const back=await page.evaluate(()=>{step(161);draw();return review.rig.pose.fov});
  assert.equal(back,45.23);
  console.log('Seat',fixed);

  await go('stop28');
  await hover([-292.4,4.76,-46.01],'pointer');
  assert.equal(await page.evaluate(()=>pickAt(-292.4,4.76,-46.01)),'pavilion');
  for(const [name,n] of [['pond-steps',121],['pond-entrance',71],['pond-seat',87],['pond-up',131]]){
    const safe=await page.evaluate(n=>{
      const r=review.rig;
      for(let j=0;j<n;j++){
        step(1);
        const {x,z,y}=r.pose;
        if(r.glide?.stream&&(r.land.access(x,z)==null||Math.abs(r.land.height(x,z)+1.68-y)>.025))return false;
      }
      draw();return true
    },n);
    assert.ok(safe,'blocked on the bridge');
    await save(name)
  }
  const ceiling=await page.evaluate(()=>{
    step(115);draw();const r=review.rig;
    return [r.mode,Math.round(r.pose.y*1000),Math.round(r.current.pitch*100),r.pick(.5,.5,time)]
  });
  assert.deepEqual(ceiling,[true,2442,-146,'pavilion']);
  await page.evaluate(()=>{step(220);draw()});
  await save('pond-window');
  console.log('Linxi',ceiling);
  await go('walk28');
  const stopInside=await page.evaluate(()=>{
    const r=review.rig;r.pavilion();step(238);const p=r.pose;
    r.orbit(.11,.04);step(1);
    return r.mode&&!r.glide&&Math.hypot(p.x-r.pose.x,p.y-r.pose.y,p.z-r.pose.z)<.06;
  });
  assert.ok(stopInside,'interrupted walk moved the eye');

  await go('stop10');
  await hover([.12,2.1,-511.25],'pointer');
  await hover(await page.evaluate(()=>review.view.tabby.focus.toArray()),'pointer');
  assert.equal(await page.evaluate(()=>pickAt(.12,2.1,-511.25)),'gate');
  const swung=await page.evaluate(()=>{step(40);draw();return review.rig.frame().gate});
  assert.ok(swung>.4&&swung<.99);
  await save('opening');
  assert.equal(await page.evaluate(()=>{step(60);draw();return review.rig.frame().gate}),1);
  await save('opened');
  await go('walk10');
  const passed=await page.evaluate(()=>{
    const r=review.rig;
    r.keys.add('w');
    // Keep walking until the far side of the door. Stair pitch and the
    // length of the lead-in affect the pace before reaching this point.
    for(let i=0;i<615&&r.pose.z> -513.1;i++){
      if(r.pose.z< -509.6&&r.gate<.995)throw Error('gate opened too late');
      step(1)
    }
    r.keys.clear();draw();
    return [r.pose.x,r.pose.z,r.gate]
  });
  console.log('Tianyi',passed);
  assert.ok(passed[1]<-512&&passed[2]>.99);
  await save('insideGate');
  await go('walk3');
  const tracks=await page.evaluate(()=>{
    const r=review.rig;r.setWeather(.58,1);step(180);
    r.keys.add('w');step(305);r.keys.clear();step(24);
    r.orbit(Math.PI/1.51,-.622);step(160);
    draw();return r.stamps
  });
  assert.ok(tracks>=11);
  console.log('On snow',tracks);
  await save('prints');
  const aged=await page.evaluate(()=>{step(60*48);draw();return review.rig.stamps});
  assert.equal(aged,0);
  await page.keyboard.press('m');
  await page.waitForSelector('#traveller[display="inline"]');
  const xy=await page.evaluate(()=>{
    const p=review.rig.pose;
    const m=document.getElementById('traveller').transform.baseVal.consolidate().matrix;
    return [Math.abs(m.e-174-p.x*.298),Math.abs(m.f-266.2-p.z*.347)]
  });
  assert.ok(xy[0]+xy[1]<.002);
  await page.waitForTimeout(380);await save('map-walk');
  await page.keyboard.press('Escape');
  await go('stoneHero');
  await hover([0,1.52,-158.3],'zoom-in');
  assert.equal(await page.evaluate(()=>pickAt(0,1.52,-158.3)),'relief');
  const focused=await page.evaluate(()=>{step(400);draw();return review.rig.current.distance});
  assert.ok(focused<5.7&&focused>5);
  await save('focus-slab');
  await go('fubiPool');
  await hover([47,-.79,-545.32],'pointer');
  const water=await page.evaluate(()=>pickAt(47,-.79,-545.32));
  console.log('Water',water);assert.equal(water,'water');
  await go('visit25b');
  const reacted=await page.evaluate(()=>{
    const {view}=window.review;
    const glow=view.water.mesh.material.uniforms;
    const response=pickAt(44.39,-.79,-545.27);
    for(let i=1;i<=21;i++)view.idle(13.4+i/30);
    return [response,glow.carpOn.value]
  });
  assert.deepEqual(reacted,['water',1]);
  await save('pool-life');
  await page.keyboard.press('m');
  await page.locator('#vista').click();
  assert.equal(await page.locator('#place').innerText(),'景山南望');
  const lens=await page.evaluate(()=>{
    const {rig:r}=review;
    step(400);const eye=r.pose;
    r.zoom(-321);step(84);draw();
    return [eye.fov,r.pose.fov,Math.hypot(eye.x-r.pose.x,eye.y-r.pose.y,eye.z-r.pose.z)]
  });
  assert.ok(lens[1]<.71*lens[0]&&lens[2]<.0001);
  await save('vista-zoom');
  await page.keyboard.press('v');
  const summit=await page.evaluate(()=>{
    const {rig:r}=review;
    step(320);r.keys.add('w');step(210);r.keys.clear();step(60);draw();
    return [r.pose.y,r.pose.z,r.mode]
  });
  assert.ok(summit[0]>47.3&&summit[1]<-896.57&&summit[2]);
  await page.keyboard.press('v');
  await page.evaluate(()=>step(341));
  await go('stop3');
  const track=await page.evaluate(()=>{
    const r=review.rig;const x=r.pose.x,z=r.pose.z;
    r.orbit(-.195,.12);step(88);
    const drift=Math.hypot(x-r.pose.x,z-r.pose.z),before=r.current.distance;
    r.zoom(-180);step(80);
    const d=r.current.distance,fx=r.dest.tx;
    r.pan(.15,0);step(84);draw();return [drift,d/before,fx-r.dest.tx]
  });
  assert.ok(track[0]>35&&track[1]<.9&&track[2]>1);
  await save('orbit');
  await page.keyboard.press('h');
  assert.ok(await page.locator('#viewer').evaluate(e=>e.classList.contains('clean')));
  await page.keyboard.press('h');
  await page.keyboard.press('m');
  await page.waitForSelector('#map-panel',{state:'visible'});
  assert.equal(await page.locator('#traveller').getAttribute('display'),'none');
  assert.equal(await page.locator('#map-names button:visible').count(),13);
  await page.waitForTimeout(380);await save('map-main');
  await page.locator('#estates').click();
  assert.equal(await page.locator('#map-names button:visible').count(),17);
  await page.waitForTimeout(380);await save('map-side');
  await page.locator('#nav-18').click();
  assert.equal(await page.locator('#place').innerText(),'九龙壁');
  assert.equal(await page.locator('#beads button:visible').count(),17);
  await page.evaluate(()=>{step(400);draw()});
  await save('side-wall');
  await page.keyboard.press('PageDown');
  assert.equal(await page.locator('#place').innerText(),'皇极门');
  await page.evaluate(()=>{step(400);draw()});
  await page.keyboard.press('m');
  await page.locator('#guide').click();
  assert.equal(await page.locator('#place').innerText(),'武英殿');
  const end=await page.evaluate(()=>{
    let r=review.rig,visited=[r.index];
    for(let i=0;i<440&&r.auto;i++){step(60);if(r.index!==visited.at(-1))visited.push(r.index)}
    return visited
  });
  assert.deepEqual(end,[14,15,16,28,27,17,26,29,30,18,19,20,21,22,23,24,25,13]);
  await page.evaluate(()=>{step(400);draw()});
  await page.keyboard.press('m');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Space');
  assert.ok(await page.evaluate(()=>review.rig.auto));
  await page.evaluate(()=>{step(82);draw()});
  await page.locator('#pause').click();
  const hold=await page.evaluate(()=>{
    let r=review.rig,p=r.pose;
    step(143);return r.paused&&r.pose.x===p.x&&r.pose.y===p.y&&r.pose.z===p.z
  });
  assert.ok(hold);
  await page.keyboard.press('Space');
  assert.ok(await page.evaluate(()=>review.rig.auto&&!review.rig.paused));
  const stop=await page.evaluate(()=>{
    let r=review.rig;
    for(let i=0;i<36&&r.index===0;i++)step(30);
    return r.index
  });
  assert.equal(stop,1);
  await page.keyboard.press('Escape');
  assert.ok(!await page.evaluate(()=>review.rig.auto));

  // Holding a movement key while looking around must keep the key active.
  await go('walk3');
  await page.keyboard.down('w');
  await page.mouse.move(411,355);await page.mouse.down();
  await page.mouse.move(525,359,{steps:5});await page.mouse.up();
  assert.ok(await page.evaluate(()=>review.rig.keys.has('w')));
  await page.keyboard.up('w');
  await page.setViewportSize({width:390,height:844});
  await page.waitForTimeout(100);
  await testDial(true);
  await go('home');
  const cdp=await page.context().newCDPSession(page);
  const event=(type,...ps)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:ps.map(([x,y],id)=>({x,y,id:id+1}))});
  const pose=()=>page.evaluate(()=>{step(80);draw();const r=review.rig;return {...r.current,eye:r.pose.z,walk:r.walkAhead}});
  const size=await pose();
  await event('touchStart',[115,400],[265,400]);
  await event('touchMove',[80,400],[300,400]);
  await event('touchMove',[50,400],[330,400]);
  await event('touchEnd');
  const zoom=await pose();
  assert.ok(zoom.distance<size.distance*.77);
  await event('touchStart',[80,350],[220,350]);
  await event('touchMove',[130,345],[270,345]);
  await event('touchEnd');
  const pan=await pose();
  assert.ok(Math.abs(zoom.tx-pan.tx)>1);
  await event('touchStart',[80,350]);
  await event('touchMove',[260,350]);await event('touchEnd');
  const rotated=await pose();
  assert.ok(Math.abs(rotated.yaw-pan.yaw)>.2);
  await save('touch-orbit');
  await page.locator('#map').tap();
  await page.locator('#axis').tap();
  await page.locator('#nav-10').tap();
  await page.evaluate(()=>{step(405);draw()});
  assert.equal(await page.locator('#place').innerText(),'御花园');
  const [x,y]=await page.evaluate(()=>{
    let c=review.view.camera,p=c.position.clone().set(.2,2.4,-511.25).project(c);
    return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]
  });
  await page.touchscreen.tap(x,y);
  await page.waitForTimeout(290);
  assert.ok(await page.evaluate(()=>{step(135);draw();return review.rig.gate===1}));
  await go('walk10');
  const p0=await pose();
  await event('touchStart',[175,521]);
  await page.waitForTimeout(445);
  const p1=await pose();
  // 80 simulation ticks including initial acceleration at the new 1.5× default.
  const forward=p0.eye-p1.eye;
  console.log('Touch advance',forward.toFixed(3),'m');
  assert.ok(p1.walk&&forward>3.18&&forward<3.46,'unexpected touch advance '+forward);
  await event('touchMove',[229,530]);
  const p2=await pose();
  assert.ok(p2.walk&&p2.eye<p1.eye-2.06&&Math.abs(p2.yaw-p1.yaw)>.05);
  await event('touchEnd');
  const p3=await pose();
  assert.ok(!p3.walk&&Math.abs(p2.eye-p3.eye)<.01);
  console.log('Touch: drag, pinch, pan, long press & steer, map, door');
  assert.deepEqual(errors,[]);console.log('Passed input, tour, camera, shaders, access and offline loading');
}finally{
  if(errors.length)console.error(errors.slice(0,3));
  await browser.close()
}
