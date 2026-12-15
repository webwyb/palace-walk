import {chromium} from 'playwright';
import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const url=pathToFileURL(resolve('dist/index.html')).href;
const b=await chromium.launch({channel:'chromium',args:['--enable-gpu','--use-angle=metal']});
const ready=async p=>{await p.goto(url);await p.waitForFunction(()=>document.body.classList.contains('ready'),null,{timeout:60000});await p.waitForTimeout(2200);};
{
  const p=await b.newPage({viewport:{width:1440,height:810},deviceScaleFactor:4/3});
  await ready(p);
  await p.screenshot({path:'/tmp/rs-hero.png'});
  await p.locator('#map').click();await p.waitForTimeout(900);
  await p.screenshot({path:'/tmp/rs-map.png'});
  await p.keyboard.press('Escape');await p.waitForTimeout(400);
  await p.locator('#weather').click();await p.waitForTimeout(900);
  await p.screenshot({path:'/tmp/rs-weather.png'});
  await p.close();
}
{
  const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true});
  await ready(p);await p.screenshot({path:'/tmp/rs-phone.png'});
  await p.locator('#map').click();await p.waitForTimeout(900);await p.screenshot({path:'/tmp/rs-phone-map.png'});
  await p.close();
}
await b.close();
