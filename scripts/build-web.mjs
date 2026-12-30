/** Builds the installable web app into dist/, ready for GitHub Pages. */
import { execFileSync } from 'node:child_process';
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const base = JSON.parse(readFileSync('app.json', 'utf8')).expo.experiments.baseUrl;
const build = process.env.GITHUB_SHA ?? execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();

// --clear: Metro's cache would keep the build id of an earlier build, and the app would ask to update forever.
execFileSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', DIST, '--clear'], {
  stdio: 'inherit',
  env: { ...process.env, EXPO_PUBLIC_BUILD_ID: build },
});

const files = readdirSync(DIST, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => relative(DIST, join(entry.parentPath, entry.name)));

const edit = (file, change) => writeFileSync(join(DIST, file), change(readFileSync(join(DIST, file), 'utf8')));

// The page holds the person's API key, so it may talk only to itself and to Anthropic.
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
  html
    .replaceAll('%BASE%', base)
    .replace('<meta charset="utf-8" />', `<meta charset="utf-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`)
);
copyFileSync(join(DIST, 'index.html'), join(DIST, '404.html'));

const precache = [
  `${base}/`,
  `${base}/manifest.json`,
  // Skips node_modules/.pnpm: the Pages upload drops hidden folders, and one 404 would fail the install.
  ...files
    .filter((file) => /\.(js|png)$/.test(file) && !/^(sw\.js|icons\/)|node_modules/.test(file))
    .map((file) => `${base}/${file}`),
];
edit('sw.js', (code) =>
  code
    .replace('%BUILD%', build.slice(0, 12))
    .replace('%BASE%', base)
    .replace("['%PRECACHE%']", JSON.stringify(precache, null, 2))
);
writeFileSync(join(DIST, 'version.json'), JSON.stringify({ build }));

console.log(`Built ${build.slice(0, 7)} for ${base}/ (${files.length} files)`);
