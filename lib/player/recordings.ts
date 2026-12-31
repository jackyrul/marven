import type { TrackId } from '@/state/model';

/**
 * One exact loop of each original recording, cut without re-encoding.
 * tests/content.test.ts guards the bytes: never compress, trim or normalise these files.
 * Only the native build bundles them. The website must not: its files are open to anyone.
 */
export const recordings: Record<TrackId, number> = {
  v2: require('@/assets/audio/metatrack-v2-loop.wav'),
  v1: require('@/assets/audio/metatrack-v1-loop.wav'),
};
