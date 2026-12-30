import { startOfDay } from '@/lib/dates';
import { activeDesires, releaseQueue, type PersistedState } from '@/state/model';

/** Only what helps the guide answer: the direction, the strongest blocks and today's notes. */
export function guideContext(state: PersistedState, now = Date.now()) {
  const today = startOfDay(now);
  return {
    local_time: new Date(now).toTimeString().slice(0, 5),
    intention: state.currentIntention,
    desires: activeDesires(state.desires).map(({ title, feeling }) => ({ title, feeling })),
    strongest_blocks: releaseQueue(state.blocks)
      .slice(0, 6)
      .map(({ title, emotion, intensityCurrent }) => ({ title, emotion, intensity: intensityCurrent })),
    today: state.journalEntries
      .filter((entry) => entry.createdAt >= today)
      .slice(0, 5)
      .map((entry) => entry.content.slice(0, 400)),
  };
}

export function patternRecords(state: PersistedState) {
  return {
    desires: activeDesires(state.desires).map((desire) => desire.title),
    blocks: state.blocks.slice(0, 80).map((block) => ({
      title: block.title,
      emotion: block.emotion,
      body: block.body,
      thought: block.thought === block.title ? undefined : block.thought || undefined,
      intensity: `${block.intensityInitial}→${block.intensityCurrent}`,
      status: block.status,
      day: new Date(block.createdAt).toISOString().slice(0, 10),
    })),
    notes: state.journalEntries.slice(0, 15).map((entry) => entry.content.slice(0, 300)),
  };
}
