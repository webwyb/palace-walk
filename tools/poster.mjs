// Take two cover exposures directly from the WebGL renderer. Neither is used
// as scene content. A full-size interactive camera replaces them on startup.
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';
const gpu=process.argv.includes('metal');
const browser=await chromium.launch({channel:gpu?'chromium':undefined,args:gpu?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const errors=[];
try{
  for(const [name,width,height] of [['cover',1584,826],['upright',694,1494]]){
    const p=await browser.newPage({viewport:{width,height},hasTouch:height>width,deviceScaleFactor:1});
    p.on('pageerror',err=>errors.push(err.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
    await p.goto(new URL('../dist/index.html?review',import.meta.url).href);
    await p.waitForFunction(()=>window.review?.ready);
    const data=await p.evaluate(()=>{
      const {view,rig}=window.review;
      window.review.go('home');
      view.render(rig.frame(),0);
      return view.renderer.domElement.toDataURL('image/webp',.81)
    });
    if(errors.length)throw Error(errors[0]);
    if(!data.startsWith('data:image/webp;'))throw Error('WebP unavailable');
    const buf=Buffer.from(data.split(',')[1],'base64');
    if(buf.length<8192)throw Error('Blank scene');
    await writeFile(new URL('../assets/'+name+'.webp',import.meta.url),buf);
    console.log(name,buf.length+' bytes');
    await p.close()
  }
}finally{await browser.close()}
