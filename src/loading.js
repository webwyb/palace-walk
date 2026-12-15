// This small entry runs while the rest of the same HTML is still in flight.
const $=id=>document.getElementById(id);
const shell=$('arrival'),meter=$('arrival-meter'),label=$('arrival-stage'),number=$('arrival-percent');
const wait=$('arrival-wait'),notice=$('arrival-notice');
const total=Number(document.currentScript.dataset.size);
const images=new Map();
let arrived=0,percent=0,started=false,finished=false,lastPaint=0,timer;

function delayed(){
  if(finished)return;
  notice.textContent=started?'三维画面仍在准备':!navigator.onLine?'网络已断开':'网络较慢，仍在加载';
  wait.hidden=false;
}
function interrupted(){
  if(started||finished)return;
  clearTimeout(timer);
  notice.textContent='加载中断，请重试';
  wait.hidden=false;
}
function offline(){
  if(!started&&location.protocol!=='file:')delayed();
}
function update(value,text){
  if(finished)return;
  clearTimeout(timer);
  wait.hidden=true;
  timer=setTimeout(delayed,10000);
  if(text&&label.textContent!==text)label.textContent=text;
  const next=Math.floor(value);
  if(next<=percent)return;
  percent=next;
  shell.style.setProperty('--mist',Math.max(0,1-percent/80));
  meter.style.setProperty('--extent',percent+'%');
  meter.setAttribute('aria-valuenow',percent);
  number.textContent=percent;
}
$('arrival-retry').onclick=()=>location.reload();
window.addEventListener('offline',offline);
document.addEventListener('DOMContentLoaded',interrupted,{once:true});
update(0);

function take(name){
  const result=images.get(name).join('');
  images.delete(name);
  return result;
}
function receive(name,chunk,cover){
  if(!images.has(name))images.set(name,[]);
  images.get(name).push(chunk);
  if(cover){
    const key=name==='upright.webp'?'--portrait':'--landscape';
    $('cover').style.setProperty(key,'url("'+take(name)+'")');
  }
  arrived+=chunk.length;
  update(80*arrived/total);
  // The fragment is in our array now. Do not retain another DOM copy.
  document.currentScript.remove();
}

// Percentages weight real work, not time. Decoding and geometry report
// completed items. The last two percent are reserved for the first frame.
const stages={
  textures:[80,86,'铺开彩画'],
  buildings:[86,95,'营建殿宇'],
  light:[95,98,'调和光影'],
  frame:[98,100,'准备入宫']
};
function advance(stage,count=0,items=1){
  if(finished)return;
  const [from,to,text]=stages[stage];
  started=true;
  update(from+(to-from)*count/items,text);
  // Yield between large geometry batches so browsers can actually paint
  // the new stage. Fast batches run together, even on high-refresh screens.
  if(document.hidden||stage==='textures'||count>0&&performance.now()-lastPaint<28)return;
  return new Promise(resolve=>requestAnimationFrame(()=>setTimeout(()=>{
    lastPaint=performance.now();
    resolve();
  },0)));
}
function close(reveal){
  if(finished)return;
  if(reveal)update(100,'宫门已启');
  finished=true;
  clearTimeout(timer);
  images.clear();
  window.removeEventListener('offline',offline);
  document.removeEventListener('DOMContentLoaded',interrupted);
  $('viewer').removeAttribute('inert');
  if(reveal){
    document.body.classList.add('ready');
    shell.setAttribute('aria-hidden','true');
    setTimeout(()=>shell.remove(),600);
  }else shell.remove();
}
window.palaceLoad={receive,take,advance,close};
