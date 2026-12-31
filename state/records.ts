/**
 * The whole state as small independent records, so that two devices can change different things and
 * keep both. Pure: tests/sync.test.ts covers it.
 */
import { createDefaultState, normalizeState, type PersistedState } from '@/state/model';

/** key → JSON. */
export type Records = Record<string, string>;
/** What travels to the server and back; null means deleted. */
export type Change = [key: string, value: string | null];

const LISTS = { b: 'blocks', s: 'sessions', j: 'journalEntries', d: 'desires' } as const;

// Records never change in place, so each one needs to be written out only once.
const written = new WeakMap<object, string>();
function write(item: object): string {
  const known = written.get(item);
  if (known) return known;
  const json = JSON.stringify(item);
  written.set(item, json);
  return json;
}

export function toRecords(state: PersistedState): Records {
  const records: Records = {
    intention: JSON.stringify(state.currentIntention),
    onboarding: JSON.stringify(state.onboarding),
  };
  for (const [name, value] of Object.entries(state.settings)) records[`set:${name}`] = JSON.stringify(value);
  for (const [sphere, index] of Object.entries(state.libraryCursor)) records[`c:${sphere}`] = JSON.stringify(index);
  for (const [prefix, list] of Object.entries(LISTS)) {
    for (const item of state[list]) records[`${prefix}:${item.id}`] = write(item);
  }
  return records;
}

const DEFAULTS = toRecords(createDefaultState());

type Listed = { id: string; createdAt: number };
const newestFirst = (a: Listed, b: Listed) => b.createdAt - a.createdAt || (a.id < b.id ? 1 : -1);

export function fromRecords(records: Records): PersistedState {
  const raw: Record<string, unknown> & { [K in (typeof LISTS)[keyof typeof LISTS]]: unknown[] } = {
    blocks: [],
    sessions: [],
    journalEntries: [],
    desires: [],
  };
  const settings: Record<string, unknown> = {};
  const libraryCursor: Record<string, unknown> = {};
  for (const [key, json] of Object.entries({ ...DEFAULTS, ...records })) {
    const value = JSON.parse(json) as unknown;
    const [, prefix, name] = /^(\w+):(.+)$/.exec(key) ?? [];
    if (key === 'intention') raw.currentIntention = value;
    else if (key === 'onboarding') raw.onboarding = value;
    else if (prefix === 'set') settings[name] = value;
    else if (prefix === 'c') libraryCursor[name] = value;
    else if (prefix in LISTS) raw[LISTS[prefix as keyof typeof LISTS]].push(value);
  }
  const state = normalizeState({ ...raw, settings, libraryCursor })!;
  for (const list of Object.values(LISTS)) (state[list] as Listed[]).sort(newestFirst);
  return state;
}

/** Written by a newer version of the app: this one cannot show it, so it must not delete it either. */
const isReadable = (key: string, json: string) => key in toRecords(fromRecords({ [key]: json }));

/** What this device changed since `synced`, the last known content of the server. */
export function localChanges(state: PersistedState, synced: Records): Change[] {
  const records = toRecords(state);
  const changes: Change[] = [];
  for (const [key, json] of Object.entries(records)) {
    if (json !== (synced[key] ?? DEFAULTS[key])) changes.push([key, json]);
  }
  for (const [key, json] of Object.entries(synced)) {
    if (!(key in records) && isReadable(key, json)) changes.push([key, null]);
  }
  return changes;
}

/** Takes in what other devices saved. Something also changed here stays as it is here, and is sent next. */
export function mergeRemote(state: PersistedState, synced: Records, changes: Change[]): PersistedState {
  const records = toRecords(state);
  let changed = false;
  for (const [key, value] of changes) {
    const touchedHere = records[key] !== (synced[key] ?? DEFAULTS[key]);
    if (touchedHere || records[key] === (value ?? undefined)) continue;
    changed = true;
    if (value === null) delete records[key];
    else records[key] = value;
  }
  return changed ? fromRecords(records) : state;
}

export function applyChanges(synced: Records, changes: Change[]): Records {
  const next = { ...synced };
  for (const [key, value] of changes) {
    if (value === null) delete next[key];
    else next[key] = value;
  }
  return next;
}
