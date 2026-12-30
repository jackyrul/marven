import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Counts listening time by the wall clock: JavaScript timers freeze while a phone is locked,
 * but the track keeps playing and the time has to be right on return.
 */
export function useClock(running: boolean) {
  const banked = useRef(0);
  const startedAt = useRef<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const read = useCallback(
    () => banked.current + (startedAt.current === null ? 0 : (Date.now() - startedAt.current) / 1000),
    []
  );

  useEffect(() => {
    if (!running) return;
    startedAt.current = Date.now();
    const timer = setInterval(() => setElapsed(read()), 500);
    return () => {
      clearInterval(timer);
      banked.current = read();
      startedAt.current = null;
      setElapsed(banked.current);
    };
  }, [running, read]);

  const reset = useCallback(() => {
    banked.current = 0;
    if (startedAt.current !== null) startedAt.current = Date.now();
    setElapsed(0);
  }, []);

  return { elapsed, reset };
}
