import {photograph} from './photograph.js';
import {makeView} from './engine.js';
import {Rig, HOME, places} from './navigation.js';
import {attachUI} from './interface.js';
import {Soundwalk} from './sound.js';
import {shots} from '../tests/shots.js';

const canvas=document.getElementById('world');
const review=new URLSearchParams(location.search).has('review');
const arrival=window.palaceLoad;
delete window.palaceLoad;
arrival.advance('textures');
const reload=()=>location.reload();
for(const id of ['reload','restart'])document.getElementById(id).onclick=reload;
function fail(e){
  arrival.close(false);
  const message=document.getElementById('unsupported');
  if(e.message==='材质读取失败'){
    const [title,detail]=message.querySelectorAll('p');
    title.textContent='未能读取宫城画面';
    detail.textContent='请重新加载页面，或打开完整的离线文件。';
  }
  console.error(e);message.hidden=false
}
async function start(){
  const diagnostic=new URLSearchParams(location.search).get('review');
  const view=await makeView(canvas,{review:review&&diagnostic!=='live'&&diagnostic!=='lite',
    lite:diagnostic==='lite',progress:review?null:arrival.advance});
  const events={},rig=new Rig(view,events),sound=new Soundwalk();
  let elapsed=0,stamp=0,lastDraw=0,lastWorld=0,lastMove=0,recoverTimer=null;
  let motion=false,invalid=true,suspended=false,capturing=false,currentScale=1;
  const capture=async()=>{
    // Re-render cleanly before the browser discards the drawing buffer.
    if(suspended||capturing)return;
    const save=currentScale;
    const limit=(view.low?1.54:view.mobile?3.19:6.14)*1e6;
    const fullW=canvas.width/save,fullH=canvas.height/save;
    const desired=Math.max(1,Math.min((view.mobile?2556:3024)/Math.max(fullW,fullH),Math.sqrt(limit/(fullW*fullH))));
    capturing=true;
    try{
      view.resize(desired);
      return await photograph(canvas,view,{...rig.frame(),guide:null},rig.quiet?14:elapsed)
    }finally{
      capturing=false;
      view.resize(currentScale);invalid=true;
      if(!suspended)view.render(rig.frame(),rig.quiet?14:elapsed);
      loop()
    }
  };
  const ui=attachUI(rig,sound,capture);
  const resize=()=>{
    view.resize(currentScale);
    rig.resize(canvas.clientWidth/Math.max(1,canvas.clientHeight));
    invalid=true
  };
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{stamp=0;if(!document.hidden){invalid=true;loop()}});
  let pending=false;
  function loop(){if(pending||review||suspended||capturing)return;pending=true;requestAnimationFrame(step)}
  function step(now){
    pending=false;
    if(document.hidden||suspended||review||capturing)return;
    const dt=stamp===0?.016:Math.max(.0001,(now-stamp)*.001);
    if(dt<.006){loop();return}
    elapsed+=Math.min(.235,dt);stamp=now;
    const moved=rig.update(elapsed,Math.min(.12,dt));
    if(moved){lastMove=now;ui.reflect()}
    const quiet=rig.quiet;
    const inMotion=moved||now-lastMove<(view.low?533:165);
    if(motion!==inMotion){
      motion=inMotion;
      const scale=motion?(view.low?.475:view.mobile?.77:.84):1;
      if(currentScale!==scale){view.resize(scale);currentScale=scale;invalid=true}
    }
    const interval=view.low?(rig.snow||rig.rain?.104:.178):view.mobile?.042:.032;
    // Age snow traces even if the viewer stops walking.
    const tracks=!quiet&&rig.stamps&&(elapsed-lastWorld>.75);
    if(moved||invalid||tracks||view.rings.active.size||!quiet&&(!view.low||elapsed-lastWorld>.228)&&view.tabby.wantsFrame(elapsed)){
      view.render(rig.frame(),quiet?14:elapsed,motion,rig.lighting);invalid=false;
      lastWorld=lastDraw=elapsed;
    }else if(!quiet&&elapsed-lastDraw>=interval){
      view.idle(elapsed);lastDraw=elapsed
    }
    if(sound.enabled)sound.update(rig);
    loop()
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();suspended=true;rig.keys.clear();rig.walkAhead=false;
    document.body.classList.add('suspended');
    recoverTimer=setTimeout(()=>document.getElementById('recover').hidden=false,2200);
    sound.fade()
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    try{
      clearTimeout(recoverTimer);
      view.restore();view.resize(currentScale);view.render(rig.frame(),rig.quiet?14:elapsed);
      document.body.classList.remove('suspended');
      document.getElementById('recover').hidden=true;
      suspended=false;invalid=true;stamp=0;
      sound.fade();loop()
    }catch(error){fail(error)}
  });
  rig.update(0,.01);
  if(review){
    function go(desc,moving=false){
      const [tag,h,snow,rain]=desc.split('_');
      const visit=tag.match(/^visit(\d+)([abcd]?)$/);
      const walking=tag.startsWith('walk'),idx=Number(visit?visit[1]:tag.replace(/^(stop|walk)/,''));
      const id=Number.isSafeInteger(idx)&&places[idx]?idx:HOME;
      let p;
      rig.goto(id,walking,true);
      rig.update(0,.016);
      if(visit){
        const quiet=rig.quiet;
        rig.quiet=true;
        rig.setWeather(h==null?rig.sun:+h,+snow||0,+rain||0);
        rig.phase=visit[2]==='d'?3:visit[2]==='c'?2:visit[2]==='b'?1:0;
        if(!rig.closerLook())throw new Error('Unknown visit: '+tag);
        rig.update(0,.01);rig.quiet=quiet;
      }
      if(!visit&&!shots[tag]&&!/^(stop|walk)\d+$/.test(tag))throw new Error('Unknown view: '+tag);
      if(shots[tag]&&tag!=='home'){
        const [x,y,z,tx,ty,tz,fov,hour]=shots[tag];
        p={x,y,z,tx,ty,tz,fov,hour}
      }else p=rig.frame();
      p.hour=h==null?p.hour:+h;p.snow=+snow||0;p.rain=+rain||0;
      if(['gardenArch','openGate','ancient','heroGate','heroGateB','heroGateC'].includes(tag))p.gate=1;
      rig.setWeather(p.hour,p.snow,p.rain);
      ui.reflect();
      document.body.classList.add('ready','review');
      const start=performance.now();
      window.review.lastPose=p;
      const f=view.render(p,13.4,moving);
      return {...f,ms:Math.round(performance.now()-start)}
    }
    arrival.close(false);
    window.review={ready:true,go,rig,view,ui};return
  }
  resize();ui.reflect();
  await arrival.advance('frame');
  view.render(rig.frame(),0);
  invalid=false;
  requestAnimationFrame(()=>{
    arrival.close(true);
    loop()
  })
}
// Give the offline loading cover a chance to paint before geometry generation.
if(review)start().catch(fail);
else requestAnimationFrame(()=>start().catch(fail))
