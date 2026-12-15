import {build} from 'esbuild';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {relative} from 'node:path';

// Keep the offline HTML self-contained. Parsing one huge inline script used
// to postpone all progress updates until the last byte reached the browser.
const textures=new Set();
const streamingTextures={
  name:'inline-textures',
  setup(builder){
    builder.onLoad({filter:/\.(webp|png|jpg)$/},({path})=>{
      const key=relative('assets',path).replaceAll('\\','/');
      if(!/^[a-z0-9_-]+\.(webp|png|jpg)$/i.test(key))throw Error('Unexpected image path '+key);
      textures.add(key);
      return {contents:'export default window.palaceLoad.take('+JSON.stringify(key)+')'};
    });
  }
};
async function bundle(entry,plugins=[]){
  const result=await build({entryPoints:[entry],bundle:true,format:'iife',target:'es2020',
    minify:true,write:false,plugins,logLevel:'info'});
  return result.outputFiles[0].text.replaceAll('</script','<\\/script');
}
const inline=async path=>'data:image/'+path.split('.').pop().replace('jpg','jpeg')+
  ';base64,'+(await readFile('assets/'+path)).toString('base64');
const source=await bundle('src/index.js',[streamingTextures]);
const opening=await bundle('src/loading.js');
const covers=['upright.webp','cover.webp'];
const scripts=[];
let total=Buffer.byteLength(source);
const chunkSize=64*1024;
for(const name of [...covers,...[...textures].sort()]){
  const data=await inline(name);
  total+=data.length;
  for(let offset=0;offset<data.length;offset+=chunkSize){
    const chunk=data.slice(offset,offset+chunkSize);
    const show=covers.includes(name)&&offset+chunkSize>=data.length;
    scripts.push('<script>window.palaceLoad.receive("'+name+'","'+chunk+'"'+(show?',true':'')+')</script>');
  }
}
const css=await readFile('src/ui.css','utf8');
let html=(await readFile('src/template.html','utf8')).replace('/* STYLE */',()=>css);
for(const [token,img] of [['TITLE','title.png'],['SEAL','seal.png']])html=html.replaceAll('%%'+token+'%%',await inline(img));
const legal=await readFile('node_modules/three/LICENSE','utf-8');
html=html.replace('<!-- MAIN -->',()=>[
  '<script data-size="'+total+'">'+opening+'</script>',...scripts,
  '<script>\n'+source+'\n</script>','<!--\nThree.js\n'+legal+'\n-->'
].join('\n'));
await mkdir('dist',{recursive:true});
await writeFile('dist/index.html',html);
console.log('dist/index.html', (Buffer.byteLength(html)/1048576).toFixed(2)+' MiB');
