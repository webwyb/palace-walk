// Sweep both itineraries and a set of walking routes, then measure discrete
// detail switches at a fixed camera and time, using the actual GL renderer.
// This isolates new geometry from the intended motion of the viewer.
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import {mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
const mobile=process.argv.includes('touch'),metal=process.argv.includes('metal');
const browser=await chromium.launch({channel:metal?'chromium':undefined,args:metal?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const errors=[];
const output=process.env.SHOTS||join(tmpdir(),'palace-walk');
await mkdir(output,{recursive:true});
try{
  const w=mobile?390:1120,h=mobile?844:700;
  const page=await browser.newPage({viewport:{width:w,height:h},hasTouch:mobile,deviceScaleFactor:1});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(resolve('dist/index.html')).href+'?review=live');
  await page.waitForFunction(()=>window.review?.ready);
  const candidates=await page.evaluate(()=>{
    const {view,rig}=review;
    const groups=view.data.chunks,cam=view.camera;
    const list=groups.map(({userData:d},i)=>({i,b:d.bounds,r:d.range,l:d.lod?.range,was:0})).filter(t=>t.r<Infinity||t.l);
    const center=cam.position.clone(),point=center.clone(),span=center.clone();
    const seen=new Map();
    let sec=0,steps=0;
    function run(walk,a,b){
      rig.goto(a,walk,true);
      rig.update(sec+=.033,.033);
      if(walk)rig.follow(rig.routeTo(b));
      else rig.startAuto(b);
      for(let j=0;j<12000&&(walk?rig.journey:rig.auto||rig.glide);j++){
        rig.update(sec+=.05,.05);
        if(!walk&&!rig.glide||walk&&j%3)continue;
        steps++;
        const p=rig.frame(),eye=cam.position;
        cam.fov=p.fov;eye.set(p.x,p.y,p.z);
        cam.lookAt(p.tx,p.ty,p.tz);cam.updateMatrixWorld();cam.updateProjectionMatrix();
        const scale=(view.mobile?.83:1)*Math.max(.941,Math.min(2.1,36/p.fov));
        for(const t of list){
          const d=t.b.distanceToPoint(eye)/scale;
          const state=d>t.r?0:d<t.l?2:1;
          const old=t.was;t.was=state;
          if(old===state||j<3)continue;
          const lod=old*state>0;
          const r=lod?t.l:t.r;
          if(!Number.isFinite(r)||Math.abs(d-r)>r*.15)continue;
          t.b.getCenter(center);t.b.getSize(span);
          const z=center.distanceTo(eye);
          point.copy(center).project(cam);
          const tan=1/Math.tan(p.fov*Math.PI/360);
          const size=span.length()*.5*tan/z;
          if(point.z>1||point.z<0||Math.abs(point.x)>1+size/cam.aspect||Math.abs(point.y)>1+size)continue;
          const g=groups[t.i];
          const num=g.geometry.index.count*(g.count||1)/3;
          const offset=Math.max(0,Math.abs(point.y)-size)+Math.max(0,Math.abs(point.x)-size/cam.aspect);
          const score=(.03+Math.min(1,size))*Math.log(num+1)/(1+offset*2)/(1+Math.abs(d-r)*.07);
          const id=lod?('l'+r):('r'+r),key=id+'/'+t.i;
          if(score<=(seen.get(key)?.score||0))continue;
          seen.set(key,{id,i:t.i,num,score,family:g.geometry.attributes.surf.array[3],route:(walk?'w'+a:'a')+'-'+b,p})
        }
      }
    }
    run(false,3,0);run(false,3,1);
    for(const [a,b] of [[0,3],[3,18],[19,23],[6,10],[10,25],[28,27],[26,29],[30,3]])run(true,a,b);
    let count={};
    const best=[...seen.values()].sort((a,b)=>b.score-a.score).filter(t=>{
      const key=t.id+'-'+t.family;
      count[key]=(count[key]||0)+1;
      return count[key]<=4
    });
    return {steps,num:seen.size,best:best.slice(0,168)}
  });
  const result=[];
  console.log('Samples',candidates.steps,'Switches',candidates.num,'Probes',candidates.best.length);
  for(let ix=0;ix<candidates.best.length;ix+=8){
    const set=candidates.best.slice(ix,ix+8);
    const values=await page.evaluate(set=>{
      const {view}=review;
      const gl=view.renderer.getContext(),groups=view.data.chunks;
      return set.map(t=>{
        const mesh=groups[t.i],d=mesh.userData,r=d.range,l=d.lod;
        const frame=on=>{
          if(t.id.startsWith('l'))d.lod={...l,range:on?1e6:0};
          else d.range=on?1e6:0;
          const {width:w,height:h}=view.render(t.p,13.4);
          const rgba=new Uint8Array(w*h*4);
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
          return rgba
        };
        // Build shadow maps once at the real range.
        view.render(t.p,13.4);
        const first=frame(false),second=frame(true);
        d.range=r;d.lod=l;
        let energy=0,distinct=0,peak=0;
        for(let i=0;i<first.length;i+=4){
          const diff=(Math.abs(first[i]-second[i])+Math.abs(first[i+1]-second[i+1])+Math.abs(first[i+2]-second[i+2]))/3;
          energy+=diff;
          if(diff>12)distinct++;
          peak=Math.max(peak,diff)
        }
        return {energy:Math.round(energy/255),distinct,peak:Math.round(peak)}
      })
    },set);
    for(let i=0;i<set.length;i++)result.push({...set[i],...values[i]})
  }
  result.sort((a,b)=>b.energy-a.energy);
  for(const t of result.slice(0,12))console.log(t.id,t.family,t.route,t.i,t.energy,t.distinct,t.peak,t.num);
  console.log('Equivalent pixels',result.reduce((a,t)=>a+t.energy,0));
  await writeFile(join(output,'continuity'+(mobile?'-m':'')+'.json'),JSON.stringify(result));
  if(errors.length)throw Error(errors[0]);
}finally{await browser.close()}
