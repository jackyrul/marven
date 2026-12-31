import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/cloud/api';
import { buildBlock, createDefaultState, type Block, type PersistedState } from '@/state/model';
import { fromRecords, localChanges, toRecords, type Change } from '@/state/records';
import { createStore } from '@/state/store';

const account = { id: 1, login: 'eva' };
const block = (title: string, createdAt = Date.now()): Block =>
  buildBlock({ title, emotion: 'Fear', body: '', thought: '', intensity: 7 }, 'rest', createdAt);
const add = (item: Block) => (state: PersistedState) => ({ ...state, blocks: [item, ...state.blocks] });
const titles = (state: PersistedState) => state.blocks.map((item) => item.title);

/** Behaves like worker/index.ts: one counter, one value per key, pages. */
function createServer(pageSize = 500) {
  const rows = new Map<string, { value: string | null; seq: number }>();
  const server = {
    seq: 0,
    online: true,
    status: 0,
    rows,
    pull: vi.fn(async (after: number) => {
      check();
      const fresh = [...rows].filter(([, row]) => row.seq > after).sort((a, b) => a[1].seq - b[1].seq);
      const page = fresh.slice(0, pageSize);
      return {
        records: page.map(([key, row]): Change => [key, row.value]),
        seq: page.at(-1)?.[1].seq ?? after,
        more: page.length === pageSize,
      };
    }),
    push: vi.fn(async (changes: Change[]) => {
      check();
      const from = server.seq;
      for (const [key, value] of changes) rows.set(key, { value, seq: (server.seq += 1) });
      return { from, seq: server.seq };
    }),
    logOut: vi.fn(async () => {
      check();
      return {};
    }),
  };
  const check = () => {
    if (!server.online) throw new ApiError('offline');
    if (server.status) throw new ApiError('session', server.status);
  };
  return server;
}

async function createPhone(server: ReturnType<typeof createServer>, signIn = true) {
  const files = new Map<string, unknown>();
  const open = async () => {
    const store = createStore({
      disk: {
        read: async (key) => files.get(key) ?? null,
        write: async (key, value) => Boolean(files.set(key, structuredClone(value))),
      },
      cloud: server,
    });
    await store.load();
    return store;
  };
  const store = await open();
  if (signIn) await store.signIn(account);
  return { store, reopen: open, state: () => store.getSnapshot().state };
}

describe('records', () => {
  it('describe the whole state and bring it back', () => {
    const state: PersistedState = {
      ...createDefaultState(),
      currentIntention: 'To rest',
      onboarding: { completed: true, path: 'release' },
      blocks: [block('second', 2000), block('first', 1000)],
      journalEntries: [{ id: 'j-1', kind: 'insight', content: 'тихо', createdAt: 5 }],
      libraryCursor: { money: 12 },
      settings: { track: 'v1', language: 'ru' },
    };
    expect(fromRecords(toRecords(state))).toEqual(JSON.parse(JSON.stringify(state)));
  });

  it('treat an untouched state as nothing to send', () => {
    expect(localChanges(createDefaultState(), {})).toEqual([]);
  });

  it('never delete what a newer version of the app wrote', () => {
    expect(localChanges(createDefaultState(), { 'x:1': '{"id":"x"}', 'b:odd': '{"id":"odd"}', 'set:sound': '"rain"' })).toEqual([]);
  });
});

