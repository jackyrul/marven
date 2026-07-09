import type { PropsWithChildren } from 'react';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

import { readStoredJson, readStoredJsonWebSync, writeStoredJson } from '@/state/storage';

export type BlockStatus = 'Active' | 'Softened' | 'Released';

export type BlockSource = 'feeling' | 'library' | 'secondary_gain' | 'daily';

export type Block = {
  id: string;
  title: string;
  emotion: string;
  body: string;
  thought: string;
  intensityInitial: number;
  intensityCurrent: number;
  status: BlockStatus;
  linkedDesire: string;
  source?: BlockSource;
  libraryProgramId?: string;
  createdAt: number;
  updatedAt: number;
};

export type OnboardingPath = 'clear' | 'discover' | 'release';

export type OnboardingState = {
  completed: boolean;
  path: OnboardingPath | null;
};

export type MetaTrackSessionRecord = {
  id: string;
  blockId: string;
  beforeIntensity: number;
  afterIntensity: number;
  result: 'dissolved' | 'softened' | 'changed' | 'still_strong';
  focusType: 'Emotion' | 'Body' | 'Thought' | 'Image' | 'Situation' | 'Person';
  durationSeconds: number;
  createdAt: number;
};

export type JournalEntryKind = 'emotional_release' | 'intention' | 'practice_note' | 'insight' | 'segment' | 'workshop';

export type JournalEntryRecord = {
  id: string;
  kind: JournalEntryKind;
  content: string;
  createdAt: number;
};

export type DailyPlanPractice = {
  id: string;
  title: string;
  durationMinutes: number;
  category: 'intention' | 'emotional_release' | 'body_awareness' | 'workshop';
  completed: boolean;
};

export type DailyPlanRecord = {
  id: string;
  date: string;
  intention: string;
  practices: DailyPlanPractice[];
};

type AppStore = {
  currentIntention: string;
  setCurrentIntention: (value: string) => void;
  onboarding: OnboardingState;
  completeOnboarding: (path?: OnboardingPath) => void;
  hasHydrated: boolean;
  blocks: Block[];
  sessions: MetaTrackSessionRecord[];
  journalEntries: JournalEntryRecord[];
  dailyPlan: DailyPlanRecord;
  createBlock: (input: {
    emotion: string;
    body: string;
    thought: string;
    intensity: number;
    linkedDesire?: string;
    title?: string;
    source?: BlockSource;
    libraryProgramId?: string;
  }) => Block;
  updateBlockResult: (input: {
    blockId: string;
    afterIntensity: number;
    selectedResult?: string;
  }) => Block | null;
  addSession: (input: Omit<MetaTrackSessionRecord, 'id' | 'createdAt'> & { id?: string }) => MetaTrackSessionRecord;
  getSessionsByBlockId: (blockId: string) => MetaTrackSessionRecord[];
  addJournalEntry: (input: Omit<JournalEntryRecord, 'id' | 'createdAt'> & { id?: string }) => JournalEntryRecord;
  setDailyPlan: (value: DailyPlanRecord) => void;
  getBlockById: (id: string) => Block | undefined;
  activeBlock: Block | null;
};

type PersistedState = {
  currentIntention: string;
  onboarding: OnboardingState;
  blocks: Block[];
  sessions: MetaTrackSessionRecord[];
  journalEntries: JournalEntryRecord[];
  dailyPlan: DailyPlanRecord;
};

export const DEFAULT_INTENTION = 'I want to know what I truly want';

const STORAGE_KEY = 'marven.app-state.v1';
const BLOCK_SOURCES: ReadonlyArray<BlockSource> = ['feeling', 'library', 'secondary_gain', 'daily'];
const ONBOARDING_PATHS: ReadonlyArray<OnboardingPath> = ['clear', 'discover', 'release'];
const BLOCK_STATUSES: ReadonlyArray<BlockStatus> = ['Active', 'Softened', 'Released'];
const SESSION_RESULTS: ReadonlyArray<MetaTrackSessionRecord['result']> = [
  'dissolved',
  'softened',
  'changed',
  'still_strong',
];
const FOCUS_TYPES: ReadonlyArray<MetaTrackSessionRecord['focusType']> = [
  'Emotion',
  'Body',
  'Thought',
  'Image',
  'Situation',
  'Person',
];
const JOURNAL_KINDS: ReadonlyArray<JournalEntryKind> = [
  'emotional_release',
  'intention',
  'practice_note',
  'insight',
  'segment',
  'workshop',
];
const PLAN_CATEGORIES: ReadonlyArray<DailyPlanPractice['category']> = [
  'intention',
  'emotional_release',
  'body_awareness',
  'workshop',
];

