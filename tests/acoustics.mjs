// Exercise the real procedural footstep graph using a browser's offline
// audio renderer. No microphone, sound output or system volume changes.
import {chromium,webkit} from 'playwright';
import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const gpu=process.argv.includes('metal');
const browser=await (process.argv.includes('webkit')?webkit:chromium).launch({channel:gpu?'chromium':undefined});
try{
  const bundle=await build({entryPoints:['src/sound.js'],bundle:true,format:'iife',globalName:'PalaceAudio',write:false});
  const page=await browser.newPage();
  await page.addScriptTag({content:bundle.outputFiles[0].text});
  const knock=await page.evaluate(async()=>{
    const audio=new PalaceAudio.Soundwalk(),rate=44100;
    const context=new OfflineAudioContext(2,rate*1.1,rate);
    audio.context=context;audio.enabled=true;audio.master=context.destination;
    audio.space=context.createGain();audio.space.gain.value=0;
    audio.knock(-.483,2,false);
    const recording=await context.startRendering();
    return [.12,.375,.531,.617,.979].map(t=>{
      const a=Math.round(t*rate),end=a+Math.ceil(.044*rate);
      const peaks=[];
      for(let j=0;j<2;j++){
        const stream=recording.getChannelData(j);
        let m=0;
        for(let i=a;i<end;i++)m=Math.max(m,Math.abs(stream[i]));
        peaks.push(+m.toFixed(5))
      }
      return peaks
    })
  });
  assert.ok(knock[1][0]<.495&&knock[1][0]>.044&&knock[1][0]>knock[1][1]*1.3);
  assert.ok(knock[1][0]>knock[2][0]*2&&knock[2][0]>knock[3][0]&&knock[4][0]<.00016);
  console.log('Ring',knock);
  const {stats,wav}=await page.evaluate(async output=>{
    const rate=44100,length=rate*6,context=new OfflineAudioContext(2,length,rate);
    const audio=new PalaceAudio.Soundwalk();
    audio.context=context;
    audio.master=context.destination;
    audio.space=context.createGain();audio.space.gain.value=0;
    audio.enabled=true;
    let seed=5;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    audio.air=context.createBuffer(2,rate*8,rate);
    for(let i=0;i<2;i++){
      const channel=audio.air.getChannelData(i);
      for(let j=0;j<channel.length;j++)channel[j]=2*Math.random()-1;
    }
    const resume=async t=>{
      const wait=context.suspend(t);
      await wait;
    };
    const schedules=[];
    for(let i=0;i<12;i++){
      const done=resume(.08+.488*i);
      schedules.push(async()=>{
        await done;
        audio.footstep({side:i%2?1:-1,covered:false,pace:1.75},i>=8?1:0,i>=4&&i<8?1:0);
        await context.resume()
      });
    }
    const rendering=context.startRendering();
    for(const fn of schedules)await fn();
    const data=await rendering,L=data.getChannelData(0),R=data.getChannelData(1);
    const stats=[];
    for(let k=0;k<12;k++){
      const p=Math.floor(rate*(.08+.488*k)),n=Math.floor(rate*.419);
      let left=0,right=0,last=0,high=0,peak=0,tail=0;
      for(let j=p;j<p+n;j++){
        left+=L[j]*L[j];right+=R[j]*R[j];high+=(L[j]-last)**2;last=L[j];
        peak=Math.max(peak,Math.abs(L[j]),Math.abs(R[j]));
        if(j>p+n*.93)tail+=Math.abs(L[j])+Math.abs(R[j])
      }
      stats.push({balance:(right-left)/(right+left),rms:Math.sqrt((left+right)/(2*n)),high:high/left,peak,tail});
    }
    if(!output)return {stats};
    // Optional six second stereo diagnostic file for local listening.
    const buf=new ArrayBuffer(44+length*4),v=new DataView(buf);
    const label=(offset,s)=>[...s].forEach((letter,j)=>v.setUint8(offset+j,letter.charCodeAt(0)));
    label(0,'RIFF');label(8,'WAVEfmt ');label(36,'data');
    for(let [i,val] of [[4,36+length*4],[16,16],[24,rate],[28,4*rate],[40,length*4]])v.setUint32(i,val,true);
    for(let [i,val] of [[20,1],[22,2],[32,4],[34,16]])v.setUint16(i,val,true);
    for(let j=0;j<length;j++){
      v.setInt16(44+4*j,Math.round(32767*L[j]),true);
      v.setInt16(46+4*j,Math.round(32767*R[j]),true)
    }
    let raw='';
    for(let j=0;j<buf.byteLength;j+=8192)raw+=String.fromCharCode(...new Uint8Array(buf,j,Math.min(8192,buf.byteLength-j)));
    return {stats,wav:btoa(raw)}
  },!!process.env.WAV);
  if(wav)await writeFile(process.env.WAV,Buffer.from(wav,'base64'));
  const material=[0,4,8].map(start=>{
    const part=stats.slice(start,start+4);
    const avg=key=>part.reduce((s,p)=>s+p[key]/4,0);
    return [avg('rms'),avg('high'),avg('peak'),avg('tail')]
  });
  const direction=stats.map((p,i)=>(i%2?1:-1)*p.balance);
  console.log('Stone, rain, snow',material.map(row=>row.map(x=>+x.toFixed(5))));
  console.log('Left/right contrast',direction.map(x=>+x.toFixed(3)));
  for(const p of stats)assert.ok(p.peak<.49&&p.rms>.00015&&p.tail<.01);
  assert.ok(direction.every(x=>x>.18),'each step must land on the correct side');
  assert.ok(material[1][1]>material[0][1]&&material[2][1]>material[0][1]);
}finally{await browser.close()}
