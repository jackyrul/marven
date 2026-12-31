/**
 * Pure data model: types, validation and state transitions.
 * No React, no storage — everything here is covered by tests/model.test.ts.
 */
import { t } from '@/lib/i18n';
import { createId } from '@/lib/id';

export type BlockStatus = 'Active' | 'Softened' | 'Released';
export type BlockSource =
  | 'feeling'
  | 'library'
  | 'secondary_gain'
  | 'daily'
  | 'guide'
  | 'desire'
  | 'backtrack'
  | 'method';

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

export type SessionResult = 'dissolved' | 'softened' | 'changed' | 'still_strong';
export type FocusType = 'Emotion' | 'Body' | 'Thought' | 'Image' | 'Situation' | 'Person';

export type MetaTrackSessionRecord = {
  id: string;
  blockId: string;
  beforeIntensity: number;
  afterIntensity: number;
  result: SessionResult;
  focusType: FocusType;
  durationSeconds: number;
  createdAt: number;
};

export type JournalEntryKind =
  | 'emotional_release'
  | 'intention'
  | 'practice_note'
  | 'insight'
  | 'segment'
  | 'workshop';

export type JournalEntryRecord = {
  id: string;
  kind: JournalEntryKind;
  content: string;
  /** The method that produced this entry, when it came from a guided flow. */
  methodId?: string;
  createdAt: number;
};

export type Desire = {
  id: string;
  title: string;
  reasons: string;
  belief: string;
  feeling: string;
  status: 'active' | 'fulfilled';
  createdAt: number;
  updatedAt: number;
};

export type OnboardingPath = 'clear' | 'discover' | 'release';
export type OnboardingState = { completed: boolean; path: OnboardingPath | null };

export type TrackId = 'v2' | 'v1';
export type Language = 'en' | 'ru';
/** No language chosen yet means the language of the phone. */
export type Settings = { track: TrackId; language: Language | null };

export type PersistedState = {
  currentIntention: string;
  onboarding: OnboardingState;
  blocks: Block[];
  sessions: MetaTrackSessionRecord[];
  journalEntries: JournalEntryRecord[];
  desires: Desire[];
  /** Position of the card-by-card review for every library sphere. */
  libraryCursor: Record<string, number>;
  settings: Settings;
};

export const DEFAULT_INTENTION = 'I want to know what I truly want';
export const CALM_INTENTION = 'I want to feel calm and safe in my body';
/** The method asks for up to three desires at a time. */
export const MAX_ACTIVE_DESIRES = 3;

export const FOCUS_TYPES: readonly FocusType[] = [
  'Emotion',
  'Body',
  'Thought',
  'Image',
  'Situation',
  'Person',
];

const BLOCK_STATUSES: readonly BlockStatus[] = ['Active', 'Softened', 'Released'];
const BLOCK_SOURCES: readonly BlockSource[] = [
  'feeling',
  'library',
  'secondary_gain',
  'daily',
  'guide',
  'desire',
  'backtrack',
  'method',
];
const SESSION_RESULTS: readonly SessionResult[] = ['dissolved', 'softened', 'changed', 'still_strong'];
const JOURNAL_KINDS: readonly JournalEntryKind[] = [
  'emotional_release',
  'intention',
  'practice_note',
  'insight',
  'segment',
  'workshop',
];
const ONBOARDING_PATHS: readonly OnboardingPath[] = ['clear', 'discover', 'release'];

export function createDefaultState(): PersistedState {
  return {
    currentIntention: DEFAULT_INTENTION,
    onboarding: { completed: false, path: null },
    blocks: [],
    sessions: [],
    journalEntries: [],
    desires: [],
    libraryCursor: {},
    settings: { track: 'v2', language: null },
  };
}

type Rec = Record<string, unknown>;
const isRecord = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v);
const isText = (v: unknown): v is string => typeof v === 'string';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const oneOf = <T extends string>(list: readonly T[], v: unknown): v is T =>
  isText(v) && (list as readonly string[]).includes(v);

function isBlock(v: unknown): v is Block {
  return (
    isRecord(v) &&
    [v.id, v.title, v.emotion, v.body, v.thought, v.linkedDesire].every(isText) &&
    [v.intensityInitial, v.intensityCurrent, v.createdAt, v.updatedAt].every(isNum) &&
    oneOf(BLOCK_STATUSES, v.status) &&
    (v.source === undefined || oneOf(BLOCK_SOURCES, v.source)) &&
    (v.libraryProgramId === undefined || isText(v.libraryProgramId))
  );
}

function isSession(v: unknown): v is MetaTrackSessionRecord {
  return (
    isRecord(v) &&
    [v.id, v.blockId].every(isText) &&
    [v.beforeIntensity, v.afterIntensity, v.durationSeconds, v.createdAt].every(isNum) &&
    oneOf(SESSION_RESULTS, v.result) &&
    oneOf(FOCUS_TYPES, v.focusType)
  );
}

function isJournalEntry(v: unknown): v is JournalEntryRecord {
  return (
    isRecord(v) &&
    [v.id, v.content].every(isText) &&
    isNum(v.createdAt) &&
    oneOf(JOURNAL_KINDS, v.kind) &&
    (v.methodId === undefined || isText(v.methodId))
  );
}

