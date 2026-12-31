/** Puts the two recordings into private storage, byte for byte. Needed once; --local is for `pnpm preview`. */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const where = process.argv.includes('--local') ? '--local' : '--remote';
const kv = (...args) =>
  execFileSync('npx', ['wrangler', 'kv', 'key', ...args, '--binding', 'AUDIO', where], { maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'inherit'] });
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

for (const id of ['v1', 'v2']) {
  const path = `assets/audio/metatrack-${id}-loop.wav`;
  const original = readFileSync(path);
  kv('put', id, '--path', path);
  const stored = kv('get', id);
  if (sha256(stored) !== sha256(original)) throw new Error(`${id}: the stored recording differs from the original`);
  console.log(`${id}: ${original.length} bytes, identical to the original`);
}
