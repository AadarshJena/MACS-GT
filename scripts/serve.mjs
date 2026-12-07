import { createServer } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { dirname, extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// Options: --port N (default 3000) and --root DIR (default "MACS website"; e.g. versions/s1-motion)
const args = process.argv.slice(2);
const opts = {};
for (let i = 0; i < args.length; i += 2) opts[args[i]] = args[i + 1];
const port = opts['--port'] === undefined ? 3000 : Number(opts['--port']);
if (args.length % 2 || Object.keys(opts).some((k) => !['--port', '--root'].includes(k))
    || !Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('Usage: npm run dev -- [--port 3000] [--root versions/s1-motion] (port must be 1-65535)');
  process.exit(1);
}
const root = await realpath(resolve(dirname(fileURLToPath(import.meta.url)), '..', opts['--root'] ?? 'MACS website'));
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.mp4': 'video/mp4',
  '.ics': 'text/calendar; charset=utf-8',
};
const inside = (path) => {
  const rel = relative(root, path);
  return !isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${sep}`);
};
const server = createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (pathname.includes('\0') || pathname.includes('\\')) {
      res.writeHead(400).end();
      return;
    }
    let target = resolve(root, `.${pathname}`);
    if (!inside(target)) { res.writeHead(403).end(); return; }
    target = await realpath(target);
    if (!inside(target)) { res.writeHead(403).end(); return; }
    if ((await stat(target)).isDirectory()) {
      if (!pathname.endsWith('/')) {
        res.writeHead(301, { Location: `${encodeURI(pathname)}/` }).end();
        return;
      }
      target = await realpath(resolve(target, 'index.html'));
      if (!inside(target)) { res.writeHead(403).end(); return; }
    }
    const data = await readFile(target);
    res.writeHead(200, {
      'Content-Type': mime[extname(target).toLowerCase()] || 'application/octet-stream',
      'Content-Length': data.length,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch (error) {
    const status = error instanceof URIError ? 400
      : ['ENOENT', 'ENOTDIR', 'EISDIR'].includes(error.code) ? 404 : 500;
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' }).end(`HTTP ${status}`);
    if (status === 500) console.error(error);
  }
});
server.on('error', (error) => { console.error(`Preview server: ${error.message}`); process.exit(1); });
server.listen(port, '127.0.0.1', () => console.log(`MACS preview: http://127.0.0.1:${port} (Ctrl+C to stop)`));
