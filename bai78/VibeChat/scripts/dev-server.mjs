/**
 * Zero-dependency local static dev server for VibeChat.
 * Dynamically serves `/js/config/runtime-config.js` from `.env` or process.env
 * so local development works immediately without a bundler.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolvePublicConfig, buildRuntimeConfigSource } from './generate-config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const port = Number(process.env.PORT || 5173);
const host = process.env.HOST || '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
};

// Block direct access to sensitive/internal files
const BLOCKED_PREFIXES = ['/.env', '/.git', '/scripts/', '/supabase/'];

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${host}:${port}`);
  let pathname = decodeURIComponent(url.pathname);

  if (pathname === '/') {
    pathname = '/index.html';
  }

  if (pathname === '/js/config/runtime-config.js') {
    try {
      const config = resolvePublicConfig();
      const source = buildRuntimeConfigSource(config);
      res.writeHead(200, {
        'Content-Type': 'text/javascript; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(source);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(err.message);
    }
    return;
  }

  const normalized = pathname.replace(/\\/g, '/');
  if (BLOCKED_PREFIXES.some((prefix) => normalized === prefix || normalized.startsWith(prefix))) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  const filePath = path.resolve(rootDir, `.${normalized}`);
  if (!filePath.startsWith(rootDir)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(port, host, () => {
  const cfg = resolvePublicConfig();
  const configured = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
  console.log(`\n  VibeChat dev server running at http://${host}:${port}`);
  console.log(`  Supabase config: ${configured ? 'DETECTED (.env / env)' : 'NOT CONFIGURED (copy .env.example to .env)'}\n`);
});
