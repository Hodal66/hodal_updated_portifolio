// Serves dist/ the way vercel.json does (clean URLs, app shell for the
// dashboard and sign-in, real 404s), for local checks: node scripts/serve-dist.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.argv[2] || 4173);
const APP = /^\/(dashboard(\/.*)?|login|register|verify-otp|forgot-password|reset-password)\/?$/;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain', '.pdf': 'application/pdf', '.json': 'application/json', '.webp': 'image/webp' };

// Like Vercel: compressed text, and long caching for hashed assets.
const send = (res, file, status = 200) => {
  const ext = path.extname(file);
  const headers = { 'content-type': TYPES[ext] || 'application/octet-stream' };
  headers['cache-control'] = file.includes(`${path.sep}assets${path.sep}`) || file.includes(`${path.sep}fonts${path.sep}`)
    ? 'public, max-age=31536000, immutable'
    : 'public, max-age=0, must-revalidate';
  const compress = ['.html', '.js', '.css', '.svg', '.xml', '.txt', '.json'].includes(ext);
  if (compress) headers['content-encoding'] = 'gzip';
  res.writeHead(status, headers);
  const stream = fs.createReadStream(file);
  (compress ? stream.pipe(zlib.createGzip()) : stream).pipe(res);
};
const exists = (f) => f.startsWith(dist) && fs.existsSync(f) && fs.statSync(f).isFile();

http
  .createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (url === '/') return send(res, path.join(dist, 'index.html'));
    const direct = path.join(dist, url);
    if (exists(direct)) return send(res, direct);
    const clean = path.join(dist, `${url.replace(/\/$/, '')}.html`);
    if (exists(clean)) return send(res, clean);
    if (APP.test(url)) return send(res, path.join(dist, 'app.html'));
    return send(res, path.join(dist, '404.html'), 404);
  })
  .listen(port, () => console.log(`dist on http://localhost:${port}`));
