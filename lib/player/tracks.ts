import type { TrackId } from '@/state/model';

/** The sound itself is in recordings.ts: private on the web, bundled in the native build. */
export const tracks: Record<TrackId, { title: string; note: string }> = {
  v2: {
    title: 'Version 2 · 2.0',
    note: 'Works with a whole tangle at once: a state, a thought, an image or the body.',
  },
  v1: {
    title: 'Version 1 · 2025',
    note: 'The first version. Works best with one clear emotion at a time.',
  },
};
