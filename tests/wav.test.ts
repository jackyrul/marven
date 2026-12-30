import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

import { repeatWav } from '@/lib/player/wav';

it('repeats the loop bit for bit behind one valid header', async () => {
  const file = readFileSync('assets/audio/metatrack-v1-loop.wav');
  const long = Buffer.from(await (await repeatWav(new Blob([new Uint8Array(file)]), 3)).arrayBuffer());
  const pcm = file.subarray(44);
  expect(long.length).toBe(44 + pcm.length * 3);
  expect(long.readUInt32LE(4)).toBe(long.length - 8);
  expect(long.readUInt32LE(40)).toBe(pcm.length * 3);
  expect(long.subarray(8, 40).equals(file.subarray(8, 40))).toBe(true);
  for (const n of [0, 1, 2]) {
    expect(long.subarray(44 + pcm.length * n, 44 + pcm.length * (n + 1)).equals(pcm)).toBe(true);
  }
});
