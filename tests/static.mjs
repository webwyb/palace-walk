// The deployment must work as a single file, including at a nested URL.
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
assert.deepEqual(await readdir(dist), ['index.html'], 'Deploy only dist/index.html');
const html = await readFile(new URL('index.html', dist), 'utf8');
assert.ok(html.includes('id="world"') && html.includes('id="reset-view"'));
assert.ok(!html.includes('<!-- MAIN -->') && !html.includes('/* STYLE */'));
assert.ok(!/%%[A-Z]+%%/.test(html), 'Unresolved inline image');
assert.ok(!/<script\b[^>]*\bsrc\s*=/i.test(html), 'External script detected');
for (const [, url] of html.matchAll(/\b(?:src|href)\s*=\s*"([^"]+)"/g)) {
  assert.ok(url.startsWith('data:') || url.startsWith('#'), 'External resource ' + url.slice(0, 100));
}
assert.ok(!/url\((?!['"]?(?:data:|#))/i.test(html.split('</style>')[0]), 'External CSS asset');
assert.ok(html.includes('Three.js') && html.includes('Permission is hereby granted'));
// Publication must retain a small bootstrap ahead of the large images,
// and splitting the textures must not change a single asset byte.
const early=html.indexOf('window.palaceLoad.receive(');
assert.ok(early>html.indexOf('id="arrival-percent"')&&early<100*1024);
assert.match(html.slice(0,early),/role="progressbar"/);
const chunks=new Map();
for(const [,name,part] of html.matchAll(/<script>window\.palaceLoad\.receive\("([^"]+)","([^"]+)"(?:,true)?\)<\/script>/g)){
  assert.ok(part.length<=64*1024);
  chunks.set(name,(chunks.get(name)||'')+part);
}
assert.ok(chunks.has('upright.webp')&&chunks.has('cover.webp')&&chunks.has('inlay.webp'));
for(const [name,value] of chunks){
  const bytes=Buffer.from(value.split(',')[1],'base64');
  assert.ok(bytes.equals(await readFile(new URL('../assets/'+name,import.meta.url))),name+' changed');
}
console.log('Verified',chunks.size,'streamed images and early progress UI');
console.log('Self-contained dist/index.html verified');
