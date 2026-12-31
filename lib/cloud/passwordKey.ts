const ROUNDS = 600_000;

export const normalizeLogin = (login: string) => login.trim().toLowerCase().normalize('NFC');

/**
 * Turns the password into the key the server knows. It takes the phone about a second, and would take
 * anyone guessing just as long per guess. The password itself is never sent or stored.
 * Changing anything here locks everyone out until they get a new link (`pnpm invite <login>`).
 */
export async function passwordKey(login: string, password: string): Promise<string> {
  const encode = (text: string) => new TextEncoder().encode(text);
  const material = await crypto.subtle.importKey('raw', encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encode(`marven:${normalizeLogin(login)}`), iterations: ROUNDS },
    material,
    256
  );
  return btoa(String.fromCharCode(...new Uint8Array(bits)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}
