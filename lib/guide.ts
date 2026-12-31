/**
 * The proactive part of Marven that needs no AI. The day is one path of three steps, one per law:
 * morning — create, day — allow (release what resists), evening — attract (attention on what grows).
 * Only the current step is open, and what it offers depends on what is saved on the device.
 * Pure and tested in tests/guide.test.ts.
 */
import type { IconName } from '@/components/iconPaths';
import { getMethod, type LawId, type MethodId } from '@/constants/methods';
import { DAY_MS, startOfDay } from '@/lib/dates';
import { t, tn } from '@/lib/i18n';
import { releaseQueue, type Block, type PersistedState } from '@/state/model';

export type DayPhase = 'morning' | 'day' | 'evening' | 'night';

export function dayPhase(now: number): DayPhase {
  const hour = new Date(now).getHours();
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 18) return 'day';
  if (hour >= 18 && hour < 23) return 'evening';
  return 'night';
}

export const sessionHref = (blockId: string) => `/metatrack/session/${blockId}`;
export const methodHref = (id: MethodId) => `/method/${id}`;

export type Offer = { id: string; icon: IconName; title: string; body: string; cta: string; href: string };

export type DayStep = {
  id: 'morning' | 'day' | 'evening';
  label: string;
  law: LawId;
  done: boolean;
  /** What the person already did in this step today. */
  doneNote: string;
  offer: Offer;
};

/** `current` is the open step, or -1 when nothing is needed right now. */
export type DayPath = { steps: [DayStep, DayStep, DayStep]; current: number };

type GuideState = Pick<PersistedState, 'blocks' | 'sessions' | 'journalEntries' | 'desires'>;

const shorten = (text: string, max = 70) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

function repeatedEmotion(blocks: Block[], now: number): string | null {
  const counts = new Map<string, number>();
  for (const block of blocks) {
    // Library and hidden-benefit blocks share one technical emotion; they say nothing about repetition.
    if (block.createdAt < now - 7 * DAY_MS || block.source === 'library' || block.source === 'secondary_gain') {
      continue;
    }
    counts.set(block.emotion, (counts.get(block.emotion) ?? 0) + 1);
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  return top && top[1] >= 3 ? top[0] : null;
}

function morningOffer(state: GuideState): Offer {
  if (state.desires.every((desire) => desire.status !== 'active')) {
    return {
      id: 'desire',
      icon: 'star',
      title: t('What do you want to create?'),
      body: t('Name one desire and how it feels. It will give the day a direction.'),
      cta: t('Create a desire'),
      href: methodHref('conscious-creation'),
    };
  }
  return {
    id: 'segment',
    icon: 'sunrise',
    title: t('What do you want from today?'),
    body: t('Two minutes, before the day chooses for you.'),
    cta: t('Set the day'),
    href: methodHref('segment'),
  };
}

function dayOffer(state: GuideState, now: number): Offer {
  const strongest = releaseQueue(state.blocks)[0];
  const repeated = repeatedEmotion(state.blocks, now);
  const askedGains = state.blocks.some(
    (block) => block.source === 'secondary_gain' && block.createdAt >= now - 7 * DAY_MS
  );
  if (repeated && !askedGains) {
    return {
      id: 'repeat',
      icon: 'repeat',
      title: t('“{feeling}” keeps coming back', { feeling: shorten(t(repeated), 40) }),
      body: t('When something repeats, part of you may be gaining from it.'),
      cta: t('Look for the hidden gain'),
      href: '/practice/secondary-gains',
    };
  }
  if (strongest) {
    return {
      id: 'strongest',
      icon: 'wave',
      title: shorten(strongest.title),
      body: t('It holds {strength}/10. Let it be there, and let it go.', { strength: strongest.intensityCurrent }),
      cta: t('Release it'),
      href: sessionHref(strongest.id),
    };
  }
  return {
    id: 'capture',
    icon: 'heart',
    title: t('Did anything charge you today?'),
    body: t('Name it while it is warm. It takes a minute.'),
    cta: t('Name it'),
    href: '/flow/emotional-support',
  };
}

function eveningOffer(state: GuideState, now: number): Offer {
  const waiting = releaseQueue(state.blocks).filter((block) => block.createdAt >= startOfDay(now));
  if (waiting.length > 0) {
    return {
      id: 'evening-release',
      icon: 'moon',
      title: tn(waiting.length, '{count} thing from today is still charged', '{count} things from today are still charged'),
      body: t('Go through them one by one and sleep lighter.'),
      cta: t('Start the evening release'),
      href: '/practice/evening-release',
    };
  }
  return {
    id: 'evening-review',
    icon: 'moon',
    title: t('What felt good today?'),
    body: t('Five short questions. You finish on what you want to grow.'),
    cta: t('Close the day'),
    href: methodHref('evening'),
  };
}

export function dayPath(state: GuideState, now: number): DayPath {
  const today = startOfDay(now);
  const entries = state.journalEntries.filter((entry) => entry.createdAt >= today);
  const practised = (law: LawId) => entries.filter((entry) => getMethod(entry.methodId)?.law === law);
  const sessions = state.sessions.filter((session) => session.createdAt >= today).length;

  const created = practised('creation');
  const allowed = practised('allowing');
  const closed = entries.some((entry) => entry.methodId === 'evening');

  const steps: DayPath['steps'] = [
    {
      id: 'morning',
      label: t('Morning · Create'),
      law: 'creation',
      done: created.length > 0,
      doneNote: t('You chose your direction'),
      offer: morningOffer(state),
    },
    {
      id: 'day',
      label: t('Day · Allow'),
      law: 'allowing',
      done: sessions > 0 || allowed.length > 0,
      doneNote:
        sessions > 0 ? tn(sessions, '{count} release session today', '{count} release sessions today') : t('You loosened your grip'),
      offer: dayOffer(state, now),
    },
    {
      id: 'evening',
      label: t('Evening · Attract'),
      law: 'attraction',
      done: closed,
      doneNote: t('The day is complete'),
      offer: eveningOffer(state, now),
    },
  ];

  // A fresh strong feeling outranks the clock: it is easiest to release while it is still warm.
  const fresh = releaseQueue(state.blocks).some(
    (block) =>
      block.intensityCurrent >= 7 &&
      block.createdAt >= now - 3 * 3_600_000 &&
      !state.sessions.some((session) => session.blockId === block.id)
  );
  const phase = dayPhase(now);
  const byClock = phase === 'morning' ? 0 : phase === 'day' ? 1 : 2;
  // Its own time first, then anything missed earlier. Later steps never open ahead of time:
  // when the current one is done, the honest answer is "enough for now".
  const open = [byClock, ...[0, 1, 2].filter((index) => index < byClock)].find((index) => !steps[index].done);
  return { steps, current: fresh ? 1 : (open ?? -1) };
}
