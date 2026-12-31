import { useCallback, useRef, useState } from 'react';

import { t } from '@/lib/i18n';

type Claude = typeof import('@/lib/ai/claude');

/** Loads the SDK only when it is first needed and keeps one request in flight. */
export function useAi() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const running = useRef(false);

  const run = useCallback(async <T,>(call: (claude: Claude) => Promise<T>): Promise<T | null> => {
    if (running.current) return null;
    running.current = true;
    setBusy(true);
    setError(null);
    try {
      return await call(await import('@/lib/ai/claude'));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t('Something went wrong. Try again.'));
      return null;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }, []);

  return { busy, error, run };
}
