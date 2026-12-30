import { createContext, useContext } from 'react';

import type { TrackId } from '@/state/model';

export type Player = {
  track: TrackId;
  status: 'loading' | 'ready' | 'error';
  playing: boolean;
  /** Seconds listened since the last reset, across loops and across blocks. */
  elapsed: number;
  toggle: () => void;
  pause: () => void;
  /** Starts the listening clock over; the sound itself keeps going. */
  resetClock: () => void;
  selectTrack: (track: TrackId) => void;
  retry: () => void;
};

export const PlayerContext = createContext<Player | null>(null);

export function usePlayer(): Player {
  const player = useContext(PlayerContext);
  if (!player) throw new Error('usePlayer must be used inside PlayerProvider');
  return player;
}
