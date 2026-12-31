/**
 * The server: sign-in, the person's records and the recordings. Everything else is static files.
 * Nothing under /api answers without a session, except signing in itself.
 */
export type Env = { DB: D1Database; AUDIO: KVNamespace };
type User = { id: number; login: string };

const DAY = 24 * 60 * 60 * 1000;
// Browsers keep a cookie for 400 days at most.
const SESSION_MS = 400 * DAY;
const COOKIE = '__Host-marven';
const PAGE = 500;
const MAX_BODY = 1_500_000;
const TRIES = 10;
const TRY_WINDOW = 15 * 60 * 1000;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
    try {
      const response = await route(request, env, url);
      response.headers.set('Cache-Control', 'no-store');
      response.headers.set('X-Content-Type-Options', 'nosniff');
      return response;
    } catch (error) {
      if (error instanceof HttpError) return Response.json({ error: error.message }, { status: error.status });
      console.error(error);
      return Response.json({ error: 'server' }, { status: 500 });
    }
  },
} satisfies ExportedHandler<Env>;

class HttpError extends Error {
  constructor(readonly status: number, code: string) {
    super(code);
  }
}

async function route(request: Request, env: Env, url: URL): Promise<Response> {
  const write = request.method === 'POST';
  if (!write && request.method !== 'GET') throw new HttpError(405, 'method');
  // The cookie is SameSite=Strict; this also stops a page on a neighbouring *.workers.dev address.
  if (write && request.headers.get('Origin') !== url.origin) throw new HttpError(403, 'origin');

  const name = `${request.method} ${url.pathname.slice('/api/'.length)}`;
  if (name === 'POST login') return logIn(request, env);
  if (name === 'POST invite') return redeemInvite(request, env);

  const { user, renewed } = await readSession(request, env);
  const respond = async (): Promise<Response> => {
    switch (name) {
      case 'GET records':
        return pull(env, user, Number(url.searchParams.get('after')) || 0);
      case 'POST records':
        return push(env, user, await readBody(request));
      case 'GET audio/v1':
      case 'GET audio/v2':
        return audio(env, url.pathname.slice(-2));
      case 'POST logout':
        return logOut(request, env);
      default:
        throw new HttpError(404, 'not-found');
    }
  };
  const response = await respond();
  if (renewed && name !== 'POST logout') response.headers.set('Set-Cookie', renewed);
  return response;
}

// ── Signing in ──────────────────────────────────────────────────────────────

/**
 * The password never leaves the phone: the app stretches it with 600,000 rounds of PBKDF2
 * (lib/cloud/passwordKey.ts) and sends the result. Only a salted hash of that result is stored.
 */
async function logIn(request: Request, env: Env): Promise<Response> {
  const { login, key } = await readCredentials(request);
  await refuseGuessing(request, env);
  const user = await env.DB.prepare('SELECT id, login, salt, verifier FROM users WHERE login = ?')
    .bind(login)
    .first<User & { salt: string; verifier: string }>();
  if (!user || !same(await sha256(user.salt + key), user.verifier)) {
    await rememberMistake(request, env);
    throw new HttpError(401, 'credentials');
  }
  return startSession(env, user);
}

async function redeemInvite(request: Request, env: Env): Promise<Response> {
  const { login, key, token } = await readCredentials(request);
  await refuseGuessing(request, env);
  const hash = await sha256(token);
  const invite = await env.DB.prepare('SELECT login FROM invites WHERE token_hash = ? AND expires_at > ?')
    .bind(hash, Date.now())
    .first<{ login: string | null }>();
  if (!invite) {
    await rememberMistake(request, env);
    throw new HttpError(410, 'invite');
  }
  if (invite.login && invite.login !== login) throw new HttpError(400, 'login');

  const salt = randomToken();
  const verifier = await sha256(salt + key);
  const useUp = env.DB.prepare('DELETE FROM invites WHERE token_hash = ?').bind(hash);
  if (invite.login) {
    await env.DB.batch([
      useUp,
      env.DB.prepare('UPDATE users SET salt = ?, verifier = ? WHERE login = ?').bind(salt, verifier, login),
      // A new password signs every other device out.
      env.DB.prepare('DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE login = ?)').bind(login),
    ]);
  } else {
    const taken = await env.DB.prepare('SELECT 1 FROM users WHERE login = ?').bind(login).first();
    if (taken) throw new HttpError(409, 'taken');
    await env.DB.batch([
      useUp,
      env.DB.prepare('INSERT INTO users (login, salt, verifier, created_at) VALUES (?, ?, ?, ?)').bind(login, salt, verifier, Date.now()),
    ]);
  }
  const user = await env.DB.prepare('SELECT id, login FROM users WHERE login = ?').bind(login).first<User>();
  return startSession(env, user!);
}

async function startSession(env: Env, user: User): Promise<Response> {
  const token = randomToken();
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), user.id, now + SESSION_MS),
    env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now),
  ]);
  return Response.json({ id: user.id, login: user.login }, { headers: { 'Set-Cookie': cookie(token) } });
}

