const HEADER_BYTES = 44;

/**
 * Repeats one loop into a longer WAV without touching a single sample: a new header plus the same
 * PCM bytes several times. An <audio> element leaves a small gap each time it wraps around, so the
 * longer the file, the rarer the gap; between the copies inside the file there is none.
 */
export async function repeatWav(loop: Blob, times: number): Promise<Blob> {
  const header = await loop.slice(0, HEADER_BYTES).arrayBuffer();
  const view = new DataView(header);
  const pcm = loop.slice(HEADER_BYTES);
  view.setUint32(4, 36 + pcm.size * times, true);
  view.setUint32(40, pcm.size * times, true);
  return new Blob([header, ...Array.from({ length: times }, () => pcm)], { type: 'audio/wav' });
}
