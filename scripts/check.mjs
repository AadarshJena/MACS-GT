import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Checks "MACS website" by default; pass another folder to check it instead (npm run check -- versions/s1-motion)
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', process.argv[2] ?? 'MACS website');
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((item) =>
  item.isDirectory() ? walk(resolve(dir, item.name)) : [resolve(dir, item.name)]);
const files = walk(root);
const errors = [];
let references = 0;
for (const file of files) {
  const ext = extname(file);
  if (ext === '.js') {
    const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (result.status !== 0) errors.push(result.stderr || String(result.error));
  }
  if (!['.html', '.css'].includes(ext)) continue;
  const raw = readFileSync(file, 'utf8');
  const source = ext === '.html' ? raw.replace(/<!--[\s\S]*?-->/g, '') : raw.replace(/\/\*[\s\S]*?\*\//g, '');
  const refs = ext === '.html'
    ? [...source.matchAll(/\b(?:href|src)\s*=\s*["']([^"']*)["']/gi)].map((m) => m[1])
    : [...source.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)].map((m) => m[1].trim());
  if (ext === '.html') {
    for (const match of source.matchAll(/\b(?:srcset|imagesrcset)\s*=\s*["']([^"']*)["']/gi)) {
      refs.push(...match[1].split(',').map((entry) => entry.trim().split(/\s+/)[0]));
    }
  }
  for (const ref of refs) {
    if (!ref || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(ref)) continue;
    try {
      const path = decodeURIComponent(ref.split(/[?#]/)[0]);
      if (!path) continue;
      references++;
      const target = path.startsWith('/') ? resolve(root, `.${path}`) : resolve(dirname(file), path);
      if (!existsSync(target) || !statSync(target).isFile()) errors.push(`${file}: missing local file ${ref}`);
    } catch (error) { errors.push(`${file}: invalid reference ${ref}: ${error.message}`); }
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`PASS: ${files.filter((f) => f.endsWith('.html')).length} HTML pages, ${references} local references, and site JavaScript syntax.`);
}