describe('sync', () => {
  it('shows on a new phone everything saved on the old one', async () => {
    const server = createServer(3);
    const old = await createPhone(server);
    for (let i = 0; i < 10; i += 1) old.store.update(add(block(`b${i}`, 1000 + i)));
    old.store.update((state) => ({ ...state, onboarding: { completed: true, path: 'clear' } }));
    expect(await old.store.syncNow()).toBe(true);

    const fresh = await createPhone(server);
    expect(fresh.state()).toEqual(old.state());
    expect(fresh.store.getSnapshot()).toMatchObject({ phase: 'ready', sync: 'saved' });
  });

  it('keeps what two phones wrote apart from each other', async () => {
    const server = createServer();
    const a = await createPhone(server);
    const b = await createPhone(server);
    a.store.update(add(block('from a', 1000)));
    b.store.update(add(block('from b', 2000)));
    await a.store.syncNow();
    await b.store.syncNow();
    await a.store.syncNow();
    expect(titles(a.state())).toEqual(['from b', 'from a']);
    expect(titles(b.state())).toEqual(['from b', 'from a']);
  });

  it('works offline, survives closing the app, and sends everything later', async () => {
    const server = createServer();
    const phone = await createPhone(server);
    server.online = false;
    phone.store.update(add(block('written on a plane')));
    expect(await phone.store.syncNow()).toBe(false);
    expect(phone.store.getSnapshot()).toMatchObject({ phase: 'ready', sync: 'waiting' });

    const reopened = await phone.reopen();
    expect(titles(reopened.getSnapshot().state)).toEqual(['written on a plane']);
    server.online = true;
    expect(await reopened.syncNow()).toBe(true);
    expect(titles((await createPhone(server)).state())).toEqual(['written on a plane']);
  });

  it('carries deletions over', async () => {
    const server = createServer();
    const a = await createPhone(server);
    a.store.update(add(block('gone')));
    await a.store.syncNow();
    const b = await createPhone(server);
    expect(titles(b.state())).toEqual(['gone']);
    b.store.update((state) => ({ ...state, blocks: [] }));
    await b.store.syncNow();
    await a.store.syncNow();
    expect(titles(a.state())).toEqual([]);
  });

  it('does not lose what is typed while a sync is running', async () => {
    const server = createServer();
    const phone = await createPhone(server);
    phone.store.update(add(block('one')));
    const running = phone.store.syncNow();
    phone.store.update(add(block('two')));
    await running;
    await phone.store.syncNow();
    expect(server.rows.size).toBe(2);
    expect(titles(phone.state())).toHaveLength(2);
  });

  it('sends nothing when nothing changed', async () => {
    const server = createServer();
    const phone = await createPhone(server);
    phone.store.update(add(block('one')));
    await phone.store.syncNow();
    server.push.mockClear();
    await phone.store.syncNow();
    await (await phone.reopen()).syncNow();
    expect(server.push).not.toHaveBeenCalled();
  });

  it('splits a large restored copy into several requests', async () => {
    const server = createServer();
    const phone = await createPhone(server);
    const blocks = Array.from({ length: 1300 }, (_, i) => block(`b${i}`, i));
    phone.store.update((state) => ({ ...state, blocks }));
    expect(await phone.store.syncNow()).toBe(true);
    expect(server.push).toHaveBeenCalledTimes(3);
    expect((await createPhone(server)).state().blocks).toHaveLength(1300);
  });
});

describe('account', () => {
  it('asks to sign in before showing anything', async () => {
    const phone = await createPhone(createServer(), false);
    expect(phone.store.getSnapshot().phase).toBe('signed-out');
  });

  it('keeps unsent notes when the session ends and the same person returns', async () => {
    const server = createServer();
    const phone = await createPhone(server);
    server.status = 401;
    phone.store.update(add(block('unsent')));
    await phone.store.syncNow();
    expect(phone.store.getSnapshot().phase).toBe('signed-out');
    server.status = 0;
    await phone.store.signIn(account);
    expect(phone.store.getSnapshot()).toMatchObject({ phase: 'ready', sync: 'saved' });
    expect(server.rows.size).toBe(1);
  });

  it('shows another person nothing of the previous one', async () => {
    const server = createServer();
    const phone = await createPhone(server);
    phone.store.update(add(block('private')));
    await phone.store.syncNow();
    server.rows.clear();
    await phone.store.signIn({ id: 2, login: 'ada' });
    expect(phone.state()).toEqual(createDefaultState());
  });

  it('logs out only when everything is safe on the server', async () => {
    const server = createServer();
    const phone = await createPhone(server);
    phone.store.update(add(block('important')));
    server.online = false;
    await expect(phone.store.signOut()).rejects.toThrow('unsaved');
    expect(titles(phone.state())).toEqual(['important']);
    server.online = true;
    await phone.store.signOut();
    expect(phone.store.getSnapshot()).toMatchObject({ phase: 'signed-out', account: null });
    expect((await phone.reopen()).getSnapshot().state).toEqual(createDefaultState());
    expect(server.rows.size).toBe(1);
  });

  it('opens notes saved by builds without an account', async () => {
    const state = add(block('old'))(createDefaultState());
    const store = createStore({ disk: { read: async () => state, write: async () => true }, cloud: null });
    await store.load();
    expect(store.getSnapshot().phase).toBe('ready');
    expect(titles(store.getSnapshot().state)).toEqual(['old']);
  });
});
