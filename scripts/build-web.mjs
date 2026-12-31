/** Builds the installable web app into dist/, which wrangler.jsonc publishes as the site's files. */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
// The app offers an update when this changes, so unsaved work gets an id of its own.
const build = git('rev-parse', 'HEAD') + (git('status', '--porcelain') ? `-${Date.now().toString(36)}` : '');

// --clear: Metro's cache would keep the build id of an earlier build, and the app would ask to update forever.
execFileSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', DIST, '--clear'], {
  stdio: 'inherit',
  env: { ...process.env, EXPO_PUBLIC_BUILD_ID: build },
});

const files = readdirSync(DIST, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => relative(DIST, join(entry.parentPath, entry.name)));

// These files are open to anyone. The recordings are private and come from /api/audio after signing in.
const leaked = files.filter((file) => /\.(wav|mp3|m4a|aac|flac|ogg)$/i.test(file));
if (leaked.length > 0) throw new Error(`Recordings must not be published: ${leaked.join(', ')}`);

const edit = (file, change) => writeFileSync(join(DIST, file), change(readFileSync(join(DIST, file), 'utf8')));

// The page holds the person's API key, so it may talk only to its own server and to Anthropic.
const policy = [
  "default-src 'self'",
  "connect-src 'self' https://api.anthropic.com",
  "img-src 'self' data: blob:",
  "media-src 'self' blob: data:",
  "style-src 'self' 'unsafe-inline'",
  "object-src 'none'",
  "base-uri 'none'",
].join('; ');

edit('index.html', (html) =>
  html.replace('<meta charset="utf-8" />', `<meta charset="utf-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`)
);

const precache = [
  '/',
  '/manifest.json',
  ...files
    .filter((file) => /\.(js|png)$/.test(file) && !/^(sw\.js|icons\/)|node_modules/.test(file))
    .map((file) => `/${file}`),
];
edit('sw.js', (code) =>
  code.replace('%BUILD%', build.slice(0, 12)).replace("['%PRECACHE%']", JSON.stringify(precache, null, 2))
);
writeFileSync(join(DIST, 'version.json'), JSON.stringify({ build }));

console.log(`Built ${build.slice(0, 7)} (${files.length} files)`);
