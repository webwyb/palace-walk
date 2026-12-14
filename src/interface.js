import {length} from './trails.js';
import {solarHour} from './solar.js';
import {places,HOME,OVERVIEW,VISTA,routeOf,stops,WALK_RATES} from './navigation.js';
import {riverLine} from './waterways.js';
import {PI,TAU,sin,cos,abs,min,max,hypot,clamp,mix} from './masonry.js';
const $=q=>document.getElementById(q);
const listen=(id,event,call,options)=>$(id).addEventListener(event,call,options);
const icon=(id,key)=>$(id).querySelector('use')?.setAttribute('href','#'+key);
const pressed=(id,val)=>$(id).setAttribute('aria-pressed',String(val));
function label(id,text,tip=text){
  $(id).setAttribute('aria-label',text);$(id).dataset.tip=tip
}
function show(id,text,delay=2450){
  const node=$(id);
  node.textContent=text;node.classList.add('show');
  clearTimeout(node.timeout);
  node.timeout=setTimeout(()=>node.classList.remove('show'),delay)
}
function makeChart(data,travel){
  const xf=x=>174+x*.298,zf=z=>266.2+z*.347;
  let districts=['','',''];
  for(const plan of data.plan){
    const x=plan.x,z=plan.z,d=plan.type===2?2:plan.type===1?1:0;
    if(z>335||z< -630||Math.abs(x)>379)continue;
    const w=2*(Math.abs(plan.a*plan.w)+Math.abs(plan.b*plan.d))*.297;
    const h=2*(Math.abs(plan.b*plan.w)+Math.abs(plan.a*plan.d))*.345;
    districts[d]+='M'+(xf(x)-w/2).toFixed(1)+' '+(zf(z)-h/2).toFixed(1)+'h'+w.toFixed(1)+'v'+h.toFixed(1)+'h-'+w.toFixed(1)+'z';
  }
  const plan=$('plan');
  let chart='<rect x="54" y="40" width="240" height="349" fill="none" stroke="#88a8ae" stroke-width="9.5" opacity=".27"/><rect x="61.5" y="47.4" width="225" height="335" stroke="#e8b96c" opacity=".71" stroke-width="1.1"/>';
  chart+='<path d="'+districts[2]+'" fill="#e0b778" opacity=".39"/><path d="'+districts[0]+'" fill="#cda56c" opacity=".29"/><path d="'+districts[1]+'" fill="#eec584" opacity=".73"/>';
  chart+='<path d="M'+riverLine.map(([x,z])=>xf(x).toFixed(2)+' '+zf(z).toFixed(2)).join('L')+'" stroke="#a2c2bf" stroke-width="2" opacity=".66"/><path d="M174 50v332" stroke="#fbe4b7" stroke-width=".58" stroke-dasharray="2 2"/>';
  const labels=[
    [49,329],[299,360],[299,308],[52,174],[301,258],[174,241],
    [302,207],[169,151],[301,156],[300,104],[52,113],[53,57],[175,106],[49,226],[49,277],[174,196],[174,286]
  ];
  for(const p of stops){
    const [x,z]=p.point,X=xf(x),Y=zf(z);
    const side=p.id===12?1:p.id===11?-1:p.id%2===0?-1:1;
    let a=174+side*111;
    let y=[407,370,334,294,255,225,182,154,118,92,65,16,16][p.id];
    const end=side<0?a+40:a-40;
    const near=side<0?139:209;
    let line=p.id===12?'M'+X+' '+Y+'L'+(a+16)+' '+(y+13):'M'+X+' '+Y+'H'+(X+side*15)+'L'+near+' '+y+'H'+end;
    if(routeOf(p.id)){
      [a,y]=labels[p.id-OVERVIEW-1];
      const s=a>X?1:-1;
      const ex=a-s*39;
      const endX=s*(ex-X)<1?X:ex;
      line='M'+X+' '+Y+'L'+endX+' '+y
    }
    chart+='<g id="link-'+p.id+'"><path d="'+line+'" stroke="#fae6bd" stroke-width=".78" opacity=".63"/>';
    chart+='<g id="dot-'+p.id+'" transform="translate('+X+' '+Y+') rotate(45)"><rect x="-2.5" y="-2.5" width="5" height="5" fill="#e9c990" stroke="#7f5030"/></g></g>';
    const b=document.createElement('button');b.textContent=p.name;b.id='nav-'+p.id;
    b.style.left=(100*a/348)+'%';b.style.top=(100*y/455)+'%';b.onclick=()=>travel(p.id);
    $('map-names').append(b);
    const bead=document.createElement('button');bead.setAttribute('aria-label','去'+p.name);bead.title=p.name;
    bead.onclick=()=>travel(p.id);bead.id='bead-'+p.id;$('beads').append(bead)
  }
  // Same transform as the building plan. A small enamel compass marks
  // the actual walking position, including the two banks of the moat.
  chart+='<defs><linearGradient id="direction" x1="0%" y1="100%" x2="0%" y2="0%"><stop stop-color="#8de5d9" stop-opacity=".85"/><stop offset="1" stop-color="#8de5d9" stop-opacity="0"/></linearGradient></defs>';
  chart+='<g id="trail-drawing" pointer-events="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="#173d37" stroke-width="4"/><path stroke="#99f1d8" stroke-width="2"/><circle r="3" stroke="#c1ffea" stroke-width="1.6" fill="#1e3c36"/></g>';
  chart+='<g id="traveller" display="none" pointer-events="none"><path d="M0 0L-16 -23Q0 -32 16 -23Z" fill="url(#direction)"/><circle r="6.3" fill="#132f2b" stroke="#83ddcc" stroke-width=".66"/><circle r="3.24" fill="#aff7e9"/><path d="M0 -12L-3.1 -6.8L0 -7.7L3.1 -6.8Z" fill="#fff3cd"/></g>';
  plan.innerHTML=chart;
  let marks='';
  for(let i=2;i<=38;i++){
    const a=TAU*i/40,v=i%10===0?19:i%5===0?21:23;
    marks+='M'+(40+sin(a)*v).toFixed(1)+' '+(40-cos(a)*v).toFixed(1)+'L'+(40+sin(a)*25.55).toFixed(1)+' '+(40-cos(a)*25.55).toFixed(1);
  }
  $('marks').setAttribute('d',marks);
  const marker=$('traveller');
  return rig=>{
    const visible=rig.mode&&!rig.glide&&rig.index!==VISTA;
    marker.setAttribute('display',visible?'inline':'none');
    if(!visible)return;
    const x=xf(rig.pose.x),y=zf(rig.pose.z),yaw=-rig.heading*180/PI;
    marker.setAttribute('transform','translate('+x+' '+y+') rotate('+yaw+')');
  }
}
function timeOfDay(t){
  const m=Math.round(solarHour(t)*60);
  const title='子丑寅卯辰巳午未申酉戌亥'[Math.floor((m+60)/120)%12]+'时';
  const padded=k=>String(k).padStart(2,'0');
  return {title,minute:padded(Math.floor(m/60))+':'+padded(m%60)}
}
export function attachUI(rig,sound,photo){
  const viewer=$('viewer'),canvas=$('world');
  const paceButton=$('pace'),paceKey='palace-walk.rate';
  function refreshPace(){
    $('rate').textContent=rig.walkRate+'×';
    paceButton.setAttribute('aria-label','切换步速，当前 '+rig.walkRate+' 倍')
  }
  try{
    const saved=Number(localStorage.getItem(paceKey));
    if(WALK_RATES.includes(saved))rig.walkRate=saved
  }catch{ /* Storage may be disabled for local files. */ }
  refreshPace();
  function changePace(dir,cycle=false){
    const index=WALK_RATES.indexOf(rig.walkRate)+dir;
    rig.walkRate=WALK_RATES[cycle?index%WALK_RATES.length:clamp(index,0,WALK_RATES.length-1)];
    refreshPace();
    try{localStorage.setItem(paceKey,String(rig.walkRate))}catch{ /* Keep the choice for this visit. */ }
  }
  paceButton.onclick=e=>{
    changePace(1,true);
    if(e.detail)canvas.focus({preventScroll:true})
  };
  let mapRoute=0,onFoot=false,preview=null;
  function paintTrail(){
    const path=$('trail-drawing');
    const active=onFoot&&preview;
    path.setAttribute('display',active?'inline':'none');
    for(const node of document.querySelectorAll('#map-names button[data-target]'))delete node.dataset.target;
    $('hike').hidden=!onFoot;$('map-actions').hidden=onFoot;
    if(!onFoot)return;
    $('depart').disabled=!active;
    if(!active){
      $('itinerary').textContent='轻点地名，选择终点';
      $('depart').querySelector('span').textContent='出发';
      return
    }
    const route=preview.path;
    const points=route.map(p=>[(174+p.x*.298).toFixed(2),(266.2+p.z*.347).toFixed(2)]);
    const commands='M'+points.map(pair=>pair.join(' ')).join('L');
    for(const line of path.querySelectorAll('path'))line.setAttribute('d',commands);
    path.lastChild.setAttribute('cx',points.at(-1)[0]);path.lastChild.setAttribute('cy',points.at(-1)[1]);
    $('nav-'+preview.id).dataset.target='';
    const distance=Math.max(1,Math.round(preview.distance));
    $('itinerary').textContent=places[preview.id].name+' · 约 '+distance+' 米';
    $('depart').querySelector('span').textContent=preview.active?'继续':'出发'
  }
  function chooseMethod(walking){
    const j=rig.journey;
    const allowed=rig.mode&&rig.walk&&!rig.glide&&rig.index!==VISTA;
    $('map-title').hidden=!!allowed;$('method').hidden=!allowed;
    onFoot=!!(allowed&&walking);preview=null;
    pressed('direct',!onFoot);pressed('by-foot',onFoot);
    if(onFoot&&j){
      const path=[{x:rig.walk.x,z:rig.walk.z},...j.path.slice(j.next)];
      let distance=0;
      for(let i=1;i<path.length;i++)distance+=length(path[i-1],path[i]);
      preview={path,distance,id:j.id,active:true}
    }
    paintTrail()
  }
  function depart(){
    if(!preview)return;
    const route=preview;
    closePanel();canvas.focus({preventScroll:true});
    if(route.active){if(rig.journey?.paused)rig.hold()}
    else if(rig.follow(route))sound.strike(392,.012,1.3);
  }
  $('direct').onclick=()=>chooseMethod(false);
  $('by-foot').onclick=()=>chooseMethod(true);
  $('depart').onclick=depart;
  function showRoute(i){
    mapRoute=i;
    pressed('axis',i===0);pressed('estates',i===1);
    const current=i===routeOf(rig.index);
    $('guide').querySelector('span').textContent=rig.auto&&current?'暂停漫游':rig.paused&&current?'继续漫游':i?'宫苑漫游':'循轴漫游';
    icon('guide',rig.auto&&current?'stop':'play');
    for(const {id} of stops){
      const hide=routeOf(id)!==i;
      $('nav-'+id).hidden=hide;
      $('link-'+id).style.display=hide?'none':''
    }
  }
  $('axis').onclick=()=>showRoute(0);
  $('estates').onclick=()=>showRoute(1);
  let panel=null,waitForPanel=false,focusBack=null,last=-1,previousMode=false;
  let dragging=false,held=false,coords=new Map(),quietTimer,gesture,sceneIsClean=false,sequence=0;
  let liveUrl=null,clickTimer=null,holdTimer=null,lastTap=null,second=false;
  const coarse=matchMedia('(pointer:coarse)').matches;
  const cursor={x:0,y:0};
  const activity=()=>{
    viewer.classList.remove('idle');

    clearTimeout(quietTimer);
    if(!panel)quietTimer=setTimeout(()=>viewer.classList.add('idle'),8200)
  };
  function closePanel(focus=false){
    if(!panel)return;
    $(panel).hidden=true;$('veil').hidden=true;
    if(panel==='photo-panel'&&liveUrl){URL.revokeObjectURL(liveUrl);liveUrl=null;$('photo').removeAttribute('src')}
    for(const id of ['map','weather'])$(id).setAttribute('aria-expanded','false');
    document.querySelectorAll('.interface').forEach(el=>el.inert=false);
    panel=null;rig.readingMap=false;
    if(focus&&focusBack)(focusBack.getClientRects().length?focusBack:canvas).focus({preventScroll:true});
    activity()
  }
  function openPanel(id,owner,origin=$(owner)){
    const wasOpen=panel===id;closePanel();if(wasOpen)return;
    cancel();
    activity();clearTimeout(quietTimer);
    panel=id;focusBack=origin===document.body?canvas:origin;
    if(id!=='photo-panel')$('veil').hidden=false;
    else if(rig.auto||rig.paused)rig.stop();
    $(id).hidden=false;
    if(id!=='photo-panel')$(owner).setAttribute('aria-expanded','true');
    else document.querySelectorAll('.interface').forEach(el=>el.inert=true);
    if(id==='map-panel'){
      rig.readingMap=true;
      if(rig.mode&&rig.course)rig.stop();
      locate(rig);chooseMethod(!!rig.journey);
      showRoute(rig.journey?routeOf(rig.journey.id):mapRoute);
      $('map-panel').scrollTop=0
    }
    if(focusBack.matches(':focus-visible'))$(id).querySelector('button').focus({preventScroll:true})
  }
  function travel(i){
    if(panel==='map-panel'&&onFoot&&i!==OVERVIEW&&i!==VISTA){
      if(preview?.id===i){depart();return}
      preview=rig.routeTo(i);
      if(!preview||preview.distance<.36){
        const message=preview?'已在此处':'此处无法步行前往';
        preview=null;paintTrail();$('itinerary').textContent=message;
        return
      }
      paintTrail();return
    }
    closePanel();canvas.focus({preventScroll:true});
    rig.goto(i,i===OVERVIEW||i===VISTA?false:rig.mode);
    sound.strike(392,.012,1.32)
  }
  function update(){
    if(last!==rig.index){
      const current=places[rig.index];last=rig.index;
      $('place').textContent=current.name;
      $('place').setAttribute('aria-label',current.name+'，回到本景起点');
      if(!rig.quiet)$('place').animate([{opacity:.43,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,easing:'ease-out'});
      showRoute(routeOf(last));
      $('vista').setAttribute('aria-current',String(last===VISTA));
      $('overview').setAttribute('aria-current',String(last===OVERVIEW));
      for(const {id:i} of stops){
        $('bead-'+i).hidden=routeOf(i)!==routeOf(last);
        const s=i===last;
        $('nav-'+i).setAttribute('aria-current',String(s));
        $('bead-'+i).setAttribute('aria-current',String(s));
        const marker=$('dot-'+i).firstChild;
        marker.setAttribute('fill',s?'#e7583a':'#d6b780');marker.setAttribute('stroke',s?'#ffe9b2':'#685138');
        marker.setAttribute('transform',s?'scale(1.9)':'scale(1)')
      }
    }
    const walk=rig.mode;
    if(previousMode!==walk){
      previousMode=walk;viewer.classList.toggle('walking',walk);
      paceButton.hidden=!walk;
      $('walk').querySelector('span').textContent=walk?'腾空':'漫步';
      $('walk').setAttribute('aria-label',walk?'回到空中视角':'切换到步行视角');
      icon('walk',walk?'fly':'footprints');
      pressed('walk',walk);
      if(walk)show('walk-nudge',coarse?'轻点寻路，长按行走，拖动环顾':'点地面前行，拖动环顾，WASD 移动',3850);
      else $('walk-nudge').classList.remove('show')
    }
    const path=rig.activePath,held=rig.paused||path?.paused;
    $('pause').hidden=!(rig.auto||rig.paused||path);
    icon('pause',held?'play':'stop');
    $('pause').setAttribute('aria-label',path?(held?'继续步行':'暂停步行'):(held?'继续漫游':'暂停漫游'));
    if(panel==='map-panel'&&$('method').hidden&&rig.mode&&!rig.glide&&rig.walk&&rig.index!==VISTA)chooseMethod(false);
    const hour=rig.climate.hour,clock=timeOfDay(hour);
    $('hour-name').textContent=clock.title;$('clock').textContent=clock.minute;
    $('daylight').value=Math.round(hour*1000);
    $('daylight').setAttribute('aria-valuetext',clock.title+' '+clock.minute);
    icon('weather',rig.climate.snow?'flake':rig.climate.rain?'drizzle':hour>.887?'moon':'sun');
    pressed('flow',rig.timeLapse);icon('flow',rig.timeLapse?'stop':'play');
    pressed('snow',!!rig.climate.snow);pressed('rain',!!rig.climate.rain)
  }
  const locate=makeChart(rig.view.data,travel);
  rig.events.update=update;
  rig.events.cover=()=>canvas.animate([
    {opacity:1},{opacity:0,offset:.29},{opacity:0,offset:.58},{opacity:1}
  ],{duration:900,easing:'ease-in-out'});
  rig.events.arrive=()=>sound.strike(523.25,.011,1.121);
  rig.events.detour=()=>show('status','前方不通，请重新选点',2340);
  rig.events.door=open=>sound.door(open);
  rig.events.knock=(pan,meters,quiet)=>sound.knock(pan,meters,quiet);
  rig.events.water=()=>sound.splash();
  rig.events.tabby=(pan,meters)=>sound.tabby(pan,meters);
  update();
  function full(){
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    else if(viewer.requestFullscreen)viewer.requestFullscreen().catch(()=>clean());
    else clean()
  }
  function clean(){
    sceneIsClean=!sceneIsClean;viewer.classList.toggle('clean',sceneIsClean);
    rig.guidanceHidden=sceneIsClean;rig.changed=true;
    if(sceneIsClean)show('status',coarse?'轻触画面恢复界面':'按 H 或单击恢复界面',1800);
    else $('status').classList.remove('show');
  }
  async function capture(){
    if(waitForPanel)return;
    waitForPanel=true;closePanel();
    const filename='故宫·'+places[rig.index].name+'·'+timeOfDay(rig.sun).title+(rig.snow>.4?'初雪':rig.rain>.4?'微雨':'')+'.png';
    try{
      const data=await photo();
      if(!data)throw Error();
      const url=URL.createObjectURL(data);liveUrl=url;
      $('photo').src=url;$('save-photo').href=url;
      $('save-photo').download=filename;
      openPanel('photo-panel','capture');
      sound.strike(784,.012,.82)
    }catch{show('status','留影失败，请稍后重试')}
    finally{waitForPanel=false}
  }
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>closePanel(true));
  $('veil').onclick=()=>closePanel();
  $('photo-panel').onclick=e=>{if(e.target===$('photo-panel'))closePanel()};
  $('map').onclick=()=>openPanel('map-panel','map');
  $('weather').onclick=()=>openPanel('light-panel','weather');
  $('walk').onclick=()=>{rig.switchMode();sound.strike(329.63,.016,1.26)};
  $('title').onclick=()=>rig.goto(HOME,false);
  $('place').onclick=()=>rig.goto(rig.index,rig.mode);
  function resetView(){
    rig.resetView();
    canvas.focus({preventScroll:true})
  }
  $('reset-view').onclick=resetView;
  for(const [id,n] of [['next',1],['prev',-1]])$(id).onclick=()=>{rig.next(n);sound.strike(n>0?440:392,.018,1.64)};
  $('overview').onclick=()=>travel(OVERVIEW);
  $('vista').onclick=()=>travel(VISTA);
  $('compass').onclick=()=>rig.north();
  $('guide').onclick=()=>{closePanel();canvas.focus({preventScroll:true});rig.startAuto(mapRoute)};
  $('pause').onclick=()=>{canvas.focus({preventScroll:true});rig.hold()};
  $('fullscreen').onclick=full;
  $('capture').onclick=capture;
  $('audio').onclick=async()=>{
    try{
      const on=await sound.toggle();pressed('audio',on);
      label('audio',on?'关闭环境声':'开启环境声',on?'静音':'听宫声');
    }catch{show('status','当前浏览器无法播放声音')}
  };
  document.addEventListener('fullscreenchange',()=>{
    const active=!!document.fullscreenElement;
    icon('fullscreen',active?'restore':'full');
    label('fullscreen',active?'退出全屏':'全屏')
  });
  const hour=t=>{rig.timeLapse=false;rig.setWeather(t)};
  listen('daylight','input',e=>hour(+e.target.value/1000));
  document.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>hour(+b.dataset.time));
  $('flow').onclick=()=>{rig.timeLapse=!rig.timeLapse;rig.reverse=rig.sun>.945;update()};
  $('rain').onclick=()=>{rig.setWeather(rig.climate.hour,0,1-rig.climate.rain);sound.splash()};
  $('snow').onclick=()=>{rig.setWeather(rig.climate.hour,1-rig.climate.snow);sound.strike(587.33,.012,1.76)};
  function reflect(){
    if(canvas.dataset.hint&&(rig.glide||rig.course||rig.keys.size))clearHint();
    if(panel==='map-panel')locate(rig);
    $('dial').style.transform='rotate('+rig.heading+'rad)';
    if(sound.enabled&&!rig.quiet){
      let d='';
      for(let i=0;i<6;i++){
        const h=2.8+8.1*abs(sin(rig.lastTime*2.35+i*2.35)*cos(rig.lastTime*1.52+i*.43));
        d+='M'+(3+i*5.2)+' '+(16-h)+'v'+(h*2)
      }
      $('bars').firstChild.setAttribute('d',d)
    }
  }
  function mark(x,y){
    if(rig.quiet)return;
    const q=$('tap-mark');
    q.style.left=x-10+'px';q.style.top=y-10+'px';
    q.animate([{opacity:.83,transform:'scale(.42)'},{opacity:0,transform:'scale(1.63)'}],{duration:610,easing:'ease-out'})
  }
  const downAt=()=>{
    const a=Array.from(coords.values());
    const b=a[1]||a[0];
    return {x:(a[0].x+b.x)/2,y:(a[0].y+b.y)/2,d:hypot(a[0].x-b.x,a[0].y-b.y)}
  };
  function forgetTap(){
    sequence++;clearTimeout(clickTimer);clickTimer=lastTap=null
  }
  function dropHold(){
    clearTimeout(holdTimer);holdTimer=null;rig.walkAhead=false
  }
  let onPlate=false;
  function traceSun(x,y,loose=false){
    const t=rig.dialTime(x/canvas.clientWidth,y/canvas.clientHeight,loose);
    if(t==null)return;
    hour(t);
    const clock=timeOfDay(t);
    show('status',clock.title+'  ·  '+clock.minute,1290)
  }
  function release(){
    onPlate=false;
    dropHold();forgetTap();
    dragging=false;coords.clear();held=false;viewer.classList.remove('intent')
  }
  // Test at the last mouse position rather than ray casting once per
  // hardware event. Nothing is painted over the architecture.
  let hoverTimer=0,hx=0,hy=0;
  function clearHint(){
    clearTimeout(hoverTimer);hoverTimer=0;
    if(canvas.dataset.hint)delete canvas.dataset.hint
  }
  function hover(x,y){
    if(panel||sceneIsClean||coords.size)return;
    hx=x;hy=y;
    if(!hoverTimer)hoverTimer=setTimeout(()=>{
      hoverTimer=0;
      if(panel||sceneIsClean||coords.size)return;
      const hint=rig.hint(hx/canvas.clientWidth,hy/canvas.clientHeight);
      if(hint)canvas.dataset.hint=hint;
      else clearHint()
    },58)
  }
  function cancel(){
    clearHint();release();rig.keys.clear()
  }
  listen('world','pointerleave',clearHint);
  listen('world','pointerdown',e=>{
    clearHint();
    if(panel)return;
    e.preventDefault();
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(e.pointerId);
    coords.set(e.pointerId,{x:e.clientX,y:e.clientY});
    second=coords.size===1&&lastTap&&hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<31;
    forgetTap();dropHold();
    if(coords.size===1){
      cursor.x=e.clientX;cursor.y=e.clientY;
      dragging=false;held=e.button===1||e.button===2||e.shiftKey;
      if(e.pointerType==='touch'&&rig.mode&&!rig.glide&&!sceneIsClean){
        holdTimer=setTimeout(()=>{
          if(dragging||!rig.mode||panel||coords.size!==1)return;
          rig.stop();rig.walkAhead=true;dragging=true
        },396)
      }
    }else dragging=true;
    gesture=downAt();
    onPlate=!second&&!held&&!sceneIsClean&&coords.size===1&&rig.dialTime(e.clientX/canvas.clientWidth,e.clientY/canvas.clientHeight)!=null;
    if(rig.auto||rig.paused)rig.stop();
  });
  listen('world','pointermove',e=>{
    if(!coords.has(e.pointerId)){
      if(e.pointerType==='mouse')hover(e.clientX,e.clientY);
      return
    }
    if(!dragging&&hypot(e.clientX-cursor.x,e.clientY-cursor.y)<4)return;
    coords.set(e.pointerId,{x:e.clientX,y:e.clientY});
    dragging=true;
    viewer.classList.add('intent');
    const g=downAt();
    const h=canvas.clientHeight;
    const dx=(g.x-gesture.x)/h,dy=(g.y-gesture.y)/h;
    if(onPlate){
      traceSun(g.x,g.y,true)
    }else if(coords.size>1&&g.d>0&&gesture.d>0){
      rig.zoom(Math.log(gesture.d/g.d)*718);
      if(!rig.mode)rig.pan(dx,dy)
    }else if(held||e.shiftKey)rig.pan(dx,dy);
    else rig.orbit(dx,dy);
    gesture=g
  });
  listen('world','pointerup',e=>{
    if(!coords.has(e.pointerId))return;
    coords.delete(e.pointerId);
    if(coords.size){gesture=downAt();return}
    const tap=!dragging&&!held;
    if(onPlate){traceSun(e.clientX,e.clientY,true);release();return}
    release();
    if(!tap)return;
    if(sceneIsClean){clean();return}
    if(rig.glide){rig.stop();return}
    if(rig.journey){rig.stop();return}
    // A second ground click replaces the destination from the current
    // position. The pause control and Esc still stop the current walk.
    if(rig.course)rig.stop();
    const token=++sequence;
    const double=second;
    const x=e.clientX,y=e.clientY;
    const action=()=>{
      if(sequence!==token||dragging||panel)return;
      const hit=rig.pick(x/canvas.clientWidth,y/canvas.clientHeight,rig.lastTime,double);
      if(rig.activePath)$('walk-nudge').classList.remove('show');
      if(hit&&hit!=='water'&&hit!=='tabby'&&hit!=='knock'&&!rig.activePath)mark(x,y)
    };
    if(double||rig.mode)action();
    else{lastTap={x,y};clickTimer=setTimeout(()=>{clickTimer=lastTap=null;action()},215)}
  });
  listen('world','pointercancel',release);
  listen('world','lostpointercapture',e=>{if(coords.has(e.pointerId))release()});
  listen('world','contextmenu',e=>e.preventDefault());
  listen('world','wheel',e=>{
    if(panel)return;
    e.preventDefault();activity();forgetTap();clearHint();
    const delta=e.deltaY*(e.deltaMode===1?19:e.deltaMode===2?canvas.clientHeight:1);
    rig.zoom(delta*(e.ctrlKey?6.75:1))
  },{passive:false});
  window.addEventListener('blur',cancel);
  document.addEventListener('pointermove',activity,{passive:true});
  document.addEventListener('pointerdown',e=>{activity();if(e.target!==canvas)forgetTap()},{passive:true});
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const key=e.key.toLowerCase();
    if(key!=='shift'){forgetTap();clearHint()}
    if(panel){
      if(key==='escape'||(key==='m'&&panel==='map-panel')){e.preventDefault();closePanel(true)}
      if(key==='tab'){
        const focusable=[...$(panel).querySelectorAll('button,a,input')].filter(el=>el.getClientRects().length);
        if(!focusable.includes(document.activeElement)){focusable[0]?.focus();e.preventDefault()}
        else if(document.activeElement===focusable[0]&&e.shiftKey){focusable.at(-1)?.focus();e.preventDefault()}
        else if(document.activeElement===focusable.at(-1)&&!e.shiftKey){focusable[0]?.focus();e.preventDefault()}
      }
      return
    }
    if(key!=='h')activity();
    if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift'].includes(key)){
      if(key!=='shift'){e.preventDefault();if(!rig.keys.has(key))rig.stop()}
      rig.keys.add(key);return
    }
    if(['+','=','-','_'].includes(key)){e.preventDefault();rig.zoom(key==='-'||key==='_'?117:-117);return}
    if(e.repeat)return;
    if(rig.mode&&(key==='['||key===']'||e.code==='BracketLeft'||e.code==='BracketRight')){
      e.preventDefault();
      changePace(key==='['||e.code==='BracketLeft'?-1:1);
      return
    }
    if(key==='escape'){
      if(sceneIsClean)clean();else if(rig.auto||rig.paused||rig.glide||rig.course||rig.journey)rig.stop();else if(rig.mode)rig.switchMode();
    }else if(key==='m')openPanel('map-panel','map',document.activeElement);
    else if(key==='v')rig.switchMode();
    else if(key==='p')capture();
    else if(key==='f')full();
    else if(key==='h')clean();
    else if(key==='home'){e.preventDefault();rig.goto(HOME,false)}
    else if(key==='pageup'||key==='pagedown'){e.preventDefault();rig.next(key==='pageup'?-1:1)}
    else if(key==='r')resetView();
    else if(key==='0')rig.goto(rig.index);
    else if(key===' '&&document.activeElement?.tagName!=='BUTTON'){
      e.preventDefault();rig.hold()
    }
  });
  document.addEventListener('keyup',e=>rig.keys.delete(e.key.toLowerCase()));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();sound.fade()});
  activity();
  return {update,reflect,get active(){return !!panel||dragging},get panel(){return panel},closePanel}
}
