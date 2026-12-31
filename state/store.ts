/**
 * The one copy of the person's data that the app works with. It is kept on the phone, so everything
 * works offline, and follows the account: changes go to the server and come from other devices.
 * No React here; tests/sync.test.ts runs several "phones" against one server.
 */
import { ApiError, type Account, type cloud as CloudApi } from '@/lib/cloud/api';
import { createDefaultState, normalizeState, type PersistedState } from '@/state/model';
import { applyChanges, localChanges, mergeRemote, type Change, type Records } from '@/state/records';

const STORAGE_KEY = 'marven.app-state.v1';
const SYNC_DELAY = 1_000;
const RETRY_DELAY = 30_000;
const CHUNK_RECORDS = 500;
const CHUNK_CHARS = 400_000;

/** Saved as one value, so the data and its place in the history can never drift apart. */
type Saved = {
  account: Account | null;
  state: PersistedState;
  /** What the server has, as far as this device knows. */
  synced: Records;
  seq: number;
  /** The whole account has been downloaded at least once. */
  complete: boolean;
};

export type Snapshot = {
  state: PersistedState;
  account: Account | null;
  phase: 'loading' | 'signed-out' | 'connecting' | 'ready';
  /** "waiting": changes are safe on the phone, but the server could not be reached yet. */
  sync: 'saved' | 'saving' | 'waiting';
  /** False when the phone refused to save, so the UI can say so instead of losing data silently. */
  storageOk: boolean;
};

type Disk = { read: (key: string) => Promise<unknown>; write: (key: string, value: unknown) => Promise<boolean> };
type Cloud = Pick<typeof CloudApi, 'pull' | 'push' | 'logOut'>;

const empty = (): Saved => ({ account: null, state: createDefaultState(), synced: {}, seq: 0, complete: false });

function restore(value: unknown): Saved {
  const saved = (typeof value === 'object' && value !== null ? value : {}) as Partial<Saved>;
  // Builds without an account stored the bare state.
  const state = normalizeState('state' in saved ? saved.state : value);
  if (!state) return empty();
  return {
    account: saved.account ?? null,
    state,
    synced: saved.synced ?? {},
    seq: saved.seq ?? 0,
    complete: saved.complete ?? false,
  };
}

function* chunks(changes: Change[]): Generator<Change[]> {
  let chunk: Change[] = [];
  let size = 0;
  for (const change of changes) {
    const length = change[0].length + (change[1]?.length ?? 0);
    if (chunk.length === CHUNK_RECORDS || (chunk.length > 0 && size + length > CHUNK_CHARS)) {
      yield chunk;
      chunk = [];
      size = 0;
    }
    chunk.push(change);
    size += length;
  }
  if (chunk.length > 0) yield chunk;
}

/** Without a cloud (the native build) everything simply stays on the device. */
export function createStore({ disk, cloud }: { disk: Disk; cloud: Cloud | null }) {
  let saved = empty();
  let loaded = false;
  let signedOut = false;
  let sync: Snapshot['sync'] = 'saved';
  let storageOk = true;
  let snapshot = read();
  const listeners = new Set<() => void>();

  function read(): Snapshot {
    const phase = !loaded
      ? 'loading'
      : !cloud
        ? 'ready'
        : !saved.account || signedOut
          ? 'signed-out'
          : saved.complete
            ? 'ready'
            : 'connecting';
    return { state: saved.state, account: saved.account, phase, sync, storageOk };
  }

  function publish() {
    snapshot = read();
    listeners.forEach((listener) => listener());
  }

  let writing: Promise<void> | null = null;
  let writeAgain = false;
  function persist(): Promise<void> {
    writeAgain = true;
    writing ??= (async () => {
      while (writeAgain) {
        writeAgain = false;
        const ok = await disk.write(STORAGE_KEY, saved);
        if (ok !== storageOk) {
          storageOk = ok;
          publish();
        }
      }
      writing = null;
    })();
    return writing;
  }

  function change(next: Partial<Saved>) {
    saved = { ...saved, ...next };
    publish();
    void persist();
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  function schedule(delay: number) {
    if (!cloud || !saved.account || signedOut) return;
    clearTimeout(timer);
    timer = setTimeout(() => void syncNow(), delay);
  }

  async function exchange(api: Cloud, account: Account) {
    const current = () => saved.account?.id === account.id;
    for (let more = true; more && current(); ) {
      const page = await api.pull(saved.seq);
      if (!current()) return;
      more = page.more;
      change({
        state: mergeRemote(saved.state, saved.synced, page.records),
        synced: applyChanges(saved.synced, page.records),
        seq: page.seq,
        complete: saved.complete || !page.more,
      });
    }
    for (const chunk of chunks(localChanges(saved.state, saved.synced))) {
      const { from, seq } = await api.push(chunk);
      if (!current()) return;
      // If another device got in between, the next pull brings its records.
      change({ synced: applyChanges(saved.synced, chunk), seq: from === saved.seq ? seq : saved.seq });
    }
  }

  let running: Promise<boolean> | null = null;
  let runAgain = false;
  /** Resolves to true when the server has everything this phone has. */
  function syncNow(): Promise<boolean> {
    if (!cloud || !saved.account || signedOut) return Promise.resolve(false);
    clearTimeout(timer);
    runAgain = true;
    running ??= (async () => {
      let ok = true;
      sync = 'saving';
      publish();
      try {
        while (runAgain && saved.account) {
          runAgain = false;
          await exchange(cloud, saved.account);
        }
        sync = 'saved';
      } catch (error) {
        ok = false;
        sync = 'waiting';
        if (error instanceof ApiError && error.status === 401) signedOut = true;
        else schedule(RETRY_DELAY);
      }
      running = null;
      runAgain = false;
      publish();
      return ok;
    })();
    return running;
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    async load() {
      saved = restore(await disk.read(STORAGE_KEY));
      loaded = true;
      publish();
      await syncNow();
    },
    update(edit: (state: PersistedState) => PersistedState) {
      const state = edit(saved.state);
      if (state === saved.state) return;
      if (cloud && saved.account) sync = 'saving';
      change({ state });
      schedule(SYNC_DELAY);
    },
    syncNow,
    /** The same person signing in again keeps what this phone has not sent yet. */
    signIn(account: Account): Promise<boolean> {
      signedOut = false;
      change({ ...(saved.account?.id === account.id ? {} : empty()), account });
      return syncNow();
    },
    /** Removes everything from this phone, but only once the server has it. */
    async signOut() {
      if (!cloud) return;
      while (localChanges(saved.state, saved.synced).length > 0 || running) {
        if (!(await syncNow())) throw new ApiError('unsaved');
      }
      await cloud.logOut();
      clearTimeout(timer);
      change(empty());
      await writing;
    },
  };
}