function isDesire(v: unknown): v is Desire {
  return (
    isRecord(v) &&
    [v.id, v.title, v.reasons, v.belief, v.feeling].every(isText) &&
    [v.createdAt, v.updatedAt].every(isNum) &&
    (v.status === 'active' || v.status === 'fulfilled')
  );
}

function listOf<T extends { id: string }>(value: unknown, guard: (v: unknown) => v is T, prefix: string): T[] {
  if (!Array.isArray(value)) return [];
  // Early builds could give several records the same id; keep them all, but tell them apart.
  const seen = new Set<string>();
  return value.filter(guard).map((item) => {
    const id = seen.has(item.id) ? createId(prefix) : item.id;
    seen.add(id);
    return id === item.id ? item : { ...item, id };
  });
}

/** Reads anything we ever stored (or a backup file) and returns a complete, valid state. */
export function normalizeState(value: unknown): PersistedState | null {
  if (!isRecord(value) || !Array.isArray(value.blocks)) return null;

  const base = createDefaultState();
  const onboarding = value.onboarding;
  const cursor = isRecord(value.libraryCursor) ? value.libraryCursor : {};
  const settings = isRecord(value.settings) ? value.settings : {};

  return {
    currentIntention:
      isText(value.currentIntention) && value.currentIntention.trim()
        ? value.currentIntention
        : base.currentIntention,
    onboarding:
      isRecord(onboarding) && typeof onboarding.completed === 'boolean'
        ? {
            completed: onboarding.completed,
            path: oneOf(ONBOARDING_PATHS, onboarding.path) ? onboarding.path : null,
          }
        : // Data that predates the flag means the person is already past onboarding.
          { completed: true, path: null },
    blocks: listOf(value.blocks, isBlock, 'b'),
    sessions: listOf(value.sessions, isSession, 's'),
    journalEntries: listOf(value.journalEntries, isJournalEntry, 'j'),
    desires: listOf(value.desires, isDesire, 'd'),
    libraryCursor: Object.fromEntries(
      Object.entries(cursor).filter((entry): entry is [string, number] => isNum(entry[1]) && entry[1] >= 0)
    ),
    settings: {
      track: settings.track === 'v1' ? 'v1' : 'v2',
      language: settings.language === 'ru' || settings.language === 'en' ? settings.language : null,
    },
  };
}

export const clampIntensity = (value: number, min = 0): number =>
  Math.max(min, Math.min(10, Math.round(value)));

export type NewBlock = {
  title?: string;
  emotion: string;
  body: string;
  thought: string;
  intensity: number;
  linkedDesire?: string;
  source?: BlockSource;
  libraryProgramId?: string;
};

export function buildBlock(input: NewBlock, currentIntention: string, now = Date.now()): Block {
  const intensity = clampIntensity(input.intensity, 1);
  return {
    id: createId('b'),
    title: input.title?.trim() || (input.body ? t('{emotion} in {body}', { emotion: t(input.emotion), body: t(input.body).toLowerCase() }) : t(input.emotion)),
    emotion: input.emotion,
    body: input.body,
    thought: input.thought.trim(),
    intensityInitial: intensity,
    intensityCurrent: intensity,
    status: 'Active',
    linkedDesire: input.linkedDesire ?? currentIntention,
    source: input.source ?? 'feeling',
    libraryProgramId: input.libraryProgramId,
    createdAt: now,
    updatedAt: now,
  };
}

/** The felt intensity is the only source of truth for a block's status. */
export function statusAfter(before: number, after: number): BlockStatus {
  if (after <= 1) return 'Released';
  return after < before ? 'Softened' : 'Active';
}

export function resultAfter(before: number, after: number, changed: boolean): SessionResult {
  if (changed) return 'changed';
  const status = statusAfter(before, after);
  return status === 'Released' ? 'dissolved' : status === 'Softened' ? 'softened' : 'still_strong';
}

export type SessionInput = {
  blockId: string;
  after: number;
  changed?: boolean;
  focusType?: FocusType;
  durationSeconds: number;
};

/** Saves a finished MetaTrack session and updates its block in one step. */
export function applySession(state: PersistedState, input: SessionInput, now = Date.now()): PersistedState {
  const block = state.blocks.find((item) => item.id === input.blockId);
  if (!block) return state;

  const before = block.intensityCurrent;
  const after = clampIntensity(input.after);
  // A block that was already softened stays softened unless it grows past where it started.
  const status =
    after > 1 && after < block.intensityInitial ? 'Softened' : statusAfter(before, after);

  return {
    ...state,
    blocks: state.blocks.map((item) =>
      item.id === block.id ? { ...item, intensityCurrent: after, status, updatedAt: now } : item
    ),
    sessions: [
      {
        id: createId('s'),
        blockId: block.id,
        beforeIntensity: before,
        afterIntensity: after,
        result: resultAfter(before, after, Boolean(input.changed)),
        focusType: input.focusType ?? 'Emotion',
        durationSeconds: Math.max(0, Math.round(input.durationSeconds)),
        createdAt: now,
      },
      ...state.sessions,
    ],
  };
}

const byStrength = (a: Block, b: Block): number =>
  b.intensityCurrent - a.intensityCurrent || b.createdAt - a.createdAt;

/** Protocol: always work with the strongest block first. */
export function releaseQueue(blocks: Block[]): Block[] {
  return blocks.filter((block) => block.status !== 'Released').sort(byStrength);
}

export const activeDesires = (desires: Desire[]): Desire[] =>
  desires.filter((desire) => desire.status === 'active');
