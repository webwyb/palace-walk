import {record} from './screencast.mjs';
const opts={width:1440,height:810,dsf:4/3,outDir:'promo/footage'};
const only=process.argv.slice(2);
const want=n=>!only.length||only.includes(n);
const ready=async(p,url)=>{await p.goto(url);await p.waitForFunction(()=>document.body.classList.contains('ready'),null,{timeout:60000});await p.waitForTimeout(1800);};
const slide=async(p,from,to,ms)=>{const steps=Math.round(ms/33);for(let i=0;i<=steps;i++){const t=i/steps,e=t*t*(3-2*t);await p.evaluate(v=>{const s=document.getElementById('daylight');s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}))},Math.round(from+(to-from)*e));await p.waitForTimeout(33);}};
if(want('ui-route'))await record('ui-route',async({p,start,stop,url})=>{
  await ready(p,url);
  await p.locator('#walk').click();await p.waitForTimeout(3200);
  await p.keyboard.press(']');await p.keyboard.press(']');await p.waitForTimeout(1500);
  await start();await p.waitForTimeout(700);
  await p.locator('#map').click();await p.waitForTimeout(1100);
  await p.locator('#by-foot').click();await p.waitForTimeout(500);
  await p.locator('#estates').click();await p.waitForTimeout(900);
  await p.locator('#nav-18').click();await p.waitForTimeout(1900);
  await p.locator('#depart').click();await p.waitForTimeout(7500);
  await stop();
},opts);
if(want('ui-weather'))await record('ui-weather',async({p,start,stop,url})=>{
  await ready(p,url);
  await start();await p.waitForTimeout(600);
  await p.locator('#weather').click();await p.waitForTimeout(900);
  const v=+(await p.locator('#daylight').inputValue());
  await slide(p,v,930,2600);await p.waitForTimeout(700);
  await p.locator('#rain').click();await p.waitForTimeout(3200);
  await stop();
},opts);
if(want('ui-photo'))await record('ui-photo',async({p,start,stop,url})=>{
  await ready(p,url);
  await p.locator('#map').click();await p.locator('#estates').click();await p.locator('#nav-25').click();await p.waitForTimeout(6000);
  await start();await p.waitForTimeout(900);
  await p.locator('#capture').click();await p.waitForSelector('#photo',{state:'visible'});
  await p.waitForFunction(()=>document.querySelector('#photo').naturalWidth>0);
  await p.waitForTimeout(3000);
  await stop();
},opts);
