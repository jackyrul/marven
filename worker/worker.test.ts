import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { getPlatformProxy, type PlatformProxy } from 'wrangler';

import worker, { type Env } from './index';

const ORIGIN = 'https://marven.test';
const KEY = 'k'.repeat(43);
const OTHER_KEY = 'x'.repeat(43);

let platform: PlatformProxy<Env>;
let env: Env;

beforeAll(async () => {
  // A real, empty D1 and KV in memory: the same engine Cloudflare runs.
  platform = await getPlatformProxy<Env>({ configPath: 'wrangler.jsonc', persist: false, remoteBindings: false });
  env = platform.env;
  const schema = readFileSync('migrations/0001_init.sql', 'utf8').replace(/--.*$/gm, '');
  for (const statement of schema.split(';').filter((part) => part.trim())) await env.DB.prepare(statement).run();
  await env.AUDIO.put('v1', 'RIFF-one');
});
afterAll(() => platform.dispose());
beforeEach(async () => {
  for (const table of ['records', 'sessions', 'invites', 'attempts', 'users']) await env.DB.prepare(`DELETE FROM ${table}`).run();
});

type Options = { cookie?: string; body?: unknown; origin?: string; ip?: string };
async function call(method: string, path: string, { cookie, body, origin = ORIGIN, ip = '1.2.3.4' }: Options = {}) {
  const headers: Record<string, string> = { 'CF-Connecting-IP': ip };
  if (cookie) headers.Cookie = cookie;
  if (method === 'POST') headers.Origin = origin;
  const request = new Request(ORIGIN + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const fetchHandler = worker.fetch as unknown as (request: Request, env: Env) => Promise<Response>;
  return fetchHandler(request, env);
}

async function invite(token: string, login: string | null = null, expiresAt = Date.now() + 60_000) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  await env.DB.prepare('INSERT INTO invites VALUES (?, ?, ?)').bind(Buffer.from(digest).toString('hex'), login, expiresAt).run();
}
const cookieOf = (response: Response) => response.headers.get('Set-Cookie')!.split(';')[0];
async function signUp(login = 'eva', key = KEY) {
  await invite(`invite-${login}`);
  return cookieOf(await call('POST', '/api/invite', { body: { login, key, token: `invite-${login}` } }));
}

describe('without a session', () => {
  it.each([
    ['GET', '/api/audio/v1'],
    ['GET', '/api/audio/v2'],
    ['GET', '/api/records?after=0'],
    ['POST', '/api/records'],
    ['POST', '/api/logout'],
    ['GET', '/api/anything'],
  ])('%s %s is closed', async (method, path) => {
    const response = await call(method, path, { body: method === 'POST' ? [] : undefined });
    expect(response.status).toBe(401);
    expect(await response.text()).not.toContain('RIFF');
  });

  it('a made-up cookie does not help', async () => {
    expect((await call('GET', '/api/audio/v1', { cookie: '__Host-marven=abc' })).status).toBe(401);
  });
});

