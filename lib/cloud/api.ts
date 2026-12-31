import { normalizeLogin, passwordKey } from '@/lib/cloud/passwordKey';
import type { Change } from '@/state/records';

export type Account = { id: number; login: string };

/** `code` is what worker/index.ts answered, or "offline" when nobody did. */
export class ApiError extends Error {
  constructor(readonly code: string, readonly status = 0) {
    super(code);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/${path}`, init);
  } catch {
    throw new ApiError('offline');
  }
  const body = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new ApiError(body.error ?? 'server', response.status);
  return body;
}

const post = <T>(path: string, body: string) =>
  // keepalive lets the last note reach the server while the app is being closed; browsers cap it at 64 KB.
  request<T>(path, { method: 'POST', body, keepalive: body.length < 20_000 });

export const cloud = {
  logIn: async (login: string, password: string) =>
    post<Account>('login', JSON.stringify({ login: normalizeLogin(login), key: await passwordKey(login, password) })),
  redeemInvite: async (token: string, login: string, password: string) =>
    post<Account>('invite', JSON.stringify({ token, login: normalizeLogin(login), key: await passwordKey(login, password) })),
  logOut: () => post<object>('logout', ''),
  pull: (after: number) => request<{ records: Change[]; seq: number; more: boolean }>(`records?after=${after}`),
  push: (changes: Change[]) => post<{ from: number; seq: number }>('records', JSON.stringify(changes)),
};
