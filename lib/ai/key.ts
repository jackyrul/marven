import { useSyncExternalStore } from 'react';

import { readStored, writeStored } from '@/state/storage';

/**
 * The person's own Anthropic key. It lives only on this device, under its own storage key, so it
 * can never end up in a backup file or in the repository.
 */
const KEY = 'marven.anthropic-key';
const USAGE = 'marven.ai-usage';

type AiAccount = { key: string; calls: number; usd: number };
let account: AiAccount = { key: '', calls: 0, usd: 0 };
const listeners = new Set<() => void>();

function update(next: Partial<AiAccount>) {
  account = { ...account, ...next };
  listeners.forEach((listener) => listener());
}

void Promise.all([readStored(KEY), readStored(USAGE)]).then(([key, usage]) => {
  const saved = (usage ?? {}) as Partial<AiAccount>;
  update({
    key: typeof key === 'string' ? key : '',
    calls: Number(saved.calls) || 0,
    usd: Number(saved.usd) || 0,
  });
});

export const getApiKey = () => account.key;

export function setApiKey(key: string) {
  update({ key: key.trim() });
  void writeStored(KEY, account.key);
}

export function addUsage(usd: number) {
  update({ calls: account.calls + 1, usd: account.usd + usd });
  void writeStored(USAGE, { calls: account.calls, usd: account.usd });
}

export function useAiAccount(): AiAccount {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => account,
    () => account
  );
}