async function readSession(request: Request, env: Env): Promise<{ user: User; renewed?: string }> {
  const token = readCookie(request);
  if (!token) throw new HttpError(401, 'session');
  const hash = await sha256(token);
  const now = Date.now();
  const row = await env.DB.prepare(
    'SELECT users.id, users.login, sessions.expires_at FROM sessions JOIN users ON users.id = sessions.user_id WHERE token_hash = ? AND expires_at > ?'
  )
    .bind(hash, now)
    .first<User & { expires_at: number }>();
  if (!row) throw new HttpError(401, 'session');
  const user = { id: row.id, login: row.login };
  // Someone who opens the app at least once a year never has to sign in again.
  if (row.expires_at - now > SESSION_MS - 30 * DAY) return { user };
  await env.DB.prepare('UPDATE sessions SET expires_at = ? WHERE token_hash = ?').bind(now + SESSION_MS, hash).run();
  return { user, renewed: cookie(token) };
}

async function logOut(request: Request, env: Env): Promise<Response> {
  await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(readCookie(request) ?? '')).run();
  return Response.json({}, { headers: { 'Set-Cookie': cookie('', 0) } });
}

async function readCredentials(request: Request): Promise<{ login: string; key: string; token: string }> {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const text = (name: string) => (typeof body?.[name] === 'string' ? (body[name] as string) : '');
  const login = text('login');
  const key = text('key');
  if (!/^[^\s]{3,64}$/u.test(login) || login !== login.toLowerCase().normalize('NFC')) throw new HttpError(400, 'login');
  // 32 bytes in base64url.
  if (!/^[\w-]{43}$/.test(key)) throw new HttpError(400, 'key');
  return { login, key, token: text('token') };
}

const clientIp = (request: Request) => {
  const ip = request.headers.get('CF-Connecting-IP') ?? 'local';
  // One home or phone owns a whole /64 of IPv6 addresses.
  return ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip;
};

async function refuseGuessing(request: Request, env: Env) {
  const count = await env.DB.prepare('SELECT COUNT(*) AS n FROM attempts WHERE ip = ? AND at > ?')
    .bind(clientIp(request), Date.now() - TRY_WINDOW)
    .first<number>('n');
  if ((count ?? 0) >= TRIES) throw new HttpError(429, 'slow-down');
}

async function rememberMistake(request: Request, env: Env) {
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO attempts (ip, at) VALUES (?, ?)').bind(clientIp(request), now),
    env.DB.prepare('DELETE FROM attempts WHERE at < ?').bind(now - DAY),
  ]);
}

// ── Records ─────────────────────────────────────────────────────────────────

/** Everything saved after `after`, oldest first, a page at a time. */
async function pull(env: Env, user: User, after: number): Promise<Response> {
  const { results } = await env.DB.prepare('SELECT key, value, seq FROM records WHERE user_id = ? AND seq > ? ORDER BY seq LIMIT ?')
    .bind(user.id, after, PAGE)
    .all<{ key: string; value: string | null; seq: number }>();
  return Response.json({
    records: results.map(({ key, value }) => [key, value]),
    seq: results.at(-1)?.seq ?? after,
    more: results.length === PAGE,
  });
}

/** Body: [[key, value | null], …]. SQLite unpacks it, so the size costs the Worker nothing. */
async function push(env: Env, user: User, body: string): Promise<Response> {
  const valid = await env.DB.prepare(
    `SELECT json_valid(?1) AND json_type(?1) = 'array' AND NOT EXISTS (
       SELECT 1 FROM json_each(?1) WHERE type != 'array' OR json_type(value, '$[0]') IS NOT 'text' OR coalesce(json_type(value, '$[1]'), 'missing') NOT IN ('text', 'null')
     ) AS ok`
  )
    .bind(body)
    .first<number>('ok')
    .catch(() => 0);
  if (!valid) throw new HttpError(400, 'records');
  const [, counter] = await env.DB.batch<{ seq: number; count: number }>([
    env.DB.prepare(
      `INSERT INTO records (user_id, key, value, seq)
       SELECT ?1, json_extract(item.value, '$[0]'), json_extract(item.value, '$[1]'), (SELECT seq FROM users WHERE id = ?1) + item.key + 1
       FROM json_each(?2) AS item WHERE true
       ON CONFLICT (user_id, key) DO UPDATE SET value = excluded.value, seq = excluded.seq`
    ).bind(user.id, body),
    env.DB.prepare('UPDATE users SET seq = seq + json_array_length(?2) WHERE id = ?1 RETURNING seq, json_array_length(?2) AS count').bind(user.id, body),
  ]);
  const { seq, count } = counter.results[0];
  return Response.json({ from: seq - count, seq });
}

async function readBody(request: Request): Promise<string> {
  if (Number(request.headers.get('Content-Length')) > MAX_BODY) throw new HttpError(413, 'too-big');
  const body = await request.text();
  if (body.length > MAX_BODY) throw new HttpError(413, 'too-big');
  return body;
}

// ── Recordings ──────────────────────────────────────────────────────────────

/** The recordings live in private storage, not among the site's files: there is no address that opens them without a session. */
async function audio(env: Env, id: string): Promise<Response> {
  const file = await env.AUDIO.get(id, 'stream');
  if (!file) throw new HttpError(404, 'no-audio');
  return new Response(file, { headers: { 'Content-Type': 'audio/wav' } });
}

// ── Small tools ─────────────────────────────────────────────────────────────

const cookie = (token: string, maxAge = SESSION_MS / 1000) =>
  `${COOKIE}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;

function readCookie(request: Request): string | undefined {
  return request.headers.get('Cookie')?.split(/;\s*/).find((part) => part.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
}

const hex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
const randomToken = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const sha256 = async (text: string) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))));

/** Compares without revealing, by timing, how much of the value matched. */
function same(a: string, b: string): boolean {
  let difference = a.length ^ b.length;
  for (let i = 0; i < a.length; i += 1) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}
