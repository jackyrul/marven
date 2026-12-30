import { describe, expect, it } from 'vitest';

import { dayPath } from '@/lib/guide';
import { buildBlock, createDefaultState, type Desire, type PersistedState } from '@/state/model';

const HOUR = 3_600_000;
const at = (hour: number) => new Date(2026, 11, 30, hour, 0).getTime();
const block = (intensity: number, createdAt: number, extra = {}) =>
  buildBlock({ emotion: 'Fear', body: 'Chest', thought: '', intensity, ...extra }, '', createdAt);
const entry = (methodId: string, createdAt: number) =>
  ({ id: `${methodId}${createdAt}`, kind: 'segment' as const, content: 'x', methodId, createdAt });
const desire: Desire = { id: 'd', title: 'Ease', reasons: '', belief: '', feeling: '', status: 'active', createdAt: 0, updatedAt: 0 };
const path = (hour: number, patch: Partial<PersistedState> = {}) =>
  dayPath({ ...createDefaultState(), desires: [desire], ...patch }, at(hour));

describe('dayPath', () => {
  it('has one step for each law', () => {
    expect(path(8).steps.map((step) => step.law)).toEqual(['creation', 'allowing', 'attraction']);
  });

  it('opens the step that fits the hour', () => {
    expect([8, 13, 20, 1].map((hour) => path(hour).current)).toEqual([0, 1, 2, 2]);
  });

  it('rests once the current step is done instead of opening the next one early', () => {
    const morning = path(8, { journalEntries: [entry('segment', at(7))] });
    expect(morning.steps[0].done).toBe(true);
    expect(morning.current).toBe(-1);
  });

  it('comes back to a missed step when the current one is done', () => {
    expect(path(13, { journalEntries: [entry('allowing', at(12))] }).current).toBe(0);
  });

  it('does not count yesterday', () => {
    expect(path(8, { journalEntries: [entry('segment', at(8) - 24 * HOUR)] }).steps[0].done).toBe(false);
  });

  it('is complete when nothing is left', () => {
    const journalEntries = [entry('segment', at(8)), entry('evening', at(20))];
    const sessions = [{ id: 's', blockId: 'b', beforeIntensity: 8, afterIntensity: 1, result: 'dissolved' as const, focusType: 'Body' as const, durationSeconds: 60, createdAt: at(12) }];
    expect(path(21, { sessions, journalEntries }).current).toBe(-1);
  });

  it('puts a fresh strong feeling above the clock', () => {
    const now = path(8, { blocks: [block(8, at(7))] });
    expect(now.current).toBe(1);
    expect(now.steps[1].offer.id).toBe('strongest');
    expect(path(8, { blocks: [block(5, at(7))] }).current).toBe(0);
  });

  it('asks for a desire first when there is none', () => {
    expect(path(8, { desires: [] }).steps[0].offer.id).toBe('desire');
    expect(path(8).steps[0].offer.id).toBe('segment');
  });

  it('clears today’s blocks before the evening review', () => {
    expect(path(20, { blocks: [block(5, at(10))] }).steps[2].offer.id).toBe('evening-release');
    expect(path(20, { blocks: [block(5, at(10) - 48 * HOUR)] }).steps[2].offer.id).toBe('evening-review');
  });

  it('notices a feeling that repeats, but not library marks', () => {
    const felt = [1, 2, 3].map((n) => block(4, at(12) - n * 24 * HOUR));
    expect(path(12, { blocks: felt }).steps[1].offer.id).toBe('repeat');
    const marked = felt.map((item) => ({ ...item, source: 'library' as const }));
    expect(path(12, { blocks: marked }).steps[1].offer.id).toBe('strongest');
  });
});
