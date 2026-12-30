/** Serves dist/ the way GitHub Pages does: under the base path, with 404.html for unknown addresses. */
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const base = JSON.parse(readFileSync('app.json', 'utf8')).expo.experiments.baseUrl;
const port = Number(process.env.PORT ?? 8099);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.wav': 'audio/wav' };

createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
  if (path === '/' || path === base) return response.writeHead(302, { Location: `${base}/` }).end();
  let file = join('dist', path.startsWith(`${base}/`) ? path.slice(base.length) : 'missing');
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  const found = existsSync(file);
  if (!found) file = 'dist/404.html';
  response.writeHead(found ? 200 : 404, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
}).listen(port, () => console.log(`http://localhost:${port}${base}/`));
