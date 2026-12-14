import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';

const file = new URL('../dist/index.html', import.meta.url);
const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 4378);

// Serve only the built page, never the source tree or Git metadata.
const server = createServer(async (req, res) => {
  const path = req.url.split('?', 1)[0];
  if (path !== '/' && path !== '/index.html') {
    res.writeHead(404).end();
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, {Allow: 'GET, HEAD'}).end();
    return;
  }
  try {
    const html = await readFile(file);
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': html.byteLength,
      'Cache-Control': 'no-cache'
    });
    res.end(req.method === 'HEAD' ? undefined : html);
  } catch {
    res.writeHead(503, {'Content-Type':'text/plain; charset=utf-8'});
    res.end('请先运行 npm run build 生成 dist/index.html');
  }
});
server.listen(port, host, () => {
  const address = host.includes(':') ? '[' + host + ']' : host;
  console.log('http://' + address + ':' + server.address().port + '/');
});
