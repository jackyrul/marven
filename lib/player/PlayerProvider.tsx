import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useEffect, useMemo, type PropsWithChildren } from 'react';

import { PlayerContext, type Player } from '@/lib/player/context';
import { recordings } from '@/lib/player/recordings';
import { useClock } from '@/lib/player/useClock';
import { useAppState } from '@/state/AppState';

export function PlayerProvider({ children }: PropsWithChildren) {
  const { settings, updateSettings } = useAppState();
  const track = settings.track;
  const player = useAudioPlayer(recordings[track]);
  const { isLoaded, playing } = useAudioPlayerStatus(player);
  const { elapsed, reset } = useClock(playing);

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true });
  }, []);

  useEffect(() => {
    player.loop = true;
  }, [player]);

  const value = useMemo<Player>(
    () => ({
      track,
      status: isLoaded ? 'ready' : 'loading',
      playing,
      elapsed,
      toggle: () => (playing ? player.pause() : player.play()),
      pause: () => player.pause(),
      resetClock: reset,
      selectTrack: (next) => updateSettings({ track: next }),
      retry: () => player.replace(recordings[track]),
    }),
    [track, isLoaded, playing, elapsed, player, reset, updateSettings]
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}