function createDefaultDailyPlan(intention: string): DailyPlanRecord {
  return {
    id: 'plan-today',
    date: new Date().toISOString().slice(0, 10),
    intention,
    practices: [
      { id: 'p-segment', title: 'Morning Segmentation', durationMinutes: 3, category: 'intention', completed: false },
      { id: 'p-release', title: 'MetaTrack Release', durationMinutes: 10, category: 'emotional_release', completed: false },
      { id: 'p-workshop', title: 'Evening Workshop', durationMinutes: 15, category: 'workshop', completed: false },
    ],
  };
}

const defaultState: PersistedState = {
  currentIntention: DEFAULT_INTENTION,
  onboarding: { completed: false, path: null },
  blocks: [
    {
      id: 'b-anxiety-chest',
      title: 'Anxiety in chest',
      emotion: 'Anxiety',
      body: 'Chest',
      thought: "I'm afraid I won't figure it out.",
      intensityInitial: 8,
      intensityCurrent: 3,
      status: 'Softened',
      linkedDesire: 'I want to know what I truly want',
      createdAt: Date.now() - 1000 * 60 * 60 * 10,
      updatedAt: Date.now() - 1000 * 60 * 20,
    },
    {
      id: 'b-fear-truth',
      title: 'Fear of speaking truth',
      emotion: 'Fear',
      body: 'Throat',
      thought: "If I speak honestly, I'll lose connection.",
      intensityInitial: 9,
      intensityCurrent: 9,
      status: 'Active',
      linkedDesire: 'I want to express my truth with calm confidence',
      createdAt: Date.now() - 1000 * 60 * 60 * 26,
      updatedAt: Date.now() - 1000 * 60 * 60 * 2,
    },
  ],
  sessions: [
    {
      id: 's-b-anxiety-chest-1',
      blockId: 'b-anxiety-chest',
      beforeIntensity: 8,
      afterIntensity: 3,
      result: 'softened',
      focusType: 'Body',
      durationSeconds: 600,
      createdAt: Date.now() - 1000 * 60 * 20,
    },
  ],
  journalEntries: [
    {
      id: 'j-seed-1',
      kind: 'emotional_release',
      content: 'I noticed the pressure in my chest softened after naming what I was holding.',
      createdAt: Date.now() - 1000 * 60 * 40,
    },
    {
      id: 'j-seed-2',
      kind: 'intention',
      content: 'For this afternoon segment, I choose calm focus and one clear step at a time.',
      createdAt: Date.now() - 1000 * 60 * 60 * 18,
    },
  ],
  dailyPlan: createDefaultDailyPlan('I want to know what I truly want'),
};

const AppStateContext = createContext<AppStore | null>(null);

const globalStore = globalThis as typeof globalThis & {
  __MARVEN_APP_STATE__?: PersistedState;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isBlockStatus(value: unknown): value is BlockStatus {
  return typeof value === 'string' && BLOCK_STATUSES.includes(value as BlockStatus);
}

function isBlockSource(value: unknown): value is BlockSource {
  return typeof value === 'string' && BLOCK_SOURCES.includes(value as BlockSource);
}

function isValidOnboarding(value: unknown): value is OnboardingState {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.completed === 'boolean' &&
    (value.path === null || (typeof value.path === 'string' && ONBOARDING_PATHS.includes(value.path as OnboardingPath)))
  );
}

function isSessionResult(value: unknown): value is MetaTrackSessionRecord['result'] {
  return typeof value === 'string' && SESSION_RESULTS.includes(value as MetaTrackSessionRecord['result']);
}

function isFocusType(value: unknown): value is MetaTrackSessionRecord['focusType'] {
  return typeof value === 'string' && FOCUS_TYPES.includes(value as MetaTrackSessionRecord['focusType']);
}

function isJournalKind(value: unknown): value is JournalEntryKind {
  return typeof value === 'string' && JOURNAL_KINDS.includes(value as JournalEntryKind);
}

function isPlanCategory(value: unknown): value is DailyPlanPractice['category'] {
  return typeof value === 'string' && PLAN_CATEGORIES.includes(value as DailyPlanPractice['category']);
}

function isValidBlock(value: unknown): value is Block {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.emotion === 'string' &&
    typeof value.body === 'string' &&
    typeof value.thought === 'string' &&
    typeof value.intensityInitial === 'number' &&
    Number.isFinite(value.intensityInitial) &&
    typeof value.intensityCurrent === 'number' &&
    Number.isFinite(value.intensityCurrent) &&
    isBlockStatus(value.status) &&
    typeof value.linkedDesire === 'string' &&
    (value.source === undefined || isBlockSource(value.source)) &&
    (value.libraryProgramId === undefined || typeof value.libraryProgramId === 'string') &&
    typeof value.createdAt === 'number' &&
    Number.isFinite(value.createdAt) &&
    typeof value.updatedAt === 'number' &&
    Number.isFinite(value.updatedAt)
  );
}

