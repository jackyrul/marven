/**
 * Prints a one-time link, good for three days. There is no open registration.
 *   pnpm invite          a new account
 *   pnpm invite eva      a new password for "eva" (signs her other devices out)
 * Add --local to use the database of `pnpm preview`.
 */
import { execFileSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';

const args = process.argv.slice(2);
const local = args.includes('--local');
const login = (args.find((arg) => !arg.startsWith('--')) ?? '').trim().normalize('NFC').toLowerCase();
if (login && !/^[^\s']{3,64}$/u.test(login)) throw new Error('A login is 3 to 64 characters, without spaces.');

function query(sql) {
  const out = execFileSync('npx', ['wrangler', 'd1', 'execute', 'marven', local ? '--local' : '--remote', '--json', '--command', sql], { encoding: 'utf8' });
  return JSON.parse(out)[0].results;
}

if (login && query(`SELECT 1 FROM users WHERE login = '${login}'`).length === 0) {
  throw new Error(`There is no account "${login}".`);
}
const token = randomBytes(24).toString('base64url');
const hash = createHash('sha256').update(token).digest('hex');
query(`INSERT INTO invites (token_hash, login, expires_at) VALUES ('${hash}', ${login ? `'${login}'` : 'NULL'}, ${Date.now() + 3 * 24 * 60 * 60 * 1000})`);

const site = local ? 'http://localhost:8099' : process.env.MARVEN_URL ?? 'https://marven.jackyrul92.workers.dev';
console.log(`${site}/#invite=${token}${login ? `&login=${encodeURIComponent(login)}` : ''}`);
