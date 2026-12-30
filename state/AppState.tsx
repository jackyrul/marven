import type { PropsWithChildren } from 'react';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';

import { createId } from '@/lib/id';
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
import { readStoredJson, readStoredJsonWebSync, writeStoredJson } from '@/state/storage';

export * from '@/state/model';

const STORAGE_KEY = 'marven.app-state.v1';

type AppStore = PersistedState & {
  hasHydrated: boolean;
  /** False when the device refused to save, so the UI can say so instead of losing data silently. */
  storageOk: boolean;
  setCurrentIntention: (value: string) => void;
  completeOnboarding: (path?: OnboardingPath) => void;
  createBlock: (input: NewBlock) => Block;
  updateBlock: (id: string, patch: Partial<Pick<Block, 'title' | 'thought' | 'intensityCurrent' | 'status'>>) => void;
  deleteBlock: (id: string) => void;
  getBlockById: (id: string) => Block | undefined;
  saveSession: (input: SessionInput) => void;
  addJournalEntry: (input: Pick<JournalEntryRecord, 'kind' | 'content' | 'methodId'>) => void;
  deleteJournalEntry: (id: string) => void;
  addDesire: (input: Pick<Desire, 'title' | 'reasons' | 'belief' | 'feeling'>) => Desire;
  updateDesire: (id: string, patch: Partial<Pick<Desire, 'status'>>) => void;
  deleteDesire: (id: string) => void;
  setLibraryCursor: (sphereId: string, index: number) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  exportState: () => string;
  /** Returns false and changes nothing when the file is not a Marven backup. */
  importState: (json: string) => boolean;
  resetState: () => void;
};

const AppStateContext = createContext<AppStore | null>(null);

function loadInitialState(): PersistedState {
  return normalizeState(readStoredJsonWebSync(STORAGE_KEY)) ?? createDefaultState();
}

export function AppStateProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [hasHydrated, setHasHydrated] = useState(Platform.OS === 'web');
  const [storageOk, setStorageOk] = useState(true);
  // Lets actions read the latest state without being recreated on every change.
  const latest = useRef(state);
  latest.current = state;

  useEffect(() => {
    if (hasHydrated) return;
    let mounted = true;
    void readStoredJson(STORAGE_KEY).then((stored) => {
      if (!mounted) return;
      setState(normalizeState(stored) ?? createDefaultState());
      setHasHydrated(true);
    });
    return () => {
      mounted = false;
    };
  }, [hasHydrated]);

  useEffect(() => {
    if (hasHydrated) void writeStoredJson(STORAGE_KEY, state).then(setStorageOk);
  }, [hasHydrated, state]);

  const actions = useMemo(() => {
    const patch = (change: (prev: PersistedState) => Partial<PersistedState>) =>
      setState((prev) => ({ ...prev, ...change(prev) }));

    return {
      setCurrentIntention: (value: string) => patch(() => ({ currentIntention: value })),
      completeOnboarding: (path?: OnboardingPath) =>
        patch((prev) => ({ onboarding: { completed: true, path: path ?? prev.onboarding.path } })),

      createBlock: (input: NewBlock) => {
        const block = buildBlock(input, latest.current.currentIntention);
        patch((prev) => ({ blocks: [block, ...prev.blocks] }));
        return block;
      },
      updateBlock: (id: string, change: Partial<Block>) =>
        patch((prev) => ({
          blocks: prev.blocks.map((block) =>
            block.id === id ? { ...block, ...change, updatedAt: Date.now() } : block
          ),
        })),
      deleteBlock: (id: string) =>
        patch((prev) => ({
          blocks: prev.blocks.filter((block) => block.id !== id),
          sessions: prev.sessions.filter((session) => session.blockId !== id),
        })),
      saveSession: (input: SessionInput) => setState((prev) => applySession(prev, input)),

      addJournalEntry: (input: Pick<JournalEntryRecord, 'kind' | 'content' | 'methodId'>) =>
        patch((prev) => ({
          journalEntries: [
            { ...input, id: createId('j'), content: input.content.trim(), createdAt: Date.now() },
            ...prev.journalEntries,
          ],
        })),
      deleteJournalEntry: (id: string) =>
        patch((prev) => ({ journalEntries: prev.journalEntries.filter((entry) => entry.id !== id) })),

      addDesire: (input: Pick<Desire, 'title' | 'reasons' | 'belief' | 'feeling'>) => {
        const now = Date.now();
        const desire: Desire = { ...input, id: createId('d'), status: 'active', createdAt: now, updatedAt: now };
        patch((prev) => ({ desires: [desire, ...prev.desires], currentIntention: desire.title }));
        return desire;
      },
      updateDesire: (id: string, change: Partial<Desire>) =>
        patch((prev) => ({
          desires: prev.desires.map((desire) =>
            desire.id === id ? { ...desire, ...change, updatedAt: Date.now() } : desire
          ),
        })),
      deleteDesire: (id: string) =>
        patch((prev) => ({ desires: prev.desires.filter((desire) => desire.id !== id) })),

      setLibraryCursor: (sphereId: string, index: number) =>
        patch((prev) => ({ libraryCursor: { ...prev.libraryCursor, [sphereId]: Math.max(0, index) } })),
      updateSettings: (change: Partial<Settings>) =>
        patch((prev) => ({ settings: { ...prev.settings, ...change } })),

      exportState: () => JSON.stringify(latest.current, null, 2),
      importState: (json: string) => {
        try {
          const next = normalizeState(JSON.parse(json));
          if (!next) return false;
          setState(next);
          return true;
        } catch {
          return false;
        }
      },
      resetState: () => setState(createDefaultState()),
    };
  }, []);

  const getBlockById = useCallback((id: string) => state.blocks.find((block) => block.id === id), [state.blocks]);

  const store = useMemo<AppStore>(
    () => ({ ...state, ...actions, hasHydrated, storageOk, getBlockById }),
    [state, actions, hasHydrated, storageOk, getBlockById]
  );

  return <AppStateContext.Provider value={store}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStore {
  const store = useContext(AppStateContext);
  if (!store) throw new Error('useAppState must be used inside AppStateProvider');
  return store;
}
