import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm'
};

const SECURITY_HEADERS = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: https:; media-src 'self' https:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; frame-src 'self' https:; frame-ancestors 'self'; base-uri 'self';",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin'
};

http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/api/health') {
    res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, studio: 'Andromeda v4' }));
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain' });
    return res.end('Method Not Allowed');
  }

  const decoded = decodeURIComponent(urlPath);
  const rel = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  const safePath = path.resolve(__dirname, rel);
  if (!safePath.startsWith(__dirname + path.sep) && safePath !== path.join(__dirname, 'index.html')) {
    res.writeHead(403, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain' });
    return res.end('Forbidden');
  }
  if (!fs.existsSync(safePath) || fs.statSync(safePath).isDirectory()) {
    res.writeHead(404, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain' });
    return res.end('Not Found');
  }
  const ext = path.extname(safePath).toLowerCase();
  const headers = { ...SECURITY_HEADERS, 'Content-Type': MIME[ext] || 'application/octet-stream' };
  if (ext === '.json') headers['Cache-Control'] = 'no-store';
  res.writeHead(200, headers);
  if (req.method === 'HEAD') return res.end();
  res.end(fs.readFileSync(safePath));
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Andromeda v4 server running at http://127.0.0.1:${PORT}`);
});