function isValidSession(value: unknown): value is MetaTrackSessionRecord {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.blockId === 'string' &&
    typeof value.beforeIntensity === 'number' &&
    Number.isFinite(value.beforeIntensity) &&
    typeof value.afterIntensity === 'number' &&
    Number.isFinite(value.afterIntensity) &&
    isSessionResult(value.result) &&
    isFocusType(value.focusType) &&
    typeof value.durationSeconds === 'number' &&
    Number.isFinite(value.durationSeconds) &&
    typeof value.createdAt === 'number' &&
    Number.isFinite(value.createdAt)
  );
}

function isValidJournalEntry(value: unknown): value is JournalEntryRecord {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    isJournalKind(value.kind) &&
    typeof value.content === 'string' &&
    typeof value.createdAt === 'number' &&
    Number.isFinite(value.createdAt)
  );
}

function isValidDailyPlanPractice(value: unknown): value is DailyPlanPractice {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.durationMinutes === 'number' &&
    Number.isFinite(value.durationMinutes) &&
    isPlanCategory(value.category) &&
    typeof value.completed === 'boolean'
  );
}

function isValidDailyPlan(value: unknown): value is DailyPlanRecord {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    typeof value.date === 'string' &&
    typeof value.intention === 'string' &&
    Array.isArray(value.practices) &&
    value.practices.every((practice) => isValidDailyPlanPractice(practice))
  );
}

function isValidPersistedState(value: unknown): value is PersistedState {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.currentIntention === 'string' &&
    isValidOnboarding(value.onboarding) &&
    Array.isArray(value.blocks) &&
    value.blocks.every((block) => isValidBlock(block)) &&
    Array.isArray(value.sessions) &&
    value.sessions.every((session) => isValidSession(session)) &&
    Array.isArray(value.journalEntries) &&
    value.journalEntries.every((entry) => isValidJournalEntry(entry)) &&
    isValidDailyPlan(value.dailyPlan)
  );
}

function normalizePersistedState(value: unknown): PersistedState | null {
  if (isValidPersistedState(value)) {
    return value;
  }

  if (!isRecord(value)) {
    return null;
  }

  const legacyIntention = typeof value.currentIntention === 'string' ? value.currentIntention : null;
  const legacyBlocks = Array.isArray(value.blocks) ? value.blocks.filter((block) => isValidBlock(block)) : null;
  if (!legacyIntention || !legacyBlocks) {
    return null;
  }

  return {
    currentIntention: legacyIntention,
    // Persisted data predating the onboarding flag means the user already got past onboarding.
    onboarding: isValidOnboarding(value.onboarding) ? value.onboarding : { completed: true, path: null },
    blocks: legacyBlocks,
    sessions: Array.isArray(value.sessions) ? value.sessions.filter((session) => isValidSession(session)) : [],
    journalEntries: Array.isArray(value.journalEntries)
      ? value.journalEntries.filter((entry) => isValidJournalEntry(entry))
      : [],
    dailyPlan: isValidDailyPlan(value.dailyPlan) ? value.dailyPlan : createDefaultDailyPlan(legacyIntention),
  };
}

function loadInitialState(): PersistedState {
  const normalizedGlobalState = normalizePersistedState(globalStore.__MARVEN_APP_STATE__);
  if (normalizedGlobalState) {
    globalStore.__MARVEN_APP_STATE__ = normalizedGlobalState;
    return normalizedGlobalState;
  }

  if (Platform.OS === 'web') {
    const parsed = readStoredJsonWebSync(STORAGE_KEY);
    const normalized = normalizePersistedState(parsed);
    if (normalized) {
      return normalized;
    }
  }

  return defaultState;
}

