import { useCallback, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';

import { PlayerContext, type Player } from '@/lib/player/context';
import { fetchRecording } from '@/lib/player/recordings.web';
import { tracks } from '@/lib/player/tracks';
import { useClock } from '@/lib/player/useClock';
import { repeatWav } from '@/lib/player/wav';
import { useAppState, type TrackId } from '@/state/AppState';

/** About six minutes of seamless sound per wrap, and still light enough for a phone. */
const LOOPS = 6;
/** A few milliseconds of silence. Played inside the tap, it unlocks the element for iOS. */
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';

const cache = new Map<TrackId, Promise<string>>();

function loadTrack(id: TrackId): Promise<string> {
  const known = cache.get(id);
  if (known) return known;
  const pending = fetchRecording(id)
    .then((loop) => repeatWav(loop, LOOPS))
    .then((blob) => URL.createObjectURL(blob));
  cache.set(id, pending);
  pending.catch(() => cache.delete(id));
  return pending;
}

export function PlayerProvider({ children }: PropsWithChildren) {
  const { settings, updateSettings } = useAppState();
  const track = settings.track;
  const audio = useRef<HTMLAudioElement | null>(null);
  const wanted = useRef(false);
  const [status, setStatus] = useState<Player['status']>('loading');
  const [playing, setPlaying] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const { elapsed, reset } = useClock(playing);

  useEffect(() => {
    const element = new Audio();
    element.loop = true;
    element.preload = 'auto';
    const isTrack = () => element.src.startsWith('blob:');
    const onPlaying = () => isTrack() && setPlaying(true);
    const onPause = () => setPlaying(false);
    // A phone call or another app can stop the sound; reflect that instead of pretending.
    element.addEventListener('playing', onPlaying);
    element.addEventListener('pause', onPause);
    audio.current = element;
    return () => {
      element.pause();
      element.removeEventListener('playing', onPlaying);
      element.removeEventListener('pause', onPause);
      audio.current = null;
    };
  }, []);

  useEffect(() => {
    let current = true;
    setStatus('loading');
    loadTrack(track)
      .then((url) => {
        const element = audio.current;
        if (!current || !element) return;
        element.src = url;
        setStatus('ready');
        if (wanted.current) {
          element.play().catch(() => {
            wanted.current = false;
          });
        }
      })
      .catch(() => {
        if (current) setStatus('error');
      });
    return () => {
      current = false;
    };
  }, [track, attempt]);

  const pause = useCallback(() => {
    wanted.current = false;
    audio.current?.pause();
  }, []);

  const play = useCallback(() => {
    const element = audio.current;
    if (!element) return;
    wanted.current = true;
    if (!element.src.startsWith('blob:')) {
      element.src = SILENCE;
      element.play().catch(() => undefined);
      return;
    }
    element.play().catch(() => {
      wanted.current = false;
      setPlaying(false);
    });
  }, []);

  const toggle = useCallback(() => {
    if (wanted.current && (playing || status === 'loading')) pause();
    else play();
  }, [pause, play, playing, status]);

  useEffect(() => {
    const session = navigator.mediaSession;
    if (!session) return;
    session.metadata = new MediaMetadata({
      title: 'MetaTrack',
      artist: tracks[track].title,
      album: 'Marven',
      artwork: [{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }],
    });
    session.setActionHandler('play', play);
    session.setActionHandler('pause', pause);
  }, [track, play, pause]);

  const player = useMemo<Player>(
    () => ({
      track,
      status,
      playing,
      elapsed,
      toggle,
      pause,
      resetClock: reset,
      selectTrack: (next) => updateSettings({ track: next }),
      retry: () => setAttempt((n) => n + 1),
    }),
    [track, status, playing, elapsed, toggle, pause, reset, updateSettings]
  );

  return <PlayerContext.Provider value={player}>{children}</PlayerContext.Provider>;
}