describe('signing in', () => {
  it('creates an account from a one-time link, once', async () => {
    const cookie = await signUp();
    expect(await (await call('GET', '/api/audio/v1', { cookie })).text()).toBe('RIFF-one');
    expect((await call('POST', '/api/invite', { body: { login: 'mallory', key: KEY, token: 'invite-eva' } })).status).toBe(410);
  });

  it('refuses an expired link and a login that is taken', async () => {
    await invite('old', null, Date.now() - 1);
    expect((await call('POST', '/api/invite', { body: { login: 'eva', key: KEY, token: 'old' } })).status).toBe(410);
    await signUp();
    await invite('second');
    expect((await call('POST', '/api/invite', { body: { login: 'eva', key: OTHER_KEY, token: 'second' } })).status).toBe(409);
  });

  it('checks the password and hides the session from scripts', async () => {
    await signUp();
    expect((await call('POST', '/api/login', { body: { login: 'eva', key: OTHER_KEY } })).status).toBe(401);
    expect((await call('POST', '/api/login', { body: { login: 'nobody', key: KEY } })).status).toBe(401);
    const response = await call('POST', '/api/login', { body: { login: 'eva', key: KEY } });
    expect(response.status).toBe(200);
    expect(response.headers.get('Set-Cookie')).toMatch(/^__Host-marven=\w{64}; Path=\/; Max-Age=34560000; HttpOnly; Secure; SameSite=Strict$/);
  });

  it('stores neither the key nor the session token', async () => {
    const cookie = await signUp();
    const dump = JSON.stringify([
      (await env.DB.prepare('SELECT * FROM users').all()).results,
      (await env.DB.prepare('SELECT * FROM sessions').all()).results,
    ]);
    expect(dump).not.toContain(KEY);
    expect(dump).not.toContain(cookie.split('=')[1]);
  });

  it('stops guessing after ten mistakes from one address, but not for others', async () => {
    await signUp();
    for (let i = 0; i < 10; i += 1) await call('POST', '/api/login', { body: { login: 'eva', key: OTHER_KEY } });
    expect((await call('POST', '/api/login', { body: { login: 'eva', key: KEY } })).status).toBe(429);
    expect((await call('POST', '/api/login', { body: { login: 'eva', key: KEY }, ip: '5.6.7.8' })).status).toBe(200);
  });

  it('a link for an existing login changes the password and signs other devices out', async () => {
    const before = await signUp();
    await invite('reset', 'eva');
    expect((await call('POST', '/api/invite', { body: { login: 'mallory', key: OTHER_KEY, token: 'reset' } })).status).toBe(400);
    const after = cookieOf(await call('POST', '/api/invite', { body: { login: 'eva', key: OTHER_KEY, token: 'reset' } }));
    expect((await call('GET', '/api/records', { cookie: before })).status).toBe(401);
    expect((await call('GET', '/api/records', { cookie: after })).status).toBe(200);
    expect((await call('POST', '/api/login', { body: { login: 'eva', key: KEY } })).status).toBe(401);
  });

  it('ends the session on log out and refuses other sites', async () => {
    const cookie = await signUp();
    expect((await call('POST', '/api/records', { cookie, body: [], origin: 'https://evil.workers.dev' })).status).toBe(403);
    expect((await call('POST', '/api/logout', { cookie })).status).toBe(200);
    expect((await call('GET', '/api/audio/v1', { cookie })).status).toBe(401);
  });

  it('prolongs a session that is getting old', async () => {
    const cookie = await signUp();
    expect((await call('GET', '/api/records', { cookie })).headers.get('Set-Cookie')).toBeNull();
    await env.DB.prepare('UPDATE sessions SET expires_at = ?').bind(Date.now() + 24 * 3600 * 1000).run();
    expect((await call('GET', '/api/records', { cookie })).headers.get('Set-Cookie')).toContain(cookie);
  });
});

describe('records', () => {
  const pull = async (cookie: string, after = 0) => (await call('GET', `/api/records?after=${after}`, { cookie })).json();

  it('gives back what was saved, updates and deletions included', async () => {
    const cookie = await signUp();
    const first = await call('POST', '/api/records', { cookie, body: [['b:1', '{"t":"страх"}'], ['j:1', '"note"']] });
    expect(await first.json()).toEqual({ from: 0, seq: 2 });
    const second = await call('POST', '/api/records', { cookie, body: [['b:1', '{"t":"calm"}'], ['j:1', null]] });
    expect(await second.json()).toEqual({ from: 2, seq: 4 });
    expect(await pull(cookie)).toEqual({ records: [['b:1', '{"t":"calm"}'], ['j:1', null]], seq: 4, more: false });
    expect(await pull(cookie, 3)).toEqual({ records: [['j:1', null]], seq: 4, more: false });
    expect(await pull(cookie, 4)).toEqual({ records: [], seq: 4, more: false });
  });

  it('never shows one person the records of another', async () => {
    const eva = await signUp('eva');
    const ada = await signUp('ada');
    await call('POST', '/api/records', { cookie: eva, body: [['b:1', '"mine"']] });
    expect(await pull(ada)).toEqual({ records: [], seq: 0, more: false });
  });

  it('sends a long history in pages', async () => {
    const cookie = await signUp();
    const body = Array.from({ length: 1200 }, (_, i) => [`b:${i}`, `"${i}"`]);
    expect(await (await call('POST', '/api/records', { cookie, body })).json()).toEqual({ from: 0, seq: 1200 });
    let after = 0;
    let more = true;
    const keys = new Set<string>();
    while (more) {
      const page = (await pull(cookie, after)) as { records: [string, string][]; seq: number; more: boolean };
      page.records.forEach(([key]) => keys.add(key));
      ({ seq: after, more } = page);
    }
    expect(keys.size).toBe(1200);
  });

  it.each([[{}], ['text'], [[1]], [[['a']]], [[['a', 5]]], [[[7, 'x']]], [null]])('refuses %j', async (body) => {
    const cookie = await signUp();
    expect((await call('POST', '/api/records', { cookie, body })).status).toBe(400);
    expect(await pull(cookie)).toMatchObject({ records: [], seq: 0 });
  });
});
