const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const PORT = process.env.PORT || 3000;
const indexPath = path.join(__dirname, 'index.html');
let indexBuf = fs.readFileSync(indexPath);
let indexGz = zlib.gzipSync(indexBuf);

const server = http.createServer((req, res) => {
  const url = (req.url || '/').split('?')[0];
  if (url === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ ok: true, service: 'yuandan-blessing', time: new Date().toISOString() }));
    return;
  }
  if (url === '/' || url === '/index.html') {
    const acceptGzip = /gzip/.test(req.headers['accept-encoding'] || '');
    if (acceptGzip) {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Encoding': 'gzip',
        'Cache-Control': 'public, max-age=300',
      });
      res.end(indexGz);
    } else {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
      });
      res.end(indexBuf);
    }
    return;
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log('yuandan-blessing listening on ' + PORT);
});
