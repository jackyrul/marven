import type { TrackId } from '@/state/model';

const CACHE = 'marven-audio';

/** The server gives a recording only to someone signed in. Kept on the phone afterwards, so it also plays offline. */
export async function fetchRecording(id: TrackId): Promise<Blob> {
  const uri = `/api/audio/${id}`;
  const saved = 'caches' in window ? await caches.open(CACHE).catch(() => null) : null;
  const hit = await saved?.match(uri);
  if (hit) return hit.blob();
  const response = await fetch(uri);
  if (!response.ok) throw new Error(`Track: HTTP ${response.status}`);
  // A full disk must not stop the sound: playing matters more than saving.
  await saved?.put(uri, response.clone()).catch(() => undefined);
  return response.blob();
}

export async function forgetRecordings(): Promise<void> {
  if ('caches' in window) await caches.delete(CACHE);
}
