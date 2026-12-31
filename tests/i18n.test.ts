import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { afterEach, describe, expect, it } from 'vitest';

import { BODY, FAMILIES, UNNAMED } from '@/constants/feelings';
import { canonicalOption, laws, localMethod, methods } from '@/constants/methods';
import { describeProgram, programSpheres } from '@/constants/programLibrary';
import { russianPrograms } from '@/constants/programs/ru';
import { ru } from '@/constants/ru';
import { setLanguage, t, tn } from '@/lib/i18n';
import { tracks } from '@/lib/player/tracks';
import { needsSupport } from '@/lib/safety';
import { buildBlock, CALM_INTENTION, DEFAULT_INTENTION, FOCUS_TYPES } from '@/state/model';

/** Every text given to t() or tn() anywhere in the code. */
function phrasesInCode(): Set<string> {
  const found = new Set<string>();
  const strings = (node: ts.Node | undefined): void => {
    if (!node) return;
    if (ts.isStringLiteral(node)) found.add(node.text);
    else if (ts.isConditionalExpression(node)) [node.whenTrue, node.whenFalse].forEach(strings);
    else if (ts.isBinaryExpression(node)) strings(node.right);
  };
  for (const folder of ['app', 'components', 'constants', 'lib', 'state']) {
    for (const entry of readdirSync(folder, { recursive: true, withFileTypes: true })) {
      if (!/\.tsx?$/.test(entry.name)) continue;
      const path = join(entry.parentPath, entry.name);
      const visit = (node: ts.Node) => {
        if (ts.isCallExpression(node)) {
          const name = node.expression.getText();
          if (name === 't') strings(node.arguments[0]);
          if (name === 'tn') strings(node.arguments[2]);
        }
        ts.forEachChild(node, visit);
      };
      visit(ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true));
    }
  }
  return found;
}

/** Texts kept as data and translated where they are shown. */
function phrasesInData(): string[] {
  const words: (string | undefined)[] = [
    DEFAULT_INTENTION, CALM_INTENTION, UNNAMED, ...BODY, ...FOCUS_TYPES, ...Object.keys(FAMILIES), ...Object.values(FAMILIES).flat(),
    'Unnamed feeling', 'Next layer', 'Hidden gain', 'Core belief', 'Memory',
    'Active', 'Softened', 'Released', 'Today', 'Practice', 'Me', 'Strongly', 'Somewhat', 'A little',
    ...programSpheres.map((sphere) => sphere.title),
    ...Object.values(tracks).flatMap((track) => [track.title, track.note]),
    ...Object.values(laws).flatMap((law) => [law.title, law.idea]),
  ];
  for (const method of methods) {
    words.push(method.title, method.tagline, method.why, method.closing);
    for (const step of method.steps) {
      words.push(step.title, step.hint);
      if (step.kind === 'text') words.push(step.placeholder, step.makesBlock?.emotion, ...(step.examples ?? []));
      if (step.kind === 'choice') words.push(step.custom, ...step.options);
      if (step.kind === 'intensity') words.push(step.low, step.high);
      if (step.kind === 'stay') words.push(step.phrase);
    }
  }
  return words.filter((word) => word !== undefined);
}

afterEach(() => setLanguage('en'));

describe('Russian', () => {
  const needed = new Set([...phrasesInCode(), ...phrasesInData()]);

  it('has every phrase of the interface', () => {
    expect([...needed].filter((phrase) => !(phrase in ru))).toEqual([]);
  });

  it('has nothing left over from removed screens', () => {
    expect(Object.keys(ru).filter((phrase) => !needed.has(phrase))).toEqual([]);
  });

  it('keeps the same blanks as the English phrase', () => {
    const blanks = (text: string) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();
    for (const [phrase, entry] of Object.entries(ru)) {
      for (const form of [entry].flat()) expect(blanks(form), phrase).toEqual(blanks(phrase));
    }
  });

  it('counts the Russian way', () => {
    setLanguage('ru');
    const say = (count: number) => tn(count, '{count} block', '{count} blocks');
    expect([1, 2, 5, 11, 12, 21, 22, 25, 111].map(say)).toEqual([
      '1 блок', '2 блока', '5 блоков', '11 блоков', '12 блоков', '21 блок', '22 блока', '25 блоков', '111 блоков',
    ]);
  });

  it('leaves the person’s own words alone', () => {
    setLanguage('ru');
    expect(t('My {strange} text')).toBe('My {strange} text');
  });

  it('stores a feeling in one form for both languages', () => {
    setLanguage('ru');
    const backtrack = localMethod('backtrack')!;
    expect(canonicalOption(backtrack, 'emotion', t('Fear'))).toBe('Fear');
    const block = buildBlock({ emotion: 'Fear', body: 'Chest', thought: '', intensity: 5 }, '');
    expect([block.emotion, block.title]).toEqual(['Fear', 'Страх · грудь']);
  });
});

describe('Russian library', () => {
  it('has the same cards in the same order', () => {
    for (const sphere of programSpheres) {
      expect(russianPrograms[sphere.id].length, sphere.id).toBe(sphere.programs.length);
      sphere.programs.forEach((english, index) => {
        const russian = russianPrograms[sphere.id][index];
        expect(russian, `${sphere.id}-${index}`).toMatch(/^[А-ЯЁ_«\d]/);
        expect(russian).not.toMatch(/\((нет|должно быть)|\sнет\)$/);
        // The same numbers in both texts: a cheap guard against lists sliding apart.
        if (/\d/.test(english)) expect(russian.match(/\d+/g), english).toEqual(english.match(/\d+/g));
      });
    }
  });

  it('asks the same question as in English', () => {
    const love = programSpheres.find((sphere) => sphere.id === 'success')!;
    setLanguage('ru');
    expect(describeProgram(love, 0)).toEqual({ statement: 'Я люблю себя', untrue: true, title: t('“{statement}” does not feel true', { statement: 'Я люблю себя' }) });
  });

  it('offers support for the same cards', () => {
    setLanguage('ru');
    for (const sphere of programSpheres) {
      sphere.programs.forEach((english, index) => {
        if (needsSupport(english)) expect(needsSupport(describeProgram(sphere, index).title), english).toBe(true);
      });
    }
  });
});