export function AppStateProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [hasHydrated, setHasHydrated] = useState<boolean>(
    () => Boolean(normalizePersistedState(globalStore.__MARVEN_APP_STATE__)) || Platform.OS === 'web'
  );

  useEffect(() => {
    if (hasHydrated) {
      return;
    }

    let isMounted = true;

    const hydrate = async () => {
      const parsed = await readStoredJson(STORAGE_KEY);
      if (!isMounted) {
        return;
      }

      setState(normalizePersistedState(parsed) ?? defaultState);
      setHasHydrated(true);
    };

    void hydrate();

    return () => {
      isMounted = false;
    };
  }, [hasHydrated]);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    globalStore.__MARVEN_APP_STATE__ = state;
    void writeStoredJson(STORAGE_KEY, state);
  }, [hasHydrated, state]);

  const value = useMemo<AppStore>(() => {
    const createBlock: AppStore['createBlock'] = (input) => {
      const now = Date.now();
      const safeIntensity = Math.max(1, Math.min(10, input.intensity));
      const nextBlock: Block = {
        id: `b-${now.toString(36)}`,
        title: input.title?.trim() || `${input.emotion} in ${input.body.toLowerCase()}`,
        emotion: input.emotion,
        body: input.body,
        thought: input.thought.trim(),
        intensityInitial: safeIntensity,
        intensityCurrent: safeIntensity,
        status: 'Active',
        linkedDesire: input.linkedDesire ?? state.currentIntention,
        source: input.source ?? 'feeling',
        libraryProgramId: input.libraryProgramId,
        createdAt: now,
        updatedAt: now,
      };

      setState((prev) => ({
        ...prev,
        blocks: [nextBlock, ...prev.blocks],
      }));
      return nextBlock;
    };

    const updateBlockResult: AppStore['updateBlockResult'] = ({
      blockId,
      afterIntensity,
      selectedResult,
    }) => {
      const safeAfter = Math.max(0, Math.min(10, afterIntensity));
      let updatedBlock: Block | null = null;

      setState((prev) => {
        const nextBlocks = prev.blocks.map((block) => {
          if (block.id !== blockId) return block;

          // Intensity is the source of truth; a "dissolved" claim with remaining
          // intensity above 1 only counts as Softened.
          let nextStatus: BlockStatus = 'Active';
          if (safeAfter <= 1) {
            nextStatus = 'Released';
          } else if (
            safeAfter < block.intensityCurrent ||
            selectedResult === 'It dissolved' ||
            selectedResult === 'It softened'
          ) {
            nextStatus = 'Softened';
          }

          const next = {
            ...block,
            intensityCurrent: safeAfter,
            status: nextStatus,
            updatedAt: Date.now(),
          };
          updatedBlock = next;
          return next;
        });

        return {
          ...prev,
          blocks: nextBlocks,
        };
      });

      return updatedBlock;
    };

    const addSession: AppStore['addSession'] = (input) => {
      const nextSession: MetaTrackSessionRecord = {
        id: input.id ?? `s-${Date.now().toString(36)}`,
        blockId: input.blockId,
        beforeIntensity: Math.max(1, Math.min(10, input.beforeIntensity)),
        afterIntensity: Math.max(0, Math.min(10, input.afterIntensity)),
        result: input.result,
        focusType: input.focusType,
        durationSeconds: Math.max(0, Math.round(input.durationSeconds)),
        createdAt: Date.now(),
      };

      setState((prev) => {
        const nextSessions = [nextSession, ...prev.sessions.filter((item) => item.id !== nextSession.id)];
        return {
          ...prev,
          sessions: nextSessions,
        };
      });

      return nextSession;
    };

    const getSessionsByBlockId: AppStore['getSessionsByBlockId'] = (blockId) =>
      state.sessions
        .filter((session) => session.blockId === blockId)
        .sort((a, b) => b.createdAt - a.createdAt);

    const addJournalEntry: AppStore['addJournalEntry'] = (input) => {
      const nextEntry: JournalEntryRecord = {
        id: input.id ?? `j-${Date.now().toString(36)}`,
        kind: input.kind,
        content: input.content.trim(),
        createdAt: Date.now(),
      };

      setState((prev) => ({
        ...prev,
        journalEntries: [nextEntry, ...prev.journalEntries],
      }));
      return nextEntry;
    };

    const setDailyPlan: AppStore['setDailyPlan'] = (value) => {
      setState((prev) => ({
        ...prev,
        dailyPlan: value,
      }));
    };

    const getBlockById: AppStore['getBlockById'] = (id) => state.blocks.find((item) => item.id === id);

    const activeBlock =
      [...state.blocks]
        .filter((block) => block.status === 'Active')
        .sort((a, b) => b.intensityCurrent - a.intensityCurrent)[0] ?? null;

    const completeOnboarding: AppStore['completeOnboarding'] = (path) => {
      setState((prev) => ({
        ...prev,
        onboarding: {
          completed: true,
          path: path ?? prev.onboarding.path,
        },
      }));
    };

    return {
      currentIntention: state.currentIntention,
      setCurrentIntention: (value) =>
        setState((prev) => ({
          ...prev,
          currentIntention: value,
        })),
      onboarding: state.onboarding,
      completeOnboarding,
      hasHydrated,
      blocks: state.blocks,
      sessions: state.sessions,
      journalEntries: state.journalEntries,
      dailyPlan: state.dailyPlan,
      createBlock,
      updateBlockResult,
      addSession,
      getSessionsByBlockId,
      addJournalEntry,
      setDailyPlan,
      getBlockById,
      activeBlock,
    };
  }, [state, hasHydrated]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return context;
}
