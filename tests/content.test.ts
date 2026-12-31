import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { iconPaths } from '@/components/iconPaths';
import { methods, summarizeAnswers } from '@/constants/methods';
import { describeProgram, getProgramById, makeProgramId, programSpheres } from '@/constants/programLibrary';

describe('MetaTrack audio', () => {
  // Bit-exact slices of the original recordings: exactly one loop each, never re-encoded.
  it.each([
    ['metatrack-v1-loop.wav', 2_522_331, '53ce91a6a6844d71'],
    ['metatrack-v2-loop.wav', 2_553_573, '0087cc701c6def7f'],
  ])('%s is untouched', (file, frames, hash) => {
    const wav = readFileSync(`assets/audio/${file}`);
    expect(wav.toString('latin1', 0, 4) + wav.toString('latin1', 8, 12)).toBe('RIFFWAVE');
    expect([wav.readUInt16LE(20), wav.readUInt16LE(22), wav.readUInt32LE(24), wav.readUInt16LE(34)]).toEqual([1, 2, 44100, 16]);
    const pcm = wav.subarray(44);
    expect(pcm.length).toBe(frames * 4);
    expect(createHash('sha256').update(pcm).digest('hex').slice(0, 16)).toBe(hash);
  });
});

describe('methods', () => {
  it('have unique ids and valid references', () => {
    expect(new Set(methods.map((m) => m.id)).size).toBe(methods.length);
    for (const method of methods) {
      const ids = method.steps.map((step) => step.id);
      expect(new Set(ids).size, method.id).toBe(ids.length);
      const refs = [method.headline, ...Object.values(method.desire ?? {}), ...Object.values(method.block ?? {})];
      for (const ref of refs) expect(ids, `${method.id} → ${ref}`).toContain(ref);
      expect(iconPaths).toHaveProperty(method.icon);
    }
  });

  it('cover all three laws', () => {
    expect(new Set(methods.map((m) => m.law))).toEqual(new Set(['attraction', 'creation', 'allowing', null]));
  });

  it('write questions next to answers', () => {
    const pivot = methods.find((m) => m.id === 'pivot')!;
    expect(summarizeAnswers(pivot, { dont: 'To worry', want: 'To rest', thought: ' ' })).toBe(
      'What do you not want?\nTo worry\n\nSo what do you want instead?\nTo rest'
    );
  });
});

describe('program library', () => {
  it('resolves every program by id', () => {
    for (const sphere of programSpheres) {
      sphere.programs.forEach((text, index) => {
        expect(getProgramById(makeProgramId(sphere.id, index))?.text).toBe(text);
      });
    }
  });

  it('never shows technical marks on a card', () => {
    for (const sphere of programSpheres) {
      sphere.programs.forEach((text, index) => {
        const { statement, title } = describeProgram(sphere, index);
        expect(statement + title, text).not.toMatch(/\((not|not yet|not felt as true|should be)/);
      });
    }
  });

  it('explains healthy statements as untrue ones', () => {
    const success = programSpheres.find((sphere) => sphere.id === 'success')!;
    expect(describeProgram(success, 0)).toEqual({
      statement: 'I love myself',
      untrue: true,
      title: '“I love myself” does not feel true',
    });
    expect(describeProgram(success, 1)).toMatchObject({ statement: 'I hate myself', untrue: false });
  });
});
