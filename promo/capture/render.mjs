// Deterministic frame-by-frame renderer for palace-walk using the ?review API.
// usage: node promo/capture/render.mjs <shots.json> [name ...] [--still] [--out dir]
import {chromium} from 'playwright';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const argv=process.argv.slice(2);
const still=argv.includes('--still');
const oi=argv.indexOf('--out');const outDir=oi>=0?argv[oi+1]:'promo/footage';
const W=+(process.env.W||1920),H=+(process.env.H||1080),DSF=+(process.env.DSF||1);
const [specFile,...names]=argv.filter((a,i)=>!a.startsWith('--')&&argv[i-1]!=='--out');
const spec=JSON.parse(await fs.readFile(specFile,'utf8'));
const shots=Object.entries(spec).filter(([k])=>!names.length||names.includes(k));
await fs.mkdir(outDir,{recursive:true});
const b=await chromium.launch({channel:'chromium',args:['--enable-gpu','--use-angle=metal']});
const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:DSF});
p.on('pageerror',e=>console.log('pageerror',e.message));
await p.goto(pathToFileURL(resolve('dist/index.html')).href+'?review');
await p.waitForFunction(()=>window.review?.ready,null,{timeout:120000});
await p.evaluate(()=>{window.review.go('home');document.getElementById('viewer').classList.add('clean');});
await p.evaluate(()=>{
  const sm=t=>t*t*(3-2*t), sm5=t=>t*t*t*(t*(t*6-15)+10);
  const eases={linear:t=>t,smooth:sm,smoother:sm5,out:t=>1-Math.pow(1-t,3),in:t=>t*t*t,
    inout:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,outq:t=>1-Math.pow(1-t,2)};
  const cr=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
  // keys: [{f, pose:[x,y,z,tx,ty,tz,fov,hour], snow, rain, gate}]
  window.poseAt=(shot,f)=>{
    const ks=shot.keys,n=ks.length;
    if(n===1||f<=ks[0].f)return {...ks[0],t:0,i:0};
    if(f>=ks[n-1].f)return {...ks[n-1],i:n-2,t:1};
    const total=ks[n-1].f-ks[0].f;
    const g=(eases[shot.ease||'smoother'])((f-ks[0].f)/total)*total+ks[0].f; // global easing over whole path
    let i=0;while(i<n-2&&g>ks[i+1].f)i++;
    const t=(g-ks[i].f)/(ks[i+1].f-ks[i].f);
    return {i,t};
  };
  window.renderShot=(shot,f)=>{
    const {view,rig}=window.review;
    const ks=shot.keys,n=ks.length;
    let pose,snow,rain,gate;
    const r=window.poseAt(shot,f);
    if(n===1){pose=ks[0].pose;snow=ks[0].snow||0;rain=ks[0].rain||0;gate=ks[0].gate||0}
    else{
      const {i,t}=r;
      const A=ks[Math.max(0,i-1)],B=ks[i],C=ks[i+1],D=ks[Math.min(n-1,i+2)];
      pose=B.pose.map((_,j)=>j<6&&shot.spline!==false?cr(A.pose[j],B.pose[j],C.pose[j],D.pose[j],t):B.pose[j]+(C.pose[j]-B.pose[j])*t);
      const lerp=(k)=>(B[k]||0)+((C[k]||0)-(B[k]||0))*t;
      snow=lerp('snow');rain=lerp('rain');gate=lerp('gate');
    }
    // independent channel curves e.g. hour over time, weather over time
    const ch=(name,base)=>{const c=shot[name];if(!c)return base;const e=eases[c.ease||'smoother'];const u=Math.min(1,Math.max(0,(f-c.from)/(c.to-c.from)));return c.a+(c.b-c.a)*e(u)};
    let hour=ch('hour',pose[6+1]);snow=ch('snowCurve',snow);rain=ch('rainCurve',rain);
    const [x,y,z,tx,ty,tz,fov]=pose;
    const P={x,y,z,tx,ty,tz,fov:ch('fov',fov),hour,snow,rain,gate};
    rig.setWeather(hour,snow,rain);
    const changing=!!shot.hour||f===0;
    // warm shadows on the first frame
    if(f===0)for(let k=0;k<3;k++)view.render(P,(shot.t0??13.4),false,true);
    view.render(P,(shot.t0??13.4)+f/30*(shot.timeScale??1),false,changing);
    return P;
  };
});
for(const [name,shot] of shots){
  const N=still?1:shot.frames;
  const dir=join('/tmp/render',name);await fs.rm(dir,{recursive:true,force:true});await fs.mkdir(dir,{recursive:true});
  const t0=Date.now();
  const stillFrames=still?(shot.stillAt||[0,Math.floor(shot.frames/2),shot.frames-1]):null;
  const list=stillFrames||Array.from({length:N},(_,i)=>i);
  for(const f of list){
    await p.evaluate(([s,f])=>window.renderShot(s,f),[shot,f]);
    await p.screenshot({path:join(still?outDir:dir,still?`${name}-${f}.jpg`:String(f).padStart(5,'0')+'.jpg'),type:'jpeg',quality:still?85:95});
  }
  if(!still){
    execFileSync('ffmpeg',['-y','-loglevel','error','-framerate','30','-i',join(dir,'%05d.jpg'),'-vf',`scale=1920:1080:flags=lanczos,format=yuv420p`,'-c:v','libx264','-crf','14','-preset','slow',join(outDir,name+'.mp4')]);
  }
  console.log(name,list.length,'frames',((Date.now()-t0)/1000).toFixed(1)+'s');
}
await b.close();
