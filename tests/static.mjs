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
console.log('Self-contained dist/index.html verified');
