import type { TrackId } from '@/state/model';

/**
 * One exact loop of each original recording, cut without re-encoding.
 * tests/content.test.ts guards the bytes: never compress, trim or normalise these files.
 */
export const tracks: Record<TrackId, { title: string; note: string; source: number | string | { uri: string } }> = {
  v2: {
    title: 'Version 2 · 2.0',
    note: 'Works with a whole tangle at once: a state, a thought, an image or the body.',
    source: require('@/assets/audio/metatrack-v2-loop.wav'),
  },
  v1: {
    title: 'Version 1 · 2025',
    note: 'The first version. Works best with one clear emotion at a time.',
    source: require('@/assets/audio/metatrack-v1-loop.wav'),
  },
};
