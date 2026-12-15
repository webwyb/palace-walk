// Record a live interaction session via CDP screencast, then resample to CFR 30fps.
import {chromium} from 'playwright';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
export async function record(name,script,{width=1920,height=1080,outDir='promo/footage',query='',dsf=1}={}){
  const tmp=join('/tmp/cast',name);await fs.rm(tmp,{recursive:true,force:true});await fs.mkdir(tmp,{recursive:true});await fs.mkdir(outDir,{recursive:true});
  const b=await chromium.launch({channel:'chromium',args:['--enable-gpu','--use-angle=metal']});
  const ctx=await b.newContext({viewport:{width,height},deviceScaleFactor:dsf});
  const p=await ctx.newPage();
  p.on('pageerror',e=>console.log('pageerror',e.message));
  const cdp=await ctx.newCDPSession(p);
  const frames=[];let recording=false;
  cdp.on('Page.screencastFrame',async f=>{
    cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});
    if(!recording)return;
    const i=frames.length;const file=join(tmp,String(i).padStart(5,'0')+'.jpg');
    frames.push({file,t:f.metadata.timestamp});
    await fs.writeFile(file,Buffer.from(f.data,'base64'));
  });
  const api={p,
    start:async()=>{recording=true;await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:width*dsf,maxHeight:height*dsf,everyNthFrame:1});},
    stop:async()=>{await p.waitForTimeout(200);recording=false;await cdp.send('Page.stopScreencast');},
    url:pathToFileURL(resolve('dist/index.html')).href+query};
  try{await script(api);}finally{await b.close();}
  // build concat list with real durations
  await new Promise(r=>setTimeout(r,500));
  const lines=[];for(let i=0;i<frames.length;i++){const d=i<frames.length-1?frames[i+1].t-frames[i].t:1/30;lines.push(`file '${frames[i].file}'`,`duration ${d.toFixed(4)}`)}
  lines.push(`file '${frames.at(-1).file}'`);
  await fs.writeFile(join(tmp,'list.txt'),lines.join('\n'));
  const dur=frames.at(-1).t-frames[0].t;
  console.log(name,'frames',frames.length,'span',dur.toFixed(2),'s avg fps',(frames.length/dur).toFixed(1));
  const out=join(outDir,name+'.mp4');
  execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',join(tmp,'list.txt'),'-vf',`fps=30,scale=${width}:${height}:flags=lanczos,format=yuv420p`,'-c:v','libx264','-crf','14','-preset','slow',out]);
  return out;
}
