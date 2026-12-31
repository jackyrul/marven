import { useCallback, useMemo, useSyncExternalStore } from 'react';

import { createId } from '@/lib/id';
import { appStore } from '@/state/appStore';
import {
  applySession,
  buildBlock,
  createDefaultState,
  normalizeState,
  type Block,
  type Desire,
  type JournalEntryRecord,
  type NewBlock,
  type OnboardingPath,
  type PersistedState,
  type SessionInput,
  type Settings,
} from '@/state/model';

export * from '@/state/model';

type NewEntry = Pick<JournalEntryRecord, 'kind' | 'content' | 'methodId'>;
type NewDesire = Pick<Desire, 'title' | 'reasons' | 'belief' | 'feeling'>;

const patch = (change: (prev: PersistedState) => Partial<PersistedState>) =>
  appStore.update((prev) => ({ ...prev, ...change(prev) }));

const actions = {
  setCurrentIntention: (value: string) => patch(() => ({ currentIntention: value })),
  completeOnboarding: (path?: OnboardingPath) =>
    patch((prev) => ({ onboarding: { completed: true, path: path ?? prev.onboarding.path } })),

  createBlock: (input: NewBlock): Block => {
    const block = buildBlock(input, appStore.getSnapshot().state.currentIntention);
    patch((prev) => ({ blocks: [block, ...prev.blocks] }));
    return block;
  },
  updateBlock: (id: string, change: Partial<Pick<Block, 'title' | 'thought' | 'intensityCurrent' | 'status'>>) =>
    patch((prev) => ({
      blocks: prev.blocks.map((block) => (block.id === id ? { ...block, ...change, updatedAt: Date.now() } : block)),
    })),
  deleteBlock: (id: string) =>
    patch((prev) => ({
      blocks: prev.blocks.filter((block) => block.id !== id),
      sessions: prev.sessions.filter((session) => session.blockId !== id),
    })),
  saveSession: (input: SessionInput) => appStore.update((prev) => applySession(prev, input)),

  addJournalEntry: (input: NewEntry) => {
    const entry: JournalEntryRecord = { ...input, id: createId('j'), content: input.content.trim(), createdAt: Date.now() };
    patch((prev) => ({ journalEntries: [entry, ...prev.journalEntries] }));
  },
  deleteJournalEntry: (id: string) =>
    patch((prev) => ({ journalEntries: prev.journalEntries.filter((entry) => entry.id !== id) })),

  addDesire: (input: NewDesire): Desire => {
    const now = Date.now();
    const desire: Desire = { ...input, id: createId('d'), status: 'active', createdAt: now, updatedAt: now };
    patch((prev) => ({ desires: [desire, ...prev.desires], currentIntention: desire.title }));
    return desire;
  },
  updateDesire: (id: string, change: Partial<Pick<Desire, 'status'>>) =>
    patch((prev) => ({
      desires: prev.desires.map((desire) => (desire.id === id ? { ...desire, ...change, updatedAt: Date.now() } : desire)),
    })),
  deleteDesire: (id: string) => patch((prev) => ({ desires: prev.desires.filter((desire) => desire.id !== id) })),

  setLibraryCursor: (sphereId: string, index: number) =>
    patch((prev) => ({ libraryCursor: { ...prev.libraryCursor, [sphereId]: Math.max(0, index) } })),
  updateSettings: (change: Partial<Settings>) => patch((prev) => ({ settings: { ...prev.settings, ...change } })),

  exportState: () => JSON.stringify(appStore.getSnapshot().state, null, 2),
  /** Returns false and changes nothing when the file is not a Marven backup. */
  importState: (json: string): boolean => {
    try {
      const next = normalizeState(JSON.parse(json));
      // A copy from before the choice of language says nothing about it.
      if (next) appStore.update((prev) => ({ ...next, settings: { ...next.settings, language: next.settings.language ?? prev.settings.language } }));
      return next !== null;
    } catch {
      return false;
    }
  },
  /** Starting over is about the notes; the person still reads the same language. */
  resetState: () => patch((prev) => ({ ...createDefaultState(), settings: prev.settings })),
};

type AppStore = PersistedState & typeof actions & { getBlockById: (id: string) => Block | undefined };

export const useStoreSnapshot = () => useSyncExternalStore(appStore.subscribe, appStore.getSnapshot, appStore.getSnapshot);

export function useAppState(): AppStore {
  const { state } = useStoreSnapshot();
  const getBlockById = useCallback((id: string) => state.blocks.find((block) => block.id === id), [state.blocks]);
  return useMemo(() => ({ ...state, ...actions, getBlockById }), [state, getBlockById]);
}
