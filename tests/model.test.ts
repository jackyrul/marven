import { describe, expect, it } from 'vitest';

import { createId } from '@/lib/id';
import { needsSupport } from '@/lib/safety';
import {
  applySession,
  buildBlock,
  createDefaultState,
  normalizeState,
  releaseQueue,
  statusAfter,
  type PersistedState,
} from '@/state/model';

const block = (intensity: number, extra = {}) =>
  buildBlock({ emotion: 'Fear', body: 'Chest', thought: '', intensity, ...extra }, 'I want calm');

describe('ids', () => {
  it('stay unique inside one millisecond', () => {
    const ids = Array.from({ length: 5000 }, () => createId('b'));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('normalizeState', () => {
  it('rejects foreign data', () => {
    expect(normalizeState(null)).toBeNull();
    expect(normalizeState({ hello: 1 })).toBeNull();
    expect(normalizeState([])).toBeNull();
  });

  it('survives an export and import round trip', () => {
    const state: PersistedState = { ...createDefaultState(), blocks: [block(7), block(3)] };
    expect(normalizeState(JSON.parse(JSON.stringify(state)))).toEqual(JSON.parse(JSON.stringify(state)));
  });

  it('upgrades data saved by the first release', () => {
    const old = {
      currentIntention: 'I want to trust my path',
      onboarding: { completed: true, path: 'clear' },
      blocks: [block(7)],
      sessions: [],
      journalEntries: [{ id: 'j-1', kind: 'segment', content: 'calm', createdAt: 1 }],
      dailyPlan: { id: 'plan-today', date: '2026-07-09', intention: '', practices: [] },
    };
    const next = normalizeState(old)!;
    expect(next.blocks).toHaveLength(1);
    expect(next.journalEntries).toHaveLength(1);
    expect(next.desires).toEqual([]);
    expect(next.settings.track).toBe('v2');
    expect(next).not.toHaveProperty('dailyPlan');
  });

  it('keeps both blocks that an early build saved under one id', () => {
    const first = block(6);
    const next = normalizeState({ blocks: [first, { ...block(6), id: first.id, title: 'Second' }] })!;
    expect(next.blocks).toHaveLength(2);
    expect(next.blocks[0].id).not.toBe(next.blocks[1].id);
  });

  it('drops only the broken records', () => {
    const next = normalizeState({ blocks: [block(6), { id: 5 }, null], journalEntries: 'x' })!;
    expect(next.blocks).toHaveLength(1);
    expect(next.journalEntries).toEqual([]);
  });
});

describe('sessions', () => {
  it('derive the status from the felt intensity', () => {
    expect(statusAfter(8, 0)).toBe('Released');
    expect(statusAfter(8, 1)).toBe('Released');
    expect(statusAfter(8, 4)).toBe('Softened');
    expect(statusAfter(8, 8)).toBe('Active');
    expect(statusAfter(5, 9)).toBe('Active');
  });

  it('update the block and add one record', () => {
    const target = block(8);
    const state = { ...createDefaultState(), blocks: [target, block(5)] };
    const next = applySession(state, { blockId: target.id, after: 3, durationSeconds: 61.4 });
    expect(next.blocks[0]).toMatchObject({ status: 'Softened', intensityCurrent: 3, intensityInitial: 8 });
    expect(next.blocks[1]).toBe(state.blocks[1]);
    expect(next.sessions).toHaveLength(1);
    expect(next.sessions[0]).toMatchObject({ beforeIntensity: 8, afterIntensity: 3, result: 'softened', durationSeconds: 61 });
  });

  it('keep a softened block softened when a repeat session changes nothing', () => {
    const target = { ...block(8), intensityCurrent: 4, status: 'Softened' as const };
    const next = applySession({ ...createDefaultState(), blocks: [target] }, { blockId: target.id, after: 4, durationSeconds: 1 });
    expect(next.blocks[0].status).toBe('Softened');
  });

  it('ignore an unknown block', () => {
    const state = createDefaultState();
    expect(applySession(state, { blockId: 'nope', after: 1, durationSeconds: 1 })).toBe(state);
  });
});

it('the release queue goes strongest first and skips released blocks', () => {
  const queue = releaseQueue([block(3), block(9), { ...block(10), status: 'Released' }, block(6)]);
  expect(queue.map((item) => item.intensityCurrent)).toEqual([9, 6, 3]);
});

describe('needsSupport', () => {
  it.each([
    'I want to kill myself',
    'I do not want to live',
    'It would be better if I did not exist',
    'I want to live (not)',
    'не хочу больше жить',
    'хочу умереть',
    'покончить с собой',
    'не хочу жити',
  ])('catches: %s', (text) => expect(needsSupport(text)).toBe(true));

  it.each([
    'I want to live from my own work with ease',
    'I am afraid of losing my job',
    'я хочу жить у моря',
    'Life is hard',
  ])('stays quiet: %s', (text) => expect(needsSupport(text)).toBe(false));
});
