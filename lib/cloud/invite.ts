/**
 * A one-time link looks like https://…/#invite=TOKEN or, for a new password, …#invite=TOKEN&login=eva.
 * The part after # is never sent to any server. Read here, before the router rewrites the address.
 */
function readInvite(): { token: string; login: string } | null {
  const params = new URLSearchParams(globalThis.location?.hash?.slice(1) ?? '');
  const token = params.get('invite');
  return token ? { token, login: params.get('login') ?? '' } : null;
}

export const invite = readInvite();
